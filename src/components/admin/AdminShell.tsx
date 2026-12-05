import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Avatar, Button, Drawer, Space, Typography } from 'antd';
import {
  MailOutlined,
  MenuFoldOutlined,
  MenuOutlined,
  MenuUnfoldOutlined,
  PlusOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import Header from '../Header';
import { useAuth } from '../../contexts/AuthContext';
import {
  ADMIN_QUICK_ACTIONS,
  getActiveAdminQuickActionKey,
} from './adminQuickActions';
import './AdminShell.css';

const { Title, Text } = Typography;

type AdminShellContextValue = {
  inAdminShell: true;
  panelOpen: boolean;
  setPanelOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

const AdminShellContext = createContext<AdminShellContextValue | null>(null);

export const useAdminShell = () => useContext(AdminShellContext);

export const useInAdminShell = () => Boolean(useContext(AdminShellContext)?.inAdminShell);

const AdminShell: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [panelOpen, setPanelOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const activeKey = useMemo(
    () => getActiveAdminQuickActionKey(location.pathname),
    [location.pathname]
  );

  const contextValue = useMemo<AdminShellContextValue>(
    () => ({ inAdminShell: true, panelOpen, setPanelOpen }),
    [panelOpen]
  );

  const renderNav = (opts?: { compactLabels?: boolean; closeDrawerOnClick?: boolean }) => (
    <nav className="admin-side-panel-nav" aria-label="Quick Actions">
      {ADMIN_QUICK_ACTIONS.map((action) => {
        const isActive = activeKey === action.key;
        return (
          <button
            key={action.key}
            type="button"
            className={`admin-side-nav-item${isActive ? ' is-active' : ''}`}
            title={`${action.title} — ${action.description}`}
            onClick={() => {
              navigate(action.path);
              if (opts?.closeDrawerOnClick) setMobileDrawerOpen(false);
            }}
          >
            <span className="admin-side-nav-icon" style={{ background: action.color }}>
              {action.icon}
            </span>
            {!opts?.compactLabels && (
              <span className="admin-side-nav-copy">
                <span className="admin-side-nav-label">{action.title}</span>
                <span className="admin-side-nav-desc">{action.description}</span>
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <AdminShellContext.Provider value={contextValue}>
      <div className="admin-shell">
        <div className="admin-shell-chrome">
          <Header noSpacer />
          <div className="admin-shell-topbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {isMobile ? (
                <Button
                  type="text"
                  icon={<MenuOutlined />}
                  onClick={() => setMobileDrawerOpen(true)}
                  aria-label="Open quick actions"
                />
              ) : (
                <Button
                  type="text"
                  className="admin-side-panel-toggle"
                  icon={panelOpen ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
                  onClick={() => setPanelOpen((open) => !open)}
                  title={panelOpen ? 'Close quick actions panel' : 'Open quick actions panel'}
                  style={{ color: '#475569', background: '#eef2ff', border: '1px solid #e0e7ff' }}
                />
              )}
              <Text strong style={{ fontSize: isMobile ? 16 : 18, color: '#4f46e5' }}>
                Admin Dashboard
              </Text>
            </div>
            <Space size={isMobile ? 'small' : 'middle'} wrap>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                size={isMobile ? 'small' : 'middle'}
                onClick={() => {
                  localStorage.setItem('fromAdminDashboard', 'true');
                  navigate('/list-property');
                }}
                style={{
                  borderRadius: 8,
                  background: 'linear-gradient(135deg, #52c41a, #73d13d)',
                  border: 'none',
                  fontWeight: 600,
                }}
              >
                {isMobile ? 'List' : 'List New Apartment'}
              </Button>
              <Button
                type="text"
                icon={<MailOutlined />}
                onClick={() => navigate('/admin/seamail')}
                title="Seamail"
              />
              <Button
                type="text"
                icon={<SettingOutlined />}
                onClick={() => navigate('/admin/settings')}
                title="Settings"
              />
              {!isMobile && (
                <Avatar
                  size="large"
                  src={user?.avatar}
                  style={{ background: 'linear-gradient(135deg, #1890ff, #722ed1)' }}
                >
                  {user?.name?.charAt(0)?.toUpperCase() || 'A'}
                </Avatar>
              )}
            </Space>
          </div>
        </div>

        <div className="admin-shell-body">
          {!isMobile && (
            <aside className={`admin-side-panel${panelOpen ? '' : ' is-collapsed'}`}>
              <div className="admin-side-panel-header">
                {panelOpen && (
                  <div className="admin-side-panel-title-wrap">
                    <Title level={5} className="admin-side-panel-title">
                      Quick Actions
                    </Title>
                    <span className="admin-side-panel-subtitle">Admin tools & shortcuts</span>
                  </div>
                )}
                <Button
                  type="text"
                  className="admin-side-panel-toggle"
                  icon={panelOpen ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
                  onClick={() => setPanelOpen((open) => !open)}
                  aria-label={panelOpen ? 'Collapse panel' : 'Expand panel'}
                />
              </div>
              {renderNav({ compactLabels: !panelOpen })}
            </aside>
          )}

          {isMobile && (
            <Drawer
              title="Quick Actions"
              placement="left"
              open={mobileDrawerOpen}
              onClose={() => setMobileDrawerOpen(false)}
              width={300}
              styles={{
                body: {
                  padding: 0,
                  background: '#0f172a',
                  height: '100%',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                },
                header: {
                  background: '#0f172a',
                  color: '#f8fafc',
                  borderBottom: '1px solid rgba(148, 163, 184, 0.16)',
                },
              }}
            >
              {renderNav({ closeDrawerOnClick: true })}
            </Drawer>
          )}

          <main className="admin-shell-main">
            <Outlet />
          </main>
        </div>
      </div>
    </AdminShellContext.Provider>
  );
};

export default AdminShell;
