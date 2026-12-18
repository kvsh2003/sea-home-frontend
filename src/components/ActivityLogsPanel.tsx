import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Typography, Input, Select, Button, Empty, Spin, Space, message } from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  HistoryOutlined,
  FileTextOutlined,
  CalendarOutlined,
  HomeOutlined,
  ClockCircleOutlined,
  UserOutlined,
} from '@ant-design/icons';
import activityLogService, { ActivityLogItem } from '../services/activityLogService';

const { Title, Text } = Typography;

interface ActivityLogsPanelProps {
  mode: 'user' | 'company';
}

const categoryBadge = (category: string): { bg: string; color: string; label: string } => {
  switch (category) {
    case 'auth':
      return { bg: '#f3e8ff', color: '#6b21a8', label: 'Login / Auth' };
    case 'application':
      return { bg: '#0b0b0b', color: '#ffffff', label: 'Application' };
    case 'visit':
      return { bg: '#eff6ff', color: '#1d4ed8', label: 'Visit Request' };
    case 'property_request':
      return { bg: '#ecfdf5', color: '#047857', label: 'Property Request' };
    case 'property':
      return { bg: '#fefce8', color: '#a16207', label: 'Property' };
    case 'favorite':
      return { bg: '#fdf2f8', color: '#be185d', label: 'Favorites / Likes' };
    default:
      return { bg: '#f4f4f5', color: '#3f3f46', label: 'System' };
  }
};

