// The two boss cards: little stages built from the game's own art, at the
// game's own pixel size (tools/sync_art.py copies the sheets).
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const load = (n) => { const i = new Image(); i.src = "assets/bosses/" + n + ".png"; return i; };
  const W = 400, H = 225;

  // Runs draw(ctx, seconds) while the canvas is on screen; one picture for reduced motion.
  function stage(id, images, poster, draw) {
    const cv = document.getElementById(id);
    if (!cv) return;
    const ctx = cv.getContext("2d");
    Promise.all(images.map((i) => i.decode())).then(() => {
      const paint = (t) => { ctx.imageSmoothingEnabled = false; draw(ctx, t); };
      paint(poster);
      if (still) return;
      let on = false, t = poster, last = 0;
      new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(cv);
      requestAnimationFrame(function tick(now) {
        const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
        if (on) { t += dt; paint(t); }
        requestAnimationFrame(tick);
      });
    }).catch(() => {});   // art missing: the card keeps its background
  }

  // ── THE FOREMEN ─────────────────────────────────────
  // Four men on a belt that runs left. A bar at 120 BPM to bring the next one
  // to the middle, a bar for him to play. The one out of frame is out of frame.
  const F = { men: load("foremen"), belt: load("stage_belt"), truss: load("stage_truss"), screen: load("stage_screen"),
    head: load("stage_head"), jet: load("shot_jet"), beam: load("shot_beam"), ball: load("shot_ball") };
  const LASER = 0, CANNON = 1, WAVE = 2, FLAME = 3, ORDER = [LASER, WAVE, CANNON, FLAME];
  const BEAT = 0.5, TURN = 4 * BEAT, BAR = 8 * BEAT, PITCH = 140, BELT = 182, MID = W / 2;
  // his hands, sixteenth by sixteenth: wind up, then a hit on each of the four beats
  const HIT = [5, 6, 7, 4];

  function foremen(ctx, t) {
    const n = Math.floor(t / BAR), into = t - n * BAR;
    const k = Math.min(1, into / TURN), slide = k * k * (3 - 2 * k);
    const playing = into >= TURN, bar = into - TURN, beat = Math.floor(bar / BEAT), inBeat = bar - beat * BEAT;

    // the LED wall and its spectrum
    for (let y = 0; y < H; y += 40) for (let x = 0; x < W; x += 80) ctx.drawImage(F.screen, x, y);
    const pulse = Math.exp(-((t % BEAT) / BEAT) * 2.5);
    for (let i = 0; i < 25; i++) {
      const h = Math.max(1, Math.round((3 + 5 * Math.abs(Math.sin(i * 1.7 + Math.floor(t / BEAT) * 2.3))) * (0.35 + 0.65 * pulse)));
      for (let j = 0; j < h; j++) {
        ctx.fillStyle = `rgba(${107 + j * 18},${38 + j * 15},${10 + j * 5},.75)`;
        ctx.fillRect(i * 16 + 2, BELT - 6 - j * 13, 12, 9);
      }
    }
    for (let x = 0; x < W; x += 64) ctx.drawImage(F.truss, x, -22);

    // the light on whoever is centre stage
    if (playing) {
      const g = ctx.createLinearGradient(0, 0, 0, BELT);
      g.addColorStop(0, "rgba(255,225,170,.30)"); g.addColorStop(1, "rgba(255,225,170,.06)");
      ctx.fillStyle = g; ctx.beginPath();
      ctx.moveTo(MID - 14, 0); ctx.lineTo(MID + 14, 0); ctx.lineTo(MID + 62, BELT); ctx.lineTo(MID - 62, BELT); ctx.fill();
    }

    const phase = Math.floor((n + slide) * PITCH) & 15;
    for (let x = -64; x < W + 64; x += 64) ctx.drawImage(F.belt, (phase & 7) * 64, (phase >> 3) * 32, 64, 32, x, BELT, 64, 32);
    ctx.fillStyle = "#05070b"; ctx.fillRect(0, BELT + 32, W, H - BELT - 32);

    const role = ORDER[(n + 1) % 4];
    for (let s = -1; s <= 2; s++) {
      const x = Math.round(MID + (s - slide) * PITCH), r = ORDER[(n + s + 4) % 4];
      let cell = 13 + Math.floor(t * 16) % 8;                    // arms folded, in the dark
      if (s === 1 && playing) cell = beat < 0 ? 0 : inBeat < 0.06 && beat === 0 ? 3 : HIT[Math.min(3, Math.floor(inBeat * 8))];
      ctx.drawImage(F.men, cell * 96, r * 178, 96, 178, x - 48, BELT - 178, 96, 178);
    }
    if (playing) shots(ctx, role, beat, inBeat);
  }

  function shots(ctx, role, beat, s) {
    const fade = 1 - s / BEAT;
    if (role === FLAME) {
      for (let j = 0; j < 6; j++) {
        if (j % 2 !== beat % 2) continue;
        const f = Math.min(11, Math.floor(s * 24)), x = [22, 66, 118, 282, 334, 378][j];
        ctx.drawImage(F.jet, (f % 6) * 96, Math.floor(f / 6) * 248, 96, 248, x - 24, H - 124, 48, 124);
      }
    } else if (role === LASER) {
      ctx.drawImage(F.head, 0, 0, 64, 72, MID - 118, -20, 64, 72); ctx.drawImage(F.head, 0, 0, 64, 72, MID + 54, -20, 64, 72);
      if (s > 0.24) return;
      for (const q of [-1, 1]) {
        ctx.save(); ctx.translate(MID + q * 86, 46); ctx.rotate(Math.PI / 2 - q * (0.25 + 0.2 * beat)); ctx.globalAlpha = Math.min(1, fade * 1.5);
        ctx.drawImage(F.beam, 0, 0, 256, 36, 0, -9, 256, 18); ctx.restore();
      }
    } else if (role === CANNON) {
      const q = beat % 2 ? 1 : -1, x = MID + q * (150 - s * 40), y = 10 + s * 420;
      ctx.drawImage(F.ball, (Math.floor(s * 24) % 8) * 56, 0, 56, 56, Math.round(x - 28), Math.round(y - 28), 56, 56);
    } else {
      const x = beat % 2 ? MID + 76 : MID - 76, r = 12 + s * 420;
      ctx.lineWidth = 3; ctx.strokeStyle = `rgba(255,224,77,${0.9 * fade})`; ctx.beginPath(); ctx.arc(x, BELT - 30, r, 0, 7); ctx.stroke();
      ctx.lineWidth = 1; ctx.strokeStyle = `rgba(255,250,220,${fade})`; ctx.beginPath(); ctx.arc(x, BELT - 30, r + 3, 0, 7); ctx.stroke();
    }
  }
  stage("foremen-stage", Object.values(F), TURN + 0.3, foremen);

  // ── THE BLOOM ───────────────────────────────────────
  // The bestiary's reel: [picture, ticks], 24 a second (ReelArt.cs, "bossbloom").
  const B = { reel: load("bloom"), cave: load("cave") };
  const PLAY = [];
  for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) PLAY.push([i, 4]);
  for (let i = 8; i < 19; i++) PLAY.push([i, 3]);
  for (let k = 0; k < 5; k++) for (let i = 19; i < 27; i++) PLAY.push([i, 3]);
  for (let i = 18; i > 10; i--) PLAY.push([i, 2]);
  const TICKS = PLAY.reduce((a, [, n]) => a + n, 0);
  const SPORES = Array.from({ length: 26 }, (_, i) => ({ x: (i * 97) % W, y: (i * 53) % H, v: 5 + (i % 5) * 3, p: i }));

  function bloom(ctx, t) {
    let k = Math.floor(t * 24) % TICKS, cell = 0;
    for (const [c, n] of PLAY) { if (k < n) { cell = c; break; } k -= n; }
    ctx.drawImage(B.cave, 610, 0, 134, 99, 0, H - 297, 402, 297);
    ctx.fillStyle = "rgba(4,12,12,.45)"; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(MID, 140, 10, MID, 140, 170), a = cell > 10 ? 0.34 : 0.12;
    g.addColorStop(0, `rgba(255,140,40,${a})`); g.addColorStop(1, "rgba(255,140,40,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(B.reel, (cell % 8) * 232, Math.floor(cell / 8) * 239, 232, 239, MID - 116, H - 14 - 239, 232, 239);
    for (const s of SPORES) {
      const y = (((s.y - t * s.v) % H) + H) % H, x = s.x + Math.sin(t + s.p) * 6;
      ctx.fillStyle = s.p % 3 ? "rgba(190,255,90,.55)" : "rgba(255,190,80,.7)";
      ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
  }
  stage("bloom-stage", Object.values(B), 5.5, bloom);
})();
