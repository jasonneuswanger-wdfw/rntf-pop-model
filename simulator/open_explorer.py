"""Open the built explorer on this computer and serve it until the window closes."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import URLError
from urllib.request import urlopen
import webbrowser


def main():
    address = ("127.0.0.1", 8771)
    url = f"http://{address[0]}:{address[1]}/"
    folder = Path(__file__).resolve().parent / "dist"
    if not (folder / "index.html").is_file():
        raise SystemExit("Build the explorer first. From simulator, run npm ci and npm run build.")
    handler = partial(SimpleHTTPRequestHandler, directory=str(folder))
    try:
        server = ThreadingHTTPServer(address, handler)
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
        print(f"Population explorer at {url}. Press Ctrl+C to stop this server.", flush=True)
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
