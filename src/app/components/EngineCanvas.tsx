import { useEffect, useRef, RefObject } from 'react';

interface Props {
  scrollProgressRef: RefObject<number>;
}

// Aircraft-accurate color palette
const C = {
  bgDeep:    [6,  10, 16],
  gunmetal:  [28, 38, 50],
  steel:     [58, 75, 94],
  titanium:  [108,136,158],
  polished:  [175,198,218],
  chrome:    [208,224,238],
  amber:     [196,148, 48],
  amberWarm: [160,118, 32],
  fire:      [220,108, 18],
  fireBright:[255,195, 65],
  exhaust:   [ 74,158,212],
} as const;

const rgb = (r: readonly number[], a = 1) =>
  `rgba(${r[0]},${r[1]},${r[2]},${a})`;

// ─── Transition zone configuration ──────────────────────────────
// Each phase has a start, a blend-in zone, a pure zone, and a blend-out zone.
// During blend zones, both adjacent phases render with interpolated alpha.
const PHASES = {
  fan:        { start: 0.00, fadeIn: 0.00, fadeOut: 0.22, end: 0.28 },
  compressor: { start: 0.22, fadeIn: 0.28, fadeOut: 0.47, end: 0.53 },
  combustion: { start: 0.47, fadeIn: 0.53, fadeOut: 0.72, end: 0.78 },
  turbine:    { start: 0.72, fadeIn: 0.78, fadeOut: 1.00, end: 1.00 },
};

/** Compute alpha (0→1) for a phase given scroll progress */
function phaseAlpha(p: number, phase: typeof PHASES.fan): number {
  if (p < phase.start || p > phase.end) return 0;
  // Fade-in zone
  if (p < phase.fadeIn) {
    return smoothstep((p - phase.start) / (phase.fadeIn - phase.start));
  }
  // Pure zone
  if (p <= phase.fadeOut) return 1;
  // Fade-out zone
  return 1 - smoothstep((p - phase.fadeOut) / (phase.end - phase.fadeOut));
}

