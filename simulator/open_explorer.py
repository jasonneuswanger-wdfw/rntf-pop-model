"""Open the built explorer on this computer and serve it until the window closes."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import socket
from urllib.error import URLError
from urllib.request import urlopen
import webbrowser


class LocalServer(ThreadingHTTPServer):
    allow_reuse_address = False

    def server_bind(self):
        if hasattr(socket, "SO_EXCLUSIVEADDRUSE"):
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()


def main():
    address = ("127.0.0.1", 8771)
    url = f"http://{address[0]}:{address[1]}/"
    folder = Path(__file__).resolve().parent / "dist"
    if not (folder / "index.html").is_file():
        raise SystemExit("Build the explorer first. From simulator, run npm ci and npm run build.")
    handler = partial(SimpleHTTPRequestHandler, directory=str(folder))
    try:
        server = LocalServer(address, handler)
    except OSError as error:
        try:
            with urlopen(url, timeout=2) as response:
                existing = response.read(8192)
        except (OSError, URLError):
            existing = b""
        if (folder / "index.html").read_bytes() != existing:
            raise SystemExit(f"Port 8771 is in use by another service or build. {error}") from error
        webbrowser.open(url)
        return
    with server:
        print(f"Resident Trout Population Simulator at {url}. Press Ctrl+C to stop this server.", flush=True)
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
