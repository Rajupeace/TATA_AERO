import { useState, useEffect, useRef } from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';

const FONT_FAMILY = "'Space Grotesk', sans-serif";

interface TabInfo {
  id: string;
  title: string;
  subtitle: string;
  content: string;
  stats: Array<{ label: string; value: string }>;
  image: string;
}

// Power Generation - Brayton Cycle Diagram
const POWER_GENERATION_SVG = `data:image/svg+xml;utf8,<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="heatGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:%23ff6b35;stop-opacity:1" /><stop offset="100%" style="stop-color:%238b3a0f;stop-opacity:1" /></linearGradient></defs><rect width="400" height="300" fill="%23040710"/><circle cx="80" cy="150" r="35" fill="%234a7fa8" stroke="%237a96b0" stroke-width="2"/><text x="80" y="160" text-anchor="middle" fill="%23fff" font-size="12" font-weight="bold">INTAKE</text><circle cx="160" cy="80" r="35" fill="%234a9fd8" stroke="%237a96b0" stroke-width="2"/><text x="160" y="90" text-anchor="middle" fill="%23fff" font-size="12" font-weight="bold">COMPRESS</text><circle cx="280" cy="150" r="35" fill="url(%23heatGrad)" stroke="%237a96b0" stroke-width="2"/><text x="280" y="160" text-anchor="middle" fill="%23fff" font-size="12" font-weight="bold">COMBUST</text><circle cx="160" cy="220" r="35" fill="%234a7fa8" stroke="%237a96b0" stroke-width="2"/><text x="160" y="230" text-anchor="middle" fill="%23fff" font-size="12" font-weight="bold">EXPAND</text><path d="M 115 150 L 145 100" stroke="%237a96b0" stroke-width="2" fill="none" marker-end="url(%23arrowhead)"/><path d="M 195 60 L 255 130" stroke="%237a96b0" stroke-width="2" fill="none" marker-end="url(%23arrowhead)"/><path d="M 280 185 L 195 240" stroke="%237a96b0" stroke-width="2" fill="none" marker-end="url(%23arrowhead)"/><path d="M 130 210 L 110 170" stroke="%237a96b0" stroke-width="2" fill="none" marker-end="url(%23arrowhead)"/><defs><marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto"><polygon points="0 0, 10 3, 0 6" fill="%237a96b0"/></marker></defs><text x="200" y="30" text-anchor="middle" fill="%237a96b0" font-size="14" font-weight="bold">BRAYTON CYCLE</text></svg>`;

// Maintenance & Repair - Borescope Inspection
const MAINTENANCE_SVG = `data:image/svg+xml;utf8,<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="300" fill="%23040710"/><rect x="80" y="40" width="240" height="220" fill="%23051626" stroke="%237a96b0" stroke-width="2" rx="8"/><text x="200" y="65" text-anchor="middle" fill="%237a96b0" font-size="12" font-weight="bold" text-transform="uppercase">Borescope Inspection</text><line x1="120" y1="90" x2="280" y2="90" stroke="%237a96b0" stroke-width="1" opacity="0.5"/><g><circle cx="160" cy="140" r="20" fill="none" stroke="%234a7fa8" stroke-width="2"/><circle cx="160" cy="140" r="15" fill="none" stroke="%237a96b0" stroke-width="1" opacity="0.5"/><circle cx="160" cy="140" r="8" fill="%23c49630" opacity="0.6"/><path d="M 160 95 L 160 120" stroke="%237a96b0" stroke-width="2"/><path d="M 140 140 L 120 140" stroke="%237a96b0" stroke-width="2"/><path d="M 180 140 L 200 140" stroke="%237a96b0" stroke-width="2"/></g><g><path d="M 240 120 L 260 100 L 270 115 L 250 135 Z" fill="%234a7fa8" opacity="0.6"/><path d="M 240 150 L 260 130 L 270 145 L 250 165 Z" fill="%234a7fa8" opacity="0.6"/><path d="M 240 180 L 260 160 L 270 175 L 250 195 Z" fill="%234a7fa8" opacity="0.6"/></g><text x="200" y="240" text-anchor="middle" fill="%23afbeda" font-size="11">Non-Destructive Testing</text><text x="200" y="255" text-anchor="middle" fill="%23afbeda" font-size="11">Precision Blade Analysis</text></svg>`;

