"""Copies the game's current art into the site.

    python tools/sync_art.py "C:/path/to/Trouble Shooters"

Re-run after a repaint. Strips keep their cells but lose the empty rows under the feet; it prints each strip's cell size and
frame count, which must match --w/--h/--n in index.html and the numbers in dsco-demo.js and boss-stage.js."""
import os, sys
from PIL import Image

SPR = os.path.join(sys.argv[1], 'Assets', 'Resources', 'Sprites')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
def load(p): return Image.open(os.path.join(SPR, p + '.png')).convert('RGBA')
def save(im, p): im.save(os.path.join(OUT, p), optimize=True)

# Operatives and the drone: one row of cells, stood on the bottom of the picture.
for src, cell in (('Grunt/grunt_idle_parallel', 108), ('Grunt/grunt_run_parallel', 108), ('Tank/tank_idle', 128), ('Tank/tank_run', 128),
                  ('Doc/doc_idle_parallel', 108), ('Doc/doc_run_parallel', 108), ('Wraith/wraith_idle_parallel', 112), ('Wraith/wraith_run_parallel', 112)):
    im = load('Players/' + src); im = im.crop((0, 0, im.width, im.getbbox()[3])); name = src.split('/')[1]
    save(im, f'sprites/{name}.png'); print(f'{name}: --w:{cell};--h:{im.height};--n:{im.width // cell}')
save(load('Players/Dsco/dsco_idle'), 'sprites/dsco_idle.png')
for p in ('Grunt', 'Tank', 'Doc', 'Wraith', 'Grunt_yawn', 'Tank_laugh', 'Doc_reading'): save(load('Portraits/' + p), f'sprites/{p}.png')

# Item icons: whatever the page already shows.
for f in os.listdir(os.path.join(OUT, 'items')): save(load('Items/' + f[:-4]), 'items/' + f)

# The drone demo.
for p in ('Players/Grunt/grunt_idle_fire_parallel', 'Players/Dsco/dsco_pickup', 'Players/Dsco/dsco_carry', 'Players/Dsco/dsco_kick', 'Players/Dsco/dsco_drop',
          'Enemies/Chaff/chaff_run', 'Fx/explosion_medium', 'Weapons/scrap_smg', 'Weapons/auto_shotgun', 'Weapons/railgun', 'Weapons/Anim/scrap_smg_cycle',
          'Weapons/Anim/auto_shotgun_cycle', 'Weapons/Anim/railgun_cycle', 'Weapons/Flash/muzzle_scrap_smg', 'Weapons/Flash/muzzle_auto_shotgun', 'Weapons/Flash/muzzle_m90'):
    save(load(p), f'dsco/{p.split("/")[-1]}.png')

# Zones: a 16:9 window on each one's flattened backdrop, by the x it is centred on.
for z, cx in ((1, 1327), (2, 1935), (3, 815), (4, 770), (5, 392)):
    im = load(f'Bestiary/place_zone{z}'); w = round(im.height * 16 / 9); x = cx - w // 2; save(im.crop((x, 0, x + w, im.height)).convert('RGB'), f'sprites/zone{z}.png')
save(load('Bestiary/place_zone1').convert('RGB'), 'sprites/zone1_wide.png')

# THE FOREMEN: every man flattened at his podium. A row each; 13 cells centre stage and firing, then 8 waiting in the dark.
F = 'Bosses/Foremen/Painted/'; W, H = 96, 178; JOIN = H - 92
LAMP = dict(laser=(255, 158, 51), cannon=(219, 230, 242), shockwave=(255, 224, 77), flame=(255, 77, 41)); SIDE = (.52, .53, .64)   # TheForemenView.cs
sheet = Image.new('RGBA', (W * 21, H * 4)); legs = load(F + 'legs_0')
def tint(im, rgb): r, g, b, a = im.split(); return Image.merge('RGBA', [c.point(lambda v, k=k: int(v * k)) for c, k in zip((r, g, b), rgb)] + [a])
for row, role in enumerate(LAMP):
    pod = load(F + role + '_podium').crop((0, 0, 96, 128)); lamp = tint(load(F + role + '_lights').crop((0, 0, 96, 128)), [c / 255 for c in LAMP[role]])
    for col in range(21):
        clip, i = ('attack_0', col) if col < 13 else ('block_0', col - 13); s = load(F + f'{role}_{clip}'); x, y = i % 8 * 96, i // 8 * 84
        man = Image.new('RGBA', (W, H)); man.alpha_composite(legs.crop((i % 8 * 80, 0, i % 8 * 80 + 80, 92)), (8, H - 92))
        man.alpha_composite(s.crop((x, y, x + 96, y + 84)), (0, JOIN - 84)); man.alpha_composite(pod, (0, H - 128))
        if col < 13: man.alpha_composite(lamp, (0, H - 128))
        else: man = tint(man, SIDE)
        sheet.alpha_composite(man, (col * W, row * H))
os.makedirs(os.path.join(OUT, 'bosses'), exist_ok=True); save(sheet, 'bosses/foremen.png')
for p in ('stage_belt', 'stage_truss', 'stage_screen', 'stage_head', 'shot_jet', 'shot_beam', 'shot_ball'): save(load(F + p), f'bosses/{p}.png')

# THE BLOOM: the bestiary's own reel (its timing is copied into boss-stage.js from ReelArt.cs).
save(load('Bestiary/bossbloom'), 'bosses/bloom.png'); save(load('Bestiary/place_zone2').convert('RGB'), 'bosses/cave.png')
