import { useState, useEffect, useRef, forwardRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import NavBar         from './components/NavBar';
import EngineCanvas   from './components/EngineCanvas';
import GlassCard      from './components/GlassCard';
import AnatomySection from './components/AnatomySection';
import SystemsDeepDive from './components/SystemsDeepDive';
import CTASection     from './components/CTASection';
import { ImageWithFallback } from './components/figma/ImageWithFallback';

import photoFanFront   from '@/imports/WhatsApp_Image_2026-06-18_at_20.43.25.jpeg';
import photoCompressor from '@/imports/WhatsApp_Image_2026-06-18_at_20.43.25__1_.jpeg';
import photoCombustion from '@/imports/WhatsApp_Image_2026-06-18_at_20.43.24.jpeg';
import photoExploded   from '@/imports/WhatsApp_Image_2026-06-18_at_20.43.26.jpeg';

gsap.registerPlugin(ScrollTrigger);

const FONT_FAMILY = "'Space Grotesk', sans-serif";
const BASE_STYLE: React.CSSProperties = { fontFamily: FONT_FAMILY };

const SECTION_H2: React.CSSProperties = {
  ...BASE_STYLE,
  fontSize: 'clamp(1.9rem, 3.8vw, 3.8rem)',
  fontWeight: 700,
  letterSpacing: '-0.03em',
  color: '#c4d4e0',
  marginBottom: '1rem',
  lineHeight: 1.05,
};

const BODY: React.CSSProperties = {
  ...BASE_STYLE,
  color: 'rgba(175,198,218,0.68)',
  lineHeight: 1.76,
  fontSize: '0.98rem',
  maxWidth: '400px',
  fontWeight: 300,
};

const STAT_ROW: React.CSSProperties = {
  display: 'flex',
  gap: '2rem',
  marginTop: '1.8rem',
  flexWrap: 'wrap',
};

const STAT_VALUE: React.CSSProperties = {
  ...BASE_STYLE,
  fontSize: '1.8rem',
  fontWeight: 700,
  lineHeight: 1,
  letterSpacing: '-0.03em',
};

const STAT_LABEL: React.CSSProperties = {
  ...BASE_STYLE,
  fontSize: '0.62rem',
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: 'rgba(108,136,158,0.65)',
  marginTop: '0.28rem',
};

function useScrollAnimation() {
  const wrapperRef  = useRef<HTMLDivElement>(null);
  const videoRef    = useRef<HTMLVideoElement>(null);
  const progressRef = useRef(0);
  const progressSmoothedRef = useRef(0);

  const heroRef    = useRef<HTMLDivElement>(null);
  const intakeRef  = useRef<HTMLDivElement>(null);
  const squeezeRef = useRef<HTMLDivElement>(null);
  const infernoRef = useRef<HTMLDivElement>(null);
  const blastRef   = useRef<HTMLDivElement>(null);

  const fanBgRef   = useRef<HTMLDivElement>(null);
  const compBgRef  = useRef<HTMLDivElement>(null);
  const combBgRef  = useRef<HTMLDivElement>(null);
  const blastBgRef = useRef<HTMLDivElement>(null);
  const thermalRef = useRef<HTMLDivElement>(null);

  const jumpToPhase = (time: number) => {
    if (!wrapperRef.current) return;
    const maxTime = 9.4;
    const progress = time / maxTime;
    const maxScroll = wrapperRef.current.offsetHeight - window.innerHeight;
    const y = wrapperRef.current.offsetTop + (maxScroll * progress);
    window.scrollTo({ top: y, behavior: 'smooth' });
  };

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

      // Removed video scrubbing so it can play normally as a background loop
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
        { opacity: 0, y: 50, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.8, immediateRender: false }, 1.0);
      tl.to(intakeRef.current, { opacity: 0, y: -50, duration: 0.7 }, 2.5);
      tl.to(fanBgRef.current,  { opacity: 0, duration: 0.4 }, 2.5); // Synced with content fade-out

      // ── Squeeze ───────────────────────────────────────────────
      tl.fromTo(compBgRef.current,
        { opacity: 0 }, { opacity: 0.22, duration: 0.5, immediateRender: false }, 2.9);
      tl.fromTo(squeezeRef.current,
        { opacity: 0, x: 100, scale: 0.95 },
        { opacity: 1, x: 0, scale: 1, duration: 0.8, immediateRender: false }, 3.1);

      tl.to(squeezeRef.current, { opacity: 0, x: -100, duration: 0.7 }, 4.9);
      tl.to(compBgRef.current,  { opacity: 0, duration: 0.4 }, 4.9); // Synced with content fade-out

      // ── Inferno ───────────────────────────────────────────────
      tl.fromTo(combBgRef.current,
        { opacity: 0 }, { opacity: 0.25, duration: 0.6, immediateRender: false }, 5.1);
      tl.fromTo(thermalRef.current,
        { opacity: 0 }, { opacity: 1, duration: 0.8, immediateRender: false }, 5.3);
      tl.fromTo(infernoRef.current,
        { opacity: 0, scale: 0.9, y: 50 },
        { opacity: 1, scale: 1, y: 0, duration: 0.9, immediateRender: false }, 5.6);
      tl.to(infernoRef.current, { opacity: 0, scale: 1.05, y: -50, duration: 0.7 }, 7.5);
      tl.to(thermalRef.current, { opacity: 0, duration: 0.5 }, 7.5); // Synced with content
      tl.to(combBgRef.current,  { opacity: 0, duration: 0.4 }, 7.5); // Synced with content

      // ── Blast ─────────────────────────────────────────────────
      tl.fromTo(blastBgRef.current,
        { opacity: 0 }, { opacity: 0.20, duration: 0.5, immediateRender: false }, 7.9);
      tl.fromTo(blastRef.current,
        { opacity: 0, y: 80, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.8, immediateRender: false }, 8.2);
      tl.to(blastRef.current,   { opacity: 0, y: -80, duration: 0.7 }, 9.4);
      tl.to(blastBgRef.current, { opacity: 0, duration: 0.4 }, 9.4); // Synced with content
    });

    return () => {
      cancelAnimationFrame(raf);
      ctx.revert();
    };
  }, []);

  return {
    refs: { wrapperRef, videoRef, progressRef, progressSmoothedRef, heroRef, intakeRef, squeezeRef, infernoRef, blastRef, fanBgRef, compBgRef, combBgRef, blastBgRef, thermalRef },
    jumpToPhase,
  };
}

