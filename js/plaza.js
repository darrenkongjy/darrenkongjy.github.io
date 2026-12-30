// The opening picture: a small crowd that keeps walking to its goal and slides sideways around obstacles.
// Written for this site to show the idea. It is not code from any employer's project.
{
  const cv = document.getElementById('plaza'), c = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shirts = ['#ffffff', '#ffd23f', '#ff7a5c', '#8fd8ff', '#ffb3c7', '#1b2350'];
  const hairs = ['#23180f', '#4a2f1b', '#15161a', '#7a4a22'];
  let W = 0, H = 0, discs = [], people = [], running = false, last = 0;

  const start = () => [[.24, .3, 34], [.62, .2, 28], [.46, .52, 42], [.8, .56, 32], [.2, .7, 28]]
    .map(([x, y, r]) => ({ x: x * W, y: y * H, r: r * Math.min(1, W / 620) }));

  const crowd = () => {
    const n = Math.round(Math.min(26, Math.max(12, W * H / 17000)));
    people = Array.from({ length: n }, (_, i) => {
      const dir = i % 2 ? 1 : -1, lane = H * (.08 + .74 * (i + .5) / n);
      return { x: Math.random() * W, y: lane, lane, dir, push: 0, v: 34 + Math.random() * 26,
               t: Math.random() * 6, shirt: shirts[i % shirts.length], hair: hairs[i % hairs.length] };
    });
  };

  const step = dt => {
    for (const p of people) {
      let want = 0;
      for (const d of discs) {
        const ahead = (d.x - p.x) * p.dir, side = p.y - d.y, room = d.r + 17;
        if (ahead < -room || ahead > room + 60 || Math.abs(side) >= room) continue;
        want += (side >= 0 ? 1 : -1) * (room - Math.abs(side)) * 4;
      }
      // nothing in the way: drift back to the original line, if the way back is clear
      if (!want) {
        const back = Math.max(-26, Math.min(26, p.lane - p.y)), ny = p.y + back * .4;
        const blocked = discs.some(d => Math.abs(d.x - p.x) < d.r + 40 && Math.abs(ny - d.y) < d.r + 18);
        want = blocked ? 0 : back;
      }
      want = Math.max(-75, Math.min(75, want));
      p.push += (want - p.push) * Math.min(1, dt * 7);
      p.x += p.dir * p.v * dt;
      p.y += p.push * dt;
      p.t += dt * p.v * .16;
      if (p.x > W + 30) { p.x = -30; p.y = p.lane; p.push = 0; }
      if (p.x < -30) { p.x = W + 30; p.y = p.lane; p.push = 0; }
    }
  };

  const oval = (x, y, a, b, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); };

  const draw = () => {
    c.fillStyle = '#2f55d4'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#3a60de';
    const s = 64;
    for (let y = 0, r = 0; y < H; y += s, r++) for (let x = r % 2 ? s : 0; x < W; x += s * 2) c.fillRect(x, y, s, s);
    for (const d of discs) { // shadows first, all falling the same way
      oval(d.x + d.r * .34, d.y + d.r * .4, d.r, d.r, '#2140a8');
    }
    for (const p of people) oval(p.x + 6, p.y + 8, 11, 12, '#2140a8');
    for (const d of discs) {
      oval(d.x, d.y, d.r, d.r, '#f3f5fb');
      oval(d.x, d.y, d.r * .82, d.r * .82, '#1f6b4a');
      for (let i = 0; i < 7; i++) {
        const a = i * .9 + d.x, k = d.r * .42;
        oval(d.x + Math.cos(a) * k, d.y + Math.sin(a) * k, d.r * .32, d.r * .32, i % 2 ? '#2c8a5f' : '#37a372');
      }
      oval(d.x - d.r * .16, d.y - d.r * .2, d.r * .3, d.r * .3, '#5cc48f');
    }
    for (const p of people) {
      const sw = Math.sin(p.t) * 6;
      c.save(); c.translate(p.x, p.y); c.rotate(p.push / 75 * .45 * p.dir); c.scale(p.dir, 1);
      oval(sw, -5, 6, 3.4, '#1b2350'); oval(-sw, 5, 6, 3.4, '#1b2350');
      oval(0, 0, 7, 12, p.shirt);
      oval(1, 0, 6.4, 6.4, p.hair); oval(4, 0, 3.4, 4.6, '#f0c39c');
      c.restore();
    }
  };

  const frame = t => {
    if (!running) return;
    step(Math.min(.05, (t - last) / 1000)); last = t; draw(); requestAnimationFrame(frame);
  };
  const size = () => {
    const b = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1);
    if (!b.width || (Math.abs(b.width - W) < 1 && Math.abs(b.height - H) < 1)) return;
    const ow = W, oh = H;
    W = b.width; H = b.height; cv.width = W * k; cv.height = H * k; c.setTransform(k, 0, 0, k, 0, 0);
    if (ow) { // window resized: keep everyone, and every planter, in the same relative place
      for (const o of [...discs, ...people]) { o.x *= W / ow; o.y *= H / oh; }
      for (const p of people) p.lane *= H / oh;
    } else {
      discs = start(); crowd();
      for (let i = 0; i < 240; i++) step(.033);
    }
    draw();
  };
  const sizer = new ResizeObserver(size); sizer.observe(cv);
  const seen = new IntersectionObserver(([e]) => {
    const go = e.isIntersecting && !still;
    if (go && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    if (!go) running = false;
  });
  seen.observe(cv);

  cv.addEventListener('click', e => {
    const b = cv.getBoundingClientRect();
    discs.push({ x: e.clientX - b.left, y: e.clientY - b.top, r: 26 + Math.random() * 12 });
    if (discs.length > 14) discs.shift();
    draw();
  });
  document.getElementById('clear').addEventListener('click', () => { discs = start(); draw(); });
}
