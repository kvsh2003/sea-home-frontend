import React from 'react';
import { Link } from 'react-router-dom';
import { Divider, Button } from 'antd';
import {
  DeleteOutlined,
  MailOutlined,
  SafetyCertificateOutlined,
  ArrowLeftOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';

const LAST_UPDATED = 'December 2026';

const sectionHeadingStyle: React.CSSProperties = {
  fontSize: 19,
  fontWeight: 700,
  color: '#0b0b0b',
  letterSpacing: '-0.02em',
  margin: '0 0 10px 0',
};

const bodyTextStyle: React.CSSProperties = {
  fontSize: 14.5,
  color: '#4b5563',
  lineHeight: 1.75,
  margin: '0 0 12px 0',
};

const DataDeletionPage: React.FC = () => {
  return (
    <div
      style={{
        background: '#ffffff',
        minHeight: '100vh',
        paddingTop: 24,
        paddingBottom: 72,
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto', padding: '0 clamp(16px, 2vw, 28px)' }}>
        {/* Landing-Page Style Minimal Header */}
        <div style={{ marginBottom: 32, paddingBottom: 24, borderBottom: '1px solid #eceef2' }}>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              color: '#52525b',
              fontSize: 13,
              fontWeight: 500,
              marginBottom: 14,
              textDecoration: 'none',
            }}
          >
            <ArrowLeftOutlined /> Back to Home
          </Link>

          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#6b7280',
              marginBottom: 8,
            }}
          >
            • PRIVACY &amp; META COMPLIANCE
          </div>

          <h1
            style={{
              fontSize: 'clamp(30px, 4.2vw, 46px)',
              fontWeight: 800,
              color: '#0b0b0b',
              letterSpacing: '-0.03em',
              lineHeight: 1.1,
              margin: '0 0 12px 0',
            }}
          >
            User Data Deletion.
          </h1>

          <p style={{ fontSize: 15, color: '#52525b', maxWidth: 740, margin: '0 0 16px 0', lineHeight: 1.6 }}>
            In accordance with global privacy regulations (GDPR, CCPA/CPRA, APPI) and Meta Platform Policies, you may
            request permanent deletion of your SeaHomeNet account and associated personal data at any time.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: '#0b0b0b',
                color: '#ffffff',
                padding: '5px 12px',
                borderRadius: 999,
                fontSize: 11.5,
                fontWeight: 600,
              }}
            >
              <SafetyCertificateOutlined /> Public Self-Service Instructions
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                background: '#f4f4f5',
                color: '#3f3f46',
                padding: '5px 12px',
                borderRadius: 999,
                fontSize: 11.5,
                fontWeight: 600,
                border: '1px solid #e4e4e7',
              }}
            >
              Last Updated: {LAST_UPDATED}
            </span>
          </div>
        </div>

        {/* Main Card */}
        <div
          style={{
            background: '#ffffff',
            borderRadius: 20,
            border: '1px solid #eceef2',
            padding: 'clamp(22px, 3vw, 38px)',
          }}
        >
          {/* Quick Action Banner */}
          <div
            style={{
              background: '#fafafa',
              border: '1px solid #e4e4e7',
              borderRadius: 16,
              padding: '18px 20px',
              marginBottom: 28,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, color: '#0b0b0b', marginBottom: 4 }}>
                Request Data Deletion via Email
              </div>
              <div style={{ fontSize: 13.5, color: '#52525b' }}>
                Send your deletion request directly to{' '}
                <strong style={{ color: '#0b0b0b' }}>seahome.jp@gmail.com</strong> from your registered email address.
              </div>
            </div>
            <Button
              type="primary"
              icon={<MailOutlined />}
              href={`mailto:seahome.jp@gmail.com?subject=${encodeURIComponent(
                'User Data Deletion Request - SeaHomeNet'
              )}&body=${encodeURIComponent(
                'Hello SeaHomeNet Privacy Team,\n\nI would like to request the permanent deletion of my SeaHomeNet account and personal data.\n\n- Registered Email:\n- Full Name / Company Name:\n- Account Type (User / Company / Sub-Agent):\n- Additional Details (e.g., Facebook Post ID if requesting post removal):\n\nThank you.'
              )}`}
              style={{
                background: '#0b0b0b',
                borderColor: '#0b0b0b',
                borderRadius: 999,
                height: 40,
                padding: '0 22px',
                fontWeight: 600,
              }}
            >
              Email Deletion Request
            </Button>
          </div>

          <section>
            <h2 style={sectionHeadingStyle}>1. How to Request Account &amp; Personal Data Deletion</h2>
            <p style={bodyTextStyle}>Follow these steps to permanently delete your personal data from SeaHomeNet:</p>
            <ol style={{ ...bodyTextStyle, paddingLeft: 20 }}>
              <li>
                Send an email to{' '}
                <a href="mailto:seahome.jp@gmail.com" style={{ color: '#0b0b0b', fontWeight: 700, textDecoration: 'underline' }}>
                  seahome.jp@gmail.com
                </a>{' '}
                with the subject line <strong style={{ color: '#0b0b0b' }}>User Data Deletion Request - SeaHomeNet</strong>.
              </li>
              <li>
                Include your <strong style={{ color: '#0b0b0b' }}>registered email address</strong>,{' '}
                <strong style={{ color: '#0b0b0b' }}>full name</strong> (or Company name), and whether you have a
                User, Company, or Sub-Agent account.
              </li>
              <li>Our privacy team will verify your identity to protect against unauthorized deletion requests.</li>
              <li>
                Once verified, we will permanently delete your account and personal records and send you a written
                confirmation email.
              </li>
            </ol>
          </section>

          <Divider style={{ margin: '24px 0', borderColor: '#f1f3f5' }} />

          <section>
            <h2 style={sectionHeadingStyle}>2. What Data Will Be Deleted</h2>
            <p style={bodyTextStyle}>Upon verification of your request, SeaHomeNet will permanently remove:</p>
            <ul style={{ ...bodyTextStyle, paddingLeft: 20 }}>
              <li>Your account profile, name, email address, phone number, and authentication credentials (including Google OAuth link).</li>
              <li>Saved favorites, property requests, visit requests, and submitted rental/purchase applications.</li>
              <li>Uploaded identity or supporting documents associated with your applications.</li>
              <li>Company profiles, sub-agent accounts, and property listings (if requested by the authorized Company owner).</li>
            </ul>
            <p style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.65, margin: 0 }}>
              Note: Certain minimal records may be retained only where strictly required by applicable law, tax/accounting
              obligations, or active fraud/dispute prevention.
            </p>
          </section>

          <Divider style={{ margin: '24px 0', borderColor: '#f1f3f5' }} />

          <section>
            <h2 style={sectionHeadingStyle}>3. Facebook Page Posts &amp; Connected Apps</h2>
            <ul style={{ ...bodyTextStyle, paddingLeft: 20 }}>
              <li>
                <strong style={{ color: '#0b0b0b' }}>Facebook Property Posts:</strong> If a Company previously
                published a property to the official SeaHomeNet Facebook Page and wishes to edit or delete that
                Facebook post, email{' '}
                <a href="mailto:seahome.jp@gmail.com" style={{ color: '#0b0b0b', fontWeight: 700, textDecoration: 'underline' }}>
                  seahome.jp@gmail.com
                </a>{' '}
                with the <strong style={{ color: '#0b0b0b' }}>Property ID</strong> and{' '}
                <strong style={{ color: '#0b0b0b' }}>Facebook Post ID</strong>.
              </li>
              <li>
                <strong style={{ color: '#0b0b0b' }}>Revoking Third-Party Login:</strong> If you signed in with Google,
                you can also revoke SeaHomeNet&apos;s access at any time via your Google Account Security settings
                (Third-party apps &amp; services).
              </li>
            </ul>
          </section>

          <Divider style={{ margin: '24px 0', borderColor: '#f1f3f5' }} />

          <section>
            <h2 style={sectionHeadingStyle}>
              <ClockCircleOutlined style={{ marginRight: 8 }} />
              4. Processing Timeline
            </h2>
            <p style={bodyTextStyle}>
              We acknowledge all data deletion requests within <strong style={{ color: '#0b0b0b' }}>3 business days</strong>{' '}
              and complete full deletion within <strong style={{ color: '#0b0b0b' }}>7 to 30 days</strong> of identity
              verification, in compliance with applicable international privacy laws.
            </p>
          </section>

          <Divider style={{ margin: '24px 0', borderColor: '#f1f3f5' }} />

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 16,
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 13.5,
              color: '#52525b',
            }}
          >
            <div>
              <DeleteOutlined style={{ marginRight: 6 }} />
              Related Policies:{' '}
              <Link to="/privacy-policy" style={{ color: '#0b0b0b', fontWeight: 600, textDecoration: 'underline', marginRight: 12 }}>
                Privacy Policy
              </Link>
              <Link to="/terms-and-conditions" style={{ color: '#0b0b0b', fontWeight: 600, textDecoration: 'underline' }}>
                Terms &amp; Conditions
              </Link>
            </div>
            <div>
              Contact:{' '}
              <a href="mailto:seahome.jp@gmail.com" style={{ color: '#0b0b0b', fontWeight: 700, textDecoration: 'underline' }}>
                seahome.jp@gmail.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataDeletionPage;
