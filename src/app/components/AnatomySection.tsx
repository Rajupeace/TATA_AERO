import { useState, useEffect, useRef } from 'react';

interface EnginePart {
  id: string;
  label: string;
  sublabel: string;
  phase: string;
  color: string;
  glowColor: string;
  stats: Array<{ value: string; unit: string }>;
  desc: string;
  scale: number;
  type: 'fan' | 'compressor' | 'combustor' | 'turbine' | 'nozzle';
}

const PARTS: EnginePart[] = [
  {
    id: 'fan',
    label: 'Fan',
    sublabel: 'Low Bypass Stage',
    phase: 'The Intake',
    color: '#7a96b0',
    glowColor: '#4a7fa8',
    stats: [{ value: '22', unit: 'Blades' }, { value: '1.6m', unit: 'Diameter' }],
    desc: 'High-sweep wide-chord titanium fan blades. Drives 85% of total thrust through the bypass duct.',
    scale: 1.0,
    type: 'fan',
  },
  {
    id: 'lpc',
    label: 'LPC',
    sublabel: 'Low-Pressure Compressor',
    phase: 'The Squeeze',
    color: '#8aa0b5',
    glowColor: '#6090b0',
    stats: [{ value: '4', unit: 'Stages' }, { value: '3:1', unit: 'PR' }],
    desc: '4-stage axial compressor feeding compressed air into the high-pressure section.',
    scale: 0.65,
    type: 'compressor',
  },
  {
    id: 'hpc',
    label: 'HPC',
    sublabel: 'High-Pressure Compressor',
    phase: 'The Squeeze',
    color: '#9aacba',
    glowColor: '#78a0bb',
    stats: [{ value: '14', unit: 'Stages' }, { value: '14:1', unit: 'PR' }],
    desc: '14-stage axial compressor achieving total pressure ratio of 42:1 at design point.',
    scale: 0.50,
    type: 'compressor',
  },
  {
    id: 'comb',
    label: 'Combustor',
    sublabel: 'Annular Chamber',
    phase: 'The Inferno',
    color: '#c49840',
    glowColor: '#e07020',
    stats: [{ value: '1,700°C', unit: 'EGT' }, { value: '10', unit: 'Cans' }],
    desc: 'Annular combustion chamber with 10 air-blast fuel nozzles. Ceramic matrix liner rated to 1,700°C.',
    scale: 0.44,
    type: 'combustor',
  },
  {
    id: 'hpt',
    label: 'HPT',
    sublabel: 'High-Pressure Turbine',
    phase: 'The Blast',
    color: '#b09060',
    glowColor: '#c87028',
    stats: [{ value: '2', unit: 'Stages' }, { value: '12,500', unit: 'RPM' }],
    desc: 'Single-crystal nickel superalloy turbine blades with thermal barrier coating. Drives the HPC.',
    scale: 0.40,
    type: 'turbine',
  },
  {
    id: 'lpt',
    label: 'LPT',
    sublabel: 'Low-Pressure Turbine',
    phase: 'The Blast',
    color: '#90a0b0',
    glowColor: '#6090b0',
    stats: [{ value: '6', unit: 'Stages' }, { value: '3,800', unit: 'RPM' }],
    desc: '6-stage LPT extracts remaining energy to power the fan and LPC through the low-speed shaft.',
    scale: 0.52,
    type: 'turbine',
  },
  {
    id: 'nozzle',
    label: 'Nozzle',
    sublabel: 'Convergent-Divergent',
    phase: 'The Blast',
    color: '#6e8898',
    glowColor: '#4a90c8',
    stats: [{ value: '30K', unit: 'lbf' }, { value: 'Mach 1', unit: 'Exit' }],
    desc: 'Variable-area converging nozzle accelerates exhaust to sonic conditions, generating final thrust.',
    scale: 0.60,
    type: 'nozzle',
  },
];

const FONT_FAMILY = "'Space Grotesk', sans-serif";

function hexToRgb(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}

