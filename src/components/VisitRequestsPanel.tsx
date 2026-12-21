import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Typography,
  Input,
  Button,
  Empty,
  Spin,
  Space,
  Popconfirm,
  Select,
  Modal,
  Image,
  Table,
  Pagination,
  message,
} from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  MailOutlined,
  PhoneOutlined,
  GlobalOutlined,
  CheckOutlined,
  CloseOutlined,
  CheckCircleOutlined,
  BankOutlined,
  CopyOutlined,
  DeleteOutlined,
  EyeOutlined,
  HomeOutlined,
  EditOutlined,
  PlusOutlined,
  LockOutlined,
} from '@ant-design/icons';
import { useSubAgentResourcePermissions } from './SubAgentPermissionGate';
import visitRequestService, { VisitRequest } from '../services/visitRequestService';
import companyCustomerService, {
  CompanyCustomerOption,
  CompanyPropertyOption,
} from '../services/companyCustomerService';
import frontendMailService from '../services/frontendMailService';
import { getUserAvatarUrl, normalizeImageUrl } from '../utils/imageUrl';

const { Title, Text } = Typography;

interface VisitRequestsPanelProps {
  mode: 'user' | 'company';
}

const statusBadgeStyle = (status?: string): React.CSSProperties => {
  const s = String(status || 'pending').toLowerCase();
  if (s === 'confirmed') return { background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0' };
  if (s === 'completed') return { background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' };
  if (s === 'cancelled') return { background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca' };
  return { background: '#0b0b0b', color: '#ffffff', border: '1px solid #0b0b0b' };
};

const getVisitId = (req: any) => {
  const raw = String(req?._id || '');
  const short = raw ? raw.slice(-8).toUpperCase() : '00000000';
  return `VST-${short}`;
};

const VisitRequestsPanel: React.FC<VisitRequestsPanelProps> = ({ mode }) => {
  const navigate = useNavigate();
  const [requests, setRequests] = useState<any[]>([]);
  const [selectedVisit, setSelectedVisit] = useState<any | null>(null);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [visitPropertyFilter, setVisitPropertyFilter] = useState<string | undefined>(undefined);
  const [visitCountryFilter, setVisitCountryFilter] = useState<string | undefined>(undefined);
  const [visitPage, setVisitPage] = useState<number>(1);
  const [visitPageSize, setVisitPageSize] = useState<number>(6);
  const permGate = useSubAgentResourcePermissions(mode === 'company', 'visit_request');
  const [editingVisit, setEditingVisit] = useState<any | null>(null);
  const [editDate, setEditDate] = useState<string>('');
  const [editTime, setEditTime] = useState<string>('');
  const [editNotes, setEditNotes] = useState<string>('');
  const [editStatus, setEditStatus] = useState<VisitRequest['status']>('pending');
  const [savingEdit, setSavingEdit] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Company: Add Visit Request for User modal state
  const [addModalOpen, setAddModalOpen] = useState<boolean>(false);
  const [customers, setCustomers] = useState<CompanyCustomerOption[]>([]);
  const [companyProperties, setCompanyProperties] = useState<CompanyPropertyOption[]>([]);
  const [loadingAddOptions, setLoadingAddOptions] = useState<boolean>(false);
  const [savingAdd, setSavingAdd] = useState<boolean>(false);
  const [addForm, setAddForm] = useState<{
    targetUserId: string;
    apartmentId: string;
    unitNumber: string;
    country: string;
    customCountry: string;
    preferredDate: string;
    preferredTime: string;
    additionalNotes: string;
  }>({
    targetUserId: '',
    apartmentId: '',
    unitNumber: '',
    country: 'Japan',
    customCountry: '',
    preferredDate: '',
    preferredTime: '',
    additionalNotes: '',
  });
  const [visitUserSearch, setVisitUserSearch] = useState<string>('');
  const [visitPropSearch, setVisitPropSearch] = useState<string>('');

  const VISIT_COUNTRIES = [
    'Japan', 'Sri Lanka', 'India', 'Nepal', 'Bangladesh', 'Vietnam', 'Philippines',
    'Indonesia', 'China', 'South Korea', 'United States', 'United Kingdom',
    'Australia', 'Canada', 'Germany', 'France', 'Malaysia', 'Thailand', 'Other',
  ];

  const openAddVisitModal = async () => {
    setAddModalOpen(true);
    setVisitUserSearch('');
    setVisitPropSearch('');
    setAddForm({
      targetUserId: '',
      apartmentId: '',
      unitNumber: '',
      country: 'Japan',
      customCountry: '',
      preferredDate: '',
      preferredTime: '',
      additionalNotes: '',
    });
    setLoadingAddOptions(true);
    try {
      const [custList, propList] = await Promise.all([
        companyCustomerService.searchCustomers(''),
        companyCustomerService.getCompanyProperties(),
      ]);
      setCustomers(custList);
      setCompanyProperties(propList);
    } catch {
      message.error('Failed to load users or company properties');
    } finally {
      setLoadingAddOptions(false);
    }
  };

  const activeVisitsBySelectedUser = useMemo(() => {
    if (!addForm.targetUserId) return [] as any[];
    return requests.filter((r) => {
      const uid = String(r.userId || '');
      const st = String(r.status || 'pending').toLowerCase();
      return uid === String(addForm.targetUserId) && st !== 'cancelled';
    });
  }, [requests, addForm.targetUserId]);

  const isVisitRoomRequestedByUser = useCallback(
    (propertyId: string, unitNum?: string) => {
      if (!addForm.targetUserId) return false;
      return activeVisitsBySelectedUser.some((r) => {
        if (String(r.apartmentId || '') !== String(propertyId)) return false;
        if (unitNum) {
          return !r.unitNumber || String(r.unitNumber).trim() === String(unitNum).trim();
        }
        return true;
      });
    },
    [activeVisitsBySelectedUser, addForm.targetUserId]
  );

  const isVisitPropertyFullyBlocked = useCallback(
    (prop: CompanyPropertyOption) => {
      const unitsArr = Array.isArray(prop.units) ? prop.units : [];
      if (unitsArr.length > 0) {
        const anyAvail = unitsArr.some((u) => !isVisitRoomRequestedByUser(prop._id, String(u.unitNumber)));
        return !anyAvail;
      }
      return isVisitRoomRequestedByUser(prop._id);
    },
    [isVisitRoomRequestedByUser]
  );

  const filteredVisitCustomers = useMemo(() => {
    const q = visitUserSearch.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) =>
      `${c.name || ''} ${c.email || ''} ${c.phone || ''} ${c.country || ''}`.toLowerCase().includes(q)
    );
  }, [customers, visitUserSearch]);

  const filteredVisitProperties = useMemo(() => {
    const q = visitPropSearch.trim().toLowerCase();
    if (!q) return companyProperties;
    return companyProperties.filter((p) =>
      `${p.title || ''} ${p.location || ''} ${p.propertyAddress || ''} ${p.layout || ''} ${p.rent || ''}`.toLowerCase().includes(q)
    );
  }, [companyProperties, visitPropSearch]);

  const selectedVisitProperty = useMemo(
    () => companyProperties.find((p) => String(p._id) === String(addForm.apartmentId)) || null,
    [companyProperties, addForm.apartmentId]
  );

  const handleCreateVisitForUser = async () => {
    if (!addForm.targetUserId) {
      message.warning('Please select a registered user.');
      return;
    }
    if (!addForm.apartmentId || !selectedVisitProperty) {
      message.warning('Please select one of your listed properties.');
      return;
    }
    const unitsArr = Array.isArray(selectedVisitProperty.units) ? selectedVisitProperty.units : [];
    if (unitsArr.length > 0 && !addForm.unitNumber) {
      message.warning('Please select a room / unit for this property.');
      return;
    }
    if (isVisitRoomRequestedByUser(addForm.apartmentId, addForm.unitNumber || undefined)) {
      message.error(
        addForm.unitNumber
          ? `This user already has an active visit request for Room ${addForm.unitNumber}.`
          : 'This user already has an active visit request for this property.'
      );
      return;
    }
    if (!addForm.preferredDate || !addForm.preferredTime) {
      message.warning('Please select both preferred date and time.');
      return;
    }
    const pickedUser = customers.find((c) => String(c._id) === String(addForm.targetUserId));
    const resolvedCountry =
      addForm.country === 'Other' && addForm.customCountry.trim()
        ? addForm.customCountry.trim()
        : addForm.country;

    setSavingAdd(true);
    try {
      const res = await visitRequestService.createVisitRequest({
        targetUserId: addForm.targetUserId,
        apartmentId: addForm.apartmentId,
        apartmentTitle: selectedVisitProperty.title || 'Property',
        apartmentLocation: selectedVisitProperty.location || selectedVisitProperty.propertyAddress || 'Location not specified',
        ...(addForm.unitNumber ? { unitNumber: addForm.unitNumber } : {}),
        country: resolvedCountry,
        preferredDate: addForm.preferredDate,
        preferredTime: addForm.preferredTime,
        additionalNotes: addForm.additionalNotes.trim(),
        userName: pickedUser?.name,
        userEmail: pickedUser?.email,
        userPhone: pickedUser?.phone,
      });
      if (res?.success) {
        const created = res?.data || {};
        frontendMailService
          .sendVisitRequestLifecycleEmails({
            event: 'created',
            visitId: created?._id ? `VST-${String(created._id).slice(-8).toUpperCase()}` : '',
            propertyTitle: `${selectedVisitProperty.title || 'Property'}${addForm.unitNumber ? ` (Room ${addForm.unitNumber})` : ''}`,
            propertyLocation: selectedVisitProperty.location || selectedVisitProperty.propertyAddress || '',
            preferredDate: addForm.preferredDate,
            preferredTime: addForm.preferredTime,
            additionalNotes: addForm.additionalNotes.trim(),
            country: resolvedCountry,
            userName: pickedUser?.name || 'Visitor',
            userEmail: pickedUser?.email || '',
            userPhone: pickedUser?.phone || '',
            companyName: created?.companyName || 'Property Company',
            companyEmail: '',
            actedBy: 'company',
          })
          .catch(() => {});
        message.success('Visit request created for user (saved to both Company & User Dashboards).');
        permGate.notifyCompanyAction('Visit Request', 'Created', `${selectedVisitProperty.title || 'Property'} (${addForm.preferredDate || 'Scheduled'})`);
        setAddModalOpen(false);
        await loadRequests(true);
      } else {
        message.error(res?.message || 'Failed to create visit request');
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to create visit request');
    } finally {
      setSavingAdd(false);
    }
  };

  const loadRequests = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const res =
        mode === 'company'
          ? await visitRequestService.getCompanyVisitRequests()
          : await visitRequestService.getMyVisitRequests();
      if (res?.success && Array.isArray(res.data)) {
        setRequests(res.data);
      } else {
        setRequests([]);
      }
    } catch {
      message.error('Failed to load visit requests');
      setRequests([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [mode]);

  useEffect(() => {
    loadRequests(false);
  }, [loadRequests]);

  const stats = useMemo(() => {
    const pending = requests.filter((r) => !r.status || r.status === 'pending').length;
    const confirmed = requests.filter((r) => r.status === 'confirmed').length;
    const completed = requests.filter((r) => r.status === 'completed').length;
    return { total: requests.length, pending, confirmed, completed };
  }, [requests]);

  const visitPropertyOptions = useMemo(() => {
    const s = new Set<string>();
    requests.forEach((r) => { if (r.apartmentTitle) s.add(r.apartmentTitle); });
    return Array.from(s).sort();
  }, [requests]);

  const visitCountryOptions = useMemo(() => {
    const s = new Set<string>();
    requests.forEach((r: any) => { if (r.country) s.add(r.country); });
    return Array.from(s).sort();
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((req) => {
      if (visitPropertyFilter && String(req.apartmentTitle || '') !== visitPropertyFilter) return false;
      if (visitCountryFilter && String((req as any).country || '').toLowerCase() !== visitCountryFilter.toLowerCase()) return false;
      const st = String(req.status || 'pending').toLowerCase();
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (!q) return true;
      const haystack = [
        req._id,
        getVisitId(req),
        req.apartmentTitle,
        req.apartmentLocation,
        req.userName,
        req.userEmail,
        req.userPhone,
        req.country,
        req.companyName,
        req.preferredDate,
        req.preferredTime,
        req.additionalNotes,
        st,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [requests, searchQuery, statusFilter]);

  const handleStatusChange = async (req: any, nextStatus: VisitRequest['status']) => {
    setActionLoadingId(req._id);
    try {
      const res = await visitRequestService.updateVisitRequestStatus(req._id, nextStatus);
      if (res?.success) {
        message.success(`Visit request marked as ${nextStatus}.`);
        permGate.notifyCompanyAction('Visit Request', `Status: ${String(nextStatus).toUpperCase()}`, `${req.apartmentTitle || 'Property'} (${req.userName || 'Visitor'})`);
        setRequests((prev) => prev.map((item) => (item._id === req._id ? { ...item, status: nextStatus } : item)));
        if (nextStatus === 'confirmed' || nextStatus === 'completed' || nextStatus === 'cancelled') {
          frontendMailService
            .sendVisitRequestLifecycleEmails({
              event: nextStatus,
              visitId: getVisitId(req),
              propertyTitle: req.apartmentTitle || req.apartment?.title || 'Property',
              propertyLocation: req.apartmentLocation || req.apartment?.location || '',
              preferredDate: req.preferredDate ? String(req.preferredDate).slice(0, 10) : '',
              preferredTime: req.preferredTime || '',
              additionalNotes: req.additionalNotes || '',
              country: req.country || '',
              userName: req.userName || 'Visitor',
              userEmail: req.userEmail || '',
              userPhone: req.userPhone || '',
              companyName: req.companyName || 'Property Company',
              companyEmail: req.companyEmail || req.apartment?.contactEmail || '',
              subAgentEmail:
                (req as any).submittedBy?.role === 'company_agent'
                  ? (req as any).submittedBy?.email || ''
                  : (req as any).apartment?.submittedBy?.role === 'company_agent'
                  ? (req as any).apartment?.submittedBy?.email || ''
                  : '',
              actedBy: mode,
            })
            .catch(() => {});
        }
      } else {
        message.error(res?.message || 'Failed to update visit request');
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to update visit request');
    } finally {
      setActionLoadingId(null);
    }
  };

  const openEditModal = (req: any) => {
    setEditingVisit(req);
    setEditDate(req.preferredDate ? String(req.preferredDate).slice(0, 10) : '');
    setEditTime(req.preferredTime || '');
    setEditNotes(req.additionalNotes || '');
    setEditStatus((req.status || 'pending') as VisitRequest['status']);
  };

  const handleSaveEdit = async () => {
    if (!editingVisit) return;
    if (!editDate || !editTime) {
      message.warning('Please select both preferred date and time.');
      return;
    }
    setSavingEdit(true);
    try {
      const res = await visitRequestService.updateVisitRequest(editingVisit._id, {
        preferredDate: editDate,
        preferredTime: editTime,
        additionalNotes: editNotes,
      });
      if (mode === 'company' && editStatus !== editingVisit.status) {
        await visitRequestService.updateVisitRequestStatus(editingVisit._id, editStatus);
      }
      if (res?.success !== false) {
        message.success('Visit request updated successfully.');
        permGate.notifyCompanyAction('Visit Request', 'Updated', `${editingVisit?.apartmentTitle || 'Property'} (${editingVisit?.userName || 'Visitor'})`);
        frontendMailService
          .sendVisitRequestLifecycleEmails({
            event: 'updated',
            visitId: getVisitId(editingVisit),
            propertyTitle: editingVisit.apartmentTitle || editingVisit.apartment?.title || 'Property',
            propertyLocation: editingVisit.apartmentLocation || editingVisit.apartment?.location || '',
            preferredDate: editDate,
            preferredTime: editTime,
            additionalNotes: editNotes,
            country: editingVisit.country || '',
            userName: editingVisit.userName || 'Visitor',
            userEmail: editingVisit.userEmail || '',
            userPhone: editingVisit.userPhone || '',
            companyName: editingVisit.companyName || 'Property Company',
            companyEmail: editingVisit.companyEmail || editingVisit.apartment?.contactEmail || '',
            actedBy: mode,
          })
          .catch(() => {});
        setRequests((prev) =>
          prev.map((item) =>
            item._id === editingVisit._id
              ? {
                  ...item,
                  preferredDate: editDate,
                  preferredTime: editTime,
                  additionalNotes: editNotes,
                  status: mode === 'company' ? editStatus : item.status,
                }
              : item
          )
        );
        setEditingVisit(null);
      } else {
        message.error(res?.message || 'Failed to update visit request');
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to update visit request');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteVisit = async (req: any) => {
    setActionLoadingId(req._id);
    try {
      const res = await visitRequestService.deleteVisitRequest(req._id);
      if (res?.success) {
        message.success('Visit request deleted.');
        permGate.notifyCompanyAction('Visit Request', 'Deleted', `${req.apartmentTitle || 'Property'} (${req.userName || 'Visitor'})`);
        frontendMailService
          .sendVisitRequestLifecycleEmails({
            event: 'deleted',
            visitId: getVisitId(req),
            propertyTitle: req.apartmentTitle || req.apartment?.title || 'Property',
            propertyLocation: req.apartmentLocation || req.apartment?.location || '',
            preferredDate: req.preferredDate ? String(req.preferredDate).slice(0, 10) : '',
            preferredTime: req.preferredTime || '',
            additionalNotes: req.additionalNotes || '',
            country: req.country || '',
            userName: req.userName || 'Visitor',
            userEmail: req.userEmail || '',
            userPhone: req.userPhone || '',
            companyName: req.companyName || 'Property Company',
            companyEmail: req.companyEmail || req.apartment?.contactEmail || '',
            actedBy: mode,
          })
          .catch(() => {});
        setRequests((prev) => prev.filter((item) => item._id !== req._id));
        if (selectedVisit?._id === req._id) setSelectedVisit(null);
      } else {
        message.error(res?.message || 'Failed to delete visit request');
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to delete visit request');
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div style={{ width: '100%' }}>
      {/* SOLTERA Full-Width Hero Banner */}
      <div
        style={{
          background: '#0b0b0b',
          color: '#ffffff',
          borderRadius: 24,
          padding: '26px 28px',
          marginBottom: 20,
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
            <span>{mode === 'company' ? 'PROPERTY VIEWINGS' : 'MY SCHEDULED VISITS'}</span>
          </div>
          <Title level={3} style={{ margin: 0, color: '#ffffff', letterSpacing: '-0.025em', fontSize: 26 }}>
            Visit Requests.
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.68)', fontSize: 13.5, display: 'block', marginTop: 4 }}>
            {mode === 'company'
              ? 'Manage incoming property visit bookings, confirm appointments, or mark visits completed.'
              : 'Track every property visit you requested, check confirmation status, or cancel a booking.'}
          </Text>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          {mode === 'company' && (
            <button
              type="button"
              onClick={openAddVisitModal}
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
              <span>Add Visit Request</span>
            </button>
          )}
          {[
            { label: 'Total', val: stats.total },
            { label: 'Pending', val: stats.pending },
            { label: 'Confirmed', val: stats.confirmed },
            { label: 'Completed', val: stats.completed },
          ].map((s) => (
            <div key={s.label} style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 16, padding: '12px 18px', minWidth: 92 }}>
              <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: '#ffffff', lineHeight: 1.2, marginTop: 2 }}>{s.val}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Clean Pill-Tab + Search Toolbar (matches Property Requests look) */}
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', background: '#f4f4f5', padding: 4, borderRadius: 999, gap: 4, flexWrap: 'wrap' }}>
            {[
              { key: 'all', label: `All (${stats.total})` },
              { key: 'pending', label: `Pending (${stats.pending})` },
              { key: 'confirmed', label: `Confirmed (${stats.confirmed})` },
              { key: 'completed', label: `Completed (${stats.completed})` },
            ].map((tab) => {
              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  style={{
                    border: 'none',
                    borderRadius: 999,
                    padding: '6px 14px',
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: active ? '#0b0b0b' : 'transparent',
                    color: active ? '#ffffff' : '#52525b',
                    transition: 'all 0.18s ease',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <Text style={{ color: '#6b7280', fontSize: 13 }}>
            Showing <strong>{filteredRequests.length}</strong> {filteredRequests.length === 1 ? 'visit' : 'visits'}
          </Text>
        </div>

        <Space wrap size={10}>
          <Input
            placeholder="Search by Visit ID, property, visitor, country..."
            prefix={<SearchOutlined style={{ color: '#737373' }} />}
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setVisitPage(1); }}
            allowClear
            style={{ width: 240, height: 38, borderRadius: 999, background: '#ffffff', borderColor: '#e5e5e5' }}
          />
          <Select
            allowClear
            showSearch
            placeholder="Property"
            value={visitPropertyFilter}
            onChange={(v) => { setVisitPropertyFilter(v); setVisitPage(1); }}
            style={{ width: 160 }}
            options={visitPropertyOptions.map((p) => ({ value: p, label: p }))}
          />
          <Select
            allowClear
            showSearch
            placeholder="Country"
            value={visitCountryFilter}
            onChange={(v) => { setVisitCountryFilter(v); setVisitPage(1); }}
            style={{ width: 135 }}
            options={visitCountryOptions.map((c) => ({ value: c, label: c }))}
          />
          {(searchQuery.trim() || visitPropertyFilter || visitCountryFilter) && (
            <Button size="small" style={{ borderRadius: 999 }} onClick={() => { setSearchQuery(''); setVisitPropertyFilter(undefined); setVisitCountryFilter(undefined); setVisitPage(1); }}>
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
            aria-label="Refresh visit requests"
            style={{ width: 38, height: 38, borderColor: '#d4d4d4', color: '#0b0b0b', background: '#ffffff' }}
          />
        </Space>
      </div>

      {/* Visit Request Cards */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '72px 0' }}>
          <Spin size="large" />
          <div style={{ marginTop: 12, color: '#6b7280', fontSize: 13.5 }}>Loading visit requests...</div>
        </div>
      ) : filteredRequests.length === 0 ? (
        <div style={{ background: '#ffffff', border: '1px solid #ececec', borderRadius: 24, padding: '64px 24px', textAlign: 'center' }}>
          <Empty
            description={
              <span style={{ color: '#6b7280', fontSize: 14 }}>
                {mode === 'company' ? 'No visit requests received yet.' : 'You have not requested any property visits yet.'}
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
              { title: 'Visit ID', key: 'visitId', render: (_: any, r: VisitRequest) => <strong>{getVisitId(r)}</strong> },
              {
                title: 'Property',
                key: 'property',
                render: (_: any, r: VisitRequest) => (
                  <div>
                    <div style={{ fontWeight: 600 }}>{r.apartmentTitle}</div>
                    {(r as any).unitNumber && <div style={{ fontSize: 11.5, color: '#6b7280' }}>Room {(r as any).unitNumber}</div>}
                  </div>
                ),
              },
              { title: 'Visitor', dataIndex: 'userName', key: 'userName' },
              { title: 'Date & Time', key: 'datetime', render: (_: any, r: VisitRequest) => `${r.preferredDate ? new Date(r.preferredDate).toLocaleDateString() : '—'} · ${r.preferredTime || ''}` },
              { title: 'Status', dataIndex: 'status', key: 'status', render: (v: string) => <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 9px', borderRadius: 999, background: '#f4f4f5', textTransform: 'uppercase' }}>{v || 'pending'}</span> },
              {
                title: 'Actions',
                key: 'actions',
                render: (_: any, req: VisitRequest) => (
                  <Button size="small" style={{ borderRadius: 999 }} onClick={() => setSelectedVisit(req)}>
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
            .slice((Math.min(visitPage, Math.max(1, Math.ceil(filteredRequests.length / visitPageSize))) - 1) * visitPageSize, Math.min(visitPage, Math.max(1, Math.ceil(filteredRequests.length / visitPageSize))) * visitPageSize)
            .map((req) => {
            const visitId = getVisitId(req);
            const statusText = String(req.status || 'pending').toUpperCase();
            const isBusy = actionLoadingId === req._id;

            return (
              <div
                key={req._id}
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, paddingBottom: 14, borderBottom: '1px solid #f0f0f0' }}>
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
                      {req.apartment?.images?.[0] ? (
                        <img
                          src={normalizeImageUrl(req.apartment.images[0])}
                          alt={req.apartmentTitle}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <HomeOutlined style={{ fontSize: 22, color: '#9ca3af' }} />
                      )}
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 17.5, fontWeight: 700, color: '#0b0b0b', letterSpacing: '-0.02em' }}>
                          {req.apartmentTitle || req.apartment?.title || 'Property Visit'}
                        </span>
                        {req.unitNumber && (
                          <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 999, background: '#f4f4f5', border: '1px solid #d4d4d8', color: '#0b0b0b' }}>
                            Room {req.unitNumber}
                          </span>
                        )}
                        <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.06em', padding: '3px 10px', borderRadius: 999, ...statusBadgeStyle(req.status) }}>
                          {statusText}
                        </span>
                        <span
                          onClick={() => {
                            navigator.clipboard?.writeText(visitId);
                            message.success(`Visit ID copied: ${visitId}`);
                          }}
                          title="Click to copy Visit ID"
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
                          <span>{visitId}</span>
                          <CopyOutlined style={{ fontSize: 10, color: '#71717a' }} />
                        </span>
                      </div>
                      <div style={{ fontSize: 13, color: '#6b7280', marginTop: 4, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <span><EnvironmentOutlined /> {req.apartmentLocation || req.apartment?.location || '—'}</span>
                        {req.apartment?.layout && <span>· {req.apartment.layout}</span>}
                        {req.apartment?.rent !== undefined && (
                          <span>
                            · {(req.apartment.currency && req.apartment.currency !== 'JPY' ? `${req.apartment.currency} ` : '¥')}
                            {Number(req.apartment.rent).toLocaleString()}
                            {req.apartment.listingPurpose !== 'sale' ? '/mo' : ''}
                          </span>
                        )}
                        {req.createdAt && <span>· Requested {new Date(req.createdAt).toLocaleDateString()}</span>}
                      </div>
                    </div>
                  </div>

                  <div style={{ background: '#0b0b0b', color: '#ffffff', borderRadius: 14, padding: '8px 16px', textAlign: 'right' }}>
                    <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      Preferred Schedule
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700, marginTop: 2 }}>
                      <CalendarOutlined /> {req.preferredDate ? String(req.preferredDate).slice(0, 10) : '—'} · <ClockCircleOutlined /> {req.preferredTime || '—'}
                    </div>
                  </div>
                </div>

                {/* Middle Info Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 130px), 1fr))', gap: 10, marginTop: 14 }}>
                  <div style={{ background: '#fafafa', border: '1px solid #f0f0f0', borderRadius: 14, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
                    {mode === 'company' ? (
                      <img
                        src={getUserAvatarUrl(req.userAvatar || req.user?.avatar || req.user?.profilePicture)}
                        alt={req.userName || 'Visitor'}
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
                      <div style={{ fontSize: 10.5, color: '#6b7280' }}>{mode === 'company' ? 'Visitor Name' : 'Company'}</div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: '#0b0b0b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {mode === 'company' ? (req.userName || 'Visitor') : (req.companyName || 'Partner Company')}
                      </div>
                    </div>
                  </div>

                  <div style={{ background: '#fafafa', border: '1px solid #f0f0f0', borderRadius: 14, padding: '10px 14px' }}>
                    <div style={{ fontSize: 10.5, color: '#6b7280', marginBottom: 2 }}><MailOutlined /> Email</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#0b0b0b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {req.userEmail || '—'}
                    </div>
                  </div>

                  <div style={{ background: '#fafafa', border: '1px solid #f0f0f0', borderRadius: 14, padding: '10px 14px' }}>
                    <div style={{ fontSize: 10.5, color: '#6b7280', marginBottom: 2 }}><PhoneOutlined /> Phone</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#0b0b0b' }}>
                      {req.userPhone || '—'}
                    </div>
                  </div>

                  <div style={{ background: '#fafafa', border: '1px solid #f0f0f0', borderRadius: 14, padding: '10px 14px' }}>
                    <div style={{ fontSize: 10.5, color: '#6b7280', marginBottom: 2 }}><GlobalOutlined /> Country</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#0b0b0b' }}>
                      {req.country || 'Not provided'}
                    </div>
                  </div>
                </div>

                {req.additionalNotes && (
                  <div style={{ marginTop: 12, background: '#fafafa', border: '1px solid #ececec', borderRadius: 12, padding: '10px 14px' }}>
                    <div style={{ fontSize: 10.5, fontWeight: 700, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>
                      Additional Notes
                    </div>
                    <div style={{ fontSize: 13, color: '#27272a', lineHeight: 1.5 }}>{req.additionalNotes}</div>
                  </div>
                )}

                {/* Action Strip */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 14, paddingTop: 14, borderTop: '1px solid #f0f0f0' }}>
                  {req.apartmentId && (
                    <button
                      type="button"
                      onClick={() => navigate(`/property/${req.apartmentId}`)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        borderRadius: 999,
                        height: 36,
                        padding: '0 16px',
                        backgroundColor: '#ffffff',
                        border: '1px solid #d4d4d8',
                        color: '#0b0b0b',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <HomeOutlined />
                      <span>View Property</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openEditModal(req)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      borderRadius: 999,
                      height: 36,
                      padding: '0 16px',
                      backgroundColor: '#ffffff',
                      border: '1px solid #0b0b0b',
                      color: '#0b0b0b',
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <EditOutlined />
                    <span>Edit Date / Time</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedVisit(req)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      borderRadius: 999,
                      height: 36,
                      padding: '0 18px',
                      backgroundColor: '#0b0b0b',
                      border: '1px solid #0b0b0b',
                      color: '#ffffff',
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <EyeOutlined />
                    <span>View Full Details</span>
                  </button>

                  {mode === 'company' ? (() => {
                    const access = permGate.getAccess(req._id, [(req as any).submittedBy?.userId, (req as any).apartment?.submittedBy?.userId]);
                    const ownerLabel = (req as any).submittedBy?.name
                      ? `${(req as any).submittedBy.role === 'company_agent' ? 'Sub-Agent' : 'Company'} · ${(req as any).submittedBy.name}`
                      : (req as any).apartment?.submittedBy?.name
                      ? `${(req as any).apartment.submittedBy.role === 'company_agent' ? 'Sub-Agent' : 'Company'} · ${(req as any).apartment.submittedBy.name}`
                      : 'Company Owner';
                    return (
                    <>
                      {access.canApprove && req.status === 'pending' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleStatusChange(req, 'confirmed')}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            borderRadius: 999,
                            height: 36,
                            padding: '0 18px',
                            backgroundColor: '#16a34a',
                            border: '1px solid #16a34a',
                            color: '#ffffff',
                            fontSize: 13,
                            fontWeight: 600,
                            cursor: isBusy ? 'wait' : 'pointer',
                          }}
                        >
                          <CheckOutlined />
                          <span>Confirm Visit</span>
                        </button>
                      )}
                      {access.canApprove && req.status === 'confirmed' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleStatusChange(req, 'completed')}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            borderRadius: 999,
                            height: 36,
                            padding: '0 18px',
                            backgroundColor: '#0b0b0b',
                            border: '1px solid #0b0b0b',
                            color: '#ffffff',
                            fontSize: 13,
                            fontWeight: 600,
                            cursor: isBusy ? 'wait' : 'pointer',
                          }}
                        >
                          <CheckCircleOutlined />
                          <span>Mark Completed</span>
                        </button>
                      )}
                      {access.canApprove && req.status !== 'cancelled' && req.status !== 'completed' && (
                        <Popconfirm
                          placement="topRight"
                          title="Cancel this visit request?"
                          okText="Cancel Visit"
                          cancelText="Keep"
                          onConfirm={() => handleStatusChange(req, 'cancelled')}
                        >
                          <button
                            type="button"
                            disabled={isBusy}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              borderRadius: 999,
                              height: 36,
                              padding: '0 18px',
                              backgroundColor: '#dc2626',
                              border: '1px solid #dc2626',
                              color: '#ffffff',
                              fontSize: 13,
                              fontWeight: 600,
                              cursor: isBusy ? 'wait' : 'pointer',
                            }}
                          >
                            <CloseOutlined />
                            <span>Cancel Visit</span>
                          </button>
                        </Popconfirm>
                      )}
                      {access.canDelete && (
                        <Popconfirm
                          placement="topRight"
                          title="Permanently delete this visit request?"
                          okText="Delete"
                          cancelText="Keep"
                          onConfirm={() => handleDeleteVisit(req)}
                        >
                          <button
                            type="button"
                            disabled={isBusy}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              borderRadius: 999,
                              height: 36,
                              padding: '0 16px',
                              backgroundColor: '#fef2f2',
                              border: '1px solid #fecaca',
                              color: '#b91c1c',
                              fontSize: 13,
                              fontWeight: 600,
                              cursor: isBusy ? 'wait' : 'pointer',
                            }}
                          >
                            <DeleteOutlined />
                            <span>Delete</span>
                          </button>
                        </Popconfirm>
                      )}
                      {(!access.canApprove || !access.canDelete) && (
                        access.pendingReq ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, height: 36, padding: '0 14px', borderRadius: 999, background: '#fef3c7', color: '#92400e', fontSize: 12.5, fontWeight: 700 }}>
                            <LockOutlined /> Pending Approval
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => permGate.openRequestModal(req._id, `Visit: ${req.apartmentTitle || 'Property'} (${req.userName || 'Visitor'})`, ownerLabel)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              borderRadius: 999,
                              height: 36,
                              padding: '0 16px',
                              backgroundColor: '#ffffff',
                              border: '1px solid #0b0b0b',
                              color: '#0b0b0b',
                              fontSize: 13,
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            <LockOutlined />
                            <span>Request Permission</span>
                          </button>
                        )
                      )}
                    </>
                    );
                  })() : (
                    <>
                    {req.status !== 'cancelled' && req.status !== 'completed' && (
                      <Popconfirm
                        placement="topRight"
                        title="Cancel your visit request?"
                        okText="Yes, Cancel"
                        cancelText="Keep"
                        onConfirm={() => handleStatusChange(req, 'cancelled')}
                      >
                        <button
                          type="button"
                          disabled={isBusy}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            borderRadius: 999,
                            height: 36,
                            padding: '0 18px',
                            backgroundColor: '#dc2626',
                            border: '1px solid #dc2626',
                            color: '#ffffff',
                            fontSize: 13,
                            fontWeight: 600,
                            cursor: isBusy ? 'wait' : 'pointer',
                          }}
                        >
                          <CloseOutlined />
                          <span>Cancel Visit</span>
                        </button>
                      </Popconfirm>
                    )}
                    <Popconfirm
                      placement="topRight"
                      title="Permanently delete this visit request?"
                      okText="Delete"
                      cancelText="Keep"
                      onConfirm={() => handleDeleteVisit(req)}
                    >
                      <button
                        type="button"
                        disabled={isBusy}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          borderRadius: 999,
                          height: 36,
                          padding: '0 16px',
                          backgroundColor: '#fef2f2',
                          border: '1px solid #fecaca',
                          color: '#b91c1c',
                          fontSize: 13,
                          fontWeight: 600,
                          cursor: isBusy ? 'wait' : 'pointer',
                        }}
                      >
                        <DeleteOutlined />
                        <span>Delete</span>
                      </button>
                    </Popconfirm>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        {filteredRequests.length > visitPageSize && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18 }}>
            <Pagination
              current={Math.min(visitPage, Math.max(1, Math.ceil(filteredRequests.length / visitPageSize)))}
              pageSize={visitPageSize}
              total={filteredRequests.length}
              showSizeChanger
              pageSizeOptions={['6', '12', '24']}
              showTotal={(total, range) => `${range[0]}–${range[1]} of ${total} visits`}
              onChange={(p, s) => { setVisitPage(p); setVisitPageSize(s); }}
            />
          </div>
        )}
        </>
      )}

      {/* Full Visit Request Details Modal */}
      {permGate.modalElement}
      <Modal
        open={Boolean(selectedVisit)}
        onCancel={() => setSelectedVisit(null)}
        footer={null}
        width={760}
        centered
        title={null}
        styles={{ content: { borderRadius: 24, padding: '24px 28px' } }}
      >
        {selectedVisit && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, paddingBottom: 16, borderBottom: '1px solid #ececec', marginBottom: 18 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#6b7280', marginBottom: 4 }}>
                  VISIT REQUEST FULL DETAILS · {getVisitId(selectedVisit)}
                </div>
                <Title level={4} style={{ margin: 0, color: '#0b0b0b' }}>
                  {selectedVisit.apartmentTitle || 'Property Visit'}
                </Title>
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', padding: '4px 12px', borderRadius: 999, ...statusBadgeStyle(selectedVisit.status) }}>
                {String(selectedVisit.status || 'pending').toUpperCase()}
              </span>
            </div>

            {/* Property Images Gallery */}
            {Array.isArray(selectedVisit.apartment?.images) && selectedVisit.apartment.images.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
                  Property Images ({selectedVisit.apartment.images.length})
                </div>
                <Image.PreviewGroup>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 8 }}>
                    {selectedVisit.apartment.images.map((imgUrl: string, idx: number) => (
                      <div key={`${imgUrl}-${idx}`} style={{ borderRadius: 10, overflow: 'hidden', border: '1px solid #e5e7eb', aspectRatio: '4 / 3' }}>
                        <Image src={normalizeImageUrl(imgUrl)} alt={`Property ${idx + 1}`} width="100%" height="100%" style={{ objectFit: 'cover', display: 'block' }} />
                      </div>
                    ))}
                  </div>
                </Image.PreviewGroup>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: 10, marginBottom: 16 }}>
              {[
                { label: 'Visit ID', value: getVisitId(selectedVisit) },
                { label: 'Property Title', value: selectedVisit.apartmentTitle || selectedVisit.apartment?.title },
                { label: 'Property Location', value: selectedVisit.apartmentLocation || selectedVisit.apartment?.location },
                { label: 'Property Type', value: selectedVisit.apartment?.propertyType },
                { label: 'Layout', value: selectedVisit.apartment?.layout },
                { label: 'Area / Size', value: selectedVisit.apartment?.area ? `${selectedVisit.apartment.area} sqm` : '' },
                {
                  label: selectedVisit.apartment?.listingPurpose === 'sale' ? 'Selling Price' : 'Monthly Rent',
                  value: selectedVisit.apartment?.rent !== undefined
                    ? `${selectedVisit.apartment.currency && selectedVisit.apartment.currency !== 'JPY' ? `${selectedVisit.apartment.currency} ` : '¥'}${Number(selectedVisit.apartment.rent).toLocaleString()}`
                    : '',
                },
                { label: 'Preferred Date', value: selectedVisit.preferredDate ? String(selectedVisit.preferredDate).slice(0, 10) : '' },
                { label: 'Preferred Time', value: selectedVisit.preferredTime },
                { label: 'Company Name', value: selectedVisit.companyName },
                { label: 'Visitor Name', value: selectedVisit.userName },
                { label: 'Visitor Email', value: selectedVisit.userEmail },
                { label: 'Visitor Phone', value: selectedVisit.userPhone },
                { label: 'Country', value: selectedVisit.country },
                { label: 'Requested Date', value: selectedVisit.createdAt ? new Date(selectedVisit.createdAt).toLocaleString() : '' },
                { label: 'Last Updated', value: selectedVisit.updatedAt ? new Date(selectedVisit.updatedAt).toLocaleString() : '' },
              ].map((item) => (
                <div key={item.label} style={{ background: '#fafafa', border: '1px solid #ececec', borderRadius: 14, padding: '10px 14px' }}>
                  <div style={{ fontSize: 10.5, fontWeight: 700, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: item.value ? 600 : 400, color: item.value ? '#0b0b0b' : '#9ca3af', wordBreak: 'break-word' }}>
                    {item.value || 'Not provided'}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ background: '#fafafa', border: '1px solid #ececec', borderRadius: 14, padding: '12px 14px', marginBottom: 18 }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
                Additional Notes
              </div>
              <div style={{ fontSize: 13.5, color: selectedVisit.additionalNotes ? '#0b0b0b' : '#9ca3af', whiteSpace: 'pre-wrap' }}>
                {selectedVisit.additionalNotes || 'Not provided'}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              {selectedVisit.apartmentId && (
                <Button
                  icon={<HomeOutlined />}
                  onClick={() => {
                    const id = selectedVisit.apartmentId;
                    setSelectedVisit(null);
                    navigate(`/property/${id}`);
                  }}
                  style={{ borderRadius: 999, height: 38, fontWeight: 600 }}
                >
                  Open Property Page
                </Button>
              )}
              <Button
                type="primary"
                onClick={() => setSelectedVisit(null)}
                style={{ borderRadius: 999, height: 38, background: '#0b0b0b', borderColor: '#0b0b0b', fontWeight: 600 }}
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Date / Time / Status Modal */}
      <Modal
        open={Boolean(editingVisit)}
        onCancel={() => setEditingVisit(null)}
        footer={null}
        width={520}
        centered
        title={null}
        styles={{ content: { borderRadius: 24, padding: '24px 26px' } }}
      >
        {editingVisit && (
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#6b7280', marginBottom: 4 }}>
              UPDATE VISIT SCHEDULE · {getVisitId(editingVisit)}
            </div>
            <Title level={4} style={{ margin: '0 0 18px', color: '#0b0b0b' }}>
              {editingVisit.apartmentTitle || 'Property Visit'}
            </Title>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 12, marginBottom: 14 }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#374151', marginBottom: 5 }}>Preferred Date *</div>
                <input
                  type="date"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', height: 38, borderRadius: 10, border: '1px solid #d4d4d8', padding: '0 12px', fontSize: 13.5 }}
                />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#374151', marginBottom: 5 }}>Preferred Time *</div>
                <input
                  type="time"
                  value={editTime}
                  onChange={(e) => setEditTime(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', height: 38, borderRadius: 10, border: '1px solid #d4d4d8', padding: '0 12px', fontSize: 13.5 }}
                />
              </div>
            </div>

            {mode === 'company' && (
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#374151', marginBottom: 5 }}>Status</div>
                <Select
                  value={editStatus}
                  onChange={(val) => setEditStatus(val)}
                  style={{ width: '100%' }}
                  options={[
                    { value: 'pending', label: 'Pending' },
                    { value: 'confirmed', label: 'Confirmed' },
                    { value: 'completed', label: 'Completed' },
                    { value: 'cancelled', label: 'Cancelled' },
                  ]}
                />
              </div>
            )}

            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 11.5, fontWeight: 600, color: '#374151', marginBottom: 5 }}>Additional Notes</div>
              <Input.TextArea
                rows={3}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="Update notes or instructions..."
                style={{ borderRadius: 10 }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button onClick={() => setEditingVisit(null)} style={{ borderRadius: 999, height: 38 }}>
                Cancel
              </Button>
              <Button
                type="primary"
                loading={savingEdit}
                onClick={handleSaveEdit}
                style={{ borderRadius: 999, height: 38, background: '#0b0b0b', borderColor: '#0b0b0b', fontWeight: 600 }}
              >
                Save Changes
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Company: Add Real Visit Request for User Modal (Large Card-Wise Picker) */}
      <Modal
        wrapClassName="sol-modal"
        open={addModalOpen}
        onCancel={() => setAddModalOpen(false)}
        footer={null}
        width={1080}
        style={{ maxWidth: '94vw', top: 24 }}
        title={
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color: '#6b7280', textTransform: 'uppercase', marginBottom: 4 }}>
              COMPANY ON BEHALF OF USER
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#0b0b0b' }}>
              Schedule Visit Request for User
            </div>
          </div>
        }
      >
        <div style={{ paddingTop: 6 }}>
          {loadingAddOptions ? (
            <div style={{ textAlign: 'center', padding: '56px 0' }}>
              <Spin size="large" />
              <div style={{ marginTop: 12, color: '#6b7280', fontSize: 13 }}>Loading registered users &amp; your listed properties...</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* STEP 1: Search & Select Customer Cards */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#0b0b0b' }}>
                    1. Search &amp; Select Customer * <span style={{ color: '#6b7280', fontWeight: 500 }}>({filteredVisitCustomers.length} users)</span>
                  </div>
                  <Input
                    allowClear
                    prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
                    placeholder="Search customer by name, email, phone, or country..."
                    value={visitUserSearch}
                    onChange={(e) => setVisitUserSearch(e.target.value)}
                    style={{ width: 320, maxWidth: '100%', height: 38, borderRadius: 999 }}
                  />
                </div>
                {filteredVisitCustomers.length === 0 ? (
                  <div style={{ background: '#fafafa', border: '1px dashed #e5e7eb', borderRadius: 16, padding: 20, textAlign: 'center', color: '#6b7280', fontSize: 13 }}>
                    No matching customers found.
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))', gap: 10, maxHeight: 190, overflowY: 'auto', padding: 4 }}>
                    {filteredVisitCustomers.map((c) => {
                      const selected = String(addForm.targetUserId) === String(c._id);
                      const userVisitCount = requests.filter((r) => String(r.userId || '') === String(c._id) && String(r.status || 'pending').toLowerCase() !== 'cancelled').length;
                      return (
                        <div
                          key={c._id}
                          onClick={() => setAddForm((p) => ({ ...p, targetUserId: c._id, apartmentId: '', unitNumber: '' }))}
                          style={{
                            cursor: 'pointer',
                            borderRadius: 16,
                            padding: '12px 14px',
                            background: selected ? '#0b0b0b' : '#ffffff',
                            color: selected ? '#ffffff' : '#0b0b0b',
                            border: selected ? '2px solid #0b0b0b' : '1px solid #e5e7eb',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            transition: 'all 0.16s ease',
                          }}
                        >
                          <img
                            src={getUserAvatarUrl(c)}
                            alt={c.name}
                            style={{ width: 42, height: 42, borderRadius: '50%', objectFit: 'cover', flexShrink: 0, border: selected ? '2px solid rgba(255,255,255,0.4)' : '1px solid #e5e7eb' }}
                          />
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ fontSize: 13.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {c.name || 'Unnamed User'}
                            </div>
                            <div style={{ fontSize: 11.5, color: selected ? 'rgba(255,255,255,0.72)' : '#6b7280', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {c.email}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                              {c.phone && (
                                <span style={{ fontSize: 11, color: selected ? 'rgba(255,255,255,0.68)' : '#71717a' }}>
                                  <PhoneOutlined /> {c.phone}
                                </span>
                              )}
                              {userVisitCount > 0 && (
                                <span style={{ fontSize: 10.5, fontWeight: 700, padding: '1px 7px', borderRadius: 999, background: selected ? 'rgba(255,255,255,0.18)' : '#f3f4f6', color: selected ? '#ffffff' : '#374151' }}>
                                  {userVisitCount} active {userVisitCount === 1 ? 'visit' : 'visits'}
                                </span>
                              )}
                            </div>
                          </div>
                          {selected && <CheckCircleOutlined style={{ fontSize: 18, color: '#ffffff', flexShrink: 0 }} />}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* STEP 2: Search & Select Property Cards */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#0b0b0b' }}>
                    2. Search &amp; Select Your Property * <span style={{ color: '#6b7280', fontWeight: 500 }}>({filteredVisitProperties.length} properties)</span>
                  </div>
                  <Input
                    allowClear
                    prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
                    placeholder="Search property by title, location, layout, or rent..."
                    value={visitPropSearch}
                    onChange={(e) => setVisitPropSearch(e.target.value)}
                    style={{ width: 320, maxWidth: '100%', height: 38, borderRadius: 999 }}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: 12, maxHeight: 280, overflowY: 'auto', padding: 4 }}>
                  {filteredVisitProperties.map((p) => {
                    const blocked = isVisitPropertyFullyBlocked(p);
                    const isSelected = String(addForm.apartmentId) === String(p._id);
                    const unitsArr = Array.isArray(p.units) ? p.units : [];
                    const curPrefix = p.currency && p.currency !== 'JPY' ? `${p.currency} ` : '¥';
                    const thumb = Array.isArray(p.images) && p.images[0] ? normalizeImageUrl(p.images[0]) : '';
                    const availRooms = unitsArr.filter((u) => !isVisitRoomRequestedByUser(p._id, String(u.unitNumber))).length;

                    return (
                      <div
                        key={p._id}
                        onClick={() => {
                          if (blocked) {
                            message.warning('This user already has an active visit request for all rooms of this property.');
                            return;
                          }
                          const firstAvail = unitsArr.find((u) => !isVisitRoomRequestedByUser(p._id, String(u.unitNumber)));
                          setAddForm((prev) => ({
                            ...prev,
                            apartmentId: p._id,
                            unitNumber: firstAvail ? String(firstAvail.unitNumber) : '',
                          }));
                        }}
                        style={{
                          cursor: blocked ? 'not-allowed' : 'pointer',
                          opacity: blocked ? 0.58 : 1,
                          borderRadius: 18,
                          padding: 14,
                          background: isSelected ? '#0b0b0b' : '#ffffff',
                          color: isSelected ? '#ffffff' : '#0b0b0b',
                          border: isSelected ? '2px solid #0b0b0b' : blocked ? '1px dashed #fca5a5' : '1px solid #e5e7eb',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 10,
                          transition: 'all 0.16s ease',
                        }}
                      >
                        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                          <div style={{ width: 72, height: 72, borderRadius: 14, overflow: 'hidden', background: '#f3f4f6', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {thumb ? (
                              <img src={thumb} alt={p.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                              <HomeOutlined style={{ fontSize: 22, color: '#9ca3af' }} />
                            )}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                              <div style={{ fontSize: 14.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {p.title}
                              </div>
                              {isSelected && <CheckCircleOutlined style={{ fontSize: 17, color: '#ffffff', flexShrink: 0 }} />}
                            </div>
                            <div style={{ fontSize: 12, color: isSelected ? 'rgba(255,255,255,0.72)' : '#6b7280', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              <EnvironmentOutlined /> {p.location || p.propertyAddress || 'Location not specified'}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 7 }}>
                              {p.rent !== undefined && (
                                <span style={{ fontSize: 12, fontWeight: 700, padding: '2px 9px', borderRadius: 999, background: isSelected ? 'rgba(255,255,255,0.16)' : '#0b0b0b', color: '#ffffff' }}>
                                  {curPrefix}{Number(p.rent).toLocaleString()}{p.listingPurpose === 'sale' ? '' : '/mo'}
                                </span>
                              )}
                              {p.layout && (
                                <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 999, background: isSelected ? 'rgba(255,255,255,0.12)' : '#f3f4f6', color: isSelected ? '#ffffff' : '#374151' }}>
                                  {p.layout}
                                </span>
                              )}
                              {(p.area || p.size) && (
                                <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 999, background: isSelected ? 'rgba(255,255,255,0.12)' : '#f3f4f6', color: isSelected ? '#ffffff' : '#374151' }}>
                                  {p.area || p.size} m²
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingTop: 8, borderTop: isSelected ? '1px solid rgba(255,255,255,0.14)' : '1px solid #f0f0f0', fontSize: 11.5 }}>
                          <span style={{ color: isSelected ? 'rgba(255,255,255,0.72)' : '#6b7280', flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {unitsArr.length > 0 ? `${availRooms}/${unitsArr.length} rooms available` : (p.propertyType || 'Property')}
                          </span>
                          {blocked ? (
                            <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 999, background: '#fee2e2', color: '#b91c1c', whiteSpace: 'nowrap', flexShrink: 0 }}>
                              Already Requested
                            </span>
                          ) : (
                            <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 999, background: isSelected ? '#ffffff' : '#ecfdf5', color: isSelected ? '#0b0b0b' : '#047857', whiteSpace: 'nowrap', flexShrink: 0 }}>
                              {isSelected ? 'Selected' : 'Available'}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* STEP 3: Room / Unit Chips (when multi-unit property selected) */}
              {selectedVisitProperty && Array.isArray(selectedVisitProperty.units) && selectedVisitProperty.units.length > 0 && (
                <div style={{ background: '#f8f9fa', border: '1px solid #e5e7eb', borderRadius: 16, padding: '14px 16px' }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0b0b0b', marginBottom: 10 }}>
                    3. Select Room / Unit for {selectedVisitProperty.title} *
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {selectedVisitProperty.units.map((u) => {
                      const uNum = String(u.unitNumber);
                      const alreadyReq = isVisitRoomRequestedByUser(selectedVisitProperty._id, uNum);
                      const active = addForm.unitNumber === uNum;
                      const curPrefix = selectedVisitProperty.currency && selectedVisitProperty.currency !== 'JPY' ? `${selectedVisitProperty.currency} ` : '¥';
                      return (
                        <button
                          key={uNum}
                          type="button"
                          disabled={alreadyReq}
                          onClick={() => setAddForm((p) => ({ ...p, unitNumber: uNum }))}
                          style={{
                            padding: '8px 14px',
                            borderRadius: 12,
                            border: active ? '2px solid #0b0b0b' : alreadyReq ? '1px dashed #fca5a5' : '1px solid #d4d4d8',
                            background: active ? '#0b0b0b' : alreadyReq ? '#fef2f2' : '#ffffff',
                            color: active ? '#ffffff' : alreadyReq ? '#b91c1c' : '#0b0b0b',
                            cursor: alreadyReq ? 'not-allowed' : 'pointer',
                            fontSize: 12.5,
                            fontWeight: 600,
                            opacity: alreadyReq ? 0.75 : 1,
                          }}
                        >
                          Room {uNum}
                          {u.layout ? ` · ${u.layout}` : ''}
                          {u.rent ? ` · ${curPrefix}${Number(u.rent).toLocaleString()}` : ''}
                          {alreadyReq ? ' (Already Requested)' : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 4: Visit Schedule Details */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: 12 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 5 }}>Preferred Date *</div>
                  <input
                    type="date"
                    value={addForm.preferredDate}
                    onChange={(e) => setAddForm((p) => ({ ...p, preferredDate: e.target.value }))}
                    style={{ width: '100%', boxSizing: 'border-box', height: 38, borderRadius: 10, border: '1px solid #d4d4d8', padding: '0 12px', fontSize: 13.5 }}
                  />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 5 }}>Preferred Time *</div>
                  <input
                    type="time"
                    value={addForm.preferredTime}
                    onChange={(e) => setAddForm((p) => ({ ...p, preferredTime: e.target.value }))}
                    style={{ width: '100%', boxSizing: 'border-box', height: 38, borderRadius: 10, border: '1px solid #d4d4d8', padding: '0 12px', fontSize: 13.5 }}
                  />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 5 }}>Country</div>
                  <Select
                    showSearch
                    value={addForm.country}
                    onChange={(val) => setAddForm((p) => ({ ...p, country: val }))}
                    style={{ width: '100%', height: 38 }}
                    options={VISIT_COUNTRIES.map((c) => ({ value: c, label: c }))}
                  />
                </div>
                {addForm.country === 'Other' && (
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 5 }}>Custom Country</div>
                    <Input
                      value={addForm.customCountry}
                      onChange={(e) => setAddForm((p) => ({ ...p, customCountry: e.target.value }))}
                      placeholder="Enter country name"
                      style={{ borderRadius: 10, height: 38 }}
                    />
                  </div>
                )}
              </div>

              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 5 }}>Additional Notes</div>
                <Input.TextArea
                  rows={2}
                  value={addForm.additionalNotes}
                  onChange={(e) => setAddForm((p) => ({ ...p, additionalNotes: e.target.value }))}
                  placeholder="Any special visit instructions..."
                  style={{ borderRadius: 10 }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingTop: 14, borderTop: '1px solid #f0f0f0' }}>
                <div style={{ fontSize: 12.5, color: '#6b7280' }}>
                  {addForm.targetUserId && selectedVisitProperty ? (
                    <>
                      Scheduling for <strong>{customers.find((c) => c._id === addForm.targetUserId)?.name || 'User'}</strong> →{' '}
                      <strong>{selectedVisitProperty.title}{addForm.unitNumber ? ` (Room ${addForm.unitNumber})` : ''}</strong>
                    </>
                  ) : (
                    'Select a customer, property, and preferred date & time.'
                  )}
                </div>
                <Space>
                  <Button onClick={() => setAddModalOpen(false)} style={{ borderRadius: 999, height: 42, padding: '0 22px' }}>
                    Cancel
                  </Button>
                  <Button
                    type="primary"
                    loading={savingAdd}
                    onClick={handleCreateVisitForUser}
                    style={{ borderRadius: 999, height: 42, padding: '0 26px', background: '#0b0b0b', borderColor: '#0b0b0b', fontWeight: 700 }}
                  >
                    Create Visit Request
                  </Button>
                </Space>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default VisitRequestsPanel;
