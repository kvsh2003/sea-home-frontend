import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Typography,
  Input,
  Button,
  Empty,
  Spin,
  Modal,
  Space,
  Popconfirm,
  message,
  Divider,
} from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
  UndoOutlined,
  DeleteOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  TeamOutlined,
  LinkOutlined,
  PhoneOutlined,
  DollarOutlined,
  IdcardOutlined,
  SafetyCertificateOutlined,
  MailOutlined,
  BankOutlined,
  CheckOutlined,
} from '@ant-design/icons';
import housingRequestService, { HousingRequest } from '../services/housingRequestService';
import frontendMailService from '../services/frontendMailService';
import { useAuth } from '../contexts/AuthContext';
import { DEFAULT_USER_AVATAR, normalizeImageUrl } from '../utils/imageUrl';

const { Title, Text } = Typography;

interface PropertyRequestsPanelProps {
  mode: 'company' | 'user';
}

const isPhoneLike = (val?: string): boolean => {
  const s = String(val || '').trim();
  return /^[+\d][\d\s\-()]{5,}$/.test(s);
};

const formatSafeHref = (val?: string): string => {
  const trimmed = String(val || '').trim();
  if (!trimmed) return '';
  if (isPhoneLike(trimmed)) return `tel:${trimmed.replace(/\s+/g, '')}`;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const getInitials = (name?: string): string => {
  const parts = String(name || 'U').trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return String(parts[0] || 'U').slice(0, 2).toUpperCase();
};

const PropertyRequestsPanel: React.FC<PropertyRequestsPanelProps> = ({ mode }) => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<HousingRequest[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [companyView, setCompanyView] = useState<'active' | 'ignored'>('active');
  const [counts, setCounts] = useState<{ totalActive: number; ignoredCount: number }>({
    totalActive: 0,
    ignoredCount: 0,
  });
  const [selectedRequest, setSelectedRequest] = useState<HousingRequest | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const loadRequests = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      if (mode === 'company') {
        const res = await housingRequestService.getCompanyHousingRequests(companyView === 'ignored');
        if (res.success && Array.isArray(res.data)) {
          const list =
            companyView === 'ignored'
              ? res.data.filter((r) => Boolean(r.isIgnored))
              : res.data.filter((r) => !r.isIgnored);
          setRequests(list);
          if (res.meta) setCounts(res.meta);
        } else {
          setRequests([]);
        }
      } else {
        const uid = (user as any)?._id || (user as any)?.id || '';
        const res = await housingRequestService.getHousingRequestsByCustomer(uid);
        if (res.success && Array.isArray(res.data)) {
          setRequests(res.data);
        } else {
          setRequests([]);
        }
      }
    } catch {
      message.error('Failed to load property requests');
      setRequests([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [mode, companyView, user]);

  useEffect(() => {
    loadRequests(false);
  }, [loadRequests]);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return requests;
    return requests.filter((r) => {
      const haystack = [
        r.customerName,
        r.customerEmail,
        r.prefecture,
        r.city,
        r.stationName,
        r.visaType,
        r.schoolName,
        r.schoolLocation,
        r.workplaceName,
        r.workplaceLocation,
        r.rentBudget,
        r.initialCost,
        r.numberOfPersons,
        r.relation,
        r.moveInDate,
        r.customerSnsLink,
        r.customerSnsGroupLink,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [requests, searchQuery]);

  const handleToggleIgnore = async (req: HousingRequest, ignore: boolean) => {
    if (!req._id) return;
    setActionLoadingId(req._id);
    try {
      const res = await housingRequestService.toggleIgnoreCompanyHousingRequest(req._id, ignore);
      if (res.success) {
        if (ignore) {
          frontendMailService
            .sendPropertyRequestIgnoredEmails({
              companyName: (user as any)?.name || 'Partner Company',
              companyEmail: (user as any)?.email || '',
              userEmail: req.customerEmail || '',
              request: req,
            })
            .catch(() => {});
        }
        message.success(ignore ? 'Request ignored (hidden from your inbox)' : 'Request restored to active');
        if (selectedRequest?._id === req._id) setSelectedRequest(null);
        await loadRequests(true);
      } else {
        message.error(res.message || 'Failed to update request');
      }
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleAcceptRequest = async (req: HousingRequest) => {
    if (!req._id) return;
    setActionLoadingId(req._id);
    try {
      const res = await housingRequestService.acceptCompanyHousingRequest(req._id);
      if (res.success) {
        frontendMailService
          .sendPropertyRequestAcceptedEmails({
            companyName: res.company?.name || (user as any)?.name || 'Partner Company',
            companyEmail: res.company?.email || (user as any)?.email || '',
            userEmail: req.customerEmail || '',
            request: req,
          })
          .catch(() => {});
        message.success('Property request accepted! Confirmation emails sent.');
        if (selectedRequest?._id === req._id) setSelectedRequest(null);
        await loadRequests(true);
      } else {
        message.error(res.message || 'Failed to accept request');
      }
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleCancelRequest = async (req: HousingRequest) => {
    if (!req._id) return;
    setActionLoadingId(req._id);
    try {
      const res = await housingRequestService.cancelUserHousingRequest(req._id);
      if (res.success) {
        const notifyEmail = req.customerEmail || (user as any)?.email || '';
        if (notifyEmail) {
          frontendMailService.sendPropertyRequestCancelledEmail(notifyEmail, req).catch(() => {});
        }
        message.success('Property request cancelled and removed from all companies');
        if (selectedRequest?._id === req._id) setSelectedRequest(null);
        setRequests((prev) => prev.filter((item) => item._id !== req._id));
      } else {
        message.error(res.message || 'Failed to cancel request');
      }
    } finally {
      setActionLoadingId(null);
    }
  };

  const detailRow = (label: string, value?: React.ReactNode) => (
    <div
      style={{
        background: '#f7f7f7',
        border: '1px solid #ececec',
        borderRadius: 12,
        padding: '10px 14px',
      }}
    >
      <div style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>
        {label}
      </div>
      <div style={{ fontSize: 13.5, fontWeight: 600, color: '#0b0b0b', wordBreak: 'break-word' }}>
        {value || <span style={{ color: '#9ca3af', fontWeight: 400 }}>Not specified</span>}
      </div>
    </div>
  );

  return (
    <div style={{ width: '100%' }}>
      {/* Editorial Full-Width Hero Header */}
      <div
        style={{
          background: '#0b0b0b',
          color: '#ffffff',
          borderRadius: 24,
          padding: '26px 28px',
          marginBottom: 22,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 18,
        }}
      >
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', color: 'rgba(255,255,255,0.62)', textTransform: 'uppercase', marginBottom: 8 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#ffffff', display: 'inline-block' }} />
            <span>{mode === 'company' ? 'GLOBAL CUSTOMER INQUIRIES' : 'MY HOUSING REQUESTS'}</span>
          </div>
          <Title level={3} style={{ margin: 0, color: '#ffffff', letterSpacing: '-0.025em', fontSize: 26 }}>
            {mode === 'company' ? 'Property Requests.' : 'My Property Requests.'}
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.68)', fontSize: 13.5, display: 'block', marginTop: 4 }}>
            {mode === 'company'
              ? 'Live customer housing requests broadcast to all partner companies. Review full details, connect via SNS, or ignore.'
              : 'All housing requests you submitted to partner companies. Cancel any request to remove it immediately.'}
          </Text>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 16, padding: '12px 18px', minWidth: 112 }}>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {mode === 'company' ? 'Active' : 'Submitted'}
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, color: '#ffffff', lineHeight: 1.2, marginTop: 2 }}>
              {mode === 'company' ? counts.totalActive : requests.length}
            </div>
          </div>
          {mode === 'company' && (
            <div style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 16, padding: '12px 18px', minWidth: 112 }}>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Ignored
              </div>
              <div style={{ fontSize: 24, fontWeight: 700, color: '#ffffff', lineHeight: 1.2, marginTop: 2 }}>
                {counts.ignoredCount}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 18,
        }}
      >
        <Space wrap size={10}>
          {mode === 'company' && (
            <div
              style={{
                display: 'inline-flex',
                padding: 4,
                borderRadius: 999,
                background: '#f3f4f6',
                border: '1px solid #e5e7eb',
              }}
            >
              <button
                type="button"
                onClick={() => setCompanyView('active')}
                style={{
                  height: 34,
                  padding: '0 16px',
                  borderRadius: 999,
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 12.5,
                  fontWeight: 600,
                  background: companyView === 'active' ? '#0b0b0b' : 'transparent',
                  color: companyView === 'active' ? '#ffffff' : '#52525b',
                  transition: 'all 0.2s ease',
                }}
              >
                Active Requests ({counts.totalActive})
              </button>
              <button
                type="button"
                onClick={() => setCompanyView('ignored')}
                style={{
                  height: 34,
                  padding: '0 16px',
                  borderRadius: 999,
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 12.5,
                  fontWeight: 600,
                  background: companyView === 'ignored' ? '#0b0b0b' : 'transparent',
                  color: companyView === 'ignored' ? '#ffffff' : '#52525b',
                  transition: 'all 0.2s ease',
                }}
              >
                Ignored ({counts.ignoredCount})
              </button>
            </div>
          )}
          <Text style={{ color: '#6b7280', fontSize: 13 }}>
            Showing <strong>{filteredRequests.length}</strong> {filteredRequests.length === 1 ? 'request' : 'requests'}
          </Text>
        </Space>

        <Space wrap size={10}>
          <Input
            placeholder="Search by name, city, visa, school, SNS..."
            prefix={<SearchOutlined style={{ color: '#737373' }} />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            allowClear
            style={{ width: 280, height: 40, borderRadius: 999, background: '#f7f7f7', borderColor: '#e5e5e5' }}
          />
          <Button
            shape="circle"
            icon={<ReloadOutlined />}
            loading={refreshing}
            onClick={() => loadRequests(true)}
            aria-label="Refresh property requests"
            style={{ width: 40, height: 40, borderColor: '#d4d4d4', color: '#0b0b0b' }}
          />
        </Space>
      </div>

      {/* Full-Width Creative Request Cards */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '72px 0' }}>
          <Spin size="large" />
          <div style={{ marginTop: 12, color: '#6b7280', fontSize: 13.5 }}>Loading property requests...</div>
        </div>
      ) : filteredRequests.length === 0 ? (
        <div
          style={{
            background: '#fafafa',
            border: '1px solid #ececec',
            borderRadius: 24,
            padding: '64px 24px',
            textAlign: 'center',
          }}
        >
          <Empty
            description={
              <span style={{ color: '#6b7280', fontSize: 14 }}>
                {mode === 'company'
                  ? companyView === 'ignored'
                    ? 'No ignored property requests.'
                    : 'No active property requests yet.'
                  : 'You have not submitted any property requests yet.'}
              </span>
            }
          />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filteredRequests.map((req) => {
            const location = [req.country, req.prefecture, req.city].filter(Boolean).join(', ') || 'Location not specified';
            const submittedDate = req.createdAt || req.requestDate;
            const emergencyYes = String(req.hasJapaneseEmergencyContact || '').toLowerCase() === 'yes';
            const hasSchoolOrWork = Boolean(req.schoolName || req.schoolLocation || req.workplaceName || req.workplaceLocation);

            return (
              <div
                key={req._id}
                style={{
                  width: '100%',
                  background: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: 24,
                  padding: '22px 24px',
                  opacity: req.isIgnored ? 0.75 : 1,
                  boxShadow: '0 4px 18px rgba(0,0,0,0.03)',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                }}
              >
                {/* Card Top Strip: Avatar + Identity + Budget Pill + Status */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 16,
                    paddingBottom: 16,
                    borderBottom: '1px solid #f0f0f0',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <img
                      src={normalizeImageUrl(req.customerAvatar) || DEFAULT_USER_AVATAR}
                      alt={req.customerName || 'User'}
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (!target.src.endsWith(encodeURI(DEFAULT_USER_AVATAR))) {
                          target.src = DEFAULT_USER_AVATAR;
                        }
                      }}
                      style={{
                        width: 50,
                        height: 50,
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '1px solid #e5e7eb',
                        background: '#f3f4f6',
                        flexShrink: 0,
                      }}
                    />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 18, fontWeight: 700, color: '#0b0b0b', letterSpacing: '-0.02em' }}>
                          {req.customerName || 'Customer'}
                        </span>
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 700,
                            letterSpacing: '0.06em',
                            textTransform: 'uppercase',
                            padding: '3px 10px',
                            borderRadius: 999,
                            background: req.isIgnored ? '#f3f4f6' : '#0b0b0b',
                            color: req.isIgnored ? '#6b7280' : '#ffffff',
                          }}
                        >
                          {req.isIgnored ? 'Ignored' : req.isAcceptedByMe ? 'Accepted' : req.status || 'Pending'}
                        </span>
                        {mode === 'user' && Array.isArray(req.acceptedBy) && req.acceptedBy.length > 0 && (
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 600,
                              padding: '3px 10px',
                              borderRadius: 999,
                              background: '#dcfce7',
                              color: '#166534',
                            }}
                          >
                            Accepted by {req.acceptedBy.map((a) => a.companyName).join(', ')}
                          </span>
                        )}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginTop: 4, fontSize: 13, color: '#6b7280' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                          <EnvironmentOutlined style={{ color: '#0b0b0b' }} />
                          <strong style={{ color: '#262626', fontWeight: 600 }}>{location}</strong>
                        </span>
                        {req.stationName && <span>· Near {req.stationName}</span>}
                        {submittedDate && <span>· {new Date(submittedDate).toLocaleDateString()}</span>}
                      </div>
                    </div>
                  </div>

                  {/* Highlighted Budget Pods */}
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <div style={{ background: '#0b0b0b', color: '#ffffff', borderRadius: 14, padding: '8px 16px', minWidth: 140 }}>
                      <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                        Average Rent
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 700, marginTop: 1 }}>{req.rentBudget || '—'}</div>
                    </div>
                    <div style={{ background: '#f7f7f7', color: '#0b0b0b', border: '1px solid #e5e5e5', borderRadius: 14, padding: '8px 16px', minWidth: 140 }}>
                      <div style={{ fontSize: 10, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                        Max Initial Cost
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 700, marginTop: 1 }}>{req.initialCost || '—'}</div>
                    </div>
                  </div>
                </div>

                {/* Middle Bento Details Strip */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
                    gap: 10,
                    marginTop: 16,
                  }}
                >
                  <div style={{ background: '#fafafa', border: '1px solid #f0f0f0', borderRadius: 14, padding: '10px 14px' }}>
                    <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 2 }}><IdcardOutlined /> Visa Type</div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: '#0b0b0b' }}>{req.visaType || '—'}</div>
                  </div>
                  <div style={{ background: '#fafafa', border: '1px solid #f0f0f0', borderRadius: 14, padding: '10px 14px' }}>
                    <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 2 }}><CalendarOutlined /> Moving Date</div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: '#0b0b0b' }}>{req.moveInDate || '—'}</div>
                  </div>
                  <div style={{ background: '#fafafa', border: '1px solid #f0f0f0', borderRadius: 14, padding: '10px 14px' }}>
                    <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 2 }}><TeamOutlined /> Persons &amp; Relation</div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: '#0b0b0b' }}>
                      {req.numberOfPersons || req.residents || '—'}
                      {req.relation ? ` · ${req.relation}` : ''}
                    </div>
                  </div>
                  <div style={{ background: '#fafafa', border: '1px solid #f0f0f0', borderRadius: 14, padding: '10px 14px' }}>
                    <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 2 }}><SafetyCertificateOutlined /> Local Emergency Contact</div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: emergencyYes ? '#0b0b0b' : '#6b7280' }}>
                      {req.hasJapaneseEmergencyContact ? (emergencyYes ? 'Yes' : 'No') : '—'}
                    </div>
                  </div>
                  {hasSchoolOrWork && (
                    <div style={{ background: '#fafafa', border: '1px solid #f0f0f0', borderRadius: 14, padding: '10px 14px' }}>
                      <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 2 }}><BankOutlined /> School / Workplace</div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#0b0b0b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {[req.schoolName || req.schoolLocation, req.workplaceName || req.workplaceLocation].filter(Boolean).join(' · ')}
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Bar: SNS Number/Link Pills + Action Buttons */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 12,
                    marginTop: 16,
                    paddingTop: 14,
                    borderTop: '1px solid #f0f0f0',
                  }}
                >
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                    {req.customerSnsLink && (
                      <a
                        href={formatSafeHref(req.customerSnsLink)}
                        target={isPhoneLike(req.customerSnsLink) ? undefined : '_blank'}
                        rel="noopener noreferrer"
                        style={{
                          fontSize: 12.5,
                          fontWeight: 600,
                          color: '#0b0b0b',
                          background: '#f3f4f6',
                          border: '1px solid #e5e7eb',
                          padding: '6px 14px',
                          borderRadius: 999,
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        {isPhoneLike(req.customerSnsLink) ? <PhoneOutlined /> : <LinkOutlined />}
                        <span>SNS: {req.customerSnsLink.length > 28 ? `${req.customerSnsLink.slice(0, 28)}…` : req.customerSnsLink}</span>
                      </a>
                    )}
                    {req.customerSnsGroupLink && (
                      <a
                        href={formatSafeHref(req.customerSnsGroupLink)}
                        target={isPhoneLike(req.customerSnsGroupLink) ? undefined : '_blank'}
                        rel="noopener noreferrer"
                        style={{
                          fontSize: 12.5,
                          fontWeight: 600,
                          color: '#0b0b0b',
                          background: '#f3f4f6',
                          border: '1px solid #e5e7eb',
                          padding: '6px 14px',
                          borderRadius: 999,
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        {isPhoneLike(req.customerSnsGroupLink) ? <PhoneOutlined /> : <LinkOutlined />}
                        <span>Group: {req.customerSnsGroupLink.length > 28 ? `${req.customerSnsGroupLink.slice(0, 28)}…` : req.customerSnsGroupLink}</span>
                      </a>
                    )}
                  </div>

                  <Space wrap size={10}>
                    <Button
                      icon={<EyeOutlined />}
                      onClick={() => setSelectedRequest(req)}
                      style={{
                        borderRadius: 999,
                        height: 38,
                        fontWeight: 600,
                        background: '#0b0b0b',
                        borderColor: '#0b0b0b',
                        color: '#ffffff',
                        padding: '0 18px',
                      }}
                    >
                      View Full Details
                    </Button>

                    {mode === 'company' ? (
                      <>
                        {!req.isIgnored && (
                          req.isAcceptedByMe ? (
                            <Button
                              disabled
                              icon={<CheckOutlined />}
                              style={{
                                borderRadius: 999,
                                height: 38,
                                background: '#dcfce7',
                                borderColor: '#bbf7d0',
                                color: '#166534',
                                fontWeight: 600,
                                padding: '0 16px',
                              }}
                            >
                              Accepted
                            </Button>
                          ) : (
                            <Popconfirm
                              placement="topRight"
                              title="Accept this property request?"
                              description="Both you and the customer will receive confirmation emails."
                              okText="Accept"
                              cancelText="Cancel"
                              onConfirm={() => handleAcceptRequest(req)}
                            >
                              <button
                                type="button"
                                disabled={actionLoadingId === req._id}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 6,
                                  borderRadius: 999,
                                  height: 38,
                                  backgroundColor: '#16a34a',
                                  border: '1px solid #16a34a',
                                  color: '#ffffff',
                                  fontWeight: 600,
                                  fontSize: 13.5,
                                  padding: '0 18px',
                                  cursor: actionLoadingId === req._id ? 'not-allowed' : 'pointer',
                                  opacity: actionLoadingId === req._id ? 0.7 : 1,
                                }}
                              >
                                <CheckOutlined />
                                <span>Accept</span>
                              </button>
                            </Popconfirm>
                          )
                        )}
                        {req.isIgnored ? (
                          <Button
                            icon={<UndoOutlined />}
                            loading={actionLoadingId === req._id}
                            onClick={() => handleToggleIgnore(req, false)}
                            style={{ borderRadius: 999, height: 38, borderColor: '#d4d4d4', color: '#0b0b0b', fontWeight: 500, padding: '0 16px' }}
                          >
                            Restore
                          </Button>
                        ) : (
                          <Popconfirm
                            placement="topRight"
                            title="Ignore this request?"
                            description="It will be hidden from your company dashboard. Other companies can still see it."
                            okText="Ignore"
                            cancelText="Cancel"
                            onConfirm={() => handleToggleIgnore(req, true)}
                          >
                            <button
                              type="button"
                              disabled={actionLoadingId === req._id}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 6,
                                borderRadius: 999,
                                height: 38,
                                backgroundColor: '#dc2626',
                                border: '1px solid #dc2626',
                                color: '#ffffff',
                                fontWeight: 600,
                                fontSize: 13.5,
                                padding: '0 16px',
                                cursor: actionLoadingId === req._id ? 'not-allowed' : 'pointer',
                                opacity: actionLoadingId === req._id ? 0.7 : 1,
                              }}
                            >
                              <EyeInvisibleOutlined />
                              <span>Ignore</span>
                            </button>
                          </Popconfirm>
                        )}
                      </>
                    ) : (
                      <Popconfirm
                        placement="topRight"
                        title="Cancel this property request?"
                        description="This will permanently remove your inquiry from your dashboard and all companies."
                        okText="Yes, Cancel"
                        okButtonProps={{ danger: true }}
                        cancelText="Keep"
                        onConfirm={() => handleCancelRequest(req)}
                      >
                        <Button
                          danger
                          icon={<DeleteOutlined />}
                          loading={actionLoadingId === req._id}
                          style={{ borderRadius: 999, height: 38, fontWeight: 500, padding: '0 16px' }}
                        >
                          Cancel Request
                        </Button>
                      </Popconfirm>
                    )}
                  </Space>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Details Modal */}
      <Modal
        wrapClassName="sol-modal"
        open={!!selectedRequest}
        onCancel={() => setSelectedRequest(null)}
        footer={null}
        width={780}
        centered
        title={
          selectedRequest && (
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color: '#6b7280', textTransform: 'uppercase', marginBottom: 4 }}>
                PROPERTY REQUEST DETAILS
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#0b0b0b' }}>
                {selectedRequest.customerName}
              </div>
              {selectedRequest.customerEmail && (
                <div style={{ fontSize: 12.5, color: '#6b7280', fontWeight: 400, marginTop: 2 }}>
                  <MailOutlined style={{ marginRight: 5 }} />
                  {selectedRequest.customerEmail}
                </div>
              )}
            </div>
          )
        }
      >
        {selectedRequest && (
          <div style={{ paddingTop: 6 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
              {detailRow('Name', selectedRequest.customerName)}
              {detailRow('Country', selectedRequest.country)}
              {detailRow('Prefecture / State', selectedRequest.prefecture)}
              {detailRow('City', selectedRequest.city)}
              {detailRow('Near Stations', selectedRequest.stationName)}
              {detailRow('Visa Type', selectedRequest.visaType)}
              {detailRow('Moving Date', selectedRequest.moveInDate)}
              {detailRow('School Name', selectedRequest.schoolName)}
              {detailRow('School Location', selectedRequest.schoolLocation)}
              {detailRow('Work Place Name', selectedRequest.workplaceName)}
              {detailRow('Work Place Location', selectedRequest.workplaceLocation)}
              {detailRow('Average Rent', selectedRequest.rentBudget)}
              {detailRow('Max Initial Cost', selectedRequest.initialCost)}
              {detailRow('How Many Persons', selectedRequest.numberOfPersons || selectedRequest.residents)}
              {detailRow('Relation', selectedRequest.relation)}
              {detailRow(
                'Local Emergency Contact',
                selectedRequest.hasJapaneseEmergencyContact
                  ? String(selectedRequest.hasJapaneseEmergencyContact).toUpperCase()
                  : undefined
              )}
            </div>

            <Divider style={{ margin: '16px 0' }} />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 10 }}>
              {detailRow(
                'Customer SNS Number / Link',
                selectedRequest.customerSnsLink ? (
                  <a
                    href={formatSafeHref(selectedRequest.customerSnsLink)}
                    target={isPhoneLike(selectedRequest.customerSnsLink) ? undefined : '_blank'}
                    rel="noopener noreferrer"
                    style={{ color: '#0b0b0b', textDecoration: 'underline' }}
                  >
                    {selectedRequest.customerSnsLink}
                  </a>
                ) : undefined
              )}
              {detailRow(
                'Customer SNS Group Number / Link',
                selectedRequest.customerSnsGroupLink ? (
                  <a
                    href={formatSafeHref(selectedRequest.customerSnsGroupLink)}
                    target={isPhoneLike(selectedRequest.customerSnsGroupLink) ? undefined : '_blank'}
                    rel="noopener noreferrer"
                    style={{ color: '#0b0b0b', textDecoration: 'underline' }}
                  >
                    {selectedRequest.customerSnsGroupLink}
                  </a>
                ) : undefined
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20, paddingTop: 14, borderTop: '1px solid #ececec' }}>
              <Button onClick={() => setSelectedRequest(null)} style={{ borderRadius: 999, height: 38, padding: '0 20px' }}>
                Close
              </Button>
              {mode === 'company' ? (
                <Button
                  icon={selectedRequest.isIgnored ? <UndoOutlined /> : <EyeInvisibleOutlined />}
                  loading={actionLoadingId === selectedRequest._id}
                  onClick={() => handleToggleIgnore(selectedRequest, !selectedRequest.isIgnored)}
                  style={{ borderRadius: 999, height: 38, padding: '0 20px', background: '#0b0b0b', borderColor: '#0b0b0b', color: '#ffffff' }}
                >
                  {selectedRequest.isIgnored ? 'Restore Request' : 'Ignore Request'}
                </Button>
              ) : (
                <Popconfirm
                  placement="topRight"
                  title="Cancel this property request?"
                  description="This will remove it from your dashboard and all companies."
                  okText="Yes, Cancel"
                  okButtonProps={{ danger: true }}
                  cancelText="Keep"
                  onConfirm={() => handleCancelRequest(selectedRequest)}
                >
                  <Button danger icon={<DeleteOutlined />} loading={actionLoadingId === selectedRequest._id} style={{ borderRadius: 999, height: 38, padding: '0 20px' }}>
                    Cancel Request
                  </Button>
                </Popconfirm>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PropertyRequestsPanel;
