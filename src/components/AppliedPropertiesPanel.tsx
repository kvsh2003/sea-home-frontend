import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Select,
} from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  EyeOutlined,
  DeleteOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  MailOutlined,
  PhoneOutlined,
  UserOutlined,
  CheckOutlined,
  CloseOutlined,
  HomeOutlined,
  BankOutlined,
  FileTextOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  KeyOutlined,
  CompassOutlined,
  CopyOutlined,
} from '@ant-design/icons';
import {
  apartmentApplicationService,
  apartmentApplicationAdminService,
} from '../services/apartmentApplicationService';
import frontendMailService from '../services/frontendMailService';
import { getUserAvatarUrl, normalizeImageUrl } from '../utils/imageUrl';

const { Title, Text } = Typography;

interface AppliedPropertiesPanelProps {
  mode: 'company' | 'user';
}

const formatLabel = (key: string): string =>
  key
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/^./, (s) => s.toUpperCase())
    .trim();

const formatValue = (val: any): string => {
  if (val === undefined || val === null || val === '') return '';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (typeof val === 'object') {
    if (typeof val.format === 'function') return val.format('YYYY-MM-DD');
    if (Array.isArray(val)) return val.filter(Boolean).join(', ');
    return JSON.stringify(val);
  }
  return String(val);
};

const statusBadgeStyle = (status: string): React.CSSProperties => {
  const s = String(status || 'pending').toLowerCase();
  if (s === 'approved') return { background: '#dcfce7', color: '#166534' };
  if (s === 'rejected') return { background: '#fee2e2', color: '#991b1b' };
  if (s === 'under_review') return { background: '#fef3c7', color: '#92400e' };
  return { background: '#0b0b0b', color: '#ffffff' };
};

const TRACKING_STAGES = [
  { key: 'application_taken', label: 'Application Taken', icon: <FileTextOutlined /> },
  { key: 'management_company_examination', label: 'Management Company Under Examination', icon: <ClockCircleOutlined /> },
  { key: 'management_company_pass', label: 'Management Company Passed', icon: <CheckCircleOutlined /> },
  { key: 'guarantee_company_examination', label: 'Guarantee Company Under Examination', icon: <ClockCircleOutlined /> },
  { key: 'guarantee_company_pass', label: 'Guarantee Company Passed', icon: <CheckCircleOutlined /> },
  { key: 'moving_date_set', label: 'Moving Date Set', icon: <CalendarOutlined /> },
  { key: 'contract_started', label: 'Contract Started', icon: <KeyOutlined /> },
  { key: 'completed', label: 'Completed', icon: <CheckCircleOutlined /> },
];

const getApplicationIds = (app: any) => {
  const raw = String(app?._id || '');
  const short = raw ? raw.slice(-8).toUpperCase() : '00000000';
  return {
    rawId: raw,
    applicationId: app?.applicationId || `APP-${short}`,
    trackingId: app?.trackingId || `TRK-${short}`,
    orderId: app?.orderId || `ORD-${short}`,
  };
};

