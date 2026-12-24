"""Draw the tab icon, an envelope breaking into pixels, as hosting/favicon.svg, favicon.ico and apple-touch-icon.png.

The game reads the amber squares back out of the icon to animate it in the tab. Needs Pillow. Run it after changing the drawing, then run build.py.
"""
import pathlib
from PIL import Image

out = pathlib.Path(__file__).parent.parent / "hosting"
AMBER, DARK = "#ffc23d", "#0b0805"
ICON = """
.bbbbbbbbbbbbbb.
bbbbbbbbbbbb#bbb
bbbbbbbbbbbbbb#b
bb#########b#bbb
bbb#######bbbb#b
bb#bb#####bb#bbb
bb##bb####bb#b#b
bb###bb##bb##bbb
bb####bbbb####bb
bb#####bb#####bb
bb############bb
bb############bb
bb############bb
bbbbbbbbbbbbbbbb
bbbbbbbbbbbbbbbb
.bbbbbbbbbbbbbb.
""".split()

path = "".join(f"M{x} {y}h1v1h-1z" for y, row in enumerate(ICON) for x, c in enumerate(row) if c == "#")
(out / "favicon.svg").write_text(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">'
    f'<path fill="{DARK}" d="M1 0h14v1h1v14h-1v1H1v-1H0V1h1z"/><path fill="{AMBER}" d="{path}"/></svg>\n')

small = Image.new("RGBA", (16, 16))
for y, row in enumerate(ICON):
    for x, c in enumerate(row):
        if c != ".":
            small.putpixel((x, y), tuple(bytes.fromhex((AMBER if c == "#" else DARK)[1:])) + (255,))
sizes = [small.resize((n, n), Image.NEAREST) for n in (16, 32, 48)]
sizes[-1].save(out / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)], append_images=sizes[:-1])

# iPhones round the corners themselves, so this one is a full square.
apple = Image.new("RGB", (180, 180), DARK)
big = small.resize((176, 176), Image.NEAREST)
apple.paste(big, (2, 2), big)
apple.save(out / "apple-touch-icon.png")
