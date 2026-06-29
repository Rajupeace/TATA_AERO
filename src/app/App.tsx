import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import NavBar         from './components/NavBar';
import EngineCanvas   from './components/EngineCanvas';
import GlassCard      from './components/GlassCard';
import AnatomySection from './components/AnatomySection';
import CTASection     from './components/CTASection';

// User's uploaded engine reference photos
import photoFanFront   from '@/imports/WhatsApp_Image_2026-06-18_at_20.43.25.jpeg';
import photoCompressor from '@/imports/WhatsApp_Image_2026-06-18_at_20.43.25__1_.jpeg';
import photoCombustion from '@/imports/WhatsApp_Image_2026-06-18_at_20.43.24.jpeg';
import photoExploded   from '@/imports/WhatsApp_Image_2026-06-18_at_20.43.26.jpeg';

gsap.registerPlugin(ScrollTrigger);

// ── Aircraft typography / spacing constants ─────────────────────
const F: React.CSSProperties = { fontFamily: "'Space Grotesk', sans-serif" };

const SECTION_H2: React.CSSProperties = {
  ...F, fontSize: 'clamp(1.9rem, 3.8vw, 3.8rem)',
  fontWeight: 700, letterSpacing: '-0.03em',
  color: '#c4d4e0', marginBottom: '1rem', lineHeight: 1.05,
};

const BODY: React.CSSProperties = {
  ...F, color: 'rgba(175,198,218,0.68)',
  lineHeight: 1.76, fontSize: '0.98rem',
  maxWidth: '400px', fontWeight: 300,
};

const STAT_ROW: React.CSSProperties = {
  display: 'flex', gap: '2rem', marginTop: '1.8rem', flexWrap: 'wrap',
};

const STAT_V: React.CSSProperties = {
  ...F, fontSize: '1.8rem', fontWeight: 700, lineHeight: 1, letterSpacing: '-0.03em',
};

const STAT_L: React.CSSProperties = {
  ...F, fontSize: '0.62rem', letterSpacing: '0.14em',
  textTransform: 'uppercase', color: 'rgba(108,136,158,0.65)', marginTop: '0.28rem',
};

