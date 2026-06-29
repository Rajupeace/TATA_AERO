import { useState, useEffect, useCallback } from 'react';

interface NavBarProps {
  onNavigate: (target: string) => void;
}

const NAV_ITEMS = [
  { label: 'Initiative', target: 'initiative' },
  { label: 'Technology', target: 'technology' },
  { label: 'Anatomy', target: 'anatomy' },
  { label: 'Systems', target: 'systems' },
  { label: 'Contact', target: 'contact' },
];

export default function NavBar({ onNavigate }: NavBarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('initiative');

  const detectActiveSection = useCallback(() => {
    setScrolled(window.scrollY > 60);

    // Detect which section is currently in view
    const scrollY = window.scrollY + window.innerHeight * 0.35;
    for (let i = NAV_ITEMS.length - 1; i >= 0; i--) {
      const el = document.getElementById(NAV_ITEMS[i].target);
      if (el && scrollY >= el.offsetTop) {
        setActiveSection(NAV_ITEMS[i].target);
        return;
      }
    }
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', detectActiveSection, { passive: true });
    detectActiveSection();
    return () => window.removeEventListener('scroll', detectActiveSection);
  }, [detectActiveSection]);

  return (
    <>
      <style>{`
        @keyframes navSlideDown {
          0%   { opacity: 0; transform: translateY(-20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes navDotPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(74, 127, 168, 0.5); }
          50%      { box-shadow: 0 0 0 4px rgba(74, 127, 168, 0); }
        }
      `}</style>
      <nav
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
          padding: scrolled ? '0.85rem 2.5rem' : '1.2rem 2.5rem',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          transition: 'all 0.4s ease',
          background: scrolled ? 'rgba(6,10,16,0.95)' : 'rgba(6,10,16,0.90)',
          backdropFilter: 'blur(22px)',
          WebkitBackdropFilter: 'blur(22px)',
          borderBottom: scrolled ? '1px solid rgba(74, 127, 168, 0.15)' : '1px solid rgba(108,136,158,0.08)',
          fontFamily: "'Space Grotesk', sans-serif",
          animation: 'navSlideDown 0.6s ease-out',
          boxShadow: scrolled ? '0 4px 30px rgba(0,0,0,0.4)' : 'none',
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {/* Turbine-blade logomark */}
          <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
            <circle cx="15" cy="15" r="14" stroke="#7a96b0" strokeWidth="1.2" opacity="0.6" />
            {[0,60,120,180,240,300].map((deg, i) => {
              const a = (deg * Math.PI) / 180;
              const x1 = 15 + Math.cos(a) * 5;
              const y1 = 15 + Math.sin(a) * 5;
              const x2 = 15 + Math.cos(a - 0.35) * 13;
              const y2 = 15 + Math.sin(a - 0.35) * 13;
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#7a96b0" strokeWidth="2" strokeLinecap="round" />;
            })}
            <circle cx="15" cy="15" r="3.5" fill="#4a7fa8" />
          </svg>
          <span style={{ fontSize: '1.08rem', fontWeight: 700, letterSpacing: '-0.02em', color: '#c4d4e0' }}>
            TATA{' '}
            <span style={{ color: '#7a96b0' }}>INNOVATE</span>
          </span>
        </div>

        {/* Nav links */}
        <div style={{ display: 'flex', gap: '2.2rem', alignItems: 'center' }}>
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.target;
            return (
              <a
                key={item.label}
                href={`#${item.target}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.target);
                }}
                style={{
                  position: 'relative',
                  fontSize: '0.72rem',
                  fontWeight: isActive ? 700 : 500,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: isActive ? '#c4d4e0' : 'rgba(175,198,218,0.48)',
                  textDecoration: 'none',
                  transition: 'all 0.3s ease',
                  paddingBottom: '4px',
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.color = '#c4d4e0';
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.color = 'rgba(175,198,218,0.48)';
                }}
              >
                {item.label}
                {/* Active indicator line */}
                <span
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: isActive ? '0%' : '50%',
                    width: isActive ? '100%' : '0%',
                    height: '1.5px',
                    background: `linear-gradient(90deg, transparent, #4a7fa8, transparent)`,
                    boxShadow: isActive ? '0 0 8px rgba(74, 127, 168, 0.6)' : 'none',
                    transition: 'all 0.4s cubic-bezier(0.23, 1, 0.32, 1)',
                  }}
                />
                {/* Active dot */}
                {isActive && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-6px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: '3px',
                      height: '3px',
                      borderRadius: '50%',
                      background: '#4a7fa8',
                      animation: 'navDotPulse 2s ease-in-out infinite',
                    }}
                  />
                )}
              </a>
            );
          })}
        </div>

        {/* CTA */}
        <button
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: '0.68rem',
            fontWeight: 700,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: '#c4d4e0',
            background: 'transparent',
            border: '1px solid rgba(122,150,176,0.45)',
            padding: '0.55rem 1.4rem',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            position: 'relative',
            overflow: 'hidden',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'linear-gradient(135deg, #4a7fa8, #7a96b0)';
            e.currentTarget.style.color = '#060a10';
            e.currentTarget.style.borderColor = '#7a96b0';
            e.currentTarget.style.transform = 'translateY(-1px)';
            e.currentTarget.style.boxShadow = '0 4px 15px rgba(74, 127, 168, 0.35)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = '#c4d4e0';
            e.currentTarget.style.borderColor = 'rgba(122,150,176,0.45)';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          Get Access
        </button>
      </nav>
    </>
  );
}
