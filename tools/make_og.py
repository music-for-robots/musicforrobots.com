"""Remakes assets/og.png (the 1200x630 link preview) from the synced art.

    python tools/make_og.py

Run it after tools/sync_art.py if Grunt or the Zone 1 skyline changed.
Everything is drawn at one pixel size (5x) with no smoothing."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

A = Path(__file__).resolve().parent.parent / "assets"
W, H, S = 1200, 630, 5
CROP_X = 1148          # skyline column at the left edge; puts the big wheel between title and Grunt

plate = Image.open(A / "sprites/zone1_wide.png").convert("RGB")
rows = H // S
top = plate.height - rows
im = plate.crop((CROP_X, top, CROP_X + W // S, plate.height)).resize((W, H), Image.NEAREST).convert("RGBA")

# Darken the left so the title reads.
shade = Image.new("L", (W, 1))
shade.putdata([int(200 * max(0, 1 - x / 900)) for x in range(W)])
im.paste(Image.new("RGBA", (W, H), (6, 12, 20, 255)), (0, 0), shade.resize((W, H)))

grunt = Image.open(A / "sprites/grunt_idle_parallel.png").convert("RGBA").crop((0, 0, 108, 84))
grunt = grunt.crop(grunt.getbbox())
grunt = grunt.resize((grunt.width * S, grunt.height * S), Image.NEAREST)
im.alpha_composite(grunt, (W - grunt.width - 40, H - grunt.height - 25))

d = ImageDraw.Draw(im)
big = ImageFont.truetype(str(A / "fonts/Orbitron-VariableFont_wght.ttf"), 120)
big.set_variation_by_axes([800])
small = ImageFont.truetype(str(A / "fonts/WARDENTerminalMono.ttf"), 32)
for text, y, col in (("TROUBLE", 250, (240, 250, 255)), ("SHOOTERS", 370, (0, 229, 204))):
    d.text((62, y), text, font=big, fill=col, anchor="ls")
d.text((66, 440), "Roguelite run-and-gun · 1-4 players", font=small, fill=(224, 248, 252), anchor="ls")
d.text((66, 490), "Free demo on Steam", font=small, fill=(255, 220, 80), anchor="ls")
im.convert("RGB").save(A / "og.png", optimize=True)
