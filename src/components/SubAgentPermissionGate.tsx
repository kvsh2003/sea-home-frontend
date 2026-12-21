import React, { useCallback, useEffect, useState } from 'react';
import { Modal, Select, Input, message } from 'antd';
import { useAuth } from '../contexts/AuthContext';
import { API_BASE_URL } from '../config/api';
import propertyPermissionService, {
  PermissionResourceType,
  PermissionActionType,
  PropertyPermissionRequestItem,
} from '../services/propertyPermissionService';
import { frontendMailService } from '../services/frontendMailService';

export interface ResourceAccessResult {
  isSubAgent: boolean;
  isOwner: boolean;
  canEdit: boolean;
  canApprove: boolean;
  canDelete: boolean;
  canAny: boolean;
  pendingReq: PropertyPermissionRequestItem | null;
}

export function useSubAgentResourcePermissions(
  enabled: boolean,
  resourceType: PermissionResourceType
) {
  const { user } = useAuth();
  const isSubAgent = enabled && String(user?.role || '') === 'company_agent';
  const currentUserId = String((user as any)?.id || (user as any)?._id || '').trim();

  const [requests, setRequests] = useState<PropertyPermissionRequestItem[]>([]);
  const [companyContact, setCompanyContact] = useState<{ email: string; name: string }>({ email: '', name: '' });
  const [target, setTarget] = useState<{
    resourceId: string;
    title: string;
    ownerLabel?: string;
  } | null>(null);
  const [actionType, setActionType] = useState<PermissionActionType>('manage');
  const [reason, setReason] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  const refreshPermissions = useCallback(async () => {
    if (!isSubAgent) return;
    try {
      const list = await propertyPermissionService.listRequests();
      setRequests(list);
    } catch {
      setRequests([]);
    }
  }, [isSubAgent]);

  useEffect(() => {
    refreshPermissions();
  }, [refreshPermissions]);

  useEffect(() => {
    if (!isSubAgent) return;
    const token = localStorage.getItem('seahome_token');
    if (!token) return;
    fetch(`${API_BASE_URL}/companies/my-company`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((res) => {
        if (res?.success && res?.data?.email) {
          setCompanyContact({ email: res.data.email, name: res.data.name || 'Company' });
        }
      })
      .catch(() => {});
  }, [isSubAgent]);

  const notifyCompanyAction = useCallback(
    (
      section: 'Property' | 'Applied Property' | 'Visit Request' | 'Property Request',
      action: string,
      recordTitle: string,
      details?: string
    ) => {
      if (!isSubAgent || !companyContact.email) return;
      frontendMailService
        .sendSubAgentActivityEmail({
          companyEmail: companyContact.email,
          companyName: companyContact.name,
          subAgentName: user?.name || 'Sub-Agent',
          subAgentEmail: user?.email,
          section,
          action,
          recordTitle,
          details,
        })
        .catch(() => {});
    },
    [isSubAgent, companyContact, user]
  );

  const getAccess = useCallback(
    (resourceId: string, ownerIds: Array<string | undefined | null>): ResourceAccessResult => {
      if (!isSubAgent) {
        return {
          isSubAgent: false,
          isOwner: true,
          canEdit: true,
          canApprove: true,
          canDelete: true,
          canAny: true,
          pendingReq: null,
        };
      }

      const cleanOwners = ownerIds.filter(Boolean).map((id) => String(id).trim());
      if (currentUserId && cleanOwners.includes(currentUserId)) {
        return {
          isSubAgent: true,
          isOwner: true,
          canEdit: true,
          canApprove: true,
          canDelete: true,
          canAny: true,
          pendingReq: null,
        };
      }

      const matching = requests.filter(
        (r) =>
          String(r.resourceType || 'property') === resourceType &&
          String(r.resourceId || r.apartmentId) === String(resourceId) &&
          String(r.requesterId) === currentUserId
      );

      const hasApproved = (needed: 'edit' | 'approve' | 'delete') =>
        matching.some(
          (r) =>
            r.status === 'approved' &&
            (r.actionType === needed || r.actionType === 'manage' || r.actionType === 'both')
        );

      const canEdit = hasApproved('edit');
      const canApprove = hasApproved('approve');
      const canDelete = hasApproved('delete');
      const pendingReq = matching.find((r) => r.status === 'pending') || null;

      return {
        isSubAgent: true,
        isOwner: false,
        canEdit,
        canApprove,
        canDelete,
        canAny: canEdit || canApprove || canDelete,
        pendingReq,
      };
    },
    [isSubAgent, currentUserId, requests, resourceType]
  );

  const openRequestModal = useCallback(
    (resourceId: string, title: string, ownerLabel?: string) => {
      setTarget({ resourceId, title, ownerLabel });
      setActionType('manage');
      setReason('');
    },
    []
  );

  const handleSubmit = async () => {
    if (!target) return;
    setSubmitting(true);
    try {
      const res = await propertyPermissionService.createRequest({
        resourceType,
        resourceId: target.resourceId,
        actionType,
        reason,
      });
      if (res.success) {
        message.success('Permission request sent to the owner / company for approval.');
        const targets = [res.emailTargets?.ownerEmail, res.emailTargets?.companyEmail].filter(Boolean) as string[];
        if (targets.length > 0) {
          frontendMailService.sendPermissionRequestEmail({
            recipients: targets,
            requesterName: user?.name || 'Sub-Agent',
            requesterEmail: user?.email,
            resourceType,
            resourceTitle: target.title,
            actionType,
            reason,
            ownerName: res.emailTargets?.ownerName || target.ownerLabel,
            companyName: res.emailTargets?.companyName,
          }).catch(() => {});
        }
        setTarget(null);
        setReason('');
        await refreshPermissions();
      } else {
        message.error(res.message || 'Failed to send request');
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to send permission request');
    } finally {
      setSubmitting(false);
    }
  };

  const modalElement = (
    <Modal
      wrapClassName="sol-modal"
      open={Boolean(target)}
      onCancel={() => setTarget(null)}
      onOk={handleSubmit}
      confirmLoading={submitting}
      okText="Send Permission Request"
      okButtonProps={{
        style: { background: '#0b0b0b', borderColor: '#0b0b0b', borderRadius: 999, fontWeight: 700 },
      }}
      cancelButtonProps={{ style: { borderRadius: 999 } }}
      title={
        <div>
          <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#6b7280', marginBottom: 4 }}>
            PERMISSION REQUEST
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#0b0b0b' }}>
            {target?.title || 'Request Access'}
          </div>
        </div>
      }
    >
      {target && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 8 }}>
          <div style={{ fontSize: 13, color: '#4b5563', background: '#f8f9fa', padding: '10px 14px', borderRadius: 12, border: '1px solid #ececec' }}>
            This record belongs to <strong>{target.ownerLabel || 'another team member / Company'}</strong>. Send a request to unlock Edit, Approve/Reject, or Delete actions.
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Permission Type</div>
            <Select
              value={actionType}
              onChange={(v) => setActionType(v)}
              style={{ width: '100%' }}
              options={[
                { value: 'manage', label: 'Full Access (Edit, Approve/Reject & Delete)' },
                { value: 'edit', label: 'Edit / Update Only' },
                { value: 'approve', label: 'Approve / Reject / Status Only' },
                { value: 'delete', label: 'Delete Only' },
              ]}
            />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Reason / Message</div>
            <Input.TextArea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why you need access to manage this record..."
              style={{ borderRadius: 10 }}
            />
          </div>
        </div>
      )}
    </Modal>
  );

  return {
    isSubAgent,
    getAccess,
    openRequestModal,
    refreshPermissions,
    notifyCompanyAction,
    modalElement,
  };
}
