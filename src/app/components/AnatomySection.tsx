import { useState } from 'react';

interface EnginePart {
  id: string;
  label: string;
  sublabel: string;
  phase: string;
  color: string;
  glowColor: string;
  stats: Array<{ value: string; unit: string }>;
  desc: string;
  // SVG rough size relative to fan (fan = 1.0)
  scale: number;
  // Visual type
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
          <stop offset="0%"   stopColor={part.color} stopOpacity={active ? 0.22 : 0.10} />
          <stop offset="100%" stopColor={part.color} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Disc background */}
      <circle cx={cx} cy={cy} r={r * 0.97} fill={`url(#rg-${part.id})`} />

      {/* Blade paths */}
      {Array.from({ length: n }, (_, i) => {
        const angle  = (i / n) * Math.PI * 2;
        const hw0    = innerR * 0.42;
        const hw1    = bladeR * 0.018;
        const sweep  = -bladeR * sweepFn;
        const cos    = Math.cos(angle);
        const sin    = Math.sin(angle);

        // Transform blade coords to canvas coords
        const rotate = (x: number, y: number): [number, number] => [
          cx + cos * x - sin * y,
          cy + sin * x + cos * y,
        ];

        const [ax, ay] = rotate(innerR,  hw0);
        const [bx, by] = rotate(bladeR,  sweep + hw1);
        const [dx, dy] = rotate(bladeR,  sweep - hw1);
        const [ex, ey] = rotate(innerR, -hw0);

        const cp1x = cx + cos * (innerR + (bladeR - innerR) * 0.28) - sin * hw0 * 0.55;
        const cp1y = cy + sin * (innerR + (bladeR - innerR) * 0.28) + cos * hw0 * 0.55;
        const cp2x = cx + cos * bladeR * 0.72 - sin * (sweep * 0.40 + hw1 * 2.8);
        const cp2y = cy + sin * bladeR * 0.72 + cos * (sweep * 0.40 + hw1 * 2.8);

        const lit   = Math.max(0, Math.cos(angle - 0.8));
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

      {/* Nacelle ring */}
      <circle cx={cx} cy={cy} r={r * 0.96}
        fill="none"
        stroke={strokeCol}
        strokeWidth={r * (part.type === 'fan' ? 0.06 : 0.035)}
        strokeOpacity={0.85} />

      {/* Bullet nose / hub */}
      <circle cx={cx} cy={cy} r={innerR * 1.18}
        fill={`rgba(${hexToRgb(part.color)}, ${active ? 0.22 : 0.10})`}
        stroke={strokeCol} strokeWidth={1.5} strokeOpacity={0.6} />

      {active && (
        <circle cx={cx} cy={cy} r={r * 0.96}
          fill="none"
          stroke={part.glowColor}
          strokeWidth={r * 0.12}
          strokeOpacity={0.25} />
      )}
    </svg>
  );
}

function hexToRgb(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}

export default function AnatomySection() {
  const [active, setActive] = useState<string | null>(null);
  const activePart = PARTS.find((p) => p.id === active) ?? null;

  return (
    <section
      style={{
        background: '#080c12',
        minHeight: '100vh',
        padding: '6rem 2rem',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: "'Space Grotesk', sans-serif",
      }}
    >
      {/* Engineering grid */}
      <div
        style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: `
            linear-gradient(rgba(110,136,158,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(110,136,158,0.03) 1px, transparent 1px)
          `,
          backgroundSize: '56px 56px',
        }}
      />

      {/* Top rule */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(108,136,158,0.3), transparent)' }} />

      <div style={{ maxWidth: '1400px', margin: '0 auto', position: 'relative' }}>

        {/* Heading */}
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <p style={{ fontSize: '0.68rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#7a96b0', fontWeight: 700, marginBottom: '1rem' }}>
            Engine Architecture
          </p>
          <h2 style={{ fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 0.9, color: '#c4d4e0' }}>
            TURBOFAN
            <br />
            <span style={{ WebkitTextStroke: '1.5px #7a96b0', color: 'transparent' }}>ANATOMY</span>
          </h2>
          <p style={{ color: 'rgba(175,198,218,0.45)', fontSize: '0.92rem', marginTop: '1.25rem', fontWeight: 300, letterSpacing: '0.04em' }}>
            Hover each component to explore its role in the propulsion cycle
          </p>
        </div>

        {/* Exploded diagram */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0',
            flexWrap: 'nowrap',
            overflowX: 'auto',
            paddingBottom: '1rem',
          }}
        >
          {PARTS.map((part, idx) => {
            const isActive = active === part.id;
            const baseSize = 110;
            const sz = Math.round(baseSize * part.scale);

            return (
              <div key={part.id} style={{ display: 'flex', alignItems: 'center' }}>

                {/* Connector shaft line between parts */}
                {idx > 0 && (
                  <div style={{ width: 24, height: 2, background: 'rgba(108,136,158,0.18)', flexShrink: 0 }} />
                )}

                {/* Part column */}
                <div
                  onMouseEnter={() => setActive(part.id)}
                  onMouseLeave={() => setActive(null)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.75rem',
                    cursor: 'pointer',
                    padding: '1.25rem 0.75rem',
                    transition: 'transform 0.3s ease',
                    transform: isActive ? 'translateY(-10px)' : 'translateY(0)',
                    flexShrink: 0,
                  }}
                >
                  {/* SVG part visual */}
                  <div
                    style={{
                      transition: 'filter 0.3s ease',
                      filter: isActive ? `drop-shadow(0 0 16px ${part.glowColor}88)` : 'none',
                    }}
                  >
                    <PartSVG part={part} size={sz + 24} active={isActive} />
                  </div>

                  {/* Part label */}
                  <div style={{ textAlign: 'center' }}>
                    <div style={{
                      fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.08em',
                      color: isActive ? part.color : 'rgba(175,198,218,0.55)',
                      transition: 'color 0.25s',
                      textTransform: 'uppercase',
                    }}>
                      {part.label}
                    </div>
                    <div style={{
                      fontSize: '0.58rem', letterSpacing: '0.08em',
                      color: isActive ? 'rgba(175,198,218,0.65)' : 'rgba(108,136,158,0.45)',
                      transition: 'color 0.25s', textTransform: 'uppercase',
                      marginTop: '0.15rem',
                    }}>
                      {part.sublabel}
                    </div>

                    {/* Active indicator dot */}
                    <div style={{
                      width: 4, height: 4, borderRadius: '50%',
                      background: part.color,
                      margin: '0.4rem auto 0',
                      opacity: isActive ? 1 : 0,
                      transition: 'opacity 0.25s',
                      boxShadow: `0 0 8px ${part.glowColor}`,
                    }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Detail card — appears when hovering a part */}
        <div
          style={{
            minHeight: '160px',
            transition: 'opacity 0.3s ease, transform 0.3s ease',
            opacity: activePart ? 1 : 0,
            transform: activePart ? 'translateY(0)' : 'translateY(12px)',
            pointerEvents: activePart ? 'auto' : 'none',
          }}
        >
          {activePart && (
            <div
              style={{
                maxWidth: '760px',
                margin: '2rem auto 0',
                background: `rgba(8, 14, 22, 0.88)`,
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: `1px solid ${activePart.color}28`,
                borderTop: `1px solid ${activePart.color}60`,
                padding: '2rem 2.5rem',
                position: 'relative',
              }}
            >
              {/* Top accent */}
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: `linear-gradient(90deg, transparent, ${activePart.color}, transparent)` }} />

              <div style={{ display: 'flex', gap: '2.5rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
                {/* Part info */}
                <div style={{ flex: 1, minWidth: '220px' }}>
                  <p style={{ fontSize: '0.62rem', letterSpacing: '0.28em', textTransform: 'uppercase', color: activePart.color, fontWeight: 700, marginBottom: '0.6rem' }}>
                    {activePart.phase} — {activePart.sublabel}
                  </p>
                  <h3 style={{ fontSize: '1.6rem', fontWeight: 700, letterSpacing: '-0.02em', color: '#c4d4e0', marginBottom: '0.75rem' }}>
                    {activePart.label}
                  </h3>
                  <p style={{ color: 'rgba(175,198,218,0.62)', fontSize: '0.88rem', lineHeight: 1.72, fontWeight: 300 }}>
                    {activePart.desc}
                  </p>
                </div>

                {/* Stats */}
                <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', flexShrink: 0 }}>
                  {activePart.stats.map(({ value, unit }) => (
                    <div key={unit} style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '1.75rem', fontWeight: 700, color: activePart.color, lineHeight: 1, letterSpacing: '-0.03em' }}>
                        {value}
                      </div>
                      <div style={{ fontSize: '0.62rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(108,136,158,0.65)', marginTop: '0.3rem' }}>
                        {unit}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom legend: phases */}
        <div
          style={{
            display: 'flex', justifyContent: 'center', gap: '2.5rem',
            marginTop: '3.5rem', flexWrap: 'wrap',
          }}
        >
          {[
            { phase: 'The Intake',  color: '#4a7fa8' },
            { phase: 'The Squeeze', color: '#8aa0b5' },
            { phase: 'The Inferno', color: '#c49840' },
            { phase: 'The Blast',   color: '#6e8898' },
          ].map(({ phase, color }) => (
            <div key={phase} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: 6, height: 6, background: color, transform: 'rotate(45deg)', opacity: 0.8 }} />
              <span style={{ fontSize: '0.62rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(108,136,158,0.5)' }}>{phase}</span>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
