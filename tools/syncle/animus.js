const ANIMUS = (function () {
  const TAU = Math.PI * 2;
  const SEQ_HUES = [215, 188, 262, 160, 38, 205, 172, 285, 8, 145, 28, 235, 45];
  const LOOKS = { azure: 215, aurora: 172, ember: 14, jade: 150, gold: 42, violet: 268 };
  function hsl(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360; s /= 100; l /= 100;
    const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    return [Math.round(f(h + 1 / 3) * 255), Math.round(f(h) * 255), Math.round(f(h - 1 / 3) * 255)];
  }
  function pal(h) { return { a: hsl(h, 74, 38), b: hsl(h - 18, 92, 60), c: hsl(h + 34, 84, 64) }; }
  const rgba = (c, o) => "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + o + ")";
  const mixc = (x, y, k) => [x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k, x[2] + (y[2] - x[2]) * k];
  const W3 = [255, 255, 255];
  function hash(a, b) { let x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }
  function hexPts(cx, cy, r, rot, sq) {
    const o = [];
    for (let i = 0; i < 6; i++) { const an = rot + i * TAU / 6; o.push([cx + Math.cos(an) * r, cy + Math.sin(an) * r * sq]); }
    return o;
  }
  function poly(ctx, pts) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); }

  function paint(ctx, w, h, t, o) {
    o = o || {};
    const P = o.pal || pal(o.hue === undefined ? 215 : o.hue);
    const mood = o.mood || "corridor";
    const vx = w * (o.vx === undefined ? .5 : o.vx), vy = h * (o.vy === undefined ? .42 : o.vy);
    const M = Math.max(w, h), m = Math.min(w, h) * (o.zoom || 1);
    const calm = o.calm === undefined ? 1 : o.calm, dk = !!o.dark;
    const HI = dk ? mixc([20, 28, 38], P.b, .35) : W3, NEU = dk ? [170, 190, 215] : [96, 108, 128];
    let g = ctx.createLinearGradient(0, 0, 0, h);
    if (dk) { g.addColorStop(0, rgba(mixc([9, 13, 18], P.a, .1), 1)); g.addColorStop(.5, "rgba(13,19,25,1)"); g.addColorStop(1, rgba(mixc([10, 15, 20], P.b, .1), 1)); }
    else { g.addColorStop(0, rgba(mixc([244, 246, 250], P.a, .07), 1)); g.addColorStop(.5, "rgba(252,253,254,1)"); g.addColorStop(1, rgba(mixc([240, 243, 248], P.b, .1), 1)); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    g = ctx.createRadialGradient(w * .12, h * .1, 0, w * .12, h * .1, M * .6);
    g.addColorStop(0, rgba(P.c, .16)); g.addColorStop(1, rgba(P.c, 0));
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    g = ctx.createRadialGradient(w * .92, h * .95, 0, w * .92, h * .95, M * .55);
    g.addColorStop(0, rgba(P.b, .18)); g.addColorStop(1, rgba(P.b, 0));
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

    const N = 17, GROW = 1.31, base = m * .03, sq = .86, rot = TAU / 12;
    const sp = (o.speed === undefined ? .11 : o.speed) * t + (o.off || 0), k = Math.floor(sp), fr = sp - k;
    const broken = mood === "desync";
    const rings = [];
    for (let j = 0; j < N; j++) {
      const z = j + fr, id = j - k, r = base * Math.pow(GROW, z);
      let cx = vx, cy = vy, rr = rot + Math.sin(id * 1.7) * .035;
      if (broken) { cx += (hash(id, 3) - .5) * r * .22; cy += (hash(id, 4) - .5) * r * .16; rr += (hash(id, 5) - .5) * .5; }
      rings.push({ z, id, r, pts: hexPts(cx, cy, r, rr, sq) });
    }
    for (let j = N - 2; j >= 0; j--) {
      const A = rings[j], B = rings[j + 1];
      const fade = Math.min(1, A.z / 2.2) * Math.min(1, (N - 1 - A.z) / 2.5);
      for (let s = 0; s < 6; s++) {
        const hv = hash(A.id, s);
        const q = [A.pts[s], A.pts[(s + 1) % 6], B.pts[(s + 1) % 6], B.pts[s]];
        const shade = s === 4 || s === 5 ? 0 : s === 0 || s === 3 ? .45 : 1;
        poly(ctx, q);
        ctx.fillStyle = rgba(mixc(NEU, P.a, .35), (.02 + shade * .06 + ((A.id + s) % 2 ? .02 : 0)) * fade * calm);
        ctx.fill();
        if (hv > .8) {
          const near = 1 - .8 * Math.min(1, A.z / (N - 3));
          const pulse = .5 + .5 * Math.sin(t * .45 + hv * 40);
          const lg = ctx.createLinearGradient(q[0][0], q[0][1], q[2][0], q[2][1]);
          lg.addColorStop(0, rgba(hv > .93 ? P.c : P.b, (.26 + .34 * pulse) * fade * near)); lg.addColorStop(1, rgba(P.b, .04 * fade));
          ctx.fillStyle = lg; ctx.fill();
          ctx.strokeStyle = rgba(P.b, (.45 + .4 * pulse) * fade * (.35 + .65 * near)); ctx.lineWidth = 1 + A.z * .08; ctx.stroke();
        } else if (hv > .42 && A.z > 3) {
          const n = 3 + Math.floor(hv * 9), e0 = q[3], e1 = q[2], i0 = q[0], i1 = q[1];
          ctx.fillStyle = rgba(P.a, .32 * fade);
          for (let d = 0; d < n; d++) {
            if (hash(A.id * 7 + s, d) < .35) continue;
            const u0 = .12 + d * .76 / n, u1 = u0 + .5 * .76 / n, v0 = .1, v1 = .1 + .1 * (1 + (d % 3));
            const P4 = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => { const ex = e0[0] + (e1[0] - e0[0]) * u, ey = e0[1] + (e1[1] - e0[1]) * u, ix = i0[0] + (i1[0] - i0[0]) * u, iy = i0[1] + (i1[1] - i0[1]) * u; return [ex + (ix - ex) * v, ey + (iy - ey) * v]; });
            poly(ctx, P4); ctx.fill();
          }
        }
        if (broken && hv < .2) { ctx.fillStyle = rgba(HI, .5 * fade); ctx.fill(); }
      }
    }
    ctx.lineJoin = "round";
    rings.forEach((R) => {
      const fade = Math.min(1, R.z / 1.6) * Math.min(1, (N - R.z) / 2);
      ctx.lineWidth = Math.max(.6, .5 + R.z * .16) * (w / 1400 + .35);
      ctx.strokeStyle = rgba(P.a, (.3 - .14 * (R.z / N)) * fade);
      if (broken) ctx.setLineDash([R.r * (.3 + hash(R.id, 9) * .5), R.r * (.08 + hash(R.id, 8) * .25)]);
      poly(ctx, R.pts); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = rgba(P.a, .5 * fade);
      R.pts.forEach((p, i) => { if (hash(R.id, i + 20) > .5) { const d = Math.max(1.2, R.r * .012); ctx.fillRect(p[0] - d / 2, p[1] - d / 2, d, d); } });
    });
    for (let s = 0; s < 6; s++) {
      const an = rot + s * TAU / 6, far = base * Math.pow(GROW, N);
      const x1 = vx + Math.cos(an) * base, y1 = vy + Math.sin(an) * base * sq, x2 = vx + Math.cos(an) * far, y2 = vy + Math.sin(an) * far * sq;
      const lg = ctx.createLinearGradient(x1, y1, x2, y2);
      lg.addColorStop(0, rgba(P.a, 0)); lg.addColorStop(.25, rgba(P.a, .2)); lg.addColorStop(1, rgba(P.a, .06));
      ctx.strokeStyle = lg; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      if (!broken) for (let q = 0; q < 2; q++) {
        const pz = ((t * .05 + hash(s, q + 50)) % 1) * (N - 1), pr = base * Math.pow(GROW, pz), len = pr * .16;
        const px = vx + Math.cos(an) * pr, py = vy + Math.sin(an) * pr * sq;
        const pg = ctx.createLinearGradient(px, py, px + Math.cos(an) * len, py + Math.sin(an) * len * sq);
        const al = Math.min(1, pz / 2) * Math.min(1, (N - 1 - pz) / 3);
        pg.addColorStop(0, rgba(P.b, 0)); pg.addColorStop(1, rgba(q ? P.c : P.b, .85 * al));
        ctx.strokeStyle = pg; ctx.lineWidth = 1.2 + pz * .22;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(an) * len, py + Math.sin(an) * len * sq); ctx.stroke();
      }
    }
    g = ctx.createRadialGradient(vx, vy, 0, vx, vy, m * .34);
    g.addColorStop(0, dk ? rgba(mixc(P.b, W3, .55), .95) : "rgba(255,255,255,1)"); g.addColorStop(.18, rgba(mixc(HI, P.b, .5), dk ? .6 : .85)); g.addColorStop(.5, rgba(P.b, dk ? .14 : .22)); g.addColorStop(1, rgba(P.b, 0));
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

    const nS = o.shards === undefined ? 9 : o.shards;
    for (let i = 0; i < nS; i++) {
      const side = i % 2, hx = hash(i, 71), hy = hash(i, 72), hz = hash(i, 73);
      const x = (side ? .74 + hx * .26 : hx * .2 + (i % 4 === 0 ? .2 : 0)) * w + Math.sin(t * .07 + i) * 10;
      const y = (i % 3 === 0 ? hy * .16 : hy) * h + Math.cos(t * .09 + i * 2) * 12;
      const s = m * (.022 + hz * .06), a = t * (.03 + hz * .04) * (side ? 1 : -1) + i;
      const p = [0, 1, 2].map((q) => [x + Math.cos(a + q * TAU / 3 + hash(i, q) * .9) * s * (.7 + hash(i, q + 9) * .6), y + Math.sin(a + q * TAU / 3 + hash(i, q) * .9) * s * (.7 + hash(i, q + 9) * .6)]);
      const lg = ctx.createLinearGradient(p[0][0], p[0][1], p[1][0], p[1][1]);
      const col = broken ? P.a : i % 3 === 0 ? P.c : P.b;
      lg.addColorStop(0, dk ? rgba(mixc(P.b, W3, .3), .5) : "rgba(255,255,255,.85)"); lg.addColorStop(1, rgba(col, (dk ? .12 : .34) + hz * .26));
      poly(ctx, p); ctx.fillStyle = lg; ctx.fill();
      ctx.strokeStyle = rgba(P.a, .3); ctx.lineWidth = .8; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); ctx.lineTo((p[1][0] + p[2][0]) / 2, (p[1][1] + p[2][1]) / 2); ctx.strokeStyle = dk ? rgba(P.b, .35) : "rgba(255,255,255,.7)"; ctx.stroke();
    }
    if (broken) {
      ctx.strokeStyle = rgba(P.a, .55); ctx.lineWidth = 1.4;
      for (let i = 0; i < 5; i++) {
        let x = vx + (hash(i, 90) - .5) * m * .2, y = vy + (hash(i, 91) - .5) * m * .2; const an = hash(i, 92) * TAU;
        ctx.beginPath(); ctx.moveTo(x, y);
        for (let q = 0; q < 6; q++) { const st = m * (.05 + hash(i, q + 93) * .1), a2 = an + (hash(i, q + 99) - .5) * 1.3; x += Math.cos(a2) * st; y += Math.sin(a2) * st; ctx.lineTo(x, y); }
        ctx.stroke();
      }
    }
    if (o.scene) scene(ctx, w, h, vx, vy, m, P, o.scene);
    if (o.glyph) glyph(ctx, vx, vy, m * (o.gsize || .3), t, P, o.glyph);
  }

  function scene(ctx, w, h, vx, vy, m, P, kind) {
    ctx.lineCap = "round";
    if (kind === "lines") {
      for (let side = 0; side < 2; side++) {
        const x0 = side ? w * .7 : w * .05, cw = w * .25, rh = h * .095, bh = Math.max(2, h * .028);
        for (let r = 0; r < 8; r++) {
          const y = h * .13 + r * rh, ind = Math.floor(hash(r, side + 30) * 3) * cw * .07;
          ctx.fillStyle = rgba(P.a, .3); ctx.fillRect(x0, y, bh, bh);
          let x = x0 + bh * 2.4 + ind;
          const n = 1 + Math.floor(hash(r, side + 40) * 3);
          for (let q = 0; q < n; q++) {
            const len = cw * (.1 + hash(r * 5 + q, side + 50) * .22);
            if (x + len > x0 + cw) break;
            ctx.fillStyle = q === 0 && hash(r, side + 60) > .55 ? rgba(P.b, .55) : rgba(P.a, .2 + .12 * q);
            ctx.fillRect(x, y, len, bh); x += len + bh * 1.3;
          }
        }
      }
    } else if (kind === "horizon") {
      const g = ctx.createLinearGradient(0, vy, 0, h);
      g.addColorStop(0, rgba(P.b, .2)); g.addColorStop(1, rgba(P.c, .05));
      ctx.fillStyle = g; ctx.fillRect(0, vy, w, h - vy);
      poly(ctx, [[vx - m * .03, vy], [vx + m * .03, vy], [vx + w * .2, h], [vx - w * .2, h]]);
      ctx.fillStyle = rgba(W3, .45); ctx.fill();
      for (let i = 0; i < 8; i++) {
        const y = vy + (h - vy) * Math.pow(i / 8, 1.7);
        ctx.strokeStyle = rgba(P.a, i ? .12 + i * .035 : .55); ctx.lineWidth = i ? 1 + i * .2 : 1.6;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      ctx.fillStyle = rgba(P.a, .5);
      for (let i = 0; i < 26; i++) { if (hash(i, 77) < .3) continue; const x = w * (i + .5) / 26, ph = m * (.02 + hash(i, 78) * .045); if (Math.abs(x - vx) > m * .45) ctx.fillRect(x, vy - ph, Math.max(1.5, m * .006), ph); }
    } else if (kind === "lattice") {
      for (let side = 0; side < 2; side++) {
        const pts = [];
        for (let i = 0; i < 7; i++) pts.push([(side ? .68 : .04) * w + (i + hash(i, side + 80) * .7) * w * .04, h * (.14 + hash(i, side + 84) * .72)]);
        ctx.strokeStyle = rgba(P.a, .38); ctx.lineWidth = Math.max(1, m * .005);
        for (let i = 0; i < 6; i++) {
          ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[i + 1][0], pts[i + 1][1]); ctx.stroke();
          if (i < 5 && hash(i, side + 88) > .45) { ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[i + 2][0], pts[i + 2][1]); ctx.stroke(); }
        }
        pts.forEach((p, i) => {
          const r = m * (.016 + hash(i, side + 92) * .014);
          ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU);
          ctx.fillStyle = i % 3 === 1 ? rgba(P.b, .85) : rgba(W3, .9); ctx.fill();
          ctx.strokeStyle = rgba(P.a, .7); ctx.stroke();
        });
      }
    }
  }

  function glyph(ctx, x, y, r, t, P, kind) {
    const sq = .92, rot = TAU / 12;
    for (let i = 0; i < 3; i++) {
      const rr = r * (1 - i * .2);
      poly(ctx, hexPts(x, y, rr, rot + (i % 2 ? 1 : -1) * t * .02 * (i + 1), sq));
      ctx.lineWidth = Math.max(1.2, r * (i === 0 ? .045 : .016));
      ctx.strokeStyle = rgba(i === 0 ? P.a : P.b, i === 0 ? .9 : .6);
      if (i === 0) { ctx.fillStyle = rgba(mixc(W3, P.b, .25), .5); ctx.fill(); }
      ctx.stroke();
    }
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * .55);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.5, rgba(P.b, .55)); g.addColorStop(1, rgba(P.b, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * .55, 0, TAU); ctx.fill();
    ctx.fillStyle = rgba(P.a, .92); ctx.strokeStyle = rgba(P.a, .92); ctx.lineWidth = Math.max(1.4, r * .035); ctx.lineCap = "round";
    const u = r * .2;
    if (kind === "core") { ctx.beginPath(); ctx.arc(x, y, u * .8, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(x, y, u * 1.5, 0, TAU); ctx.stroke(); }
    else if (kind === "key") { ctx.beginPath(); ctx.arc(x - u, y, u * .62, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - u * .38, y); ctx.lineTo(x + u * 1.7, y); ctx.moveTo(x + u * 1.1, y); ctx.lineTo(x + u * 1.1, y + u * .6); ctx.moveTo(x + u * 1.7, y); ctx.lineTo(x + u * 1.7, y + u * .6); ctx.stroke(); }
    else if (kind === "sun") { ctx.beginPath(); ctx.arc(x, y + u * .2, u * .95, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - u * 2, y + u * .2); ctx.lineTo(x + u * 2, y + u * .2); ctx.moveTo(x - u * 1.3, y + u * .75); ctx.lineTo(x + u * 1.3, y + u * .75); ctx.moveTo(x - u * .6, y + u * 1.3); ctx.lineTo(x + u * .6, y + u * 1.3); ctx.stroke(); }
    else if (kind === "crack") { ctx.beginPath(); ctx.moveTo(x - u * .3, y - u * 1.6); ctx.lineTo(x + u * .4, y - u * .5); ctx.lineTo(x - u * .5, y + u * .1); ctx.lineTo(x + u * .3, y + u * 1.6); ctx.stroke(); }
    else if (kind === "arch") { ctx.beginPath(); ctx.moveTo(x - u * 1.1, y + u * 1.4); ctx.lineTo(x - u * 1.1, y - u * .3); ctx.arc(x, y - u * .3, u * 1.1, Math.PI, 0); ctx.lineTo(x + u * 1.1, y + u * 1.4); ctx.moveTo(x - u * 1.8, y + u * 1.4); ctx.lineTo(x + u * 1.8, y + u * 1.4); ctx.stroke(); poly(ctx, [[x, y - u * .35], [x + u * .45, y + u * .35], [x, y + u * 1.05], [x - u * .45, y + u * .35]]); ctx.fill(); }
    else if (kind === "pulse") { ctx.lineJoin = "round"; ctx.beginPath(); [[-2, 0], [-1.1, 0], [-.6, -1.4], [0, 1.3], [.55, -.6], [.9, 0], [2, 0]].forEach((p, i) => i ? ctx.lineTo(x + p[0] * u, y + p[1] * u) : ctx.moveTo(x + p[0] * u, y + p[1] * u)); ctx.stroke(); }
    else if (kind === "script") { ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(x - u * 1.6, y - u * 1.1); ctx.lineTo(x - u * .5, y - u * .2); ctx.lineTo(x - u * 1.6, y + u * .7); ctx.moveTo(x + u * .1, y + u * .7); ctx.lineTo(x + u * 1.6, y + u * .7); ctx.stroke(); }
    else if (kind === "nodes") { const n = [[0, -1.15], [-1.25, .9], [1.25, .9]].map((p) => [x + p[0] * u, y + p[1] * u]); poly(ctx, n); ctx.stroke(); n.forEach((p) => { ctx.beginPath(); ctx.arc(p[0], p[1], u * .45, 0, TAU); ctx.fill(); }); }
    else { poly(ctx, [[x, y - u * 1.5], [x + u, y], [x, y + u * 1.5], [x - u, y]]); ctx.fill(); }
  }

  const cache = {};
  function url(key, o, w, h) {
    if (cache[key]) return cache[key];
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    paint(c.getContext("2d"), w, h, o.t === undefined ? 7 : o.t, o);
    return (cache[key] = c.toDataURL("image/jpeg", .86));
  }
  function mount(el, getOpt) {
    const c = document.createElement("canvas"); c.setAttribute("aria-hidden", "true");
    c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    el.appendChild(c);
    const ctx = c.getContext("2d");
    const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion:reduce)").matches;
    let cur = null, last = 0, raf = 0, t0 = performance.now(), alive = true;
    function fit() { const r = el.getBoundingClientRect(), d = Math.min(1.5, window.devicePixelRatio || 1); const w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; return true; } return false; }
    function frame(now) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      if (document.hidden || !el.getClientRects().length) return;
      if (now - last < 33) return;
      const o = getOpt(), tp = o.pal || pal(o.hue === undefined ? 215 : o.hue);
      if (!cur) cur = { a: tp.a.slice(), b: tp.b.slice(), c: tp.c.slice() };
      let moving = false;
      ["a", "b", "c"].forEach((kk) => { for (let i = 0; i < 3; i++) { const d = tp[kk][i] - cur[kk][i]; if (Math.abs(d) > .5) { cur[kk][i] += d * .06; moving = true; } else cur[kk][i] = tp[kk][i]; } });
      const resized = fit();
      if (still && last && !moving && !resized) return;
      last = now;
      paint(ctx, c.width, c.height, still ? 7 : (now - t0) / 1000, Object.assign({}, o, { pal: cur }));
    }
    raf = requestAnimationFrame(frame);
    return { stop() { alive = false; cancelAnimationFrame(raf); c.remove(); } };
  }
  return { paint, url, mount, pal, SEQ_HUES, LOOKS, seqHue: (s) => SEQ_HUES[((s % SEQ_HUES.length) + SEQ_HUES.length) % SEQ_HUES.length] };
})();
if (typeof module !== "undefined") module.exports = ANIMUS;
