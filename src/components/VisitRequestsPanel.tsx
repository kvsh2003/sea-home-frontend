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
} from '@ant-design/icons';
import visitRequestService, { VisitRequest } from '../services/visitRequestService';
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

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((req) => {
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

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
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
            onChange={(e) => setSearchQuery(e.target.value)}
            allowClear
            style={{ width: 290, height: 40, borderRadius: 999, background: '#ffffff', borderColor: '#e5e5e5' }}
          />
          <Button
            shape="circle"
            icon={<ReloadOutlined />}
            loading={refreshing}
            onClick={() => loadRequests(true)}
            aria-label="Refresh visit requests"
            style={{ width: 40, height: 40, borderColor: '#d4d4d4', color: '#0b0b0b', background: '#ffffff' }}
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
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filteredRequests.map((req) => {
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
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: 10, marginTop: 14 }}>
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

                  {mode === 'company' ? (
                    <>
                      {req.status === 'pending' && (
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
                      {req.status === 'confirmed' && (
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
                      {req.status !== 'cancelled' && req.status !== 'completed' && (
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
                    </>
                  ) : (
                    req.status !== 'cancelled' && req.status !== 'completed' && (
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
                    )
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
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Visit Request Details Modal */}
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

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10, marginBottom: 16 }}>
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

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 14 }}>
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
    </div>
  );
};

export default VisitRequestsPanel;
