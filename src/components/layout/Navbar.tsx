import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button, Dropdown, Avatar, Badge, Popover, Menu } from 'antd';
import {
  MenuOutlined,
  BellOutlined,
  UserOutlined,
  GlobalOutlined,
  LoginOutlined,
} from '@ant-design/icons';

export interface NavbarProps {
  scrolled: boolean;
  isMobile: boolean;
  isTablet: boolean;
  menuItems: any[];
  isAuthenticated: boolean;
  user: any;
  unreadCount: number;
  notificationsVisible: boolean;
  setNotificationsVisible: (v: boolean) => void;
  notificationContent: React.ReactNode;
  userMenuItems: any[];
  onOpenAuthModal: () => void;
  onOpenMobileMenu: () => void;
  languageMenu?: any;
  currentLanguageLabel?: string;
  currencyComponent?: React.ReactNode;
  getRoleLabel?: (role: string) => string;
}

const Navbar: React.FC<NavbarProps> = ({
  scrolled,
  isMobile,
  isTablet,
  menuItems,
  isAuthenticated,
  user,
  unreadCount,
  notificationsVisible,
  setNotificationsVisible,
  notificationContent,
  userMenuItems,
  onOpenAuthModal,
  onOpenMobileMenu,
  languageMenu,
  currentLanguageLabel = 'EN',
  currencyComponent,
  getRoleLabel,
}) => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav
      className={`sol-navbar ${scrolled ? 'sol-navbar-scrolled' : 'sol-navbar-transparent'}`}
      style={{
        padding: isMobile ? '8px 14px' : isTablet ? '10px 22px' : '12px 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        boxSizing: 'border-box',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      {/* Left: SeaHomeNet Logo */}
      <Link
        to="/"
        style={{
          textDecoration: 'none',
          display: 'flex',
          alignItems: 'center',
          flexShrink: 0,
        }}
      >
        <img
          src="/sea-home/SeaHomeNet Detective Mascot Logo.png"
          alt="SeaHomeNet - We Connect the World of Real Estate"
          style={{
            height: isMobile ? 34 : 42,
            width: 'auto',
            objectFit: 'contain',
            display: 'block',
          }}
        />
      </Link>

      {/* Center: Borderless Desktop Navigation Links */}
      {!isMobile && !isTablet && (
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', minWidth: 0 }}>
          <Menu
            mode="horizontal"
            selectedKeys={[location.pathname]}
            items={menuItems}
            className="desktop-navigation-menu modern-nav-menu"
            style={{
              borderBottom: 'none',
              background: 'transparent',
              justifyContent: 'center',
              width: '100%',
              fontSize: 14,
              fontWeight: 500,
            }}
            onClick={(e) => {
              if (e.key.startsWith('/')) {
                navigate(e.key);
              }
            }}
          />
        </div>
      )}

      {/* Right: Language, Currency, Notifications, Auth / User Pill */}
      <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 8 : 12, flexShrink: 0 }}>
        {!isMobile && languageMenu && (
          <Dropdown menu={languageMenu} placement="bottomRight" trigger={['click']}>
            <Button
              type="text"
              icon={<GlobalOutlined />}
              style={{
                fontWeight: 500,
                fontSize: 13,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              {currentLanguageLabel}
            </Button>
          </Dropdown>
        )}

        {!isMobile && currencyComponent}

        {isAuthenticated ? (
          <>
            <Popover
              content={notificationContent}
              trigger="click"
              open={notificationsVisible}
              onOpenChange={setNotificationsVisible}
              placement="bottomRight"
            >
              <Badge count={unreadCount} size="small">
                <Button type="text" shape="circle" icon={<BellOutlined />} />
              </Badge>
            </Popover>

            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
              <Button
                type="text"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '4px 10px',
                  height: 38,
                }}
              >
                <Avatar
                  size={28}
                  src={user?.profileImage}
                  icon={<UserOutlined />}
                  style={{ background: '#0b0b0b', color: '#ffffff' }}
                />
                {!isMobile && (
                  <span style={{ fontSize: 13, fontWeight: 500 }}>
                    {user?.name?.split(' ')[0] || 'Account'}
                    {getRoleLabel && user?.role ? ` (${getRoleLabel(user.role)})` : ''}
                  </span>
                )}
              </Button>
            </Dropdown>
          </>
        ) : (
          <Button
            type="primary"
            icon={<LoginOutlined />}
            onClick={onOpenAuthModal}
            style={{
              background: '#0b0b0b',
              borderColor: '#0b0b0b',
              color: '#ffffff',
              borderRadius: 9999,
              height: 38,
              padding: '0 18px',
              fontWeight: 500,
              fontSize: 13,
              boxShadow: 'none',
            }}
          >
            Login
          </Button>
        )}

        {(isMobile || isTablet) && (
          <Button
            type="text"
            icon={<MenuOutlined />}
            onClick={onOpenMobileMenu}
            aria-label="Open menu"
          />
        )}
      </div>
    </nav>
  );
};

export default Navbar;
