"""Local API and command line entry point for the speedrun notes companion.

The companion is read-only. It serves the act route, the gem vendor map and the
per-class notes from a hand-maintained snapshot. It does not read game memory,
does not attach to the game process and does not send anything off the machine.

Run the API:
    python src/backend/main.py

Print a short summary:
    python src/backend/main.py --summary
"""

from __future__ import annotations

import argparse
import json
from dataclasses import asdict
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any
from urllib.parse import parse_qs, urlparse

try:
    from .act_router import ActRouter
    from .class_notes import ClassNotesBook
    from .gem_vendor_map import GemVendorMap
except ImportError:
    # Running as a script: python src/backend/main.py
    from act_router import ActRouter
    from class_notes import ClassNotesBook
    from gem_vendor_map import GemVendorMap

HOST = "127.0.0.1"
DEFAULT_PORT = 8825
CORS_HEADERS = (
    ("Access-Control-Allow-Origin", "*"),
    ("Access-Control-Allow-Methods", "GET, OPTIONS"),
    ("Access-Control-Allow-Headers", "Content-Type"),
)


class NotesHandler(BaseHTTPRequestHandler):
    """Small JSON API for the React window."""

    server_version = "PoE2SpeedrunNotes/1.0"

    def do_OPTIONS(self) -> None:
        self._send_empty(204)

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path
        query = parse_qs(parsed.query)

        if path == "/api/health":
            self._send_json({"status": "ok", "version": "1.0.0"})
            return

        if path == "/api/route":
            self._handle_route(query)
            return

        if path == "/api/gems":
            self._handle_gems(query)
            return

        if path == "/api/classes":
            classes = []

            for name in self.server.book.list_classes():
                notes = self.server.book.get_notes(name)
                legacy = False

                if notes is not None:
                    legacy = any("Legacy class" in line for line in notes.route_notes)

                classes.append({"name": name, "legacy": legacy})

            self._send_json(
                {
                    "acts": self.server.router.list_acts(),
                    "classes": classes,
                    "vendors": self.server.vendors.count(),
                }
            )
            return

        if path == "/api/notes":
            class_name = self._text(query, "class", "")

            notes = self.server.book.get_notes(class_name)

            if notes is None:
                self._send_json({"error": "unknown class: " + class_name}, 404)
                return

            self._send_json(asdict(notes))
            return

        self._send_json({"error": "not found"}, 404)

    def _handle_route(self, query: dict[str, list[str]]) -> None:
        act_number = self._act(query)
        class_name = self._text(query, "class", "")

        if act_number is None:
            return

        try:
            route = self.server.router.get_route(act_number, class_name)
        except ValueError as error:
            self._send_json({"error": str(error)}, 400)
            return

        payload = asdict(route)
        payload["class_name"] = self.server.router.normalise_class(class_name) or "shared"
        self._send_json(payload)

    def _handle_gems(self, query: dict[str, list[str]]) -> None:
        act_number = self._act(query)

        if act_number is None:
            return

        try:
            vendors = self.server.vendors.get_vendor_gems(act_number)
        except ValueError as error:
            self._send_json({"error": str(error)}, 400)
            return

        self._send_json([asdict(vendor) for vendor in vendors])

    def _act(self, query: dict[str, list[str]]) -> int | None:
        """Return the act number, or answer 400 and return None."""
        raw = self._text(query, "act", "1")

        try:
            act_number = int(raw)
        except ValueError:
            self._send_json({"error": "act must be a number: " + raw}, 400)
            return None

        return act_number

    def log_message(self, format: str, *args: Any) -> None:
        print("[api] " + (format % args))

    @staticmethod
    def _text(query: dict[str, list[str]], key: str, fallback: str) -> str:
        values = query.get(key)

        if not values:
            return fallback

        return values[0].strip()

    def _send_json(self, payload: Any, status: int = 200) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")

        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self._send_cors()
        self.end_headers()
        self.wfile.write(body)

    def _send_empty(self, status: int) -> None:
        self.send_response(status)
        self._send_cors()
        self.end_headers()

    def _send_cors(self) -> None:
        for name, value in CORS_HEADERS:
            self.send_header(name, value)


def run_server(port: int) -> None:
    """Start the local API on the loopback interface."""
    server = ThreadingHTTPServer((HOST, port), NotesHandler)
    server.router = ActRouter()
    server.vendors = GemVendorMap()
    server.book = ClassNotesBook()

    print("Speedrun notes API listening on http://" + HOST + ":" + str(port))

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("Stopping the speedrun notes API.")
    finally:
        server.server_close()


def run_summary() -> None:
    """Print a short data summary for a terminal check."""
    router = ActRouter()
    vendors = GemVendorMap()
    book = ClassNotesBook()

    route = router.get_route(1, "Shadow")
    gems = vendors.get_vendor_gems(1)
    notes = book.get_notes("Duelist")

    print("PoE 2 Act Speedrun Notes data")
    print("  Acts             : " + str(len(router.list_acts())))
    print("  Classes          : " + str(len(router.list_classes())))
    print("  Vendor rows      : " + str(vendors.count()))
    print("  Class notes      : " + str(book.count()))
    print("  Legacy classes   : " + str(book.count_legacy()))
    print("  Act 1 steps      : " + str(len(route.quest_order)))
    print("  Act 1 skips      : " + str(len(route.zones_to_skip)))
    print("  Act 1 vendors    : " + str(len(gems)))
    print("  Shadow swap note : " + route.swap_point)
    print("  Duelist gems     : " + str(len(notes.key_gems) if notes else 0))


def main() -> None:
    parser = argparse.ArgumentParser(
        prog="poe2-speedrun-notes",
        description="Local API and CLI for the PoE 2 act speedrun notes.",
    )
    parser.add_argument(
        "--summary",
        action="store_true",
        help="print the data summary and exit",
    )
    parser.add_argument(
        "--port",
        type=int,
        default=DEFAULT_PORT,
        help="port for the local API (default: 8825)",
    )

    args = parser.parse_args()

    if args.summary:
        run_summary()
        return

    run_server(args.port)


if __name__ == "__main__":
    main()
