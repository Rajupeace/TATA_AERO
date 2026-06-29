export default function CTASection() {
  return (
    <section
      style={{
        background: '#060a10',
        minHeight: '100vh',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '6rem 2rem',
        position: 'relative', overflow: 'hidden',
        fontFamily: "'Space Grotesk', sans-serif",
      }}
    >
      {/* Engineering grid */}
      <div
        style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: `
            linear-gradient(rgba(108,136,158,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(108,136,158,0.025) 1px, transparent 1px)
          `,
          backgroundSize: '62px 62px',
        }}
      />

      {/* Top rule */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg, transparent, rgba(122,150,176,0.4), transparent)' }} />

      {/* Radial steel glow */}
      <div style={{ position: 'absolute', width: '800px', height: '800px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(74,127,168,0.055) 0%, transparent 68%)', pointerEvents: 'none' }} />

      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', maxWidth: '840px' }}>

        <p style={{ fontSize: '0.68rem', letterSpacing: '0.32em', textTransform: 'uppercase', color: '#7a96b0', fontWeight: 700, marginBottom: '1.5rem' }}>
          Join the Initiative
        </p>

        <h2 style={{ fontSize: 'clamp(3rem, 8vw, 7.8rem)', fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 0.88, color: '#c4d4e0', marginBottom: '2rem' }}>
          READY TO
          <br />
          <span style={{ WebkitTextStroke: '2px #c4d4e0', color: 'transparent' }}>IGNITE</span>
        </h2>

        <p style={{ color: 'rgba(175,198,218,0.45)', fontSize: '1.02rem', lineHeight: 1.76, fontWeight: 300, maxWidth: '520px', margin: '0 auto 3.5rem' }}>
          Partner with Tata Innovate to co-develop next-generation propulsion systems
          that redefine what is possible in aerospace engineering.
        </p>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            style={{ background: '#7a96b0', border: 'none', color: '#060a10', padding: '1rem 3rem', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: "'Space Grotesk', sans-serif", transition: 'all 0.3s ease' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#c4d4e0'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(122,150,176,0.35)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = '#7a96b0'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
          >
            Request Partnership
          </button>
          <button
            style={{ background: 'transparent', border: '1px solid rgba(175,198,218,0.22)', color: '#c4d4e0', padding: '1rem 3rem', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: "'Space Grotesk', sans-serif", transition: 'all 0.3s ease' }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(175,198,218,0.65)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(175,198,218,0.22)'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            View White Paper
          </button>
        </div>

        {/* Divider */}
        <div style={{ margin: '4.5rem 0 2.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ flex: 1, height: '1px', background: 'rgba(108,136,158,0.1)' }} />
          <div style={{ width: 6, height: 6, background: '#7a96b0', transform: 'rotate(45deg)', opacity: 0.65 }} />
          <div style={{ flex: 1, height: '1px', background: 'rgba(108,136,158,0.1)' }} />
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '3.5rem', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
          {[['12+', 'Active Patents'], ['₹4,200Cr', 'R&D Investment'], ['3', 'Continents'], ['480+', 'Engineers']].map(([v, l]) => (
            <div key={l} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 'clamp(1.4rem, 2.5vw, 2rem)', fontWeight: 700, color: '#c4d4e0', letterSpacing: '-0.03em', lineHeight: 1 }}>{v}</div>
              <div style={{ fontSize: '0.62rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(108,136,158,0.5)', marginTop: '0.4rem' }}>{l}</div>
            </div>
          ))}
        </div>

        {/* Footer info */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '2.5rem', flexWrap: 'wrap', color: 'rgba(108,136,158,0.35)', fontSize: '0.65rem', letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: '1.75rem' }}>
          {['Mumbai, India', 'Founded 2024', 'ISO 9001:2015', 'AS9100D Certified'].map((t) => <span key={t}>{t}</span>)}
        </div>

        <p style={{ color: 'rgba(108,136,158,0.22)', fontSize: '0.62rem', letterSpacing: '0.1em' }}>
          © 2026 Tata Innovate. Advanced Engineering Initiative. All rights reserved.
        </p>

      </div>
    </section>
  );
}
