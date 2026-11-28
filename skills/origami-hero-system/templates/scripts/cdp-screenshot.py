"""Small CDP helper: screenshot a URL at an exact CSS viewport size."""

from __future__ import annotations

import base64
import json
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

import websocket

CHROME = r"C:\Users\jishu\AppData\Local\Chromium\Application\chrome.exe"
PORT = 9333


def main() -> None:
    width = int(sys.argv[1]) if len(sys.argv) > 1 else 390
    height = int(sys.argv[2]) if len(sys.argv) > 2 else 1400
    out = Path(sys.argv[3]) if len(sys.argv) > 3 else Path("cdp-shot.png")
    url = sys.argv[4] if len(sys.argv) > 4 else "http://localhost:3000"

    profile = Path(r"C:\Users\jishu\AppData\Local\Temp\opencode\cdp-profile") / str(time.time_ns())
    proc = subprocess.Popen(
        [
            CHROME, "--headless=new", "--no-sandbox", "--disable-dev-shm-usage",
            "--hide-scrollbars", "--force-prefers-reduced-motion=reduce",
            f"--remote-debugging-port={PORT}", "--remote-allow-origins=*",
            f"--user-data-dir={profile}", "about:blank",
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    ws = None
    try:
        for _ in range(80):
            try:
                with urllib.request.urlopen(f"http://127.0.0.1:{PORT}/json/list", timeout=0.5) as r:
                    pages = json.load(r)
                candidates = [
                    p for p in pages
                    if p.get("type") == "page" and p.get("url", "").startswith(("http", "about:blank"))
                ]
                if candidates:
                    ws = websocket.create_connection(candidates[0]["webSocketDebuggerUrl"], timeout=20)
                    pages = candidates
                    break
            except Exception:
                time.sleep(0.25)
        if ws is None:
            raise RuntimeError("could not connect to Chrome DevTools")

        msg_id = 0

        def send(method: str, params: dict | None = None) -> dict:
            nonlocal msg_id
            msg_id += 1
            ws.send(json.dumps({"id": msg_id, "method": method, "params": params or {}}))
            while True:
                response = json.loads(ws.recv())
                if response.get("id") == msg_id:
                    return response

        send("Page.enable")
        send("Page.navigate", {"url": url})
        time.sleep(3)
        print("page:", pages[0].get("url"), "target:", send("Runtime.evaluate", {
            "expression": "location.href + ' ' + innerWidth", "returnByValue": True,
        })["result"]["result"].get("value"))
        print("emulation:", send("Emulation.setDeviceMetricsOverride", {
            "width": width,
            "height": height,
            "deviceScaleFactor": 1,
            "mobile": False,
            "screenWidth": width,
            "screenHeight": height,
        }))
        time.sleep(2)

        metrics = send("Runtime.evaluate", {
            "expression": "JSON.stringify({w:innerWidth,sw:document.documentElement.scrollWidth,"
                          "sh:document.documentElement.scrollHeight,state:document.querySelector('canvas')?.dataset.state})",
            "returnByValue": True,
        })
        print("metrics:", metrics["result"]["result"].get("value"))

        ws.settimeout(60)
        shot = send("Page.captureScreenshot", {
            "format": "png",
            "captureBeyondViewport": False,
            "fromSurface": True,
        })
        out.write_bytes(base64.b64decode(shot["result"]["data"]))
        print("wrote", out)
    finally:
        if ws is not None:
            ws.close()
        proc.terminate()


if __name__ == "__main__":
    main()
