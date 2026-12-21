import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Input, Select, Spin, Empty, Modal } from 'antd';
import {
  ArrowLeftOutlined,
  SearchOutlined,
  GlobalOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  MailOutlined,
  TeamOutlined,
  SafetyCertificateOutlined,
  TranslationOutlined,
  ClearOutlined,
  CheckCircleFilled,
  ArrowRightOutlined,
} from '@ant-design/icons';
import { API_BASE_URL } from '../config/api';
import { DEFAULT_USER_AVATAR, getUserAvatarUrl } from '../utils/imageUrl';

interface LanguageSkill {
  language: string;
  level: string;
}

interface SubAgentItem {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  country?: string;
  position?: string;
  bio?: string;
  avatar?: string;
  languages?: string[];
  languageSkills?: LanguageSkill[];
  specializations?: string[];
}

interface CompanyInfo {
  id: string;
  name: string;
  companyName?: string;
  logo?: string;
  location?: string;
  country?: string;
  phone?: string;
  email?: string;
  bio?: string;
  subAgents: SubAgentItem[];
}

const CompanySubAgentsPage: React.FC = () => {
  const { agentId } = useParams<{ agentId: string }>();
  const navigate = useNavigate();

  const [company, setCompany] = useState<CompanyInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  // Filter states
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCountry, setSelectedCountry] = useState<string | undefined>(undefined);
  const [selectedLanguage, setSelectedLanguage] = useState<string | undefined>(undefined);
  const [selectedLevel, setSelectedLevel] = useState<string | undefined>(undefined);
  const [selectedSpec, setSelectedSpec] = useState<string | undefined>(undefined);

  // Selected sub-agent modal
  const [selectedSubAgent, setSelectedSubAgent] = useState<SubAgentItem | null>(null);

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await fetch(`${API_BASE_URL}/users/agents`);
        if (!response.ok) {
          throw new Error('Failed to load company sub-agents.');
        }
        const json = await response.json();
        const list = json?.data || json || [];
        const found = Array.isArray(list)
          ? list.find((item: any) => String(item._id || item.id) === String(agentId))
          : null;

        if (!found) {
          setError('Company not found.');
          setCompany(null);
          return;
        }

        setCompany({
          id: found._id || found.id,
          name: found.companyName || found.name || 'Partner Company',
          companyName: found.companyName,
          logo: found.avatar || found.profileImage || '',
          location: found.address || found.location || '',
          country: found.country || '',
          phone: found.phone || '',
          email: found.email || '',
          bio: found.bio || found.description || '',
          subAgents: Array.isArray(found.subAgents) ? found.subAgents : [],
        });
      } catch (err: any) {
        setError(err?.response?.data?.message || 'Failed to load company sub-agents.');
      } finally {
        setLoading(false);
      }
    };

    if (agentId) {
      fetchCompany();
    }
  }, [agentId]);

  const subAgents = useMemo(() => company?.subAgents || [], [company]);

  // Dynamic filter options derived from this company's sub-agents
  const countryOptions = useMemo(() => {
    const set = new Set<string>();
    subAgents.forEach((sa) => {
      if (sa.country && sa.country.trim()) set.add(sa.country.trim());
    });
    return Array.from(set).sort();
  }, [subAgents]);

  const languageOptions = useMemo(() => {
    const set = new Set<string>();
    subAgents.forEach((sa) => {
      (sa.languageSkills || []).forEach((ls) => {
        if (ls.language && ls.language.trim()) set.add(ls.language.trim());
      });
      (sa.languages || []).forEach((l) => {
        if (l && l.trim()) set.add(l.trim());
      });
    });
    return Array.from(set).sort();
  }, [subAgents]);

  const levelOptions = useMemo(() => {
    const set = new Set<string>();
    subAgents.forEach((sa) => {
      (sa.languageSkills || []).forEach((ls) => {
        if (ls.level && ls.level.trim()) set.add(ls.level.trim());
      });
    });
    return Array.from(set).sort();
  }, [subAgents]);

  const specOptions = useMemo(() => {
    const set = new Set<string>();
    subAgents.forEach((sa) => {
      (sa.specializations || []).forEach((sp) => {
        if (sp && sp.trim()) set.add(sp.trim());
      });
    });
    return Array.from(set).sort();
  }, [subAgents]);

  const filteredSubAgents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return subAgents.filter((sa) => {
      if (q) {
        const hay = [
          sa.name,
          sa.position,
          sa.bio,
          sa.email,
          sa.phone,
          sa.address,
          sa.country,
          ...(sa.specializations || []),
          ...(sa.languages || []),
          ...(sa.languageSkills || []).map((ls) => `${ls.language} ${ls.level}`),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (selectedCountry) {
        if ((sa.country || '').trim().toLowerCase() !== selectedCountry.toLowerCase()) return false;
      }

      if (selectedLanguage && selectedLevel) {
        const matchBoth = (sa.languageSkills || []).some(
          (ls) =>
            ls.language.trim().toLowerCase() === selectedLanguage.toLowerCase() &&
            ls.level.trim().toLowerCase() === selectedLevel.toLowerCase()
        );
        if (!matchBoth) return false;
      } else if (selectedLanguage) {
        const hasSkill = (sa.languageSkills || []).some(
          (ls) => ls.language.trim().toLowerCase() === selectedLanguage.toLowerCase()
        );
        const hasPlain = (sa.languages || []).some(
          (l) => l.trim().toLowerCase() === selectedLanguage.toLowerCase()
        );
        if (!hasSkill && !hasPlain) return false;
      } else if (selectedLevel) {
        const hasLevel = (sa.languageSkills || []).some(
          (ls) => ls.level.trim().toLowerCase() === selectedLevel.toLowerCase()
        );
        if (!hasLevel) return false;
      }

      if (selectedSpec) {
        const hasSpec = (sa.specializations || []).some(
          (sp) => sp.trim().toLowerCase() === selectedSpec.toLowerCase()
        );
        if (!hasSpec) return false;
      }

      return true;
    });
  }, [subAgents, searchQuery, selectedCountry, selectedLanguage, selectedLevel, selectedSpec]);

  const hasActiveFilters = Boolean(
    searchQuery.trim() || selectedCountry || selectedLanguage || selectedLevel || selectedSpec
  );

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCountry(undefined);
    setSelectedLanguage(undefined);
    setSelectedLevel(undefined);
    setSelectedSpec(undefined);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#ffffff', padding: '96px 24px 72px' }}>
      <div style={{ width: '100%', margin: '0 auto' }}>
        {/* Top Back Navigation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
          <button
            type="button"
            onClick={() => navigate('/agents')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              height: 40,
              padding: '0 18px',
              borderRadius: 999,
              border: '1px solid #d4d4d8',
              background: '#ffffff',
              color: '#0b0b0b',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <ArrowLeftOutlined />
            <span>Back to Find Agents</span>
          </button>

          {company && (
            <button
              type="button"
              onClick={() => navigate(`/agent/${company.id}`)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                height: 40,
                padding: '0 20px',
                borderRadius: 999,
                border: '1px solid #0b0b0b',
                background: '#0b0b0b',
                color: '#ffffff',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <span>View Company Portfolio</span>
              <ArrowRightOutlined />
            </button>
          )}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '96px 0' }}>
            <Spin size="large" />
            <div style={{ marginTop: 14, color: '#6b7280', fontSize: 14 }}>Loading sub-agents...</div>
          </div>
        ) : error || !company ? (
          <div style={{ background: '#ffffff', borderRadius: 24, padding: '64px 24px', textAlign: 'center', border: '1px solid #ececec' }}>
            <Empty description={error || 'Company not found'} />
          </div>
        ) : (
          <>
            {/* Dark SOLTERA Hero Banner */}
            <div
              style={{
                background: '#0b0b0b',
                color: '#ffffff',
                borderRadius: 28,
                padding: '28px 32px',
                marginBottom: 22,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 20,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 18, minWidth: 0 }}>
                <img
                  src={company.logo ? getUserAvatarUrl({ avatar: company.logo }) : DEFAULT_USER_AVATAR}
                  alt={company.name}
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: 18,
                    objectFit: 'cover',
                    border: '2px solid rgba(255,255,255,0.18)',
                    background: '#18181b',
                    flexShrink: 0,
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.62)', marginBottom: 6 }}>
                    <TeamOutlined />
                    <span>VERIFIED COMPANY SUB-AGENTS</span>
                  </div>
                  <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: '#ffffff', letterSpacing: '-0.025em', lineHeight: 1.2 }}>
                    {company.name}
                  </h1>
                  {company.location && (
                    <div style={{ marginTop: 6, fontSize: 13.5, color: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <EnvironmentOutlined />
                      <span>{company.location}</span>
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 16, padding: '12px 20px', minWidth: 112 }}>
                  <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Total Team</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: '#ffffff', lineHeight: 1.2, marginTop: 2 }}>{subAgents.length}</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 16, padding: '12px 20px', minWidth: 112 }}>
                  <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Showing</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: '#ffffff', lineHeight: 1.2, marginTop: 2 }}>{filteredSubAgents.length}</div>
                </div>
              </div>
            </div>

            {/* Full Filter & Search Bar */}
            <div
              style={{
                background: '#ffffff',
                border: '1px solid #e5e7eb',
                borderRadius: 22,
                padding: '18px 20px',
                marginBottom: 24,
                boxShadow: '0 4px 18px rgba(0,0,0,0.03)',
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: 12, alignItems: 'center' }}>
                <Input
                  allowClear
                  size="large"
                  prefix={<SearchOutlined style={{ color: '#737373' }} />}
                  placeholder="Search name, bio, city, email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ borderRadius: 12 }}
                />

                <Select
                  allowClear
                  showSearch
                  size="large"
                  placeholder="Filter by Country"
                  value={selectedCountry}
                  onChange={(val) => setSelectedCountry(val)}
                  style={{ width: '100%' }}
                  options={countryOptions.map((c) => ({ value: c, label: c }))}
                />

                <Select
                  allowClear
                  showSearch
                  size="large"
                  placeholder="Filter by Language"
                  value={selectedLanguage}
                  onChange={(val) => setSelectedLanguage(val)}
                  style={{ width: '100%' }}
                  options={languageOptions.map((l) => ({ value: l, label: l }))}
                />

                <Select
                  allowClear
                  showSearch
                  size="large"
                  placeholder="Fluency / Level"
                  value={selectedLevel}
                  onChange={(val) => setSelectedLevel(val)}
                  style={{ width: '100%' }}
                  options={levelOptions.map((lvl) => ({ value: lvl, label: lvl }))}
                />

                <Select
                  allowClear
                  showSearch
                  size="large"
                  placeholder="Specialization"
                  value={selectedSpec}
                  onChange={(val) => setSelectedSpec(val)}
                  style={{ width: '100%' }}
                  options={specOptions.map((sp) => ({ value: sp, label: sp }))}
                />
              </div>

              {hasActiveFilters && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, paddingTop: 12, borderTop: '1px solid #f0f0f0', flexWrap: 'wrap', gap: 10 }}>
                  <div style={{ fontSize: 13, color: '#6b7280' }}>
                    Showing <strong>{filteredSubAgents.length}</strong> of <strong>{subAgents.length}</strong> sub-agents
                  </div>
                  <button
                    type="button"
                    onClick={clearFilters}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      height: 32,
                      padding: '0 14px',
                      borderRadius: 999,
                      border: '1px solid #d4d4d8',
                      background: '#fafafa',
                      color: '#0b0b0b',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <ClearOutlined />
                    <span>Clear All Filters</span>
                  </button>
                </div>
              )}
            </div>

            {/* Sub-Agents Grid */}
            {filteredSubAgents.length === 0 ? (
              <div style={{ background: '#ffffff', border: '1px solid #ececec', borderRadius: 24, padding: '64px 24px', textAlign: 'center' }}>
                <Empty
                  description={
                    <span style={{ color: '#6b7280' }}>
                      {subAgents.length === 0
                        ? 'This company has not added any active sub-agents yet.'
                        : 'No sub-agents match your current filters.'}
                    </span>
                  }
                />
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 290px), 1fr))', gap: 20, alignItems: 'start' }}>
                {filteredSubAgents.map((sa) => (
                  <div
                    key={sa._id}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #e5e7eb',
                      borderRadius: 24,
                      padding: 22,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 14,
                      boxShadow: '0 6px 24px rgba(0,0,0,0.03)',
                    }}
                  >
                    {/* Card Header: Avatar + Name + Role + Country */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
                        <img
                          src={sa.avatar ? getUserAvatarUrl(sa) : DEFAULT_USER_AVATAR}
                          alt={sa.name}
                          style={{ width: 58, height: 58, borderRadius: '50%', objectFit: 'cover', border: '2px solid #e5e7eb', flexShrink: 0 }}
                        />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            <span style={{ fontSize: 18, fontWeight: 700, color: '#0b0b0b' }}>{sa.name}</span>
                            <CheckCircleFilled style={{ color: '#0b0b0b', fontSize: 14 }} />
                          </div>
                          <div style={{ fontSize: 12.5, fontWeight: 600, color: '#6b7280', marginTop: 2 }}>
                            {sa.position || 'Sub-Agent'}
                          </div>
                        </div>
                      </div>

                      {sa.country && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11.5, fontWeight: 700, padding: '4px 11px', borderRadius: 999, background: '#f4f4f5', border: '1px solid #e4e4e7', color: '#111827', flexShrink: 0 }}>
                          <GlobalOutlined /> {sa.country}
                        </span>
                      )}
                    </div>

                    {/* Bio */}
                    {sa.bio && (
                      <div style={{ fontSize: 13.5, color: '#374151', lineHeight: 1.55, background: '#f8f9fa', borderRadius: 14, padding: '10px 14px', border: '1px solid #f0f0f0' }}>
                        {sa.bio}
                      </div>
                    )}

                    {/* Languages & Proficiency Levels */}
                    {Array.isArray(sa.languageSkills) && sa.languageSkills.length > 0 && (
                      <div>
                        <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#6b7280', marginBottom: 7, display: 'flex', alignItems: 'center', gap: 5 }}>
                          <TranslationOutlined />
                          <span>Languages &amp; Fluency</span>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {sa.languageSkills.map((ls) => (
                            <span
                              key={`${ls.language}-${ls.level}`}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 6,
                                fontSize: 12,
                                fontWeight: 600,
                                padding: '4px 11px',
                                borderRadius: 999,
                                background: '#0b0b0b',
                                color: '#ffffff',
                              }}
                            >
                              <span>{ls.language}</span>
                              <span style={{ fontSize: 10.5, padding: '1px 7px', borderRadius: 999, background: 'rgba(255,255,255,0.18)', color: '#ffffff' }}>
                                {ls.level}
                              </span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Specializations */}
                    {Array.isArray(sa.specializations) && sa.specializations.length > 0 && (
                      <div>
                        <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#6b7280', marginBottom: 7, display: 'flex', alignItems: 'center', gap: 5 }}>
                          <SafetyCertificateOutlined />
                          <span>Specializations</span>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {sa.specializations.map((sp) => (
                            <span
                              key={sp}
                              style={{
                                fontSize: 11.5,
                                fontWeight: 600,
                                padding: '4px 11px',
                                borderRadius: 999,
                                background: '#f4f4f5',
                                border: '1px solid #e4e4e7',
                                color: '#18181b',
                              }}
                            >
                              {sp}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Contact Info */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5, color: '#4b5563', paddingTop: 10, borderTop: '1px solid #f0f0f0' }}>
                      {sa.phone && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <PhoneOutlined style={{ color: '#0b0b0b' }} />
                          <span>{sa.phone}</span>
                        </div>
                      )}
                      {sa.email && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, wordBreak: 'break-all' }}>
                          <MailOutlined style={{ color: '#0b0b0b' }} />
                          <span>{sa.email}</span>
                        </div>
                      )}
                      {sa.address && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <EnvironmentOutlined style={{ color: '#0b0b0b' }} />
                          <span>{sa.address}</span>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 10 }}>
                      <button
                        type="button"
                        onClick={() => setSelectedSubAgent(sa)}
                        style={{
                          flex: 1,
                          height: 40,
                          borderRadius: 999,
                          border: 'none',
                          background: '#0b0b0b',
                          color: '#ffffff',
                          fontSize: 13,
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Select Sub-Agent
                      </button>
                      {sa.phone && (
                        <a
                          href={`tel:${sa.phone}`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            height: 40,
                            padding: '0 16px',
                            borderRadius: 999,
                            border: '1px solid #d4d4d8',
                            background: '#ffffff',
                            color: '#0b0b0b',
                            fontSize: 13,
                            fontWeight: 600,
                            textDecoration: 'none',
                          }}
                        >
                          <PhoneOutlined />
                        </a>
                      )}
                      {sa.email && (
                        <a
                          href={`mailto:${sa.email}`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            height: 40,
                            padding: '0 16px',
                            borderRadius: 999,
                            border: '1px solid #d4d4d8',
                            background: '#ffffff',
                            color: '#0b0b0b',
                            fontSize: 13,
                            fontWeight: 600,
                            textDecoration: 'none',
                          }}
                        >
                          <MailOutlined />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Selected Sub-Agent Contact Modal */}
      <Modal
        open={Boolean(selectedSubAgent)}
        onCancel={() => setSelectedSubAgent(null)}
        footer={null}
        width={540}
        title={
          selectedSubAgent && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img
                src={selectedSubAgent.avatar ? getUserAvatarUrl(selectedSubAgent) : DEFAULT_USER_AVATAR}
                alt={selectedSubAgent.name}
                style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', border: '2px solid #e5e7eb' }}
              />
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#6b7280' }}>
                  SELECTED SUB-AGENT · {company?.name}
                </div>
                <div style={{ fontSize: 19, fontWeight: 700, color: '#0b0b0b' }}>{selectedSubAgent.name}</div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>{selectedSubAgent.position || 'Sub-Agent'}</div>
              </div>
            </div>
          )
        }
      >
        {selectedSubAgent && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 8 }}>
            {selectedSubAgent.bio && (
              <div style={{ fontSize: 13.5, color: '#374151', lineHeight: 1.55, background: '#f8f9fa', padding: '12px 14px', borderRadius: 12 }}>
                {selectedSubAgent.bio}
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, color: '#111827' }}>
              {selectedSubAgent.country && <div><GlobalOutlined /> <strong>Country:</strong> {selectedSubAgent.country}</div>}
              {selectedSubAgent.address && <div><EnvironmentOutlined /> <strong>Address:</strong> {selectedSubAgent.address}</div>}
              {selectedSubAgent.phone && <div><PhoneOutlined /> <strong>Phone:</strong> {selectedSubAgent.phone}</div>}
              {selectedSubAgent.email && <div><MailOutlined /> <strong>Email:</strong> {selectedSubAgent.email}</div>}
            </div>
            {Array.isArray(selectedSubAgent.languageSkills) && selectedSubAgent.languageSkills.length > 0 && (
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#6b7280', marginBottom: 6 }}>
                  Languages &amp; Fluency
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {selectedSubAgent.languageSkills.map((ls) => (
                    <span key={`${ls.language}-${ls.level}`} style={{ fontSize: 12, fontWeight: 600, padding: '4px 11px', borderRadius: 999, background: '#0b0b0b', color: '#ffffff' }}>
                      {ls.language} · {ls.level}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div style={{ display: 'flex', gap: 10, paddingTop: 12, borderTop: '1px solid #ececec', flexWrap: 'wrap' }}>
              {selectedSubAgent.phone && (
                <a
                  href={`tel:${selectedSubAgent.phone}`}
                  style={{ flex: 1, textAlign: 'center', height: 42, lineHeight: '42px', borderRadius: 999, background: '#0b0b0b', color: '#ffffff', fontWeight: 700, fontSize: 13, textDecoration: 'none' }}
                >
                  <PhoneOutlined /> Call Sub-Agent
                </a>
              )}
              {selectedSubAgent.email && (
                <a
                  href={`mailto:${selectedSubAgent.email}`}
                  style={{ flex: 1, textAlign: 'center', height: 42, lineHeight: '42px', borderRadius: 999, border: '1px solid #0b0b0b', background: '#ffffff', color: '#0b0b0b', fontWeight: 700, fontSize: 13, textDecoration: 'none' }}
                >
                  <MailOutlined /> Email Sub-Agent
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CompanySubAgentsPage;
