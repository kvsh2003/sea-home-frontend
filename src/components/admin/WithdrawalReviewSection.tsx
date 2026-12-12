import React, { useEffect, useState } from 'react';
import { Alert, Button, Space, Table, Tag, Typography } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import withdrawalService, {
  WithdrawalRequest,
  WithdrawalReviewStatus,
} from '../../services/withdrawalService';

const { Text } = Typography;

const statusColor: Record<WithdrawalRequest['status'], string> = {
  pending: 'orange',
  approved: 'blue',
  rejected: 'red',
  completed: 'green',
};

const getOwnerDetails = (request: WithdrawalRequest): { name: string; email: string } => {
  if (typeof request.user === 'string') {
    return { name: request.user, email: '' };
  }
  return {
    name: request.user.name || request.user._id,
    email: request.user.email || '',
  };
};

const WithdrawalReviewSection: React.FC = () => {
  const { t } = useTranslation();
  const [requests, setRequests] = useState<WithdrawalRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reviewingId, setReviewingId] = useState('');
  const text = (key: string, fallback: string) => {
    const translationKey = `adminDashboard.withdrawalReview.${key}`;
    const translated = t(translationKey);
    return translated === translationKey ? fallback : translated;
  };

  const loadRequests = async () => {
    setLoading(true);
    setError('');
    try {
      setRequests(await withdrawalService.getAdminRequests());
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : text('loadError', 'Unable to load withdrawal requests.')
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRequests();
  }, []);

  const handleReview = async (
    request: WithdrawalRequest,
    status: WithdrawalReviewStatus
  ) => {
    setReviewingId(request._id);
    setError('');
    try {
      await withdrawalService.reviewRequest(request._id, status);
      await loadRequests();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : text('reviewError', 'Unable to review withdrawal request.')
      );
    } finally {
      setReviewingId('');
    }
  };

  const columns: ColumnsType<WithdrawalRequest> = [
    {
      title: text('user', 'User'),
      key: 'user',
      render: (_, request) => {
        const owner = getOwnerDetails(request);
        return (
          <div>
            <Text strong>{owner.name}</Text>
            {owner.email && <div><Text type="secondary">{owner.email}</Text></div>}
          </div>
        );
      },
    },
    {
      title: text('amount', 'Amount'),
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => `¥${amount.toLocaleString()}`,
    },
    {
      title: text('method', 'Method'),
      dataIndex: 'method',
      key: 'method',
      render: (method: WithdrawalRequest['method']) =>
        method === 'paypal' ? 'PayPal' : method === 'crypto' ? 'Cryptocurrency' : method,
    },
    {
      title: text('accountDetails', 'Account details'),
      dataIndex: 'accountDetails',
      key: 'accountDetails',
    },
    {
      title: text('submitted', 'Submitted'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (createdAt: string) => dayjs(createdAt).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: text('statusLabel', 'Status'),
      dataIndex: 'status',
      key: 'status',
      render: (status: WithdrawalRequest['status']) => (
        <Tag color={statusColor[status]}>{text(`status.${status}`, status)}</Tag>
      ),
    },
    {
      title: text('actions', 'Actions'),
      key: 'actions',
      render: (_, request) => {
        const isReviewing = reviewingId === request._id;
        if (request.status === 'pending') {
          return (
            <Space>
              <Button
                type="primary"
                loading={isReviewing}
                disabled={Boolean(reviewingId)}
                onClick={() => { void handleReview(request, 'approved'); }}
              >
                {text('approve', 'Approve')}
              </Button>
              <Button
                danger
                loading={isReviewing}
                disabled={Boolean(reviewingId)}
                onClick={() => { void handleReview(request, 'rejected'); }}
              >
                {text('reject', 'Reject')}
              </Button>
            </Space>
          );
        }
        if (request.status === 'approved') {
          return (
            <Button
              type="primary"
              loading={isReviewing}
              disabled={Boolean(reviewingId)}
              onClick={() => { void handleReview(request, 'completed'); }}
            >
              {text('markCompleted', 'Mark completed')}
            </Button>
          );
        }
        return null;
      },
    },
  ];

  return (
    <div>
      <Space style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Typography.Title level={4} style={{ margin: 0 }}>
          {text('title', 'Withdrawal requests')}
        </Typography.Title>
        <Button icon={<ReloadOutlined />} onClick={() => { void loadRequests(); }} loading={loading}>
          {text('refresh', 'Refresh')}
        </Button>
      </Space>
      {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
      <Table
        rowKey="_id"
        columns={columns}
        dataSource={requests}
        loading={loading}
        pagination={{ pageSize: 10 }}
        locale={{ emptyText: text('empty', 'No withdrawal requests') }}
      />
    </div>
  );
};

export default WithdrawalReviewSection;
