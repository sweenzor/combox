"""Build index.html: one self-contained page with the fonts and voice clips inlined."""
import base64, json, pathlib

root = pathlib.Path(__file__).parent


def b64(path):
    return base64.b64encode(path.read_bytes()).decode()


voice = {p.stem: b64(p) for p in sorted((root / "voice").glob("*.mp3"))}
page = (root / "src.html").read_text()
page = page.replace("__DEP__", b64(root / "fonts/departure-mono-latin-400-normal.woff2"))
page = page.replace("__INTER__", b64(root / "fonts/inter-latin-wght-normal.woff2"))
page = page.replace("__GEIST__", b64(root / "fonts/geist-mono-latin-wght-normal.woff2"))
page = page.replace("__ICON__", b64(root / "hosting/favicon.svg"))
page = page.replace("__VOICE__", json.dumps(voice))
(root / "index.html").write_text(page)
