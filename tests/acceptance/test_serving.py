from contextlib import closing
import http.client
import json
from pathlib import Path
import socket
import subprocess
import tempfile
import time
import unittest


class StaticServingTest(unittest.TestCase):
    def test_shipped_mockup_has_inline_sleep_target(self):
        self.assertIn("asleep by 10:30 AM", Path("site/index.html").read_text())

    def test_root_serves_html(self):
        dockerfile = Path("Dockerfile").read_text()
        command = json.loads(next(
            line.removeprefix("CMD ") for line in dockerfile.splitlines()
            if line.startswith("CMD ")
        ))
        self.assertEqual(command[-1], "8080")
        with socket.socket() as listener:
            listener.bind(("127.0.0.1", 0))
            port = listener.getsockname()[1]
        html = b"<!doctype html><title>Sprout Track fixture</title>"
        with tempfile.TemporaryDirectory() as directory:
            Path(directory, "index.html").write_bytes(html)
            server = subprocess.Popen(
                [*command[:-1], str(port)], cwd=directory,
                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            )
            self.addCleanup(server.wait, timeout=5)
            self.addCleanup(server.terminate)
            for _ in range(100):
                with closing(http.client.HTTPConnection("127.0.0.1", port, timeout=1)) as client:
                    try:
                        client.request("GET", "/")
                    except ConnectionRefusedError:
                        time.sleep(0.02)
                        continue
                    response = client.getresponse()
                    self.assertEqual(response.status, 200)
                    self.assertEqual(response.headers.get_content_type(), "text/html")
                    self.assertEqual(response.read(), html)
                    return
            self.fail("HTTP server did not start")
