import { useState, useEffect, useRef } from 'react';

const FONT_FAMILY = "'Space Grotesk', sans-serif";

const STATS = [['12+', 'Active Patents'], ['₹4,200Cr', 'R&D Investment'], ['3', 'Continents'], ['480+', 'Engineers']];
const FOOTER_INFO = ['Mumbai, India', 'Founded 2024', 'ISO 9001:2015', 'AS9100D Certified'];

function useInViewAnimation() {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
      { threshold: 0.2 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return { ref, isVisible };
}

function BackgroundElements() {
  return (
    <>
      <style>{`
        @keyframes ctaGridPulse {
          0%, 100% { opacity: 0.015; }
          50%      { opacity: 0.04; }
        }
        @keyframes ctaRingExpand {
          0%   { transform: scale(0.5); opacity: 0.15; }
          100% { transform: scale(2.5); opacity: 0; }
        }
        @keyframes ctaFadeUp {
          0%   { opacity: 0; transform: translateY(40px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes ctaStatReveal {
          0%   { opacity: 0; transform: translateY(20px) scale(0.9); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes ctaShimmer {
          0%   { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
      `}</style>
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: `linear-gradient(rgba(108,136,158,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(108,136,158,0.025) 1px, transparent 1px)`,
        backgroundSize: '62px 62px',
        animation: 'ctaGridPulse 8s ease-in-out infinite',
      }} />
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg, transparent, rgba(74, 127, 168, 0.5), transparent)' }} />
      {/* Pulsing rings */}
      <div style={{ position: 'absolute', top: '50%', left: '50%', width: '400px', height: '400px', marginLeft: '-200px', marginTop: '-200px', borderRadius: '50%', border: '1px solid rgba(74, 127, 168, 0.1)', animation: 'ctaRingExpand 6s ease-out infinite', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', top: '50%', left: '50%', width: '400px', height: '400px', marginLeft: '-200px', marginTop: '-200px', borderRadius: '50%', border: '1px solid rgba(74, 127, 168, 0.08)', animation: 'ctaRingExpand 6s ease-out 2s infinite', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', width: '800px', height: '800px', borderRadius: '50%', top: '-20%', right: '-20%', background: 'radial-gradient(circle, rgba(74,127,168,0.06) 0%, transparent 68%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', width: '600px', height: '600px', borderRadius: '50%', bottom: '-15%', left: '-10%', background: 'radial-gradient(circle, rgba(196,148,48,0.04) 0%, transparent 68%)', pointerEvents: 'none' }} />
    </>
  );
}

function CTAButton({ filled, children }: { filled: boolean; children: React.ReactNode }) {
  return (
    <button
      style={{
        background: filled
          ? 'linear-gradient(135deg, #4a7fa8, #7a96b0, #4a7fa8)'
          : 'transparent',
        backgroundSize: filled ? '200% 200%' : 'auto',
        animation: filled ? 'heroGradientShift 3s ease infinite' : 'none',
        border: filled ? 'none' : '1px solid rgba(175,198,218,0.22)',
        color: filled ? '#060a10' : '#c4d4e0',
        padding: '1rem 3rem',
        fontSize: '0.72rem',
        fontWeight: 700,
        letterSpacing: '0.16em',
        textTransform: 'uppercase',
        cursor: 'pointer',
        fontFamily: FONT_FAMILY,
        transition: 'all 0.3s ease',
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseEnter={(e) => {
        if (filled) {
          e.currentTarget.style.transform = 'translateY(-3px)';
          e.currentTarget.style.boxShadow = '0 8px 35px rgba(74, 127, 168, 0.45)';
        } else {
          e.currentTarget.style.borderColor = 'rgba(175,198,218,0.65)';
          e.currentTarget.style.transform = 'translateY(-3px)';
          e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.3)';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
        if (!filled) {
          e.currentTarget.style.borderColor = 'rgba(175,198,218,0.22)';
        }
      }}
    >
      {children}
    </button>
  );
}

function Divider() {
  return (
    <div style={{ margin: '4.5rem 0 2.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
      <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(108,136,158,0.15), transparent)' }} />
      <div style={{ position: 'relative' }}>
        <div style={{ width: 6, height: 6, background: '#4a7fa8', transform: 'rotate(45deg)', opacity: 0.65 }} />
        <div style={{ position: 'absolute', inset: '-3px', border: '1px solid rgba(74, 127, 168, 0.3)', transform: 'rotate(45deg)', borderRadius: '1px' }} />
      </div>
      <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(108,136,158,0.15), transparent)' }} />
    </div>
  );
}

function StatItem({ value, label, delay, visible }: { value: string; label: string; delay: number; visible: boolean }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      style={{
        textAlign: 'center',
        animation: visible ? `ctaStatReveal 0.6s ease-out ${delay}s both` : 'none',
        opacity: visible ? undefined : 0,
        cursor: 'default',
        padding: '1rem 1.5rem',
        borderRadius: '12px',
        background: isHovered ? 'rgba(74, 127, 168, 0.08)' : 'transparent',
        border: isHovered ? '1px solid rgba(74, 127, 168, 0.15)' : '1px solid transparent',
        transition: 'all 0.3s ease',
        transform: isHovered ? 'translateY(-4px)' : 'translateY(0)',
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div style={{
        fontSize: 'clamp(1.4rem, 2.5vw, 2rem)', fontWeight: 700,
        color: isHovered ? '#4a7fa8' : '#c4d4e0',
        letterSpacing: '-0.03em', lineHeight: 1, fontFamily: FONT_FAMILY,
        transition: 'color 0.3s',
        textShadow: isHovered ? '0 0 15px rgba(74, 127, 168, 0.5)' : 'none',
      }}>{value}</div>
      <div style={{ fontSize: '0.62rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(108,136,158,0.5)', marginTop: '0.4rem', fontFamily: FONT_FAMILY }}>{label}</div>
    </div>
  );
}

function Footer() {
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '2.5rem', flexWrap: 'wrap', color: 'rgba(108,136,158,0.35)', fontSize: '0.65rem', letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: '1.75rem', fontFamily: FONT_FAMILY }}>
        {FOOTER_INFO.map((t) => <span key={t}>{t}</span>)}
      </div>
      <p style={{ color: 'rgba(108,136,158,0.22)', fontSize: '0.62rem', letterSpacing: '0.1em', fontFamily: FONT_FAMILY }}>
        © 2026 Tata Innovate. Advanced Engineering Initiative. All rights reserved.
      </p>
    </>
  );
}

