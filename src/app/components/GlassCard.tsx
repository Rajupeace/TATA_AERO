import { ReactNode } from 'react';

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
  return (
    <div
      style={{
        background: warm
          ? 'rgba(20, 10, 4, 0.80)'
          : 'rgba(6, 12, 20, 0.82)',
        backdropFilter: 'blur(28px)',
        WebkitBackdropFilter: 'blur(28px)',
        border: `1px solid ${accent}28`,
        borderTop: `1px solid ${accent}62`,
        padding: '2.75rem 3.25rem',
        maxWidth: '560px',
        width: '100%',
        position: 'relative',
        overflow: 'hidden',
        textAlign: centered ? 'center' : 'left',
        fontFamily: "'Space Grotesk', sans-serif",
        willChange: 'transform, opacity',
        transform: 'translateZ(0)',
        transition: 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease',
      }}
    >
      {/* Top precision line */}
      <div
        style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
          background: `linear-gradient(90deg, transparent 0%, ${accent} 40%, ${accent} 60%, transparent 100%)`,
        }}
      />

      {/* Corner diamond */}
      <div
        style={{
          position: 'absolute', top: '1.1rem', right: '1.1rem',
          width: 7, height: 7, background: accent,
          transform: 'rotate(45deg)', opacity: 0.72,
        }}
      />

      {/* Bottom-left bracket */}
      <div style={{ position: 'absolute', bottom: '1.1rem', left: '1.1rem', width: 14, height: 1, background: `${accent}55` }} />
      <div style={{ position: 'absolute', bottom: '1.1rem', left: '1.1rem', width: 1, height: 14, background: `${accent}55` }} />

      {/* Subtle inner noise / texture glow */}
      <div
        style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: warm
            ? `radial-gradient(ellipse at 30% 50%, rgba(150,60,5,0.06) 0%, transparent 65%)`
            : `radial-gradient(ellipse at 30% 50%, rgba(74,127,168,0.05) 0%, transparent 65%)`,
        }}
      />

      {label && (
        <p
          style={{
            fontSize: '0.65rem', letterSpacing: '0.28em',
            textTransform: 'uppercase', color: accent,
            fontWeight: 700, marginBottom: '1.25rem',
            fontFamily: "'Space Grotesk', sans-serif",
          }}
        >
          {label}
        </p>
      )}

      {children}
    </div>
  );
}
