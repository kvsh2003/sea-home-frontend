import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Row, Col, Divider } from "antd";
import {
  LockOutlined,
  GlobalOutlined,
  MailOutlined,
  ArrowLeftOutlined,
} from "@ant-design/icons";

const LAST_UPDATED = "December 2026";

const TOC_ITEMS = [
  { id: "scope", label: "1. Scope & Overview" },
  { id: "collect", label: "2. Information We Collect" },
  { id: "use", label: "3. How We Use Your Data" },
  { id: "legal-bases", label: "4. Legal Bases (Global)" },
  { id: "sharing", label: "5. Sharing & Third Parties" },
  { id: "social", label: "6. Google OAuth & Facebook" },
  { id: "transfers", label: "7. International Transfers" },
  { id: "retention", label: "8. Data Retention" },
  { id: "security", label: "9. Security Measures" },
  { id: "rights", label: "10. Your Privacy Rights" },
  { id: "cookies", label: "11. Cookies & Analytics" },
  { id: "children", label: "12. Children’s Privacy" },
  { id: "contact", label: "13. Contact Us" },
];

const sectionHeadingStyle: React.CSSProperties = {
  fontSize: "clamp(16.5px, 2.2vw, 19px)",
  fontWeight: 700,
  color: "#0b0b0b",
  letterSpacing: "-0.02em",
  margin: "0 0 10px 0",
};

const bodyTextStyle: React.CSSProperties = {
  fontSize: "clamp(13.5px, 1.8vw, 14.5px)",
  color: "#4b5563",
  lineHeight: 1.75,
  margin: "0 0 12px 0",
};

