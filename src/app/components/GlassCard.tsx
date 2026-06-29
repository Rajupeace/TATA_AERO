import { ReactNode, useState, useRef } from 'react';

interface GlassCardProps {
  children: ReactNode;
  accent?: string;
  label?: string;
  warm?: boolean;
  centered?: boolean;
}

export default function GlassCard({
  children,
  accent = '#4a7fa8',
  label,
  warm   = false,
  centered = false,
}: GlassCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50 });
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    // Subtle tilt: ±6 degrees
    const tX = ((y / rect.height) - 0.5) * -12;
    const tY = ((x / rect.width) - 0.5) * 12;
    setTilt({ x: tX, y: tY });
    setGlare({ x: (x / rect.width) * 100, y: (y / rect.height) * 100 });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ x: 0, y: 0 });
    setGlare({ x: 50, y: 50 });
  };

  return (
    <div
      ref={cardRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      style={{
        background: centered
          ? `radial-gradient(ellipse at center, rgba(6, 10, 16, 0.88) 0%, rgba(6, 10, 16, 0.35) 50%, transparent 80%)`
          : `linear-gradient(90deg, rgba(6, 10, 16, 0.95) 0%, rgba(6, 10, 16, 0.65) 45%, transparent 100%)`,
        padding: '3rem 0',
        paddingLeft: centered ? '0' : '2.5rem',
        maxWidth: '640px',
        width: '100%',
        position: 'relative',
        textAlign: centered ? 'center' : 'left',
        fontFamily: "'Space Grotesk', sans-serif",
        willChange: 'transform, opacity',
        transform: isHovered
          ? `perspective(1200px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateZ(40px) scale(1.02)`
          : 'perspective(1200px) rotateX(0) rotateY(0) translateZ(0) scale(1)',
        transition: isHovered
          ? 'transform 0.1s ease-out'
          : 'transform 0.7s cubic-bezier(0.165, 0.84, 0.44, 1)',
        transformStyle: 'preserve-3d',
        overflow: 'hidden',
      }}
    >
      {/* Animated scanning line */}
      <style>{`
        @keyframes glassCardScan {
          0%   { top: -5%; opacity: 0; }
          10%  { opacity: 1; }
          90%  { opacity: 1; }
          100% { top: 105%; opacity: 0; }
        }
      `}</style>
      <div style={{
        position: 'absolute', left: 0, right: 0, height: '1px',
        background: `linear-gradient(90deg, transparent, ${accent}80, transparent)`,
        boxShadow: `0 0 8px ${accent}60`,
        animation: 'glassCardScan 5s linear infinite',
        pointerEvents: 'none', zIndex: 5,
      }} />

      {/* Dynamic glare overlay */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 4,
        background: isHovered
          ? `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.06) 0%, transparent 50%)`
          : 'none',
        mixBlendMode: 'overlay',
        transition: isHovered ? 'none' : 'background 0.5s',
      }} />

      {/* Technical HUD framing - Left tracking line (only for non-centered) */}
      {!centered && (
        <>
          <div
            style={{
              position: 'absolute', top: '8%', bottom: '8%', left: 0, width: '2px',
              background: `linear-gradient(to bottom, transparent, ${accent}, transparent)`,
              opacity: isHovered ? 1 : 0.35,
              boxShadow: isHovered ? `0 0 16px ${accent}, 0 0 4px ${accent}` : 'none',
              transition: 'all 0.5s ease',
            }}
          />
          {/* Top-left targeting bracket */}
          <div style={{ position: 'absolute', top: '8%', left: '-4px', width: '10px', height: '2px', background: accent, opacity: isHovered ? 1 : 0.4, transition: 'all 0.4s', boxShadow: isHovered ? `0 0 6px ${accent}` : 'none' }} />
          <div style={{ position: 'absolute', top: '8%', left: 0, width: '2px', height: '10px', background: accent, opacity: isHovered ? 1 : 0.4, transition: 'all 0.4s', boxShadow: isHovered ? `0 0 6px ${accent}` : 'none' }} />
          
          {/* Bottom-left targeting bracket */}
          <div style={{ position: 'absolute', bottom: '8%', left: '-4px', width: '10px', height: '2px', background: accent, opacity: isHovered ? 1 : 0.4, transition: 'all 0.4s', boxShadow: isHovered ? `0 0 6px ${accent}` : 'none' }} />
          <div style={{ position: 'absolute', bottom: 'calc(8% - 8px)', left: 0, width: '2px', height: '10px', background: accent, opacity: isHovered ? 1 : 0.4, transition: 'all 0.4s', boxShadow: isHovered ? `0 0 6px ${accent}` : 'none' }} />
        </>
      )}

      {/* Centered technical framing */}
      {centered && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: '1px', height: '50px', background: `linear-gradient(to bottom, transparent, ${accent})`, opacity: isHovered ? 0.8 : 0.4, transition: 'opacity 0.4s', boxShadow: isHovered ? `0 0 8px ${accent}` : 'none' }} />
          <div style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '1px', height: '50px', background: `linear-gradient(to top, transparent, ${accent})`, opacity: isHovered ? 0.8 : 0.4, transition: 'opacity 0.4s', boxShadow: isHovered ? `0 0 8px ${accent}` : 'none' }} />
        </div>
      )}

      {/* Data label with pulsing dot */}
      {label && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: centered ? 'center' : 'flex-start', gap: '0.75rem', marginBottom: '1.25rem' }}>
          {!centered && <div style={{ width: '24px', height: '1px', background: `linear-gradient(90deg, ${accent}, transparent)`, opacity: 0.7 }} />}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: accent, boxShadow: `0 0 6px ${accent}`, animation: 'blink 1.5s ease-in-out infinite' }} />
            <p
              style={{
                fontSize: '0.65rem', letterSpacing: '0.3em',
                textTransform: 'uppercase', color: accent,
                fontWeight: 700, margin: 0,
                textShadow: isHovered ? `0 0 14px ${accent}60` : 'none',
                transform: isHovered ? 'translateZ(16px)' : 'translateZ(0)',
                transition: 'all 0.4s ease',
              }}
            >
              {label}
            </p>
          </div>
          {centered && <div style={{ width: '24px', height: '1px', background: `linear-gradient(270deg, ${accent}, transparent)`, opacity: 0.7 }} />}
        </div>
      )}

      <div style={{ transform: 'translateZ(20px)', transformStyle: 'preserve-3d', position: 'relative', zIndex: 3 }}>
        {children}
      </div>
    </div>
  );
}
