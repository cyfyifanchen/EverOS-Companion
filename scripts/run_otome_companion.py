#!/usr/bin/env python3
"""Serve the EverOS Otome Companion Relationship Memory showcase locally.

Supports HTTP Range requests (206 Partial Content + Accept-Ranges: bytes)
so MP3 audio playback works natively across Chrome, Safari, and macOS WebViews.

Modes:
  --static  Serve the zero-dependency interactive showcase directly (default).
  --serve   Serve the showcase AND proxy live player utterances to a running
            local EverOS v2 server (default http://127.0.0.1:8000) using strict
            app_id / project_id(character) / user_id(player) isolation.

Usage:
  python3 scripts/run_otome_companion.py --static --port 8789
  python3 scripts/run_otome_companion.py --serve --everos http://127.0.0.1:8000 --port 8789
"""
from __future__ import annotations

import argparse
import http.server
import json
import mimetypes
import os
import re
import socket
import threading
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP_ID = "otome_rainy_corridor"
RANGE_RE = re.compile(r"bytes=(\d*)-(\d*)")

mimetypes.add_type("audio/mpeg", ".mp3")
mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("video/mp4", ".mp4")
mimetypes.add_type("text/vtt", ".vtt")


def _post_json(url: str, payload: dict, timeout: float = 30.0) -> tuple[int, dict]:
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        try:
            parsed = json.loads(body)
        except json.JSONDecodeError:
            parsed = {"error": body}
        return exc.code, parsed
    except Exception as exc:
        return 502, {"error": str(exc)}


def make_handler(mode: str, everos_base: str):
    base = everos_base.rstrip("/")

    class OtomeHandler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(ROOT), **kwargs)

        def end_headers(self):
            self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
            self.send_header("Pragma", "no-cache")
            self.send_header("Accept-Ranges", "bytes")
            super().end_headers()

        def _send_json(self, status: int, body: dict):
            raw = json.dumps(body, ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)

        def _serve_range_file(self, path: str, range_header: str) -> bool:
            if not os.path.isfile(path):
                return False
            m = RANGE_RE.match(range_header.strip())
            if not m:
                return False
            size = os.path.getsize(path)
            start_s, end_s = m.groups()
            start = int(start_s) if start_s else 0
            end = int(end_s) if end_s else size - 1
            if start >= size or end < start:
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{size}")
                self.end_headers()
                return True
            end = min(end, size - 1)
            length = end - start + 1
            ctype = self.guess_type(path)
            self.send_response(206)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
            self.send_header("Content-Length", str(length))
            self.end_headers()
            with open(path, "rb") as fh:
                fh.seek(start)
                # Browsers cancel an in-flight range when the player seeks or closes.
                remaining = length
                try:
                    while remaining:
                        chunk = fh.read(min(remaining, 64 * 1024))
                        if not chunk:
                            break
                        self.wfile.write(chunk)
                        remaining -= len(chunk)
                except (BrokenPipeError, ConnectionResetError):
                    self.close_connection = True
            return True

        def do_GET(self):
            if self.path == "/api/mode":
                self._send_json(200, {"mode": mode, "everos": base, "app_id": APP_ID})
                return
            range_hdr = self.headers.get("Range")
            if range_hdr:
                fs_path = self.translate_path(self.path)
                if self._serve_range_file(fs_path, range_hdr):
                    return
            super().do_GET()

        def do_POST(self):
            if self.path != "/api/remember":
                self._send_json(404, {"error": "not found"})
                return
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length).decode("utf-8") if length else "{}"
            try:
                body = json.loads(raw)
            except json.JSONDecodeError:
                self._send_json(400, {"error": "invalid json"})
                return

            project_id = str(body.get("project_id", "char_shenyan"))
            user_id = str(body.get("user_id", "player_linwan"))
            sender_name = str(body.get("sender_name", "Player"))
            text = str(body.get("content", "")).strip()
            query = str(body.get("query", text)).strip()
            if not text:
                self._send_json(400, {"error": "content is required"})
                return

            if mode != "serve":
                self._send_json(200, {
                    "live": False,
                    "note": "Running in --static preview mode; start with --serve to persist into a live EverOS server.",
                })
                return

            ts = int(time.time() * 1000)
            session_id = f"{project_id}_{user_id}_{ts}"
            t0 = time.perf_counter()
            add_status, add_res = _post_json(f"{base}/api/v2/memory/add", {
                "session_id": session_id,
                "app_id": APP_ID,
                "project_id": project_id,
                "messages": [{
                    "sender_id": user_id,
                    "sender_name": sender_name,
                    "role": "user",
                    "timestamp": ts,
                    "content": text,
                }],
            })
            flush_status, flush_res = _post_json(f"{base}/api/v2/memory/flush", {
                "session_id": session_id,
                "app_id": APP_ID,
                "project_id": project_id,
            })
            t_search = time.perf_counter()
            search_status, search_res = _post_json(f"{base}/api/v2/memory/search", {
                "app_id": APP_ID,
                "project_id": project_id,
                "user_id": user_id,
                "query": query,
                "method": "hybrid",
                "top_k": 4,
                "include_profile": True,
            })
            latency_ms = int((time.perf_counter() - t_search) * 1000)
            total_ms = int((time.perf_counter() - t0) * 1000)
            ok = add_status == 200 and flush_status == 200 and search_status == 200
            self._send_json(200 if ok else 502, {
                "live": ok,
                "latency_ms": latency_ms,
                "total_ms": total_ms,
                "add": {"status": add_status, "response": add_res},
                "flush": {"status": flush_status, "response": flush_res},
                "search": {"status": search_status, "response": search_res},
            })

        def log_message(self, fmt, *args):
            pass

    return OtomeHandler


class IPv6LoopbackHTTPServer(http.server.ThreadingHTTPServer):
    address_family = socket.AF_INET6


def main():
    parser = argparse.ArgumentParser(description="EverOS Otome Companion Showcase Server")
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--static", action="store_true", help="Serve offline interactive demo (default)")
    group.add_argument("--serve", action="store_true", help="Proxy live memory writes/search to local EverOS")
    parser.add_argument("--everos", default=os.environ.get("EVEROS_URL", "http://127.0.0.1:8000"))
    parser.add_argument("--host", default="localhost")
    parser.add_argument("--port", type=int, default=8789)
    args = parser.parse_args()

    mode = "serve" if args.serve else "static"
    handler = make_handler(mode, args.everos)
    extra_server = None
    if args.host == "localhost":
        server = http.server.ThreadingHTTPServer(("127.0.0.1", args.port), handler)
        try:
            extra_server = IPv6LoopbackHTTPServer(("::1", args.port), handler)
            threading.Thread(target=extra_server.serve_forever, daemon=True).start()
        except OSError:
            extra_server = None
        display_host = "localhost"
    else:
        server = http.server.ThreadingHTTPServer((args.host, args.port), handler)
        display_host = args.host
    print(f"EverOS Otome Companion ({mode}) running at http://{display_host}:{args.port}/", flush=True)
    if mode == "serve":
        print(f"Proxying live EverOS v2 memory calls to {args.everos}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        if extra_server is not None:
            extra_server.shutdown()


if __name__ == "__main__":
    main()