const actionBadge = (action: string): React.CSSProperties => {
  const a = String(action || '').toLowerCase();
  if (a.includes('delete') || a.includes('cancel') || a.includes('reject')) {
    return { background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca' };
  }
  if (a.includes('created') || a.includes('approved') || a.includes('confirm')) {
    return { background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0' };
  }
  return { background: '#f4f4f5', color: '#27272a', border: '1px solid #e4e4e7' };
};

const ActivityLogsPanel: React.FC<ActivityLogsPanelProps> = ({ mode }) => {
  const [logs, setLogs] = useState<ActivityLogItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [actionFilter, setActionFilter] = useState<string>('all');

  const loadLogs = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const res =
        mode === 'company'
          ? await activityLogService.getCompanyLogs()
          : await activityLogService.getMyLogs();
      if (res?.success && Array.isArray(res.data)) {
        setLogs(res.data);
      } else {
        setLogs([]);
      }
    } catch {
      message.error('Failed to load activity logs');
      setLogs([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [mode]);

  useEffect(() => {
    loadLogs(false);
  }, [loadLogs]);

  const stats = useMemo(() => {
    const apps = logs.filter((l) => l.category === 'application').length;
    const visits = logs.filter((l) => l.category === 'visit').length;
    return { total: logs.length, apps, visits };
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return logs.filter((log) => {
      if (categoryFilter !== 'all' && log.category !== categoryFilter) return false;
      if (actionFilter !== 'all' && log.action !== actionFilter) return false;
      if (!q) return true;
      const haystack = [
        log.title,
        log.description,
        log.referenceId,
        log.propertyTitle,
        log.actorName,
        log.actorRole,
        log.category,
        log.action,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [logs, searchQuery, categoryFilter, actionFilter]);

  return (
    <div style={{ width: '100%' }}>
      {/* SOLTERA Dark Hero Banner */}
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
            <span>{mode === 'company' ? 'COMPANY AUDIT TRAIL · READ ONLY' : 'MY ACTIVITY HISTORY · READ ONLY'}</span>
          </div>
          <Title level={3} style={{ margin: 0, color: '#ffffff', letterSpacing: '-0.025em', fontSize: 26 }}>
            Activity Logs.
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.68)', fontSize: 13.5, display: 'block', marginTop: 4 }}>
            {mode === 'company'
              ? 'Full database-backed history of applications, tracking updates, visit schedules, and actions.'
              : 'Track every action across your applications, visit requests, and property updates.'}
          </Text>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {[
            { label: 'Total Logs', val: stats.total },
            { label: 'Applications', val: stats.apps },
            { label: 'Visits', val: stats.visits },
          ].map((s) => (
            <div key={s.label} style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 16, padding: '12px 18px', minWidth: 96 }}>
              <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: '#ffffff', lineHeight: 1.2, marginTop: 2 }}>{s.val}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e5e7eb',
          borderRadius: 20,
          padding: '14px 16px',
          marginBottom: 18,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <Input
          placeholder="Search logs by ID, property, action, actor, description..."
          prefix={<SearchOutlined style={{ color: '#737373' }} />}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          allowClear
          style={{ flex: '1 1 280px', maxWidth: 460, height: 40, borderRadius: 999, background: '#f7f7f7', borderColor: '#e5e5e5' }}
        />

        <Space wrap size={10}>
          <Select
            value={categoryFilter}
            onChange={setCategoryFilter}
            style={{ width: 170 }}
            options={[
              { value: 'all', label: 'All Categories' },
              { value: 'auth', label: 'Login / Auth' },
              { value: 'application', label: 'Applications' },
              { value: 'visit', label: 'Visit Requests' },
              { value: 'property_request', label: 'Property Requests' },
              { value: 'property', label: 'Properties' },
              { value: 'favorite', label: 'Favorites / Likes' },
            ]}
          />
          <Select
            value={actionFilter}
            onChange={setActionFilter}
            style={{ width: 170 }}
            options={[
              { value: 'all', label: 'All Actions' },
              { value: 'login', label: 'Login' },
              { value: 'liked', label: 'Liked / Favorited' },
              { value: 'unliked', label: 'Unliked / Removed' },
              { value: 'created', label: 'Created' },
              { value: 'updated', label: 'Updated' },
              { value: 'accepted', label: 'Accepted' },
              { value: 'ignored', label: 'Ignored' },
              { value: 'status_changed', label: 'Status Changed' },
              { value: 'tracking_updated', label: 'Tracking Updated' },
              { value: 'cancelled', label: 'Cancelled' },
              { value: 'deleted', label: 'Deleted' },
            ]}
          />
          {(searchQuery.trim() || categoryFilter !== 'all' || actionFilter !== 'all') && (
            <Button
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('all');
                setActionFilter('all');
              }}
              style={{ borderRadius: 999, fontWeight: 600 }}
            >
              Clear
            </Button>
          )}
          <Button
            shape="circle"
            icon={<ReloadOutlined />}
            loading={refreshing}
            onClick={() => loadLogs(true)}
            aria-label="Refresh activity logs"
            style={{ width: 38, height: 38, borderColor: '#d4d4d4', color: '#0b0b0b' }}
          />
        </Space>
      </div>

      {/* Logs Feed */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '72px 0' }}>
          <Spin size="large" />
          <div style={{ marginTop: 12, color: '#6b7280', fontSize: 13.5 }}>Loading activity logs...</div>
        </div>
      ) : filteredLogs.length === 0 ? (
        <div style={{ background: '#ffffff', border: '1px solid #ececec', borderRadius: 24, padding: '64px 24px', textAlign: 'center' }}>
          <Empty description={<span style={{ color: '#6b7280', fontSize: 14 }}>No activity logs recorded yet.</span>} />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filteredLogs.map((log) => {
            const cat = categoryBadge(log.category);
            return (
              <div
                key={log._id}
                style={{
                  background: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: 18,
                  padding: '16px 20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                  gap: 12,
                  boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                }}
              >
                <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', flex: '1 1 320px' }}>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      background: '#f4f4f5',
                      border: '1px solid #e4e4e7',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#0b0b0b',
                      fontSize: 16,
                      flexShrink: 0,
                    }}
                  >
                    {log.category === 'application' ? (
                      <FileTextOutlined />
                    ) : log.category === 'visit' ? (
                      <CalendarOutlined />
                    ) : log.category === 'property' ? (
                      <HomeOutlined />
                    ) : (
                      <HistoryOutlined />
                    )}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 15, fontWeight: 700, color: '#0b0b0b' }}>{log.title}</span>
                      <span style={{ fontSize: 10.5, fontWeight: 700, padding: '2px 9px', borderRadius: 999, background: cat.bg, color: cat.color }}>
                        {cat.label}
                      </span>
                      <span style={{ fontSize: 10.5, fontWeight: 600, padding: '2px 9px', borderRadius: 999, textTransform: 'uppercase', ...actionBadge(log.action) }}>
                        {log.action.replace(/_/g, ' ')}
                      </span>
                      {log.referenceId && (
                        <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 999, background: '#fafafa', border: '1px solid #e5e7eb', color: '#52525b', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
                          {log.referenceId}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 13.5, color: '#374151', marginTop: 4, lineHeight: 1.5 }}>
                      {log.description}
                    </div>
                    <div style={{ fontSize: 12, color: '#71717a', marginTop: 6, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      {log.actorName && (
                        <span>
                          <UserOutlined /> {log.actorName} {log.actorRole ? `(${log.actorRole})` : ''}
                        </span>
                      )}
                      {log.propertyTitle && <span>· {log.propertyTitle}</span>}
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: 12, color: '#71717a', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <ClockCircleOutlined />
                  <span>{new Date(log.createdAt).toLocaleString()}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ActivityLogsPanel;