const PrivacyPage: React.FC = () => {
  const [activeId, setActiveId] = useState<string>(TOC_ITEMS[0].id);
  const tocNavRef = useRef<HTMLElement | null>(null);

  const scrollToc = (dir: -1 | 1) => {
    tocNavRef.current?.scrollBy({ left: dir * 200, behavior: "smooth" });
  };

  useEffect(() => {
    const handleScroll = () => {
      let current = TOC_ITEMS[0].id;
      for (const item of TOC_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= 140) {
          current = item.id;
        }
      }
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40
      ) {
        current = TOC_ITEMS[TOC_ITEMS.length - 1].id;
      }
      setActiveId(current);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div
      className="legal-page-root"
      style={{
        background: "#ffffff",
        minHeight: "100vh",
        paddingTop: 24,
        paddingBottom: 72,
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "100%",
          margin: "0 auto",
          padding: "0 clamp(12px, 2.5vw, 28px)",
        }}
      >
        {/* Landing-Page Style Minimal Header */}
        <div
          style={{
            marginBottom: 32,
            paddingBottom: 24,
            borderBottom: "1px solid #eceef2",
          }}
        >
          <Link
            to="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              color: "#52525b",
              fontSize: 13,
              fontWeight: 500,
              marginBottom: 14,
              textDecoration: "none",
            }}
          >
            <ArrowLeftOutlined /> Back to Home
          </Link>

          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#6b7280",
              marginBottom: 8,
            }}
          >
            • PRIVACY &amp; DATA PROTECTION
          </div>

          <h1
            style={{
              fontSize: "clamp(30px, 4.2vw, 46px)",
              fontWeight: 800,
              color: "#0b0b0b",
              letterSpacing: "-0.03em",
              lineHeight: 1.1,
              margin: "0 0 12px 0",
            }}
          >
            Privacy Policy.
          </h1>

          <p
            style={{
              fontSize: 15,
              color: "#52525b",
              maxWidth: 760,
              margin: "0 0 16px 0",
              lineHeight: 1.6,
            }}
          >
            SeaHomeNet respects your privacy and is committed to protecting
            personal data across all countries we serve (including GDPR,
            CCPA/CPRA, and APPI). See also our{" "}
            <Link
              to="/terms-and-conditions"
              style={{
                color: "#0b0b0b",
                fontWeight: 600,
                textDecoration: "underline",
              }}
            >
              Terms &amp; Conditions
            </Link>{" "}
            and{" "}
            <Link
              to="/data-deletion"
              style={{
                color: "#0b0b0b",
                fontWeight: 600,
                textDecoration: "underline",
              }}
            >
              Data Deletion Instructions
            </Link>
            .
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "#0b0b0b",
                color: "#ffffff",
                padding: "5px 12px",
                borderRadius: 999,
                fontSize: 11.5,
                fontWeight: 600,
              }}
            >
              <GlobalOutlined /> Global Data Protection
            </span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                background: "#f4f4f5",
                color: "#3f3f46",
                padding: "5px 12px",
                borderRadius: 999,
                fontSize: 11.5,
                fontWeight: 600,
                border: "1px solid #e4e4e7",
              }}
            >
              Last Updated: {LAST_UPDATED}
            </span>
          </div>
        </div>

        {/* Main 2-Column Content */}
        <Row
          gutter={[
            { xs: 0, sm: 16, lg: 28 },
            { xs: 16, sm: 20, lg: 28 },
          ]}
        >
          {/* Sticky Monochrome Table of Contents */}
          <Col xs={24} lg={6}>
            <div className="legal-toc-card">
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "#6b7280",
                  marginBottom: 10,
                }}
              >
                Table of Contents
              </div>
              <div className="legal-toc-scroll-wrap">
                <button
                  type="button"
                  className="legal-toc-arrow"
                  aria-label="Scroll table of contents left"
                  onClick={() => scrollToc(-1)}
                >
                  ‹
                </button>
                <nav ref={tocNavRef} className="legal-toc-nav">
                {TOC_ITEMS.map((item) => {
                  const isActive = activeId === item.id;
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className={`legal-toc-link${isActive ? " is-active" : ""}`}
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveId(item.id);
                        const el = document.getElementById(item.id);
                        if (el) {
                          const top =
                            el.getBoundingClientRect().top +
                            window.scrollY -
                            104;
                          window.scrollTo({ top, behavior: "smooth" });
                          window.history.replaceState(null, "", `#${item.id}`);
                        }
                      }}
                      style={{
                        color: isActive ? "#ffffff" : "#3f3f46",
                        fontWeight: isActive ? 600 : 500,
                      }}
                    >
                      {item.label}
                    </a>
                  );
                })}
                </nav>
                <button
                  type="button"
                  className="legal-toc-arrow"
                  aria-label="Scroll table of contents right"
                  onClick={() => scrollToc(1)}
                >
                  ›
                </button>
              </div>
            </div>
          </Col>

          {/* Privacy Body */}
          <Col xs={24} lg={18}>
            <div
              style={{
                background: "#ffffff",
                borderRadius: 20,
                border: "1px solid #eceef2",
                padding: "clamp(22px, 3vw, 38px)",
              }}
            >
              <div
                style={{
                  background: "#fafafa",
                  border: "1px solid #e4e4e7",
                  borderRadius: 14,
                  padding: "16px 18px",
                  marginBottom: 28,
                  display: "flex",
                  gap: 12,
                  alignItems: "flex-start",
                }}
              >
                <LockOutlined
                  style={{ fontSize: 20, color: "#0b0b0b", marginTop: 2 }}
                />
                <div
                  style={{ fontSize: 13.5, color: "#3f3f46", lineHeight: 1.65 }}
                >
                  <strong style={{ color: "#0b0b0b" }}>
                    Our Privacy Commitment:
                  </strong>{" "}
                  We collect only the information necessary to operate our
                  global real estate platform, connect you with verified
                  property partners, and secure your account. We{" "}
                  <strong>never sell</strong> your personal data to third-party
                  data brokers.
                </div>
              </div>

              <section id="scope" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>1. Scope &amp; Overview</h2>
                <p style={bodyTextStyle}>
                  This Privacy Policy applies to all visitors, property seekers,
                  real estate companies, and sub-agents using SeaHomeNet (
                  <strong style={{ color: "#0b0b0b" }}>
                    www.seahomenet.com
                  </strong>
                  ) and its associated dashboards, forms, and communication
                  features worldwide.
                </p>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="collect" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>2. Information We Collect</h2>
                <ul style={{ ...bodyTextStyle, paddingLeft: 20 }}>
                  <li>
                    <strong style={{ color: "#0b0b0b" }}>
                      Account &amp; Profile Data:
                    </strong>{" "}
                    Name, email address, hashed password, phone number, country,
                    profile photo/company logo, language preferences, and role
                    (User, Company, or Sub-Agent).
                  </li>
                  <li>
                    <strong style={{ color: "#0b0b0b" }}>
                      Company &amp; Listing Data:
                    </strong>{" "}
                    Business address, country, portfolio bio, supported
                    languages, specializations, property details, pricing,
                    location coordinates, and property photos.
                  </li>
                  <li>
                    <strong style={{ color: "#0b0b0b" }}>
                      Applications, Visit &amp; Property Requests:
                    </strong>{" "}
                    Preferred dates, budget, country/city preferences, messages,
                    and any documents you choose to upload when applying for a
                    property.
                  </li>
                  <li>
                    <strong style={{ color: "#0b0b0b" }}>
                      Technical &amp; Usage Data:
                    </strong>{" "}
                    IP address, browser type, device information, session
                    tokens, and security/activity logs used to protect accounts
                    and prevent abuse.
                  </li>
                </ul>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="use" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>3. How We Use Your Data</h2>
                <p style={bodyTextStyle}>
                  We use your information to: (a) create and authenticate your
                  account; (b) display public property listings and verified
                  company/sub-agent profiles; (c) route property applications,
                  visit bookings, and property requests to the Companies you
                  select; (d) send transactional email notifications (such as
                  application updates, permission requests, and security
                  alerts); (e) prevent fraud and enforce our Terms; and (f)
                  improve platform reliability and user experience.
                </p>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="legal-bases" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>
                  4. Legal Bases for Processing (Global)
                </h2>
                <p style={bodyTextStyle}>
                  Where required by applicable law (including the EU/UK GDPR),
                  we process personal data based on: (1){" "}
                  <strong style={{ color: "#0b0b0b" }}>
                    Contract Performance
                  </strong>{" "}
                  (providing the platform services you request); (2){" "}
                  <strong style={{ color: "#0b0b0b" }}>Your Consent</strong>{" "}
                  (e.g., optional social publishing, cookies, or submitting
                  requests to specific agencies); (3){" "}
                  <strong style={{ color: "#0b0b0b" }}>
                    Legitimate Interests
                  </strong>{" "}
                  (platform security, fraud prevention, and service
                  improvement); and (4){" "}
                  <strong style={{ color: "#0b0b0b" }}>
                    Legal Obligations
                  </strong>
                  .
                </p>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="sharing" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>
                  5. Data Sharing &amp; Service Providers
                </h2>
                <p style={bodyTextStyle}>
                  We share personal data only as necessary:
                </p>
                <ul style={{ ...bodyTextStyle, paddingLeft: 20 }}>
                  <li>
                    <strong style={{ color: "#0b0b0b" }}>
                      Selected Real Estate Companies &amp; Sub-Agents:
                    </strong>{" "}
                    When you apply for a property, book a visit, or send a
                    property request, your inquiry details are shared with the
                    specific Company/Companies you selected.
                  </li>
                  <li>
                    <strong style={{ color: "#0b0b0b" }}>
                      Trusted Infrastructure Providers:
                    </strong>{" "}
                    Cloud hosting, database, email delivery, and media storage
                    providers (such as Cloudinary for property images) bound by
                    confidentiality and security obligations.
                  </li>
                  <li>
                    <strong style={{ color: "#0b0b0b" }}>
                      Legal Compliance:
                    </strong>{" "}
                    Authorities or legal bodies when required by applicable law
                    or valid legal process.
                  </li>
                </ul>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="social" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>
                  6. Google Sign-In &amp; Facebook Page Publishing
                </h2>
                <ul style={{ ...bodyTextStyle, paddingLeft: 20 }}>
                  <li>
                    <strong style={{ color: "#0b0b0b" }}>Google OAuth:</strong>{" "}
                    If you choose to sign in or sign up with Google, we receive
                    your basic Google profile information (name, email address,
                    and profile picture) solely to authenticate and create your
                    SeaHomeNet account.
                  </li>
                  <li>
                    <strong style={{ color: "#0b0b0b" }}>
                      Facebook Page Publishing:
                    </strong>{" "}
                    When a Company explicitly authorizes publishing a property
                    to the official SeaHomeNet Facebook Page, only public
                    listing information and public property photos are
                    transmitted to Meta Graph API. Private user applications,
                    personal customer documents, and internal notes are never
                    shared to Facebook.
                  </li>
                </ul>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="transfers" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>
                  7. International Data Transfers
                </h2>
                <p style={bodyTextStyle}>
                  As a global platform, your data may be processed on secure
                  servers located outside your country of residence. Where
                  required by law, we apply appropriate safeguards (such as
                  Standard Contractual Clauses or equivalent international
                  transfer protections) to keep your data protected.
                </p>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="retention" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>8. Data Retention</h2>
                <p style={bodyTextStyle}>
                  We retain personal data only for as long as necessary to
                  provide the Services, fulfill the purposes described in this
                  Policy, resolve disputes, and comply with legal or regulatory
                  obligations. Draft listings and temporary security tokens are
                  automatically purged on a scheduled basis.
                </p>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="security" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>9. Security Measures</h2>
                <p style={bodyTextStyle}>
                  We implement industry-standard technical and organizational
                  safeguards, including HTTPS/TLS encryption in transit, hashed
                  passwords, role-based access controls, and activity logging.
                  While no online system can be guaranteed 100% immune to risk,
                  we continuously monitor and improve our security posture.
                </p>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="rights" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>10. Your Privacy Rights</h2>
                <p style={bodyTextStyle}>
                  Depending on your jurisdiction (including GDPR, UK GDPR,
                  CCPA/CPRA, and APPI), you may have the right to: access a copy
                  of your personal data; request correction of inaccurate data;
                  request deletion of your account and personal data (see{" "}
                  <Link
                    to="/data-deletion"
                    style={{
                      color: "#0b0b0b",
                      fontWeight: 600,
                      textDecoration: "underline",
                    }}
                  >
                    Data Deletion Instructions
                  </Link>
                  ); restrict or object to certain processing; request data
                  portability; and withdraw consent at any time. To exercise any
                  of these rights, email{" "}
                  <a
                    href="mailto:seahome.jp@gmail.com"
                    style={{
                      color: "#0b0b0b",
                      fontWeight: 700,
                      textDecoration: "underline",
                    }}
                  >
                    seahome.jp@gmail.com
                  </a>
                  .
                </p>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="cookies" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>
                  11. Cookies &amp; Local Storage
                </h2>
                <p style={bodyTextStyle}>
                  We use essential cookies and browser storage to keep you
                  signed in, remember your language preferences, and ensure
                  platform security. You can manage or clear cookies at any time
                  through your browser settings, though disabling essential
                  cookies may affect login functionality.
                </p>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="children" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>12. Children’s Privacy</h2>
                <p style={bodyTextStyle}>
                  SeaHomeNet is not intended for individuals under the age of 18
                  (or 16 where applicable by local law). We do not knowingly
                  collect personal information from minors. If you believe a
                  minor has provided personal data to us, please contact us
                  immediately so we can delete it.
                </p>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="contact" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>13. Contact Us</h2>
                <p style={{ ...bodyTextStyle, marginBottom: 0 }}>
                  If you have any questions about this Privacy Policy or wish to
                  submit a data access/deletion request, please contact us at:{" "}
                  <a
                    href="mailto:seahome.jp@gmail.com"
                    style={{
                      color: "#0b0b0b",
                      fontWeight: 700,
                      textDecoration: "underline",
                    }}
                  >
                    <MailOutlined style={{ marginRight: 5 }} />
                    seahome.jp@gmail.com
                  </a>
                  .
                </p>
              </section>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default PrivacyPage;