function useSequentialReveal() {
  const [visibleParts, setVisibleParts] = useState<Set<string>>(new Set());
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            PARTS.forEach((part, index) => {
              setTimeout(() => {
                setVisibleParts((prev) => new Set([...prev, part.id]));
              }, index * 200);
            });
          }
        });
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return { visibleParts, sectionRef };
}

function PartSVG({ part, size, active }: { part: EnginePart; size: number; active: boolean }) {
  const r = size * 0.5;
  const cx = size * 0.5;
  const cy = size * 0.5;
  const innerR = r * 0.14;
  const numBlades = part.type === 'fan' ? 22 : part.type === 'compressor' ? 36 : 72;
  const bladeR    = r * 0.92;

  const strokeCol = active ? part.glowColor : part.color;
  const fillCol   = active ? `rgba(${hexToRgb(part.color)}, 0.18)` : `rgba(${hexToRgb(part.color)}, 0.08)`;

  if (part.type === 'nozzle') {
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={cx} cy={cy} r={r * 0.95} fill="none" stroke={strokeCol} strokeWidth={r * 0.12} strokeOpacity={0.8} />
        <circle cx={cx} cy={cy} r={r * 0.60} fill="none" stroke={strokeCol} strokeWidth={1.5} strokeOpacity={0.5} />
        {Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * Math.PI * 2;
          const x1 = cx + Math.cos(a) * r * 0.62;
          const y1 = cy + Math.sin(a) * r * 0.62;
          const x2 = cx + Math.cos(a) * r * 0.94;
          const y2 = cy + Math.sin(a) * r * 0.94;
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={strokeCol} strokeWidth={r * 0.04} strokeOpacity={0.6} />;
        })}
        {active && <circle cx={cx} cy={cy} r={r * 0.95} fill="none" stroke={part.glowColor} strokeWidth={r * 0.18} strokeOpacity={0.2} />}
      </svg>
    );
  }

  if (part.type === 'combustor') {
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={cx} cy={cy} r={r * 0.94} fill={fillCol} stroke={strokeCol} strokeWidth={2} strokeOpacity={0.7} />
        <circle cx={cx} cy={cy} r={r * 0.30} fill={fillCol} stroke={strokeCol} strokeWidth={1.5} strokeOpacity={0.5} />
        {Array.from({ length: 10 }, (_, i) => {
          const a  = (i / 10) * Math.PI * 2;
          const cr = r * 0.63;
          const ccx = cx + Math.cos(a) * cr;
          const ccy = cy + Math.sin(a) * cr;
          return (
            <circle key={i} cx={ccx} cy={ccy} r={r * 0.13}
              fill={`rgba(${hexToRgb(part.color)}, ${active ? 0.55 : 0.22})`}
              stroke={strokeCol} strokeWidth={1.5} strokeOpacity={0.75} />
          );
        })}
        {active && <circle cx={cx} cy={cy} r={r * 0.94} fill="none" stroke={part.glowColor} strokeWidth={r * 0.14} strokeOpacity={0.22} />}
      </svg>
    );
  }

  // Fan / compressor / turbine — radial blade arrangement
  const n      = numBlades;
  const sweepFn = part.type === 'fan' ? 0.20 : part.type === 'turbine' ? 0.07 : 0.12;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <radialGradient id={`rg-${part.id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={part.color} stopOpacity={active ? 0.22 : 0.10} />
          <stop offset="100%" stopColor={part.color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r * 0.97} fill={`url(#rg-${part.id})`} />
      {Array.from({ length: n }, (_, i) => {
        const angle = (i / n) * Math.PI * 2;
        const hw0 = innerR * 0.42;
        const hw1 = bladeR * 0.018;
        const sweep = -bladeR * sweepFn;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const rotate = (x: number, y: number): [number, number] => [cx + cos * x - sin * y, cy + sin * x + cos * y];
        const [ax, ay] = rotate(innerR, hw0);
        const [bx, by] = rotate(bladeR, sweep + hw1);
        const [dx, dy] = rotate(bladeR, sweep - hw1);
        const [ex, ey] = rotate(innerR, -hw0);
        const cp1x = cx + cos * (innerR + (bladeR - innerR) * 0.28) - sin * hw0 * 0.55;
        const cp1y = cy + sin * (innerR + (bladeR - innerR) * 0.28) + cos * hw0 * 0.55;
        const cp2x = cx + cos * bladeR * 0.72 - sin * (sweep * 0.40 + hw1 * 2.8);
        const cp2y = cy + sin * bladeR * 0.72 + cos * (sweep * 0.40 + hw1 * 2.8);
        const lit = Math.max(0, Math.cos(angle - 0.8));
        const alpha = active ? (0.55 + lit * 0.40) : (0.30 + lit * 0.30);
        return (
          <path
            key={i}
            d={`M${ax},${ay} C${cp1x},${cp1y} ${cp2x},${cp2y} ${bx},${by} L${dx},${dy} C${cp2x},${cp2y} ${cp1x},${cp1y} ${ex},${ey} Z`}
            fill={part.color}
            fillOpacity={alpha}
            stroke={part.color}
            strokeWidth={0.6}
            strokeOpacity={active ? 0.55 : 0.25}
          />
        );
      })}
      <circle cx={cx} cy={cy} r={r * 0.96} fill="none" stroke={strokeCol} strokeWidth={r * (part.type === 'fan' ? 0.06 : 0.035)} strokeOpacity={0.85} />
      <circle cx={cx} cy={cy} r={innerR * 1.18} fill={`rgba(${hexToRgb(part.color)}, ${active ? 0.22 : 0.10})`} stroke={strokeCol} strokeWidth={1.5} strokeOpacity={0.6} />
      {active && <circle cx={cx} cy={cy} r={r * 0.96} fill="none" stroke={part.glowColor} strokeWidth={r * 0.12} strokeOpacity={0.25} />}
    </svg>
  );
}

