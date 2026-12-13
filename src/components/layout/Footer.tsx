import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRightOutlined } from '@ant-design/icons';

const Footer: React.FC = () => {
  const navigate = useNavigate();

  const handleBookCall = () => {
    window.dispatchEvent(new CustomEvent('open-contact-modal'));
    if (window.location.pathname !== '/') {
      navigate('/contact');
    }
  };

  return (
    <footer className="sol-footer">
      <div style={{ maxWidth: 1280, margin: '0 auto', textAlign: 'center' }}>
        {/* Centered Editorial Headline (Reference Image 3) */}
        <h2
          style={{
            fontSize: 'clamp(28px, 4.4vw, 54px)',
            fontWeight: 500,
            lineHeight: 1.16,
            letterSpacing: '-0.035em',
            color: '#a3a3a3',
            maxWidth: 820,
            margin: '0 auto 36px',
          }}
        >
          Work seamlessly with a property
          <br />
          team that&apos;s built to match your pace
          <br />
          and <span style={{ color: '#0b0b0b', fontWeight: 600 }}>exceed your expectations.</span>
        </h2>

        {/* Centered Dark Pill CTA Button with Avatar (Reference Image 3) */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
          <button
            type="button"
            onClick={handleBookCall}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              background: 'linear-gradient(180deg, #2a2a2a 0%, #0f0f0f 100%)',
              color: '#ffffff',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 9999,
              padding: '8px 24px 8px 8px',
              cursor: 'pointer',
              boxShadow: '0 14px 34px rgba(0, 0, 0, 0.18)',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              textAlign: 'left',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 18px 40px rgba(0, 0, 0, 0.24)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 14px 34px rgba(0, 0, 0, 0.18)';
            }}
          >
            <img
              src="/sea-home/Japan/03_Tokyo_Luxury_Apartments.jpg"
              alt="SeaHome Concierge"
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2px solid rgba(255,255,255,0.2)',
              }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.25 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: '#ffffff', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                Book a Call <ArrowRightOutlined style={{ fontSize: 12 }} />
              </span>
              <span style={{ fontSize: 12, color: '#9a9a9a', marginTop: 2 }}>
                Let&apos;s talk about your dream home
              </span>
            </div>
          </button>
        </div>

        {/* Massive Faded Gradient Wordmark (Reference Image 3) */}
        <div className="sol-footer-wordmark" aria-hidden="true">
          Sea/Home
        </div>

        {/* Bottom Legal Bar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
            paddingTop: 16,
            borderTop: '1px solid rgba(0,0,0,0.06)',
            fontSize: 12,
            color: '#8f8f8f',
          }}
        >
          <div>© {new Date().getFullYear()} SEAHOME. All rights reserved.</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <Link to="/terms" style={{ color: '#0b0b0b', fontWeight: 500, textDecoration: 'none' }}>
              Terms of Service
            </Link>
            <Link to="/privacy" style={{ color: '#0b0b0b', fontWeight: 500, textDecoration: 'none' }}>
              Privacy Policy
            </Link>
            <Link to="/contact" style={{ color: '#0b0b0b', fontWeight: 500, textDecoration: 'none' }}>
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
