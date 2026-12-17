"""Provider routing, the remote upstream proxy, health and the internal token for the FastAPI backend."""
import os
import unittest
from unittest.mock import AsyncMock, patch

from fastapi import HTTPException

from fastapi_backend import main
from fastapi_backend.main import ChatMessage

USER = [ChatMessage(role="user", content="Who is Vidya?")]
NO_KEYS = {"OPENAI_API_KEY": "", "OPENROUTER_API_KEY": "", "CHAT_UPSTREAM_URL": "", "NODE_ENV": "production"}


class _Response:
    def __init__(self, status_code=200, payload=None, text=""):
        self.status_code = status_code
        self._payload = payload
        self.text = text

    def json(self):
        return self._payload


class _Client:
    """Records requests and replays queued responses, in order."""

    queue = []
    calls = []

    def __init__(self, *args, **kwargs):
        pass

    async def __aenter__(self):
        return self

    async def __aexit__(self, *args):
        return False

    async def post(self, url, headers=None, json=None):
        _Client.calls.append(("POST", url, json))
        return _Client.queue.pop(0)

    async def get(self, url, headers=None):
        _Client.calls.append(("GET", url, None))
        return _Client.queue.pop(0)


def fake_http(*responses):
    _Client.queue = list(responses)
    _Client.calls = []
    return patch("fastapi_backend.main.httpx.AsyncClient", _Client)


class SendChatRoutingTests(unittest.IsolatedAsyncioTestCase):
    async def test_openai_failure_falls_through_to_openrouter(self):
        env = {**NO_KEYS, "OPENAI_API_KEY": "o", "OPENROUTER_API_KEY": "r"}
        with patch.dict(os.environ, env), \
                patch.object(main, "create_openai_response", AsyncMock(side_effect=RuntimeError("down"))), \
                patch.object(main, "create_openrouter_response", AsyncMock(return_value={"provider": "openrouter"})) as router, \
                self.assertLogs(main.logger, "ERROR"):
            self.assertEqual(await main.send_chat_message(USER, "portfolio"), {"provider": "openrouter"})
        router.assert_awaited_once()

    async def test_openai_failure_without_openrouter_is_raised(self):
        env = {**NO_KEYS, "OPENAI_API_KEY": "o"}
        with patch.dict(os.environ, env), \
                patch.object(main, "create_openai_response", AsyncMock(side_effect=RuntimeError("down"))), \
                patch.object(main, "proxy_remote_chat", AsyncMock()) as proxy, \
                self.assertLogs(main.logger, "ERROR"):
            with self.assertRaises(RuntimeError):
                await main.send_chat_message(USER, "portfolio")
        proxy.assert_not_awaited()

    async def test_no_keys_uses_the_remote_upstream(self):
        with patch.dict(os.environ, NO_KEYS), \
                patch.object(main, "proxy_remote_chat", AsyncMock(return_value={"provider": "remote"})) as proxy:
            self.assertEqual(await main.send_chat_message(USER, "market", "resp_1"), {"provider": "remote"})
        proxy.assert_awaited_once_with(USER, "market", "resp_1")


class RemoteUpstreamTests(unittest.IsolatedAsyncioTestCase):
    def test_upstream_url(self):
        with patch.dict(os.environ, {**NO_KEYS, "CHAT_UPSTREAM_URL": " https://chat.example/api/chat/ "}):
            self.assertEqual(main.get_remote_chat_url(), "https://chat.example/api/chat")
        with patch.dict(os.environ, NO_KEYS):
            self.assertIsNone(main.get_remote_chat_url())
        with patch.dict(os.environ, {**NO_KEYS, "NODE_ENV": "development"}):
            self.assertEqual(main.get_remote_chat_url(), main.DEFAULT_DEV_CHAT_UPSTREAM_URL)

    async def test_proxy_requires_a_configured_upstream(self):
        with patch.dict(os.environ, NO_KEYS), fake_http():
            with self.assertRaises(RuntimeError):
                await main.proxy_remote_chat(USER, "portfolio")
        self.assertEqual(_Client.calls, [])

    async def test_proxy_forwards_history_and_normalises_the_reply(self):
        env = {**NO_KEYS, "CHAT_UPSTREAM_URL": "https://chat.example/api/chat"}
        with patch.dict(os.environ, env), fake_http(_Response(payload={"response": "Hi", "responseId": 42})):
            result = await main.proxy_remote_chat(USER, "puzzle", "resp_0")
        self.assertEqual(result, {"response": "Hi", "provider": "remote", "responseId": "42"})
        method, url, body = _Client.calls[0]
        self.assertEqual((method, url), ("POST", "https://chat.example/api/chat"))
        self.assertEqual(body, {
            "messages": [{"role": "user", "content": "Who is Vidya?"}],
            "agent": "puzzle",
            "previousResponseId": "resp_0",
        })

    async def test_proxy_rejects_errors_and_empty_replies(self):
        env = {**NO_KEYS, "CHAT_UPSTREAM_URL": "https://chat.example/api/chat"}
        for response in (_Response(502, text="bad gateway"), _Response(payload={"response": ""}), _Response(payload=["Hi"])):
            with self.subTest(payload=response._payload, status=response.status_code), \
                    patch.dict(os.environ, env), fake_http(response):
                with self.assertRaises(RuntimeError):
                    await main.proxy_remote_chat(USER, "portfolio")

    async def test_missing_response_id_is_none(self):
        env = {**NO_KEYS, "CHAT_UPSTREAM_URL": "https://chat.example/api/chat"}
        with patch.dict(os.environ, env), fake_http(_Response(payload={"response": "Hi"})):
            self.assertIsNone((await main.proxy_remote_chat(USER, "portfolio"))["responseId"])


