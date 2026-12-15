import os
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from fastapi_backend.main import RATE_LIMIT, app


class _Response:
    status_code = 200
    text = ""

    def __init__(self, payload):
        self._payload = payload

    def json(self):
        return self._payload


class _Client:
    content = "ok"

    def __init__(self, *args, **kwargs):
        pass

    async def __aenter__(self):
        return self

    async def __aexit__(self, *args):
        return False

    async def post(self, url, headers=None, json=None):
        return _Response(
            {
                "choices": [
                    {
                        "message": {"role": "assistant", "content": type(self).content},
                        "finish_reason": "stop",
                    }
                ]
            }
        )


class OpenRouterEmptyReplyTests(unittest.TestCase):
    def setUp(self):
        RATE_LIMIT.clear()
        self.client = TestClient(app)
        self.env = patch.dict(
            os.environ,
            {
                "OPENAI_API_KEY": "",
                "OPENROUTER_API_KEY": "test-key",
                "FASTAPI_INTERNAL_TOKEN": "",
            },
            clear=False,
        )
        self.env.start()
        self.http = patch("fastapi_backend.main.httpx.AsyncClient", _Client)
        self.http.start()

    def tearDown(self):
        self.http.stop()
        self.env.stop()

    def _ask(self):
        return self.client.post(
            "/chat",
            json={
                "messages": [{"role": "user", "content": "What skill does Vidya have?"}],
                "agent": "portfolio",
            },
        )

    def test_null_content_falls_back_instead_of_returning_null(self):
        _Client.content = None
        body = self._ask().json()

        self.assertIsInstance(body["response"], str)
        self.assertIn("Power BI", body["response"])
        self.assertTrue(body.get("fallback"))

    def test_blank_content_falls_back_instead_of_returning_blank(self):
        _Client.content = "   "
        body = self._ask().json()

        self.assertIn("Power BI", body["response"])
        self.assertTrue(body.get("fallback"))

    def test_real_content_is_returned(self):
        _Client.content = "She uses Power BI."
        body = self._ask().json()

        self.assertEqual(body["response"], "She uses Power BI.")
        self.assertEqual(body["provider"], "openrouter")
        self.assertNotIn("fallback", body)


if __name__ == "__main__":
    unittest.main()