function AnatomyHeading({ isVisible }: { isVisible: boolean }) {
  return (
    <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
      <p style={{
        fontSize: '0.68rem', letterSpacing: '0.3em', textTransform: 'uppercase',
        color: '#7a96b0', fontWeight: 700, marginBottom: '1rem', fontFamily: FONT_FAMILY,
        animation: isVisible ? 'anatomyFadeUp 0.7s ease-out 0.1s both' : 'none',
        opacity: isVisible ? undefined : 0,
      }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#4a7fa8', boxShadow: '0 0 6px #4a7fa8' }} />
          Engine Architecture
        </span>
      </p>
      <h2 style={{ fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 0.9, color: '#c4d4e0', fontFamily: FONT_FAMILY }}>
        <span style={{ display: 'inline-block', animation: isVisible ? 'anatomyFadeUp 0.7s ease-out 0.2s both' : 'none', opacity: isVisible ? undefined : 0 }}>TURBOFAN</span>
        <br />
        <span style={{ WebkitTextStroke: '1.5px #7a96b0', color: 'transparent', display: 'inline-block', animation: isVisible ? 'anatomyFadeUp 0.7s ease-out 0.4s both' : 'none', opacity: isVisible ? undefined : 0 }}>ANATOMY</span>
      </h2>
      <p style={{
        color: 'rgba(175,198,218,0.45)', fontSize: '0.92rem', marginTop: '1.25rem', fontWeight: 300,
        letterSpacing: '0.04em', fontFamily: FONT_FAMILY,
        animation: isVisible ? 'anatomyFadeUp 0.7s ease-out 0.6s both' : 'none',
        opacity: isVisible ? undefined : 0,
      }}>
        Hover each component to explore its role in the propulsion cycle
      </p>
    </div>
  );
}

function PartColumn({ part, isActive, visible, onHover, onLeave }: { part: EnginePart; isActive: boolean; visible: boolean; onHover: () => void; onLeave: () => void }) {
  const baseSize = 110;
  const sz = Math.round(baseSize * part.scale);
  return (
    <div
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem',
        cursor: 'pointer', padding: '1.25rem 0.75rem',
        transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        transform: isActive ? 'translateY(-15px) translateZ(50px) rotateX(5deg) rotateY(-5deg)' : visible ? 'translateY(0) translateZ(0) rotateX(0) rotateY(0)' : 'translateY(30px) translateZ(-100px) rotateX(15deg)',
        opacity: visible ? 1 : 0, flexShrink: 0, transformStyle: 'preserve-3d',
        background: isActive ? `linear-gradient(135deg, rgba(${hexToRgb(part.color)}, 0.15) 0%, rgba(${hexToRgb(part.color)}, 0.05) 100%)` : 'transparent',
        borderRadius: '16px', border: isActive ? `1px solid ${part.color}40` : '1px solid transparent',
        boxShadow: isActive ? `0 20px 40px rgba(${hexToRgb(part.color)}, 0.3), 0 0 60px rgba(${hexToRgb(part.glowColor)}, 0.2)` : 'none',
        pointerEvents: 'auto',
      }}
    >
      <div style={{ transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)', filter: isActive ? `drop-shadow(0 0 20px ${part.glowColor}aa)` : 'none', transform: isActive ? 'rotateY(360deg) scale(1.1)' : 'rotateY(0deg) scale(1)', transformStyle: 'preserve-3d' }}>
        <PartSVG part={part} size={sz + 24} active={isActive} />
      </div>
      <div style={{ textAlign: 'center', transform: 'translateZ(20px)', transformStyle: 'preserve-3d' }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.08em', color: isActive ? part.color : 'rgba(175,198,218,0.55)', transition: 'all 0.3s ease', textTransform: 'uppercase', textShadow: isActive ? `0 0 20px ${part.glowColor}` : 'none', transform: isActive ? 'translateZ(10px)' : 'translateZ(0)', fontFamily: FONT_FAMILY }}>
          {part.label}
        </div>
        <div style={{ fontSize: '0.58rem', letterSpacing: '0.08em', color: isActive ? 'rgba(175,198,218,0.65)' : 'rgba(108,136,158,0.45)', transition: 'all 0.3s ease', textTransform: 'uppercase', marginTop: '0.15rem', transform: isActive ? 'translateZ(5px)' : 'translateZ(0)', fontFamily: FONT_FAMILY }}>
          {part.sublabel}
        </div>
        <div style={{ width: 4, height: 4, borderRadius: '50%', background: part.color, margin: '0.4rem auto 0', opacity: isActive ? 1 : 0, transition: 'opacity 0.25s', boxShadow: `0 0 8px ${part.glowColor}` }} />
      </div>
    </div>
  );
}

function PartList({ active, visibleParts, setActive }: { active: string | null; visibleParts: Set<string>; setActive: (id: string | null) => void }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0', flexWrap: 'nowrap', overflowX: 'auto', paddingBottom: '1rem', transformStyle: 'preserve-3d', position: 'relative', zIndex: 5 }}>
      {PARTS.map((part, idx) => {
        const prevPart = idx > 0 ? PARTS[idx - 1] : null;
        const isConnectorActive = active === part.id || (prevPart && active === prevPart.id);
        const connectorColor = isConnectorActive
          ? (active === part.id ? part.color : prevPart!.color)
          : 'rgba(108,136,158,0.18)';
        return (
          <div key={part.id} style={{ display: 'flex', alignItems: 'center' }}>
            {idx > 0 && (
              <div style={{
                width: 28, height: 2, flexShrink: 0,
                background: isConnectorActive
                  ? `linear-gradient(90deg, ${prevPart!.color}60, ${part.color}60)`
                  : 'rgba(108,136,158,0.15)',
                boxShadow: isConnectorActive ? `0 0 8px ${connectorColor}40` : 'none',
                transition: 'all 0.4s ease',
                borderRadius: '1px',
              }} />
            )}
            <PartColumn part={part} isActive={active === part.id} visible={visibleParts.has(part.id)} onHover={() => setActive(part.id)} onLeave={() => setActive(null)} />
          </div>
        );
      })}
    </div>
  );
}

