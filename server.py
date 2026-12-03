#!/usr/bin/env python3
"""
خادم شاشة المسجد المحلي (الجمهورية الجزائرية)
يخدم شاشة التلفاز + لوحة تحكم الإمام عبر الهاتف على نفس شبكة الـ Wi-Fi (/remote.html)
بدون أي مكتبات خارجية (Python 3 قياسي فقط).
"""
import http.server
import json
import os
import socket
import time
from urllib.parse import urlparse

PORT = 8765
ROOT_DIR = os.path.dirname(os.path.abspath(__file__))

# قائمة الأوامر المرسلة من هاتف الإمام إلى شاشة التلفاز
REMOTE_COMMANDS = []
TV_STATE = {
    "mosqueName": "مسجد الرحمة",
    "wilaya": "الجزائر العاصمة",
    "theme": "emerald",
    "scene": "nabawi-photo",
    "layout": "sanctuary",
    "updatedAt": 0,
}


def get_lan_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


class MosqueTVHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        self.send_header("Access-Control-Allow-Origin", "*")
        super().end_headers()

    def _send_json(self, data, status=200):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/info":
            lan_ip = get_lan_ip()
            self._send_json({
                "lanIp": lan_ip,
                "port": PORT,
                "remoteUrl": f"http://{lan_ip}:{PORT}/remote.html",
                "tvUrl": f"http://{lan_ip}:{PORT}/",
                "state": TV_STATE,
            })
            return

        if parsed.path == "/api/poll":
            # التلفاز يسحب الأوامر الجديدة من هاتف الإمام كل ثانية
            cmds = list(REMOTE_COMMANDS)
            REMOTE_COMMANDS.clear()
            self._send_json({"commands": cmds, "ts": int(time.time() * 1000)})
            return

        super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        length = int(self.headers.get("Content-Length", 0))
        raw = self.rfile.read(length) if length > 0 else b"{}"
        try:
            payload = json.loads(raw.decode("utf-8"))
        except Exception:
            payload = {}

        if parsed.path == "/api/command":
            cmd = {
                "id": int(time.time() * 1000),
                "action": payload.get("action", ""),
                "value": payload.get("value", ""),
            }
            REMOTE_COMMANDS.append(cmd)
            if len(REMOTE_COMMANDS) > 20:
                del REMOTE_COMMANDS[:-20]
            self._send_json({"ok": True, "queued": cmd})
            return

        if parsed.path == "/api/state":
            TV_STATE.update(payload)
            TV_STATE["updatedAt"] = int(time.time() * 1000)
            self._send_json({"ok": True})
            return

        self._send_json({"error": "Not found"}, status=404)

    def log_message(self, format, *args):
        # تقليل الضجيج في السجل
        pass


if __name__ == "__main__":
    lan_ip = get_lan_ip()
    server = http.server.ThreadingHTTPServer(("0.0.0.0", PORT), MosqueTVHandler)
    print(f"[Masjid Algeria TV] TV Display : http://{lan_ip}:{PORT}/")
    print(f"[Masjid Algeria TV] Imam Remote: http://{lan_ip}:{PORT}/remote.html")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.server_close()