// In-Flight Operations - Aircraft in Flight
const INFLIGHT_SVG = `data:image/svg+xml;utf8,<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" style="stop-color:%23051626;stop-opacity:1" /><stop offset="100%" style="stop-color:%23040710;stop-opacity:1" /></linearGradient></defs><rect width="400" height="300" fill="url(%23skyGrad)"/><g stroke="%237a96b0" stroke-width="1" opacity="0.3"><line x1="0" y1="50" x2="400" y2="50"/><line x1="0" y1="100" x2="400" y2="100"/><line x1="0" y1="150" x2="400" y2="150"/></g><g><path d="M 100 150 L 180 120 L 320 120 L 350 150 L 320 160 L 180 160 Z" fill="%234a7fa8" stroke="%237a96b0" stroke-width="2"/><polygon points="140,150 120,140 120,160" fill="%23c49630"/><circle cx="160" cy="150" r="8" fill="%23051626" stroke="%237a96b0" stroke-width="1"/><circle cx="220" cy="150" r="8" fill="%23051626" stroke="%237a96b0" stroke-width="1"/><circle cx="280" cy="150" r="8" fill="%23051626" stroke="%237a96b0" stroke-width="1"/><path d="M 280 165 L 270 190 L 290 190 Z" fill="%237a96b0" opacity="0.6"/></g><g opacity="0.4" stroke="%237a96b0" stroke-width="1" stroke-dasharray="3,3"><path d="M 50 120 Q 150 80 250 120"/><path d="M 50 150 Q 150 110 250 150"/><path d="M 50 180 Q 150 140 250 180"/></g><text x="200" y="30" text-anchor="middle" fill="%237a96b0" font-size="13" font-weight="bold">40,000 FT CRUISE</text><text x="200" y="270" text-anchor="middle" fill="%23afbeda" font-size="10">FADEC System | Continuous Monitoring</text></svg>`;

// Motor & Fan Dynamics - Spinning Fan with Forces
const DYNAMICS_SVG = `data:image/svg+xml;utf8,<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="300" fill="%23040710"/><circle cx="200" cy="150" r="90" fill="%23051626" stroke="%237a96b0" stroke-width="2"/><circle cx="200" cy="150" r="70" fill="none" stroke="%234a7fa8" stroke-width="1" opacity="0.5"/><g transform="rotate(0 200 150)"><polygon points="200,80 185,135 200,125 215,135" fill="%234a7fa8" stroke="%237a96b0" stroke-width="1"/></g><g transform="rotate(90 200 150)"><polygon points="200,80 185,135 200,125 215,135" fill="%234a7fa8" stroke="%237a96b0" stroke-width="1"/></g><g transform="rotate(180 200 150)"><polygon points="200,80 185,135 200,125 215,135" fill="%234a7fa8" stroke="%237a96b0" stroke-width="1"/></g><g transform="rotate(270 200 150)"><polygon points="200,80 185,135 200,125 215,135" fill="%234a7fa8" stroke="%237a96b0" stroke-width="1"/></g><circle cx="200" cy="150" r="15" fill="%23c49630" stroke="%237a96b0" stroke-width="2"/><g opacity="0.5"><path d="M 200 150 L 250 120" stroke="%237a96b0" stroke-width="1" stroke-dasharray="2,2"/><path d="M 200 150 L 250 180" stroke="%237a96b0" stroke-width="1" stroke-dasharray="2,2"/><path d="M 200 150 L 150 120" stroke="%237a96b0" stroke-width="1" stroke-dasharray="2,2"/><path d="M 200 150 L 150 180" stroke="%237a96b0" stroke-width="1" stroke-dasharray="2,2"/></g><text x="200" y="45" text-anchor="middle" fill="%237a96b0" font-size="12" font-weight="bold">ROTATIONAL SYNC 99.8%</text><text x="200" y="270" text-anchor="middle" fill="%23afbeda" font-size="11">Multi-Axis Force Balance</text></svg>`;