function DetailCard({ part }: { part: EnginePart }) {
  return (
    <div style={{ maxWidth: '760px', margin: '2rem auto 0', background: `linear-gradient(135deg, rgba(8, 14, 22, 0.95) 0%, rgba(${hexToRgb(part.color)}, 0.08) 100%)`, backdropFilter: 'blur(30px)', WebkitBackdropFilter: 'blur(30px)', border: `1px solid ${part.color}40`, padding: '2rem 2.5rem', position: 'relative', borderRadius: '20px', boxShadow: `0 25px 50px rgba(0, 0, 0, 0.5), 0 0 100px rgba(${hexToRgb(part.glowColor)}, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)`, transform: 'translateZ(20px)', transformStyle: 'preserve-3d', overflow: 'hidden' }}>
      {/* Top glow line */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: `linear-gradient(90deg, transparent, ${part.color}, transparent)`, boxShadow: `0 0 20px ${part.glowColor}, 0 0 40px ${part.glowColor}80`, borderRadius: '20px 20px 0 0' }} />
      {/* Scanning laser */}
      <style>{`@keyframes detailScan { 0% { left: -20%; } 100% { left: 120%; } }`}</style>
      <div style={{ position: 'absolute', top: 0, bottom: 0, width: '1px', background: `linear-gradient(to bottom, transparent, ${part.color}40, transparent)`, boxShadow: `0 0 12px ${part.color}60`, animation: 'detailScan 3s linear infinite', pointerEvents: 'none', zIndex: 4 }} />
      {/* Corner brackets */}
      <div style={{ position: 'absolute', inset: '8px', pointerEvents: 'none', zIndex: 5 }}>
        <div style={{ position: 'absolute', top: 0, left: 0, width: '14px', height: '14px', borderTop: `2px solid ${part.color}`, borderLeft: `2px solid ${part.color}`, opacity: 0.5 }} />
        <div style={{ position: 'absolute', top: 0, right: 0, width: '14px', height: '14px', borderTop: `2px solid ${part.color}`, borderRight: `2px solid ${part.color}`, opacity: 0.5 }} />
        <div style={{ position: 'absolute', bottom: 0, left: 0, width: '14px', height: '14px', borderBottom: `2px solid ${part.color}`, borderLeft: `2px solid ${part.color}`, opacity: 0.5 }} />
        <div style={{ position: 'absolute', bottom: 0, right: 0, width: '14px', height: '14px', borderBottom: `2px solid ${part.color}`, borderRight: `2px solid ${part.color}`, opacity: 0.5 }} />
      </div>
      <div style={{ display: 'flex', gap: '2.5rem', flexWrap: 'wrap', alignItems: 'flex-start', position: 'relative', zIndex: 3 }}>
        <div style={{ flex: 1, minWidth: '220px', transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
          <p style={{ fontSize: '0.62rem', letterSpacing: '0.28em', textTransform: 'uppercase', color: part.color, fontWeight: 700, marginBottom: '0.6rem', textShadow: `0 0 10px ${part.glowColor}60`, fontFamily: FONT_FAMILY, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: part.color, boxShadow: `0 0 6px ${part.glowColor}` }} />
            {part.phase} — {part.sublabel}
          </p>
          <h3 style={{ fontSize: '1.6rem', fontWeight: 700, letterSpacing: '-0.02em', color: '#c4d4e0', marginBottom: '0.75rem', textShadow: `0 2px 10px rgba(0, 0, 0, 0.5)`, fontFamily: FONT_FAMILY }}>{part.label}</h3>
          <p style={{ color: 'rgba(175,198,218,0.72)', fontSize: '0.88rem', lineHeight: 1.72, fontWeight: 300, fontFamily: FONT_FAMILY }}>{part.desc}</p>
        </div>
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', flexShrink: 0, transform: 'translateZ(25px)', transformStyle: 'preserve-3d' }}>
          {part.stats.map(({ value, unit }) => (
            <div key={unit} style={{ textAlign: 'center', background: `rgba(${hexToRgb(part.color)}, 0.1)`, border: `1px solid ${part.color}30`, borderRadius: '12px', padding: '1rem 1.5rem', transition: 'all 0.3s ease', transform: 'translateZ(0)', boxShadow: `0 4px 15px rgba(${hexToRgb(part.color)}, 0.2)` }} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateZ(20px) scale(1.05)'; e.currentTarget.style.boxShadow = `0 8px 25px rgba(${hexToRgb(part.color)}, 0.4)`; }} onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateZ(0) scale(1)'; e.currentTarget.style.boxShadow = `0 4px 15px rgba(${hexToRgb(part.color)}, 0.2)`; }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: part.color, lineHeight: 1, letterSpacing: '-0.03em', textShadow: `0 0 15px ${part.glowColor}60`, fontFamily: FONT_FAMILY }}>{value}</div>
              <div style={{ fontSize: '0.62rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(108,136,158,0.75)', marginTop: '0.3rem', fontFamily: FONT_FAMILY }}>{unit}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PhaseLegend() {
  const phases = [{ phase: 'The Intake', color: '#4a7fa8' }, { phase: 'The Squeeze', color: '#8aa0b5' }, { phase: 'The Inferno', color: '#c49840' }, { phase: 'The Blast', color: '#6e8898' }];
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: '2.5rem', marginTop: '3.5rem', flexWrap: 'wrap' }}>
      {phases.map(({ phase, color }) => (
        <div
          key={phase}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'default', padding: '0.35rem 0.75rem', borderRadius: '6px', transition: 'all 0.3s ease', border: '1px solid transparent' }}
          onMouseEnter={(e) => { e.currentTarget.style.background = `rgba(${hexToRgb(color)}, 0.08)`; e.currentTarget.style.borderColor = `${color}30`; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}
        >
          <div style={{ position: 'relative' }}>
            <div style={{ width: 6, height: 6, background: color, transform: 'rotate(45deg)', opacity: 0.8 }} />
            <div style={{ position: 'absolute', inset: '-2px', border: `1px solid ${color}40`, transform: 'rotate(45deg)', borderRadius: '1px' }} />
          </div>
          <span style={{ fontSize: '0.62rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(108,136,158,0.5)', fontFamily: FONT_FAMILY }}>{phase}</span>
        </div>
      ))}
    </div>
  );
}

