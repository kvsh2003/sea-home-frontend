import React, { useMemo, useState } from 'react';
import { Typography, Button, Empty, Input, Modal, Popconfirm, Spin, message } from 'antd';
import {
  SafetyCertificateOutlined,
  CheckOutlined,
  CloseOutlined,
  DeleteOutlined,
  ReloadOutlined,
  UserOutlined,
  HomeOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import propertyPermissionService, {
  PropertyPermissionRequestItem,
} from '../services/propertyPermissionService';

const { Title, Text } = Typography;

interface Props {
  requests: PropertyPermissionRequestItem[];
  loading: boolean;
  currentUserId: string;
  isMainCompanyOwner: boolean;
  onRefresh: () => void;
}

const ACTION_LABEL: Record<string, string> = {
  edit: 'Edit Property',
  delete: 'Delete Property',
  both: 'Edit & Delete Property',
};

const PropertyPermissionRequestsPanel: React.FC<Props> = ({
  requests,
  loading,
  currentUserId,
  isMainCompanyOwner,
  onRefresh,
}) => {
  const [filterTab, setFilterTab] = useState<'incoming' | 'sent'>(isMainCompanyOwner ? 'incoming' : 'incoming');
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

  const activeList = filterTab === 'incoming' ? incomingRequests : sentRequests;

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
    setActionLoadingId(id);
    try {
      const res = await propertyPermissionService.removeRequest(id);
      if (res.success) {
        message.success('Permission request removed.');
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
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {activeList.map((item) => {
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
                    <span style={{ fontSize: 16, fontWeight: 700, color: '#0b0b0b', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <HomeOutlined /> {item.apartmentTitle}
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
