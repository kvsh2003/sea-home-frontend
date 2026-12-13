import React from 'react';

export interface HeroSectionProps {
  isMobile: boolean;
  onOpenRequestModal: () => void;
  onOpenFilterModal: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({
  isMobile,
  onOpenRequestModal,
  onOpenFilterModal,
}) => {
  return (
    <section
      style={{
        position: 'relative',
        width: '100%',
        minHeight: isMobile ? '640px' : '760px',
        borderRadius: isMobile ? '0 0 24px 24px' : '0 0 40px 40px',
        overflow: 'hidden',
        backgroundImage: "url('/sea-home/Futuristic Pods in a Wildflower Meadow.png')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: isMobile ? '92px 18px 28px' : '104px 48px 44px',
      }}
    >
      <video
        autoPlay
        loop
        muted
        playsInline
        poster="/sea-home/Futuristic Pods in a Wildflower Meadow.png"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 0,
          pointerEvents: 'none',
        }}
      >
        <source src="/sea-home/Creating_real_estate_video_sequence_8448d1a6.mp4" type="video/mp4" />
      </video>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          background:
            'linear-gradient(180deg, rgba(15, 23, 35, 0.34) 0%, rgba(15, 23, 35, 0.08) 42%, rgba(10, 14, 10, 0.62) 100%)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', margin: isMobile ? '24px 0' : '12px 0 0', pointerEvents: 'none' }}>
        <div
          style={{
            fontSize: 'clamp(42px, 11vw, 148px)',
            fontWeight: 700,
            letterSpacing: '-0.04em',
            lineHeight: 0.9,
            color: 'rgba(255, 255, 255, 0.94)',
            textShadow: '0 12px 48px rgba(0, 0, 0, 0.14)',
            userSelect: 'none',
          }}
        >
          SEAHOMENET
        </div>
      </div>

      <div
        style={{
          position: 'relative',
          zIndex: 3,
          maxWidth: 1320,
          width: '100%',
          margin: '0 auto',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 28,
        }}
      >
        <div style={{ maxWidth: 580 }}>
          <p style={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: isMobile ? 13 : 15, lineHeight: 1.5, margin: '0 0 12px 0', maxWidth: 420 }}>
            Modern living is more than a location. It simplifies relocation and gives you verified homes across Japan &amp; Sri Lanka today.
          </p>
          <h1
            style={{
              color: '#ffffff',
              fontSize: 'clamp(32px, 4.6vw, 58px)',
              fontWeight: 600,
              lineHeight: 1.02,
              letterSpacing: '-0.03em',
              margin: '0 0 22px 0',
              textTransform: 'uppercase',
            }}
          >
            FIND YOUR HOME
            <br />
            SMARTLY
          </h1>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button type="button" className="sol-pill-btn" onClick={onOpenRequestModal}>
              <span>Submit Property Request</span>
              <span className="sol-arrow-circle">→</span>
            </button>
            <button type="button" className="sol-pill-btn-light" onClick={onOpenFilterModal}>
              <span>Filter Properties</span>
              <span className="sol-arrow-circle">→</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
