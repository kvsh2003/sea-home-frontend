import React, { useState, useEffect } from 'react';
import { Layout, Menu, Button, Drawer, Input, Select, Space, Modal, Tabs, Form, message, Divider, Dropdown, Avatar, Badge, Popover, List, Typography, Tag, AutoComplete } from 'antd';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MenuOutlined, SearchOutlined, HomeOutlined, UserOutlined, BookOutlined, GlobalOutlined, MailOutlined, LockOutlined, SettingOutlined, BarChartOutlined, FileTextOutlined, LogoutOutlined, MessageOutlined, BellOutlined, FacebookOutlined, TwitterOutlined, InstagramOutlined, LinkedinOutlined, ShareAltOutlined, TeamOutlined } from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import PasswordReset from './PasswordReset';
import notificationService from '../services/notificationService';
import apartmentService from '../services/apartmentService';

const { Header: AntHeader } = Layout;
const { Option } = Select;
const { Text } = Typography;

// Notification interface
interface Notification {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: 'email' | 'system' | 'property_request' | 'communication';
  category: string;
  priority: 'low' | 'medium' | 'high';
  status: 'unread' | 'read' | 'archived';
  relatedRequestId?: string;
  relatedCommunicationId?: string;
  metadata?: any;
  readAt?: string;
  createdAt: string;
  updatedAt: string;
}

// Property interface for search
interface Property {
  _id: string;
  title: string;
  location: string;
  rent: number;
  layout: string;
  images: string[];
}

