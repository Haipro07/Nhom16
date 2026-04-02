import io
import json
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from PIL import Image
from rembg import new_session, remove


HOST = os.getenv("REMBG_HOST", "127.0.0.1")
PORT = int(os.getenv("REMBG_PORT", "5001"))
MODEL = os.getenv("REMBG_MODEL", "u2net")

_session = new_session(MODEL)


def json_bytes(payload: dict) -> bytes:
    return json.dumps(payload).encode("utf-8")


def remove_background_bytes(image_bytes: bytes, output_format: str) -> tuple[bytes, str]:
    result_bytes = remove(image_bytes, session=_session, force_return_bytes=True)

    if output_format == "image/webp":
      image = Image.open(io.BytesIO(result_bytes)).convert("RGBA")
      output = io.BytesIO()
      image.save(output, format="WEBP")
      return output.getvalue(), "image/webp"

    return result_bytes, "image/png"


class RembgHandler(BaseHTTPRequestHandler):
    server_version = "rembg-microservice/1.0"

    def do_GET(self) -> None:
        if self.path != "/health":
            self.send_response(404)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json_bytes({"error": "Not found"}))
            return

        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(
            json_bytes({"status": "ok", "model": MODEL, "service": "rembg"})
        )

    def do_POST(self) -> None:
        if self.path != "/remove-bg":
            self.send_response(404)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json_bytes({"error": "Not found"}))
            return

        try:
            content_length = int(self.headers.get("Content-Length", "0"))
            if content_length <= 0:
                raise ValueError("Missing image payload.")

            output_format = self.headers.get("X-Output-Format", "image/png").strip()
            if output_format not in {"image/png", "image/webp"}:
                raise ValueError(f"Unsupported output format: {output_format}")

            image_bytes = self.rfile.read(content_length)
            output_bytes, content_type = remove_background_bytes(
                image_bytes, output_format
            )

            self.send_response(200)
            self.send_header("Content-Type", content_type)
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(output_bytes)
        except Exception as exc:
            self.send_response(500)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json_bytes({"error": str(exc)}))

    def log_message(self, format: str, *args) -> None:
        return


if __name__ == "__main__":
    server = ThreadingHTTPServer((HOST, PORT), RembgHandler)
    print(f"rembg service running on http://{HOST}:{PORT} with model={MODEL}")
    server.serve_forever()