export default function App() {
  const { refs, jumpToPhase } = useScrollAnimation();

  const scrollToSection = (targetId: string) => {
    if (targetId === 'initiative') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.history.replaceState(null, '', `#${targetId}`);
      return;
    }
    if (targetId === 'technology') {
      jumpToPhase(1.0);
      window.history.replaceState(null, '', `#${targetId}`);
      return;
    }

    const target = document.getElementById(targetId);
    if (!target) return;
    const headerOffset = 88;
    const elementPosition = target.getBoundingClientRect().top + window.scrollY;
    const offsetPosition = Math.max(elementPosition - headerOffset, 0);
    window.history.replaceState(null, '', `#${targetId}`);
    window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleHash = () => {
      const id = window.location.hash.slice(1);
      if (!id) return;
      requestAnimationFrame(() => {
        scrollToSection(id);
      });
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  return (
    <div id="initiative" style={{ background: '#060a10', ...BASE_STYLE, overflowX: 'clip', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale', scrollMarginTop: '7rem' }}>
      <GlobalStyles />
      <NavBar onNavigate={scrollToSection} />

      <div id="technology" style={{ scrollMarginTop: '7rem' }}>
        <ScrollZone refs={refs}>
          <BackgroundLayers refs={refs} />
          <EngineCanvas scrollProgressRef={refs.progressSmoothedRef} />
          <ThermalOverlay ref={refs.thermalRef} />
          <EdgeVignette />
          <SectionOverlays refs={refs} jumpToPhase={jumpToPhase} SECTION_H2={SECTION_H2} BODY={BODY} STAT_ROW={STAT_ROW} STAT_VALUE={STAT_VALUE} STAT_LABEL={STAT_LABEL} BASE_STYLE={BASE_STYLE} />
          <SectionProgress progressRef={refs.progressRef} />
        </ScrollZone>
      </div>

      <AnatomySection />
      <SystemsDeepDive />
      <CTASection />
    </div>
  );
}

function GlobalStyles() {
  return (
    <style>{`
      html { scroll-behavior: smooth; }
      @keyframes scrollPulse {
        0%, 100% { opacity: 0.35; transform: scaleY(1); }
        50%       { opacity: 0.9;  transform: scaleY(1.18); }
      }
      @keyframes blink {
        0%, 100% { opacity: 0.25; }
        50%       { opacity: 1; }
      }
      @keyframes heroFloat {
        0%, 100% { transform: translateY(0); }
        50%      { transform: translateY(-8px); }
      }
      @keyframes heroPulseRing {
        0%   { transform: scale(0.8); opacity: 0.6; }
        100% { transform: scale(2.2); opacity: 0; }
      }
      @keyframes heroGradientShift {
        0%   { background-position: 0% 50%; }
        50%  { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
      }
      @keyframes heroScan {
        0%   { top: -10%; }
        100% { top: 110%; }
      }
      @keyframes heroLineReveal {
        0%   { width: 0; opacity: 0; }
        100% { width: 42px; opacity: 1; }
      }
      @keyframes heroTextFadeUp {
        0%   { opacity: 0; transform: translateY(25px); }
        100% { opacity: 1; transform: translateY(0); }
      }
      @keyframes heroStatCount {
        0%   { opacity: 0; transform: translateY(12px) scale(0.8); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes heroStatusPulse {
        0%, 100% { height: 8px; }
        50%      { height: 18px; }
      }
      * { box-sizing: border-box; }
      ::-webkit-scrollbar { width: 3px; }
      ::-webkit-scrollbar-track { background: #060a10; }
      ::-webkit-scrollbar-thumb { background: #7a96b0; }
    `}</style>
  );
}

function ScrollZone({ children, refs }: { children: React.ReactNode; refs: any }) {
  return (
    <div ref={refs.wrapperRef} style={{ height: '600vh' }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', background: '#060a10', willChange: 'transform', transform: 'translateZ(0)', perspective: '2000px', transformStyle: 'preserve-3d' }}>
        {children}
      </div>
    </div>
  );
}

function BackgroundLayers({ refs }: { refs: any }) {
  return (
    <>
      <video
        ref={refs.videoRef}
        src="https://upload.wikimedia.org/wikipedia/commons/e/ea/Flying_through_the_clouds_above_the_Atlantic_Ocean.webm"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.25, zIndex: 1, willChange: 'opacity' }}
        muted playsInline preload="auto" autoPlay loop
      />
      <div ref={refs.fanBgRef}   style={bgStyle(photoFanFront,   'saturate(0.5) brightness(0.42)')} />
      <div ref={refs.compBgRef}  style={bgStyle(photoCompressor, 'saturate(0.7) brightness(0.38) sepia(0.3)')} />
      <div ref={refs.combBgRef}  style={bgStyle(photoCombustion, 'saturate(0.8) brightness(0.38)')} />
      <div ref={refs.blastBgRef} style={bgStyle(photoExploded,   'saturate(0.4) brightness(0.32)')} />
      <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at center, rgba(12, 20, 32, 0.6) 0%, rgba(6, 10, 16, 0.95) 70%)', transition: 'background 0.8s' }} />
    </>
  );
}

const ThermalOverlay = forwardRef<HTMLDivElement>((props, ref) => (
  <div ref={ref} style={{ position: 'absolute', inset: 0, opacity: 0, zIndex: 3, pointerEvents: 'none', background: 'radial-gradient(ellipse at center, rgba(165,48,0,0.20) 0%, rgba(90,18,0,0.10) 50%, transparent 72%)' }} />
));

function EdgeVignette() {
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 4, pointerEvents: 'none', background: 'linear-gradient(to bottom, rgba(6,10,16,0.48) 0%, transparent 18%, transparent 82%, rgba(6,10,16,0.62) 100%)' }} />
  );
}

