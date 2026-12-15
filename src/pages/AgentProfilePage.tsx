import React, { useEffect, useState } from 'react';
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
import PropertyCard from '../components/property/PropertyCard';
import { Property } from '../types';

const DEFAULT_SPECIALIZATIONS = [
  'Residential Rentals',
  'International Relocation',
  'Luxury Apartments',
  'Property Management',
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

  useEffect(() => {
    let active = true;
    const loadPortfolio = async () => {
      try {
        setLoading(true);
        const [agentsRes, aptsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/users/agents`),
          fetch(`${API_BASE_URL}/apartments`),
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
          const compId = typeof apt.company === 'object' ? apt.company?._id : apt.company;
          return (
            String(compId || '') === String(id) ||
            String(apt.agentId || '') === String(id)
          );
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
  const location = pf.location || 'Tokyo, Japan';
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/find-agent')}
            style={{ borderRadius: 999, height: 36, padding: '0 16px', borderColor: '#e5e7eb', color: '#0a0a0a', fontWeight: 600 }}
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

        {/* Section 1: Creative Full-Width Black + Orange + White Gradient Hero */}
        <section
          style={{
            background:
              'radial-gradient(circle at 88% 18%, rgba(255, 255, 255, 0.92) 0%, rgba(255, 138, 76, 0.82) 26%, rgba(255, 85, 0, 0.92) 48%, rgba(18, 18, 18, 0.98) 76%, #080808 100%)',
            borderRadius: 28,
            padding: '32px clamp(22px, 3vw, 44px) 26px',
            color: '#ffffff',
            marginBottom: 36,
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 22px 54px rgba(10, 10, 10, 0.16)',
            border: '1px solid rgba(10, 10, 10, 0.08)',
          }}
        >
          {/* Decorative subtle geometric ring */}
          <div
            style={{
              position: 'absolute',
              top: -90,
              right: -70,
              width: 340,
              height: 340,
              borderRadius: '50%',
              border: '1px solid rgba(255, 255, 255, 0.35)',
              pointerEvents: 'none',
            }}
          />

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1.35fr) minmax(280px, 0.85fr)',
              gap: 'clamp(20px, 3vw, 40px)',
              alignItems: 'center',
              position: 'relative',
              zIndex: 1,
            }}
          >
            {/* Left Content */}
            <div>
              {/* Status & Trust Pills */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '5px 12px',
                    borderRadius: 999,
                    background: ACCENT_ORANGE,
                    color: '#ffffff',
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: '0.02em',
                  }}
                >
                  <CheckCircleOutlined /> Verified {profile.role === 'company' ? 'Real Estate Company' : 'Property Specialist'}
                </span>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '5px 12px',
                    borderRadius: 999,
                    background: '#ffffff',
                    color: '#0a0a0a',
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  ★ 4.9 Top Rated
                </span>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '5px 12px',
                    borderRadius: 999,
                    background: 'rgba(255,255,255,0.12)',
                    border: '1px solid rgba(255,255,255,0.22)',
                    color: '#ffffff',
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  Fast Response · &lt; 2h
                </span>
              </div>

              <h1
                style={{
                  fontSize: 'clamp(34px, 4.4vw, 56px)',
                  fontWeight: 800,
                  lineHeight: 1.03,
                  letterSpacing: '-0.035em',
                  color: '#ffffff',
                  margin: '0 0 10px 0',
                }}
              >
                {companyName}
              </h1>

              <div style={{ fontSize: 18, fontWeight: 600, color: '#ffe4d6', marginBottom: 10 }}>
                {headline}
              </div>

              <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.84)', lineHeight: 1.6, maxWidth: 640, margin: '0 0 18px 0' }}>
                {bio}
              </p>

              {/* Common Details Quick Info Strip */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 10,
                  marginBottom: 20,
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 12px',
                    borderRadius: 10,
                    background: 'rgba(10, 10, 10, 0.55)',
                    border: '1px solid rgba(255,255,255,0.16)',
                    fontSize: 12.5,
                    color: '#ffffff',
                    fontWeight: 500,
                  }}
                >
                  <EnvironmentOutlined style={{ color: '#ff8a50' }} /> {location}
                </span>
                {profile.email && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '6px 12px',
                      borderRadius: 10,
                      background: 'rgba(10, 10, 10, 0.55)',
                      border: '1px solid rgba(255,255,255,0.16)',
                      fontSize: 12.5,
                      color: '#ffffff',
                      fontWeight: 500,
                    }}
                  >
                    <MailOutlined style={{ color: '#ff8a50' }} /> {profile.email}
                  </span>
                )}
                {profile.phone && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '6px 12px',
                      borderRadius: 10,
                      background: 'rgba(10, 10, 10, 0.55)',
                      border: '1px solid rgba(255,255,255,0.16)',
                      fontSize: 12.5,
                      color: '#ffffff',
                      fontWeight: 500,
                    }}
                  >
                    <PhoneOutlined style={{ color: '#ff8a50' }} /> {profile.phone}
                  </span>
                )}
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 12px',
                    borderRadius: 10,
                    background: 'rgba(10, 10, 10, 0.55)',
                    border: '1px solid rgba(255,255,255,0.16)',
                    fontSize: 12.5,
                    color: '#ffffff',
                    fontWeight: 500,
                  }}
                >
                  <HomeOutlined style={{ color: '#ff8a50' }} /> Multilingual &amp; Visa-Friendly
                </span>
              </div>

              {/* Actions + Social Links Row */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => setContactOpen(true)}
                  style={{
                    height: 44,
                    padding: '0 7px 0 20px',
                    borderRadius: 999,
                    border: 'none',
                    background: '#ffffff',
                    color: '#0a0a0a',
                    fontSize: 13.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 10,
                    boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
                  }}
                >
                  <span>Contact Us</span>
                  <span
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: '50%',
                      background: ACCENT_ORANGE,
                      color: '#ffffff',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 14,
                    }}
                  >
                    →
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    document.getElementById('my-apartments-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  style={{
                    height: 44,
                    padding: '0 20px',
                    borderRadius: 999,
                    border: '1px solid rgba(255,255,255,0.34)',
                    background: 'rgba(10,10,10,0.65)',
                    backdropFilter: 'blur(8px)',
                    color: '#ffffff',
                    fontSize: 13.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  My Apartments ({apartments.length})
                </button>

                {socialLinks.length > 0 && (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginLeft: 4 }}>
                    {socialLinks.map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={s.label}
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: '50%',
                          background: 'rgba(10,10,10,0.55)',
                          border: '1px solid rgba(255,255,255,0.24)',
                          color: '#ffffff',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 15,
                        }}
                      >
                        {s.icon}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Framed Company Logo / Portrait with Floating Stat Chips */}
            <div style={{ display: 'flex', justifyContent: 'center', position: 'relative' }}>
              <div style={{ position: 'relative', width: '100%', maxWidth: 320 }}>
                <div
                  style={{
                    width: '100%',
                    aspectRatio: '1 / 1',
                    borderRadius: 26,
                    background: '#ffffff',
                    padding: 10,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    boxShadow: '0 24px 48px rgba(10, 10, 10, 0.28)',
                  }}
                >
                  {profile.avatar ? (
                    <img
                      src={profile.avatar}
                      alt={companyName}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 18, display: 'block' }}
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
                </div>

                {/* Floating Stat Chip 1 (Top Left - White) */}
                <div
                  style={{
                    position: 'absolute',
                    top: 16,
                    left: -18,
                    background: '#ffffff',
                    color: '#0a0a0a',
                    padding: '8px 14px',
                    borderRadius: 14,
                    boxShadow: '0 10px 26px rgba(10,10,10,0.18)',
                    border: '1px solid rgba(10,10,10,0.06)',
                  }}
                >
                  <div style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.1, color: ACCENT_ORANGE }}>
                    {yearsExperience}+ Yrs
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#52525b' }}>Experience</div>
                </div>

                {/* Floating Stat Chip 2 (Bottom Left - Black) */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: 16,
                    left: -14,
                    background: '#0a0a0a',
                    color: '#ffffff',
                    padding: '8px 14px',
                    borderRadius: 14,
                    boxShadow: '0 10px 26px rgba(10,10,10,0.28)',
                    border: '1px solid rgba(255,255,255,0.14)',
                  }}
                >
                  <div style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.1 }}>{apartments.length} Active</div>
                  <div style={{ fontSize: 11, fontWeight: 500, color: '#a1a1aa' }}>Apartments</div>
                </div>

                {/* Floating Stat Chip 3 (Bottom Right - Orange) */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: -10,
                    right: 14,
                    background: ACCENT_ORANGE,
                    color: '#ffffff',
                    padding: '8px 14px',
                    borderRadius: 14,
                    boxShadow: '0 10px 26px rgba(255,85,0,0.35)',
                  }}
                >
                  <div style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.1 }}>{successRate}%</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>Success Rate</div>
                </div>
              </div>
            </div>
          </div>

          {/* 4 Orange-Numbered Capability Pillars (#01 - #04) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 16,
              marginTop: 26,
              paddingTop: 18,
              borderTop: '1px solid rgba(255,255,255,0.2)',
              position: 'relative',
              zIndex: 1,
            }}
          >
            {pillars.map((pillar, idx) => (
              <div key={idx}>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#0a0a0a', background: '#ffffff', display: 'inline-block', padding: '1px 8px', borderRadius: 999, letterSpacing: '0.04em' }}>
                  #0{idx + 1}
                </div>
                <div style={{ fontSize: 14.5, fontWeight: 700, color: '#ffffff', marginTop: 6 }}>
                  {pillar}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2: "Behind the Agency" Editorial Split + Bento Color Stats */}
        <section style={{ marginBottom: 56 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 32, alignItems: 'end', marginBottom: 28 }}>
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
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
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 22 }}>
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 16 }}>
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
