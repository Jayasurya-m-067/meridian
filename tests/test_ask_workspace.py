import io
import json
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "modules" / "ask"))
sys.path.insert(0, str(ROOT / "modules" / "vault"))

import ask
import ask_api


class AskWorkspaceTests(unittest.TestCase):
    def setUp(self):
        self.owner_a_lesson = {
            "kind": "lessons",
            "path": "lessons/owner-a.md",
            "title": "Owner A lesson",
            "body": (
                "## Transcript\n"
                "@00:10 The zephyr microscope calibrates quartz samples with cobalt light.\n"
                "@00:20 The instrument records each quartz reading before calibration ends.\n"
                "@00:30 Cobalt light improves the zephyr microscope's sample alignment.\n"
            ),
        }
        self.owner_b_lesson = {
            "kind": "lessons",
            "path": "lessons/owner-b.md",
            "title": "Owner B lesson",
            "body": (
                "## Transcript\n"
                "@00:10 A copper telescope measures distant stars at night.\n"
                "@00:20 The observer records the star positions in a chart.\n"
                "@00:30 The telescope is adjusted before another observation.\n"
            ),
        }

    def test_query_indexes_only_the_supplied_workspace_notes(self):
        with patch.object(ask, "LLM_KEY", ""):
            owner_a = ask.ask(
                "How does the zephyr microscope calibrate quartz samples?",
                notes=[self.owner_a_lesson],
            )
            owner_b = ask.ask(
                "How does the zephyr microscope calibrate quartz samples?",
                notes=[self.owner_b_lesson],
            )

        self.assertTrue(owner_a["found"])
        self.assertEqual(
            {citation["path"] for citation in owner_a["citations"]},
            {"lessons/owner-a.md"},
        )
        self.assertFalse(owner_b["found"])
        self.assertNotIn("owner-a", str(owner_b))

    def test_flashcards_use_the_supplied_private_lesson_and_preserve_timestamp(self):
        with patch.object(ask.vault, "read_note", side_effect=AssertionError("filesystem access")):
            result = ask.flashcards(
                self.owner_a_lesson["path"],
                note=self.owner_a_lesson,
            )

        self.assertTrue(result["ok"])
        self.assertTrue(result["cards"])
        self.assertEqual(result["cards"][0]["ts"], "00:10")
        self.assertEqual(result["cards"][0]["ts_sec"], 10)

    def test_guide_uses_only_selected_supplied_lessons(self):
        with patch.object(ask.vault, "read_note", side_effect=AssertionError("filesystem access")):
            result = ask.study_guide(
                [self.owner_a_lesson["path"]],
                notes=[self.owner_a_lesson, self.owner_b_lesson],
            )

        self.assertTrue(result["ok"])
        self.assertEqual(
            {citation["path"] for citation in result["citations"]},
            {"lessons/owner-a.md"},
        )

    def test_local_only_mode_never_calls_the_model_provider(self):
        with patch.object(ask, "_llm", side_effect=AssertionError("provider call")) as model:
            answer = ask.ask(
                "How does the zephyr microscope calibrate quartz samples?",
                notes=[self.owner_a_lesson],
                use_llm=False,
            )
            cards = ask.flashcards(
                self.owner_a_lesson["path"],
                note=self.owner_a_lesson,
                use_llm=False,
            )
            guide = ask.study_guide(
                [self.owner_a_lesson["path"]],
                notes=[self.owner_a_lesson],
                use_llm=False,
            )

        model.assert_not_called()
        self.assertTrue(answer["found"])
        self.assertTrue(cards["ok"])
        self.assertTrue(guide["ok"])

    def test_api_rejects_missing_bearer_token(self):
        class Handler:
            command = "GET"
            headers = {}
            wfile = io.BytesIO()

            def __init__(self):
                self.status = None
                self.headers_sent = {}

            def send_response(self, status):
                self.status = status

            def send_header(self, name, value):
                self.headers_sent[name] = value

            def end_headers(self):
                pass

        handler = Handler()
        handled = ask_api.handle(handler, type("Parsed", (), {"path": "/api/ask/status"})())

        self.assertTrue(handled)
        self.assertEqual(handler.status, 401)
        self.assertIn(b"Sign in", handler.wfile.getvalue())

    def test_api_queries_vault_with_the_verified_owner_filter_and_token(self):
        with patch.object(ask_api, "_supabase_get", return_value=[]) as fetch:
            rows = ask_api._load_notes(
                "owner-session-token",
                "owner-a-uuid",
                "https://project.supabase.co",
                "public-anon-key",
            )

        self.assertEqual(rows, [])
        request_url, anon_key, access_token = fetch.call_args.args
        self.assertIn("user_id=eq.owner-a-uuid", request_url)
        self.assertIn("kind=in.", request_url)
        self.assertEqual(anon_key, "public-anon-key")
        self.assertEqual(access_token, "owner-session-token")

    def test_api_defaults_to_local_mode_and_allows_explicit_ai_opt_in(self):
        class Handler:
            command = "POST"

            def __init__(self, payload):
                encoded = json.dumps(payload).encode("utf-8")
                self.headers = {"Content-Length": str(len(encoded))}
                self.rfile = io.BytesIO(encoded)
                self.wfile = io.BytesIO()

            def send_response(self, status):
                self.status = status

            def send_header(self, name, value):
                pass

            def end_headers(self):
                pass

        with patch.object(ask_api, "_private_notes", return_value=[]), \
                patch.object(ask, "ask", return_value={"ok": True}) as run_ask:
            for payload, expected in (
                ({"question": "test"}, False),
                ({"question": "test", "ai_mode": "ai"}, True),
            ):
                handler = Handler(payload)
                ask_api.handle(handler, type("Parsed", (), {"path": "/api/ask/query"})())
                self.assertEqual(handler.status, 200)
                self.assertEqual(run_ask.call_args.kwargs["use_llm"], expected)


if __name__ == "__main__":
    unittest.main()
