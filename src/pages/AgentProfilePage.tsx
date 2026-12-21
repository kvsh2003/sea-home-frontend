import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Avatar, Button, Modal, Spin, Empty, message } from 'antd';
import {
  ArrowLeftOutlined,
  EnvironmentOutlined,
  MailOutlined,
  PhoneOutlined,
  GlobalOutlined,
  CheckCircleOutlined,
  InstagramOutlined,
  LinkedinOutlined,
  YoutubeOutlined,
  WhatsAppOutlined,
  HomeOutlined,
} from '@ant-design/icons';
import { API_BASE_URL } from '../config/api';
import { DEFAULT_USER_AVATAR, getUserAvatarUrl } from '../utils/imageUrl';
import PropertyCard from '../components/property/PropertyCard';
import { Property } from '../types';

const DEFAULT_SPECIALIZATIONS = [
  'Residential Rentals',
  'International Relocation',
  'Luxury Apartments',
  'Property Management',
];

const DEFAULT_SHOWCASE_IMAGES = [
  '/living-room-6479849_1280.jpg',
  '/home-2486092_1280.jpg',
  '/kobe-4975863_1280.jpg',
];

const ACCENT_ORANGE = '#FF5500';

const AgentProfilePage: React.FC = () => {
  const params = useParams<{ agentId?: string; id?: string }>();
  const id = params.agentId || params.id;
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any | null>(null);
  const [apartments, setApartments] = useState<Property[]>([]);
  const [contactOpen, setContactOpen] = useState(false);

  const showcasePhotos = useMemo(() => {
    const allPropImgs: string[] = [];
    apartments.forEach((apt: any) => {
      if (Array.isArray(apt.images)) {
        apt.images.forEach((img: string) => {
          if (img && typeof img === 'string' && !allPropImgs.includes(img)) {
            allPropImgs.push(img);
          }
        });
      }
    });
    // Shuffle property images to pick 3 random pictures
    const shuffled = [...allPropImgs];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const picked = shuffled.slice(0, 3);
    for (const fallback of DEFAULT_SHOWCASE_IMAGES) {
      if (picked.length >= 3) break;
      if (!picked.includes(fallback)) picked.push(fallback);
    }
    return picked;
  }, [apartments]);

  useEffect(() => {
    let active = true;
    const loadPortfolio = async () => {
      try {
        setLoading(true);
        const [agentsRes, aptsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/users/agents`),
          fetch(`${API_BASE_URL}/apartments?limit=100`),
        ]);

        const agentsJson = await agentsRes.json().catch(() => ({ data: [] }));
        const agentsList: any[] = Array.isArray(agentsJson?.data) ? agentsJson.data : [];
        const matched = agentsList.find((a) => String(a._id || a.id) === String(id)) || null;

        const aptsJson = await aptsRes.json().catch(() => ({ data: [] }));
        const rawApts: any[] = Array.isArray(aptsJson?.data)
          ? aptsJson.data
          : Array.isArray(aptsJson?.apartments)
          ? aptsJson.apartments
          : Array.isArray(aptsJson)
          ? aptsJson
          : [];

        const ownedApts = rawApts.filter((apt) => {
          if (apt.status === 'draft' || apt.status === 'inactive') return false;
          const compId =
            typeof apt.company === 'object'
              ? apt.company?._id || apt.company?.id
              : apt.company;
          const idMatch =
            String(compId || '') === String(id) ||
            String(apt.agentId || '') === String(id) ||
            String(apt.userId || '') === String(id) ||
            String(apt.createdBy || '') === String(id);
          const emailMatch =
            matched?.email &&
            apt.contactEmail &&
            String(apt.contactEmail).toLowerCase() === String(matched.email).toLowerCase();
          return idMatch || emailMatch;
        });

        const mappedProperties: Property[] = ownedApts.map((apt: any) => ({
          id: apt._id || apt.id,
          title: apt.title || 'Untitled Property',
          description: apt.description || apt.additionalDetails || '',
          price: Number(apt.rent) || 0,
          currency: apt.currency || 'JPY',
          propertyType: (apt.type || 'apartment').toLowerCase(),
          apartmentType: apt.layout || '',
          bedrooms: Number(apt.bedrooms) || 0,
          bathrooms: Number(apt.bathrooms) || 1,
          size: Number(apt.area) || 0,
          sizeUnit: apt.areaUnit || 'sqm',
          location: apt.propertyAddress || apt.location || '',
          city: apt.city || '',
          country: apt.countryCode || 'JP',
          images: Array.isArray(apt.images) ? apt.images : [],
          amenities: Array.isArray(apt.amenities) ? apt.amenities : [],
          available: apt.status === 'active',
          featured: Boolean(apt.isFeatured),
          agentName: matched?.name || apt.agentName || 'SeaHome Partner',
          company: matched
            ? {
                _id: matched._id,
                name: matched.name,
                avatar: matched.avatar,
                logo: matched.avatar,
              }
            : apt.company,
          companyLogo: matched?.avatar || apt.company?.logo || apt.company?.avatar || '',
          countryCode: apt.countryCode || 'JP',
          billingPeriod: apt.billingPeriod || 'month',
          listingPurpose: apt.listingPurpose || 'rent',
          units: Array.isArray(apt.units) ? apt.units : [],
          status: apt.status || 'active',
          furnished: Boolean(apt.furnished),
          visaFriendly: Boolean(apt.visaFriendly),
          petFriendly: Boolean(apt.petFriendly),
          noGuarantor: Boolean(apt.noGuarantor),
        } as any));

        if (active) {
          setProfile(matched);
          setApartments(mappedProperties);
        }
      } catch (err) {
        console.error('Error loading portfolio:', err);
        if (active) message.error('Could not load portfolio');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadPortfolio();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div style={{ minHeight: '75vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#ffffff' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div style={{ minHeight: '75vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 32, background: '#ffffff' }}>
        <Empty description="Company portfolio not found" />
        <Button type="primary" onClick={() => navigate('/find-agent')} style={{ marginTop: 16, borderRadius: 999, background: ACCENT_ORANGE, borderColor: ACCENT_ORANGE }}>
          ← Back to Partners
        </Button>
      </div>
    );
  }

  const pf = profile.portfolio || {};
  const companyName = profile.name || 'SeaHome Partner';
  const initials = companyName
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const headline = pf.headline || 'Curated Residences & Global Real Estate';
  const bio =
    pf.bio ||
    profile.bio ||
    `${companyName} is a verified SeaHomeNet real estate partner dedicated to helping international residents, families, and investors secure quality homes with transparent, end-to-end support.`;
  const location = profile.address || pf.location || 'Global';
  const yearsExperience = pf.yearsExperience ?? 5;
  const propertiesSold = pf.propertiesSold ?? Math.max(apartments.length * 10, 100);
  const successRate = pf.successRate ?? 98;
  const specializations: string[] =
    Array.isArray(pf.specializations) && pf.specializations.length > 0
      ? pf.specializations
      : Array.isArray(profile.specializations) && profile.specializations.length > 0
      ? profile.specializations
      : DEFAULT_SPECIALIZATIONS;

  const pillars = specializations.slice(0, 4);

  const socialLinks = [
    pf.website ? { label: 'Website', href: pf.website, icon: <GlobalOutlined /> } : null,
    pf.instagram ? { label: 'Instagram', href: pf.instagram, icon: <InstagramOutlined /> } : null,
    pf.linkedin ? { label: 'LinkedIn', href: pf.linkedin, icon: <LinkedinOutlined /> } : null,
    pf.youtube ? { label: 'YouTube', href: pf.youtube, icon: <YoutubeOutlined /> } : null,
    pf.whatsapp
      ? {
          label: 'WhatsApp',
          href: pf.whatsapp.startsWith('http') ? pf.whatsapp : `https://wa.me/${pf.whatsapp.replace(/[^0-9]/g, '')}`,
          icon: <WhatsAppOutlined />,
        }
      : null,
  ].filter(Boolean) as Array<{ label: string; href: string; icon: React.ReactNode }>;

  return (
    <div style={{ background: '#ffffff', minHeight: '100vh', padding: '82px clamp(14px, 2vw, 28px) 64px', fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}>
      <div style={{ maxWidth: 1520, margin: '0 auto' }}>
        {/* Top Action Strip */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/find-agent')}
            style={{ borderRadius: 999, height: 38, padding: '0 18px', borderColor: '#e5e7eb', color: '#0a0a0a', fontWeight: 600 }}
          >
            Back to Partners
          </Button>
          <button
            type="button"
            onClick={() => setContactOpen(true)}
            style={{
              height: 38,
              padding: '0 6px 0 18px',
              borderRadius: 999,
              border: 'none',
              background: ACCENT_ORANGE,
              color: '#ffffff',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              boxShadow: '0 8px 20px rgba(255, 85, 0, 0.28)',
            }}
          >
            <span>Get in Touch</span>
            <span
              style={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                background: '#ffffff',
                color: ACCENT_ORANGE,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              →
            </span>
          </button>
        </div>

        {/* Section 1: Minimal Editorial 3-Card Bento Hero (Reference Design) */}
        <section style={{ marginBottom: 56 }}>
          {/* Top Editorial Headline */}
          <div style={{ marginBottom: 28, textAlign: 'center', maxWidth: 960, marginLeft: 'auto', marginRight: 'auto' }}>
            <h1
              style={{
                fontSize: 'clamp(26px, 3.2vw, 44px)',
                fontWeight: 600,
                lineHeight: 1.16,
                letterSpacing: '-0.03em',
                color: '#0b0b0b',
                margin: 0,
              }}
            >
              {headline}{' '}
              <span style={{ color: '#6b7280', fontWeight: 500 }}>
                — guiding residents across {location} with verified apartments and transparent support.
              </span>
            </h1>
          </div>

          {/* 3-Column Bento Grid: Left Info Card | Center Company Logo Card | Right 3-Photo Stack Card */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))',
              gap: 18,
              alignItems: 'stretch',
            }}
          >
            {/* Card 1 (Left): Editorial Bio + 3 Mini Highlights + Contact Us & Arrow CTA */}
            <div
              style={{
                background: '#f7f7f7',
                border: '1px solid #efefef',
                borderRadius: 24,
                padding: 28,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 20,
                minHeight: 360,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    border: '1.5px solid #0b0b0b',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#0b0b0b',
                    fontSize: 16,
                  }}
                >
                  <CheckCircleOutlined />
                </span>
                {socialLinks.length > 0 && (
                  <div style={{ display: 'flex', gap: 6 }}>
                    {socialLinks.map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={s.label}
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: '50%',
                          background: '#ffffff',
                          border: '1px solid #e5e7eb',
                          color: '#0b0b0b',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 13,
                        }}
                      >
                        {s.icon}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <p style={{ fontSize: 14.5, color: '#18181b', lineHeight: 1.65, margin: '0 0 14px 0' }}>
                  {bio}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5, color: '#52525b' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <EnvironmentOutlined style={{ color: '#0b0b0b' }} /> {location}
                  </div>
                  {profile.email && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <MailOutlined style={{ color: '#0b0b0b' }} /> {profile.email}
                    </div>
                  )}
                  {profile.phone && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <PhoneOutlined style={{ color: '#0b0b0b' }} /> {profile.phone}
                    </div>
                  )}
                </div>
              </div>

              {/* 3 Mini Icon+Label Highlights */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: 10,
                  paddingTop: 12,
                  borderTop: '1px solid #e8e8e8',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#18181b', fontWeight: 500, lineHeight: 1.25 }}>
                  <CheckCircleOutlined style={{ fontSize: 14, flexShrink: 0 }} />
                  <span>Verified Partner</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#18181b', fontWeight: 500, lineHeight: 1.25 }}>
                  <HomeOutlined style={{ fontSize: 14, flexShrink: 0 }} />
                  <span>Visa Friendly</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#18181b', fontWeight: 500, lineHeight: 1.25 }}>
                  <GlobalOutlined style={{ fontSize: 14, flexShrink: 0 }} />
                  <span>{pillars[0] || 'Full Support'}</span>
                </div>
              </div>

              {/* Bottom Pill CTA + Circular Arrow Button */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => setContactOpen(true)}
                  style={{
                    height: 44,
                    padding: '0 28px',
                    borderRadius: 999,
                    border: 'none',
                    background: '#0b0b0b',
                    color: '#ffffff',
                    fontSize: 13.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Contact Us
                </button>
                <button
                  type="button"
                  title="View My Apartments"
                  onClick={() => {
                    document.getElementById('my-apartments-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    border: 'none',
                    background: '#0b0b0b',
                    color: '#ffffff',
                    fontSize: 16,
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  ↗
                </button>
              </div>
            </div>

            {/* Card 2 (Center): Full-Bleed Company Logo / Portrait Card */}
            <div
              style={{
                borderRadius: 24,
                overflow: 'hidden',
                position: 'relative',
                minHeight: 360,
                background: '#111827',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {profile.avatar ? (
                <img
                  src={profile.avatar}
                  alt={companyName}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', position: 'absolute', inset: 0 }}
                />
              ) : (
                <div
                  style={{
                    width: 140,
                    height: 140,
                    borderRadius: '50%',
                    background: ACCENT_ORANGE,
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 48,
                    fontWeight: 800,
                  }}
                >
                  {initials}
                </div>
              )}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.05) 45%, rgba(0,0,0,0.45) 100%)',
                  pointerEvents: 'none',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: 22,
                  left: 24,
                  right: 24,
                  color: '#ffffff',
                  fontSize: 'clamp(22px, 2.2vw, 30px)',
                  fontWeight: 600,
                  letterSpacing: '-0.02em',
                  lineHeight: 1.15,
                  textShadow: '0 2px 12px rgba(0,0,0,0.28)',
                }}
              >
                {companyName}
              </div>
              <div
                style={{
                  position: 'absolute',
                  bottom: 18,
                  left: 22,
                  padding: '5px 12px',
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.18)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255,255,255,0.28)',
                  color: '#ffffff',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                {profile.role === 'company' ? 'Verified Real Estate Company' : 'Verified Property Specialist'}
              </div>
            </div>

            {/* Card 3 (Right): 3 Fanned Random Property Images (with Default Fallbacks) */}
            <div
              style={{
                background: '#f7f7f7',
                border: '1px solid #efefef',
                borderRadius: 24,
                padding: 28,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: 360,
                overflow: 'hidden',
              }}
            >
              {/* Fanned 3-Photo Stack */}
              <div
                style={{
                  position: 'relative',
                  height: 215,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: 8,
                }}
              >
                {/* Left tilted photo */}
                <div
                  style={{
                    width: 112,
                    height: 132,
                    borderRadius: 16,
                    overflow: 'hidden',
                    border: '3px solid #ffffff',
                    boxShadow: '0 10px 24px rgba(0,0,0,0.12)',
                    transform: 'translateX(-82px) translateY(14px) rotate(-6deg)',
                    position: 'absolute',
                    zIndex: 1,
                    background: '#e5e7eb',
                  }}
                >
                  <img
                    src={showcasePhotos[0]}
                    alt="Property showcase 1"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                </div>

                {/* Center featured photo */}
                <div
                  style={{
                    width: 124,
                    height: 146,
                    borderRadius: 18,
                    overflow: 'hidden',
                    border: '3px solid #ffffff',
                    boxShadow: '0 14px 30px rgba(0,0,0,0.16)',
                    transform: 'translateY(4px) rotate(-4deg)',
                    position: 'absolute',
                    zIndex: 2,
                    background: '#e5e7eb',
                  }}
                >
                  <img
                    src={showcasePhotos[1]}
                    alt="Property showcase 2"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                </div>

                {/* Right tilted photo */}
                <div
                  style={{
                    width: 118,
                    height: 136,
                    borderRadius: 16,
                    overflow: 'hidden',
                    border: '3px solid #ffffff',
                    boxShadow: '0 14px 28px rgba(0,0,0,0.15)',
                    transform: 'translateX(84px) translateY(-12px) rotate(14deg)',
                    position: 'absolute',
                    zIndex: 3,
                    background: '#e5e7eb',
                  }}
                >
                  <img
                    src={showcasePhotos[2]}
                    alt="Property showcase 3"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                </div>
              </div>

              {/* Bottom Caption */}
              <div style={{ marginTop: 12 }}>
                <p style={{ fontSize: 14, color: '#18181b', lineHeight: 1.55, margin: 0, fontWeight: 500 }}>
                  Featured spaces and residences curated by {companyName} in {location}.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Centered 4-Stat Minimal Numbers Strip */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: 20,
              maxWidth: 820,
              margin: '38px auto 0',
              textAlign: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: 'clamp(28px, 3vw, 40px)', fontWeight: 600, color: '#0b0b0b', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
                {yearsExperience}+
              </div>
              <div style={{ fontSize: 13, color: '#6b7280', marginTop: 6 }}>years of experience</div>
            </div>
            <div>
              <div style={{ fontSize: 'clamp(28px, 3vw, 40px)', fontWeight: 600, color: '#0b0b0b', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
                {propertiesSold}+
              </div>
              <div style={{ fontSize: 13, color: '#6b7280', marginTop: 6 }}>properties placed</div>
            </div>
            <div>
              <div style={{ fontSize: 'clamp(28px, 3vw, 40px)', fontWeight: 600, color: '#0b0b0b', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
                {apartments.length}
              </div>
              <div style={{ fontSize: 13, color: '#6b7280', marginTop: 6 }}>active apartments</div>
            </div>
            <div>
              <div style={{ fontSize: 'clamp(28px, 3vw, 40px)', fontWeight: 600, color: '#0b0b0b', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
                {successRate}%
              </div>
              <div style={{ fontSize: 13, color: '#6b7280', marginTop: 6 }}>success rate</div>
            </div>
          </div>
        </section>

        {/* Company Sub-Agents / Team Section */}
        {Array.isArray(profile?.subAgents) && profile.subAgents.length > 0 && (
          <section style={{ marginBottom: 56 }}>
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: ACCENT_ORANGE, marginBottom: 6 }}>
                Our Team
              </div>
              <h2 style={{ fontSize: 'clamp(24px, 3vw, 34px)', fontWeight: 800, color: '#0b0b0b', letterSpacing: '-0.03em', margin: 0 }}>
                Company Sub-Agents ({profile.subAgents.length})
              </h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 290px), 1fr))', gap: 16 }}>
              {profile.subAgents.map((sa: any) => (
                <div
                  key={sa._id}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #ececec',
                    borderRadius: 20,
                    padding: '18px 20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <img
                      src={sa.avatar ? getUserAvatarUrl(sa) : DEFAULT_USER_AVATAR}
                      alt={sa.name}
                      style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', border: '2px solid #f0f0f0', flexShrink: 0 }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 16, fontWeight: 700, color: '#0b0b0b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {sa.name}
                      </div>
                      <div style={{ fontSize: 12.5, color: '#6b7280' }}>
                        {sa.position || 'Sub-Agent'}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5, color: '#374151', paddingTop: 10, borderTop: '1px solid #f4f4f5' }}>
                    {sa.country && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <GlobalOutlined style={{ color: ACCENT_ORANGE }} />
                        <span style={{ fontWeight: 600 }}>{sa.country}</span>
                      </div>
                    )}
                    {sa.address && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <EnvironmentOutlined style={{ color: '#6b7280' }} />
                        <span>{sa.address}</span>
                      </div>
                    )}
                    {sa.phone && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <PhoneOutlined style={{ color: '#6b7280' }} />
                        <span>{sa.phone}</span>
                      </div>
                    )}
                    {sa.email && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <MailOutlined style={{ color: '#6b7280' }} />
                        <span style={{ wordBreak: 'break-all' }}>{sa.email}</span>
                      </div>
                    )}
                  </div>

                  {sa.bio && (
                    <div style={{ fontSize: 12.5, color: '#4b5563', lineHeight: 1.5 }}>
                      {sa.bio}
                    </div>
                  )}

                  {Array.isArray(sa.languageSkills) && sa.languageSkills.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {sa.languageSkills.map((ls: any) => (
                        <span
                          key={`${ls.language}-${ls.level}`}
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            padding: '3px 9px',
                            borderRadius: 999,
                            background: '#0b0b0b',
                            color: '#ffffff',
                          }}
                        >
                          {ls.language} · {ls.level}
                        </span>
                      ))}
                    </div>
                  )}

                  {Array.isArray(sa.specializations) && sa.specializations.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                      {sa.specializations.map((sp: string) => (
                        <span
                          key={sp}
                          style={{
                            fontSize: 11,
                            fontWeight: 500,
                            padding: '2px 8px',
                            borderRadius: 999,
                            background: '#f3f4f6',
                            color: '#374151',
                          }}
                        >
                          {sp}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section 2: "Behind the Agency" Editorial Split + Bento Color Stats */}
        <section style={{ marginBottom: 56 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 32, alignItems: 'end', marginBottom: 28 }}>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: ACCENT_ORANGE, marginBottom: 8 }}>
                Behind the Agency
              </div>
              <h2 style={{ fontSize: 'clamp(28px, 3.6vw, 42px)', fontWeight: 800, color: '#0b0b0b', letterSpacing: '-0.03em', margin: 0, lineHeight: 1.1 }}>
                Shaping Experiences That Make Living Simpler
              </h2>
            </div>
            <div>
              <p style={{ fontSize: 14.5, color: '#4b5563', lineHeight: 1.7, margin: '0 0 16px 0' }}>
                {bio}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 13, color: '#111827', fontWeight: 500 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <EnvironmentOutlined style={{ color: ACCENT_ORANGE }} /> {location}
                </span>
                {profile.email && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <MailOutlined style={{ color: ACCENT_ORANGE }} /> {profile.email}
                  </span>
                )}
                {profile.phone && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <PhoneOutlined style={{ color: ACCENT_ORANGE }} /> {profile.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* 4 Folioblox Color Bento Stat Cards (Signature Orange + Obsidian + Crisp White) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 16, marginBottom: 24 }}>
            <div style={{ background: ACCENT_ORANGE, color: '#ffffff', borderRadius: 22, padding: '26px 24px', boxShadow: '0 14px 32px rgba(255, 85, 0, 0.22)' }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, opacity: 0.85, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                EXPERIENCE
              </div>
              <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: '-0.03em', marginTop: 10, lineHeight: 1 }}>
                {yearsExperience}+
              </div>
              <div style={{ fontSize: 13, opacity: 0.9, marginTop: 8 }}>Years in Real Estate</div>
            </div>

            <div style={{ background: '#0e1117', color: '#ffffff', borderRadius: 22, padding: '26px 24px', boxShadow: '0 14px 32px rgba(14, 17, 23, 0.14)' }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#ff8a50', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                LIVE PORTFOLIO
              </div>
              <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: '-0.03em', marginTop: 10, lineHeight: 1 }}>
                {apartments.length}
              </div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 8 }}>My Apartments</div>
            </div>

            <div style={{ background: '#f6f7f9', border: '1px solid #eceef2', color: '#0b0b0b', borderRadius: 22, padding: '26px 24px' }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: ACCENT_ORANGE, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                TRACK RECORD
              </div>
              <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: '-0.03em', marginTop: 10, lineHeight: 1 }}>
                {propertiesSold}+
              </div>
              <div style={{ fontSize: 13, color: '#6b7280', marginTop: 8 }}>Properties Placed</div>
            </div>

            <div style={{ background: 'linear-gradient(135deg, #0f3d56 0%, #1d6b87 100%)', color: '#ffffff', borderRadius: 22, padding: '26px 24px' }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#a5e3f7', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                CLIENT TRUST
              </div>
              <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: '-0.03em', marginTop: 10, lineHeight: 1 }}>
                {successRate}%
              </div>
              <div style={{ fontSize: 13, opacity: 0.9, marginTop: 8 }}>Success Rate</div>
            </div>
          </div>

          {/* Specializations Strip */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: '#111827', marginRight: 6 }}>Specializations:</span>
            {specializations.map((spec) => (
              <span
                key={spec}
                style={{
                  padding: '6px 14px',
                  borderRadius: 999,
                  background: '#fff4ef',
                  border: '1px solid #ffd5c2',
                  color: '#c23d00',
                  fontSize: 12.5,
                  fontWeight: 600,
                }}
              >
                {spec}
              </span>
            ))}
          </div>
        </section>

        {/* Section 3: My Apartments Showcase */}
        <section id="my-apartments-section" style={{ marginBottom: 56 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: ACCENT_ORANGE, marginBottom: 6 }}>
                Featured Portfolio
              </div>
              <h2 style={{ fontSize: 'clamp(28px, 3.2vw, 38px)', fontWeight: 800, color: '#0b0b0b', letterSpacing: '-0.03em', margin: 0 }}>
                My Apartments
              </h2>
            </div>
            <span style={{ padding: '6px 14px', borderRadius: 999, background: '#0e1117', color: '#ffffff', fontSize: 12.5, fontWeight: 600 }}>
              {apartments.length} Active Listing{apartments.length === 1 ? '' : 's'}
            </span>
          </div>

          {apartments.length === 0 ? (
            <div style={{ background: '#f7f7f7', border: '1px dashed #d4d4d4', borderRadius: 22, padding: '48px 24px', textAlign: 'center', color: '#6b7280' }}>
              <HomeOutlined style={{ fontSize: 32, color: ACCENT_ORANGE, marginBottom: 10 }} />
              <div style={{ fontSize: 15, fontWeight: 600, color: '#111827' }}>No active apartments listed yet</div>
              <div style={{ fontSize: 13, marginTop: 4 }}>Contact {companyName} directly for upcoming availability.</div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: 22 }}>
              {apartments.map((prop) => (
                <PropertyCard key={prop.id} property={prop as any} />
              ))}
            </div>
          )}
        </section>

        {/* Section 4: Step-by-Step Process Footer (Folioblox Style) */}
        <section
          style={{
            background: '#f6f7f9',
            border: '1px solid #eceef2',
            borderRadius: 26,
            padding: '32px 34px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: ACCENT_ORANGE, marginBottom: 4 }}>
                Step-by-Step
              </div>
              <h3 style={{ fontSize: 24, fontWeight: 800, color: '#0b0b0b', margin: 0, letterSpacing: '-0.02em' }}>
                Our Process, Step by Step
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              style={{
                height: 42,
                padding: '0 20px',
                borderRadius: 999,
                border: 'none',
                background: ACCENT_ORANGE,
                color: '#ffffff',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Start Your Search →
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: 16 }}>
            {[
              { step: '01', title: 'Discovery & Inquiry', desc: 'Share your preferred location, budget, and move-in timeline.' },
              { step: '02', title: 'Curated Matching', desc: 'We shortlist verified apartments tailored to your lifestyle.' },
              { step: '03', title: 'Tour & Application', desc: 'Schedule a visit and complete paperwork with full support.' },
              { step: '04', title: 'Smooth Move-In', desc: 'Receive your keys and settle into your new residence effortlessly.' },
            ].map((item) => (
              <div key={item.step} style={{ background: '#ffffff', borderRadius: 18, padding: 18, border: '1px solid #eceef2' }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: ACCENT_ORANGE, marginBottom: 6 }}>#{item.step}</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#0b0b0b', marginBottom: 6 }}>{item.title}</div>
                <div style={{ fontSize: 12.5, color: '#6b7280', lineHeight: 1.55 }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Contact Modal */}
      <Modal
        wrapClassName="sol-modal"
        title={`Contact ${companyName}`}
        open={contactOpen}
        onCancel={() => setContactOpen(false)}
        footer={null}
        centered
        width={460}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, background: '#fafafa', border: '1px solid #eceef2' }}>
            <Avatar size={48} src={profile.avatar || undefined} style={{ background: ACCENT_ORANGE, color: '#ffffff', fontWeight: 700 }}>
              {initials}
            </Avatar>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: '#111827' }}>{companyName}</div>
              <div style={{ fontSize: 12.5, color: '#6b7280' }}>{location}</div>
            </div>
          </div>
          {profile.email && (
            <a
              href={`mailto:${profile.email}`}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 12, border: '1px solid #e5e7eb', color: '#111827', fontWeight: 500, textDecoration: 'none' }}
            >
              <MailOutlined style={{ color: ACCENT_ORANGE }} /> {profile.email}
            </a>
          )}
          {profile.phone && (
            <a
              href={`tel:${profile.phone}`}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 12, border: '1px solid #e5e7eb', color: '#111827', fontWeight: 500, textDecoration: 'none' }}
            >
              <PhoneOutlined style={{ color: ACCENT_ORANGE }} /> {profile.phone}
            </a>
          )}
          {pf.website && (
            <a
              href={pf.website}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 12, border: '1px solid #e5e7eb', color: '#111827', fontWeight: 500, textDecoration: 'none' }}
            >
              <GlobalOutlined style={{ color: ACCENT_ORANGE }} /> {pf.website}
            </a>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default AgentProfilePage;