function SectionOverlays({ refs, jumpToPhase, SECTION_H2, BODY, STAT_ROW, STAT_VALUE, STAT_LABEL, BASE_STYLE }: any) {
  return (
    <>
      <HeroSection ref={refs.heroRef} BASE_STYLE={BASE_STYLE} jumpToPhase={jumpToPhase} />
      <IntakeSection ref={refs.intakeRef} jumpToPhase={jumpToPhase} SECTION_H2={SECTION_H2} BODY={BODY} STAT_ROW={STAT_ROW} STAT_VALUE={STAT_VALUE} STAT_LABEL={STAT_LABEL} BASE_STYLE={BASE_STYLE} />
      <SqueezeSection ref={refs.squeezeRef} jumpToPhase={jumpToPhase} SECTION_H2={SECTION_H2} BODY={BODY} STAT_ROW={STAT_ROW} STAT_VALUE={STAT_VALUE} STAT_LABEL={STAT_LABEL} BASE_STYLE={BASE_STYLE} />
      <InfernoSection ref={refs.infernoRef} jumpToPhase={jumpToPhase} SECTION_H2={SECTION_H2} BODY={BODY} STAT_ROW={STAT_ROW} STAT_VALUE={STAT_VALUE} STAT_LABEL={STAT_LABEL} BASE_STYLE={BASE_STYLE} />
      <BlastSection ref={refs.blastRef} SECTION_H2={SECTION_H2} BODY={BODY} STAT_ROW={STAT_ROW} STAT_VALUE={STAT_VALUE} STAT_LABEL={STAT_LABEL} BASE_STYLE={BASE_STYLE} />
    </>
  );
}

