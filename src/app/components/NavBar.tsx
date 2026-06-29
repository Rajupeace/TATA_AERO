import { useState, useEffect } from 'react';

export default function NavBar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
        padding: '1.2rem 2.5rem',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        transition: 'background 0.4s ease, border-bottom 0.4s ease',
        background: scrolled ? 'rgba(6,10,16,0.90)' : 'transparent',
        backdropFilter: scrolled ? 'blur(22px)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(22px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(108,136,158,0.12)' : '1px solid transparent',
        fontFamily: "'Space Grotesk', sans-serif",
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
      <div style={{ display: 'flex', gap: '2.2rem' }}>
        {['Initiative', 'Technology', 'Anatomy', 'Contact'].map((item) => (
          <a
            key={item}
            href={item === 'Anatomy' ? '#anatomy' : '#'}
            style={{ fontSize: '0.72rem', fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(175,198,218,0.48)', textDecoration: 'none', transition: 'color 0.2s' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#c4d4e0')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(175,198,218,0.48)')}
          >
            {item}
          </a>
        ))}
      </div>

      {/* CTA */}
      <button
        style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#c4d4e0', background: 'transparent', border: '1px solid rgba(122,150,176,0.45)', padding: '0.55rem 1.4rem', cursor: 'pointer', transition: 'all 0.3s ease' }}
        onMouseEnter={(e) => { e.currentTarget.style.background = '#7a96b0'; e.currentTarget.style.color = '#060a10'; e.currentTarget.style.borderColor = '#7a96b0'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#c4d4e0'; e.currentTarget.style.borderColor = 'rgba(122,150,176,0.45)'; e.currentTarget.style.transform = 'translateY(0)'; }}
      >
        Get Access
      </button>
    </nav>
  );
}
