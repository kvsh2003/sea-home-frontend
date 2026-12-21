import React, { useMemo, useState } from 'react';
import { Typography, Button, Empty, Input, Modal, Popconfirm, Spin, Select, Table, Pagination, message } from 'antd';
import {
  SafetyCertificateOutlined,
  CheckOutlined,
  CloseOutlined,
  DeleteOutlined,
  ReloadOutlined,
  UserOutlined,
  HomeOutlined,
  ClockCircleOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import propertyPermissionService, {
  PropertyPermissionRequestItem,
} from '../services/propertyPermissionService';
import { frontendMailService } from '../services/frontendMailService';

const { Title, Text } = Typography;

interface Props {
  requests: PropertyPermissionRequestItem[];
  loading: boolean;
  currentUserId: string;
  isMainCompanyOwner: boolean;
  onRefresh: () => void;
}

const ACTION_LABEL: Record<string, string> = {
  edit: 'Edit',
  delete: 'Delete',
  approve: 'Approve / Reject',
  manage: 'Full Access (Edit, Approve, Delete)',
  both: 'Edit & Delete',
};

const RESOURCE_LABEL: Record<string, { label: string; bg: string; color: string }> = {
  property: { label: 'Property', bg: '#eff6ff', color: '#1d4ed8' },
  application: { label: 'Applied Property', bg: '#f5f3ff', color: '#6d28d9' },
  visit_request: { label: 'Visit Request', bg: '#ecfdf5', color: '#047857' },
  property_request: { label: 'Property Request', bg: '#fff7ed', color: '#c2410c' },
};

const PropertyPermissionRequestsPanel: React.FC<Props> = ({
  requests,
  loading,
  currentUserId,
  isMainCompanyOwner,
  onRefresh,
}) => {
  const [filterTab, setFilterTab] = useState<'incoming' | 'sent'>(isMainCompanyOwner ? 'incoming' : 'incoming');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [resourceFilter, setResourceFilter] = useState<string | undefined>(undefined);
  const [actionFilter, setActionFilter] = useState<string | undefined>(undefined);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(6);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [decisionTarget, setDecisionTarget] = useState<{
    item: PropertyPermissionRequestItem;
    status: 'approved' | 'rejected';
  } | null>(null);
  const [decisionNote, setDecisionNote] = useState<string>('');

  const incomingRequests = useMemo(() => {
    if (isMainCompanyOwner) return requests;
    return requests.filter((r) => String(r.ownerId) === String(currentUserId));
  }, [requests, isMainCompanyOwner, currentUserId]);

  const sentRequests = useMemo(() => {
    return requests.filter((r) => String(r.requesterId) === String(currentUserId));
  }, [requests, currentUserId]);

  const activeList = useMemo(() => {
    const base = filterTab === 'incoming' ? incomingRequests : sentRequests;
    const q = searchQuery.trim().toLowerCase();
    return base.filter((r) => {
      const rType = r.resourceType || 'property';
      const rTitle = r.resourceTitle || r.apartmentTitle || '';
      if (q) {
        const hay = `${rTitle} ${rType} ${r.requesterName} ${r.requesterEmail || ''} ${r.ownerName} ${r.reason || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (statusFilter && r.status !== statusFilter) return false;
      if (resourceFilter && rType !== resourceFilter) return false;
      if (actionFilter && r.actionType !== actionFilter) return false;
      return true;
    });
  }, [filterTab, incomingRequests, sentRequests, searchQuery, statusFilter, resourceFilter, actionFilter]);

  const safePage = Math.min(page, Math.max(1, Math.ceil(activeList.length / pageSize)));
  const paginatedList = useMemo(
    () => activeList.slice((safePage - 1) * pageSize, safePage * pageSize),
    [activeList, safePage, pageSize]
  );

  const stats = useMemo(() => {
    const pending = incomingRequests.filter((r) => r.status === 'pending').length;
    const approved = incomingRequests.filter((r) => r.status === 'approved').length;
    const rejected = incomingRequests.filter((r) => r.status === 'rejected').length;
    return { pending, approved, rejected };
  }, [incomingRequests]);

  const handleConfirmDecision = async () => {
    if (!decisionTarget) return;
    setActionLoadingId(decisionTarget.item._id);
    try {
      const res = await propertyPermissionService.decideRequest(
        decisionTarget.item._id,
        decisionTarget.status,
        decisionNote
      );
      if (res.success) {
        message.success(
          decisionTarget.status === 'approved'
            ? 'Permission approved! Sub-agent can now perform this action.'
            : 'Permission request rejected.'
        );
        const reqEmail = res.emailTargets?.requesterEmail || decisionTarget.item.requesterEmail || '';
        if (reqEmail || res.emailTargets?.companyEmail) {
          frontendMailService.sendPermissionDecisionEmail({
            requesterEmail: reqEmail,
            requesterName: decisionTarget.item.requesterName,
            companyEmail: res.emailTargets?.companyEmail,
            resourceType: decisionTarget.item.resourceType || 'property',
            resourceTitle: decisionTarget.item.resourceTitle || decisionTarget.item.apartmentTitle || 'Record',
            actionType: decisionTarget.item.actionType,
            decision: decisionTarget.status,
            decidedByName: res.data?.decidedBy?.name || (isMainCompanyOwner ? 'Company Owner' : 'Property Owner'),
            decisionNote,
          }).catch(() => {});
        }
        setDecisionTarget(null);
        setDecisionNote('');
        onRefresh();
      } else {
        message.error(res.message || 'Failed to update request');
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to update request');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRemove = async (id: string) => {
    const existingItem = requests.find((r) => r._id === id);
    setActionLoadingId(id);
    try {
      const res = await propertyPermissionService.removeRequest(id);
      if (res.success) {
        message.success('Permission request removed.');
        if (existingItem && existingItem.status === 'approved' && existingItem.requesterEmail) {
          frontendMailService.sendPermissionDecisionEmail({
            requesterEmail: existingItem.requesterEmail,
            requesterName: existingItem.requesterName,
            resourceType: existingItem.resourceType || 'property',
            resourceTitle: existingItem.resourceTitle || existingItem.apartmentTitle || 'Record',
            actionType: existingItem.actionType,
            decision: 'revoked',
            decidedByName: isMainCompanyOwner ? 'Company Owner' : 'Record Owner',
          }).catch(() => {});
        }
        onRefresh();
      } else {
        message.error(res.message || 'Failed to remove request');
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to remove request');
    } finally {
      setActionLoadingId(null);
    }
  };

  const renderStatusPill = (status: string) => {
    const styles: Record<string, { bg: string; color: string; label: string }> = {
      pending: { bg: '#fef3c7', color: '#92400e', label: 'PENDING' },
      approved: { bg: '#dcfce7', color: '#166534', label: 'APPROVED' },
      rejected: { bg: '#fee2e2', color: '#991b1b', label: 'REJECTED' },
    };
    const s = styles[status] || styles.pending;
    return (
      <span
        style={{
          fontSize: 10.5,
          fontWeight: 700,
          letterSpacing: '0.06em',
          padding: '3px 10px',
          borderRadius: 999,
          background: s.bg,
          color: s.color,
        }}
      >
        {s.label}
      </span>
    );
  };

  return (
    <div style={{ width: '100%' }}>
      {/* SOLTERA Dark Header */}
      <div
        style={{
          background: '#0b0b0b',
          color: '#ffffff',
          borderRadius: 24,
          padding: '24px 28px',
          marginBottom: 20,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.62)', marginBottom: 6 }}>
            <SafetyCertificateOutlined />
            <span>PROPERTY ACCESS APPROVALS</span>
          </div>
          <Title level={3} style={{ margin: 0, color: '#ffffff', fontSize: 24, letterSpacing: '-0.02em' }}>
            Permission Requests.
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.68)', fontSize: 13, display: 'block', marginTop: 4 }}>
            {isMainCompanyOwner
              ? 'Approve or reject sub-agent requests to edit or delete properties created by your company or other team members.'
              : 'Manage incoming approval requests for properties you added, and track your own requests.'}
          </Text>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <Button
            shape="circle"
            icon={<ReloadOutlined />}
            onClick={onRefresh}
            style={{ width: 40, height: 40, background: 'rgba(255,255,255,0.1)', borderColor: 'rgba(255,255,255,0.2)', color: '#ffffff' }}
          />
          {[
            { label: 'Pending', val: stats.pending },
            { label: 'Approved', val: stats.approved },
            { label: 'Rejected', val: stats.rejected },
          ].map((s) => (
            <div
              key={s.label}
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 16,
                padding: '10px 16px',
                minWidth: 88,
              }}
            >
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#ffffff' }}>{s.val}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Sub-Agent Tab Switcher (Incoming vs My Sent Requests) */}
      {!isMainCompanyOwner && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <button
            type="button"
            onClick={() => setFilterTab('incoming')}
            style={{
              height: 38,
              padding: '0 18px',
              borderRadius: 999,
              border: '1px solid #0b0b0b',
              background: filterTab === 'incoming' ? '#0b0b0b' : '#ffffff',
              color: filterTab === 'incoming' ? '#ffffff' : '#0b0b0b',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Incoming Requests ({incomingRequests.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTab('sent')}
            style={{
              height: 38,
              padding: '0 18px',
              borderRadius: 999,
              border: '1px solid #0b0b0b',
              background: filterTab === 'sent' ? '#0b0b0b' : '#ffffff',
              color: filterTab === 'sent' ? '#ffffff' : '#0b0b0b',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            My Sent Requests ({sentRequests.length})
          </button>
        </div>
      )}

      {/* Filter Bar + Cards/Table View Switcher */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, padding: '12px 14px', borderRadius: 16, background: '#fafafa', border: '1px solid #eceef2' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', flex: 1 }}>
          <Input
            allowClear
            prefix={<SearchOutlined style={{ color: '#737373' }} />}
            placeholder="Search property, requester, owner, reason..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
            style={{ flex: '1 1 220px', maxWidth: 320, borderRadius: 10 }}
          />
          <Select
            allowClear
            placeholder="Status"
            value={statusFilter}
            onChange={(v) => { setStatusFilter(v); setPage(1); }}
            style={{ width: 135 }}
            options={[
              { value: 'pending', label: 'Pending' },
              { value: 'approved', label: 'Approved' },
              { value: 'rejected', label: 'Rejected' },
            ]}
          />
          <Select
            allowClear
            placeholder="Section / Type"
            value={resourceFilter}
            onChange={(v) => { setResourceFilter(v); setPage(1); }}
            style={{ width: 155 }}
            options={[
              { value: 'property', label: 'Property' },
              { value: 'application', label: 'Applied Property' },
              { value: 'visit_request', label: 'Visit Request' },
              { value: 'property_request', label: 'Property Request' },
            ]}
          />
          <Select
            allowClear
            placeholder="Action"
            value={actionFilter}
            onChange={(v) => { setActionFilter(v); setPage(1); }}
            style={{ width: 155 }}
            options={[
              { value: 'manage', label: 'Full Access' },
              { value: 'edit', label: 'Edit' },
              { value: 'approve', label: 'Approve / Reject' },
              { value: 'delete', label: 'Delete' },
              { value: 'both', label: 'Edit & Delete' },
            ]}
          />
          {(searchQuery.trim() || statusFilter || resourceFilter || actionFilter) && (
            <Button size="small" style={{ borderRadius: 999 }} onClick={() => { setSearchQuery(''); setStatusFilter(undefined); setResourceFilter(undefined); setActionFilter(undefined); setPage(1); }}>
              Clear
            </Button>
          )}
        </div>
        <div style={{ display: 'inline-flex', background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: 999, padding: 3 }}>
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
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '64px 0' }}>
          <Spin size="large" />
        </div>
      ) : activeList.length === 0 ? (
        <div style={{ background: '#ffffff', border: '1px solid #ececec', borderRadius: 22, padding: '56px 24px', textAlign: 'center' }}>
          <Empty
            description={
              <span style={{ color: '#6b7280' }}>
                {filterTab === 'incoming'
                  ? 'No incoming property permission requests.'
                  : 'You have not sent any property permission requests yet.'}
              </span>
            }
          />
        </div>
      ) : viewMode === 'table' ? (
        <div style={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: 18, padding: 14, overflowX: 'auto' }}>
          <Table
            rowKey="_id"
            dataSource={activeList}
            pagination={{ pageSize: 10, showSizeChanger: true, pageSizeOptions: ['6', '10', '20', '50'] }}
            columns={[
              {
                title: 'Section',
                key: 'resourceType',
                render: (_: any, r: PropertyPermissionRequestItem) => {
                  const cfg = RESOURCE_LABEL[r.resourceType || 'property'] || RESOURCE_LABEL.property;
                  return <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 9px', borderRadius: 999, background: cfg.bg, color: cfg.color }}>{cfg.label}</span>;
                },
              },
              { title: 'Record', key: 'resourceTitle', render: (_: any, r: PropertyPermissionRequestItem) => <strong>{r.resourceTitle || r.apartmentTitle || 'Record'}</strong> },
              { title: 'Requested By', key: 'requester', render: (_: any, r: PropertyPermissionRequestItem) => `${r.requesterName}${r.requesterEmail ? ` (${r.requesterEmail})` : ''}` },
              { title: 'Owner', key: 'owner', render: (_: any, r: PropertyPermissionRequestItem) => `${r.ownerRole === 'company_agent' ? 'Sub-Agent' : 'Company'} · ${r.ownerName}` },
              { title: 'Action', dataIndex: 'actionType', key: 'actionType', render: (v: string) => ACTION_LABEL[v] || v },
              { title: 'Status', dataIndex: 'status', key: 'status', render: (v: string) => renderStatusPill(v) },
              { title: 'Date', dataIndex: 'createdAt', key: 'createdAt', render: (v: string) => new Date(v).toLocaleDateString() },
              {
                title: 'Controls',
                key: 'controls',
                render: (_: any, item: PropertyPermissionRequestItem) => {
                  const canDecide = isMainCompanyOwner || String(item.ownerId) === String(currentUserId);
                  const isMine = String(item.requesterId) === String(currentUserId);
                  return (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {canDecide && item.status === 'pending' && (
                        <>
                          <Button size="small" type="primary" style={{ background: '#0b0b0b', borderColor: '#0b0b0b', borderRadius: 999 }} onClick={() => { setDecisionTarget({ item, status: 'approved' }); setDecisionNote(''); }}>Approve</Button>
                          <Button size="small" danger style={{ borderRadius: 999 }} onClick={() => { setDecisionTarget({ item, status: 'rejected' }); setDecisionNote(''); }}>Reject</Button>
                        </>
                      )}
                      {canDecide && item.status === 'approved' && (
                        <Button size="small" danger style={{ borderRadius: 999 }} onClick={() => handleRemove(item._id)}>Revoke</Button>
                      )}
                      {isMine && item.status === 'pending' && (
                        <Button size="small" style={{ borderRadius: 999 }} onClick={() => handleRemove(item._id)}>Cancel</Button>
                      )}
                    </div>
                  );
                },
              },
            ]}
          />
        </div>
      ) : (
        <>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {paginatedList.map((item) => {
            const canDecide =
              isMainCompanyOwner || String(item.ownerId) === String(currentUserId);
            const isMine = String(item.requesterId) === String(currentUserId);
            return (
              <div
                key={item._id}
                style={{
                  background: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: 20,
                  padding: '18px 20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 16,
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, minWidth: 260 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    {(() => {
                      const cfg = RESOURCE_LABEL[item.resourceType || 'property'] || RESOURCE_LABEL.property;
                      return (
                        <span style={{ fontSize: 10.5, fontWeight: 700, padding: '2px 9px', borderRadius: 999, background: cfg.bg, color: cfg.color }}>
                          {cfg.label}
                        </span>
                      );
                    })()}
                    <span style={{ fontSize: 16, fontWeight: 700, color: '#0b0b0b', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <HomeOutlined /> {item.resourceTitle || item.apartmentTitle}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 999, background: '#f4f4f5', color: '#18181b', border: '1px solid #e4e4e7' }}>
                      {ACTION_LABEL[item.actionType] || item.actionType}
                    </span>
                    {renderStatusPill(item.status)}
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 12.5, color: '#52525b' }}>
                    <span>
                      <UserOutlined /> <strong>Requested by:</strong> {item.requesterName}
                      {item.requesterEmail ? ` (${item.requesterEmail})` : ''}
                    </span>
                    <span>
                      <strong>Property Owner:</strong> {item.ownerRole === 'company_agent' ? 'Sub-Agent' : 'Company'} · {item.ownerName}
                    </span>
                    <span>
                      <ClockCircleOutlined /> {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>

                  {item.reason && (
                    <div style={{ fontSize: 13, color: '#374151', background: '#f8f9fa', padding: '8px 12px', borderRadius: 10, border: '1px solid #f0f0f0' }}>
                      <strong>Reason:</strong> {item.reason}
                    </div>
                  )}

                  {item.decisionNote && (
                    <div style={{ fontSize: 12.5, color: '#4b5563' }}>
                      <strong>Decision Note ({item.decidedBy?.name || 'Owner'}):</strong> {item.decisionNote}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  {canDecide && item.status === 'pending' && (
                    <>
                      <Button
                        type="primary"
                        icon={<CheckOutlined />}
                        loading={actionLoadingId === item._id}
                        onClick={() => {
                          setDecisionTarget({ item, status: 'approved' });
                          setDecisionNote('');
                        }}
                        style={{ borderRadius: 999, background: '#0b0b0b', borderColor: '#0b0b0b', fontWeight: 700 }}
                      >
                        Approve
                      </Button>
                      <Button
                        icon={<CloseOutlined />}
                        loading={actionLoadingId === item._id}
                        onClick={() => {
                          setDecisionTarget({ item, status: 'rejected' });
                          setDecisionNote('');
                        }}
                        style={{ borderRadius: 999, borderColor: '#fecaca', color: '#dc2626', fontWeight: 600 }}
                      >
                        Reject
                      </Button>
                    </>
                  )}

                  {canDecide && item.status === 'approved' && (
                    <Popconfirm
                      title="Revoke this approved permission?"
                      description="The sub-agent will no longer be able to edit/delete this property."
                      okText="Revoke"
                      okButtonProps={{ danger: true }}
                      onConfirm={() => handleRemove(item._id)}
                    >
                      <Button
                        icon={<DeleteOutlined />}
                        loading={actionLoadingId === item._id}
                        style={{ borderRadius: 999, borderColor: '#fecaca', color: '#dc2626', fontWeight: 600 }}
                      >
                        Revoke Access
                      </Button>
                    </Popconfirm>
                  )}

                  {isMine && item.status === 'pending' && (
                    <Popconfirm
                      title="Cancel this permission request?"
                      okText="Cancel Request"
                      onConfirm={() => handleRemove(item._id)}
                    >
                      <Button
                        loading={actionLoadingId === item._id}
                        style={{ borderRadius: 999 }}
                      >
                        Cancel Request
                      </Button>
                    </Popconfirm>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        {activeList.length > pageSize && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18 }}>
            <Pagination
              current={safePage}
              pageSize={pageSize}
              total={activeList.length}
              showSizeChanger
              pageSizeOptions={['6', '12', '24']}
              showTotal={(total, range) => `${range[0]}–${range[1]} of ${total} requests`}
              onChange={(p, s) => { setPage(p); setPageSize(s); }}
            />
          </div>
        )}
        </>
      )}

      {/* Approve / Reject Confirmation Modal */}
      <Modal
        open={Boolean(decisionTarget)}
        onCancel={() => setDecisionTarget(null)}
        onOk={handleConfirmDecision}
        confirmLoading={Boolean(decisionTarget && actionLoadingId === decisionTarget.item._id)}
        okText={decisionTarget?.status === 'approved' ? 'Confirm Approval' : 'Confirm Rejection'}
        okButtonProps={{
          style:
            decisionTarget?.status === 'approved'
              ? { background: '#0b0b0b', borderColor: '#0b0b0b', borderRadius: 999 }
              : { background: '#dc2626', borderColor: '#dc2626', borderRadius: 999 },
        }}
        cancelButtonProps={{ style: { borderRadius: 999 } }}
        title={
          decisionTarget?.status === 'approved'
            ? `Approve ${decisionTarget.item.requesterName} — ${decisionTarget.item.apartmentTitle}`
            : `Reject Request — ${decisionTarget?.item.apartmentTitle}`
        }
      >
        <div style={{ paddingTop: 8 }}>
          <div style={{ fontSize: 13, color: '#4b5563', marginBottom: 10 }}>
            Action requested: <strong>{decisionTarget ? ACTION_LABEL[decisionTarget.item.actionType] : ''}</strong>
          </div>
          <Input.TextArea
            rows={3}
            value={decisionNote}
            onChange={(e) => setDecisionNote(e.target.value)}
            placeholder="Optional note for the sub-agent..."
            style={{ borderRadius: 10 }}
          />
        </div>
      </Modal>
    </div>
  );
};

export default PropertyPermissionRequestsPanel;