const HeroSection = forwardRef<HTMLDivElement, { BASE_STYLE: React.CSSProperties, jumpToPhase: (time: number) => void }>((props, ref) => (
  <div ref={ref} style={{ position: 'absolute', inset: 0, zIndex: 10, display: 'flex', alignItems: 'center', padding: '0 8vw' }}>
      <div style={{ maxWidth: '620px', display: 'flex', flexDirection: 'column', gap: '1.25rem', zIndex: 12 }}>
        {/* Animated subtitle with line reveal */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ height: 1, background: 'linear-gradient(90deg, #4a7fa8, #7a96b0)', animation: 'heroLineReveal 1s ease-out forwards' }} />
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#4a7fa8', animation: 'blink 1.5s ease-in-out infinite' }} />
            <p style={{ ...props.BASE_STYLE, fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', color: '#7a96b0', animation: 'heroTextFadeUp 0.8s ease-out 0.3s both', margin: 0 }}>Advanced Aerospace Engineering</p>
          </div>
        </div>

        {/* Title with staggered animation */}
        <h1 style={{ ...props.BASE_STYLE, fontSize: 'clamp(3rem, 5.5vw, 6.5rem)', fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 0.87, color: '#c4d4e0', margin: 0 }}>
          <span style={{ display: 'inline-block', animation: 'heroTextFadeUp 0.7s ease-out 0.4s both' }}>TATA</span><br />
          <span style={{ WebkitTextStroke: '2px #c4d4e0', color: 'transparent', display: 'inline-block', animation: 'heroTextFadeUp 0.7s ease-out 0.6s both' }}>INNOVATE</span>
        </h1>

        <p style={{ ...props.BASE_STYLE, fontSize: 'clamp(0.85rem, 1.25vw, 1rem)', color: 'rgba(175,198,218,0.68)', fontWeight: 300, letterSpacing: '0.04em', margin: 0, lineHeight: 1.62, animation: 'heroTextFadeUp 0.7s ease-out 0.8s both' }}>
          Redefining propulsion through precision titanium engineering and relentless innovation. Experience our next-generation turbofan technology.
        </p>

        {/* Hero Stats Row */}
        <div style={{ display: 'flex', gap: '2.5rem', margin: '0.5rem 0', flexWrap: 'wrap' }}>
          {[['30K lbf', 'Max Thrust', 1.0], ['9:1', 'Bypass Ratio', 1.2], ['1,700°C', 'Core Temp', 1.4]].map(([val, label, delay]) => (
            <div key={label as string} style={{ animation: `heroStatCount 0.6s ease-out ${delay}s both` }}>
              <div style={{ ...props.BASE_STYLE, fontSize: '1.35rem', fontWeight: 700, color: '#c4d4e0', letterSpacing: '-0.03em', lineHeight: 1 }}>{val as string}</div>
              <div style={{ ...props.BASE_STYLE, fontSize: '0.55rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(108,136,158,0.6)', marginTop: '0.2rem' }}>{label as string}</div>
            </div>
          ))}
        </div>

        {/* CTA Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', animation: 'heroTextFadeUp 0.7s ease-out 1.6s both' }}>
          <button 
            onClick={() => {
              props.jumpToPhase(1.0);
              window.history.replaceState(null, '', '#technology');
            }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '1rem',
              background: 'linear-gradient(135deg, #4a7fa8, #7a96b0, #4a7fa8)',
              backgroundSize: '200% 200%',
              animation: 'heroGradientShift 3s ease infinite',
              border: 'none',
              padding: '0.9rem 2.2rem',
              color: '#060a10',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              textTransform: 'uppercase',
              letterSpacing: '0.2em',
              fontWeight: 700,
              fontSize: '0.72rem',
              fontFamily: FONT_FAMILY,
              boxShadow: '0 4px 20px rgba(74, 127, 168, 0.35)',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(74, 127, 168, 0.55)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(74, 127, 168, 0.35)'; }}
          >
            Explore Technology <span style={{ fontSize: '1.1rem', lineHeight: 0 }}>→</span>
          </button>
        </div>

        {/* Engine Interface Panel */}
        <div style={{ marginTop: '0.75rem', animation: 'heroTextFadeUp 0.7s ease-out 1.8s both' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#4a7fa8', boxShadow: '0 0 6px #4a7fa8', animation: 'blink 1.5s infinite alternate' }} />
            <span style={{ fontSize: '0.55rem', color: '#7a96b0', textTransform: 'uppercase', letterSpacing: '0.2em', fontWeight: 700 }}>FLIGHT INTERFACE</span>
          </div>

          <div style={{ position: 'relative', borderRadius: '24px', border: '1px solid rgba(74,127,168,0.18)', background: 'rgba(6,10,16,0.92)', boxShadow: '0 24px 55px rgba(0,0,0,0.35)', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 30% 28%, rgba(74,127,168,0.14), transparent 30%), radial-gradient(circle at 75% 22%, rgba(196,148,48,0.1), transparent 24%), linear-gradient(180deg, rgba(255,255,255,0.02), transparent 45%)' }} />
            <div style={{ position: 'relative', padding: '1.25rem 1.5rem', display: 'grid', gridTemplateColumns: '1fr auto', gap: '1rem', alignItems: 'start' }}>
              <div>
                <div style={{ fontSize: '0.78rem', letterSpacing: '0.24em', textTransform: 'uppercase', color: '#4a7fa8', fontWeight: 700 }}>Plane + Motor Interface</div>
                <div style={{ marginTop: '0.6rem', fontSize: '1rem', color: '#c4d4e0', lineHeight: 1.5, maxWidth: '520px' }}>
                  Real-time engine telemetry, fan stage modeling, and motor part status now appear together in a clean engineering dashboard.
                </div>
              </div>
              <span style={{ padding: '0.45rem 0.85rem', borderRadius: '999px', background: 'rgba(74,127,168,0.14)', color: '#4a7fa8', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase' }}>
                Online
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '1rem', padding: '0 1.5rem 1.5rem' }}>
              <div style={{ position: 'relative', borderRadius: '22px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', minHeight: '210px', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 40% 30%, rgba(74,127,168,0.18), transparent 40%), radial-gradient(circle at 80% 20%, rgba(196,148,48,0.08), transparent 30%)' }} />
                <div style={{ position: 'relative', width: '100%', height: '100%', display: 'grid', placeItems: 'center', padding: '1rem' }}>
                  <div style={{ position: 'relative', width: '140px', height: '140px', borderRadius: '50%', border: '1px solid rgba(74,127,168,0.2)', background: 'radial-gradient(circle, rgba(74,127,168,0.18), transparent 65%)', boxShadow: '0 0 28px rgba(74,127,168,0.12)' }}>
                    {Array.from({ length: 10 }).map((_, index) => (
                      <div key={index} style={{ position: 'absolute', top: '50%', left: '50%', width: '4px', height: '60px', borderRadius: '999px', background: 'rgba(255,255,255,0.1)', transform: `translate(-50%, -50%) rotate(${index * 36}deg)` }} />
                    ))}
                    <div style={{ position: 'absolute', inset: '32px', borderRadius: '50%', background: 'rgba(74,127,168,0.12)' }} />
                    <div style={{ position: 'absolute', inset: '48px', borderRadius: '50%', background: 'rgba(196,148,48,0.2)' }} />
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gap: '1rem' }}>
                {[
                  ['Project', 'Aero Twin'],
                  ['Model', 'Fan + Motor'],
                  ['Status', 'Online'],
                  ['Parts', '12 modules'],
                ].map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.85rem 1rem', borderRadius: '18px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(74,127,168,0.10)' }}>
                    <span style={{ color: 'rgba(175,198,218,0.72)', fontSize: '0.78rem' }}>{label}</span>
                    <span style={{ color: '#c4d4e0', fontWeight: 700, fontSize: '0.92rem' }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.85rem', padding: '0 1.5rem 1.5rem' }}>
              {[
                ['Aero Model', 'Live'],
                ['Engine Parts', 'Updated'],
                ['Motor View', '3D Ready'],
              ].map(([label, value]) => (
                <div key={label} style={{ padding: '0.85rem 0.95rem', borderRadius: '18px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(74,127,168,0.10)' }}>
                  <div style={{ fontSize: '0.62rem', textTransform: 'uppercase', letterSpacing: '0.16em', color: '#7a96b0', marginBottom: '0.25rem', fontWeight: 700 }}>{label}</div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#c4d4e0' }}>{value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
  </div>
)
);

const IntakeSection = forwardRef<HTMLDivElement, any>((props, ref) => (
  <div ref={ref} style={{ position: 'absolute', inset: 0, zIndex: 10, opacity: 0, display: 'flex', alignItems: 'center', padding: '0 8vw', willChange: 'transform, opacity', transformStyle: 'preserve-3d', perspective: '1500px' }}>
      <GlassCard accent="#4a7fa8" label="01 — The Intake · Fan Stage">
        <h2 style={SECTION_H2}>Wide-Chord<br /><span style={{ color: '#4a7fa8' }}>Titanium Fan</span></h2>
        <p style={BODY}>22 swept wide-chord titanium blades spin at up to 3,500 RPM. Bypass ratio of 9:1 channels 85% of airflow directly into the cold duct.</p>
        <div style={STAT_ROW}>
          {[
            ['22', 'Fan Blades', '#4a7fa8'],
            ['9:1', 'Bypass Ratio', '#4a7fa8'],
            ['3,500', 'RPM', '#4a7fa8']
          ].map(([v, l, c]) => (
            <div
              key={l}
              style={{ padding: '0.4rem 0.8rem', borderRadius: '8px', border: '1px solid transparent', transition: 'all 0.3s ease' }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(74, 127, 168, 0.08)'; e.currentTarget.style.borderColor = 'rgba(74, 127, 168, 0.2)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}
            >
              <div style={{ ...STAT_VALUE, color: c }}>{v}</div>
              <div style={STAT_LABEL}>{l}</div>
            </div>
          ))}
        </div>
        <ActionButton BASE_STYLE={BASE_STYLE} color="#4a7fa8" onClick={() => props.jumpToPhase(3.8)}>Dive to Compressor ↓</ActionButton>
      </GlassCard>
    </div>
  )
);

const SqueezeSection = forwardRef<HTMLDivElement, any>((props, ref) => (
  <div ref={ref} style={{ position: 'absolute', inset: 0, zIndex: 10, opacity: 0, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 8vw', willChange: 'transform, opacity', transformStyle: 'preserve-3d', perspective: '1500px' }}>
      <GlassCard accent="#a8bfcc" label="02 — The Squeeze · Compressor">
        <h2 style={SECTION_H2}>18-Stage Axial<br /><span style={{ WebkitTextStroke: '1.5px #a8bfcc', color: 'transparent' }}>Compression</span></h2>
        <p style={{ ...BODY, maxWidth: '400px' }}>LPC (4 stages) and HPC (14 stages) drive a 42:1 pressure ratio. Blade-tip speeds exceed 500 m/s.</p>
        <div style={STAT_ROW}>
          {[
            ['42:1', 'Pressure Ratio', '#a8bfcc'],
            ['18', 'Total Stages', '#a8bfcc'],
            ['98.2%', 'Efficiency', '#a8bfcc']
          ].map(([v, l, c]) => (
            <div
              key={l}
              style={{ padding: '0.4rem 0.8rem', borderRadius: '8px', border: '1px solid transparent', transition: 'all 0.3s ease' }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(168, 191, 204, 0.08)'; e.currentTarget.style.borderColor = 'rgba(168, 191, 204, 0.2)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}
            >
              <div style={{ ...STAT_VALUE, color: c }}>{v}</div>
              <div style={STAT_LABEL}>{l}</div>
            </div>
          ))}
        </div>
        <ActionButton BASE_STYLE={BASE_STYLE} color="#a8bfcc" onClick={() => props.jumpToPhase(6.4)}>Enter Combustor ↓</ActionButton>
      </GlassCard>
    </div>
  )
);

const InfernoSection = forwardRef<HTMLDivElement, any>((props, ref) => (
  <div ref={ref} style={{ position: 'absolute', inset: 0, zIndex: 10, opacity: 0, display: 'flex', alignItems: 'center', padding: '0 8vw', willChange: 'transform, opacity', transformStyle: 'preserve-3d', perspective: '1500px' }}>
      <GlassCard accent="#c49840" label="03 — The Inferno · Combustion Chamber" warm>
        <h2 style={SECTION_H2}>Annular<br /><span style={{ color: '#c49840' }}>Combustion</span></h2>
        <p style={BODY}>10 air-blast fuel nozzles ignite a continuous detonation at 1,700°C inside a ceramic matrix combustion liner.</p>
        <div style={STAT_ROW}>
          {[
            ['1,700°C', 'EGT', '#c49840'],
            ['10', 'Flame Cans', '#c49840'],
            ['60%', '↓ NOx', '#c49840']
          ].map(([v, l, c]) => (
            <div
              key={l}
              style={{ padding: '0.4rem 0.8rem', borderRadius: '8px', border: '1px solid transparent', transition: 'all 0.3s ease' }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(196, 152, 64, 0.08)'; e.currentTarget.style.borderColor = 'rgba(196, 152, 64, 0.2)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}
            >
              <div style={{ ...STAT_VALUE, color: c }}>{v}</div>
              <div style={STAT_LABEL}>{l}</div>
            </div>
          ))}
        </div>
        <ActionButton BASE_STYLE={BASE_STYLE} color="#c49840" onClick={() => props.jumpToPhase(8.8)}>Experience Blast ↓</ActionButton>
      </GlassCard>
    </div>
  )
);

const BlastSection = forwardRef<HTMLDivElement, any>((props, ref) => (
  <div ref={ref} style={{ position: 'absolute', inset: 0, zIndex: 10, opacity: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 8vw', textAlign: 'center', willChange: 'transform, opacity', transformStyle: 'preserve-3d', perspective: '1500px' }}>
      <GlassCard accent="#6e8898" label="04 — The Blast · Turbine & Nozzle" centered>
        <h2 style={{ ...SECTION_H2, textAlign: 'center', fontSize: 'clamp(2rem, 4.5vw, 4.5rem)' }}>30,000 lbs of<br /><span style={{ color: '#6e8898' }}>Pure Thrust</span></h2>
        <p style={{ ...BODY, margin: '0 auto 2rem', textAlign: 'center' }}>HPT (2 stages) and LPT (6 stages) extract combustion energy, driving the compressor and fan.</p>
        <div style={{ ...STAT_ROW, justifyContent: 'center' }}>
          {[
            ['Mach 2.4', 'Top Speed', '#6e8898'],
            ['30K lbf', 'Max Thrust', '#6e8898'],
            ['2.8s', 'Spool-Up', '#6e8898']
          ].map(([v, l, c]) => (
            <div
              key={l}
              style={{ padding: '0.4rem 0.8rem', borderRadius: '8px', border: '1px solid transparent', transition: 'all 0.3s ease', textAlign: 'center' }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(110, 136, 152, 0.08)'; e.currentTarget.style.borderColor = 'rgba(110, 136, 152, 0.2)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}
            >
              <div style={{ ...STAT_VALUE, color: c }}>{v}</div>
              <div style={STAT_LABEL}>{l}</div>
            </div>
          ))}
        </div>
        <ActionButton BASE_STYLE={BASE_STYLE} color="#7a96b0" filled onClick={() => document.getElementById('anatomy')?.scrollIntoView({ behavior: 'smooth' })}>Explore Anatomy ↓</ActionButton>
      </GlassCard>
    </div>
  )
);

function ActionButton({ BASE_STYLE, color, onClick, children, filled = false }: any) {
  return (
    <button
      style={{
        ...BASE_STYLE,
        background: filled ? color : 'transparent',
        border: `1px solid ${color}`,
        color: filled ? '#060a10' : '#c4d4e0',
        padding: '0.875rem 2.75rem',
        fontSize: '0.72rem',
        fontWeight: 700,
        letterSpacing: '0.16em',
        textTransform: 'uppercase',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        marginTop: '2.5rem',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = filled ? '#c4d4e0' : color;
        e.currentTarget.style.color = filled ? '#060a10' : '#060a10';
        e.currentTarget.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = filled ? color : 'transparent';
        e.currentTarget.style.color = filled ? '#060a10' : '#c4d4e0';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function bgStyle(src: string, filter: string): React.CSSProperties {
  return {
    position: 'absolute', inset: 0, opacity: 0, zIndex: 1,
    backgroundImage: `url(${src})`,
    backgroundSize: 'cover', backgroundPosition: 'center',
    filter,
    willChange: 'opacity',
    transform: 'translateZ(0)',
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