// Research & Upgrades - Advanced Components
const RESEARCH_SVG = `data:image/svg+xml;utf8,<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="300" fill="%23040710"/><defs><linearGradient id="upgradeGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:%234a7fa8;stop-opacity:0.8" /><stop offset="100%" style="stop-color:%23c49630;stop-opacity:0.8" /></linearGradient></defs><g opacity="0.3"><circle cx="100" cy="80" r="25"/><circle cx="300" cy="80" r="25"/><circle cx="100" cy="220" r="25"/><circle cx="300" cy="220" r="25"/></g><g><polygon points="200,60 240,120 200,140 160,120" fill="url(%23upgradeGrad)" stroke="%237a96b0" stroke-width="2"/><text x="200" y="115" text-anchor="middle" fill="%23fff" font-size="9" font-weight="bold">3D</text><text x="200" y="125" text-anchor="middle" fill="%23fff" font-size="9" font-weight="bold">PRINT</text></g><g><polygon points="100,160 140,200 100,230 60,200" fill="url(%23upgradeGrad)" stroke="%237a96b0" stroke-width="2"/><text x="100" y="205" text-anchor="middle" fill="%23fff" font-size="8" font-weight="bold">ALLOY</text></g><g><polygon points="300,160 340,200 300,230 260,200" fill="url(%23upgradeGrad)" stroke="%237a96b0" stroke-width="2"/><text x="300" y="205" text-anchor="middle" fill="%23fff" font-size="8" font-weight="bold">AI</text></g><g><polygon points="200,180 240,240 200,260 160,240" fill="url(%23upgradeGrad)" stroke="%237a96b0" stroke-width="2"/><text x="200" y="235" text-anchor="middle" fill="%23fff" font-size="8" font-weight="bold">MODEL</text></g><path d="M 200 140 L 100 180" stroke="%237a96b0" stroke-width="1" opacity="0.5"/><path d="M 200 140 L 300 180" stroke="%237a96b0" stroke-width="1" opacity="0.5"/><path d="M 100 220 L 200 180" stroke="%237a96b0" stroke-width="1" opacity="0.5"/><path d="M 300 220 L 200 180" stroke="%237a96b0" stroke-width="1" opacity="0.5"/><text x="200" y="290" text-anchor="middle" fill="%23afbeda" font-size="10" font-weight="bold">Next-Generation Technology</text></svg>`;

const INTERFACE_SVG = `data:image/svg+xml;utf8,<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="300" fill="%23040710"/><defs><linearGradient id="planeGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:%234a7fa8;stop-opacity:0.95"/><stop offset="100%" style="stop-color:%23c49630;stop-opacity:0.95"/></linearGradient><linearGradient id="motorGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:%23ffffff;stop-opacity:0.9"/><stop offset="100%" style="stop-color:%237a96b0;stop-opacity:0.85"/></linearGradient></defs><g opacity="0.18"><circle cx="60" cy="60" r="42" fill="none" stroke="%237a96b0" stroke-width="1"/><circle cx="340" cy="240" r="38" fill="none" stroke="%234a7fa8" stroke-width="1"/></g><path d="M 40 220 Q 120 180 170 175 L 240 150 Q 270 140 310 145 L 360 155 L 380 170 L 360 180 L 265 170 Q 245 172 228 185 L 180 210 Q 110 215 40 220" fill="url(%23planeGrad)" stroke="%237a96b0" stroke-width="2" opacity="0.95"/><path d="M 150 120 C 170 110 210 104 235 116 L 240 120 C 260 126 284 140 286 160 L 280 180 C 272 200 248 210 220 210 L 180 205 C 160 200 145 186 150 165 L 150 120" fill="url(%23motorGrad)" stroke="%237a96b0" stroke-width="2"/><circle cx="220" cy="160" r="24" fill="rgba(74,127,168,0.16)" stroke="rgba(122,150,176,0.45)" stroke-width="3"/><circle cx="220" cy="160" r="12" fill="rgba(196,148,48,0.14)" stroke="rgba(196,148,48,0.35)" stroke-width="2"/><g opacity="0.5" stroke="%237a96b0" stroke-width="1" stroke-dasharray="4,4"><path d="M 160 140 L 112 92"/><path d="M 260 138 L 301 104"/><path d="M 222 184 L 280 240"/></g><text x="180" y="40" fill="%234a7fa8" font-size="12" font-weight="700">AIR MOTOR INTERFACE</text><text x="180" y="58" fill="%23afbeda" font-size="10">3D Assembly · Materials · Flight Data</text></svg>`;

