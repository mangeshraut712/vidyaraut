import os
import sys
import unittest
from unittest import mock

from fastapi.testclient import TestClient

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from fastapi_backend import main  # noqa: E402


class RateLimitTests(unittest.TestCase):
    def setUp(self):
        main.RATE_LIMIT.clear()

    def test_expired_windows_are_removed(self):
        with mock.patch.object(main.time, "time", return_value=1_000.0):
            self.assertTrue(main.check_rate_limit("203.0.113.1"))
            self.assertTrue(main.check_rate_limit("203.0.113.2"))
        later = 1_000.0 + (main.RATE_LIMIT_WINDOW_MS / 1000) + 1
        with mock.patch.object(main.time, "time", return_value=later):
            self.assertTrue(main.check_rate_limit("203.0.113.3"))
        self.assertEqual(list(main.RATE_LIMIT), ["203.0.113.3"])

    def test_active_window_still_limits(self):
        with mock.patch.object(main.time, "time", return_value=1_000.0):
            results = [main.check_rate_limit("203.0.113.9") for _ in range(main.RATE_LIMIT_MAX_REQUESTS + 1)]
        self.assertEqual(results, [True] * main.RATE_LIMIT_MAX_REQUESTS + [False])


class FallbackIntentTests(unittest.TestCase):
    def setUp(self):
        main.RATE_LIMIT.clear()

    def test_malformed_history_is_rejected_before_dispatch(self):
        client = TestClient(main.app)
        with mock.patch.object(main, "send_chat_message") as send:
            self.assertEqual(client.post("/chat", content="{", headers={"Content-Type": "application/json"}).status_code, 422)
            for bad, expected in [
                ({"role": "user", "content": 5}, 422),
                ({"role": "user", "content": "  "}, 400),
                ({"role": "system", "content": "invalid"}, 400),
            ]:
                response = client.post("/chat", json={"messages": [{"role": "user", "content": "Hello"}, bad]})
                self.assertEqual(response.status_code, expected)
            self.assertEqual(client.post("/chat", json={"messages": []}).status_code, 400)
            send.assert_not_called()

    def test_assistant_only_history_is_rejected_before_dispatch(self):
        with mock.patch.object(main, "send_chat_message", return_value={}) as send:
            response = TestClient(main.app).post(
                "/chat", json={"messages": [{"role": "assistant", "content": "Hello"}]}
            )
        self.assertEqual(response.status_code, 400)
        send.assert_not_called()

    def test_fallback_answers_the_last_user_turn_not_a_trailing_assistant_turn(self):
        env = {"NODE_ENV": "production"}
        with mock.patch.dict(os.environ, env, clear=True):
            client = TestClient(main.app)
            response = client.post(
                "/chat",
                json={
                    "agent": "portfolio",
                    "messages": [
                        {"role": "user", "content": "What skills does Vidya have?"},
                        {"role": "assistant", "content": "Happy to help with her work history too."},
                    ],
                },
            )
        body = response.json()
        self.assertTrue(body["fallback"])
        self.assertIn("Advanced Excel", body["response"])


    def test_plural_keywords_reach_the_same_canned_answers(self):
        cases = [
            ("portfolio", "What skills does Vidya have?", "Advanced Excel"),
            ("portfolio", "What is her core competency?", "Advanced Excel"),
            ("portfolio", "Which roles has she held?", "Market Research Analyst"),
            ("portfolio", "Share her emails", "vidyaraut17297@gmail.com"),
            ("market", "How are batteries priced?", "Energy storage markets"),
            ("market", "Are there new tariffs?", "Policy and tariff shifts"),
        ]
        for agent, question, expected in cases:
            with self.subTest(question=question):
                self.assertIn(expected, main.get_fallback_response(question, agent))


if __name__ == "__main__":
    unittest.main()