class OpenAIRetryTests(unittest.IsolatedAsyncioTestCase):
    async def test_stale_previous_response_id_is_retried_with_full_history(self):
        ok = _Response(payload={
            "id": "resp_new",
            "output": [{"type": "message", "content": [{"type": "output_text", "text": "Hello"}]}],
        })
        stale = _Response(400, text='{"error": {"param": "previous_response_id", "message": "not found"}}')
        with patch.dict(os.environ, {**NO_KEYS, "OPENAI_API_KEY": "o"}), fake_http(stale, ok):
            result = await main.create_openai_response(USER, "portfolio", "resp_old")
        self.assertEqual(result, {"response": "Hello", "provider": "openai", "responseId": "resp_new"})
        first, second = _Client.calls[0][2], _Client.calls[1][2]
        self.assertEqual((first["previous_response_id"], first["input"]), ("resp_old", "Who is Vidya?"))
        self.assertIsNone(second["previous_response_id"])
        self.assertEqual(second["input"][0]["content"][0], {"type": "input_text", "text": "Who is Vidya?"})

    async def test_other_errors_are_not_retried(self):
        with patch.dict(os.environ, {**NO_KEYS, "OPENAI_API_KEY": "o"}), fake_http(_Response(500, text="boom")):
            with self.assertRaises(RuntimeError):
                await main.create_openai_response(USER, "portfolio", "resp_old")
        self.assertEqual(len(_Client.calls), 1)


class HealthAndTokenTests(unittest.IsolatedAsyncioTestCase):
    async def test_health_reports_an_active_remote_upstream(self):
        env = {**NO_KEYS, "CHAT_UPSTREAM_URL": "https://chat.example/api/chat"}
        with patch.dict(os.environ, env), fake_http(_Response(payload={"status": "active"})):
            health = await main.build_health_payload()
        self.assertEqual(health["status"], "active")
        self.assertEqual(health["providers"], {"openai": False, "openrouter": False, "remote": True})

    async def test_health_is_degraded_when_the_upstream_check_fails(self):
        env = {**NO_KEYS, "CHAT_UPSTREAM_URL": "https://chat.example/api/chat"}
        with patch.dict(os.environ, env), fake_http(_Response(503, text="down")), self.assertLogs(main.logger, "ERROR"):
            health = await main.build_health_payload()
        self.assertEqual(health["status"], "degraded")
        self.assertFalse(health["providers"]["remote"])

    async def test_openai_key_marks_health_active_without_probing_upstream(self):
        with patch.dict(os.environ, {**NO_KEYS, "OPENAI_API_KEY": "o"}), fake_http():
            health = await main.build_health_payload()
        self.assertEqual(health["status"], "active")
        self.assertEqual(_Client.calls, [])

    def test_internal_token(self):
        with patch.dict(os.environ, {"FASTAPI_INTERNAL_TOKEN": " secret "}):
            main.verify_internal_token("secret")
            for wrong in (None, "nope"):
                with self.assertRaises(HTTPException) as ctx:
                    main.verify_internal_token(wrong)
                self.assertEqual(ctx.exception.status_code, 401)
        with patch.dict(os.environ, {"FASTAPI_INTERNAL_TOKEN": ""}):
            main.verify_internal_token(None)


if __name__ == "__main__":
    unittest.main()