export default function App() {
  const wrapperRef  = useRef<HTMLDivElement>(null);
  const videoRef    = useRef<HTMLVideoElement>(null);
  const progressRef = useRef(0);
  const progressSmoothedRef = useRef(0);

  // Section overlay refs
  const heroRef    = useRef<HTMLDivElement>(null);
  const intakeRef  = useRef<HTMLDivElement>(null);
  const squeezeRef = useRef<HTMLDivElement>(null);
  const infernoRef = useRef<HTMLDivElement>(null);
  const blastRef   = useRef<HTMLDivElement>(null);

  // Phase photo background refs
  const fanBgRef   = useRef<HTMLDivElement>(null);
  const compBgRef  = useRef<HTMLDivElement>(null);
  const combBgRef  = useRef<HTMLDivElement>(null);
  const blastBgRef = useRef<HTMLDivElement>(null);

  // Thermal overlay (warms up in Inferno phase)
  const thermalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;

    let raf: number;
    let last = performance.now();
    // Smooth scroll progress to reduce visible lag/jitter.
    // Uses direction-aware smoothing: faster catch-up on reverse scroll
    const smoothLoop = (ts: number) => {
      const dt = Math.min((ts - last) / 1000, 0.05);
      last = ts;
      const target = progressRef.current ?? 0;
      const current = progressSmoothedRef.current;
      const isReversing = target < current;
      // Forward: smooth cinematic feel (14). Reverse: snap fast (28) to prevent ghosting.
      const smoothing = reduceMotion ? 1 : (isReversing ? 28 : 14);
      const k = 1 - Math.exp(-smoothing * dt);
      progressSmoothedRef.current = current + (target - current) * k;

      const v = videoRef.current;
      if (v && v.readyState >= 2) {
        v.currentTime = progressSmoothedRef.current * 18;
      }

      raf = requestAnimationFrame(smoothLoop);
    };
    raf = requestAnimationFrame(smoothLoop);

    const ctx = gsap.context(() => {
      /*
       * VIDEO INTEGRATION:
       * Place your 18-second turbofan flythrough at /public/engine-flythrough.mp4
       * and un-comment  src="/engine-flythrough.mp4"  on the <video> element below.
       * The onUpdate callback maps scroll progress (0→1) → video.currentTime (0→18 s).
       *
       * Scroll timeline (0–10 scrub units):
       *   Hero          0   → 1.2
       *   Intake        1.0 → 3.0
       *   Squeeze       3.0 → 5.5
       *   Inferno       5.5 → 8.0
       *   Blast         8.0 → 10
       */
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapperRef.current,
          start: 'top top',
          end:   'bottom bottom',
          scrub: 0.8,  // Reduced from 2.0 — tighter follow prevents stale background states on fast scroll
          onUpdate: (self) => {
            progressRef.current = self.progress;
            // Video is driven by a smoothed progress loop (below) for less jitter.
          },
        },
      });

      // Hero fade-out
      tl.to(heroRef.current, { opacity: 0, y: -65, duration: 1.2 }, 0);

      // ── Intake ────────────────────────────────────────────────
      // Background: atomic fade-in then fade-out with immediateRender:false
      tl.fromTo(fanBgRef.current,
        { opacity: 0 }, { opacity: 0.28, duration: 0.6, immediateRender: false }, 0.95);
      tl.fromTo(intakeRef.current,
        { opacity: 0, y: 52 }, { opacity: 1, y: 0, duration: 0.8, immediateRender: false }, 1.0);
      tl.to(intakeRef.current, { opacity: 0, y: -52, duration: 0.7 }, 2.5);
      tl.to(fanBgRef.current,  { opacity: 0, duration: 0.4 }, 2.5); // Synced with content fade-out

      // ── Squeeze ───────────────────────────────────────────────
      tl.fromTo(compBgRef.current,
        { opacity: 0 }, { opacity: 0.22, duration: 0.5, immediateRender: false }, 2.9);
      tl.fromTo(squeezeRef.current,
        { opacity: 0, x: -85 }, { opacity: 1, x: 0, duration: 0.8, immediateRender: false }, 3.1);
      tl.to(squeezeRef.current, { opacity: 0, x: 85,  duration: 0.7 }, 4.9);
      tl.to(compBgRef.current,  { opacity: 0, duration: 0.4 }, 4.9); // Synced with content fade-out

      // ── Inferno ───────────────────────────────────────────────
      tl.fromTo(combBgRef.current,
        { opacity: 0 }, { opacity: 0.25, duration: 0.6, immediateRender: false }, 5.1);
      tl.fromTo(thermalRef.current,
        { opacity: 0 }, { opacity: 1, duration: 0.8, immediateRender: false }, 5.3);
      tl.fromTo(infernoRef.current,
        { opacity: 0, scale: 0.88 }, { opacity: 1, scale: 1, duration: 0.9, immediateRender: false }, 5.6);
      tl.to(infernoRef.current, { opacity: 0, scale: 1.06, duration: 0.7 }, 7.5);
      tl.to(thermalRef.current, { opacity: 0, duration: 0.5 }, 7.5); // Synced with content
      tl.to(combBgRef.current,  { opacity: 0, duration: 0.4 }, 7.5); // Synced with content

      // ── Blast ─────────────────────────────────────────────────
      tl.fromTo(blastBgRef.current,
        { opacity: 0 }, { opacity: 0.20, duration: 0.5, immediateRender: false }, 7.9);
      tl.fromTo(blastRef.current,
        { opacity: 0, y: 62 }, { opacity: 1, y: 0, duration: 0.8, immediateRender: false }, 8.2);
      tl.to(blastRef.current,   { opacity: 0, y: -62, duration: 0.7 }, 9.4);
      tl.to(blastBgRef.current, { opacity: 0, duration: 0.4 }, 9.4); // Synced with content
    });

    return () => {
      cancelAnimationFrame(raf);
      ctx.revert();
    };
  }, []);

  return (
    <div style={{ background: '#060a10', ...F, overflowX: 'hidden', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}>

      <style>{`
        @keyframes scrollPulse {
          0%, 100% { opacity: 0.35; transform: scaleY(1); }
          50%       { opacity: 0.9;  transform: scaleY(1.18); }
        }
        @keyframes blink {
          0%, 100% { opacity: 0.25; }
          50%       { opacity: 1; }
        }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: #060a10; }
        ::-webkit-scrollbar-thumb { background: #7a96b0; }
      `}</style>

      <NavBar />

      {/* ═══════════════════ SCROLLYTELLING ZONE (600vh) ═════════ */}
      <div ref={wrapperRef} style={{ height: '600vh' }}>
        <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', background: '#060a10', willChange: 'transform', transform: 'translateZ(0)' }}>

          {/* ── SCROLL-CONTROLLED VIDEO ──────────────────────────
              Place your 18-second engine mp4 at /public/engine-flythrough.mp4
              then add:  src="/engine-flythrough.mp4"
          ─────────────────────────────────────────────────────── */}
          <video
            ref={videoRef}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.38, zIndex: 1, willChange: 'opacity' }}
            muted playsInline preload="auto"
            /* src="/engine-flythrough.mp4" */
          />

          {/* ── PHASE PHOTO BACKGROUNDS (user's uploaded engine photos) ── */}
          <div ref={fanBgRef}   style={bgStyle(photoFanFront,   'saturate(0.5) brightness(0.42)')} />
          <div ref={compBgRef}  style={bgStyle(photoCompressor, 'saturate(0.7) brightness(0.38) sepia(0.3)')} />
          <div ref={combBgRef}  style={bgStyle(photoCombustion, 'saturate(0.8) brightness(0.38)')} />
          <div ref={blastBgRef} style={bgStyle(photoExploded,   'saturate(0.4) brightness(0.32)')} />

          {/* Smooth ambient gradient background that shifts with scroll */}
          <div
            style={{
              position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none',
              background: 'radial-gradient(ellipse at center, rgba(12, 20, 32, 0.6) 0%, rgba(6, 10, 16, 0.95) 70%)',
              transition: 'background 0.8s ease',
            }}
          />

          {/* ── CANVAS ENGINE ANIMATION ──────────────────────── */}
          <EngineCanvas scrollProgressRef={progressSmoothedRef} />

          {/* ── INFERNO THERMAL WASH ─────────────────────────── */}
          <div
            ref={thermalRef}
            style={{
              position: 'absolute', inset: 0, opacity: 0, zIndex: 3, pointerEvents: 'none',
              background: 'radial-gradient(ellipse at center, rgba(165,48,0,0.20) 0%, rgba(90,18,0,0.10) 50%, transparent 72%)',
            }}
          />

          {/* ── EDGE VIGNETTE ────────────────────────────────── */}
          <div
            style={{
              position: 'absolute', inset: 0, zIndex: 4, pointerEvents: 'none',
              background: 'linear-gradient(to bottom, rgba(6,10,16,0.48) 0%, transparent 18%, transparent 82%, rgba(6,10,16,0.62) 100%)',
            }}
          />

          {/* ══════════ SECTION CONTENT OVERLAYS ══════════════ */}

          {/* ── HERO ──────────────────────────────────────────── */}
          <div
            ref={heroRef}
            style={{
              position: 'absolute', inset: 0, zIndex: 10,
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', padding: '0 2rem',
            }}
          >
            <div style={{ textAlign: 'center', maxWidth: '960px' }}>

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.75rem' }}>
                <div style={{ width: 32, height: 1, background: '#7a96b0' }} />
                <p style={{ ...F, fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', color: '#7a96b0' }}>
                  Advanced Aerospace Engineering
                </p>
                <div style={{ width: 32, height: 1, background: '#7a96b0' }} />
              </div>

              <h1 style={{
                ...F, fontSize: 'clamp(3.8rem, 9.5vw, 9.5rem)',
                fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 0.87,
                color: '#c4d4e0', margin: '0 0 1.75rem',
              }}>
                TATA
                <br />
                <span style={{ WebkitTextStroke: '2.5px #c4d4e0', color: 'transparent' }}>
                  INNOVATE
                </span>
              </h1>

              <p style={{
                ...F, fontSize: 'clamp(0.88rem, 1.35vw, 1.1rem)',
                color: 'rgba(175,198,218,0.48)', fontWeight: 300,
                letterSpacing: '0.04em', maxWidth: '460px',
                margin: '0 auto 3.5rem', lineHeight: 1.72,
              }}>
                Redefining propulsion through precision titanium engineering and relentless innovation.
              </p>

              {/* Scroll to Ignite */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', color: 'rgba(175,198,218,0.38)' }}>
                <div style={{ width: 1, height: 52, background: 'linear-gradient(to bottom, #7a96b0, rgba(122,150,176,0))', animation: 'scrollPulse 2.4s ease-in-out infinite' }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#7a96b0', animation: 'blink 2.4s ease-in-out infinite' }} />
                  <span style={{ ...F, fontSize: '0.62rem', letterSpacing: '0.3em', textTransform: 'uppercase', fontWeight: 600 }}>
                    Scroll to Ignite
                  </span>
                </div>
              </div>

            </div>
          </div>

          {/* ── THE INTAKE ──────────────────────────────────────── */}
          <div
            ref={intakeRef}
            style={{ position: 'absolute', inset: 0, zIndex: 10, opacity: 0, display: 'flex', alignItems: 'center', padding: '0 8vw', willChange: 'transform, opacity' }}
          >
            <GlassCard accent="#4a7fa8" label="01 — The Intake · Fan Stage">
              <h2 style={SECTION_H2}>
                Wide-Chord
                <br />
                <span style={{ color: '#4a7fa8' }}>Titanium Fan</span>
              </h2>
              <p style={BODY}>
                22 swept wide-chord titanium blades spin at up to 3,500 RPM. Bypass ratio of 9:1 channels 85% of airflow directly into the cold duct — the primary source of takeoff thrust.
              </p>
              <div style={STAT_ROW}>
                {[['22', 'Fan Blades', '#4a7fa8'], ['9:1', 'Bypass Ratio', '#4a7fa8'], ['3,500', 'RPM', '#4a7fa8']].map(([v, l, c]) => (
                  <div key={l}>
                    <div style={{ ...STAT_V, color: c }}>{v}</div>
                    <div style={STAT_L}>{l}</div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          {/* ── THE SQUEEZE ─────────────────────────────────────── */}
          <div
            ref={squeezeRef}
            style={{ position: 'absolute', inset: 0, zIndex: 10, opacity: 0, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 8vw', willChange: 'transform, opacity' }}
          >
            <GlassCard accent="#a8bfcc" label="02 — The Squeeze · Compressor">
              <h2 style={SECTION_H2}>
                18-Stage Axial
                <br />
                <span style={{ WebkitTextStroke: '1.5px #a8bfcc', color: 'transparent' }}>Compression</span>
              </h2>
              <p style={{ ...BODY, maxWidth: '400px' }}>
                LPC (4 stages) and HPC (14 stages) drive a 42:1 pressure ratio. Blade-tip speeds exceed 500 m/s, compressing air to densities that make combustion thermodynamically possible.
              </p>
              <div style={STAT_ROW}>
                {[['42:1', 'Pressure Ratio', '#a8bfcc'], ['18', 'Total Stages', '#a8bfcc'], ['98.2%', 'Efficiency', '#a8bfcc']].map(([v, l, c]) => (
                  <div key={l}>
                    <div style={{ ...STAT_V, color: c }}>{v}</div>
                    <div style={STAT_L}>{l}</div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          {/* ── THE INFERNO ─────────────────────────────────────── */}
          <div
            ref={infernoRef}
            style={{ position: 'absolute', inset: 0, zIndex: 10, opacity: 0, display: 'flex', alignItems: 'center', padding: '0 8vw', willChange: 'transform, opacity' }}
          >
            <GlassCard accent="#c49840" label="03 — The Inferno · Combustion Chamber" warm>
              <h2 style={SECTION_H2}>
                Annular
                <br />
                <span style={{ color: '#c49840' }}>Combustion</span>
              </h2>
              <p style={BODY}>
                10 air-blast fuel nozzles ignite a continuous detonation at 1,700°C inside a ceramic matrix combustion liner. Generates the high-energy exhaust that drives both turbine stages.
              </p>
              <div style={STAT_ROW}>
                {[['1,700°C', 'EGT', '#c49840'], ['10', 'Flame Cans', '#c49840'], ['60%', '↓ NOx', '#c49840']].map(([v, l, c]) => (
                  <div key={l}>
                    <div style={{ ...STAT_V, color: c }}>{v}</div>
                    <div style={STAT_L}>{l}</div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          {/* ── THE BLAST ───────────────────────────────────────── */}
          <div
            ref={blastRef}
            style={{ position: 'absolute', inset: 0, zIndex: 10, opacity: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 8vw', textAlign: 'center', willChange: 'transform, opacity' }}
          >
            <GlassCard accent="#6e8898" label="04 — The Blast · Turbine & Nozzle" centered>
              <h2 style={{ ...SECTION_H2, textAlign: 'center', fontSize: 'clamp(2rem, 4.5vw, 4.5rem)' }}>
                30,000 lbs of
                <br />
                <span style={{ color: '#6e8898' }}>Pure Thrust</span>
              </h2>
              <p style={{ ...BODY, margin: '0 auto 2rem', textAlign: 'center' }}>
                HPT (2 stages) and LPT (6 stages) extract combustion energy, driving the compressor and fan. Remaining exhaust is accelerated through the convergent nozzle to generate vectored thrust.
              </p>
              <div style={{ ...STAT_ROW, justifyContent: 'center' }}>
                {[['Mach 2.4', 'Top Speed', '#6e8898'], ['30K lbf', 'Max Thrust', '#6e8898'], ['2.8s', 'Spool-Up', '#6e8898']].map(([v, l, c]) => (
                  <div key={l} style={{ textAlign: 'center' }}>
                    <div style={{ ...STAT_V, color: c }}>{v}</div>
                    <div style={STAT_L}>{l}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
                <button
                  style={{ ...F, background: '#7a96b0', border: 'none', color: '#060a10', padding: '0.875rem 2.75rem', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', cursor: 'pointer', transition: 'all 0.3s ease' }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = '#c4d4e0'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = '#7a96b0'; e.currentTarget.style.transform = 'translateY(0)'; }}
                  onClick={() => document.getElementById('anatomy')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Explore Anatomy ↓
                </button>
              </div>
            </GlassCard>
          </div>

          {/* Right-side section progress bar */}
          <SectionProgress progressRef={progressRef} />
        </div>
      </div>

      {/* ═══════════════════ ANATOMY SECTION ═════════════════════ */}
      <div id="anatomy">
        <AnatomySection />
      </div>

      {/* ═══════════════════ CTA SECTION ═════════════════════════ */}
      <div id="cta-section">
        <CTASection />
      </div>
    </div>
  );
}

// ── helper: background div style ─────────────────────────────────
// NOTE: No CSS transition on opacity — GSAP controls it exclusively via scrub.
// A CSS transition here fights GSAP on reverse scroll, causing ghost backgrounds.
function bgStyle(src: string, filter: string): React.CSSProperties {
  return {
    position: 'absolute', inset: 0, opacity: 0, zIndex: 1,
    backgroundImage: `url(${src})`,
    backgroundSize: 'cover', backgroundPosition: 'center',
    filter,
    willChange: 'opacity',
    transform: 'translateZ(0)',  // Force GPU compositing layer
  };
}

// ── Section progress indicator (right edge) ───────────────────────
function SectionProgress({ progressRef }: { progressRef: React.RefObject<number> }) {
  const barRef  = useRef<HTMLDivElement>(null);
  const dots    = useRef<(HTMLDivElement | null)[]>([]);
  const labels  = ['Fan', 'Compressor', 'Combustor', 'Turbine'];
  const thresholds = [0, 0.25, 0.5, 0.75];
  const colors  = ['#4a7fa8', '#a8bfcc', '#c49840', '#6e8898'];

  useEffect(() => {
    let raf: number;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const p = progressRef.current ?? 0;
      if (barRef.current) barRef.current.style.transform = `scaleY(${p})`;
      dots.current.forEach((d, i) => {
        if (!d) return;
        const active = p >= thresholds[i];
        d.style.background     = active ? colors[i] : 'rgba(108,136,158,0.2)';
        d.style.boxShadow      = active ? `0 0 8px ${colors[i]}` : 'none';
      });
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div style={{ position: 'absolute', right: '1.75rem', top: '50%', transform: 'translateY(-50%)', zIndex: 20, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '1.6rem' }}>
      {/* Track */}
      <div style={{ position: 'absolute', right: '0.32rem', top: 0, bottom: 0, width: 1, background: 'rgba(108,136,158,0.1)' }}>
        <div ref={barRef} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: '#7a96b0', transformOrigin: 'top', transform: 'scaleY(0)', transition: 'transform 0.1s linear' }} />
      </div>

      {labels.map((lbl, i) => (
        <div key={lbl} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.55rem', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'rgba(108,136,158,0.4)' }}>{lbl}</span>
          <div ref={(el) => { dots.current[i] = el; }} style={{ width: 7, height: 7, borderRadius: '50%', background: 'rgba(108,136,158,0.2)', transition: 'background 0.3s, box-shadow 0.3s' }} />
        </div>
      ))}
    </div>
  );
}