/** Smooth interpolation (avoids harsh linear transitions) */
function smoothstep(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

function drawTechGrid(ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number, progress: number, time: number) {
  const gridAlpha = Math.max(0, Math.min(1, 0.22 - Math.abs(progress - 0.45) * 0.8));
  if (gridAlpha < 0.04) return;

  ctx.save();
  ctx.globalAlpha = gridAlpha * (0.8 + 0.2 * Math.sin(time * 1.1));
  ctx.strokeStyle = 'rgba(78, 146, 196, 0.16)';
  ctx.lineWidth = 1;

  const maxR = Math.min(w, h) * 0.43;
  for (let i = 0; i < 5; i++) {
    const radius = maxR * (0.28 + i * 0.12);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  const lineCount = 8;
  for (let i = 0; i < lineCount; i++) {
    const angle = (i / lineCount) * Math.PI * 2 + time * 0.12;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const lineR = maxR * 0.75;
    ctx.beginPath();
    ctx.moveTo(cx - dx * lineR, cy - dy * lineR);
    ctx.lineTo(cx + dx * lineR, cy + dy * lineR);
    ctx.stroke();
  }

  const nodeCount = 6;
  ctx.fillStyle = 'rgba(103, 178, 229, 0.72)';
  for (let i = 0; i < nodeCount; i++) {
    const a = (i / nodeCount) * Math.PI * 2 + Math.sin(time * 0.75 + i) * 0.12;
    const r = maxR * (0.45 + 0.12 * Math.sin(time * 0.9 + i));
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    ctx.beginPath();
    ctx.arc(x, y, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawScanBeams(ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number, time: number) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const beamCount = 3;
  for (let i = 0; i < beamCount; i++) {
    const t = (time * 0.75 + i * 0.6) % Math.PI;
    const alpha = 0.16 * (1 - Math.abs(Math.sin(t)));
    const offset = Math.sin(time * 0.9 + i * 1.5) * 0.35;
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = `rgba(95, 180, 240, ${alpha})`;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(cx - w * 0.44, cy + offset * h * 0.24);
    ctx.lineTo(cx + w * 0.44, cy - offset * h * 0.24);
    ctx.stroke();
  }
  ctx.restore();
}

/** Cinematic zoom factor during transitions — zooms in as we go deeper into engine */
function cinematicScale(p: number): number {
  // Base scale increases as we move from fan (front) to turbine (back)
  const baseZoom = 1.0 + p * 0.15;
  // Add a subtle pulse during transition blend zones
  let pulse = 0;
  const zones = [
    { mid: 0.25, range: 0.06 },
    { mid: 0.50, range: 0.06 },
    { mid: 0.75, range: 0.06 },
  ];
  for (const z of zones) {
    const d = Math.abs(p - z.mid);
    if (d < z.range) {
      pulse = Math.max(pulse, (1 - d / z.range) * 0.04);
    }
  }
  return baseZoom + pulse;
}

interface Particle {
  x: number; y: number;
  vx: number; vy: number;
  life: number; maxLife: number; size: number; warm: boolean; z: number;
}

/* ══════════════════════════════════════════════════════
   PHASE 0 — FAN  (swept blades, nacelle, bullet)
══════════════════════════════════════════════════════ */
function drawFan(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number, w: number, h: number, time: number, alpha: number
) {
  ctx.globalAlpha = alpha;
  const R      = Math.min(w, h) * 0.43;
  const hubR   = R * 0.135;
  const bulletR = hubR * 1.18;
  const numBlades = 22;
  const rot = time * 0.8;

  // Subtle ambient glow
  const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.5);
  bg.addColorStop(0,   'rgba(12, 22, 36, 0.55)');
  bg.addColorStop(0.6, 'rgba(6, 10, 16, 0.3)');
  bg.addColorStop(1,   'rgba(0, 0, 0, 0)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Engine inlet shadow
  ctx.beginPath();
  ctx.arc(cx, cy, R + 22, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fill();

  // Fan disc
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.975, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(10, 14, 20, 0.97)';
  ctx.fill();

  // ── 22 swept fan blades ──
  for (let i = 0; i < numBlades; i++) {
    const angle = (i / numBlades) * Math.PI * 2 + rot;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    const tipR  = R * 0.932;
    const hw    = hubR * 0.42;
    const tw    = tipR  * 0.017;
    const sweep = -tipR * 0.21;

    ctx.beginPath();
    ctx.moveTo(hubR, hw);
    ctx.bezierCurveTo(
      hubR + (tipR - hubR) * 0.28, hw * 0.58,
      tipR * 0.72,  sweep * 0.40 + tw * 3.0,
      tipR, sweep + tw
    );
    ctx.lineTo(tipR, sweep - tw);
    ctx.bezierCurveTo(
      tipR * 0.72,  sweep * 0.40 - tw * 3.0,
      hubR + (tipR - hubR) * 0.28, -hw * 0.58,
      hubR, -hw
    );
    ctx.closePath();

    const bg2 = ctx.createLinearGradient(hubR, hw, tipR, sweep);
    bg2.addColorStop(0,    rgb(C.gunmetal, 0.95));
    bg2.addColorStop(0.28, rgb(C.steel,   0.98));
    bg2.addColorStop(0.62, rgb(C.titanium,0.95));
    bg2.addColorStop(0.85, rgb(C.steel,   0.88));
    bg2.addColorStop(1,    rgb(C.gunmetal,0.80));
    ctx.fillStyle = bg2;
    ctx.fill();

    ctx.strokeStyle = rgb(C.polished, 0.52);
    ctx.lineWidth   = 1.3;
    ctx.stroke();
    ctx.restore();
  }

  // ── Nacelle outer ring ──
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = rgb(C.chrome, 0.90);
  ctx.lineWidth   = R * 0.054;
  ctx.stroke();

  // Nacelle highlight sweep
  const ng = ctx.createLinearGradient(cx - R, cy - R * 0.4, cx + R, cy + R * 0.4);
  ng.addColorStop(0,    'rgba(80, 110, 140, 0)');
  ng.addColorStop(0.28, 'rgba(235, 248, 255, 0.58)');
  ng.addColorStop(0.55, 'rgba(185, 208, 228, 0.20)');
  ng.addColorStop(1,    'rgba(65, 95, 128, 0)');
  ctx.strokeStyle = ng;
  ctx.lineWidth   = R * 0.054;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.stroke();

  // Fastener bolt-holes
  for (let i = 0; i < 30; i++) {
    const fa = (i / 30) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(fa) * R, cy + Math.sin(fa) * R, R * 0.0085, 0, Math.PI * 2);
    ctx.fillStyle = rgb(C.polished, 0.55);
    ctx.fill();
  }

  // ── Spinner bullet nose ──
  const bulletG = ctx.createRadialGradient(
    cx - bulletR * 0.28, cy - bulletR * 0.33, 0,
    cx, cy, bulletR
  );
  bulletG.addColorStop(0, 'rgba(98, 118, 138, 1)');
  bulletG.addColorStop(0.42,'rgba(36, 46, 58, 1)');
  bulletG.addColorStop(1,   'rgba(9, 13, 19, 1)');
  ctx.beginPath();
  ctx.arc(cx, cy, bulletR, 0, Math.PI * 2);
  ctx.fillStyle = bulletG;
  ctx.fill();

  // Hub retention ring
  ctx.beginPath();
  ctx.arc(cx, cy, hubR, 0, Math.PI * 2);
  ctx.strokeStyle = rgb(C.titanium, 0.45);
  ctx.lineWidth   = 2.2;
  ctx.stroke();

  // Soft outer halo
  const halo = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.45);
  halo.addColorStop(0, 'rgba(48, 96, 148, 0.12)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 1.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 1;
}

/* ══════════════════════════════════════════════════════
   PHASE 1 — COMPRESSOR  (golden blade stages)
══════════════════════════════════════════════════════ */
function drawCompressor(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number, w: number, h: number,
  p: number, time: number, alpha: number
) {
  ctx.globalAlpha = alpha;
  const maxR = Math.min(w, h) * 0.44;
  const zoom = 1 + p * 1.6;

  // Warm amber ambient
  const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 1.4);
  bg.addColorStop(0,   `rgba(75, 55, 12, 0.32)`);
  bg.addColorStop(0.45,`rgba(38, 26, 6, 0.16)`);
  bg.addColorStop(1,   'rgba(0,0,0,0)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // 5 compressor stage rings
  const numStages = 5;
  for (let s = numStages - 1; s >= 0; s--) {
    const stageR = (maxR * (1 - s * 0.155)) / zoom;
    if (stageR < 12) continue;

    const numBlades = 42 - s * 5;
    const stageRot  = time * (s % 2 === 0 ? 0.55 : -0.55) + s * 0.62;

    if (s === numStages - 1) {
      ctx.beginPath();
      ctx.arc(cx, cy, stageR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(12, 18, 26, 0.98)';
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(cx, cy, stageR, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(75, 58, 18, ${0.28 + s * 0.08})`;
    ctx.lineWidth   = 1.5;
    ctx.stroke();

    for (let b = 0; b < numBlades; b++) {
      const ba = (b / numBlades) * Math.PI * 2 + stageRot;
      const bx = cx + Math.cos(ba) * stageR;
      const by = cy + Math.sin(ba) * stageR;

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(ba + Math.PI * 0.5);

      const bLen = stageR * 0.11;
      const bW   = stageR * 0.011;

      const lit = Math.max(0, Math.sin(ba));
      const r   = Math.floor(175 + lit * 65);
      const g2  = Math.floor(128 + lit * 42);
      const b2  = Math.floor(28  + lit * 14);
      const a   = 0.45 + lit * 0.45;

      ctx.beginPath();
      ctx.rect(-bW, -bLen, bW * 2, bLen * 2);
      ctx.fillStyle = `rgba(${r},${g2},${b2},${a})`;
      ctx.fill();

      ctx.strokeStyle = `rgba(215, 185, 82, ${lit * 0.45})`;
      ctx.lineWidth   = 0.8;
      ctx.beginPath();
      ctx.moveTo(-bW, -bLen);
      ctx.lineTo(-bW,  bLen);
      ctx.stroke();

      ctx.restore();
    }
  }

  // Compression energy: electric blue core
  const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.22 / zoom);
  core.addColorStop(0, `rgba(55, 115, 200, ${0.18 + p * 0.28})`);
  core.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy, maxR * 0.22 / zoom, 0, Math.PI * 2);
  ctx.fill();

  // Radial spokes
  const numSpokes = 12;
  for (let i = 0; i < numSpokes; i++) {
    const a = (i / numSpokes) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * maxR * 0.05 / zoom, cy + Math.sin(a) * maxR * 0.05 / zoom);
    ctx.lineTo(cx + Math.cos(a) * maxR / zoom,        cy + Math.sin(a) * maxR / zoom);
    ctx.strokeStyle = `rgba(60, 45, 12, ${0.06 + p * 0.06})`;
    ctx.lineWidth   = 0.5;
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
}

/* ══════════════════════════════════════════════════════
   PHASE 2 — COMBUSTION  (annular combustor with 10 flame cans)
══════════════════════════════════════════════════════ */
function drawCombustion(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number, w: number, h: number,
  p: number, time: number, alpha: number
) {
  ctx.globalAlpha = alpha;
  const R       = Math.min(w, h) * 0.41;
  const innerR  = R * 0.30;
  const numCans = 10;
  const canRing = R * 0.63;
  const canSize = R * 0.135;

  // Hot amber ambient
  const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.5);
  bg.addColorStop(0,   `rgba(155, 60, 0, ${0.22 + p * 0.22})`);
  bg.addColorStop(0.5, `rgba(80, 24, 0, 0.12)`);
  bg.addColorStop(1,   'rgba(0,0,0,0)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Fuel manifold ring
  ctx.beginPath();
  ctx.arc(cx, cy, canRing, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(130, 95, 22, 0.35)';
  ctx.lineWidth   = canRing * 0.015;
  ctx.stroke();

  // ── 10 flame cans ──
  for (let c = 0; c < numCans; c++) {
    const ca  = (c / numCans) * Math.PI * 2 - Math.PI * 0.5;
    const ccx = cx + Math.cos(ca) * canRing;
    const ccy = cy + Math.sin(ca) * canRing;
    const pulse = 0.82 + Math.sin(time * 7.5 + c * 1.4) * 0.18;

    ctx.beginPath();
    ctx.arc(ccx, ccy, canSize, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(18, 24, 32, 0.92)';
    ctx.fill();
    ctx.strokeStyle = `rgba(148, 108, 28, 0.75)`;
    ctx.lineWidth   = 2;
    ctx.stroke();

    const flamG = ctx.createRadialGradient(ccx, ccy, 0, ccx, ccy, canSize * 0.96);
    flamG.addColorStop(0,    `rgba(255, 245, 185, ${0.92 * pulse})`);
    flamG.addColorStop(0.22, `rgba(255, 148, 28,  ${0.72 * pulse})`);
    flamG.addColorStop(0.55, `rgba(218, 68,  5,   ${0.50 * pulse})`);
    flamG.addColorStop(1,    'rgba(0,0,0,0)');
    ctx.shadowBlur = 25 * pulse * alpha;
    ctx.shadowColor = `rgba(255, 140, 20, ${pulse * alpha})`;
    ctx.fillStyle = flamG;
    ctx.beginPath();
    ctx.arc(ccx, ccy, canSize, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0; // reset bloom

    const na  = ((c + 1) / numCans) * Math.PI * 2 - Math.PI * 0.5;
    const ncx = cx + Math.cos(na) * canRing;
    const ncy = cy + Math.sin(na) * canRing;
    ctx.beginPath();
    ctx.moveTo(ccx, ccy);
    ctx.lineTo(ncx, ncy);
    ctx.strokeStyle = 'rgba(140, 102, 28, 0.30)';
    ctx.lineWidth   = 2.5;
    ctx.stroke();
  }

  // Outer diffuser casing
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(88, 65, 20, 0.65)';
  ctx.lineWidth   = 3;
  ctx.stroke();

  // Inner liner
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(10, 14, 20, 0.95)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(88, 65, 20, 0.58)';
  ctx.lineWidth   = 2;
  ctx.stroke();

  // Shaft glow
  const shaft = ctx.createRadialGradient(cx, cy, 0, cx, cy, innerR * 0.55);
  shaft.addColorStop(0, `rgba(255, 195, 72, ${0.42 + Math.sin(time * 5.5) * 0.08})`);
  shaft.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.shadowBlur = 30 * alpha;
  ctx.shadowColor = `rgba(255, 150, 40, ${alpha})`;
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.arc(cx, cy, innerR * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.globalAlpha = 1;
}

/* ══════════════════════════════════════════════════════
   PHASE 3 — TURBINE + NOZZLE  (HPT/LPT discs, exhaust)
══════════════════════════════════════════════════════ */
function drawTurbine(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number, w: number, h: number,
  p: number, time: number, alpha: number
) {
  ctx.globalAlpha = alpha;
  const R      = Math.min(w, h) * 0.42;
  const fade   = 1 - p;

  // Turbine disc
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(10, 13, 18, 0.92)';
  ctx.fill();

  const numBlades = 84;
  const rot = time * 2.8;

  for (let i = 0; i < numBlades; i++) {
    const angle = (i / numBlades) * Math.PI * 2 + rot;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    const innerR = R * 0.38;
    const outerR = R * 0.92;
    const hw0    = innerR * 0.10;
    const hw1    = outerR * 0.020;
    const sweep  = -outerR * 0.07;

    ctx.beginPath();
    ctx.moveTo(innerR, hw0);
    ctx.bezierCurveTo(
      innerR + (outerR - innerR) * 0.38, hw0 * 0.65,
      outerR * 0.78, sweep * 0.45 + hw1 * 2.5,
      outerR, sweep + hw1
    );
    ctx.lineTo(outerR, sweep - hw1);
    ctx.bezierCurveTo(
      outerR * 0.78, sweep * 0.45 - hw1 * 2.5,
      innerR + (outerR - innerR) * 0.38, -hw0 * 0.65,
      innerR, -hw0
    );
    ctx.closePath();

    const bg2 = ctx.createLinearGradient(innerR, 0, outerR, 0);
    bg2.addColorStop(0,   `rgba(195, 148, 42, ${(0.55 + 0.35 * fade)})`);
    bg2.addColorStop(0.35,`rgba(80, 62, 22, ${0.75 * fade})`);
    bg2.addColorStop(0.78,`rgba(42, 35, 16, ${0.68 * fade})`);
    bg2.addColorStop(1,   `rgba(25, 20, 10, ${0.52 * fade})`);
    ctx.fillStyle = bg2;
    ctx.fill();

    ctx.restore();
  }

  // Turbine casing ring
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(148, 108, 30, ${0.68 * fade})`;
  ctx.lineWidth   = R * 0.042;
  ctx.stroke();

  // Centre shaft glow
  const sG = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.36);
  sG.addColorStop(0, `rgba(255, 175, 38, ${0.52 * fade})`);
  sG.addColorStop(0.5, `rgba(200, 95, 10, ${0.22 * fade})`);
  sG.addColorStop(1,  'rgba(0,0,0,0)');
  ctx.fillStyle = sG;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.36, 0, Math.PI * 2);
  ctx.fill();

  // Nozzle petals
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const px = cx + Math.cos(a) * (R * 1.07);
    const py = cy + Math.sin(a) * (R * 1.07);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.rect(-R * 0.016, -R * 0.062, R * 0.032, R * 0.124);
    ctx.fillStyle = `rgba(55, 48, 24, ${0.52 * fade})`;
    ctx.fill();
    ctx.restore();
  }

  // Exhaust shockwaves
  for (let i = 0; i < 4; i++) {
    const wv  = ((time * 1.6 + i * 0.25) % 1);
    const wR  = wv * Math.max(w, h) * 0.52;
    const wA  = (1 - wv) * 0.28 * fade;
    ctx.beginPath();
    ctx.arc(cx, cy, wR, 0, Math.PI * 2);
    ctx.shadowBlur = 15 * wA;
    ctx.shadowColor = `rgba(72, 155, 215, 1)`;
    ctx.strokeStyle = `rgba(72, 155, 215, ${wA})`;
    ctx.lineWidth   = 3.5;
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  // Directional exhaust plume
  const exG = ctx.createLinearGradient(cx, cy, cx + w * 0.62, cy);
  exG.addColorStop(0,   `rgba(195, 218, 252, ${0.58 * fade})`);
  exG.addColorStop(0.28,`rgba(96,  158, 218, ${0.32 * fade})`);
  exG.addColorStop(0.65,`rgba(40,  80, 150,  ${0.12 * fade})`);
  exG.addColorStop(1,   'rgba(0,0,0,0)');
  ctx.beginPath();
  ctx.moveTo(cx, cy - R * 0.28);
  ctx.lineTo(cx + w * 0.62, cy - R * 0.52);
  ctx.lineTo(cx + w * 0.62, cy + R * 0.52);
  ctx.lineTo(cx, cy + R * 0.28);
  ctx.fillStyle = exG;
  ctx.fill();

  ctx.globalAlpha = 1;
}

/* ══════════════════════════════════════════════════════
   MAIN COMPONENT — Cinematic cross-fade engine renderer
══════════════════════════════════════════════════════ */
export default function EngineCanvas({ scrollProgressRef }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true })!;

    let raf: number;
    let time      = 0;
    let lastTS    = 0;
    const particles: Particle[] = [];

    // Smoothed progress for extra silky interpolation within the canvas
    let smoothProgress = 0;

    let mouseX = 0, mouseY = 0;
    let targetMouseX = 0, targetMouseY = 0;
    const handleMouseMove = (e: MouseEvent) => {
      targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
      targetMouseY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('mousemove', handleMouseMove);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width  = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width  = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const spawnParticle = (cx: number, cy: number, warm: boolean, z: number) => {
      if (particles.length >= 45) return;
      const a = Math.random() * Math.PI * 2;
      const s = Math.random() * 4.5 + 1.5;
      particles.push({
        x: cx + (Math.random() - 0.5) * 50,
        y: cy + (Math.random() - 0.5) * 50,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - (warm ? 1.5 : 0.5),
        life: 1, maxLife: 1, size: Math.random() * 8 + 3, warm, z,
      });
    };

    // No FPS cap — runs at native refresh rate (60fps/120fps/144fps)
    const frame = (ts: number) => {
      raf = requestAnimationFrame(frame);

      const dt = Math.min((ts - lastTS) / 1000, 0.05);
      if (lastTS === 0) { lastTS = ts; return; }
      lastTS = ts;
      time  += dt;

      const rawProgress = scrollProgressRef.current ?? 0;
      // Direction-aware smoothing: faster catch-up on reverse scroll to prevent phase ghosting
      const isReversing = rawProgress < smoothProgress;
      const smoothRate = isReversing ? 24 : 12; // Snap back fast, ease forward smoothly
      const smoothK = 1 - Math.exp(-smoothRate * dt);
      smoothProgress += (rawProgress - smoothProgress) * smoothK;
      const progress = smoothProgress;

      const W = window.innerWidth;
      const H = window.innerHeight;
      const cx = W / 2, cy = H / 2;

      ctx.clearRect(0, 0, W, H);

      // ── Compute phase alphas (cross-fade blending) ──
      const fanA  = phaseAlpha(progress, PHASES.fan);
      const compA = phaseAlpha(progress, PHASES.compressor);
      const combA = phaseAlpha(progress, PHASES.combustion);
      const turbA = phaseAlpha(progress, PHASES.turbine);

      // ── Cinematic zoom transform & 3D Parallax ──
      mouseX += (targetMouseX - mouseX) * dt * 4;
      mouseY += (targetMouseY - mouseY) * dt * 4;
      const px = mouseX * 55;
      const py = mouseY * 55;

      const scale = cinematicScale(progress);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ctx.translate(-cx, -cy);

      drawTechGrid(ctx, cx, cy, W, H, progress, time);
      drawScanBeams(ctx, cx, cy, W, H, time);

      // ── Draw phases with cross-fade alphas & 3D parallax depth ──
      if (fanA > 0.001) {
        ctx.save();
        ctx.translate(px * -1.2, py * -1.2); // Front layer moves opposite
        drawFan(ctx, cx, cy, W, H, time, fanA);
        ctx.restore();
      }
      if (compA > 0.001) {
        ctx.save();
        ctx.translate(px * -0.4, py * -0.4); // Mid-front layer
        const localP = Math.max(0, Math.min(1, (progress - PHASES.compressor.start) / (PHASES.compressor.end - PHASES.compressor.start)));
        drawCompressor(ctx, cx, cy, W, H, localP, time, compA);
        ctx.restore();
      }
      if (combA > 0.001) {
        ctx.save();
        ctx.translate(px * 0.4, py * 0.4); // Mid-back layer
        const localP = Math.max(0, Math.min(1, (progress - PHASES.combustion.start) / (PHASES.combustion.end - PHASES.combustion.start)));
        if (Math.random() < 0.25 * combA) spawnParticle(cx, cy, true, 0.4);
        drawCombustion(ctx, cx, cy, W, H, localP, time, combA);
        ctx.restore();
      }
      if (turbA > 0.001) {
        ctx.save();
        ctx.translate(px * 1.2, py * 1.2); // Back layer moves with mouse
        const localP = Math.max(0, Math.min(1, (progress - PHASES.turbine.start) / (PHASES.turbine.end - PHASES.turbine.start)));
        if (Math.random() < 0.35 * turbA) spawnParticle(cx, cy, false, 1.2);
        drawTurbine(ctx, cx, cy, W, H, localP, time, turbA);
        ctx.restore();
      }

      ctx.restore(); // undo cinematic zoom

      // ── Particle update (smooth delta-time physics) ──
      for (let i = particles.length - 1; i >= 0; i--) {
        const par = particles[i];
        par.x   += par.vx * dt * 60;
        par.y   += par.vy * dt * 60;
        par.vy  -= 0.05 * dt * 60;
        par.life -= dt * 1.8;
        par.size *= 1 - 0.02 * dt * 60;
        if (par.life <= 0 || par.size < 0.3) { particles.splice(i, 1); continue; }

        const lifeRatio = par.life / par.maxLife;
        // Smooth fade in/out for particles
        const particleAlpha = lifeRatio > 0.8
          ? (1 - lifeRatio) / 0.2
          : lifeRatio < 0.3
            ? lifeRatio / 0.3
            : 1;

        ctx.globalAlpha = particleAlpha * 0.75;
        const colorStr = par.warm
          ? `hsl(${22 + Math.random() * 28}, 100%, ${52 + (1 - lifeRatio) * 22}%)`
          : `rgba(72, 162, 218, 0.95)`;
        ctx.fillStyle = colorStr;

        ctx.shadowBlur = par.warm ? 18 : 12;
        ctx.shadowColor = colorStr;

        ctx.beginPath();
        // apply parallax to particles based on their z-depth
        ctx.arc(par.x + px * par.z, par.y + py * par.z, par.size, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 2,
        willChange: 'transform',
      }}
    />
  );
}
