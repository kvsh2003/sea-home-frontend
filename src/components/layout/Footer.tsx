import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Footer: React.FC = () => {
  const { pathname } = useLocation();
  if (pathname !== '/') return null;

  const linkStyle: React.CSSProperties = {
    color: '#52525b',
    fontSize: 13.5,
    textDecoration: 'none',
    lineHeight: 2,
    display: 'block',
  };

  return (
    <footer
      style={{
        background: '#f8f9fa',
        borderTop: '1px solid #e5e7eb',
        padding: '44px clamp(16px, 3vw, 40px) 24px',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <div style={{ maxWidth: 1440, margin: '0 auto' }}>
        {/* Compact Multi-Column Footer (ikman-style) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))',
            gap: 32,
            paddingBottom: 32,
          }}
        >
          {/* Brand Column */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <img
                src="/sea-home/SeaHomeNet Detective Mascot Logo.png"
                alt="SeaHomeNet"
                style={{ height: 32, width: 'auto', objectFit: 'contain' }}
              />
            </div>
            <p style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.6, margin: 0, maxWidth: 260 }}>
              Verified apartments, relocation support, and trusted real estate partners worldwide.
            </p>
          </div>

          {/* Explore */}
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0b0b0b', marginBottom: 10 }}>
              More from SeaHomeNet
            </div>
            <Link to="/properties" style={linkStyle}>Browse Properties</Link>
            <Link to="/find-agent" style={linkStyle}>Find Agents &amp; Companies</Link>
            <Link to="/about" style={linkStyle}>About Us</Link>
          </div>

          {/* Help & Support */}
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0b0b0b', marginBottom: 10 }}>
              Help &amp; Support
            </div>
            <Link to="/contact" style={linkStyle}>Contact Us</Link>
            <Link to="/terms-and-conditions" style={linkStyle}>Terms &amp; Conditions</Link>
            <Link to="/privacy-policy" style={linkStyle}>Privacy Policy</Link>
            <Link to="/data-deletion" style={linkStyle}>Data Deletion</Link>
          </div>

          {/* Legal & Company */}
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0b0b0b', marginBottom: 10 }}>
              Built By
            </div>
            <p style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.6, margin: '0 0 8px 0' }}>
              Designed &amp; engineered by{' '}
              <a
                href="https://www.kaishiinnovations.com/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#0b0b0b', fontWeight: 700, textDecoration: 'underline' }}
              >
                Kaishi Innovations
              </a>
              .
            </p>
          </div>
        </div>

        {/* Bottom Copyright & Developer Credit Bar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            paddingTop: 18,
            borderTop: '1px solid #e5e7eb',
            fontSize: 12.5,
            color: '#6b7280',
          }}
        >
          <div>© {new Date().getFullYear()} SeaHomeNet. All rights reserved.</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <Link to="/terms-and-conditions" style={{ color: '#52525b', textDecoration: 'none', fontWeight: 500 }}>
              Terms &amp; Conditions
            </Link>
            <span style={{ color: '#d1d5db' }}>·</span>
            <Link to="/privacy-policy" style={{ color: '#52525b', textDecoration: 'none', fontWeight: 500 }}>
              Privacy Policy
            </Link>
            <span style={{ color: '#d1d5db' }}>·</span>
            <Link to="/data-deletion" style={{ color: '#52525b', textDecoration: 'none', fontWeight: 500 }}>
              Data Deletion
            </Link>
            <span style={{ color: '#d1d5db' }}>·</span>
            <span>
              Developed by{' '}
              <a
                href="https://www.kaishiinnovations.com/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#0b0b0b', fontWeight: 700, textDecoration: 'none' }}
              >
                Kaishi Innovations
              </a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
