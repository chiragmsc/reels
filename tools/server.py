#!/usr/bin/env python3
"""Local server for the reel studio. Serves the Reels folder and saves
recorded videos sent to POST /save?name=ep01.mp4 into out/.

Usage:  /usr/bin/python3 tools/server.py   then open http://localhost:8765/studio/
"""
import http.server, os, re, shutil, subprocess, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8765

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def reply(self, code, text):
        self.send_response(code)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.end_headers()
        self.wfile.write(text.encode())

    def do_POST(self):
        url = urllib.parse.urlparse(self.path)
        # Exact-frame export: /render/<ep>/reset, /render/<ep>/f00012.jpg, /render/<ep>/audio.wav, /encode/<ep>
        m = re.fullmatch(r"/render/([A-Za-z0-9_-]+)/(reset|f\d{5}\.jpg|audio\.wav)", url.path)
        if m:
            ep, item = m.groups()
            d = os.path.join(ROOT, "out", "_render", ep)
            data = self.rfile.read(int(self.headers.get("Content-Length", 0)))
            if item == "reset":
                shutil.rmtree(d, ignore_errors=True)
                os.makedirs(d)
            else:
                with open(os.path.join(d, item), "wb") as f:
                    f.write(data)
            return self.reply(200, "ok")
        m = re.fullmatch(r"/encode/([A-Za-z0-9_-]+)", url.path)
        if m:
            ep = m.group(1)
            fps = urllib.parse.parse_qs(url.query).get("fps", ["30"])[0]
            enc = os.path.join(ROOT, "tools", ".bin", "encode")
            if not os.path.exists(enc):
                os.makedirs(os.path.dirname(enc), exist_ok=True)
                subprocess.run(["swiftc", "-O", os.path.join(ROOT, "tools", "encode.swift"), "-o", enc], check=True)
            d = os.path.join(ROOT, "out", "_render", ep)
            r = subprocess.run([enc, d, os.path.join(ROOT, "out", ep + ".mp4"), fps], capture_output=True, text=True)
            if r.returncode == 0:
                shutil.rmtree(d, ignore_errors=True)
            return self.reply(200 if r.returncode == 0 else 500, (r.stdout + r.stderr).strip())
        if url.path != "/save":
            self.send_error(404); return
        name = urllib.parse.parse_qs(url.query).get("name", ["reel.mp4"])[0]
        name = re.sub(r"[^A-Za-z0-9_.-]", "_", os.path.basename(name))
        data = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        os.makedirs(os.path.join(ROOT, "out"), exist_ok=True)
        with open(os.path.join(ROOT, "out", name), "wb") as f:
            f.write(data)
        self.send_response(200)
        self.send_header("Content-Type", "text/plain")
        self.end_headers()
        self.wfile.write(f"saved out/{name} ({len(data)} bytes)".encode())

if __name__ == "__main__":
    print(f"Studio: http://localhost:{PORT}/studio/")
    http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