const AppliedPropertiesPanel: React.FC<AppliedPropertiesPanelProps> = ({ mode }) => {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [entityFilter, setEntityFilter] = useState<string>('all');
  const [visaFilter, setVisaFilter] = useState<string>('all');
  const [trackingLoadingId, setTrackingLoadingId] = useState<string | null>(null);
  const [trackingDrafts, setTrackingDrafts] = useState<Record<string, { movingDate: string; contractStartDate: string; reviewNotes: string }>>({});
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const loadApplications = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const res =
        mode === 'company'
          ? await apartmentApplicationService.getCompanyApplications()
          : await apartmentApplicationService.getMyApplications();
      if (res?.success && Array.isArray(res.data)) {
        setApplications(res.data);
      } else {
        setApplications([]);
      }
    } catch {
      message.error('Failed to load applied properties');
      setApplications([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [mode]);

  useEffect(() => {
    loadApplications(false);
  }, [loadApplications]);

  const stats = useMemo(() => {
    const pending = applications.filter((a) => !a.status || a.status === 'pending' || a.status === 'under_review').length;
    const approved = applications.filter((a) => a.status === 'approved').length;
    const rejected = applications.filter((a) => a.status === 'rejected').length;
    return { total: applications.length, pending, approved, rejected };
  }, [applications]);

  const entityOptions = useMemo(() => {
    const set = new Set<string>();
    applications.forEach((app) => {
      const apt = app.apartment || {};
      const val = mode === 'company'
        ? apt.title
        : (apt.company?.name || apt.agentName || apt.propertyOwnerCompany);
      if (val) set.add(String(val));
    });
    return Array.from(set).sort();
  }, [applications, mode]);

  const visaOptions = useMemo(() => {
    const set = new Set<string>();
    applications.forEach((app) => {
      const v = app.visaCategory || app.personalInfo?.visaCategory;
      if (v) set.add(String(v));
    });
    return Array.from(set).sort();
  }, [applications]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== 'all' ||
    stageFilter !== 'all' ||
    entityFilter !== 'all' ||
    visaFilter !== 'all';

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      const apt = app.apartment || {};
      const p = app.personalInfo || {};
      const u = app.user || {};
      const ids = getApplicationIds(app);
      const appStatus = String(app.status || 'pending').toLowerCase();
      const appStage = String(app.trackingStage || 'application_taken');
      const appVisa = String(app.visaCategory || p.visaCategory || '');
      const companyName = String(apt.company?.name || apt.agentName || apt.propertyOwnerCompany || '');
      const propertyTitle = String(apt.title || '');

      if (statusFilter !== 'all' && appStatus !== statusFilter) return false;
      if (stageFilter !== 'all' && appStage !== stageFilter) return false;
      if (visaFilter !== 'all' && appVisa.toLowerCase() !== visaFilter.toLowerCase()) return false;
      if (entityFilter !== 'all') {
        const target = mode === 'company' ? propertyTitle : companyName;
        if (target !== entityFilter) return false;
      }

      if (!q) return true;
      const haystack = [
        ids.rawId,
        ids.applicationId,
        ids.trackingId,
        ids.orderId,
        propertyTitle,
        apt.location,
        apt.propertyAddress,
        app.unitNumber,
        appStatus,
        appStage,
        appVisa,
        p.firstName,
        p.lastName,
        `${p.firstName || ''} ${p.lastName || ''}`,
        p.email,
        p.phone,
        u.name,
        u.email,
        companyName,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [applications, searchQuery, statusFilter, stageFilter, entityFilter, visaFilter, mode]);

  const handleCancel = async (app: any) => {
    setActionLoadingId(app._id);
    try {
      const res = await apartmentApplicationService.cancelMyApplication(app._id);
      if (res?.success) {
        const n = res.notifications || {};
        const apt = app.apartment || {};
        const p = app.personalInfo || {};
        frontendMailService
          .sendApplicationCancelledEmails({
            userName: n.userName || `${p.firstName || ''} ${p.lastName || ''}`.trim() || app.user?.name || 'Applicant',
            userEmail: n.userEmail || p.email || app.user?.email || '',
            companyName: n.companyName || apt.company?.name || apt.agentName || 'Property Company',
            companyEmail: n.companyEmail || apt.contactEmail || apt.company?.email || '',
            apartmentTitle: n.apartmentTitle || apt.title || 'Property',
            apartmentLocation: n.apartmentLocation || apt.location || '',
            unitNumber: n.unitNumber || app.unitNumber || '',
          })
          .catch(() => {});
        message.success('Application cancelled and notification emails sent.');
        if (selectedApp?._id === app._id) setSelectedApp(null);
        setApplications((prev) => prev.filter((item) => item._id !== app._id));
      } else {
        message.error(res?.message || 'Failed to cancel application');
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to cancel application');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleUpdateStatus = async (app: any, status: 'approved' | 'rejected') => {
    setActionLoadingId(app._id);
    try {
      const res = await apartmentApplicationAdminService.updateApplicationStatus(app._id, status);
      if (res?.success) {
        const apt = app.apartment || {};
        const p = app.personalInfo || {};
        const u = app.user || {};
        const ids = getApplicationIds(app);

        frontendMailService
          .sendApplicationStatusEmail({
            status,
            userName: `${p.firstName || ''} ${p.lastName || ''}`.trim() || u.name || 'Applicant',
            userEmail: p.email || u.email || '',
            companyName: apt.company?.name || apt.agentName || apt.propertyOwnerCompany || 'Property Company',
            apartmentTitle: apt.title || 'Property',
            apartmentLocation: apt.location || apt.propertyAddress || '',
            unitNumber: app.unitNumber || '',
            rent: app.unitRent ?? apt.rent,
            currency: apt.currency || 'JPY',
            listingPurpose: apt.listingPurpose || 'rent',
            applicationId: ids.applicationId,
            trackingId: ids.trackingId,
            orderId: ids.orderId,
          })
          .catch(() => {});

        message.success(`Application ${status} & notification email sent to user.`);
        setApplications((prev) => prev.map((item) => (item._id === app._id ? { ...item, status } : item)));
        if (selectedApp?._id === app._id) setSelectedApp({ ...selectedApp, status });
      } else {
        message.error(res?.message || 'Failed to update status');
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to update status');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleUpdateTrackingStage = async (
    app: any,
    nextStage: string,
    opts?: { movingDate?: string; contractStartDate?: string; reviewNotes?: string }
  ) => {
    setTrackingLoadingId(app._id);
    try {
      const res = await apartmentApplicationAdminService.updateApplicationTracking(
        app._id,
        nextStage,
        opts?.movingDate,
        opts?.contractStartDate,
        undefined,
        undefined,
        opts?.reviewNotes
      );
      if (res?.success) {
        const updated = res.data || {};
        const stageIdx = Math.max(0, TRACKING_STAGES.findIndex((s) => s.key === nextStage));
        const stageLabel = TRACKING_STAGES[stageIdx]?.label || nextStage;
        const apt = app.apartment || {};
        const p = app.personalInfo || {};
        const u = app.user || {};
        const ids = getApplicationIds(app);

        frontendMailService
          .sendTrackingStageUpdatedEmail({
            userName: `${p.firstName || ''} ${p.lastName || ''}`.trim() || u.name || 'Applicant',
            userEmail: p.email || u.email || '',
            companyName: apt.company?.name || apt.agentName || apt.propertyOwnerCompany || 'Property Company',
            apartmentTitle: apt.title || 'Property',
            apartmentLocation: apt.location || apt.propertyAddress || '',
            unitNumber: app.unitNumber || '',
            applicationId: ids.applicationId,
            trackingId: ids.trackingId,
            orderId: ids.orderId,
            trackingStage: nextStage,
            stageLabel,
            stageNumber: stageIdx + 1,
            totalStages: TRACKING_STAGES.length,
            movingDate: opts?.movingDate || (updated.movingDate ? String(updated.movingDate).slice(0, 10) : ''),
            contractStartDate: opts?.contractStartDate || (updated.contractStartDate ? String(updated.contractStartDate).slice(0, 10) : ''),
            reviewNotes: opts?.reviewNotes || updated.reviewNotes || '',
          })
          .catch(() => {});

        message.success(`Tracking updated to "${stageLabel}" & notification email sent to user.`);
        setApplications((prev) =>
          prev.map((item) =>
            item._id === app._id
              ? {
                  ...item,
                  trackingStage: updated.trackingStage || nextStage,
                  movingDate: updated.movingDate ?? (opts?.movingDate !== undefined ? opts.movingDate : item.movingDate),
                  contractStartDate: updated.contractStartDate ?? (opts?.contractStartDate !== undefined ? opts.contractStartDate : item.contractStartDate),
                  reviewNotes: updated.reviewNotes ?? (opts?.reviewNotes !== undefined ? opts.reviewNotes : item.reviewNotes),
                }
              : item
          )
        );
        if (selectedApp?._id === app._id) {
          setSelectedApp((prev: any) => ({
            ...prev,
            trackingStage: updated.trackingStage || nextStage,
            movingDate: updated.movingDate ?? prev?.movingDate,
            contractStartDate: updated.contractStartDate ?? prev?.contractStartDate,
            reviewNotes: updated.reviewNotes ?? prev?.reviewNotes,
          }));
        }
      } else {
        message.error(res?.message || 'Failed to update tracking stage');
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to update tracking stage');
    } finally {
      setTrackingLoadingId(null);
    }
  };

  const renderSectionGrid = (title: string, data?: Record<string, any>) => {
    if (!data || typeof data !== 'object') return null;
    const entries = Object.entries(data);
    if (entries.length === 0) return null;
    return (
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#0b0b0b', marginBottom: 10 }}>
          {title}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
          {entries.map(([key, val]) => {
            const formatted = formatValue(val);
            const isEmpty = !formatted || formatted === '{}' || formatted === '[]';
            return (
              <div
                key={key}
                style={{
                  background: isEmpty ? '#fafafa' : '#f7f7f7',
                  border: isEmpty ? '1px dashed #e5e7eb' : '1px solid #ececec',
                  borderRadius: 12,
                  padding: '10px 14px',
                }}
              >
                <div style={{ fontSize: 10.5, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>
                  {formatLabel(key)}
                </div>
                <div style={{ fontSize: 13.5, fontWeight: isEmpty ? 400 : 600, color: isEmpty ? '#9ca3af' : '#0b0b0b', wordBreak: 'break-word' }}>
                  {isEmpty ? 'Not provided' : formatted}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div style={{ width: '100%' }}>
      {/* Editorial Full-Width Hero Banner */}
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
            <span>{mode === 'company' ? 'RECEIVED APPLICATIONS' : 'MY APPLICATIONS'}</span>
          </div>
          <Title level={3} style={{ margin: 0, color: '#ffffff', letterSpacing: '-0.025em', fontSize: 26 }}>
            Applied Properties.
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.68)', fontSize: 13.5, display: 'block', marginTop: 4 }}>
            {mode === 'company'
              ? 'Review all tenant applications submitted for your listed properties with full applicant details.'
              : 'Track every property you applied for, inspect full submitted details, or cancel an application.'}
          </Text>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {[
            { label: 'Total', val: stats.total },
            { label: 'Pending', val: stats.pending },
            { label: 'Approved', val: stats.approved },
          ].map((s) => (
            <div key={s.label} style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 16, padding: '12px 18px', minWidth: 96 }}>
              <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: '#ffffff', lineHeight: 1.2, marginTop: 2 }}>{s.val}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Full Search & Filters Toolbar */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e5e7eb',
          borderRadius: 20,
          padding: '14px 16px',
          marginBottom: 18,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <Input
            placeholder="Search by App ID, Tracking ID, Order ID, name, company, property, room..."
            prefix={<SearchOutlined style={{ color: '#737373' }} />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            allowClear
            style={{ flex: '1 1 320px', maxWidth: 520, height: 40, borderRadius: 999, background: '#f7f7f7', borderColor: '#e5e5e5' }}
          />
          <Space wrap size={8}>
            <Text style={{ color: '#6b7280', fontSize: 13 }}>
              Showing <strong>{filteredApplications.length}</strong> of <strong>{applications.length}</strong>
            </Text>
            {hasActiveFilters && (
              <Button
                size="middle"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setStageFilter('all');
                  setEntityFilter('all');
                  setVisaFilter('all');
                }}
                style={{ borderRadius: 999, fontWeight: 600 }}
              >
                Clear Filters
              </Button>
            )}
            <Button
              shape="circle"
              icon={<ReloadOutlined />}
              loading={refreshing}
              onClick={() => loadApplications(true)}
              aria-label="Refresh applications"
              style={{ width: 38, height: 38, borderColor: '#d4d4d4', color: '#0b0b0b' }}
            />
          </Space>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: '100%' }}
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'pending', label: 'Pending' },
              { value: 'under_review', label: 'Under Review' },
              { value: 'approved', label: 'Approved' },
              { value: 'rejected', label: 'Rejected' },
              { value: 'withdrawn', label: 'Withdrawn' },
            ]}
          />
          <Select
            value={stageFilter}
            onChange={setStageFilter}
            style={{ width: '100%' }}
            options={[
              { value: 'all', label: 'All Tracking Stages' },
              ...TRACKING_STAGES.map((s) => ({ value: s.key, label: s.label })),
            ]}
          />
          <Select
            value={entityFilter}
            onChange={setEntityFilter}
            style={{ width: '100%' }}
            showSearch
            options={[
              { value: 'all', label: mode === 'company' ? 'All Properties' : 'All Companies' },
              ...entityOptions.map((item) => ({ value: item, label: item })),
            ]}
          />
          <Select
            value={visaFilter}
            onChange={setVisaFilter}
            style={{ width: '100%' }}
            options={[
              { value: 'all', label: 'All Visa / Applicant Types' },
              ...visaOptions.map((v) => ({ value: v, label: v.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase()) })),
            ]}
          />
        </div>
      </div>

      {/* Full-Width Application Cards */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '72px 0' }}>
          <Spin size="large" />
          <div style={{ marginTop: 12, color: '#6b7280', fontSize: 13.5 }}>Loading applications...</div>
        </div>
      ) : filteredApplications.length === 0 ? (
        <div style={{ background: '#fafafa', border: '1px solid #ececec', borderRadius: 24, padding: '64px 24px', textAlign: 'center' }}>
          <Empty
            description={
              <span style={{ color: '#6b7280', fontSize: 14 }}>
                {mode === 'company' ? 'No applications received yet.' : 'You have not applied for any properties yet.'}
              </span>
            }
          />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filteredApplications.map((app) => {
            const apt = app.apartment || {};
            const p = app.personalInfo || {};
            const u = app.user || {};
            const cur = apt.currency || 'JPY';
            const prefix = cur === 'JPY' ? '¥' : `${cur} `;
            const thumb = normalizeImageUrl(apt.images?.[0]);
            const applicantName = `${p.firstName || ''} ${p.lastName || ''}`.trim() || u.name || 'Applicant';
            const applicantEmail = p.email || u.email || '—';
            const applicantPhone = p.phone || u.phone || '—';
            const moveIn = p.desiredMoveInDate ? formatValue(p.desiredMoveInDate) : '—';
            const companyName = apt.company?.name || apt.agentName || apt.propertyOwnerCompany || 'Partner Company';
            const companyEmail = apt.contactEmail || apt.company?.email || '—';
            const statusText = String(app.status || 'pending').replace('_', ' ').toUpperCase();

            return (
              <div
                key={app._id}
                style={{
                  width: '100%',
                  background: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: 24,
                  padding: '20px 24px',
                  boxShadow: '0 4px 18px rgba(0,0,0,0.03)',
                }}
              >
                {/* Top Strip */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, paddingBottom: 16, borderBottom: '1px solid #f0f0f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div
                      style={{
                        width: 72,
                        height: 56,
                        borderRadius: 14,
                        overflow: 'hidden',
                        background: '#f3f4f6',
                        border: '1px solid #e5e7eb',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {thumb ? (
                        <img src={thumb} alt={apt.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <HomeOutlined style={{ fontSize: 22, color: '#9ca3af' }} />
                      )}
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 17.5, fontWeight: 700, color: '#0b0b0b', letterSpacing: '-0.02em' }}>
                          {apt.title || 'Property'}
                        </span>
                        {app.unitNumber && (
                          <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 9px', borderRadius: 999, background: '#f3f4f6', color: '#0b0b0b', border: '1px solid #e5e7eb' }}>
                            Room {app.unitNumber}
                          </span>
                        )}
                        {(app.visaCategory || app.personalInfo?.visaCategory) && (
                          <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 9px', borderRadius: 999, background: '#f3f4f6', color: '#374151', border: '1px solid #e5e7eb', textTransform: 'capitalize' }}>
                            {String(app.visaCategory || app.personalInfo?.visaCategory).replace('_', ' ')}
                          </span>
                        )}
                        <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.06em', padding: '3px 10px', borderRadius: 999, ...statusBadgeStyle(app.status) }}>
                          {statusText}
                        </span>
                      </div>
                      <div style={{ fontSize: 13, color: '#6b7280', marginTop: 3, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <span><EnvironmentOutlined /> {apt.location || apt.propertyAddress || '—'}</span>
                        {(app.unitLayout || apt.layout) && <span>· {app.unitLayout || apt.layout}</span>}
                        {app.createdAt && <span>· Applied {new Date(app.createdAt).toLocaleDateString()}</span>}
                      </div>
                      {(() => {
                        const ids = getApplicationIds(app);
                        const copyId = (label: string, val: string) => {
                          navigator.clipboard?.writeText(val);
                          message.success(`${label} copied: ${val}`);
                        };
                        return (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                            {[
                              { label: 'App ID', val: ids.applicationId },
                              { label: 'Tracking ID', val: ids.trackingId },
                              { label: 'Order ID', val: ids.orderId },
                            ].map((item) => (
                              <span
                                key={item.label}
                                onClick={() => copyId(item.label, item.val)}
                                title={`Click to copy ${item.label}`}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  fontSize: 11,
                                  fontWeight: 600,
                                  padding: '2px 9px',
                                  borderRadius: 999,
                                  background: '#f4f4f5',
                                  border: '1px solid #e4e4e7',
                                  color: '#27272a',
                                  cursor: 'pointer',
                                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                                }}
                              >
                                <span style={{ color: '#71717a', fontFamily: 'inherit' }}>{item.label}:</span>
                                <span>{item.val}</span>
                                <CopyOutlined style={{ fontSize: 10, color: '#71717a' }} />
                              </span>
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  <div style={{ background: '#0b0b0b', color: '#ffffff', borderRadius: 14, padding: '8px 16px', textAlign: 'right' }}>
                    <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      {apt.listingPurpose === 'sale' ? 'Selling Price' : 'Monthly Rent'}
                    </div>
                    <div style={{ fontSize: 15.5, fontWeight: 700, marginTop: 1 }}>
                      {prefix}{Number(app.unitRent ?? apt.rent ?? 0).toLocaleString()}
                      {apt.listingPurpose !== 'sale' && <span style={{ fontSize: 11, fontWeight: 400, opacity: 0.75 }}> /mo</span>}
                    </div>
                  </div>
                </div>

                {/* Middle Info Strip */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10, marginTop: 14 }}>
                  <div style={{ background: '#fafafa', border: '1px solid #f0f0f0', borderRadius: 14, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
                    {mode === 'company' ? (
                      <img
                        src={getUserAvatarUrl(u.avatar || u.profilePicture || u.photo)}
                        alt={applicantName}
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (!img.dataset.fallback) {
                            img.dataset.fallback = '1';
                            img.src = getUserAvatarUrl(undefined);
                          }
                        }}
                        style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover', border: '1px solid #e5e7eb', flexShrink: 0 }}
                      />
                    ) : (
                      <BankOutlined style={{ fontSize: 18, color: '#0b0b0b' }} />
                    )}
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 10.5, color: '#6b7280' }}>{mode === 'company' ? 'Applicant' : 'Company'}</div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: '#0b0b0b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {mode === 'company' ? applicantName : companyName}
                      </div>
                    </div>
                  </div>
                  <div style={{ background: '#fafafa', border: '1px solid #f0f0f0', borderRadius: 14, padding: '10px 14px' }}>
                    <div style={{ fontSize: 10.5, color: '#6b7280', marginBottom: 2 }}><MailOutlined /> Email</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#0b0b0b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {mode === 'company' ? applicantEmail : companyEmail}
                    </div>
                  </div>
                  <div style={{ background: '#fafafa', border: '1px solid #f0f0f0', borderRadius: 14, padding: '10px 14px' }}>
                    <div style={{ fontSize: 10.5, color: '#6b7280', marginBottom: 2 }}><PhoneOutlined /> Phone</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#0b0b0b' }}>
                      {mode === 'company' ? applicantPhone : (apt.contactPhone || apt.company?.phone || '—')}
                    </div>
                  </div>
                  <div style={{ background: '#fafafa', border: '1px solid #f0f0f0', borderRadius: 14, padding: '10px 14px' }}>
                    <div style={{ fontSize: 10.5, color: '#6b7280', marginBottom: 2 }}><CalendarOutlined /> Desired Move-In</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#0b0b0b' }}>{moveIn}</div>
                  </div>
                </div>

                {/* Application Progress Journey Map (User & Company views; Company can click stops to mark stage) */}
                {(() => {
                  const isCompany = mode === 'company';
                  const trackingStage = app.trackingStage || 'application_taken';
                  const currentIdx = Math.max(0, TRACKING_STAGES.findIndex((s) => s.key === trackingStage));
                  const progressPct = Math.round(((currentIdx + 1) / TRACKING_STAGES.length) * 100);
                  const topRow = TRACKING_STAGES.slice(0, 4);
                  const bottomRow = [...TRACKING_STAGES.slice(4, 8)].reverse();
                  const isUpdating = trackingLoadingId === app._id;
                  const draft = trackingDrafts[app._id] || {
                    movingDate: app.movingDate ? String(app.movingDate).slice(0, 10) : '',
                    contractStartDate: app.contractStartDate ? String(app.contractStartDate).slice(0, 10) : '',
                    reviewNotes: app.reviewNotes || '',
                  };
                  const updateDraft = (patch: Partial<typeof draft>) =>
                    setTrackingDrafts((prev) => ({ ...prev, [app._id]: { ...draft, ...patch } }));

                  const renderMapNode = (stage: typeof TRACKING_STAGES[number], origIdx: number) => {
                    const isCompleted = origIdx < currentIdx;
                    const isCurrent = origIdx === currentIdx;
                    const iconColor = isCurrent ? '#0b0b0b' : isCompleted ? '#ffffff' : '#6b7280';

                    return (
                      <div
                        key={stage.key}
                        onClick={() => {
                          if (isCompany && !isUpdating && stage.key !== trackingStage) {
                            handleUpdateTrackingStage(app, stage.key, draft);
                          }
                        }}
                        title={isCompany ? `Click to mark stage: ${stage.label}` : stage.label}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          textAlign: 'center',
                          position: 'relative',
                          zIndex: 2,
                          cursor: isCompany ? (isUpdating ? 'wait' : 'pointer') : 'default',
                          opacity: isUpdating ? 0.7 : 1,
                          transition: 'transform 0.15s ease',
                        }}
                      >
                        {/* Map Pin Marker */}
                        <div
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: '50%',
                            background: isCurrent ? '#ffffff' : isCompleted ? '#0b0b0b' : '#ffffff',
                            border: isCurrent
                              ? '3px solid #0b0b0b'
                              : isCompleted
                              ? '3px solid #0b0b0b'
                              : '2px dashed #d4d4d8',
                            boxShadow: isCurrent ? '0 0 0 5px rgba(11,11,11,0.12)' : '0 2px 6px rgba(0,0,0,0.05)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: 8,
                          }}
                        >
                          <span style={{ color: iconColor, fontSize: 15, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>
                            {isCompleted ? <CheckOutlined style={{ color: '#ffffff', fontSize: 13 }} /> : React.cloneElement(stage.icon, { style: { color: iconColor, fontSize: 15 } })}
                          </span>
                        </div>

                        {/* Stage Card */}
                        <div
                          style={{
                            width: '100%',
                            background: isCurrent ? '#0b0b0b' : '#ffffff',
                            border: isCurrent ? '1px solid #0b0b0b' : isCompleted ? '1px solid #d4d4d8' : '1px solid #ececec',
                            borderRadius: 14,
                            padding: '10px 10px',
                            minHeight: 74,
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                          }}
                        >
                          <span
                            style={{
                              fontSize: 9.5,
                              fontWeight: 700,
                              letterSpacing: '0.07em',
                              textTransform: 'uppercase',
                              padding: '2px 7px',
                              borderRadius: 999,
                              marginBottom: 4,
                              background: isCurrent ? 'rgba(255,255,255,0.18)' : isCompleted ? '#dcfce7' : '#f4f4f5',
                              color: isCurrent ? '#ffffff' : isCompleted ? '#166534' : '#71717a',
                            }}
                          >
                            {isCompleted ? 'Done' : isCurrent ? (isCompany ? 'Current Stage' : 'You Are Here') : `Stop 0${origIdx + 1}`}
                          </span>
                          <div
                            style={{
                              fontSize: 12,
                              fontWeight: isCurrent || isCompleted ? 700 : 500,
                              color: isCurrent ? '#ffffff' : isCompleted ? '#0b0b0b' : '#52525b',
                              lineHeight: 1.3,
                            }}
                          >
                            {stage.label}
                          </div>
                        </div>
                      </div>
                    );
                  };

                  return (
                    <div
                      style={{
                        marginTop: 14,
                        backgroundColor: '#fafafa',
                        backgroundImage: 'radial-gradient(#d4d4d8 1px, transparent 1px)',
                        backgroundSize: '18px 18px',
                        border: '1px solid #ececec',
                        borderRadius: 18,
                        padding: '16px 18px 18px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: '#ffffff', border: '1px solid #e5e7eb', padding: '4px 12px', borderRadius: 999 }}>
                          <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#0b0b0b', display: 'inline-block' }} />
                          <span style={{ fontSize: 11.5, fontWeight: 700, color: '#0b0b0b' }}>
                            Stop {currentIdx + 1} of {TRACKING_STAGES.length}: {TRACKING_STAGES[currentIdx]?.label}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          {isCompany && (
                            <span style={{ fontSize: 11, fontWeight: 600, color: '#52525b', background: '#ffffff', border: '1px dashed #a1a1aa', padding: '3px 10px', borderRadius: 999 }}>
                              Click any stop below to mark stage
                            </span>
                          )}
                          <span style={{ background: '#0b0b0b', color: '#ffffff', fontSize: 11, fontWeight: 700, padding: '4px 11px', borderRadius: 999 }}>
                            {progressPct}% Journey Complete
                          </span>
                        </div>
                      </div>

                      {/* Top Row: Stops 1 -> 4 */}
                      <div style={{ position: 'relative', marginBottom: 22 }}>
                        <div
                          style={{
                            position: 'absolute',
                            top: 20,
                            left: '12.5%',
                            right: '12.5%',
                            height: 3,
                            backgroundImage: 'repeating-linear-gradient(90deg, #d4d4d8 0 8px, transparent 8px 15px)',
                            zIndex: 1,
                          }}
                        />
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, position: 'relative', zIndex: 2 }}>
                          {topRow.map((stage, idx) => renderMapNode(stage, idx))}
                        </div>
                      </div>

                      {/* U-Turn Indicator */}
                      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingRight: '10%', marginTop: -14, marginBottom: 8 }}>
                        <span
                          style={{
                            background: '#ffffff',
                            border: '1px dashed #a1a1aa',
                            borderRadius: 999,
                            padding: '2px 10px',
                            fontSize: 10.5,
                            fontWeight: 700,
                            color: '#52525b',
                          }}
                        >
                          ↓ Next Stage
                        </span>
                      </div>

                      {/* Bottom Row: Stops 8 <- 5 */}
                      <div style={{ position: 'relative' }}>
                        <div
                          style={{
                            position: 'absolute',
                            top: 20,
                            left: '12.5%',
                            right: '12.5%',
                            height: 3,
                            backgroundImage: 'repeating-linear-gradient(90deg, #d4d4d8 0 8px, transparent 8px 15px)',
                            zIndex: 1,
                          }}
                        />
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, position: 'relative', zIndex: 2 }}>
                          {bottomRow.map((stage) => {
                            const origIdx = TRACKING_STAGES.findIndex((s) => s.key === stage.key);
                            return renderMapNode(stage, origIdx);
                          })}
                        </div>
                      </div>

                      {/* Company Manual Tracking Controls (Stage + Dates + Notes) */}
                      {isCompany && (
                        <div
                          style={{
                            marginTop: 16,
                            paddingTop: 14,
                            borderTop: '1px solid #e5e7eb',
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                            gap: 10,
                            alignItems: 'end',
                          }}
                        >
                          <div>
                            <div style={{ fontSize: 10.5, fontWeight: 700, color: '#52525b', textTransform: 'uppercase', marginBottom: 4 }}>
                              Tracking Stage
                            </div>
                            <Select
                              value={trackingStage}
                              disabled={isUpdating}
                              onChange={(val) => handleUpdateTrackingStage(app, val, draft)}
                              style={{ width: '100%' }}
                              options={TRACKING_STAGES.map((s, idx) => ({
                                value: s.key,
                                label: `${idx + 1}. ${s.label}`,
                              }))}
                            />
                          </div>
                          <div>
                            <div style={{ fontSize: 10.5, fontWeight: 700, color: '#52525b', textTransform: 'uppercase', marginBottom: 4 }}>
                              Moving Date
                            </div>
                            <input
                              type="date"
                              value={draft.movingDate}
                              onChange={(e) => updateDraft({ movingDate: e.target.value })}
                              style={{ width: '100%', height: 32, borderRadius: 8, border: '1px solid #d9d9d9', padding: '0 10px', fontSize: 13, background: '#ffffff' }}
                            />
                          </div>
                          <div>
                            <div style={{ fontSize: 10.5, fontWeight: 700, color: '#52525b', textTransform: 'uppercase', marginBottom: 4 }}>
                              Contract Start Date
                            </div>
                            <input
                              type="date"
                              value={draft.contractStartDate}
                              onChange={(e) => updateDraft({ contractStartDate: e.target.value })}
                              style={{ width: '100%', height: 32, borderRadius: 8, border: '1px solid #d9d9d9', padding: '0 10px', fontSize: 13, background: '#ffffff' }}
                            />
                          </div>
                          <div>
                            <div style={{ fontSize: 10.5, fontWeight: 700, color: '#52525b', textTransform: 'uppercase', marginBottom: 4 }}>
                              Tracking Note (Optional)
                            </div>
                            <Input
                              value={draft.reviewNotes}
                              onChange={(e) => updateDraft({ reviewNotes: e.target.value })}
                              placeholder="Add status note..."
                              style={{ borderRadius: 8 }}
                            />
                          </div>
                          <div>
                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={() => handleUpdateTrackingStage(app, trackingStage, draft)}
                              style={{
                                width: '100%',
                                height: 32,
                                borderRadius: 999,
                                background: '#0b0b0b',
                                color: '#ffffff',
                                border: '1px solid #0b0b0b',
                                fontSize: 12.5,
                                fontWeight: 700,
                                cursor: isUpdating ? 'wait' : 'pointer',
                              }}
                            >
                              {isUpdating ? 'Saving...' : 'Save Tracking'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Bottom Action Strip */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 16, paddingTop: 14, borderTop: '1px solid #f0f0f0' }}>
                  {mode === 'user' && (
                    <button
                      type="button"
                      onClick={() => navigate('/track-applied-apartments')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        borderRadius: 999,
                        height: 38,
                        padding: '0 18px',
                        backgroundColor: '#ffffff',
                        border: '1px solid #0b0b0b',
                        color: '#0b0b0b',
                        fontSize: 13.5,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <CompassOutlined />
                      <span>Track Application</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedApp(app)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      borderRadius: 999,
                      height: 38,
                      padding: '0 18px',
                      backgroundColor: '#0b0b0b',
                      border: '1px solid #0b0b0b',
                      color: '#ffffff',
                      fontSize: 13.5,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <EyeOutlined />
                    <span>View Full Details</span>
                  </button>

                  {mode === 'company' ? (
                    <>
                      {app.status !== 'approved' && (
                        <Popconfirm
                          placement="topRight"
                          title="Approve this application?"
                          okText="Approve"
                          cancelText="Cancel"
                          onConfirm={() => handleUpdateStatus(app, 'approved')}
                        >
                          <button
                            type="button"
                            disabled={actionLoadingId === app._id}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              borderRadius: 999,
                              height: 38,
                              padding: '0 18px',
                              backgroundColor: '#16a34a',
                              border: '1px solid #16a34a',
                              color: '#ffffff',
                              fontSize: 13.5,
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            <CheckOutlined />
                            <span>Approve</span>
                          </button>
                        </Popconfirm>
                      )}
                      {app.status !== 'rejected' && (
                        <Popconfirm
                          placement="topRight"
                          title="Reject this application?"
                          okText="Reject"
                          okButtonProps={{ danger: true }}
                          cancelText="Cancel"
                          onConfirm={() => handleUpdateStatus(app, 'rejected')}
                        >
                          <button
                            type="button"
                            disabled={actionLoadingId === app._id}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              borderRadius: 999,
                              height: 38,
                              padding: '0 18px',
                              backgroundColor: '#dc2626',
                              border: '1px solid #dc2626',
                              color: '#ffffff',
                              fontSize: 13.5,
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            <CloseOutlined />
                            <span>Reject</span>
                          </button>
                        </Popconfirm>
                      )}
                    </>
                  ) : (
                    <Popconfirm
                      placement="topRight"
                      title="Cancel this application?"
                      description="This will remove your application and notify both you and the company via email."
                      okText="Yes, Cancel"
                      okButtonProps={{ danger: true }}
                      cancelText="Keep"
                      onConfirm={() => handleCancel(app)}
                    >
                      <button
                        type="button"
                        disabled={actionLoadingId === app._id}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          borderRadius: 999,
                          height: 38,
                          padding: '0 18px',
                          backgroundColor: '#dc2626',
                          border: '1px solid #dc2626',
                          color: '#ffffff',
                          fontSize: 13.5,
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        <DeleteOutlined />
                        <span>Cancel Application</span>
                      </button>
                    </Popconfirm>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full-Page Application Details Modal */}
      <Modal
        wrapClassName="sol-modal"
        open={!!selectedApp}
        onCancel={() => setSelectedApp(null)}
        footer={null}
        width="96vw"
        style={{ maxWidth: 1400, top: 20 }}
        title={
          selectedApp && (
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color: '#6b7280', textTransform: 'uppercase', marginBottom: 4 }}>
                APPLICATION FULL DETAILS
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#0b0b0b' }}>
                {selectedApp.apartment?.title || 'Property'}
                {selectedApp.unitNumber ? ` — Room ${selectedApp.unitNumber}` : ''}
              </div>
            </div>
          )
        }
      >
        {selectedApp && (
          <div style={{ paddingTop: 6, maxHeight: '80vh', overflowY: 'auto', paddingRight: 6 }}>
            {renderSectionGrid('Property Summary', {
              title: selectedApp.apartment?.title,
              room: selectedApp.unitNumber ? `Room ${selectedApp.unitNumber}` : undefined,
              location: selectedApp.apartment?.location || selectedApp.apartment?.propertyAddress,
              layout: selectedApp.apartment?.layout,
              price: selectedApp.apartment?.rent
                ? `${(selectedApp.apartment?.currency && selectedApp.apartment.currency !== 'JPY' ? `${selectedApp.apartment.currency} ` : '¥')}${Number(selectedApp.apartment.rent).toLocaleString()}`
                : undefined,
              status: String(selectedApp.status || 'pending').replace('_', ' ').toUpperCase(),
              appliedDate: selectedApp.createdAt ? new Date(selectedApp.createdAt).toLocaleString() : undefined,
            })}
            <Divider style={{ margin: '12px 0' }} />
            {renderSectionGrid('Personal Information', selectedApp.personalInfo)}
            {(() => {
              const cat = String(selectedApp.visaCategory || selectedApp.personalInfo?.visaCategory || '').toLowerCase();
              const sectionTitle =
                cat.includes('student')
                  ? 'Student & School Details'
                  : cat.includes('family')
                  ? 'Family & Sponsor Details'
                  : cat.includes('visit')
                  ? 'Visit & Stay Details'
                  : cat.includes('self') || cat.includes('business')
                  ? 'Business & Self-Employment Details'
                  : 'Employment / Status Details';
              return renderSectionGrid(sectionTitle, selectedApp.statusDetails || selectedApp.employmentInfo);
            })()}
            {renderSectionGrid('Emergency Contact (Local)', selectedApp.emergencyContactJapan)}
            {renderSectionGrid('Emergency Contact (Home Country)', selectedApp.emergencyContactHomeCountry)}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18, paddingTop: 14, borderTop: '1px solid #ececec' }}>
              <Button onClick={() => setSelectedApp(null)} style={{ borderRadius: 999, height: 38, padding: '0 20px' }}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AppliedPropertiesPanel;
