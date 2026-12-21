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
  Select,
  Table,
  Pagination,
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
  PlusOutlined,
  EditOutlined,
  LockOutlined,
} from '@ant-design/icons';
import { useSubAgentResourcePermissions } from './SubAgentPermissionGate';
import housingRequestService, { HousingRequest } from '../services/housingRequestService';
import companyCustomerService, { CompanyCustomerOption } from '../services/companyCustomerService';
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
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [reqCountryFilter, setReqCountryFilter] = useState<string | undefined>(undefined);
  const [reqVisaFilter, setReqVisaFilter] = useState<string | undefined>(undefined);
  const [reqPage, setReqPage] = useState<number>(1);
  const [reqPageSize, setReqPageSize] = useState<number>(6);
  const permGate = useSubAgentResourcePermissions(mode === 'company', 'property_request');
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Company Add / Edit Property Request modal state
  const [formModalOpen, setFormModalOpen] = useState<boolean>(false);
  const [editingRequest, setEditingRequest] = useState<HousingRequest | null>(null);
  const [savingForm, setSavingForm] = useState<boolean>(false);
  const [customers, setCustomers] = useState<CompanyCustomerOption[]>([]);
  const [loadingCustomers, setLoadingCustomers] = useState<boolean>(false);
  const [reqForm, setReqForm] = useState<any>({
    targetUserId: '',
    customerName: '',
    customerEmail: '',
    country: 'Japan',
    customCountry: '',
    prefecture: '',
    city: '',
    stationName: '',
    visaType: 'Student Visa',
    moveInDate: '',
    schoolName: '',
    workplaceName: '',
    rentBudget: '',
    initialCost: '',
    numberOfPersons: '1',
    relation: '',
    hasJapaneseEmergencyContact: 'Yes',
    customerSnsLink: '',
    customerSnsGroupLink: '',
    additionalNotes: '',
  });

  const COMMON_COUNTRIES = [
    'Japan', 'Sri Lanka', 'India', 'Nepal', 'Bangladesh', 'Vietnam', 'Philippines',
    'Indonesia', 'China', 'South Korea', 'United States', 'United Kingdom',
    'Australia', 'Canada', 'Germany', 'France', 'Malaysia', 'Thailand', 'Other',
  ];

  const VISA_OPTIONS = [
    'Student Visa', 'Work Visa', 'Engineer / Specialist', 'Specified Skilled Worker (SSW)',
    'Dependent / Family Visa', 'Spouse Visa', 'Permanent Resident', 'Business Manager',
    'Working Holiday', 'Tourist / Short-Term', 'Citizen / Local', 'Other',
  ];

  const loadCustomersList = async () => {
    setLoadingCustomers(true);
    try {
      const list = await companyCustomerService.searchCustomers('');
      setCustomers(list);
    } catch {
      // silent
    } finally {
      setLoadingCustomers(false);
    }
  };

  const openAddRequestModal = () => {
    setEditingRequest(null);
    setReqForm({
      targetUserId: '',
      customerName: '',
      customerEmail: '',
      country: 'Japan',
      customCountry: '',
      prefecture: '',
      city: '',
      stationName: '',
      visaType: 'Student Visa',
      moveInDate: '',
      schoolName: '',
      workplaceName: '',
      rentBudget: '',
      initialCost: '',
      numberOfPersons: '1',
      relation: '',
      hasJapaneseEmergencyContact: 'Yes',
      customerSnsLink: '',
      customerSnsGroupLink: '',
      additionalNotes: '',
    });
    setFormModalOpen(true);
    loadCustomersList();
  };

  const openEditRequestModal = (req: HousingRequest) => {
    setEditingRequest(req);
    const isCommonCountry = COMMON_COUNTRIES.includes(String(req.country || ''));
    setReqForm({
      targetUserId: req.customerUserId || (req.customerId && req.customerId !== 'anonymous' ? req.customerId : ''),
      customerName: req.customerName || '',
      customerEmail: req.customerEmail || '',
      country: isCommonCountry ? (req.country || 'Japan') : (req.country ? 'Other' : 'Japan'),
      customCountry: isCommonCountry ? '' : (req.country || ''),
      prefecture: req.prefecture || '',
      city: req.city || '',
      stationName: req.stationName || '',
      visaType: req.visaType || 'Student Visa',
      moveInDate: req.moveInDate ? String(req.moveInDate).slice(0, 10) : '',
      schoolName: req.schoolName || req.schoolLocation || '',
      workplaceName: req.workplaceName || req.workplaceLocation || '',
      rentBudget: req.rentBudget || '',
      initialCost: req.initialCost || '',
      numberOfPersons: req.numberOfPersons || req.residents || '1',
      relation: req.relation || '',
      hasJapaneseEmergencyContact: req.hasJapaneseEmergencyContact || 'Yes',
      customerSnsLink: req.customerSnsLink || '',
      customerSnsGroupLink: req.customerSnsGroupLink || '',
      additionalNotes: req.additionalNotes || '',
    });
    setFormModalOpen(true);
    loadCustomersList();
  };

  const handleSavePropertyRequestForm = async () => {
    if (!editingRequest && !reqForm.targetUserId) {
      message.warning('Please select a registered user.');
      return;
    }
    if (!reqForm.customerName?.trim() || !reqForm.rentBudget?.trim() || !reqForm.initialCost?.trim() || !reqForm.moveInDate?.trim()) {
      message.warning('Please fill in Name, Average Rent, Max Initial Cost, and Moving Date.');
      return;
    }
    const resolvedCountry =
      reqForm.country === 'Other' && reqForm.customCountry?.trim()
        ? reqForm.customCountry.trim()
        : reqForm.country;

    const payload: any = {
      ...(reqForm.targetUserId ? { targetUserId: reqForm.targetUserId, customerId: reqForm.targetUserId, customerUserId: reqForm.targetUserId } : {}),
      customerName: reqForm.customerName.trim(),
      customerEmail: reqForm.customerEmail?.trim() || 'anonymous@seahome.net',
      requestDate: new Date().toISOString(),
      status: editingRequest?.status || 'pending',
      country: resolvedCountry,
      prefecture: reqForm.prefecture?.trim() || '',
      city: reqForm.city?.trim() || '',
      stationName: reqForm.stationName?.trim() || '',
      visaType: reqForm.visaType || '',
      moveInDate: reqForm.moveInDate,
      schoolName: reqForm.schoolName?.trim() || '',
      workplaceName: reqForm.workplaceName?.trim() || '',
      rentBudget: reqForm.rentBudget.trim(),
      initialCost: reqForm.initialCost.trim(),
      numberOfPersons: String(reqForm.numberOfPersons || '').trim(),
      relation: reqForm.relation?.trim() || '',
      hasJapaneseEmergencyContact: reqForm.hasJapaneseEmergencyContact || '',
      customerSnsLink: reqForm.customerSnsLink?.trim() || '',
      customerSnsGroupLink: reqForm.customerSnsGroupLink?.trim() || '',
      additionalNotes: reqForm.additionalNotes?.trim() || '',
    };

    setSavingForm(true);
    try {
      const res = editingRequest?._id
        ? await housingRequestService.updateCompanyHousingRequest(editingRequest._id, payload)
        : await housingRequestService.submitHousingRequest(payload);
      if (res.success) {
        if (!editingRequest) {
          if (Array.isArray((res as any).companyEmails) && (res as any).companyEmails.length > 0) {
            frontendMailService
              .sendPropertyRequestBroadcastEmail((res as any).companyEmails, payload)
              .catch(() => {});
          }
          if (payload.customerEmail && payload.customerEmail !== 'anonymous@seahome.net') {
            frontendMailService
              .sendPropertyRequestSubmittedUserEmail(payload.customerEmail, payload)
              .catch(() => {});
          }
        }
        permGate.notifyCompanyAction(
          'Property Request',
          editingRequest ? 'Updated' : 'Created',
          `Property Request — ${payload.customerName || 'Customer'}`
        );
        message.success(
          editingRequest
            ? 'Property request updated (synced with User Dashboard).'
            : 'Property request created for user (only for your company & email notifications sent).'
        );
        setFormModalOpen(false);
        setEditingRequest(null);
        await loadRequests(true);
      } else {
        message.error(res.message || 'Failed to save property request');
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to save property request');
    } finally {
      setSavingForm(false);
    }
  };

  const handleDeleteCompanyRequest = async (req: HousingRequest) => {
    if (!req._id) return;
    setActionLoadingId(req._id);
    try {
      const res = await housingRequestService.deleteCompanyHousingRequest(req._id);
      if (res.success) {
        message.success('Property request deleted from both Company and User dashboards.');
        permGate.notifyCompanyAction('Property Request', 'Deleted', `Property Request — ${req.customerName || 'Customer'}`);
        if (selectedRequest?._id === req._id) setSelectedRequest(null);
        await loadRequests(true);
      } else {
        message.error(res.message || 'Failed to delete property request');
      }
    } finally {
      setActionLoadingId(null);
    }
  };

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

  const reqCountryOptions = useMemo(() => {
    const s = new Set<string>();
    requests.forEach((r) => { if (r.country) s.add(r.country); });
    return Array.from(s).sort();
  }, [requests]);

  const reqVisaOptions = useMemo(() => {
    const s = new Set<string>();
    requests.forEach((r) => { if (r.visaType) s.add(r.visaType); });
    return Array.from(s).sort();
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((r) => {
      if (reqCountryFilter && String(r.country || '').toLowerCase() !== reqCountryFilter.toLowerCase()) return false;
      if (reqVisaFilter && String(r.visaType || '').toLowerCase() !== reqVisaFilter.toLowerCase()) return false;
      if (!q) return true;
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
        permGate.notifyCompanyAction('Property Request', ignore ? 'Ignored' : 'Restored', `Property Request — ${req.customerName || 'Customer'}`);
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
        permGate.notifyCompanyAction('Property Request', 'Accepted', `Property Request — ${req.customerName || 'Customer'}`);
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

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          {mode === 'company' && (
            <button
              type="button"
              onClick={openAddRequestModal}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                height: 44,
                padding: '0 20px',
                borderRadius: 999,
                background: '#ffffff',
                color: '#0b0b0b',
                border: '1px solid #ffffff',
                fontSize: 13.5,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <PlusOutlined />
              <span>Add Property Request</span>
            </button>
          )}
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
            onChange={(e) => { setSearchQuery(e.target.value); setReqPage(1); }}
            allowClear
            style={{ width: 240, height: 38, borderRadius: 999, background: '#f7f7f7', borderColor: '#e5e5e5' }}
          />
          <Select
            allowClear
            showSearch
            placeholder="Country"
            value={reqCountryFilter}
            onChange={(v) => { setReqCountryFilter(v); setReqPage(1); }}
            style={{ width: 140 }}
            options={reqCountryOptions.map((c) => ({ value: c, label: c }))}
          />
          <Select
            allowClear
            showSearch
            placeholder="Visa Type"
            value={reqVisaFilter}
            onChange={(v) => { setReqVisaFilter(v); setReqPage(1); }}
            style={{ width: 145 }}
            options={reqVisaOptions.map((v) => ({ value: v, label: v }))}
          />
          {(searchQuery.trim() || reqCountryFilter || reqVisaFilter) && (
            <Button size="small" style={{ borderRadius: 999 }} onClick={() => { setSearchQuery(''); setReqCountryFilter(undefined); setReqVisaFilter(undefined); setReqPage(1); }}>
              Clear
            </Button>
          )}
          <div style={{ display: 'inline-flex', background: '#f4f4f5', border: '1px solid #e5e7eb', borderRadius: 999, padding: 3 }}>
            {(['cards', 'table'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setViewMode(m)}
                style={{
                  height: 30,
                  padding: '0 14px',
                  borderRadius: 999,
                  border: 'none',
                  background: viewMode === m ? '#0b0b0b' : 'transparent',
                  color: viewMode === m ? '#ffffff' : '#52525b',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                }}
              >
                {m}
              </button>
            ))}
          </div>
          <Button
            shape="circle"
            icon={<ReloadOutlined />}
            loading={refreshing}
            onClick={() => loadRequests(true)}
            aria-label="Refresh property requests"
            style={{ width: 38, height: 38, borderColor: '#d4d4d4', color: '#0b0b0b' }}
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
      ) : viewMode === 'table' ? (
        <div style={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: 20, padding: 14, overflowX: 'auto' }}>
          <Table
            rowKey="_id"
            dataSource={filteredRequests}
            pagination={{ pageSize: 10, showSizeChanger: true, pageSizeOptions: ['6', '10', '20', '50'] }}
            columns={[
              { title: 'Customer', dataIndex: 'customerName', key: 'customerName', render: (v: string) => <strong>{v || 'User'}</strong> },
              { title: 'Location', key: 'location', render: (_: any, r: HousingRequest) => [r.country, r.prefecture, r.city].filter(Boolean).join(', ') || '—' },
              { title: 'Layout', dataIndex: 'layout', key: 'layout', render: (v: string) => v || '—' },
              { title: 'Visa', dataIndex: 'visaType', key: 'visaType', render: (v: string) => v || '—' },
              { title: 'Status', dataIndex: 'status', key: 'status', render: (v: string) => <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 9px', borderRadius: 999, background: '#f4f4f5', textTransform: 'uppercase' }}>{v || 'pending'}</span> },
              { title: 'Date', key: 'date', render: (_: any, r: HousingRequest) => (r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '—') },
              {
                title: 'Actions',
                key: 'actions',
                render: (_: any, req: HousingRequest) => (
                  <Button size="small" style={{ borderRadius: 999 }} onClick={() => setSelectedRequest(req)}>
                    View Details
                  </Button>
                ),
              },
            ]}
          />
        </div>
      ) : (
        <>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filteredRequests
            .slice((Math.min(reqPage, Math.max(1, Math.ceil(filteredRequests.length / reqPageSize))) - 1) * reqPageSize, Math.min(reqPage, Math.max(1, Math.ceil(filteredRequests.length / reqPageSize))) * reqPageSize)
            .map((req) => {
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
                  borderRadius: 20,
                  padding: 'clamp(14px, 3vw, 22px)',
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
                        {mode === 'user' && Array.isArray((req as any).targetCompanies) && (req as any).targetCompanies.length > 0 && (
                          <div style={{ display: 'inline-flex', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                            <span style={{ fontSize: 11, fontWeight: 600, color: '#6b7280' }}>Sent to:</span>
                            {(req as any).targetCompanies.map((c: any) => (
                              <button
                                key={c.id}
                                type="button"
                                onClick={() => { window.location.href = `/agent/${c.id}`; }}
                                title={`View ${c.name} portfolio`}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 6,
                                  fontSize: 11.5,
                                  fontWeight: 600,
                                  padding: '3px 10px 3px 4px',
                                  borderRadius: 999,
                                  background: '#ffffff',
                                  border: '1px solid #d4d4d8',
                                  color: '#0b0b0b',
                                  cursor: 'pointer',
                                  boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
                                }}
                              >
                                <span
                                  style={{
                                    width: 18,
                                    height: 18,
                                    borderRadius: '50%',
                                    background: '#0b0b0b',
                                    color: '#ffffff',
                                    fontSize: 10,
                                    fontWeight: 700,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  }}
                                >
                                  {String(c.name || 'C').charAt(0).toUpperCase()}
                                </span>
                                <span>{c.name}</span>
                                <span style={{ fontSize: 10, color: '#6b7280' }}>↗</span>
                              </button>
                            ))}
                          </div>
                        )}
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
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8, width: '100%', maxWidth: 320 }}>
                    <div style={{ background: '#0b0b0b', color: '#ffffff', borderRadius: 14, padding: '8px 12px', minWidth: 0 }}>
                      <div style={{ fontSize: 9.5, color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Average Rent
                      </div>
                      <div style={{ fontSize: 14.5, fontWeight: 700, marginTop: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{req.rentBudget || '—'}</div>
                    </div>
                    <div style={{ background: '#f7f7f7', color: '#0b0b0b', border: '1px solid #e5e5e5', borderRadius: 14, padding: '8px 12px', minWidth: 0 }}>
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
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 130px), 1fr))',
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

                    {mode === 'company' ? (() => {
                      const access = permGate.getAccess(String(req._id || ''), [(req as any).submittedBy?.userId]);
                      const ownerLabel = (req as any).submittedBy?.name
                        ? `${(req as any).submittedBy.role === 'company_agent' ? 'Sub-Agent' : 'Company'} · ${(req as any).submittedBy.name}`
                        : 'Company Owner';
                      return (
                      <>
                        {access.canEdit && (
                        <Button
                          icon={<EditOutlined />}
                          onClick={() => openEditRequestModal(req)}
                          style={{ borderRadius: 999, height: 38, borderColor: '#d4d4d8', color: '#0b0b0b', fontWeight: 600, padding: '0 16px' }}
                        >
                          Edit
                        </Button>
                        )}
                        {access.canApprove && !req.isIgnored && (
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
                        {access.canApprove && (req.isIgnored ? (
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
                        ))}
                        {access.canDelete && (
                        <Popconfirm
                          placement="topRight"
                          title="Delete this property request?"
                          description="This permanently removes it from both Company and User dashboards."
                          okText="Delete"
                          okButtonProps={{ danger: true }}
                          cancelText="Cancel"
                          onConfirm={() => handleDeleteCompanyRequest(req)}
                        >
                          <Button
                            icon={<DeleteOutlined />}
                            loading={actionLoadingId === req._id}
                            style={{ borderRadius: 999, height: 38, borderColor: '#fecaca', color: '#dc2626', fontWeight: 600, padding: '0 16px' }}
                          >
                            Delete
                          </Button>
                        </Popconfirm>
                        )}
                        {(!access.canEdit || !access.canApprove || !access.canDelete) && (
                          access.pendingReq ? (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, height: 38, padding: '0 14px', borderRadius: 999, background: '#fef3c7', color: '#92400e', fontSize: 12.5, fontWeight: 700 }}>
                              <LockOutlined /> Pending Approval
                            </span>
                          ) : (
                            <Button
                              icon={<LockOutlined />}
                              onClick={() => permGate.openRequestModal(String(req._id || ''), `Property Request — ${req.customerName || 'Customer'}`, ownerLabel)}
                              style={{ borderRadius: 999, height: 38, borderColor: '#0b0b0b', color: '#0b0b0b', fontWeight: 700, padding: '0 16px' }}
                            >
                              Request Permission
                            </Button>
                          )
                        )}
                      </>
                      );
                    })() : (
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
        {filteredRequests.length > reqPageSize && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18 }}>
            <Pagination
              current={Math.min(reqPage, Math.max(1, Math.ceil(filteredRequests.length / reqPageSize)))}
              pageSize={reqPageSize}
              total={filteredRequests.length}
              showSizeChanger
              pageSizeOptions={['6', '12', '24']}
              showTotal={(total, range) => `${range[0]}–${range[1]} of ${total} requests`}
              onChange={(p, s) => { setReqPage(p); setReqPageSize(s); }}
            />
          </div>
        )}
        </>
      )}

      {/* Full Details Modal */}
      {permGate.modalElement}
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
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: 10 }}>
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

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 10 }}>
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

      {/* Company: Add / Edit Real Property Request for User Modal */}
      <Modal
        wrapClassName="sol-modal"
        open={formModalOpen}
        onCancel={() => {
          setFormModalOpen(false);
          setEditingRequest(null);
        }}
        footer={null}
        width={780}
        title={
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color: '#6b7280', textTransform: 'uppercase', marginBottom: 4 }}>
              COMPANY ON BEHALF OF USER
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#0b0b0b' }}>
              {editingRequest ? 'Edit Property Request' : 'Add Property Request for User'}
            </div>
          </div>
        }
      >
        <div style={{ paddingTop: 8, maxHeight: '76vh', overflowY: 'auto', paddingRight: 4 }}>
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#18181b', marginBottom: 5 }}>
              Search &amp; Select Registered User {!editingRequest ? '*' : '(Optional to Reassign)'}
            </div>
            <Select
              showSearch
              allowClear
              loading={loadingCustomers}
              size="large"
              style={{ width: '100%' }}
              placeholder="Search user by name, email, or phone..."
              value={reqForm.targetUserId || undefined}
              onChange={(val) => {
                const picked = customers.find((c) => String(c._id) === String(val));
                setReqForm((prev: any) => ({
                  ...prev,
                  targetUserId: val || '',
                  ...(picked ? {
                    customerName: picked.name || prev.customerName,
                    customerEmail: picked.email || prev.customerEmail,
                  } : {}),
                }));
              }}
              filterOption={(input, option) =>
                String(option?.searchText || '').toLowerCase().includes(input.toLowerCase())
              }
              options={customers.map((c) => ({
                value: c._id,
                label: `${c.name || 'Unnamed'} — ${c.email}${c.phone ? ` (${c.phone})` : ''}`,
                searchText: `${c.name || ''} ${c.email || ''} ${c.phone || ''}`,
              }))}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 12 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Customer Name *</div>
              <Input
                value={reqForm.customerName}
                onChange={(e) => setReqForm((p: any) => ({ ...p, customerName: e.target.value }))}
                placeholder="Full name"
                style={{ borderRadius: 10, height: 38 }}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Customer Email *</div>
              <Input
                value={reqForm.customerEmail}
                onChange={(e) => setReqForm((p: any) => ({ ...p, customerEmail: e.target.value }))}
                placeholder="email@example.com"
                style={{ borderRadius: 10, height: 38 }}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Country</div>
              <Select
                showSearch
                value={reqForm.country}
                onChange={(v) => setReqForm((p: any) => ({ ...p, country: v }))}
                style={{ width: '100%', height: 38 }}
                options={COMMON_COUNTRIES.map((c) => ({ value: c, label: c }))}
              />
            </div>
            {reqForm.country === 'Other' && (
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Custom Country</div>
                <Input
                  value={reqForm.customCountry}
                  onChange={(e) => setReqForm((p: any) => ({ ...p, customCountry: e.target.value }))}
                  placeholder="Enter country"
                  style={{ borderRadius: 10, height: 38 }}
                />
              </div>
            )}
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Prefecture / State</div>
              <Input
                value={reqForm.prefecture}
                onChange={(e) => setReqForm((p: any) => ({ ...p, prefecture: e.target.value }))}
                placeholder="e.g., New York"
                style={{ borderRadius: 10, height: 38 }}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>City</div>
              <Input
                value={reqForm.city}
                onChange={(e) => setReqForm((p: any) => ({ ...p, city: e.target.value }))}
                placeholder="e.g., Downtown"
                style={{ borderRadius: 10, height: 38 }}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Near Stations</div>
              <Input
                value={reqForm.stationName}
                onChange={(e) => setReqForm((p: any) => ({ ...p, stationName: e.target.value }))}
                placeholder="e.g., Central Station"
                style={{ borderRadius: 10, height: 38 }}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Visa Type</div>
              <Select
                showSearch
                value={reqForm.visaType}
                onChange={(v) => setReqForm((p: any) => ({ ...p, visaType: v }))}
                style={{ width: '100%', height: 38 }}
                options={VISA_OPTIONS.map((v) => ({ value: v, label: v }))}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Moving Date *</div>
              <input
                type="date"
                value={reqForm.moveInDate}
                onChange={(e) => setReqForm((p: any) => ({ ...p, moveInDate: e.target.value }))}
                style={{ width: '100%', boxSizing: 'border-box', height: 38, borderRadius: 10, border: '1px solid #d9d9d9', padding: '0 12px', fontSize: 13.5 }}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Average Rent Budget *</div>
              <Input
                value={reqForm.rentBudget}
                onChange={(e) => setReqForm((p: any) => ({ ...p, rentBudget: e.target.value }))}
                placeholder="e.g., ¥80,000"
                style={{ borderRadius: 10, height: 38 }}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Max Initial Cost *</div>
              <Input
                value={reqForm.initialCost}
                onChange={(e) => setReqForm((p: any) => ({ ...p, initialCost: e.target.value }))}
                placeholder="e.g., ¥250,000"
                style={{ borderRadius: 10, height: 38 }}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Number of Persons</div>
              <Input
                value={reqForm.numberOfPersons}
                onChange={(e) => setReqForm((p: any) => ({ ...p, numberOfPersons: e.target.value }))}
                placeholder="e.g., 2"
                style={{ borderRadius: 10, height: 38 }}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Relation</div>
              <Input
                value={reqForm.relation}
                onChange={(e) => setReqForm((p: any) => ({ ...p, relation: e.target.value }))}
                placeholder="e.g., Family / Friends"
                style={{ borderRadius: 10, height: 38 }}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Local Emergency Contact</div>
              <Select
                value={reqForm.hasJapaneseEmergencyContact}
                onChange={(v) => setReqForm((p: any) => ({ ...p, hasJapaneseEmergencyContact: v }))}
                style={{ width: '100%', height: 38 }}
                options={[
                  { value: 'Yes', label: 'Yes' },
                  { value: 'No', label: 'No' },
                ]}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>School Name / Location</div>
              <Input
                value={reqForm.schoolName}
                onChange={(e) => setReqForm((p: any) => ({ ...p, schoolName: e.target.value }))}
                placeholder="Optional"
                style={{ borderRadius: 10, height: 38 }}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Workplace Name / Location</div>
              <Input
                value={reqForm.workplaceName}
                onChange={(e) => setReqForm((p: any) => ({ ...p, workplaceName: e.target.value }))}
                placeholder="Optional"
                style={{ borderRadius: 10, height: 38 }}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>SNS Link / WhatsApp / Phone</div>
              <Input
                value={reqForm.customerSnsLink}
                onChange={(e) => setReqForm((p: any) => ({ ...p, customerSnsLink: e.target.value }))}
                placeholder="WhatsApp, LINE, or phone"
                style={{ borderRadius: 10, height: 38 }}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>SNS Group Link / ID</div>
              <Input
                value={reqForm.customerSnsGroupLink}
                onChange={(e) => setReqForm((p: any) => ({ ...p, customerSnsGroupLink: e.target.value }))}
                placeholder="Optional"
                style={{ borderRadius: 10, height: 38 }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18, paddingTop: 14, borderTop: '1px solid #ececec' }}>
            <Button onClick={() => setFormModalOpen(false)} style={{ borderRadius: 999, height: 40, padding: '0 20px' }}>
              Cancel
            </Button>
            <Button
              type="primary"
              loading={savingForm}
              onClick={handleSavePropertyRequestForm}
              style={{ borderRadius: 999, height: 40, padding: '0 24px', background: '#0b0b0b', borderColor: '#0b0b0b', fontWeight: 600 }}
            >
              {editingRequest ? 'Save Changes' : 'Create Property Request'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default PropertyRequestsPanel;
