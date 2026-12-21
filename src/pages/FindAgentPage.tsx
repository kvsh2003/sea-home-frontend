import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar, Input, Select, Spin, Empty, Modal, Pagination } from 'antd';
import {
  SearchOutlined,
  EnvironmentOutlined,
  CheckCircleOutlined,
  StarFilled,
  MailOutlined,
  PhoneOutlined,
  HomeOutlined,
  CalendarOutlined,
  GlobalOutlined,
  TeamOutlined,
  ArrowRightOutlined,
  AppstoreOutlined,
  UnorderedListOutlined,
  FilterOutlined,
} from '@ant-design/icons';
import { API_BASE_URL } from '../config/api';
import { DEFAULT_USER_AVATAR, getUserAvatarUrl } from '../utils/imageUrl';

const { Option } = Select;

const DEFAULT_SPECIALTIES = [
  'Residential Rentals',
  'International Relocation',
  'Luxury Apartments',
  'Property Management',
];

const FindAgentPage: React.FC = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [partners, setPartners] = useState<any[]>([]);
  const [aptCounts, setAptCounts] = useState<Record<string, number>>({});
  const [searchText, setSearchText] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<string | undefined>(undefined);
  const [selectedLocation, setSelectedLocation] = useState<string | undefined>(undefined);
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | undefined>(undefined);
  const [selectedLanguage, setSelectedLanguage] = useState<string | undefined>(undefined);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [filterModalOpen, setFilterModalOpen] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const PAGE_SIZE = 15;
  const activeFilterCount = [selectedCountry, selectedLocation, selectedSpecialty, selectedLanguage].filter(Boolean).length;
  const [contactPartner, setContactPartner] = useState<any | null>(null);
  const [selectedSubAgent, setSelectedSubAgent] = useState<{ agent: any; company: any } | null>(null);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        setLoading(true);
        const [agentsRes, aptsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/users/agents`),
          fetch(`${API_BASE_URL}/apartments?limit=100`),
        ]);

        const agentsJson = await agentsRes.json().catch(() => ({ data: [] }));
        const list: any[] = Array.isArray(agentsJson?.data) ? agentsJson.data : [];

        const aptsJson = await aptsRes.json().catch(() => ({ data: [] }));
        const rawApts: any[] = Array.isArray(aptsJson?.data)
          ? aptsJson.data
          : Array.isArray(aptsJson?.apartments)
          ? aptsJson.apartments
          : Array.isArray(aptsJson)
          ? aptsJson
          : [];

        const counts: Record<string, number> = {};
        rawApts.forEach((apt) => {
          if (apt.status === 'draft' || apt.status === 'inactive') return;
          const compId =
            typeof apt.company === 'object'
              ? apt.company?._id || apt.company?.id
              : apt.company;
          const keys = new Set<string>();
          if (compId) keys.add(String(compId));
          if (apt.agentId) keys.add(String(apt.agentId));
          if (apt.userId) keys.add(String(apt.userId));
          if (apt.createdBy) keys.add(String(apt.createdBy));
          if (apt.contactEmail) keys.add(String(apt.contactEmail).toLowerCase());
          keys.forEach((k) => {
            counts[k] = (counts[k] || 0) + 1;
          });
        });

        if (active) {
          setPartners(list);
          setAptCounts(counts);
        }
      } catch (err) {
        console.error('Failed to load partners:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();
    return () => {
      active = false;
    };
  }, []);

  const enrichedPartners = useMemo(() => {
    return partners.map((p) => {
      const pf = p.portfolio || {};
      const id = String(p._id || p.id);
      const specs =
        Array.isArray(pf.specializations) && pf.specializations.length > 0
          ? pf.specializations
          : Array.isArray(p.specializations) && p.specializations.length > 0
          ? p.specializations
          : DEFAULT_SPECIALTIES.slice(0, 2);
      const langs =
        Array.isArray(p.languages) && p.languages.length > 0
          ? p.languages
          : ['English', 'Japanese'];
      const rawRating = Number(p.rating);
      const cleanRating = rawRating > 0 && rawRating <= 5 ? Number(rawRating.toFixed(1)) : 4.9;
      return {
        ...p,
        id,
        headline: pf.headline || 'Curated Residences & Global Real Estate',
        bio:
          pf.bio ||
          p.bio ||
          'Verified SeaHomeNet real estate partner providing transparent residential rentals, relocation support, and property management.',
        location: p.address || pf.location || 'Global',
        address: p.address || pf.location || '',
        country: p.country || '',
        subAgents: Array.isArray(p.subAgents) ? p.subAgents : [],
        yearsExperience: pf.yearsExperience ?? 5,
        specialties: specs,
        languages: langs,
        rating: cleanRating,
        apartmentsCount:
          aptCounts[id] ??
          (p.email ? aptCounts[String(p.email).toLowerCase()] : undefined) ??
          0,
      };
    });
  }, [partners, aptCounts]);

  const allCountries = useMemo(() => {
    const set = new Set<string>();
    enrichedPartners.forEach((p) => {
      if (p.country) set.add(String(p.country).trim());
      if (Array.isArray(p.subAgents)) {
        p.subAgents.forEach((sa: any) => {
          if (sa?.country) set.add(String(sa.country).trim());
        });
      }
    });
    return Array.from(set).sort();
  }, [enrichedPartners]);

  const allLocations = useMemo(
    () => Array.from(new Set(enrichedPartners.map((p) => p.location).filter(Boolean))).sort(),
    [enrichedPartners]
  );

  const allSpecialties = useMemo(() => {
    const set = new Set<string>(DEFAULT_SPECIALTIES);
    enrichedPartners.forEach((p) => p.specialties.forEach((s: string) => set.add(s)));
    return Array.from(set).sort();
  }, [enrichedPartners]);

  const allLanguages = useMemo(() => {
    const set = new Set<string>(['English', 'Japanese']);
    enrichedPartners.forEach((p) => {
      p.languages.forEach((l: string) => set.add(l));
      if (Array.isArray(p.subAgents)) {
        p.subAgents.forEach((sa: any) => {
          if (Array.isArray(sa.languageSkills)) {
            sa.languageSkills.forEach((ls: any) => { if (ls?.language) set.add(ls.language); });
          } else if (Array.isArray(sa.languages)) {
            sa.languages.forEach((l: string) => { if (l) set.add(l); });
          }
        });
      }
    });
    return Array.from(set).sort();
  }, [enrichedPartners]);

  const filteredPartners = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return enrichedPartners.filter((p) => {
      const subAgentsArr: any[] = Array.isArray(p.subAgents) ? p.subAgents : [];
      if (q) {
        const subHay = subAgentsArr
          .map((sa) => `${sa.name || ''} ${sa.position || ''} ${sa.country || ''}`)
          .join(' ');
        const hay = [p.name, p.headline, p.bio, p.location, p.country, subHay, ...p.specialties, ...p.languages]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedCountry) {
        const compMatches = String(p.country || '').toLowerCase() === selectedCountry.toLowerCase();
        const subMatches = subAgentsArr.some(
          (sa) => String(sa.country || '').toLowerCase() === selectedCountry.toLowerCase()
        );
        if (!compMatches && !subMatches) return false;
      }
      if (selectedLocation && p.location !== selectedLocation) return false;
      if (selectedSpecialty && !p.specialties.includes(selectedSpecialty)) return false;
      if (selectedLanguage) {
        const compHasLang = p.languages.includes(selectedLanguage);
        const subHasLang = subAgentsArr.some((sa) =>
          (Array.isArray(sa.languageSkills) && sa.languageSkills.some((ls: any) => ls?.language === selectedLanguage)) ||
          (Array.isArray(sa.languages) && sa.languages.includes(selectedLanguage))
        );
        if (!compHasLang && !subHasLang) return false;
      }
      return true;
    });
  }, [enrichedPartners, searchText, selectedCountry, selectedLocation, selectedSpecialty, selectedLanguage]);

  const clearFilters = () => {
    setSearchText('');
    setSelectedCountry(undefined);
    setSelectedLocation(undefined);
    setSelectedSpecialty(undefined);
    setSelectedLanguage(undefined);
  };

  return (
    <div style={{ background: '#ffffff', minHeight: '100vh', padding: '92px clamp(14px, 2vw, 28px) 64px', fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}>
      <div style={{ maxWidth: 1520, margin: '0 auto' }}>
        {/* SOLTERA Editorial Header + PropertyListPage-Style Right Pill Toolbar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 18, marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#6b7280', marginBottom: 8 }}>
              • VERIFIED PARTNERS
            </div>
            <h1 style={{ fontSize: 'clamp(28px, 3.8vw, 44px)', fontWeight: 700, color: '#0b0b0b', letterSpacing: '-0.03em', margin: '0 0 8px 0', lineHeight: 1.1 }}>
              Real Estate Companies &amp; Agents.
            </h1>
            <p style={{ fontSize: 14.5, color: '#6b7280', margin: 0, maxWidth: 560 }}>
              Connect directly with verified property owners, agencies, and relocation specialists worldwide.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <Input
              prefix={<SearchOutlined style={{ color: '#6b7280' }} />}
              placeholder="Search company, name, specialty..."
              value={searchText}
              onChange={(e) => { setSearchText(e.target.value); setCurrentPage(1); }}
              allowClear
              style={{
                borderRadius: 999,
                height: 40,
                width: 240,
                background: '#f7f7f7',
                border: '1px solid #e5e5e5',
              }}
            />
            <div style={{ display: 'inline-flex', background: '#f4f4f5', border: '1px solid #e5e7eb', borderRadius: 999, padding: 3 }}>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  height: 32,
                  padding: '0 12px',
                  borderRadius: 999,
                  border: 'none',
                  background: viewMode === 'list' ? '#0b0b0b' : 'transparent',
                  color: viewMode === 'list' ? '#ffffff' : '#52525b',
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <UnorderedListOutlined /> Table
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  height: 32,
                  padding: '0 12px',
                  borderRadius: 999,
                  border: 'none',
                  background: viewMode === 'grid' ? '#0b0b0b' : 'transparent',
                  color: viewMode === 'grid' ? '#ffffff' : '#52525b',
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <AppstoreOutlined /> Grid
              </button>
            </div>
            <button
              type="button"
              className="sol-pill-btn"
              onClick={() => setFilterModalOpen(true)}
              style={{ height: 40, padding: '4px 6px 4px 18px', fontSize: 13.5 }}
            >
              <span>
                <FilterOutlined style={{ marginRight: 6 }} />
                Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </span>
              <span className="sol-arrow-circle" style={{ width: 30, height: 30, fontSize: 13 }}>→</span>
            </button>
          </div>
        </div>

        {/* Results Count & Quick Clear */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
          <div style={{ fontSize: 13.5, fontWeight: 500, color: '#6b7280' }}>
            Showing <strong style={{ color: '#0b0b0b' }}>{filteredPartners.length}</strong> Verified Partner{filteredPartners.length === 1 ? '' : 's'}
          </div>
          {(searchText || activeFilterCount > 0) && (
            <button
              type="button"
              onClick={() => { clearFilters(); setCurrentPage(1); }}
              style={{
                height: 32,
                padding: '0 14px',
                borderRadius: 999,
                border: '1px solid #d4d4d8',
                background: '#ffffff',
                color: '#0b0b0b',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Clear All Filters ({activeFilterCount + (searchText ? 1 : 0)})
            </button>
          )}
        </div>

        {/* SOLTERA Partner Filters Modal (Matches PropertyListPage Filter Modal) */}
        <Modal
          wrapClassName="sol-modal"
          open={filterModalOpen}
          onCancel={() => setFilterModalOpen(false)}
          footer={null}
          width={760}
          centered
          title={
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.09em', textTransform: 'uppercase', color: '#6b7280', marginBottom: 4 }}>
                • PARTNER FILTERS
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#0b0b0b' }}>
                Filter Companies &amp; Agents
              </div>
            </div>
          }
        >
          <div style={{ paddingTop: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 14, background: '#f8f9fa', padding: 18, borderRadius: 18, border: '1px solid #ececec' }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Country</div>
                <Select
                  size="large"
                  placeholder="Any Country"
                  value={selectedCountry}
                  onChange={(v) => { setSelectedCountry(v || undefined); setCurrentPage(1); }}
                  allowClear
                  showSearch
                  style={{ width: '100%' }}
                >
                  {allCountries.map((c) => (
                    <Option key={c} value={c}>{c}</Option>
                  ))}
                </Select>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Location</div>
                <Select
                  size="large"
                  placeholder="Any Location"
                  value={selectedLocation}
                  onChange={(v) => { setSelectedLocation(v || undefined); setCurrentPage(1); }}
                  allowClear
                  showSearch
                  style={{ width: '100%' }}
                >
                  {allLocations.map((loc) => (
                    <Option key={loc} value={loc}>{loc}</Option>
                  ))}
                </Select>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Specialties</div>
                <Select
                  size="large"
                  placeholder="Any Specialty"
                  value={selectedSpecialty}
                  onChange={(v) => { setSelectedSpecialty(v || undefined); setCurrentPage(1); }}
                  allowClear
                  showSearch
                  style={{ width: '100%' }}
                >
                  {allSpecialties.map((sp) => (
                    <Option key={sp} value={sp}>{sp}</Option>
                  ))}
                </Select>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Languages</div>
                <Select
                  size="large"
                  placeholder="Any Language"
                  value={selectedLanguage}
                  onChange={(v) => { setSelectedLanguage(v || undefined); setCurrentPage(1); }}
                  allowClear
                  showSearch
                  style={{ width: '100%' }}
                >
                  {allLanguages.map((lang) => (
                    <Option key={lang} value={lang}>{lang}</Option>
                  ))}
                </Select>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, gap: 10 }}>
              <button
                type="button"
                onClick={() => { clearFilters(); setCurrentPage(1); }}
                style={{ height: 40, padding: '0 18px', borderRadius: 999, border: '1px solid #d4d4d8', background: '#ffffff', color: '#0b0b0b', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
              >
                Reset Filters
              </button>
              <button
                type="button"
                className="sol-pill-btn"
                onClick={() => setFilterModalOpen(false)}
                style={{ height: 40, padding: '4px 6px 4px 18px', fontSize: 13 }}
              >
                <span>Show {filteredPartners.length} Partners</span>
                <span className="sol-arrow-circle" style={{ width: 30, height: 30, fontSize: 13 }}>→</span>
              </button>
            </div>
          </div>
        </Modal>

        {/* Partner Cards Grid (SOLTERA Monochrome Design) */}
        {loading ? (
          <div style={{ padding: '64px 0', textAlign: 'center' }}>
            <Spin size="large" />
          </div>
        ) : filteredPartners.length === 0 ? (
          <div style={{ background: '#f7f7f7', border: '1px dashed #d4d4d4', borderRadius: 22, padding: 48, textAlign: 'center' }}>
            <Empty description="No matching companies or agents found" />
          </div>
        ) : (
          <>
            <style>{`
              .partner-card-hover {
                transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease, border-color 0.25s ease, background-color 0.25s ease;
              }
              .partner-card-hover:hover {
                transform: translateY(-5px);
                box-shadow: 0 18px 38px rgba(11, 11, 11, 0.08);
                border-color: #d4d4d4 !important;
                background-color: #ffffff !important;
              }
              .partner-btn-primary {
                transition: transform 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
              }
              .partner-btn-primary:hover {
                background-color: #ffffff !important;
                color: #0b0b0b !important;
                border: 1px solid #0b0b0b !important;
                transform: translateY(-1px);
                box-shadow: 0 8px 20px rgba(11, 11, 11, 0.12);
              }
              .partner-btn-secondary {
                transition: transform 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
              }
              .partner-btn-secondary:hover {
                border-color: #0b0b0b !important;
                background-color: #f4f4f5 !important;
                transform: translateY(-1px);
              }
            `}</style>
            {(() => {
              const safePage = Math.min(currentPage, Math.max(1, Math.ceil(filteredPartners.length / PAGE_SIZE)));
              const paginatedPartners = filteredPartners.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
              return (
                <>
                  {viewMode === 'list' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {paginatedPartners.map((partner) => {
                        const initials = String(partner.name || 'SH')
                          .split(' ')
                          .map((w: string) => w[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase();
                        return (
                          <div
                            key={partner.id}
                            className="partner-card-hover"
                            style={{
                              background: '#ffffff',
                              border: '1px solid #e5e7eb',
                              borderRadius: 18,
                              padding: '16px 18px',
                              display: 'flex',
                              flexWrap: 'wrap',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 16,
                            }}
                          >
                            {/* Left: Avatar + Name + Headline + Address */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: '1 1 280px', minWidth: 0 }}>
                              <Avatar
                                size={56}
                                src={partner.avatar ? getUserAvatarUrl({ avatar: partner.avatar }) : undefined}
                                style={{ background: '#0b0b0b', color: '#ffffff', fontWeight: 700, fontSize: 18, flexShrink: 0 }}
                              >
                                {initials}
                              </Avatar>
                              <div style={{ minWidth: 0, flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                  <span style={{ fontSize: 16.5, fontWeight: 700, color: '#0b0b0b' }}>{partner.name}</span>
                                  <CheckCircleOutlined style={{ color: '#0b0b0b', fontSize: 13 }} />
                                  <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: '#0b0b0b', color: '#ffffff', textTransform: 'uppercase' }}>
                                    {partner.role === 'company' ? 'Company' : 'Agent'}
                                  </span>
                                </div>
                                {partner.headline && (
                                  <div style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginTop: 2 }}>
                                    {partner.headline}
                                  </div>
                                )}
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4, fontSize: 12, color: '#6b7280' }}>
                                  {partner.location && (
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                      <EnvironmentOutlined style={{ color: '#0b0b0b' }} /> {partner.location}
                                    </span>
                                  )}
                                  <span><CalendarOutlined /> {partner.yearsExperience}+ yrs</span>
                                  <span><HomeOutlined /> {partner.apartmentsCount} Apartments</span>
                                </div>
                              </div>
                            </div>

                            {/* Right: Actions */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                              {Array.isArray(partner.subAgents) && partner.subAgents.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => navigate(`/agent/${partner.id}/sub-agents`)}
                                  style={{
                                    height: 38,
                                    padding: '0 14px',
                                    borderRadius: 999,
                                    border: '1px solid #d4d4d8',
                                    background: '#ffffff',
                                    color: '#0b0b0b',
                                    fontSize: 12.5,
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 6,
                                  }}
                                >
                                  <TeamOutlined /> Sub-Agents ({partner.subAgents.length})
                                </button>
                              )}
                              <button
                                type="button"
                                className="partner-btn-primary"
                                onClick={() => navigate(`/agent/${partner.id}`)}
                                style={{
                                  height: 38,
                                  padding: '0 18px',
                                  borderRadius: 999,
                                  border: 'none',
                                  background: '#0b0b0b',
                                  color: '#ffffff',
                                  fontSize: 12.5,
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                }}
                              >
                                View Portfolio →
                              </button>
                              <button
                                type="button"
                                className="partner-btn-secondary"
                                onClick={() => setContactPartner(partner)}
                                style={{
                                  height: 38,
                                  padding: '0 14px',
                                  borderRadius: 999,
                                  border: '1px solid #d4d4d8',
                                  background: '#ffffff',
                                  color: '#0b0b0b',
                                  fontSize: 12.5,
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                }}
                              >
                                Contact
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 290px), 1fr))', gap: 22 }}>
              {paginatedPartners.map((partner) => {
                const initials = String(partner.name || 'SH')
                  .split(' ')
                  .map((w: string) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();

                return (
                  <div
                    key={partner.id}
                    className="partner-card-hover"
                    style={{
                      background: '#f7f7f7',
                      border: '1px solid #ececec',
                      borderRadius: 24,
                      padding: 22,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 14,
                    }}
                  >
                  {/* Top Row: Logo + Name + Role + Rating */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <Avatar
                      size={60}
                      src={partner.avatar || undefined}
                      style={{
                        background: '#0b0b0b',
                        color: '#ffffff',
                        fontWeight: 700,
                        fontSize: 20,
                        flexShrink: 0,
                        border: '2px solid #ffffff',
                      }}
                    >
                      {initials}
                    </Avatar>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 17, fontWeight: 700, color: '#0b0b0b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {partner.name}
                        </span>
                        <CheckCircleOutlined style={{ fontSize: 14, color: '#111827' }} />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                        <span style={{ padding: '2px 9px', borderRadius: 999, background: '#0b0b0b', color: '#ffffff', fontSize: 10.5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          {partner.role === 'company' ? 'Company' : 'Agent'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Headline & Bio */}
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827', marginBottom: 4 }}>
                      {partner.headline}
                    </div>
                    <div
                      style={{
                        fontSize: 12.5,
                        color: '#6b7280',
                        lineHeight: 1.55,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {partner.bio}
                    </div>
                  </div>

                  {/* Clean Address Row */}
                  {partner.location && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 7,
                        padding: '7px 11px',
                        borderRadius: 12,
                        background: '#ffffff',
                        border: '1px solid #e5e5e5',
                        fontSize: 12,
                        lineHeight: 1.4,
                        color: '#374151',
                        fontWeight: 500,
                      }}
                    >
                      <EnvironmentOutlined style={{ fontSize: 12.5, color: '#0b0b0b', marginTop: 2, flexShrink: 0 }} />
                      <span style={{ wordBreak: 'break-word' }}>{partner.location}</span>
                    </div>
                  )}

                  {/* Metadata Pills */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 999, background: '#ffffff', border: '1px solid #e5e5e5', fontSize: 12, color: '#111827', fontWeight: 500 }}>
                      <CalendarOutlined style={{ fontSize: 11 }} /> {partner.yearsExperience}+ yrs
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 999, background: '#ffffff', border: '1px solid #e5e5e5', fontSize: 12, color: '#111827', fontWeight: 600 }}>
                      <HomeOutlined style={{ fontSize: 11 }} /> {partner.apartmentsCount} Apartment{partner.apartmentsCount === 1 ? '' : 's'}
                    </span>
                  </div>

                  {/* Specialties Pills */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {partner.specialties.slice(0, 3).map((spec: string) => (
                      <span
                        key={spec}
                        style={{
                          padding: '3px 9px',
                          borderRadius: 999,
                          background: '#efefef',
                          color: '#404040',
                          fontSize: 11.5,
                          fontWeight: 500,
                        }}
                      >
                        {spec}
                      </span>
                    ))}
                  </div>

                  {/* Find Sub-Agents Button (navigates to dedicated company sub-agents directory) */}
                  {Array.isArray(partner.subAgents) && partner.subAgents.length > 0 && (
                    <button
                      type="button"
                      onClick={() => navigate(`/agent/${partner.id}/sub-agents`)}
                      style={{
                        width: '100%',
                        height: 40,
                        borderRadius: 999,
                        border: '1px solid #d4d4d8',
                        background: '#ffffff',
                        color: '#0b0b0b',
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <TeamOutlined />
                      <span>Find Sub-Agents ({partner.subAgents.length})</span>
                      <ArrowRightOutlined style={{ fontSize: 11 }} />
                    </button>
                  )}

                  {/* SOLTERA Pill Action Buttons */}
                  <div style={{ display: 'flex', gap: 10, marginTop: 'auto', paddingTop: 12, borderTop: '1px solid #e8e8e8' }}>
                    <button
                      type="button"
                      className="partner-btn-primary"
                      onClick={() => navigate(`/agent/${partner.id}`)}
                      style={{
                        flex: 1,
                        height: 40,
                        borderRadius: 999,
                        border: 'none',
                        background: '#0b0b0b',
                        color: '#ffffff',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                      }}
                    >
                      <span>View Portfolio</span>
                      <span>→</span>
                    </button>
                    <button
                      type="button"
                      className="partner-btn-secondary"
                      onClick={() => setContactPartner(partner)}
                      style={{
                        height: 40,
                        padding: '0 18px',
                        borderRadius: 999,
                        border: '1px solid #d4d4d4',
                        background: '#ffffff',
                        color: '#0b0b0b',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Contact
                    </button>
                  </div>
                </div>
              );
            })}
            </div>
                  )}
                  {filteredPartners.length > PAGE_SIZE && (
                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: 28 }}>
                      <Pagination
                        current={safePage}
                        pageSize={PAGE_SIZE}
                        total={filteredPartners.length}
                        showSizeChanger={false}
                        showTotal={(total, range) => `Showing ${range[0]}–${range[1]} of ${total} partners`}
                        onChange={(page) => {
                          setCurrentPage(page);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      />
                    </div>
                  )}
                </>
              );
            })()}
          </>
        )}
      </div>

      {/* Contact Partner Modal */}
      <Modal
        wrapClassName="sol-modal"
        title={contactPartner ? `Contact ${contactPartner.name}` : 'Contact Partner'}
        open={!!contactPartner}
        onCancel={() => setContactPartner(null)}
        footer={null}
        centered
        width={440}
      >
        {contactPartner && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 6 }}>
            <div style={{ fontSize: 13, color: '#6b7280' }}>{contactPartner.headline} • {contactPartner.location}</div>
            {contactPartner.email && (
              <a
                href={`mailto:${contactPartner.email}`}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 12, border: '1px solid #e5e7eb', color: '#111827', fontWeight: 500, textDecoration: 'none' }}
              >
                <MailOutlined /> {contactPartner.email}
              </a>
            )}
            {contactPartner.phone && (
              <a
                href={`tel:${contactPartner.phone}`}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 12, border: '1px solid #e5e7eb', color: '#111827', fontWeight: 500, textDecoration: 'none' }}
              >
                <PhoneOutlined /> {contactPartner.phone}
              </a>
            )}
          </div>
        )}
      </Modal>
      {/* Selected Sub-Agent Full Details Modal */}
      <Modal
        wrapClassName="sol-modal"
        open={Boolean(selectedSubAgent)}
        onCancel={() => setSelectedSubAgent(null)}
        footer={null}
        width={580}
        title={
          selectedSubAgent && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img
                src={selectedSubAgent.agent.avatar ? getUserAvatarUrl(selectedSubAgent.agent) : DEFAULT_USER_AVATAR}
                alt={selectedSubAgent.agent.name}
                style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', border: '2px solid #e5e7eb' }}
              />
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#6b7280' }}>
                  SELECTED SUB-AGENT · {selectedSubAgent.company?.name}
                </div>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#0b0b0b' }}>
                  {selectedSubAgent.agent.name}
                </div>
                <div style={{ fontSize: 12.5, color: '#6b7280' }}>
                  {selectedSubAgent.agent.position || 'Sub-Agent'}
                </div>
              </div>
            </div>
          )
        }
      >
        {selectedSubAgent && (
          <div style={{ paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {selectedSubAgent.agent.bio && (
              <div style={{ background: '#f8f9fa', border: '1px solid #ececec', borderRadius: 14, padding: '12px 14px', fontSize: 13.5, color: '#374151', lineHeight: 1.6 }}>
                {selectedSubAgent.agent.bio}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 10 }}>
              {selectedSubAgent.agent.country && (
                <div style={{ background: '#fafafa', border: '1px solid #ececec', borderRadius: 12, padding: '10px 12px' }}>
                  <div style={{ fontSize: 10.5, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' }}>Country</div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: '#0b0b0b', marginTop: 2 }}>
                    <GlobalOutlined /> {selectedSubAgent.agent.country}
                  </div>
                </div>
              )}
              {selectedSubAgent.agent.address && (
                <div style={{ background: '#fafafa', border: '1px solid #ececec', borderRadius: 12, padding: '10px 12px' }}>
                  <div style={{ fontSize: 10.5, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' }}>Address</div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: '#0b0b0b', marginTop: 2 }}>
                    <EnvironmentOutlined /> {selectedSubAgent.agent.address}
                  </div>
                </div>
              )}
              {selectedSubAgent.agent.phone && (
                <div style={{ background: '#fafafa', border: '1px solid #ececec', borderRadius: 12, padding: '10px 12px' }}>
                  <div style={{ fontSize: 10.5, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' }}>Phone</div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: '#0b0b0b', marginTop: 2 }}>
                    <PhoneOutlined /> {selectedSubAgent.agent.phone}
                  </div>
                </div>
              )}
              {selectedSubAgent.agent.email && (
                <div style={{ background: '#fafafa', border: '1px solid #ececec', borderRadius: 12, padding: '10px 12px' }}>
                  <div style={{ fontSize: 10.5, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' }}>Email</div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: '#0b0b0b', marginTop: 2, wordBreak: 'break-all' }}>
                    <MailOutlined /> {selectedSubAgent.agent.email}
                  </div>
                </div>
              )}
            </div>

            {Array.isArray(selectedSubAgent.agent.languageSkills) && selectedSubAgent.agent.languageSkills.length > 0 && (
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
                  Languages &amp; Proficiency Levels
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {selectedSubAgent.agent.languageSkills.map((ls: any) => (
                    <span
                      key={`${ls.language}-${ls.level}`}
                      style={{
                        fontSize: 12.5,
                        fontWeight: 600,
                        padding: '5px 12px',
                        borderRadius: 999,
                        background: '#0b0b0b',
                        color: '#ffffff',
                      }}
                    >
                      {ls.language} · {ls.level}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {Array.isArray(selectedSubAgent.agent.specializations) && selectedSubAgent.agent.specializations.length > 0 && (
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
                  Specializations
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {selectedSubAgent.agent.specializations.map((sp: string) => (
                    <span
                      key={sp}
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        padding: '4px 10px',
                        borderRadius: 999,
                        background: '#f3f4f6',
                        color: '#111827',
                      }}
                    >
                      {sp}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, flexWrap: 'wrap', paddingTop: 12, borderTop: '1px solid #ececec' }}>
              {selectedSubAgent.agent.phone && (
                <a
                  href={`tel:${selectedSubAgent.agent.phone}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 38, padding: '0 16px', borderRadius: 999, border: '1px solid #d4d4d8', color: '#0b0b0b', fontWeight: 600, fontSize: 13, textDecoration: 'none' }}
                >
                  <PhoneOutlined /> Call
                </a>
              )}
              {selectedSubAgent.agent.email && (
                <a
                  href={`mailto:${selectedSubAgent.agent.email}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 38, padding: '0 16px', borderRadius: 999, border: '1px solid #d4d4d8', color: '#0b0b0b', fontWeight: 600, fontSize: 13, textDecoration: 'none' }}
                >
                  <MailOutlined /> Email
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  const cid = selectedSubAgent.company?.id;
                  setSelectedSubAgent(null);
                  if (cid) navigate(`/agent/${cid}`);
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 38, padding: '0 18px', borderRadius: 999, border: 'none', background: '#0b0b0b', color: '#ffffff', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
              >
                View Company Portfolio
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default FindAgentPage;