const TABS: TabInfo[] = [
  {
    id: 'power',
    title: 'Power Generation',
    subtitle: 'The Brayton Cycle in Flight',
    content: 'Turbofan engines generate thrust by continuously compressing incoming air, mixing it with atomised aviation fuel, and igniting it. The resulting high-pressure gas spins the turbine stages, which in turn drive the massive front fan. This front fan provides up to 85% of the total thrust by bypassing the engine core, making modern flights both incredibly powerful and fuel-efficient.',
    stats: [
      { label: 'Bypass Ratio', value: '9:1' },
      { label: 'Core Temp', value: '1,700°C' },
      { label: 'Thermal Eff', value: '55%' },
    ],
    image: POWER_GENERATION_SVG
  },
  {
    id: 'repair',
    title: 'Maintenance & Repair',
    subtitle: 'Precision Overhaul Procedures',
    content: 'Routine maintenance relies on non-destructive testing and borescope inspections to examine internal turbine blades without tearing down the engine. When repairs are necessary, engines are serviced in modular sections. Damaged fan blades can be swapped out individually and re-balanced, while core hot-section overhauls are performed in clean-room environments to upgrade ceramic matrix composites and restore peak efficiency.',
    stats: [
      { label: 'Inspection Cycle', value: '400 Hrs' },
      { label: 'Major Overhaul', value: '15,000 Hrs' },
      { label: 'Blade Tolerance', value: '0.05mm' },
    ],
    image: MAINTENANCE_SVG
  },
  {
    id: 'flight',
    title: 'In-Flight Operations',
    subtitle: 'Managing Airflow at Mach 0.85',
    content: 'During cruise, the aircraft manages thin atmospheric air at extreme sub-zero temperatures. The engine\'s inlet cowl and fan spinner are designed to prevent ice buildup and smoothly guide supersonic air into the subsonic compressor stages. Advanced FADEC (Full Authority Digital Engine Control) systems constantly monitor sensor telemetry to adjust fuel flow and variable stator vanes, ensuring the fan and motor operate at maximum efficiency at 40,000 feet.',
    stats: [
      { label: 'Cruise Altitude', value: '40,000 Ft' },
      { label: 'Air Intake', value: '1.2 Tons/sec' },
      { label: 'Telemetry', value: '10ms ping' },
    ],
    image: INFLIGHT_SVG
  },
  {
    id: 'dynamics',
    title: 'Motor & Fan Dynamics',
    subtitle: 'Internal Flight Mechanics',
    content: 'The aerodynamic interaction between the primary motor shaft and the titanium fan blades is crucial for stable flight. By controlling the pitch of the stator vanes and monitoring the internal motor telemetry, the engine dynamically balances rotational forces. This prevents compressor stalls during high-angle climbs and ensures the fan delivers consistent air pressure to the bypass duct under all flight conditions.',
    stats: [
      { label: 'Rotational Sync', value: '99.8%' },
      { label: 'Max Thrust', value: '35,000 lbf' },
      { label: 'Vibration', value: '< 0.2 IPS' },
    ],
    image: DYNAMICS_SVG
  },
  {
    id: 'research',
    title: 'Research & Upgrades',
    subtitle: 'Next-Gen Motor Enhancements',
    content: 'Continuous research is focused on upgrading fan air motors to reduce emissions and increase fuel efficiency. Our latest upgrade programs utilize 3D-printed titanium components, AI-driven telemetry analytics for predictive repair, and advanced aerodynamic modeling to optimize airflow. These fixes and updates push the boundary of aerospace engineering, allowing older engines to achieve next-generation performance metrics.',
    stats: [
      { label: 'Emissions Drop', value: '-15%' },
      { label: 'New Alloys', value: 'Titanium-Aluminide' },
      { label: 'Upgrade Time', value: '48 Hrs' },
    ],
    image: RESEARCH_SVG
    },
    {
      id: 'upgrade',
      title: 'Interface Upgrade',
      subtitle: 'Plane + Motor 3D Systems',
      content: 'This upgrade interface merges aircraft-level telemetry with internal air motor assembly visualization. The panel highlights the plane’s engine-core materials, 3D motor architecture, and real-time performance metrics inside the engineering parts package.',
      stats: [
        { label: '3D Parts', value: '12' },
        { label: 'Motor Sync', value: '99.8%' },
        { label: 'Material', value: 'Ti-6Al-4V' },
      ],
      image: INTERFACE_SVG
    }
  ];