const Header: React.FC = () => {
  const { user, isAuthenticated, login, logout, signup } = useAuth();
  const navigate = useNavigate();
  
  // Helper function to get first name only
  const getFirstName = (fullName: string) => {
    if (!fullName) return '';
    return fullName.split(' ')[0];
  };
  const [mobileMenuVisible, setMobileMenuVisible] = useState(false);

  const [language, setLanguage] = useState('EN');
  const [authModalVisible, setAuthModalVisible] = useState(false);
  const [passwordResetVisible, setPasswordResetVisible] = useState(false);
  const [activeTab, setActiveTab] = useState('signup');
  const [isMobile, setIsMobile] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [signupForm] = Form.useForm();
  const [loginForm] = Form.useForm();
  const location = useLocation();

  // Notification states
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  // Search states
  const [searchValue, setSearchValue] = useState('');
  const [searchOptions, setSearchOptions] = useState<Property[]>([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [searchVisible, setSearchVisible] = useState(false);

  // Improved mobile detection with better reliability
  useEffect(() => {
    const checkIsMobile = () => {
      const width = window.innerWidth;
      // More reliable mobile detection with better breakpoint
      const isMobileDevice = width <= 768;
      setIsMobile(isMobileDevice);
      setIsLoaded(true);
      console.log('Window width:', width, 'Is mobile:', isMobileDevice);
    };

    // Check immediately on mount
    checkIsMobile();

    // Add event listener for resize
    window.addEventListener('resize', checkIsMobile);

    // Fallback: Force navigation to be visible after a short delay
    const fallbackTimer = setTimeout(() => {
      if (!isLoaded) {
        setIsLoaded(true);
        console.log('Fallback: Forcing navigation to be visible');
      }
    }, 100);

    // Cleanup
    return () => {
      window.removeEventListener('resize', checkIsMobile);
      clearTimeout(fallbackTimer);
    };
  }, [isLoaded]);

  // Additional fallback to ensure navigation is always visible
  useEffect(() => {
    const ensureNavigationVisible = () => {
      // Force navigation to be visible on desktop after component mounts
      if (window.innerWidth > 768 && !isMobile) {
        const navMenu = document.querySelector('.desktop-navigation-menu');
        if (navMenu) {
          (navMenu as HTMLElement).style.display = 'flex';
          (navMenu as HTMLElement).style.visibility = 'visible';
          (navMenu as HTMLElement).style.opacity = '1';
        }
      }
    };

    // Run after a short delay to ensure DOM is ready
    const timer = setTimeout(ensureNavigationVisible, 200);
    
    return () => clearTimeout(timer);
  }, [isMobile, isLoaded]);

  // Load notifications when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      loadNotifications();
    }
  }, [isAuthenticated, user]);

  // Load notifications function
  const loadNotifications = async () => {
    if (!isAuthenticated) return;
    
    try {
      setLoadingNotifications(true);
      console.log('🔍 Loading all notifications for user...');
      // Load all notifications without pagination limits
      const response = await notificationService.getNotifications(undefined, undefined, 1, 1000);
      console.log('✅ Notifications response:', response);
      
      if (response.success && response.data) {
        // Sort notifications by creation date (newest first)
        const sortedNotifications = response.data.sort((a: Notification, b: Notification) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setNotifications(sortedNotifications);
        console.log(`📋 Loaded ${sortedNotifications.length} notifications`);
      } else {
        setNotifications([]);
      }
    } catch (error) {
      console.error('❌ Error loading notifications:', error);
      setNotifications([]);
    } finally {
      setLoadingNotifications(false);
    }
  };

  // Handle notification click
  const handleNotificationClick = (notification: Notification) => {
    // Mark notification as read
    setNotifications(prev =>
      prev.map(n =>
        n._id === notification._id ? { ...n, status: 'read' } : n
      )
    );

    // Mark as read in backend
    notificationService.markAsRead(notification._id).catch(console.error);

    // Handle notification based on type
    if (notification.type === 'communication') {
      // Navigate to ChatSpot
      window.location.href = '/ChatSpot';
    } else if (notification.type === 'property_request') {
      // Navigate to user dashboard
      window.location.href = '/user-dashboard';
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev =>
        prev.map(n => ({ ...n, status: 'read' }))
      );
      message.success('All notifications marked as read');
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      message.error('Failed to mark all notifications as read');
    }
  };

  // Search properties function
  const handleSearch = async (value: string) => {
    setSearchValue(value);
    
    if (!value.trim()) {
      setSearchOptions([]);
      setSearchVisible(false);
      return;
    }

    try {
      setLoadingSearch(true);
      setSearchVisible(true);
      
      const response = await apartmentService.searchApartments({
        search: value,
        limit: 10
      });
      
      if (response.success && response.data) {
        setSearchOptions(response.data);
      } else {
        setSearchOptions([]);
      }
    } catch (error) {
      console.error('Error searching properties:', error);
      setSearchOptions([]);
    } finally {
      setLoadingSearch(false);
    }
  };

  // Handle property selection
  const handlePropertySelect = (propertyId: string) => {
    navigate(`/properties/${propertyId}`);
    setSearchValue('');
    setSearchOptions([]);
    setSearchVisible(false);
  };

  // Handle search blur
  const handleSearchBlur = () => {
    setTimeout(() => {
      setSearchVisible(false);
    }, 200);
  };

  const menuItems = [
    {
      key: '/properties',
      icon: <HomeOutlined />,
      label: <Link to="/properties">Properties</Link>,
    },
    {
      key: '/furniture',
      icon: <HomeOutlined />,
      label: <Link to="/furniture">Furnitures</Link>,
    },
    {
      key: '/find-agent',
      icon: <UserOutlined />,
      label: <Link to="/find-agent">Find Agents</Link>,
    },
    {
      key: '/blog',
      icon: <BookOutlined />,
      label: <Link to="/blog">Blog</Link>,
    },
  ];

  const showMobileMenu = () => {
    setMobileMenuVisible(true);
  };

  const closeMobileMenu = () => {
    setMobileMenuVisible(false);
  };



  const showAuthModal = () => {
    setAuthModalVisible(true);
  };

  const closeAuthModal = () => {
    setAuthModalVisible(false);
    setActiveTab('signup');
    signupForm.resetFields();
    loginForm.resetFields();
  };

  const showPasswordReset = () => {
    setAuthModalVisible(false);
    setPasswordResetVisible(true);
  };

  const closePasswordReset = () => {
    setPasswordResetVisible(false);
  };

  const handleSignup = async (values: any) => {
    // Create a new user object with password
    const newUser = {
      id: Date.now().toString(),
      name: values.fullName,
      email: values.email,
      password: values.password,
      role: 'user' as const,
      avatar: values.fullName.charAt(0).toUpperCase()
    };
    
    const result = await signup(newUser);
    if (result.success) {
      message.success('Account created successfully! Welcome to SeaHome Net!');
      closeAuthModal();
    } else {
      message.error(result.message || 'User with this email already exists. Please try logging in instead.');
    }
  };

  const handleLogin = async (values: any) => {
    const result = await login(values.email, values.password);
    if (result.success) {
      message.success('Logged in successfully! Welcome back!');
      closeAuthModal();
    } else {
      message.error(result.message || 'Invalid email or password. Please check your credentials or sign up first.');
    }
  };

  const handleLogout = () => {
    logout();
    message.success('Logged out successfully!');
  };

  const handleGoogleSignup = () => {
    message.info('Google signup functionality will be implemented here');
    // Add Google OAuth integration here
  };

  const handleLinkedInSignup = () => {
    message.info('LinkedIn signup functionality will be implemented here');
    // Add LinkedIn OAuth integration here
  };

  return (
    <>
      {/* Unified Navigation Bar */}
      <div style={{
        background: '#fff',
        borderBottom: '1px solid #e8e8e8',
        padding: isMobile ? '8px 16px' : '12px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        boxSizing: 'border-box',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000
      }}>
        {/* Left - Logo and Text */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
            <img 
              src="/logo-image.png" 
              alt="SeaHome Net Logo" 
              style={{ 
                height: isMobile ? '32px' : '40px', 
                marginRight: isMobile ? '8px' : '12px' 
              }}
            />
            <span style={{ 
              color: '#1890ff', 
              fontSize: isMobile ? '1.2rem' : '1.4rem', 
              fontWeight: 'bold' 
            }}>
              SeaHome Net
            </span>
          </Link>
        </div>

        {/* Center - Search Bar */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: isMobile ? '8px' : '16px',
          flex: 1,
          justifyContent: 'center',
          maxWidth: '600px'
        }}>
          <div style={{ 
            position: 'relative', 
            width: isMobile ? '200px' : '300px'
          }}>
            <Input
              prefix={<SearchOutlined style={{ color: '#999' }} />}
              placeholder="Search properties..."
              value={searchValue}
              onChange={(e) => handleSearch(e.target.value)}
              onBlur={handleSearchBlur}
              size="small"
              allowClear
              style={{ borderRadius: 6, fontSize: '12px' }}
            />
            {searchVisible && (searchValue.trim() !== '' || loadingSearch) && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                backgroundColor: '#fff',
                border: '1px solid #d9d9d9',
                borderRadius: 6,
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                zIndex: 1000,
                maxHeight: 300,
                overflow: 'auto'
              }}>
                {loadingSearch ? (
                  <div style={{ padding: '12px', textAlign: 'center', color: '#999' }}>
                    Searching...
                  </div>
                ) : searchOptions.length > 0 ? (
                  searchOptions.map(property => property && (
                    <div
                      key={property._id}
                      style={{
                        padding: '12px',
                        cursor: 'pointer',
                        borderBottom: '1px solid #f0f0f0',
                        display: 'flex',
                        alignItems: 'center'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#f5f5f5';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                      onClick={() => handlePropertySelect(property._id)}
                    >
                      {property.images && property.images.length > 0 && (
                        <img 
                          src={property.images[0]} 
                          alt={property.title || 'Property'}
                          style={{ 
                            width: 40, 
                            height: 30, 
                            objectFit: 'cover', 
                            borderRadius: 4, 
                            marginRight: 12 
                          }}
                        />
                      )}
                      <div style={{ flex: 1 }}>
                        <div style={{ 
                          fontWeight: 500, 
                          fontSize: '14px', 
                          color: '#000',
                          marginBottom: 2
                        }}>
                          {property.title || 'Untitled Property'}
                        </div>
                        <div style={{ 
                          fontSize: '12px', 
                          color: '#666',
                          marginBottom: 2
                        }}>
                          {property.location || 'Location TBD'} • {property.layout || 'Layout TBD'}
                        </div>
                        <div style={{ 
                          fontSize: '12px', 
                          color: '#1890ff', 
                          fontWeight: 500
                        }}>
                          ¥{(property.rent || 0).toLocaleString()}/month
                        </div>
                      </div>
                    </div>
                  ))
                ) : searchValue.trim() ? (
                  <div style={{ padding: '12px', textAlign: 'center', color: '#999' }}>
                    No properties found
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>

        {/* Right - Navigation Elements */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center',
          gap: isMobile ? '8px' : '12px'
        }}>
          {/* Social Media Icons */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: isMobile ? '4px' : '8px'
          }}>
            <Button 
              type="text" 
              icon={<FacebookOutlined />} 
              size="small"
              style={{ color: '#1877f2' }}
              onClick={() => window.open('https://facebook.com', '_blank')}
            />
            <Button 
              type="text" 
              icon={<TwitterOutlined />} 
              size="small"
              style={{ color: '#1da1f2' }}
              onClick={() => window.open('https://twitter.com', '_blank')}
            />
            <Button 
              type="text" 
              icon={<InstagramOutlined />} 
              size="small"
              style={{ color: '#e4405f' }}
              onClick={() => window.open('https://instagram.com', '_blank')}
            />
            <Button 
              type="text" 
              icon={<LinkedinOutlined />} 
              size="small"
              style={{ color: '#0077b5' }}
              onClick={() => window.open('https://linkedin.com', '_blank')}
            />
            <Divider type="vertical" style={{ margin: '0 4px' }} />
            <Button 
              type="text" 
              icon={<ShareAltOutlined />} 
              size="small"
              style={{ color: '#52c41a' }}
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: 'SeaHome Net',
                    text: 'Find your perfect accommodation in Japan with SeaHome Net',
                    url: window.location.href
                  });
                } else {
                  navigator.clipboard.writeText(window.location.href);
                  message.success('Link copied to clipboard!');
                }
              }}
            />
          </div>

          {/* Navigation Menu */}
          <Menu
            mode="horizontal"
            selectedKeys={[location.pathname]}
            items={menuItems}
            style={{ 
              border: 'none', 
              background: 'transparent', 
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center'
            }}
            className="desktop-navigation-menu"
          />

          {/* Language Changer */}
          <Select
            value={language}
            onChange={setLanguage}
            style={{ 
              width: 60, 
              fontSize: '11px'
            }}
            size="small"
            suffixIcon={<GlobalOutlined />}
            className="desktop-language-select"
          >
            <Option value="EN">🇺🇸 EN</Option>
            <Option value="JP">🇯🇵 JP</Option>
            <Option value="CN">🇨🇳 CN</Option>
            <Option value="KR">🇰🇷 KR</Option>
          </Select>

                    {/* Notification Button - Only show for authenticated users */}
          {isAuthenticated && (
            <Badge 
              count={notifications.filter(n => n.status === 'unread').length}
              size="small"
              style={{ 
                fontSize: '12px',
                fontWeight: 'bold'
              }}
            >
              <Popover
                content={
                  <div style={{ width: 350, maxHeight: 400, overflow: 'auto' }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      marginBottom: 12,
                      paddingBottom: 8,
                      borderBottom: '1px solid #f0f0f0'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Text strong>All Notifications</Text>
                        <Badge count={notifications.length} size="small" style={{ backgroundColor: '#1890ff' }} />
                      </div>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <Button 
                          type="link" 
                          size="small" 
                          onClick={loadNotifications}
                          style={{ padding: 0, height: 'auto', fontSize: '11px' }}
                          loading={loadingNotifications}
                        >
                          Refresh
                        </Button>
                        {notifications.filter(n => n.status === 'unread').length > 0 && (
                          <Button 
                            type="link" 
                            size="small" 
                            onClick={markAllAsRead}
                            style={{ padding: 0, height: 'auto', fontSize: '11px' }}
                          >
                            Mark all as read
                          </Button>
                        )}
                      </div>
                    </div>
                    {loadingNotifications ? (
                      <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                        <div>Loading notifications...</div>
                      </div>
                    ) : notifications.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                        <BellOutlined style={{ fontSize: 24, marginBottom: 8 }} />
                        <div>No notifications</div>
                      </div>
                    ) : (
                      <div style={{ maxHeight: '400px', overflow: 'auto' }}>
                        <List
                          size="small"
                          dataSource={notifications}
                          renderItem={(notification) => (
                            <List.Item
                              style={{ 
                                padding: '12px 8px',
                                cursor: 'pointer',
                                backgroundColor: notification.status === 'read' ? 'transparent' : '#f6ffed',
                                borderRadius: 6,
                                marginBottom: 6,
                                border: notification.status === 'read' ? '1px solid #f0f0f0' : '1px solid #d9f7be',
                                transition: 'all 0.2s ease'
                              }}
                              onClick={() => handleNotificationClick(notification)}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = notification.status === 'read' ? '#fafafa' : '#f6ffed';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = notification.status === 'read' ? 'transparent' : '#f6ffed';
                              }}
                            >
                              <List.Item.Meta
                                avatar={
                                  <div style={{ 
                                    width: 10, 
                                    height: 10, 
                                    borderRadius: '50%', 
                                    backgroundColor: notification.status === 'read' ? 'transparent' : '#52c41a',
                                    marginTop: 8,
                                    border: notification.status === 'read' ? '1px solid #d9d9d9' : 'none'
                                  }} />
                                }
                                title={
                                  <div style={{ 
                                    display: 'flex', 
                                    justifyContent: 'space-between', 
                                    alignItems: 'flex-start',
                                    marginBottom: 4
                                  }}>
                                    <Text 
                                      strong={notification.status !== 'read'}
                                      style={{ 
                                        fontSize: '14px',
                                        color: notification.status === 'read' ? '#666' : '#000',
                                        lineHeight: '1.4'
                                      }}
                                    >
                                      {notification.title}
                                    </Text>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                      <Tag 
                                        color={
                                          notification.type === 'communication' ? 'blue' :
                                          notification.type === 'property_request' ? 'green' :
                                          notification.type === 'email' ? 'purple' : 'orange'
                                        }
                                        style={{ fontSize: '10px', margin: 0 }}
                                      >
                                        {notification.type}
                                      </Tag>
                                      {notification.priority === 'high' && (
                                        <Tag color="red" style={{ fontSize: '10px', margin: 0 }}>
                                          HIGH
                                        </Tag>
                                      )}
                                    </div>
                                  </div>
                                }
                                description={
                                  <div>
                                    <Text 
                                      type="secondary" 
                                      style={{ 
                                        fontSize: '13px',
                                        color: notification.status === 'read' ? '#999' : '#666',
                                        lineHeight: '1.4',
                                        display: 'block',
                                        marginBottom: 6
                                      }}
                                    >
                                      {notification.message}
                                    </Text>
                                    <div style={{ 
                                      display: 'flex', 
                                      justifyContent: 'space-between', 
                                      alignItems: 'center'
                                    }}>
                                      <Text 
                                        type="secondary" 
                                        style={{ fontSize: '11px' }}
                                      >
                                        {new Date(notification.createdAt).toLocaleDateString('en-US', {
                                          year: 'numeric',
                                          month: 'short',
                                          day: 'numeric',
                                          hour: '2-digit',
                                          minute: '2-digit'
                                        })}
                                      </Text>
                                      <div style={{ display: 'flex', gap: 4 }}>
                                        {notification.type === 'communication' && (
                                          <Button 
                                            type="link" 
                                            size="small" 
                                            style={{ 
                                              padding: 0, 
                                              height: 'auto', 
                                              fontSize: '11px',
                                              color: '#1890ff'
                                            }}
                                          >
                                            View Message
                                          </Button>
                                        )}
                                        {notification.type === 'property_request' && (
                                          <Button 
                                            type="link" 
                                            size="small" 
                                            style={{ 
                                              padding: 0, 
                                              height: 'auto', 
                                              fontSize: '11px',
                                              color: '#52c41a'
                                            }}
                                          >
                                            View Request
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                }
                              />
                            </List.Item>
                          )}
                        />
                        {notifications.length > 10 && (
                          <div style={{ 
                            textAlign: 'center', 
                            padding: '12px', 
                            borderTop: '1px solid #f0f0f0',
                            marginTop: '8px'
                          }}>
                            <Text type="secondary" style={{ fontSize: '12px' }}>
                              Showing all {notifications.length} notifications
                            </Text>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                }
                placement="bottomRight"
                trigger="click"
                open={notificationsVisible}
                onOpenChange={setNotificationsVisible}
              >
                <Button 
                  type="text" 
                  icon={<BellOutlined />} 
                  size="middle"
                  style={{ 
                    borderRadius: 6,
                    width: '40px',
                    height: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#666'
                  }}
                />
              </Popover>
            </Badge>
          )}

          {/* User Avatar and Menu */}
          {isAuthenticated ? (
            <Dropdown
              overlay={
                <Menu>
                  <Menu.Item key="profile" icon={<UserOutlined />}>
                    <Link to={
                      user?.role === 'admin' ? '/admin' : 
                      user?.role === 'company' ? '/company-dashboard' : 
                      '/user-dashboard'
                    }>Dashboard</Link>
                  </Menu.Item>
                  {user?.role === 'admin' && (
                    <Menu.Item key="agent-dashboard" icon={<TeamOutlined />}>
                      <Link to="/agent-dashboard">Agent Dashboard</Link>
                    </Menu.Item>
                  )}
                  <Menu.Item key="settings" icon={<SettingOutlined />}>
                    <Link to="/settings">Settings</Link>
                  </Menu.Item>
                  <Menu.Divider />
                  <Menu.Item key="logout" icon={<LogoutOutlined />} onClick={handleLogout}>
                    Logout
                  </Menu.Item>
                </Menu>
              }
              placement="bottomRight"
            >
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                cursor: 'pointer',
                padding: '4px 8px',
                borderRadius: 6,
                marginLeft: 8
              }}>
                <Avatar 
                  size="small"
                  style={{ backgroundColor: '#1890ff', marginRight: 8 }}
                >
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </Avatar>
                <Text style={{ fontSize: '12px', color: '#666' }}>
                  {getFirstName(user?.name || '')}
                </Text>
              </div>
            </Dropdown>
          ) : (
            <Button 
              type="primary" 
              size="small"
              onClick={showAuthModal}
              style={{ 
                borderRadius: 6,
                fontSize: '12px',
                height: '32px',
                padding: '0 16px'
              }}
            >
              Login
            </Button>
          )}
                </div>
      </div>

      {/* Mobile Menu Button - Only show on mobile */}
      <div style={{ 
        display: (isLoaded && isMobile) ? 'block' : 'none',
        visibility: isLoaded ? 'visible' : 'hidden',
        opacity: isLoaded ? 1 : 0,
        transition: 'opacity 0.3s ease-in-out'
      }}>
        <Button
          type="text"
          icon={<MenuOutlined />}
          onClick={showMobileMenu}
          style={{ fontSize: '16px' }}
          data-mobile-menu="true"
        />
      </div>

      {/* Mobile Drawer */}
      <Drawer
        title={
          <div style={{ display: 'flex', alignItems: 'center' }}>
          </div>
        }
        placement="right"
        onClose={closeMobileMenu}
        open={mobileMenuVisible}
        width={280}
        styles={{ body: { padding: '16px' } }}
      >
        <Menu
          mode="vertical"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={closeMobileMenu}
          style={{ border: 'none', marginBottom: '16px' }}
        />
        
        {/* Mobile Search Bar */}
        <div style={{ marginBottom: '16px', position: 'relative' }}>
          <Input
            prefix={<SearchOutlined style={{ color: '#999' }} />}
            placeholder="Search properties..."
            value={searchValue}
            onChange={(e) => handleSearch(e.target.value)}
            onBlur={handleSearchBlur}
            size="large"
            allowClear
            style={{ borderRadius: 6 }}
          />
          {searchVisible && (searchValue.trim() !== '' || loadingSearch) && (
            <div style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              backgroundColor: '#fff',
              border: '1px solid #d9d9d9',
              borderRadius: 6,
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
              zIndex: 1000,
              maxHeight: 200,
              overflow: 'auto'
            }}>
              {loadingSearch ? (
                <div style={{ padding: '12px', textAlign: 'center', color: '#999' }}>
                  Searching...
                </div>
              ) : searchOptions.length > 0 ? (
                searchOptions.map(property => property && (
                  <div
                    key={property._id}
                    style={{
                      padding: '12px',
                      cursor: 'pointer',
                      borderBottom: '1px solid #f0f0f0',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#f5f5f5';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                    onClick={() => {
                      handlePropertySelect(property._id);
                      closeMobileMenu();
                    }}
                  >
                    {property.images && property.images.length > 0 && (
                      <img 
                        src={property.images[0]} 
                        alt={property.title || 'Property'}
                        style={{ 
                          width: 40, 
                          height: 30, 
                          objectFit: 'cover', 
                          borderRadius: 4, 
                          marginRight: 12 
                        }}
                      />
                    )}
                    <div style={{ flex: 1 }}>
                      <div style={{ 
                        fontWeight: 500, 
                        fontSize: '14px', 
                        color: '#000',
                        marginBottom: 2
                      }}>
                        {property.title || 'Untitled Property'}
                      </div>
                      <div style={{ 
                        fontSize: '12px', 
                        color: '#666',
                        marginBottom: 2
                      }}>
                        {property.location || 'Location TBD'} • {property.layout || 'Layout TBD'}
                      </div>
                      <div style={{ 
                        fontSize: '12px', 
                        color: '#1890ff', 
                        fontWeight: 500
                      }}>
                        ¥{(property.rent || 0).toLocaleString()}/month
                      </div>
                    </div>
                  </div>
                ))
              ) : searchValue.trim() ? (
                <div style={{ padding: '12px', textAlign: 'center', color: '#999' }}>
                  No properties found
                </div>
              ) : null}
            </div>
          )}
        </div>
        
        {/* Mobile Language */}
        <div style={{ marginBottom: '16px' }}>
          <Select
            value={language}
            onChange={setLanguage}
            style={{ width: '100%' }}
            placeholder="Select Language"
            suffixIcon={<GlobalOutlined />}
            size="large"
          >
            <Option value="EN">🇺🇸 English</Option>
            <Option value="JP">🇯🇵 日本語</Option>
            <Option value="CN">🇨🇳 中文</Option>
            <Option value="KR">🇰🇷 한국어</Option>
          </Select>
        </div>
        
        {/* Mobile Notifications - Only show for authenticated users */}
        {isAuthenticated && (
          <div style={{ marginBottom: '16px' }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              marginBottom: '8px' 
            }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <BellOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
                <span style={{ fontWeight: 500 }}>Notifications</span>
              </div>
              <Badge count={notifications.filter(n => n.status === 'unread').length} size="small" />
            </div>
            
            {loadingNotifications ? (
              <div style={{ textAlign: 'center', padding: '12px', color: '#999', fontSize: '14px' }}>
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '12px', color: '#999', fontSize: '14px' }}>
                No notifications
              </div>
            ) : (
              <div style={{ maxHeight: '200px', overflow: 'auto' }}>
                {notifications.slice(0, 5).map((notification) => (
                  <div
                    key={notification._id}
                    style={{
                      padding: '8px 12px',
                      marginBottom: '4px',
                      backgroundColor: notification.status === 'read' ? 'transparent' : '#f6ffed',
                      borderRadius: '4px',
                      border: '1px solid #f0f0f0',
                      cursor: 'pointer'
                    }}
                    onClick={() => {
                      handleNotificationClick(notification);
                      closeMobileMenu();
                    }}
                  >
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'flex-start',
                      marginBottom: '4px'
                    }}>
                      <Text 
                        strong={notification.status !== 'read'}
                        style={{ 
                          fontSize: '13px',
                          color: notification.status === 'read' ? '#666' : '#000'
                        }}
                      >
                        {notification.title}
                      </Text>
                      <Tag 
                        color={
                          notification.type === 'communication' ? 'blue' :
                          notification.type === 'property_request' ? 'green' :
                          notification.type === 'email' ? 'purple' : 'orange'
                        }
                      >
                        {notification.type}
                      </Tag>
                    </div>
                    <Text 
                      type="secondary" 
                      style={{ 
                        fontSize: '12px',
                        color: notification.status === 'read' ? '#999' : '#666'
                      }}
                    >
                      {notification.message}
                    </Text>
                    <Text 
                      type="secondary" 
                      style={{ fontSize: '11px', display: 'block', marginTop: '4px' }}
                    >
                      {new Date(notification.createdAt).toLocaleDateString()}
                    </Text>
                  </div>
                ))}
                {notifications.length > 5 && (
                  <div style={{ textAlign: 'center', padding: '8px', color: '#1890ff', fontSize: '12px' }}>
                    +{notifications.length - 5} more notifications
                  </div>
                )}
              </div>
            )}
            
            {notifications.filter(n => n.status === 'unread').length > 0 && (
              <Button 
                type="link" 
                size="small" 
                onClick={markAllAsRead}
                style={{ padding: '4px 0', height: 'auto', fontSize: '12px' }}
              >
                Mark all as read
              </Button>
            )}
          </div>
        )}
        
        {/* Only show "List Your Property" for non-authenticated users or company/admin users */}
        {(!isAuthenticated || user?.role === 'company' || user?.role === 'admin') && (
          <Button type="primary" size="large" style={{ marginBottom: '12px', width: '100%' }}>
            <Link to="/list-property" style={{ color: 'inherit', textDecoration: 'none' }}>
              List Your Property
            </Link>
          </Button>
        )}

        {/* Admin Section for Mobile - Only show for admin users */}
        {isAuthenticated && user?.role === 'admin' && (
          <div style={{ marginBottom: '12px' }}>
            <div style={{ 
              padding: '12px', 
              backgroundColor: '#f5f5f5', 
              borderRadius: '8px', 
              marginBottom: '8px' 
            }}>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                marginBottom: '8px' 
              }}>
                <SettingOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
                <span style={{ fontWeight: 500, color: '#1890ff' }}>Admin Panel</span>
              </div>
              <div style={{ fontSize: '12px', color: '#666' }}>
                Access administrative functions
              </div>
            </div>
            <Button 
              type="default" 
              size="large" 
              style={{ width: '100%', marginBottom: '8px' }} 
              onClick={() => { closeMobileMenu(); window.location.href = '/admin/users'; }}
            >
              User Management
            </Button>
            <Button 
              type="default" 
              size="large" 
              style={{ width: '100%', marginBottom: '8px' }} 
              onClick={() => { closeMobileMenu(); window.location.href = '/admin/support-agent'; }}
            >
              Support Agent
            </Button>
            <Button 
              type="default" 
              size="large" 
              style={{ width: '100%', marginBottom: '8px' }} 
              onClick={() => { closeMobileMenu(); window.location.href = '/admin/analytics-financial'; }}
            >
              Analytics & Financial
            </Button>
            <Button 
              type="default" 
              size="large" 
              style={{ width: '100%', marginBottom: '8px' }} 
              onClick={() => { closeMobileMenu(); window.location.href = '/admin/apartments-inquiries'; }}
            >
              Apartment Inquiries
            </Button>
            <Button 
              type="default" 
              size="large" 
              style={{ width: '100%', marginBottom: '8px' }} 
              onClick={() => { closeMobileMenu(); window.location.href = '/admin/news-blog'; }}
            >
              News & Blog
            </Button>
            <Button 
              type="default" 
              size="large" 
              style={{ width: '100%', marginBottom: '12px' }} 
              onClick={() => { closeMobileMenu(); window.location.href = '/marketing'; }}
            >
              Marketing
            </Button>
          </div>
        )}
        
        {isAuthenticated ? (
          <div style={{ marginBottom: '8px' }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              marginBottom: '12px', 
              padding: '12px', 
              backgroundColor: '#f0f8ff', 
              borderRadius: '8px' 
            }}>
              <Avatar size="small" style={{ marginRight: '8px', backgroundColor: '#1890ff' }}>
                {user?.avatar}
              </Avatar>
              <div>
                <div style={{ fontWeight: 500, fontSize: '14px' }}>{getFirstName(user?.name || '')}</div>
                <div style={{ fontSize: '12px', color: '#666' }}>Logged in</div>
              </div>
            </div>
            <Button type="default" size="large" style={{ width: '100%', marginBottom: '8px' }} onClick={() => { 
              closeMobileMenu(); 
              window.location.href = user?.role === 'admin' ? '/admin' : 
                                   user?.role === 'company' ? '/company-dashboard' : 
                                   '/user-dashboard'; 
            }}>
              My Dashboard
            </Button>
            <Button type="default" size="large" style={{ width: '100%' }} onClick={() => { handleLogout(); closeMobileMenu(); }}>
              Logout
            </Button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Button type="default" size="large" style={{ width: '100%' }} onClick={showAuthModal}>
              Sign Up
            </Button>
            <Link to="/agent-login" style={{ width: '100%' }}>
              <Button type="text" size="large" style={{ width: '100%', color: '#1890ff' }}>
                Agent Login
              </Button>
            </Link>
          </div>
        )}
      </Drawer>

      {/* Auth Modal */}
      <Modal
        title={
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ margin: 0, color: '#1890ff', fontSize: isMobile ? '1.4rem' : '1.8rem' }}>Welcome to SeaHome Net</h2>
            <p style={{ margin: '8px 0 0 0', color: '#666', fontSize: isMobile ? '14px' : '16px' }}>Your journey to finding the perfect home in Japan starts here</p>
          </div>
        }
        open={authModalVisible}
        onCancel={closeAuthModal}
        footer={null}
        width={isMobile ? '90%' : 500}
        centered
        style={{ top: isMobile ? 20 : undefined }}
      >
        <Tabs 
          activeKey={activeTab} 
          onChange={setActiveTab}
          centered
          style={{ marginTop: 20 }}
          size={isMobile ? 'small' : 'middle'}
          items={[
            {
              key: 'signup',
              label: 'Sign Up',
              children: (
                <>
                  {/* Social Login Buttons */}
                  <div style={{ marginBottom: 24 }}>
                    <Button 
                      type="default" 
                      size="large" 
                      block 
                      style={{ 
                        marginBottom: 12,
                        height: isMobile ? 44 : 48,
                        borderColor: '#db4437',
                        color: '#db4437',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8
                      }}
                      onClick={handleGoogleSignup}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24">
                        <path fill="#db4437" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#4285F4" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      Continue with Google
                    </Button>
                    
                    <Button 
                      type="default" 
                      size="large" 
                      block 
                      style={{ 
                        height: isMobile ? 44 : 48,
                        borderColor: '#0077b5',
                        color: '#0077b5',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8
                      }}
                      onClick={handleLinkedInSignup}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24">
                        <path fill="#0077b5" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                      </svg>
                      Continue with LinkedIn
                    </Button>
                  </div>

                  <Divider style={{ margin: '24px 0' }}>
                    <span style={{ color: '#666', fontSize: isMobile ? '12px' : '14px' }}>or sign up with email</span>
                  </Divider>

                  <Form
                    form={signupForm}
                    layout="vertical"
                    onFinish={handleSignup}
                  >
                    <Form.Item
                      name="fullName"
                      label="Full Name"
                      rules={[{ required: true, message: 'Please enter your full name' }]}
                    >
                      <Input 
                        prefix={<UserOutlined />} 
                        placeholder="Enter your full name"
                        size={isMobile ? 'middle' : 'large'}
                      />
                    </Form.Item>

                    <Form.Item
                      name="email"
                      label="Email"
                      rules={[
                        { required: true, message: 'Please enter your email' },
                        { type: 'email', message: 'Please enter a valid email' }
                      ]}
                    >
                      <Input 
                        prefix={<MailOutlined />} 
                        placeholder="Enter your email"
                        size={isMobile ? 'middle' : 'large'}
                        id="signup-email"
                      />
                    </Form.Item>

                    <Form.Item
                      name="password"
                      label="Password"
                      rules={[
                        { required: true, message: 'Please enter your password' },
                        { min: 6, message: 'Password must be at least 6 characters' }
                      ]}
                    >
                      <Input.Password 
                        prefix={<LockOutlined />} 
                        placeholder="Create a password"
                        size={isMobile ? 'middle' : 'large'}
                        id="signup-password"
                      />
                    </Form.Item>

                    <Form.Item
                      name="confirmPassword"
                      label="Confirm Password"
                      rules={[
                        { required: true, message: 'Please confirm your password' },
                        ({ getFieldValue }) => ({
                          validator(_, value) {
                            if (!value || getFieldValue('password') === value) {
                              return Promise.resolve();
                            }
                            return Promise.reject(new Error('Passwords do not match'));
                          },
                        }),
                      ]}
                    >
                      <Input.Password 
                        prefix={<LockOutlined />} 
                        placeholder="Confirm your password"
                        size={isMobile ? 'middle' : 'large'}
                        id="signup-confirm-password"
                      />
                    </Form.Item>

                    <Form.Item>
                      <Button type="primary" htmlType="submit" size={isMobile ? 'middle' : 'large'} block>
                        Create Account
                      </Button>
                    </Form.Item>
                  </Form>
                </>
              )
            },
            {
              key: 'login',
              label: 'Login',
              children: (
                <>
                  {/* Social Login Buttons */}
                  <div style={{ marginBottom: 24 }}>
                    <Button 
                      type="default" 
                      size="large" 
                      block 
                      style={{ 
                        marginBottom: 12,
                        height: isMobile ? 44 : 48,
                        borderColor: '#db4437',
                        color: '#db4437',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8
                      }}
                      onClick={handleGoogleSignup}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24">
                        <path fill="#db4437" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#4285F4" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      Continue with Google
                    </Button>
                    
                    <Button 
                      type="default" 
                      size="large" 
                      block 
                      style={{ 
                        height: isMobile ? 44 : 48,
                        borderColor: '#0077b5',
                        color: '#0077b5',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8
                      }}
                      onClick={handleLinkedInSignup}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24">
                        <path fill="#0077b5" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                      </svg>
                      Continue with LinkedIn
                    </Button>
                  </div>

                  <Divider style={{ margin: '24px 0' }}>
                    <span style={{ color: '#666', fontSize: isMobile ? '12px' : '14px' }}>or login with email</span>
                  </Divider>

                  <Form
                    form={loginForm}
                    layout="vertical"
                    onFinish={handleLogin}
                  >
                    <Form.Item
                      name="email"
                      label="Email"
                      rules={[
                        { required: true, message: 'Please enter your email' },
                        { type: 'email', message: 'Please enter a valid email' }
                      ]}
                    >
                      <Input 
                        prefix={<MailOutlined />} 
                        placeholder="Enter your email"
                        size={isMobile ? 'middle' : 'large'}
                        id="login-email"
                      />
                    </Form.Item>

                    <Form.Item
                      name="password"
                      label="Password"
                      rules={[{ required: true, message: 'Please enter your password' }]}
                    >
                      <Input.Password 
                        prefix={<LockOutlined />} 
                        placeholder="Enter your password"
                        size={isMobile ? 'middle' : 'large'}
                        id="login-password"
                      />
                    </Form.Item>

                    <Form.Item>
                      <Button type="primary" htmlType="submit" size={isMobile ? 'middle' : 'large'} block>
                        Login
                      </Button>
                    </Form.Item>

                    <div style={{ textAlign: 'center', marginTop: 16 }}>
                      <a 
                        onClick={showPasswordReset}
                        style={{ color: '#1890ff', cursor: 'pointer' }}
                      >
                        Forgot your password?
                      </a>
                    </div>
                  </Form>
                </>
              )
            }
          ]}
        />

        <div style={{ textAlign: 'center', marginTop: 20, paddingTop: 20, borderTop: '1px solid #f0f0f0' }}>
          <p style={{ margin: 0, color: '#666', fontSize: isMobile ? '12px' : '14px' }}>
            By continuing, you agree to our{' '}
            <a href="#" style={{ color: '#1890ff' }}>Terms of Service</a> and{' '}
            <a href="#" style={{ color: '#1890ff' }}>Privacy Policy</a>
          </p>
        </div>
      </Modal>

      <PasswordReset 
        visible={passwordResetVisible}
        onClose={closePasswordReset}
      />
      
      {/* Spacer to push content below fixed header */}
      <div style={{ 
        height: isMobile ? '56px' : '64px', // Match the header height
        width: '100%'
      }} />
    </>
  );
};

export default Header; 