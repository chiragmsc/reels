// Neem Wali Gali — code-drawn owl rig + night scene.
// Every character is built from parts (body, head, eyes, lids, brows, beak, wings, scarf, feet)
// and animated from a pure function pose(t), so any frame can be drawn exactly (good for export).

const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const easeIO = t => { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const win = (u, d, f = 0.25) => smooth(0, f, u) * (1 - smooth(d - f, d, u));   // fade-in/out window
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------------------------------------------------------------- expressions
// brow: + = angry (inner end down), - = sad/worried (inner end up)
// lid: upper lid closed amount, lidAng: + inner corner lower (angry), - outer lower (sad/tired)
// lower: lower lid push-up (happy squint), smile: -1 frown .. 1 big smile, open: resting beak opening
const EXPR = {
  neutral: { brow: 0,     browY: 0,   lid: 0.08, lidAng: 0,    lower: 0.05, smile: 0.35, pupil: 1,    blush: 0.5, open: 0 },
  happy:   { brow: -0.1,  browY: -14, lid: 0,    lidAng: 0,    lower: 0.5,  smile: 1,    pupil: 1.08, blush: 1,   open: 0.3 },
  tired:   { brow: -0.45, browY: 6,   lid: 0.5,  lidAng: -0.35,lower: 0.12, smile: -0.4, pupil: 0.95, blush: 0.3, open: 0 },
  sad:     { brow: -0.6,  browY: -4,  lid: 0.22, lidAng: -0.4, lower: 0,    smile: -0.9, pupil: 1.22, blush: 0.3, open: 0 },
  shocked: { brow: -0.15, browY: -34, lid: -0.1, lidAng: 0,    lower: 0,    smile: 0,    pupil: 0.55, blush: 0.2, open: 0.75 },
  angry:   { brow: 0.75,  browY: 10,  lid: 0.32, lidAng: 0.7,  lower: 0.2,  smile: -0.8, pupil: 0.75, blush: 0,   open: 0 },
  sleepy:  { brow: -0.15, browY: 8,   lid: 0.66, lidAng: -0.15,lower: 0.22, smile: 0.2,  pupil: 0.9,  blush: 0.6, open: 0 },
  asleep:  { brow: -0.1,  browY: 10,  lid: 1,    lidAng: 0,    lower: 0.3,  smile: 0.4,  pupil: 0.9,  blush: 0.8, open: 0 },
  smug:    { brow: 0.25,  browY: -6,  lid: 0.42, lidAng: 0.1,  lower: 0.3,  smile: 0.8,  pupil: 0.9,  blush: 0.6, open: 0 },
};
const EXPR_KEYS = Object.keys(EXPR.neutral);

// ---------------------------------------------------------------- moves
// Each move returns offsets for its local time u (0..d). Offsets are added together.
const MOVES = {
  wave(u, d) { const w = win(u, d, 0.3); return { wingR: -2.1 * w + Math.sin(u * TAU * 2.4) * 0.38 * w, tilt: 0.09 * w, lean: -0.05 * w, sq: 0.02 * w }; },
  waveL(u, d) { const w = win(u, d, 0.3); return { wingL: -2.1 * w + Math.sin(u * TAU * 2.4) * 0.38 * w, tilt: -0.09 * w, lean: 0.05 * w }; },
  flap(u, d) { const w = win(u, d, 0.2), f = Math.sin(u * TAU * 4.5); return { wingL: (-0.9 + 0.7 * f) * w, wingR: (-0.9 + 0.7 * f) * w, y: -18 * w * Math.abs(f) }; },
  jump(u) {
    let y = 0, sq = 0, wing = 0;
    if (u < 0.2) { sq = -0.16 * easeOut(u / 0.2); wing = 0.25 * (u / 0.2); }                       // crouch
    else if (u < 0.62) { const a = (u - 0.2) / 0.42; y = -190 * Math.sin(Math.PI * a); sq = 0.16 * (1 - a) - 0.02; wing = -1.3 * Math.sin(Math.PI * a) + Math.sin(a * TAU * 3) * 0.3; } // air
    else if (u < 1.5) { const a = u - 0.62; sq = -0.15 * Math.exp(-a * 6) * Math.cos(a * 22); wing = 0.15 * Math.exp(-a * 5); } // land + wobble
    return { y, sq, wingL: wing, wingR: wing };
  },
  hop(u) { const o = MOVES.jump(u * 1.3); return { y: o.y * 0.45, sq: o.sq * 0.7, wingL: o.wingL * 0.5, wingR: o.wingR * 0.5 }; },
  yawn(u, d) { const w = win(u, d, 0.4); return { open: 1.1 * w, lid: 0.95 * w, tilt: -0.14 * w, wingL: -1.0 * w, wingR: -1.0 * w, sq: 0.07 * w, browY: -10 * w, headY: -10 * w }; },
  nod(u, d) { const w = win(u, d, 0.15); return { headY: 16 * Math.max(0, Math.sin(u * TAU * 2.2)) * w, tilt: 0.03 * w }; },
  shake(u, d) { const w = win(u, d, 0.15); return { turn: 0.55 * Math.sin(u * TAU * 2.8) * w }; },
  tilt(u, d) { return { tilt: 0.22 * win(u, d, 0.3) }; },
  lookLeft(u, d) { const w = win(u, d, 0.25); return { turn: -0.55 * w, lookX: -1 * w }; },
  lookRight(u, d) { const w = win(u, d, 0.25); return { turn: 0.55 * w, lookX: 1 * w }; },
  shiver(u, d) { const w = win(u, d, 0.15); return { lean: 0.035 * Math.sin(u * TAU * 11) * w, sq: -0.04 * w }; },
  dance(u, d) { const w = win(u, d, 0.3), s = Math.sin(u * TAU * 2); return { lean: 0.12 * s * w, wingL: (-0.8 - 0.5 * s) * w, wingR: (-0.8 + 0.5 * s) * w, y: -25 * Math.abs(s) * w, tilt: -0.1 * s * w }; },
  laugh(u, d) { const w = win(u, d, 0.2), s = Math.sin(u * TAU * 5); return { open: 0.7 * w * (0.6 + 0.4 * s), sq: 0.04 * s * w, tilt: -0.1 * w, y: -8 * Math.abs(s) * w }; },
};

// ---------------------------------------------------------------- pose
// actor = { events:[{t, face}|{t, do, dur}], lines:[{start,end,env,pitch}] , seed }
function exprAt(actor, t) {
  const keys = actor.faces; // sorted [{t, face}]
  let cur = EXPR.neutral, prev = EXPR.neutral, kt = -10, curName = 'neutral', prevName = 'neutral';
  for (const k of keys) { if (k.t <= t) { prev = cur; prevName = curName; cur = EXPR[k.face] || EXPR.neutral; curName = k.face; kt = k.t; } }
  const b = easeIO((t - kt) / 0.3), out = {};
  for (const key of EXPR_KEYS) out[key] = lerp(prev[key], cur[key], b);
  out.w = { [prevName]: 1 - b }; out.w[curName] = (out.w[curName] || 0) + b;
  return out;
}
function talkAt(actor, t) {
  for (const l of actor.lines) {
    if (t >= l.start && t < l.end && l.env) {
      const i = Math.floor((t - l.start) * l.pitch * 100);
      return i >= 0 && i < l.env.length ? l.env[i] : 0;
    }
  }
  return 0;
}
function basePose(actor, t) {
  const e = exprAt(actor, t);
  const P = { y: 0, sq: 0, lean: 0, tilt: 0, turn: 0, headY: 0, wingL: 0, wingR: 0, lookX: 0, lookY: 0,
              lid: e.lid, lidAng: e.lidAng, lower: e.lower, brow: e.brow, browY: e.browY, smile: e.smile,
              pupil: e.pupil, blush: e.blush, open: e.open, talk: 0, w: e.w };
  // idle life: breathing, sway, head drift, eye darts, blinks
  const ph = actor.seed * 1.7;
  P.sq += 0.02 * Math.sin(TAU * t / 2.4 + ph);
  P.lean += 0.03 * Math.sin(t * 0.75 + ph);
  P.tilt += 0.045 * Math.sin(t * 0.55 + 1 + ph);
  P.wingL += 0.06 * Math.sin(TAU * t / 2.4 + ph);
  P.wingR += 0.06 * Math.sin(TAU * t / 2.4 + ph + 0.4);
  const looks = actor.looks; let li = 0; while (li + 1 < looks.length && looks[li + 1].t <= t) li++;
  const lb = li > 0 ? easeIO((t - looks[li].t) / 0.16) : 1, la = looks[Math.max(0, li - 1)], lc = looks[li];
  P.lookX += lerp(la.x, lc.x, lb); P.lookY += lerp(la.y, lc.y, lb);
  let blink = 0; for (const bt of actor.blinks) { const u = t - bt; if (u >= 0 && u < 0.2) blink = Math.sin(Math.PI * u / 0.2); }
  // moves
  for (const ev of actor.moves) {
    const u = t - ev.t, d = ev.dur || 1;
    if (u < 0 || u > d + 1) continue;
    const o = (MOVES[ev.do] || (() => ({})))(u, d);
    for (const k in o) P[k] = (P[k] || 0) + o[k];
  }
  // talking: beak from voice loudness, head bobs with syllables
  const m = talkAt(actor, t);
  P.talk = m;
  P.open = Math.max(P.open * (1 - m), 0) + m * 0.85;
  P.tilt += 0.05 * Math.sin(t * 8.5) * m;
  P.headY -= 7 * m; P.sq += 0.025 * m; P.browY -= 8 * m;
  P.lid = Math.max(P.lid, blink * (P.lid > 0.98 ? 0 : 1));
  P.blink = blink;
  return P;
}
function pose(actor, t) {
  const P = basePose(actor, t);
  // secondary motion: scarf tail + ear tufts follow with a little lag
  const lag = basePose(actor, t - 0.14), lag2 = basePose(actor, t - 0.07);
  P.scarf = -(P.lean - lag.lean) * 6 - (P.y - lag2.y) * 0.004 + 0.05 * Math.sin(t * 1.9 + actor.seed);
  P.ears = (P.tilt - lag.tilt) * 3 + (P.y - lag2.y) * 0.003;
  return P;
}
function makeActor(id, cfg, events, lines, seed) {
  const r = rng(seed * 7919 + 13), mine = events.filter(e => e.char === id);
  const looks = [{ t: -1, x: 0, y: 0 }]; for (let t = 0.8; t < 120; t += 1.1 + r() * 1.6) looks.push({ t, x: (r() - 0.5) * 1.1, y: (r() - 0.5) * 0.5 });
  const blinks = []; for (let t = 0.6 + r(); t < 120; t += 2.2 + r() * 2.3) blinks.push(t);
  return { id, cfg, seed, looks, blinks,
    faces: mine.filter(e => e.face).sort((a, b) => a.t - b.t),
    moves: mine.filter(e => e.do),
    lines: lines.filter(l => l.char === id) };
}

// ---------------------------------------------------------------- drawing helpers
function fluffy(ctx, cx, cy, rx, ry, bumps, amp, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i <= 160; i++) {
    const a = i / 160 * TAU, k = 1 + amp * (0.5 + 0.5 * Math.cos(a * bumps + rot));
    const x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.closePath();
}
function radial(ctx, x, y, r0, r1, stops) { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function furStrokes(ctx, cx, cy, rx, ry, n, color, seed, from = 0, to = TAU) {
  const r = rng(seed); ctx.save(); ctx.strokeStyle = color; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = from + r() * (to - from), d = 0.55 + r() * 0.4, x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
    ctx.lineWidth = 2 + r() * 2; ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 6, y + 8, x + 2 * Math.cos(a) * 6, y + 14); ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- the owl
function drawOwl(ctx, actor, P, x, y, scale) {
  const c = actor.cfg;
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  // ground shadow shrinks when in the air
  const air = clamp(-P.y / 200, 0, 1);
  ctx.fillStyle = `rgba(0,0,0,${0.28 * (1 - air * 0.6)})`;
  ctx.beginPath(); ctx.ellipse(0, 8, 210 * (1 - air * 0.35), 26, 0, 0, TAU); ctx.fill();

  ctx.translate(0, P.y);
  ctx.rotate(P.lean);
  const sy = 1 + P.sq, sx = 1 - P.sq * 0.65;
  drawFeet(ctx, c, P);
  ctx.save(); ctx.scale(sx, sy);

  // body
  fluffy(ctx, 0, -235, 290, 250, 28, 0.025);
  ctx.fillStyle = radial(ctx, -70, -320, 40, 340, [[0, c.bodyLight], [0.6, c.body], [1, c.bodyDark]]); ctx.fill();
  furStrokes(ctx, 0, -235, 290, 250, 40, c.furLine, 3);
  // belly
  fluffy(ctx, 0, -195, 195, 180, 18, 0.03);
  ctx.fillStyle = radial(ctx, -20, -260, 20, 220, [[0, c.bellyLight], [1, c.belly]]); ctx.fill();
  drawBellyMarks(ctx, c);
  if (c.saree) drawSaree(ctx, c);
  if (c.tie) drawTie(ctx, c);
  if (c.vest) drawVest(ctx, c);
  drawWing(ctx, c, -1, P.wingL, P);
  drawWing(ctx, c, 1, P.wingR, P);
  // head group (pivot at neck)
  ctx.save();
  ctx.translate(0, -440 + P.headY);
  ctx.rotate(P.tilt);
  drawHead(ctx, c, P, actor);
  ctx.restore();
  // scarf on top of the neck joint
  if (c.scarf) drawScarf(ctx, c, P);
  if (c.pearls) drawPearls(ctx, c, P);
  if (c.shawl) drawShawl(ctx, c, P);
  ctx.restore();
  ctx.restore();
}

function drawFeet(ctx, c, P) {
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(s * 72, -6);
    for (let k = -1; k <= 1; k++) {
      ctx.save(); ctx.rotate(k * 0.35 + s * 0.05);
      ctx.fillStyle = c.feet; ctx.beginPath(); ctx.ellipse(0, 10, 15, 30, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.ellipse(-4, 2, 5, 14, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#3a2a22'; ctx.beginPath(); ctx.moveTo(-6, 36); ctx.quadraticCurveTo(0, 54, 6, 36); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}

function drawWing(ctx, c, side, ang, P) {
  ctx.save();
  ctx.translate(side * 235, -360);
  // ang 0 = resting at side, negative = raised outward/up
  ctx.rotate(side * (ang - 0.1));
  ctx.scale(side, 1);
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.bezierCurveTo(60, -10, 95, 120, 70, 230);
  ctx.quadraticCurveTo(55, 270, 20, 250);
  ctx.bezierCurveTo(-30, 200, -55, 90, -30, 0);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, 10, 60, 10, 260, [[0, c.wingLight], [1, c.wing]]);
  ctx.fill();
  // feather tips
  ctx.strokeStyle = c.wingLine; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const yy = 120 + i * 32; ctx.beginPath(); ctx.moveTo(-20 + i * 6, yy); ctx.quadraticCurveTo(25 + i * 8, yy + 22, 62 - i * 4, yy + 6); ctx.stroke(); }
  ctx.restore();
}

function drawBellyMarks(ctx, c) {
  ctx.save(); ctx.strokeStyle = c.bellyMark; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const r = rng(77);
  for (let row = 0; row < 4; row++) for (let i = -2; i <= 2; i++) {
    const x = i * 52 + (row % 2) * 26 + (r() - 0.5) * 8, y = -280 + row * 58;
    if (Math.abs(x) > 140 - row * 10) continue;
    ctx.beginPath(); ctx.arc(x, y, 14, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  }
  ctx.restore();
}

function drawHead(ctx, c, P, actor) {
  const turn = P.turn, fx = turn * 38;
  // ear tufts
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(s * 150 + fx * 0.3, -350); ctx.rotate(s * (0.35 + P.ears * s) - P.ears);
    ctx.beginPath(); ctx.moveTo(-42, 30); ctx.quadraticCurveTo(-20, -40, s * 10, -88); ctx.quadraticCurveTo(30, -30, 46, 30); ctx.closePath();
    ctx.fillStyle = c.bodyDark; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-22, 26); ctx.quadraticCurveTo(-8, -20, s * 6, -58); ctx.quadraticCurveTo(16, -18, 24, 26); ctx.closePath();
    ctx.fillStyle = c.body; ctx.fill();
    ctx.restore();
  }
  // head
  fluffy(ctx, 0, -175, 268, 240, 22, 0.03, 0.5);
  ctx.fillStyle = radial(ctx, -70 + fx, -270, 30, 300, [[0, c.bodyLight], [0.55, c.body], [1, c.bodyDark]]); ctx.fill();
  furStrokes(ctx, 0, -230, 240, 150, 26, c.furLine, 11, Math.PI * 1.05, Math.PI * 1.95);
  if (c.pagdi) drawPagdi(ctx, c, P);
  // face disk (heart shape made of two soft circles)
  ctx.save(); ctx.translate(fx, 0);
  for (const s of [-1, 1]) {
    fluffy(ctx, s * 92, -178, 122 - turn * s * 12, 125, 14, 0.04);
    ctx.fillStyle = radial(ctx, s * 92, -190, 40, 135, [[0, c.faceLight], [1, c.face]]); ctx.fill();
  }
  ctx.restore();
  // blush
  if (P.blush > 0.01) for (const s of [-1, 1]) {
    ctx.fillStyle = radial(ctx, s * 158 + fx, -105, 2, 48, [[0, `rgba(255,120,140,${0.45 * P.blush})`], [1, 'rgba(255,120,140,0)']]);
    ctx.fillRect(s * 158 + fx - 50, -155, 100, 100);
  }
  // eyes
  for (const s of [-1, 1]) {
    const far = (s === -1 ? turn : -turn) > 0 ? 1 - Math.abs(turn) * 0.18 : 1;
    drawEye(ctx, c, P, s, s * 94 + fx * (1 + 0.15 * s * Math.sign(turn)), -188, 80 * c.eyeSize * far);
  }
  // brows
  for (const s of [-1, 1]) drawBrow(ctx, c, P, s, s * 94 + fx, -188 - 80 * c.eyeSize - 22 + P.browY);
  if (c.glasses) drawGlasses(ctx, c, P, fx);
  if (c.bindi) { ctx.fillStyle = '#d4203a'; ctx.beginPath(); ctx.arc(fx, -300 + P.browY * 0.3, 11, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(fx - 3, -303 + P.browY * 0.3, 3.5, 0, TAU); ctx.fill(); }
  if (c.moonMark) { ctx.strokeStyle = '#e8b93a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(fx, -330, 14, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
  drawBeak(ctx, c, P, fx * 1.2, -108);
  if (c.flower) drawFlower(ctx, -170 + fx * 0.4, -330, 1);
  if (c.cap) drawCap(ctx, c, P);
  drawFaceFx(ctx, P, fx);
}

function drawEye(ctx, c, P, s, x, y, r) {
  ctx.save();
  // socket shadow + ring
  ctx.fillStyle = radial(ctx, x, y, r * 0.9, r * 1.25, [[0, 'rgba(80,50,30,.35)'], [1, 'rgba(80,50,30,0)']]);
  ctx.beginPath(); ctx.arc(x, y, r * 1.25, 0, TAU); ctx.fill();
  ctx.fillStyle = c.eyeRing; ctx.beginPath(); ctx.arc(x, y, r * 1.06, 0, TAU); ctx.fill();
  // iris
  const lx = P.lookX * r * 0.2, ly = P.lookY * r * 0.2;
  ctx.fillStyle = radial(ctx, x + lx * 0.5, y + ly * 0.5, r * 0.2, r, [[0, c.irisLight], [0.7, c.iris], [1, c.irisDark]]);
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  // pupil
  const pr = r * 0.6 * P.pupil;
  ctx.fillStyle = '#120a08'; ctx.beginPath(); ctx.arc(x + lx, y + ly, pr, 0, TAU); ctx.fill();
  ctx.fillStyle = radial(ctx, x + lx, y + ly, 0, pr, [[0, 'rgba(60,40,30,0)'], [1, 'rgba(60,40,30,.6)']]); ctx.beginPath(); ctx.arc(x + lx, y + ly, pr, 0, TAU); ctx.fill();
  // highlights (stay put → eyes look wet and alive)
  ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(x - r * 0.3 + lx * 0.3, y - r * 0.32 + ly * 0.3, r * 0.22, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(x + r * 0.28 + lx * 0.3, y + r * 0.28 + ly * 0.3, r * 0.09, 0, TAU); ctx.fill();

  // lids (clipped to the eye)
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r * 1.08, 0, TAU); ctx.clip();
  const lid = clamp(P.lid, -0.2, 1), R = r * 1.1;
  if (lid > -0.15) {
    const inner = -s; // inner corner is towards the face centre
    const yMid = y - R + 2 * R * clamp(lid, 0, 1) * (lid >= 0.99 ? 1.02 : 1);
    const tiltY = P.lidAng * r * 0.55;
    const yIn = yMid + tiltY, yOut = yMid - tiltY;
    const xIn = x + inner * R * 1.1, xOut = x - inner * R * 1.1;
    ctx.beginPath(); ctx.moveTo(xIn, y - R * 1.3); ctx.lineTo(xOut, y - R * 1.3); ctx.lineTo(xOut, yOut);
    ctx.quadraticCurveTo(x, (yIn + yOut) / 2 + r * 0.22, xIn, yIn); ctx.closePath();
    ctx.fillStyle = c.lid; ctx.fill();
    ctx.strokeStyle = c.lidLine; ctx.lineWidth = r * 0.09; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(xOut, yOut); ctx.quadraticCurveTo(x, (yIn + yOut) / 2 + r * 0.22, xIn, yIn); ctx.stroke();
  }
  if (P.lower > 0.01) {
    const yl = y + R - 2 * R * P.lower * 0.55;
    ctx.beginPath(); ctx.moveTo(x - R * 1.2, y + R * 1.3); ctx.lineTo(x - R * 1.2, yl + r * 0.25);
    ctx.quadraticCurveTo(x, yl - r * 0.35, x + R * 1.2, yl + r * 0.25); ctx.lineTo(x + R * 1.2, y + R * 1.3); ctx.closePath();
    ctx.fillStyle = c.face; ctx.fill();
  }
  ctx.restore();
  // closed / happy-closed eye line drawn over
  if (P.lid >= 0.97) {
    ctx.strokeStyle = c.lidLine; ctx.lineWidth = r * 0.12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y - r * 0.15, r * 0.7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  // lashes (girls)
  if (c.lashes) {
    const lidY = y - R + 2 * R * clamp(P.lid, 0, 1) - P.lidAng * r * 0.55 * 1;
    ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const a = (s > 0 ? -0.15 : Math.PI + 0.15) + s * k * -0.28;
      const bx = x + Math.cos(a) * r * 1.02 * (P.lid >= 0.97 ? 0.7 : 1), by = (P.lid >= 0.97 ? y - r * 0.15 + Math.abs(Math.sin(a)) * r * 0.3 : Math.min(lidY + 2, y - Math.abs(Math.sin(a)) * r * 0.9));
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + s * 18, by - 14 + k * 6); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawBrow(ctx, c, P, s, x, y) {
  const inner = -s, d = P.brow * 26;
  ctx.save(); ctx.strokeStyle = c.brow; ctx.lineCap = 'round'; ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(x + inner * 50, y + d);
  ctx.quadraticCurveTo(x, y - 14 - Math.abs(P.brow) * 4, x - inner * 55, y - d * 0.4 + 6);
  ctx.stroke();
  ctx.strokeStyle = c.browLight; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + inner * 40, y + d - 3); ctx.quadraticCurveTo(x, y - 18, x - inner * 42, y - d * 0.4 + 2); ctx.stroke();
  ctx.restore();
}

function drawBeak(ctx, c, P, x, y) {
  const o = clamp(P.open, 0, 1.2), sm = P.smile;
  ctx.save(); ctx.translate(x, y);
  // mouth corners / smile lines
  ctx.strokeStyle = `rgba(110,60,40,${0.15 + 0.35 * Math.abs(sm)})`; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 40, -6); ctx.quadraticCurveTo(s * 52, -4 - sm * 4, s * 56, -10 - sm * 10); ctx.stroke(); }
  // mouth interior
  if (o > 0.02) {
    const h = o * 52, w = 22 + o * 12 + sm * 4;
    ctx.fillStyle = '#5a1620';
    ctx.beginPath(); ctx.ellipse(0, 14 + h * 0.5, w, 10 + h * 0.55, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e77a86'; ctx.beginPath(); ctx.ellipse(0, 18 + h * 0.8, w * 0.6, 4 + h * 0.2, 0, 0, TAU); ctx.fill();
  }
  // lower beak (drops as it opens)
  ctx.save(); ctx.translate(0, 10 + o * 44);
  ctx.beginPath(); ctx.moveTo(-24, 0); ctx.quadraticCurveTo(0, 6, 24, 0); ctx.quadraticCurveTo(8, 28, 0, 30); ctx.quadraticCurveTo(-8, 28, -24, 0); ctx.closePath();
  ctx.fillStyle = c.beakDark; ctx.fill(); ctx.restore();
  // upper beak
  ctx.beginPath(); ctx.moveTo(-36, -30); ctx.quadraticCurveTo(0, -48, 36, -30); ctx.quadraticCurveTo(30, 10, 3, 42); ctx.quadraticCurveTo(0, 46, -3, 42); ctx.quadraticCurveTo(-30, 10, -36, -30); ctx.closePath();
  const g = ctx.createLinearGradient(-30, -40, 25, 40); g.addColorStop(0, c.beakLight); g.addColorStop(1, c.beak);
  ctx.fillStyle = g; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(-12, -22, 10, 6, -0.4, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(90,40,10,.5)'; ctx.beginPath(); ctx.ellipse(-10, -12, 3, 4, 0, 0, TAU); ctx.ellipse(10, -12, 3, 4, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

function drawFlower(ctx, x, y, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-0.3);
  ctx.fillStyle = '#5c9a3c'; for (const a of [2.4, 3.6]) { ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(48, 0, 26, 11, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  for (let i = 0; i < 5; i++) {
    ctx.save(); ctx.rotate(i * TAU / 5);
    ctx.fillStyle = radial(ctx, 0, -26, 2, 30, [[0, '#ffd6e4'], [1, '#f07aa2']]);
    ctx.beginPath(); ctx.ellipse(0, -26, 20, 27, 0, 0, TAU); ctx.fill(); ctx.restore();
  }
  ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); ctx.fill();
  ctx.restore();
}

function drawScarf(ctx, c, P) {
  ctx.save();
  ctx.rotate(P.tilt * 0.35);
  // band
  ctx.lineCap = 'round';
  ctx.strokeStyle = c.scarfDark; ctx.lineWidth = 92;
  ctx.beginPath(); ctx.moveTo(-205, -445); ctx.quadraticCurveTo(0, -330, 205, -445); ctx.stroke();
  ctx.strokeStyle = c.scarf; ctx.lineWidth = 78;
  ctx.beginPath(); ctx.moveTo(-205, -448); ctx.quadraticCurveTo(0, -336, 205, -448); ctx.stroke();
  // knit texture
  ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 6; ctx.setLineDash([10, 12]);
  for (const off of [-22, 0, 22]) { ctx.beginPath(); ctx.moveTo(-200, -448 + off); ctx.quadraticCurveTo(0, -336 + off, 200, -448 + off); ctx.stroke(); }
  ctx.setLineDash([]);
  // hanging tail (swings)
  ctx.save(); ctx.translate(95, -400); ctx.rotate(0.12 + P.scarf);
  const g = ctx.createLinearGradient(-40, 0, 40, 0); g.addColorStop(0, c.scarfDark); g.addColorStop(0.5, c.scarf); g.addColorStop(1, c.scarfDark);
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-40, -10, 80, 230, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 5;
  for (let yy = 20; yy < 210; yy += 24) { ctx.beginPath(); ctx.moveTo(-34, yy); ctx.lineTo(34, yy); ctx.stroke(); }
  ctx.strokeStyle = c.scarf; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 11, 218); ctx.lineTo(i * 11 + Math.sin(P.scarf * 3 + i) * 4, 250); ctx.stroke(); }
  ctx.restore();
  ctx.restore();
}

function drawFaceFx(ctx, P, fx) {
  const w = P.w || {};
  if (w.shocked > 0.05) {
    ctx.save(); ctx.globalAlpha = w.shocked; ctx.translate(220 + fx, -400); ctx.rotate(0.2);
    ctx.font = '900 130px sans-serif'; ctx.fillStyle = '#ff3b3b'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.textAlign = 'center';
    ctx.strokeText('!', 0, 0); ctx.fillText('!', 0, 0); ctx.restore();
    ctx.save(); ctx.globalAlpha = w.shocked; ctx.fillStyle = 'rgba(140,200,255,.9)';
    ctx.beginPath(); ctx.moveTo(-235 + fx, -260); ctx.quadraticCurveTo(-255 + fx, -220, -235 + fx, -205); ctx.quadraticCurveTo(-215 + fx, -220, -235 + fx, -260); ctx.fill(); ctx.restore();
  }
  if (w.angry > 0.05) {
    ctx.save(); ctx.globalAlpha = w.angry; ctx.translate(190 + fx, -360); ctx.strokeStyle = '#e02a2a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(8, 8); ctx.quadraticCurveTo(24, 6, 26, 24); ctx.stroke(); }
    ctx.restore();
  }
}

// Accessories for other family members (simple versions; refined per character later)
function drawGlasses(ctx, c, P, fx) {
  ctx.save(); ctx.strokeStyle = c.glasses; ctx.lineWidth = 8;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 94 + fx, -188, 80 * c.eyeSize + 18, 0, TAU); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-94 + fx + 80 * c.eyeSize + 18, -196); ctx.quadraticCurveTo(fx, -215, 94 + fx - 80 * c.eyeSize - 18, -196); ctx.stroke();
  ctx.restore();
}
function drawPearls(ctx, c, P) {
  for (let i = 0; i <= 16; i++) {
    const a = i / 16, x = lerp(-150, 150, a), y = -420 + Math.sin(a * Math.PI) * 95;
    ctx.fillStyle = radial(ctx, x - 3, y - 3, 1, 13, [[0, '#ffffff'], [1, '#d9d0c0']]);
    ctx.beginPath(); ctx.arc(x, y, 12, 0, TAU); ctx.fill();
  }
}
function drawSaree(ctx, c) {
  ctx.save();
  fluffy(ctx, 0, -190, 200, 200, 10, 0.01); ctx.clip();
  ctx.fillStyle = c.saree; ctx.fillRect(-260, -420, 520, 480);
  ctx.strokeStyle = c.sareeBorder; ctx.lineWidth = 26;
  ctx.beginPath(); ctx.moveTo(-200, -60); ctx.quadraticCurveTo(0, -260, 190, -400); ctx.stroke();
  ctx.fillStyle = c.sareeBorder; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(-150 + (i % 4) * 90 + (i % 2) * 40, -340 + Math.floor(i / 4) * 80, 5, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function drawTie(ctx, c) {
  ctx.fillStyle = '#f3f0ea'; ctx.beginPath(); ctx.moveTo(-70, -440); ctx.lineTo(0, -380); ctx.lineTo(70, -440); ctx.lineTo(40, -350); ctx.lineTo(-40, -350); ctx.closePath(); ctx.fill();
  ctx.fillStyle = c.tie; ctx.beginPath(); ctx.moveTo(-18, -385); ctx.lineTo(18, -385); ctx.lineTo(30, -150); ctx.lineTo(0, -115); ctx.lineTo(-30, -150); ctx.closePath(); ctx.fill();
}
function drawVest(ctx, c) {
  ctx.fillStyle = c.vest; fluffy(ctx, 0, -230, 210, 210, 8, 0.01); ctx.fill();
  ctx.fillStyle = c.lungi; ctx.fillRect(-235, -110, 470, 110);
  ctx.strokeStyle = 'rgba(30,60,120,.4)'; ctx.lineWidth = 5;
  for (let i = -220; i < 230; i += 34) { ctx.beginPath(); ctx.moveTo(i, -110); ctx.lineTo(i, 0); ctx.stroke(); }
  for (let j = -95; j < 0; j += 30) { ctx.beginPath(); ctx.moveTo(-235, j); ctx.lineTo(235, j); ctx.stroke(); }
}
function drawShawl(ctx, c, P) {
  ctx.save(); ctx.rotate(P.tilt * 0.3);
  ctx.strokeStyle = c.shawl; ctx.lineWidth = 110; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-230, -420); ctx.quadraticCurveTo(0, -300, 230, -420); ctx.stroke();
  ctx.strokeStyle = c.shawlBorder; ctx.lineWidth = 8; ctx.setLineDash([16, 10]);
  ctx.beginPath(); ctx.moveTo(-220, -372); ctx.quadraticCurveTo(0, -255, 220, -372); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
}
function drawPagdi(ctx, c, P) {
  ctx.save(); ctx.translate(0, -330);
  for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#f6a623' : '#e8457a'; ctx.beginPath(); ctx.ellipse(0, -i * 26, 230 - i * 22, 52, 0, Math.PI, TAU); ctx.fill(); }
  ctx.restore();
}
function drawCap(ctx, c, P) {
  ctx.save(); ctx.translate(0, -330);
  ctx.fillStyle = '#c8322f'; ctx.beginPath(); ctx.ellipse(0, 0, 220, 120, 0, Math.PI, TAU); ctx.fill();
  ctx.fillStyle = '#f3e6cf'; ctx.beginPath(); ctx.arc(0, -125, 38, 0, TAU); ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- night scene
function branchY(x) { return 1395 - 0.07 * (x - 540) + 18 * Math.sin(x / 260); }
function drawNight(ctx, W, H, t, dawn) {
  // sky
  const g = ctx.createLinearGradient(0, 0, 0, H);
  const top = mix('#08142e', '#5b8fd1', dawn), mid = mix('#183463', '#f2b27a', dawn), bot = mix('#1f4a5a', '#ffd59a', dawn);
  g.addColorStop(0, top); g.addColorStop(0.6, mid); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // stars
  const r = rng(5);
  for (let i = 0; i < 140; i++) {
    const x = r() * W, y = r() * H * 0.65, s = 1 + r() * 2.4, tw = 0.5 + 0.5 * Math.sin(t * (1 + r() * 3) + r() * 9);
    ctx.fillStyle = `rgba(255,255,240,${(0.25 + 0.6 * tw) * (1 - dawn)})`; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill();
  }
  // moon
  const mx = 270, my = 380 - dawn * 120;
  ctx.fillStyle = radial(ctx, mx, my, 100, 330, [[0, `rgba(200,220,255,${0.35 * (1 - dawn)})`], [1, 'rgba(200,220,255,0)']]); ctx.fillRect(mx - 330, my - 330, 660, 660);
  ctx.fillStyle = radial(ctx, mx - 30, my - 30, 10, 140, [[0, '#ffffff'], [1, '#cfd8e8']]);
  ctx.globalAlpha = 1 - dawn * 0.7; ctx.beginPath(); ctx.arc(mx, my, 130, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(150,165,190,.35)';
  [[-40, -30, 26], [30, 20, 34], [50, -50, 16], [-20, 60, 20], [-70, 20, 12]].forEach(([a, b, rr]) => { ctx.beginPath(); ctx.arc(mx + a, my + b, rr, 0, TAU); ctx.fill(); });
  ctx.globalAlpha = 1;
  // sun rising
  if (dawn > 0) {
    const sy = H * 1.02 - dawn * 520;
    ctx.fillStyle = radial(ctx, 860, sy, 30, 600, [[0, `rgba(255,230,160,${dawn})`], [0.25, `rgba(255,180,90,${0.6 * dawn})`], [1, 'rgba(255,150,60,0)']]);
    ctx.fillRect(0, 0, W, H);
  }
  // distant trees
  for (let layer = 0; layer < 2; layer++) {
    ctx.fillStyle = layer ? mix('#0e2a2c', '#5b6e4a', dawn) : mix('#14353a', '#7d8a5c', dawn);
    const rr = rng(40 + layer); ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = -40; x <= W + 40; x += 70) ctx.arc(x, 1480 + layer * 120 + rr() * 60, 90 + rr() * 60, Math.PI, TAU);
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  }
}
function drawBranch(ctx, W, t, dawn) {
  ctx.save();
  ctx.beginPath();
  for (let x = -40; x <= W + 40; x += 20) ctx.lineTo(x, branchY(x) - 48 + (x > 900 ? (x - 900) * 0.05 : 0));
  for (let x = W + 40; x >= -40; x -= 20) ctx.lineTo(x, branchY(x) + 58);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, 1330, 0, 1460); g.addColorStop(0, mix('#8a6440', '#b48858', dawn)); g.addColorStop(0.5, mix('#5e4128', '#8a6440', dawn)); g.addColorStop(1, '#2e1e12');
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(30,18,10,.45)'; ctx.lineWidth = 4;
  const r = rng(9);
  for (let i = 0; i < 26; i++) { const x = r() * W, y = branchY(x) - 20 + r() * 60; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 30, y + 4, x + 70 + r() * 40, y - 2); ctx.stroke(); }
  ctx.fillStyle = 'rgba(110,150,60,.55)';
  for (let i = 0; i < 18; i++) { const x = r() * W; ctx.beginPath(); ctx.ellipse(x, branchY(x) - 44, 20 + r() * 30, 7, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function neemSprig(ctx, x, y, ang, len, k, t, ph, dawn) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang + 0.05 * Math.sin(t * 0.9 + ph)); ctx.scale(k, k);
  ctx.strokeStyle = '#4a3a20'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.stroke();
  for (let i = 1; i <= 7; i++) for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(len * i / 8, 0); ctx.rotate(s * (0.9 - i * 0.05) + 0.06 * Math.sin(t * 1.3 + i + ph));
    const g = ctx.createLinearGradient(0, 0, 70, 0); g.addColorStop(0, mix('#2f6b2a', '#4f8c3a', dawn)); g.addColorStop(1, mix('#5d9b45', '#8cc067', dawn));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(35, -16, 78, 0); ctx.quadraticCurveTo(35, 16, 0, 0); ctx.fill();
    ctx.strokeStyle = 'rgba(20,50,20,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(74, 0); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
function drawLeaves(ctx, W, H, t, dawn, front) {
  if (!front) {
    neemSprig(ctx, -20, 120, 0.25, 420, 1.1, t, 0, dawn);
    neemSprig(ctx, 1100, 60, Math.PI - 0.35, 380, 1.0, t, 1, dawn);
    neemSprig(ctx, 1100, 470, Math.PI - 0.05, 300, 0.9, t, 2, dawn);
  } else {
    neemSprig(ctx, -30, 1720, -0.35, 360, 1.2, t, 3, dawn);
    neemSprig(ctx, 1110, 1800, Math.PI + 0.4, 380, 1.2, t, 4, dawn);
  }
}
function drawLantern(ctx, x, y, t, dawn) {
  const a = 0.07 * Math.sin(t * 1.4);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -200); ctx.lineTo(0, 0); ctx.stroke();
  const f = 0.8 + 0.12 * Math.sin(t * 13) + 0.08 * Math.sin(t * 29.3);
  ctx.fillStyle = radial(ctx, 0, 90, 10, 260, [[0, `rgba(255,190,90,${0.5 * f * (1 - dawn * 0.6)})`], [1, 'rgba(255,160,60,0)']]); ctx.fillRect(-260, -170, 520, 520);
  ctx.fillStyle = '#5a3d22'; ctx.beginPath(); ctx.ellipse(0, 10, 40, 14, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-34, 14); ctx.lineTo(-20, 40); ctx.lineTo(20, 40); ctx.lineTo(34, 14); ctx.fill();
  ctx.fillStyle = radial(ctx, 0, 95, 5, 60, [[0, '#fff3c4'], [0.5, '#ffc45a'], [1, '#d9822b']]);
  ctx.beginPath(); ctx.ellipse(0, 95, 44, 58, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-40, 50); ctx.lineTo(-40, 140); ctx.moveTo(40, 50); ctx.lineTo(40, 140); ctx.stroke();
  ctx.fillStyle = '#5a3d22'; ctx.beginPath(); ctx.roundRect(-50, 140, 100, 22, 8); ctx.fill();
  ctx.restore();
}
function drawFireflies(ctx, W, H, t, dawn) {
  const r = rng(21);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) {
    const x0 = r() * W, y0 = 300 + r() * (H - 500), sp = 0.3 + r() * 0.5, ph = r() * TAU, fr = 1.2 + r() * 2;
    const x = x0 + Math.sin(t * sp + ph) * 50, y = y0 + Math.cos(t * sp * 0.8 + ph) * 35;
    const a = (0.2 + 0.8 * Math.max(0, Math.sin(t * fr + ph))) * (1 - dawn);
    ctx.fillStyle = radial(ctx, x, y, 0, 18, [[0, `rgba(255,245,160,${a})`], [1, 'rgba(255,220,80,0)']]); ctx.fillRect(x - 18, y - 18, 36, 36);
  }
  ctx.restore();
}
function mix(a, b, t) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(t, 0, 1)))).join(',')})`;
}