export default function AnatomySection() {
  const [active, setActive] = useState<string | null>(null);
  const { visibleParts, sectionRef } = useSequentialReveal();
  const activePart = PARTS.find((p) => p.id === active) ?? null;
  const [headingVisible, setHeadingVisible] = useState(false);
  const headingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setHeadingVisible(true); },
      { threshold: 0.3 }
    );
    if (headingRef.current) observer.observe(headingRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="anatomy" ref={sectionRef} style={{ background: '#080c12', minHeight: '100vh', padding: '6rem 2rem', position: 'relative', overflow: 'hidden', fontFamily: FONT_FAMILY, perspective: '2000px', scrollMarginTop: '7rem' }}>
      <style>{`
        @keyframes anatomyFadeUp {
          0%   { opacity: 0; transform: translateY(30px); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', backgroundImage: `linear-gradient(rgba(110,136,158,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(110,136,158,0.03) 1px, transparent 1px)`, backgroundSize: '56px 56px' }} />
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg, transparent, rgba(74, 127, 168, 0.4), transparent)' }} />
      {/* Ambient glow */}
      <div style={{ position: 'absolute', top: '-10%', left: '50%', width: '600px', height: '600px', marginLeft: '-300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(74, 127, 168, 0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div ref={headingRef} style={{ maxWidth: '1400px', margin: '0 auto', position: 'relative' }}>
        <AnatomyHeading isVisible={headingVisible} />
        <PartList active={active} visibleParts={visibleParts} setActive={setActive} />

        <div style={{ minHeight: '160px', transition: 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)', opacity: activePart ? 1 : 0, transform: activePart ? 'translateY(0) translateZ(30px) rotateX(0)' : 'translateY(20px) translateZ(-50px) rotateX(10deg)', pointerEvents: activePart ? 'auto' : 'none', perspective: '1000px', transformStyle: 'preserve-3d', position: 'relative', zIndex: 10 }}>
          {activePart && <DetailCard part={activePart} />}
        </div>

        <PhaseLegend />
      </div>
    </section>
  );
}
