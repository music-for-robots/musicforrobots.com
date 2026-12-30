# musicforrobots.com

Landing page for TROUBLE SHOOTERS. Plain static HTML, served by GitHub Pages.

- `index.html` is the landing page (CSS inline, no build step). `press/` is the press kit.
- `vsts/` is the Free VSTs page. Each plugin is one `<article class="plugin">` card, so to add a plugin, copy a card, drop a UI screenshot in `vsts/img/`, and link the plugin repo's `releases/latest`.
- `python tools/sync_art.py "<path to the game repo>"` copies every piece of game art the site uses (operatives, items, drone demo, zones, boss stages). Never edit those PNGs here. If a sheet changes size, the script prints the new cell numbers for `index.html`.
- `assets/boss-stage.js` draws the two boss cards and `assets/dsco-demo.js` the drone demo, both on a canvas.
- `assets/sprites/` are copied from the game repo (`Assets/Resources/Sprites/`). Sprite strips animate in CSS via `--w/--h` (cell px), `--n` (frames), `--s` (scale).
- `assets/fonts/` are Orbitron (SIL OFL, see LICENSE.txt) and the game's own WARDEN Terminal face.
- `assets/og.png` is the 1200x630 link-preview image, made by `python tools/make_og.py`.
- `assets/video/` is the hero loop: 24 s, no audio, no text, 30 fps, faststart, about 2.3 Mbps at 1080p and 1.2 Mbps at 720p for phones. It is cut from recorded gameplay by the `hero` cut in the game project's trailer tools. `hero-poster.jpg` is its first frame, so replace all three together.
- `CNAME` binds the custom domain; `.nojekyll` skips Jekyll processing.

Preview locally: `python -m http.server 8750` and open http://localhost:8750
