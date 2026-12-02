import os
import unittest
from unittest.mock import patch

from fastapi_backend.main import ChatMessage, create_openai_response


class _FakeResponse:
    status_code = 200
    text = ""

    def json(self):
        return {
            "id": "resp_test",
            "output": [
                {
                    "type": "message",
                    "content": [{"type": "output_text", "text": "Vidya is an analyst."}],
                }
            ],
        }


class _FakeClient:
    payloads = []

    def __init__(self, *args, **kwargs):
        pass

    async def __aenter__(self):
        return self

    async def __aexit__(self, *args):
        return False

    async def post(self, url, headers=None, json=None):
        self.payloads.append(json)
        return _FakeResponse()


class OpenAIInputTests(unittest.IsolatedAsyncioTestCase):
    async def test_assistant_history_uses_output_text(self):
        _FakeClient.payloads = []
        messages = [
            ChatMessage(role="user", content="Who is Vidya?"),
            ChatMessage(role="assistant", content="An energy analyst."),
            ChatMessage(role="user", content="Where did she study?"),
        ]

        with patch.dict(os.environ, {"OPENAI_API_KEY": "test-key"}, clear=False):
            with patch("fastapi_backend.main.httpx.AsyncClient", _FakeClient):
                await create_openai_response(messages, "portfolio", None)

        self.assertEqual(len(_FakeClient.payloads), 1)
        items = _FakeClient.payloads[0]["input"]
        assistant = next(item for item in items if item["role"] == "assistant")
        user_items = [item for item in items if item["role"] == "user"]

        # The Responses API rejects input_text on assistant items with a 400,
        # which drops the turn onto the fallback reply.
        self.assertEqual(assistant["content"][0]["type"], "output_text")
        self.assertTrue(all(item["content"][0]["type"] == "input_text" for item in user_items))


if __name__ == "__main__":
    unittest.main()