export default function SystemsDeepDive() {
  const [activeTab, setActiveTab] = useState<string>(TABS[0].id);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const activeData = TABS.find((t) => t.id === activeTab)!;
  const [headingVisible, setHeadingVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setHeadingVisible(true); },
      { threshold: 0.15 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const handleTabChange = (id: string) => {
    if (id === activeTab) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setActiveTab(id);
      setIsTransitioning(false);
    }, 250);
  };

  return (
    <section ref={sectionRef} id="systems" style={{ background: '#04070a', minHeight: '100vh', padding: '8rem 2rem', position: 'relative', overflow: 'hidden', fontFamily: FONT_FAMILY, scrollMarginTop: '7rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <style>{`
        @keyframes sdsFadeUp {
          0%   { opacity: 0; transform: translateY(30px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes sdsContentIn {
          0%   { opacity: 0; transform: translateX(-15px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        @keyframes sdsBarPulse {
          0%, 100% { height: 12px; }
          50%      { height: 22px; }
        }
      `}</style>
      
      {/* Background Decor */}
      <div style={{ position: 'absolute', top: '-20%', right: '-10%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(74,127,168,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-20%', left: '-10%', width: '800px', height: '800px', background: 'radial-gradient(circle, rgba(196,148,48,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg, transparent, rgba(74, 127, 168, 0.35), transparent)' }} />

      {/* Heading */}
      <div style={{ textAlign: 'center', marginBottom: '4rem', zIndex: 10 }}>
        <p style={{
          fontSize: '0.68rem', letterSpacing: '0.3em', textTransform: 'uppercase',
          color: '#7a96b0', fontWeight: 700, marginBottom: '1rem',
          animation: headingVisible ? 'sdsFadeUp 0.7s ease-out 0.1s both' : 'none',
          opacity: headingVisible ? undefined : 0,
        }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#4a7fa8', boxShadow: '0 0 6px #4a7fa8' }} />
            Operations & Maintenance
          </span>
        </p>
        <h2 style={{ fontSize: 'clamp(2.2rem, 4vw, 4rem)', fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 0.9, color: '#c4d4e0' }}>
          <span style={{ display: 'inline-block', animation: headingVisible ? 'sdsFadeUp 0.7s ease-out 0.2s both' : 'none', opacity: headingVisible ? undefined : 0 }}>SYSTEMS </span>
          <span style={{ WebkitTextStroke: '1px #7a96b0', color: 'transparent', display: 'inline-block', animation: headingVisible ? 'sdsFadeUp 0.7s ease-out 0.4s both' : 'none', opacity: headingVisible ? undefined : 0 }}>DEEP DIVE</span>
        </h2>
      </div>

      {/* Tab Bar */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '4rem', zIndex: 10, flexWrap: 'wrap', justifyContent: 'center', position: 'relative', background: 'rgba(6,10,16,0.5)', backdropFilter: 'blur(8px)', padding: '0.4rem', borderRadius: '8px', border: '1px solid rgba(108,136,158,0.1)' }}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              style={{
                background: isActive ? 'rgba(74, 127, 168, 0.15)' : 'transparent',
                border: isActive ? '1px solid rgba(74, 127, 168, 0.25)' : '1px solid transparent',
                borderRadius: '6px',
                padding: '0.7rem 1.4rem',
                color: isActive ? '#c4d4e0' : 'rgba(122,150,176,0.45)',
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                cursor: 'pointer',
                transition: 'all 0.35s cubic-bezier(0.23, 1, 0.32, 1)',
                fontFamily: FONT_FAMILY,
                position: 'relative',
                boxShadow: isActive ? '0 4px 15px rgba(74, 127, 168, 0.15)' : 'none',
              }}
              onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.color = 'rgba(196,212,224,0.7)';
              }}
              onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.color = 'rgba(122,150,176,0.45)';
              }}
            >
              {isActive && (
                <span style={{
                  position: 'absolute', top: '-4px', left: '50%', transform: 'translateX(-50%)',
                  width: '3px', height: '3px', borderRadius: '50%', background: '#4a7fa8',
                  boxShadow: '0 0 6px #4a7fa8',
                }} />
              )}
              {tab.title}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', maxWidth: '1200px', width: '100%', gap: '4rem',
        zIndex: 10, alignItems: 'center',
        opacity: isTransitioning ? 0 : 1,
        transform: isTransitioning ? 'translateY(10px)' : 'translateY(0)',
        transition: 'opacity 0.25s ease, transform 0.25s ease',
      }}>
        
        {/* Text Content */}
        <div style={{ flex: '1 1 400px', animation: 'sdsContentIn 0.5s ease-out both' }}>
          <h3 style={{ fontSize: '1.8rem', color: '#fff', marginBottom: '0.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>{activeData.title}</h3>
          <p style={{ fontSize: '0.72rem', color: '#4a7fa8', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#4a7fa8', boxShadow: '0 0 6px #4a7fa8' }} />
            {activeData.subtitle}
          </p>
          <p style={{ color: 'rgba(175,198,218,0.7)', fontSize: '1rem', lineHeight: 1.8, marginBottom: '2.5rem', fontWeight: 300 }}>
            {activeData.content}
          </p>
          
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            {activeData.stats.map((stat) => (
              <div
                key={stat.label}
                style={{ padding: '0.75rem 1rem', borderRadius: '10px', border: '1px solid transparent', transition: 'all 0.3s ease', cursor: 'default' }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(74, 127, 168, 0.08)'; e.currentTarget.style.borderColor = 'rgba(74, 127, 168, 0.2)'; e.currentTarget.style.transform = 'translateY(-3px)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#c4d4e0', letterSpacing: '-0.03em', marginBottom: '0.2rem', transition: 'text-shadow 0.3s' }}>{stat.value}</div>
                <div style={{ fontSize: '0.55rem', textTransform: 'uppercase', letterSpacing: '0.2em', color: 'rgba(122,150,176,0.55)', fontWeight: 700 }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 3D Image Card */}
        <div style={{ flex: '1 1 500px', perspective: '1200px' }}>
          <Interactive3DImage src={activeData.image} alt={activeData.title} />
        </div>

      </div>
    </section>
  );
}

function Interactive3DImage({ src, alt }: { src: string; alt: string }) {
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [glare, setGlare] = useState({ x: 50, y: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Calculate rotation (-12deg to +12deg) based on mouse position
    const rX = ((y / rect.height) - 0.5) * -24;
    const rY = ((x / rect.width) - 0.5) * 24;
    setRotation({ x: rX, y: rY });

    // Calculate glare position
    const gX = (x / rect.width) * 100;
    const gY = (y / rect.height) * 100;
    setGlare({ x: gX, y: gY });
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => { setIsHovered(false); setRotation({ x: 0, y: 0 }); }}
      onMouseMove={handleMouseMove}
      style={{
        width: '100%',
        aspectRatio: '16 / 10',
        borderRadius: '24px',
        position: 'relative',
        transformStyle: 'preserve-3d',
        transition: isHovered ? 'none' : 'transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)',
        transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) scale(${isHovered ? 1.05 : 1})`,
        boxShadow: isHovered 
          ? '0 30px 60px rgba(0,0,0,0.6), 0 0 40px rgba(122,150,176,0.2)' 
          : '0 20px 40px rgba(0,0,0,0.4)',
        border: '1px solid rgba(122,150,176,0.2)',
        overflow: 'hidden',
        cursor: 'crosshair',
      }}
    >
      <style>{`
        @keyframes scan {
          0% { top: -10%; }
          100% { top: 110%; }
        }
      `}</style>

      {/* Parallax inner container */}
      <div style={{ transform: 'translateZ(10px) scale(1.05)', width: '100%', height: '100%', position: 'absolute', inset: 0 }}>
        <ImageWithFallback 
          src={src} 
          alt={alt} 
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'opacity 0.5s ease',
          }}
        />
      </div>
      
      {/* HUD overlay on image */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'linear-gradient(to top, rgba(4,7,10,0.85) 0%, transparent 45%)', transform: 'translateZ(25px)' }} />

      {/* Laser Scanning Line */}
      <div style={{
        position: 'absolute',
        left: 0,
        right: 0,
        height: '3px',
        background: 'linear-gradient(90deg, transparent, rgba(122, 150, 176, 0.5), transparent)',
        boxShadow: '0 0 10px rgba(122, 150, 176, 0.8)',
        animation: 'scan 4s linear infinite',
        pointerEvents: 'none',
        zIndex: 4,
        transform: 'translateZ(20px)',
      }} />

      {/* Light Glare Effect */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255, 255, 255, 0.12) 0%, transparent 55%)`,
        mixBlendMode: 'overlay',
        pointerEvents: 'none',
        zIndex: 5,
        transform: 'translateZ(30px)',
      }} />

      {/* Corner Brackets */}
      <div style={{
        position: 'absolute', inset: '12px', pointerEvents: 'none',
        border: '1px solid rgba(122, 150, 176, 0.12)',
        borderRadius: '16px',
        transition: 'all 0.4s ease',
        borderColor: isHovered ? 'rgba(122, 150, 176, 0.35)' : 'rgba(122, 150, 176, 0.12)',
        transform: 'translateZ(15px)',
      }}>
        {/* Top Left Bracket */}
        <div style={{ position: 'absolute', top: 0, left: 0, width: '14px', height: '14px', borderTop: '2px solid #7a96b0', borderLeft: '2px solid #7a96b0', opacity: isHovered ? 1 : 0.4, transition: 'all 0.3s' }} />
        {/* Top Right Bracket */}
        <div style={{ position: 'absolute', top: 0, right: 0, width: '14px', height: '14px', borderTop: '2px solid #7a96b0', borderRight: '2px solid #7a96b0', opacity: isHovered ? 1 : 0.4, transition: 'all 0.3s' }} />
        {/* Bottom Left Bracket */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, width: '14px', height: '14px', borderBottom: '2px solid #7a96b0', borderLeft: '2px solid #7a96b0', opacity: isHovered ? 1 : 0.4, transition: 'all 0.3s' }} />
        {/* Bottom Right Bracket */}
        <div style={{ position: 'absolute', bottom: 0, right: 0, width: '14px', height: '14px', borderBottom: '2px solid #7a96b0', borderRight: '2px solid #7a96b0', opacity: isHovered ? 1 : 0.4, transition: 'all 0.3s' }} />
      </div>

      <div style={{ position: 'absolute', bottom: '1.5rem', left: '1.5rem', transform: 'translateZ(40px)' }}>
        <div style={{ fontSize: '0.58rem', color: '#4a7fa8', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#4a7fa8', boxShadow: '0 0 6px #4a7fa8' }} />
          Telemetry Stream
        </div>
        <div style={{ display: 'flex', gap: '2px', marginTop: '0.5rem', alignItems: 'flex-end' }}>
          {[0, 0.15, 0.3, 0.45, 0.6].map((d, i) => (
            <div key={i} style={{ width: '3px', background: '#4a7fa8', borderRadius: '1px', opacity: 0.7, animation: `sdsBarPulse 1.3s ease-in-out ${d}s infinite` }} />
          ))}
        </div>
      </div>
    </div>
  );
}
