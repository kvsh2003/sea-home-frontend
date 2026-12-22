import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Row, Col, Divider } from "antd";
import {
  SafetyCertificateOutlined,
  GlobalOutlined,
  MailOutlined,
  ArrowLeftOutlined,
} from "@ant-design/icons";

const LAST_UPDATED = "December 2026";

const TOC_ITEMS = [
  { id: "scope", label: "1. Platform Role & Scope" },
  { id: "eligibility", label: "2. Eligibility & Accounts" },
  { id: "companies", label: "3. Companies & Sub-Agents" },
  { id: "listings", label: "4. Property Listings & Accuracy" },
  { id: "inquiries", label: "5. Applications & Visit Requests" },
  { id: "facebook", label: "6. Social Media & Facebook Publishing" },
  { id: "conduct", label: "7. Prohibited Conduct & Anti-Fraud" },
  { id: "fees", label: "8. Fees, Currencies & Payments" },
  { id: "ip", label: "9. Intellectual Property" },
  { id: "disclaimer", label: "10. Disclaimers & Liability" },
  { id: "termination", label: "11. Suspension & Termination" },
  { id: "law", label: "12. International Compliance" },
  { id: "contact", label: "13. Contact Information" },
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

const TermsPage: React.FC = () => {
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
            • LEGAL &amp; PLATFORM TERMS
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
            Terms &amp; Conditions.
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
            Please read these Terms &amp; Conditions carefully before using
            SeaHomeNet. By accessing our global real estate platform, creating
            an account, listing properties, or submitting inquiries, you agree
            to these Terms and our{" "}
            <Link
              to="/privacy-policy"
              style={{
                color: "#0b0b0b",
                fontWeight: 600,
                textDecoration: "underline",
              }}
            >
              Privacy Policy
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
              <GlobalOutlined /> Worldwide Real Estate Platform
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

          {/* Terms Body */}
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
                <SafetyCertificateOutlined
                  style={{ fontSize: 20, color: "#0b0b0b", marginTop: 2 }}
                />
                <div
                  style={{ fontSize: 13.5, color: "#3f3f46", lineHeight: 1.65 }}
                >
                  <strong style={{ color: "#0b0b0b" }}>
                    Important Notice:
                  </strong>{" "}
                  SeaHomeNet is a global real estate technology platform
                  connecting property seekers with verified real estate
                  companies, agencies, and property owners worldwide. SeaHomeNet
                  is <strong>not</strong> a party to any lease, tenancy, or
                  property sale agreement entered into between users and listing
                  companies.
                </div>
              </div>

              <section id="scope" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>
                  1. Platform Role &amp; Scope
                </h2>
                <p style={bodyTextStyle}>
                  These Terms &amp; Conditions (“Terms”) govern your access to
                  and use of the SeaHomeNet website (
                  <strong style={{ color: "#0b0b0b" }}>
                    www.seahomenet.com
                  </strong>
                  ), dashboards, APIs, and related services (collectively, the
                  “Services”). SeaHomeNet provides an online marketplace and
                  workflow platform for discovering rental and sale properties,
                  submitting property requests, scheduling property visits, and
                  managing real estate portfolios across multiple countries and
                  currencies.
                </p>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="eligibility" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>
                  2. Eligibility &amp; User Accounts
                </h2>
                <p style={bodyTextStyle}>
                  You must be at least 18 years old (or the age of legal
                  majority in your jurisdiction) to create an account or enter
                  into property inquiries. You may register using email/password
                  or Google Sign-In. You are responsible for maintaining the
                  confidentiality of your credentials and for all activity under
                  your account. Providing false identity information or
                  impersonating another person or business is strictly
                  prohibited.
                </p>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="companies" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>
                  3. Real Estate Companies &amp; Sub-Agents
                </h2>
                <p style={bodyTextStyle}>
                  Real estate companies, agencies, and property owners
                  (“Companies”) registering on SeaHomeNet must complete their
                  mandatory company profile (including business name, country,
                  address, contact details, and logo) before publishing
                  listings. Companies may create and manage Sub-Agent accounts
                  and are solely responsible for:
                </p>
                <ul style={{ ...bodyTextStyle, paddingLeft: 20 }}>
                  <li>
                    Holding all licenses, permits, and legal authority required
                    to market properties in their respective countries.
                  </li>
                  <li>
                    Supervising Sub-Agents, managing feature permissions, and
                    reviewing edit/delete permission requests.
                  </li>
                  <li>
                    Complying with local fair housing, anti-discrimination,
                    consumer protection, and real estate advertising laws.
                  </li>
                </ul>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="listings" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>
                  4. Property Listings, Pricing &amp; Accuracy
                </h2>
                <p style={bodyTextStyle}>
                  Companies represent and warrant that all property
                  details—including rent or sale prices, currency, deposits, key
                  money, maintenance fees, floor area, layout, availability,
                  location, and photos—are accurate, lawful, and free of
                  third-party copyright infringement. Listings may be updated,
                  marked as booked/sold, or withdrawn at any time. SeaHomeNet
                  does not inspect physical properties and does not guarantee
                  the condition, legality, or availability of any listing.
                </p>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="inquiries" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>
                  5. Property Applications, Visit Requests &amp; Property
                  Requests
                </h2>
                <p style={bodyTextStyle}>
                  When a user submits a property application, visit request, or
                  custom property request to one or more selected Companies, the
                  user authorizes SeaHomeNet to share the submitted contact
                  information, preferences, and uploaded documents with those
                  designated Companies and their authorized Sub-Agents.
                  Submitting an application or visit request does not guarantee
                  approval or reservation of any property.
                </p>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="facebook" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>
                  6. Social Media &amp; Facebook Page Publishing Policy
                </h2>
                <p style={bodyTextStyle}>
                  Authorized Company accounts may choose to publish an active
                  property listing to the official{" "}
                  <strong style={{ color: "#0b0b0b" }}>
                    SeaHomeNet Facebook Page
                  </strong>
                  . By confirming the Facebook Upload prompt, the Company agrees
                  that:
                </p>
                <ul style={{ ...bodyTextStyle, paddingLeft: 20 }}>
                  <li>
                    <strong style={{ color: "#0b0b0b" }}>
                      One-Time Publishing:
                    </strong>{" "}
                    Each property listing may be uploaded to the SeaHomeNet
                    Facebook Page only once to prevent spam and duplicate
                    advertisements.
                  </li>
                  <li>
                    <strong style={{ color: "#0b0b0b" }}>
                      Public Disclosure:
                    </strong>{" "}
                    All public listing details (title, pricing, location,
                    specifications, amenities, photos, company contact, and
                    direct SeaHomeNet property URL) will be published publicly
                    on Facebook.
                  </li>
                  <li>
                    <strong style={{ color: "#0b0b0b" }}>
                      Edit &amp; Deletion Requests:
                    </strong>{" "}
                    Once published to Facebook, posts cannot be edited or
                    deleted directly from the dashboard. To request an edit or
                    removal, the Company must email{" "}
                    <a
                      href="mailto:seahome.jp@gmail.com"
                      style={{
                        color: "#0b0b0b",
                        fontWeight: 700,
                        textDecoration: "underline",
                      }}
                    >
                      seahome.jp@gmail.com
                    </a>{" "}
                    with the Property ID and Facebook Post ID.
                  </li>
                </ul>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="conduct" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>
                  7. Prohibited Conduct &amp; Anti-Fraud
                </h2>
                <p style={bodyTextStyle}>
                  You agree not to: (a) post fraudulent, misleading, or
                  bait-and-switch property listings; (b) upload forged identity
                  or financial documents; (c) scrape, crawl, or harvest user or
                  listing data without written permission; (d) harass,
                  discriminate against, or defraud other users; (e) bypass
                  security controls, role restrictions, or API limits; or (f)
                  upload malware or unlawful content.
                </p>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="fees" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>
                  8. Fees, Currencies &amp; Third-Party Transactions
                </h2>
                <p style={bodyTextStyle}>
                  Property prices may be displayed in various international
                  currencies (e.g., JPY, USD, EUR, GBP, LKR, AUD, SGD, etc.) as
                  specified by the listing Company. Any rental deposits, agency
                  commissions, or purchase payments are agreed upon directly
                  between the user and the listing Company. Users should always
                  verify agency credentials and inspect agreements before
                  transferring funds.
                </p>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="ip" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>9. Intellectual Property</h2>
                <p style={bodyTextStyle}>
                  All SeaHomeNet branding, software, UI design, and platform
                  content are owned by SeaHomeNet or its licensors. By uploading
                  property photos, descriptions, or company logos, you grant
                  SeaHomeNet a worldwide, non-exclusive, royalty-free license to
                  host, display, optimize, and promote that content on the
                  platform and connected marketing channels (including Facebook
                  when authorized by you).
                </p>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="disclaimer" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>
                  10. Disclaimers &amp; Limitation of Liability
                </h2>
                <p style={bodyTextStyle}>
                  THE SERVICES ARE PROVIDED “AS IS” AND “AS AVAILABLE” WITHOUT
                  WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. TO THE MAXIMUM
                  EXTENT PERMITTED BY APPLICABLE LAW, SEAHOMENET AND ITS
                  AFFILIATES SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL,
                  SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR FOR ANY
                  DISPUTE, LOSS, OR DAMAGE ARISING BETWEEN PROPERTY SEEKERS,
                  LANDLORDS, COMPANIES, OR SUB-AGENTS.
                </p>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="termination" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>
                  11. Suspension &amp; Termination
                </h2>
                <p style={bodyTextStyle}>
                  We reserve the right to suspend, restrict, or terminate any
                  account or remove any listing at our discretion if we detect
                  fraud, policy violations, legal non-compliance, or security
                  risks. You may request account closure at any time by
                  contacting our support team.
                </p>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="law" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>
                  12. International Compliance &amp; Dispute Resolution
                </h2>
                <p style={bodyTextStyle}>
                  Because SeaHomeNet operates globally, users and Companies are
                  responsible for complying with all applicable local, national,
                  and international laws in their jurisdiction. Any dispute
                  arising out of these Terms shall first be addressed in good
                  faith through written notice to SeaHomeNet. Mandatory consumer
                  protection rights under the laws of your country of residence
                  remain unaffected. We may update these Terms from time to
                  time; continued use after updates constitutes acceptance.
                </p>
              </section>

              <Divider style={{ margin: "24px 0", borderColor: "#f1f3f5" }} />

              <section id="contact" style={{ scrollMarginTop: 104 }}>
                <h2 style={sectionHeadingStyle}>13. Contact Information</h2>
                <p style={{ ...bodyTextStyle, marginBottom: 0 }}>
                  For questions regarding these Terms &amp; Conditions, legal
                  notices, or Facebook post edit/deletion requests, please
                  contact us at:{" "}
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

export default TermsPage;