export default function CTASection() {
  const { ref, isVisible } = useInViewAnimation();

  return (
    <section id="contact" ref={ref} style={{ background: '#060a10', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '6rem 2rem', position: 'relative', overflow: 'hidden', fontFamily: FONT_FAMILY, scrollMarginTop: '7rem' }}>
      <BackgroundElements />
      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', maxWidth: '840px' }}>
        <p style={{
          fontSize: '0.68rem', letterSpacing: '0.32em', textTransform: 'uppercase',
          color: '#4a7fa8', fontWeight: 700, marginBottom: '1.5rem', fontFamily: FONT_FAMILY,
          animation: isVisible ? 'ctaFadeUp 0.7s ease-out 0.1s both' : 'none',
          opacity: isVisible ? undefined : 0,
        }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#4a7fa8', boxShadow: '0 0 6px #4a7fa8' }} />
            Join the Initiative
          </span>
        </p>
        <h2 style={{
          fontSize: 'clamp(3rem, 8vw, 7.8rem)', fontWeight: 700, letterSpacing: '-0.04em',
          lineHeight: 0.88, color: '#c4d4e0', marginBottom: '2rem', fontFamily: FONT_FAMILY,
        }}>
          <span style={{ display: 'inline-block', animation: isVisible ? 'ctaFadeUp 0.7s ease-out 0.2s both' : 'none', opacity: isVisible ? undefined : 0 }}>READY TO</span>
          <br />
          <span style={{
            WebkitTextStroke: '2px #c4d4e0', color: 'transparent',
            display: 'inline-block',
            animation: isVisible ? 'ctaFadeUp 0.7s ease-out 0.4s both' : 'none',
            opacity: isVisible ? undefined : 0,
          }}>IGNITE</span>
        </h2>
        <p style={{
          color: 'rgba(175,198,218,0.45)', fontSize: '1.02rem', lineHeight: 1.76, fontWeight: 300,
          maxWidth: '520px', margin: '0 auto 3.5rem', fontFamily: FONT_FAMILY,
          animation: isVisible ? 'ctaFadeUp 0.7s ease-out 0.6s both' : 'none',
          opacity: isVisible ? undefined : 0,
        }}>
          Partner with Tata Innovate to co-develop next-generation propulsion systems that redefine what is possible in aerospace engineering.
        </p>
        <div style={{
          display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap',
          animation: isVisible ? 'ctaFadeUp 0.7s ease-out 0.8s both' : 'none',
          opacity: isVisible ? undefined : 0,
        }}>
          <CTAButton filled>Request Partnership</CTAButton>
          <CTAButton filled={false}>View White Paper</CTAButton>
        </div>
        <Divider />
        <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
          {STATS.map(([v, l], i) => <StatItem key={l} value={v} label={l} delay={1.0 + i * 0.15} visible={isVisible} />)}
        </div>
        <Footer />
      </div>
    </section>
  );
}
