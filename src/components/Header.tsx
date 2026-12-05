import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Layout, Menu, Button, Drawer, Input, Select, Space, Modal, Tabs, Form, message, Divider, Dropdown, Avatar, Badge, Popover, List, Typography, Tag, AutoComplete, Checkbox, Alert } from 'antd';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import { API_BASE_URL } from '../config/api';
import { 
  Menu as MenuIcon, 
  Home, 
  User as UserIcon, 
  BookOpen, 
  Globe, 
  Mail, 
  Lock, 
  Settings, 
  BarChart3, 
  FileText, 
  LogOut, 
  MessageSquare, 
  Bell, 
  Facebook, 
  Twitter, 
  Instagram, 
  Linkedin, 
  Users,
  Building2,
  Sofa,
  Briefcase,
  Newspaper,
  UserCircle,
  LayoutDashboard,
  HeadphonesIcon,
  TrendingUp,
  ClipboardList,
  UsersRound,
  Megaphone,
  PenTool,
  Share2,
  X
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getUserDashboardUrl } from '../utils/userUtils';
import { getAgentDashboardUrl } from '../utils/agentUtils';
import type { User } from '../types';
import PasswordReset from './PasswordReset';
import AgentOtpModal from './AgentOtpModal';
import OtpPanel from './OtpPanel';
import LanguageSwitcher from './LanguageSwitcher';
import CurrencyConverter from './CurrencyConverter';
import otpService from '../services/otpService';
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

type HeaderProps = {
  noSpacer?: boolean;
};

const Header: React.FC<HeaderProps> = ({ noSpacer = false }) => {
  const { t } = useTranslation();
  const { user, isAuthenticated, login, logout, signup, googleLogin } = useAuth();
  const navigate = useNavigate();
  const [companyDashboardUrl, setCompanyDashboardUrl] = useState<string>('/user-dashboard');
  
  // Helper function to get translation with fallback
  // Checks if translation result equals the key (meaning translation is missing)
  const translate = (key: string, fallback: string): string => {
    const result = t(key);
    // If result is null, undefined, empty, or equals the key itself, use fallback
    if (!result || result === key) return fallback;
    return result;
  };

  // Fetch company dashboard URL
  useEffect(() => {
    const fetchCompanyDashboardUrl = async () => {
      if (user?.role === 'company' && isAuthenticated) {
        try {
          const token = localStorage.getItem('seahome_token');
          if (!token) {
            // No token, use fallback
            if (user?.name) {
              const { getCompanyDashboardUrl } = await import('../utils/companyUtils');
              setCompanyDashboardUrl(getCompanyDashboardUrl(user.name, user.id || user._id));
            }
            return;
          }
          
          const response = await fetch(`${API_BASE_URL}/companies/my-company`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          
          if (response.ok) {
            const data = await response.json();
            if (data.success && data.data?.name) {
              const { getCompanyDashboardUrl } = await import('../utils/companyUtils');
              setCompanyDashboardUrl(getCompanyDashboardUrl(data.data.name, user?.id || user?._id));
              return;
            }
          } else if (response.status === 404) {
            // Company endpoint not found, use fallback silently
            if (user?.name) {
              const { getCompanyDashboardUrl } = await import('../utils/companyUtils');
              setCompanyDashboardUrl(getCompanyDashboardUrl(user.name, user.id || user._id));
            }
            return;
          }
        } catch (error) {
          // Silently handle error and use fallback
          if (user?.name) {
            const { getCompanyDashboardUrl } = await import('../utils/companyUtils');
            setCompanyDashboardUrl(getCompanyDashboardUrl(user.name, user.id || user._id));
          }
          return;
        }
        // Fallback to user name or default
        if (user?.name) {
          const { getCompanyDashboardUrl } = await import('../utils/companyUtils');
          setCompanyDashboardUrl(getCompanyDashboardUrl(user.name, user.id || user._id));
        }
      } else {
        // Reset to default if not a company user
        setCompanyDashboardUrl('/user-dashboard');
      }
    };
    fetchCompanyDashboardUrl();
  }, [user, isAuthenticated]);
  
  // Helper function to get first name only
  const getFirstName = (fullName: string) => {
    if (!fullName) return '';
    return fullName.split(' ')[0];
  };

  // Helper function to format user role for display
  const formatUserRole = (role: string | undefined) => {
    if (!role) return translate('user.role.user', 'User');
    const roleMap: Record<string, string> = {
      'admin': translate('user.role.admin', 'Admin'),
      'company': translate('user.role.company', 'Company'),
      'agent': translate('user.role.agent', 'Agent'),
      'marketing': translate('user.role.marketing', 'Marketing'),
      'furniture_vendor': translate('user.role.furnitureVendor', 'Furniture Vendor'),
      'user': translate('user.role.user', 'User')
    };
    return roleMap[role] || role.charAt(0).toUpperCase() + role.slice(1).replace(/_/g, ' ');
  };
  const [mobileMenuVisible, setMobileMenuVisible] = useState(false);
  const [authModalVisible, setAuthModalVisible] = useState(false);
  const [passwordResetVisible, setPasswordResetVisible] = useState(false);
  const [activeTab, setActiveTab] = useState('signup');
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [propertiesModalVisible, setPropertiesModalVisible] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [signupForm] = Form.useForm();
  const [loginForm] = Form.useForm();
  const location = useLocation();
  const [otpOpen, setOtpOpen] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string>('');

  // Notification states
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  // Search states
  const [searchValue, setSearchValue] = useState('');
  const [searchOptions, setSearchOptions] = useState<Property[]>([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [searchVisible, setSearchVisible] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  
    useEffect(() => {
    if (location.state?.openAuth) {
      setActiveTab(location.state.mode || 'login');
      setAuthModalVisible(true);

      // ✅ clear state so it won’t reopen on refresh/back
      navigate(location.pathname, { replace: true });
    }
  }, [location, navigate]);

  // Improved mobile detection with better reliability - includes tablet support
  useEffect(() => {
    const checkIsMobile = () => {
      const width = window.innerWidth;
      // Updated breakpoint: mobile <= 768px, tablet 769-1024px, desktop > 1024px
      // iPad Pro portrait is 1024px, so we treat tablets as mobile for responsive layout
      const isMobileDevice = width <= 768;
      const isTabletDevice = width > 768 && width <= 1024;
      setIsMobile(isMobileDevice);
      setIsTablet(isTabletDevice);
      setIsLoaded(true);
      console.log('Window width:', width, 'Is mobile:', isMobileDevice, 'Is tablet:', isTabletDevice);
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
      if (window.innerWidth > 1024 && !isMobile) {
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

  // Scroll effect for header
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
    } catch (error: any) {
      // Silently handle connection errors and 401 errors
      if (error?.message?.includes('401') || error?.response?.status === 401) {
        // User is not authenticated, which is fine for public pages
        setNotifications([]);
      } else if (error?.message && 
                 (error.message.includes('Failed to fetch') || 
                  error.message.includes('ERR_CONNECTION_REFUSED') ||
                  error.message.includes('NetworkError'))) {
        // Backend is not available, silently set empty notifications
        setNotifications([]);
      } else {
        console.error('❌ Error loading notifications:', error);
        setNotifications([]);
      }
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
      // Chat system removed — open communications/dashboard instead
      if (user?.name) {
        window.location.href = getUserDashboardUrl(user.name);
      } else {
        window.location.href = '/user-dashboard';
      }
    } else if (notification.type === 'property_request') {
      // Navigate to user dashboard
      if (user?.name) {
        window.location.href = getUserDashboardUrl(user.name);
      } else {
        window.location.href = '/user-dashboard';
      }
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev =>
        prev.map(n => ({ ...n, status: 'read' }))
      );
      message.success(t('header.notifications.allMarkedRead') || 'All notifications marked as read');
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      message.error(t('header.notifications.markError') || 'Error marking notifications as read');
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
    navigate(`/property/${propertyId}`);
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
      label: (
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Building2 size={16} strokeWidth={2.5} />
          <span>{translate('header.menu.properties', 'Properties')}</span>
        </span>
      ),
      children: [
        {
          key: '/properties/apartment-lending',
          label: <Link to="/properties">{translate('header.menu.apartmentLending', 'Apartment Lending')}</Link>,
        },
        {
          key: '/properties/apartments-houses-buying',
          label: <Link to="/buy-properties">{translate('header.menu.apartmentsHousesBuying', 'Apartments and Houses Buying')}</Link>,
        },
        {
          key: '/properties/share-apartments',
          label: <Link to="/share-apartments">{translate('header.menu.shareApartments', 'Share Apartments')}</Link>,
        },
        {
          key: '/properties/commercial-properties',
          label: <Link to="/commercial-properties">{translate('header.menu.commercialProperties', 'Commercial Properties')}</Link>,
        },
      ],
    },
    {
      key: '/furniture',
      label: <Link to="/furniture" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Sofa size={16} strokeWidth={2.5} />
        <span>{translate('header.menu.furniture', 'Furniture')}</span>
      </Link>,
    },
    {
      key: '/find-agent',
      label: <Link to="/find-agent" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Briefcase size={16} strokeWidth={2.5} />
        <span>{translate('header.menu.findAgents', 'Find Agents')}</span>
      </Link>,
    },
    {
      key: '/blog',
      label: <Link to="/blog" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Newspaper size={16} strokeWidth={2.5} />
        <span>{translate('header.menu.blog', 'Blog')}</span>
      </Link>,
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
    // Note: _id will be generated by backend, but we include required fields
    const newUser: User & { password: string } = {
      _id: '', // Will be set by backend
      name: values.fullName,
      email: values.email,
      password: values.password,
      role: 'user' as const,
      avatar: values.fullName.charAt(0).toUpperCase(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    const result: { success: boolean; message?: string; data?: any } = await signup(newUser);
    if (result.success || /verify|otp|code/i.test(result.message || '')) {
      // Show success message with MongoDB info if available (localhost mode)
      if (result.data?.mongoDbInfo) {
        message.success('Registration successful! User data saved to MongoDB. Check MongoDB Compass for verification code.');
        console.log('📍 MongoDB Location:', result.data.mongoDbInfo);
        if (result.data.otp) {
          console.log(`🔢 OTP Code: ${result.data.otp} (also visible in MongoDB Compass)`);
        }
      } else {
        message.success('Registration successful! Please check your email for verification code.');
      }
      
      // Small delay to ensure MongoDB save is complete before redirect
      setTimeout(() => {
        // Redirect to dedicated verification page per backend guidance
        window.location.href = `/verify-email?email=${encodeURIComponent(values.email)}`;
      }, 500);
    } else {
      // Avoid misleading fallback messages (e.g. during backend outages/validation errors)
      message.error(result.message || 'Sign up failed. Please try again.');
    }
  };

  const handleOtpVerified = async () => {
    setOtpOpen(false);
    message.success(t('header.messages.emailVerified') || 'Email verified successfully');
    setActiveTab('login');
  };

  const handleLogin = async (values: any) => {
    const result = await login(values.email, values.password);
    if (result.success) {
      message.success(t('header.messages.loginSuccess') || 'Login successful');
      closeAuthModal();
      
      // Use the user data from the login response
      const loggedInUser = result.user;
      
      // Redirect to appropriate dashboard based on user role
      setTimeout(() => {
        if (loggedInUser?.role === 'admin') {
          window.location.href = '/admin';
        } else if (loggedInUser?.role === 'marketing') {
          window.location.href = '/marketing';
        } else if (loggedInUser?.role === 'company') {
          // Get company name and redirect to company-specific URL
          const getCompanyDashboardUrl = async () => {
            try {
              const token = localStorage.getItem('seahome_token');
              if (!token) {
                // No token, redirect to user dashboard (will be handled by RoleBasedRedirect)
                if (loggedInUser?.name) {
                  window.location.href = getUserDashboardUrl(loggedInUser.name);
                } else {
                  window.location.href = '/user-dashboard';
                }
                return;
              }
              
              const response = await fetch(`${API_BASE_URL}/companies/my-company`, {
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json'
                }
              });
              
              if (response.ok) {
                const data = await response.json();
                if (data.success && data.data?.name) {
                  const { companyNameToSlug } = await import('../utils/companyUtils');
                  const slug = companyNameToSlug(data.data.name);
                  if (slug && slug !== 'company') {
                    const { getCompanyDashboardUrl: buildDashUrl } = await import('../utils/companyUtils');
                    window.location.href = buildDashUrl(data.data.name, loggedInUser?.id || loggedInUser?._id, 'overview');
                    return;
                  }
                }
              }
              
              // If company name not found, try using user name
              if (loggedInUser?.name && loggedInUser.name.trim() && loggedInUser.name !== 'company') {
                const { companyNameToSlug } = await import('../utils/companyUtils');
                const slug = companyNameToSlug(loggedInUser.name);
                if (slug && slug !== 'company') {
                  window.location.href = `/${slug}/${loggedInUser?.id || loggedInUser?._id}/company-dashboard/overview`;
                  return;
                }
              }
              
              // Ultimate fallback: redirect to user dashboard (RoleBasedRedirect will handle it)
              if (loggedInUser?.name) {
                window.location.href = getUserDashboardUrl(loggedInUser.name);
              } else {
                window.location.href = '/user-dashboard';
              }
            } catch (error) {
              // On error, redirect to user dashboard (RoleBasedRedirect will handle it)
              console.warn('Error fetching company data:', error);
              if (loggedInUser?.name) {
                window.location.href = getUserDashboardUrl(loggedInUser.name);
              } else {
                window.location.href = '/user-dashboard';
              }
            }
          };
          getCompanyDashboardUrl();
        } else if (loggedInUser?.role === 'agent') {
          window.location.href = '/agent-dashboard';
        } else if (loggedInUser?.role === 'furniture_vendor') {
          window.location.href = '/furniture-vendor/dashboard';
        } else {
          // Redirect regular users to their user-specific dashboard
          if (loggedInUser?.name) {
            window.location.href = getUserDashboardUrl(loggedInUser.name);
          } else {
            // Fallback: redirect to home and let RoleBasedRedirect handle it
            window.location.href = '/';
          }
        }
      }, 500);
    } else {
      // Check if it's an email verification error
      if ((result as any).code === 'EMAIL_NOT_VERIFIED' || /verify/i.test(result.message || '')) {
        // Show OTP panel directly in the modal
        setPendingEmail(values.email);
        setOtpOpen(true);
        message.info('Please verify your email to continue');
      } else {
        message.error(result.message || t('header.messages.loginError') || 'Login failed');
      }
    }
  };

  const handleLogout = () => {
    logout();
    message.success(t('header.messages.logoutSuccess') || 'Logged out successfully');
  };

  const googleOAuthLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        // Use AuthContext googleLogin method
        const result = await googleLogin(tokenResponse.access_token);
        
        if (result.success && result.user) {
          message.success(t('header.messages.loginSuccess') || 'Login successful');
          closeAuthModal();

          // Redirect based on user role using React Router
          setTimeout(() => {
            const userRole = result.user?.role;
            if (userRole === 'admin') {
              navigate('/admin');
            } else if (userRole === 'company') {
              // Get company name and navigate to company-specific URL
              const getCompanyDashboardUrl = async () => {
                try {
                  const token = localStorage.getItem('seahome_token');
                  if (!token) {
                    // No token, redirect to user dashboard (will be handled by RoleBasedRedirect)
                    if (result.user?.name) {
                      navigate(getUserDashboardUrl(result.user.name));
                    } else {
                      navigate('/user-dashboard');
                    }
                    return;
                  }
                  
                  const response = await fetch(`${API_BASE_URL}/companies/my-company`, {
                    headers: {
                      'Authorization': `Bearer ${token}`,
                      'Content-Type': 'application/json'
                    }
                  });
                  
                  if (response.ok) {
                    const data = await response.json();
                    if (data.success && data.data?.name) {
                      const { getCompanyDashboardUrl: getUrl } = await import('../utils/companyUtils');
                      const url = getUrl(data.data.name, result.user?.id || result.user?._id || user?.id || user?._id);
                      navigate(url);
                      return;
                    }
                  }
                  
                  // If company name not found, try using user name
                  if (result.user?.name) {
                    const { getCompanyDashboardUrl: getUrl } = await import('../utils/companyUtils');
                    const url = getUrl(result.user.name, result.user.id || result.user._id);
                    const slug = url.split('/')[1]; // Extract slug from URL
                    if (slug && slug !== 'company') {
                      navigate(url);
                      return;
                    }
                  }
                  
                  // Ultimate fallback: redirect to user dashboard (RoleBasedRedirect will handle it)
                  if (result.user?.name) {
                    navigate(getUserDashboardUrl(result.user.name));
                  } else {
                    navigate('/user-dashboard');
                  }
                } catch (error) {
                  // On error, redirect to user dashboard (RoleBasedRedirect will handle it)
                  console.warn('Error fetching company data:', error);
                  if (result.user?.name) {
                    navigate(getUserDashboardUrl(result.user.name));
                  } else {
                    navigate('/user-dashboard');
                  }
                }
              };
              getCompanyDashboardUrl();
            } else if (userRole === 'agent') {
              // Redirect agents to their agent-specific dashboard
              if (result.user?.name) {
                navigate(getAgentDashboardUrl(result.user.name));
              } else {
                navigate('/agent-dashboard');
              }
            } else if (userRole === 'furniture_vendor') {
              navigate('/furniture-vendor/dashboard');
            } else {
              // Redirect regular users to their user-specific dashboard
              if (result.user?.name) {
                navigate(getUserDashboardUrl(result.user.name));
              } else {
                // Fallback: redirect to home and let RoleBasedRedirect handle it
                navigate('/');
              }
            }
          }, 500);
        } else {
          message.error(result.message || t('header.messages.loginError') || 'Google sign-in failed');
        }
      } catch (error) {
        console.error('Google sign-in error:', error);
        message.error(t('header.messages.loginError') || 'Failed to sign in with Google');
      }
    },
    onError: () => {
      message.error(t('header.messages.googleSignupError') || 'Google sign-in was cancelled or failed');
    },
  });

  const handleGoogleSignup = () => {
    googleOAuthLogin();
  };

  const handleLinkedInSignup = () => {
    message.info(t('header.messages.linkedinSignup') || 'LinkedIn signup coming soon');
    // Add LinkedIn OAuth integration here
  };

  const handleShare = async () => {
    const url = window.location.origin;
    const title = translate('app.name', 'SeaHome Net');
    const text = translate('header.share.text', 'Check out SeaHome Net - Your Dream Home in Japan');

    try {
      // Check if Web Share API is available (mobile devices)
      if (navigator.share) {
        await navigator.share({
          title: title,
          text: text,
          url: url
        });
        message.success(translate('header.share.success', 'Website shared successfully!'));
      } else {
        // Fallback: Copy URL to clipboard
        await navigator.clipboard.writeText(url);
        message.success(translate('header.share.copied', 'Website URL copied to clipboard!'));
      }
    } catch (error: any) {
      // User cancelled the share or error occurred
      if (error.name !== 'AbortError') {
        // Fallback: Copy URL to clipboard if share fails
        try {
          await navigator.clipboard.writeText(url);
          message.success(translate('header.share.copied', 'Website URL copied to clipboard!'));
        } catch (clipboardError) {
          message.error(translate('header.share.error', 'Failed to share website'));
        }
      }
    }
  };


  return (
    <>
      {/* Unified Navigation Bar - Glass Morphism White */}
      <div style={{
        background: scrolled 
          ? 'rgba(255, 255, 255, 0.7)' 
          : 'rgba(255, 255, 255, 0.85)',
        backdropFilter: scrolled ? 'blur(20px) saturate(180%)' : 'blur(10px) saturate(150%)',
        WebkitBackdropFilter: scrolled ? 'blur(20px) saturate(180%)' : 'blur(10px) saturate(150%)',
        borderTop: 'none',
        borderBottom: scrolled 
          ? '1px solid rgba(0, 0, 0, 0.08)' 
          : '1px solid rgba(0, 0, 0, 0.05)',
        padding: isMobile ? '4px 12px' : isTablet ? '10px 20px' : '12px 28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        boxSizing: 'border-box',
        boxShadow: scrolled 
          ? '0 8px 32px rgba(0, 0, 0, 0.12)' 
          : '0 4px 20px rgba(0, 0, 0, 0.08)',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
      }}>
        {/* Left - Logo and Text with Unique Design */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: isMobile ? '6px' : '10px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: isMobile ? '1px' : '3px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '8px' : '10px' }}>
                <img 
                  src="/logo-image.png" 
                  alt={translate('app.logoAlt', 'SeaHome Net Logo')} 
                  style={{ 
                    height: isMobile ? '26px' : isTablet ? '32px' : '34px'
                  }}
                />
                <span 
                  style={{ 
                    fontSize: isMobile ? '1.1rem' : isTablet ? '1.3rem' : '1.4rem', 
                    fontWeight: '800',
                    letterSpacing: isMobile ? '0.5px' : '0.8px',
                    color: '#006994',
                    fontFamily: '"Poppins", "Montserrat", "Raleway", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
                    lineHeight: isMobile ? 1.1 : 1.2,
                    background: 'linear-gradient(135deg, #006994 0%, #00a8cc 50%, #006994 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    textTransform: 'uppercase'
                  }}
                >
                  {translate('app.name', 'SeaHome Net')}
                </span>
              </div>
              <div 
                style={{ 
                        color: '#dc2626',
                  fontSize: isMobile ? '0.6rem' : isTablet ? '0.7rem' : '0.75rem',
                  fontWeight: '600',
                  letterSpacing: isMobile ? '1.5px' : '3px',
                  textTransform: 'uppercase',
                  opacity: 0.85,
                  fontFamily: '"Roboto", sans-serif',
                  textShadow: '1px 1px 2px rgba(102, 126, 234, 0.2)',
                  marginLeft: isMobile ? '1px' : '2px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  lineHeight: isMobile ? 1.2 : 1.4
                }}
              >
                <span style={{ color: '#ff6b6b' }}>✦</span>
                <span>{translate('app.tagline', 'Your Dream Home in Japan')}</span>
                <span style={{ color: '#ff6b6b' }}>✦</span>
              </div>
            </div>
          </Link>
        </div>

        {/* Center - Removed desktop search bar */}

        {/* Right - Navigation Elements */}
        <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '8px' : isTablet ? '10px' : '12px' }}>
          {(isMobile || isTablet) ? (
            <>
              <Button
                type="text"
                icon={<MenuIcon size={isMobile ? 18 : 20} strokeWidth={2.5} color="#1a237e" />}
                onClick={showMobileMenu}
                style={{ 
                  fontSize: '18px',
                  color: '#1a237e',
                  background: 'rgba(102, 126, 234, 0.1)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: '10px',
                  padding: isMobile ? '4px 8px' : '6px 10px',
                  border: '1px solid rgba(102, 126, 234, 0.2)',
                  boxShadow: '0 4px 12px rgba(102, 126, 234, 0.15)',
                  transition: 'all 0.3s ease',
                  minHeight: 'auto',
                  height: 'auto'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(102, 126, 234, 0.2)';
                  e.currentTarget.style.transform = 'scale(1.05)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(102, 126, 234, 0.1)';
                  e.currentTarget.style.transform = 'scale(1)';
                }}
                aria-label={t('header.menu.openMenu') || 'Open menu'}
              />
            </>
          ) : (
            <>
              {/* Navigation Menu with Modern Glass Styling */}
              <style>
                {`
                  .modern-nav-menu .ant-menu-item {
                    color: #1a237e !important;
                    font-weight: 600;
                    font-size: 12px;
                    margin: 0 4px;
                    padding: 6px 12px;
                    border-radius: 10px !important;
                    background: rgba(102, 126, 234, 0.08) !important;
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(102, 126, 234, 0.15) !important;
                    box-shadow: 0 2px 8px rgba(102, 126, 234, 0.1);
                    transition: all 0.3s ease !important;
                    height: auto !important;
                  }
                  .modern-nav-menu .ant-menu-item:hover {
                    background: rgba(102, 126, 234, 0.15) !important;
                    transform: translateY(-2px);
                    box-shadow: 0 4px 15px rgba(102, 126, 234, 0.2);
                    border-color: rgba(102, 126, 234, 0.25) !important;
                  }
                  .modern-nav-menu .ant-menu-item-selected {
                    background: linear-gradient(135deg, rgba(102, 126, 234, 0.2), rgba(118, 75, 162, 0.2)) !important;
                    color: #dc2626 !important;
                    box-shadow: 0 4px 15px rgba(102, 126, 234, 0.25);
                    border-color: rgba(102, 126, 234, 0.3) !important;
                  }
                  .modern-nav-menu .ant-menu-item a {
                    color: #1a237e !important;
                    display: flex !important;
                    align-items: center !important;
                  }
                  .modern-nav-menu .ant-menu-item-selected a {
                    color: #dc2626 !important;
                  }
                  .modern-nav-menu .ant-menu-item svg {
                    color: #1a237e !important;
                    stroke: #1a237e !important;
                  }
                  .modern-nav-menu .ant-menu-item-selected svg {
                    color: #dc2626 !important;
                    stroke: #dc2626 !important;
                  }
                  .modern-nav-menu .ant-menu-submenu-title {
                    color: #1a237e !important;
                    font-weight: 600;
                    font-size: 12px;
                    margin: 0 4px;
                    padding: 6px 12px;
                    border-radius: 10px !important;
                    background: rgba(102, 126, 234, 0.08) !important;
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(102, 126, 234, 0.15) !important;
                    box-shadow: 0 2px 8px rgba(102, 126, 234, 0.1);
                    transition: all 0.3s ease !important;
                    height: auto !important;
                    display: flex !important;
                    align-items: center !important;
                  }
                  .modern-nav-menu .ant-menu-submenu-title:hover {
                    background: rgba(102, 126, 234, 0.15) !important;
                    transform: translateY(-2px);
                    box-shadow: 0 4px 15px rgba(102, 126, 234, 0.2);
                    border-color: rgba(102, 126, 234, 0.25) !important;
                  }
                  .modern-nav-menu .ant-menu-submenu-title svg {
                    color: #1a237e !important;
                    stroke: #1a237e !important;
                  }
                  .modern-nav-menu .ant-menu-submenu-open > .ant-menu-submenu-title {
                    background: linear-gradient(135deg, rgba(102, 126, 234, 0.2), rgba(118, 75, 162, 0.2)) !important;
                    color: #dc2626 !important;
                    box-shadow: 0 4px 15px rgba(102, 126, 234, 0.25);
                    border-color: rgba(102, 126, 234, 0.3) !important;
                  }
                  .modern-nav-menu .ant-menu-submenu-open > .ant-menu-submenu-title svg {
                    color: #dc2626 !important;
                    stroke: #dc2626 !important;
                  }
                  .modern-nav-menu .ant-menu-submenu .ant-menu-item {
                    padding: 8px 16px !important;
                    min-height: 36px !important;
                  }
                  .modern-nav-menu .ant-menu-submenu .ant-menu-item a {
                    color: #1a237e !important;
                    font-weight: 500;
                    display: flex !important;
                    align-items: center !important;
                    width: 100% !important;
                  }
                  .modern-nav-menu .ant-menu-submenu .ant-menu-item:hover {
                    background: rgba(102, 126, 234, 0.1) !important;
                  }
                  .modern-nav-menu .ant-menu-submenu .ant-menu-item-selected {
                    background: rgba(102, 126, 234, 0.15) !important;
                  }
                  .modern-nav-menu .ant-menu-submenu .ant-menu-item-selected a {
                    color: #dc2626 !important;
                    font-weight: 600;
                  }
                  
                  /* Responsive dropdown for tablets */
                  @media (max-width: 1024px) {
                    .modern-nav-menu .ant-menu-submenu .ant-menu {
                      min-width: 200px !important;
                    }
                    .modern-nav-menu .ant-menu-submenu .ant-menu-item {
                      padding: 10px 16px !important;
                      font-size: 12px !important;
                    }
                  }
                  
                  /* Responsive dropdown for mobile (if menu is visible) */
                  @media (max-width: 768px) {
                    .modern-nav-menu .ant-menu-submenu .ant-menu {
                      min-width: 180px !important;
                      max-width: 90vw !important;
                    }
                    .modern-nav-menu .ant-menu-submenu .ant-menu-item {
                      padding: 12px 16px !important;
                      font-size: 13px !important;
                      min-height: 44px !important;
                    }
                  }
                  
                  .modern-nav-menu::before,
                  .modern-nav-menu::after {
                    display: none !important;
                  }
                `}
              </style>
              <Menu
                mode="horizontal"
                selectedKeys={[location.pathname]}
                items={menuItems}
                style={{ 
                  border: 'none', 
                  background: 'transparent', 
                  fontSize: isTablet ? '11px' : '12px', 
                  display: 'flex', 
                  alignItems: 'center',
                  lineHeight: 'normal'
                }}
                className="desktop-navigation-menu modern-nav-menu"
              />

              {/* Language Switcher */}
              <LanguageSwitcher style={{ marginLeft: 8 }} />

              {/* Currency Converter */}
              <CurrencyConverter style={{ marginLeft: 8 }} />

              {/* Notification Button - Only show for authenticated users */}
              {isAuthenticated && (
                <Badge 
                  count={notifications.filter(n => n.status === 'unread').length}
                  size={isMobile ? "small" : "small"}
                  style={{ 
                    fontSize: isMobile ? '10px' : '11px', 
                    fontWeight: 'bold',
                    background: 'linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%)',
                    boxShadow: '0 2px 8px rgba(255, 107, 107, 0.4)'
                  }}
                >
                  <Popover
                    content={
                      <div style={{ 
                        width: isMobile ? '90vw' : 350, 
                        maxWidth: isMobile ? '90vw' : 350,
                        maxHeight: isMobile ? '70vh' : 400, 
                        overflow: 'auto' 
                      }}>
                        <div style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: isMobile ? 'flex-start' : 'center', 
                          marginBottom: isMobile ? 8 : 12, 
                          paddingBottom: isMobile ? 6 : 8, 
                          borderBottom: '1px solid #f0f0f0',
                          flexDirection: isMobile ? 'column' : 'row',
                          gap: isMobile ? 8 : 0
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 6 : 8 }}>
                            <Text strong style={{ fontSize: isMobile ? '14px' : '16px' }}>
                              {t('header.notifications.title') || 'Notifications'}
                            </Text>
                            <Badge count={notifications.length} size="small" style={{ backgroundColor: '#dc2626', fontSize: isMobile ? '10px' : '11px' }} />
                          </div>
                          <div style={{ display: 'flex', gap: isMobile ? 8 : 4, flexWrap: 'wrap' }}>
                            <Button 
                              type="link" 
                              size={isMobile ? "middle" : "small"} 
                              onClick={loadNotifications} 
                              style={{ 
                                padding: isMobile ? '4px 8px' : 0, 
                                height: isMobile ? 'auto' : 'auto', 
                                fontSize: isMobile ? '12px' : '11px',
                                minHeight: isMobile ? '32px' : 'auto'
                              }} 
                              loading={loadingNotifications}
                            >
                              {t('header.notifications.refresh') || 'Refresh'}
                            </Button>
                            {notifications.filter(n => n.status === 'unread').length > 0 && (
                              <Button 
                                type="link" 
                                size={isMobile ? "middle" : "small"} 
                                onClick={markAllAsRead} 
                                style={{ 
                                  padding: isMobile ? '4px 8px' : 0, 
                                  height: isMobile ? 'auto' : 'auto', 
                                  fontSize: isMobile ? '12px' : '11px',
                                  minHeight: isMobile ? '32px' : 'auto'
                                }}
                              >
                                {t('header.notifications.markAllRead') || 'Mark all as read'}
                              </Button>
                            )}
                          </div>
                        </div>
                        {loadingNotifications ? (
                          <div style={{ textAlign: 'center', padding: isMobile ? '16px' : '20px', color: '#999' }}>
                            <div style={{ fontSize: isMobile ? '13px' : '14px' }}>
                              {t('header.notifications.loading') || 'Loading...'}
                            </div>
                          </div>
                        ) : notifications.length === 0 ? (
                          <div style={{ textAlign: 'center', padding: isMobile ? '16px' : '20px', color: '#999' }}>
                            <Bell size={isMobile ? 20 : 24} strokeWidth={2} style={{ marginBottom: 8 }} />
                            <div style={{ fontSize: isMobile ? '13px' : '14px' }}>
                              {t('header.notifications.noNotifications') || 'No notifications'}
                            </div>
                          </div>
                        ) : (
                          <div style={{ maxHeight: isMobile ? '60vh' : '400px', overflow: 'auto' }}>
                            <List
                              size={isMobile ? "small" : "small"}
                              dataSource={notifications}
                              renderItem={(notification) => (
                                <List.Item
                                  style={{ 
                                    padding: isMobile ? '10px 6px' : '12px 8px', 
                                    cursor: 'pointer', 
                                    backgroundColor: notification.status === 'read' ? 'transparent' : '#f6ffed', 
                                    borderRadius: 6, 
                                    marginBottom: isMobile ? 4 : 6, 
                                    border: notification.status === 'read' ? '1px solid #f0f0f0' : '1px solid #d9f7be', 
                                    transition: 'all 0.2s ease',
                                    minHeight: isMobile ? '60px' : 'auto'
                                  }}
                                  onClick={() => handleNotificationClick(notification)}
                                  onMouseEnter={(e) => { if (!isMobile) e.currentTarget.style.backgroundColor = notification.status === 'read' ? '#fafafa' : '#f6ffed'; }}
                                  onMouseLeave={(e) => { if (!isMobile) e.currentTarget.style.backgroundColor = notification.status === 'read' ? 'transparent' : '#f6ffed'; }}
                                >
                                  <List.Item.Meta
                                    avatar={<div style={{ 
                                      width: isMobile ? 8 : 10, 
                                      height: isMobile ? 8 : 10, 
                                      borderRadius: '50%', 
                                      backgroundColor: notification.status === 'read' ? 'transparent' : '#52c41a', 
                                      marginTop: isMobile ? 6 : 8, 
                                      border: notification.status === 'read' ? '1px solid #d9d9d9' : 'none' 
                                    }} />}
                                    title={
                                      <div style={{ 
                                        display: 'flex', 
                                        justifyContent: 'space-between', 
                                        alignItems: 'flex-start', 
                                        marginBottom: isMobile ? 2 : 4,
                                        flexWrap: 'wrap',
                                        gap: isMobile ? 4 : 0
                                      }}>
                                        <Text 
                                          strong={notification.status !== 'read'} 
                                          style={{ 
                                            fontSize: isMobile ? '13px' : '14px', 
                                            color: notification.status === 'read' ? '#666' : '#000', 
                                            lineHeight: '1.4',
                                            flex: isMobile ? '1 1 100%' : 'none'
                                          }}
                                        >
                                          {notification.title}
                                        </Text>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 2 : 4, flexWrap: 'wrap' }}>
                                          <Tag 
                                            color={notification.type === 'communication' ? 'blue' : notification.type === 'property_request' ? 'green' : notification.type === 'email' ? 'purple' : 'orange'}
                                            style={{ fontSize: isMobile ? '9px' : '10px', margin: 0, padding: isMobile ? '0 4px' : undefined }}
                                          >
                                            {notification.type}
                                          </Tag>
                                          {notification.priority === 'high' && (
                                            <Tag color="red" style={{ fontSize: isMobile ? '9px' : '10px', margin: 0, padding: isMobile ? '0 4px' : undefined }}>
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
                                            fontSize: isMobile ? '12px' : '13px', 
                                            color: notification.status === 'read' ? '#999' : '#666', 
                                            lineHeight: '1.4', 
                                            display: 'block', 
                                            marginBottom: isMobile ? 4 : 6 
                                          }}
                                        >
                                          {notification.message}
                                        </Text>
                                        <div style={{ 
                                          display: 'flex', 
                                          justifyContent: 'space-between', 
                                          alignItems: 'center',
                                          flexWrap: 'wrap',
                                          gap: isMobile ? 4 : 0
                                        }}>
                                          <Text type="secondary" style={{ fontSize: isMobile ? '10px' : '11px' }}>
                                            {new Date(notification.createdAt).toLocaleDateString('en-US', { 
                                              year: 'numeric', 
                                              month: isMobile ? 'short' : 'short', 
                                              day: 'numeric', 
                                              hour: isMobile ? undefined : '2-digit', 
                                              minute: isMobile ? undefined : '2-digit' 
                                            })}
                                          </Text>
                                          <div style={{ display: 'flex', gap: isMobile ? 8 : 4 }}>
                                            {notification.type === 'communication' && (
                                              <Button 
                                                type="link" 
                                                size={isMobile ? "middle" : "small"} 
                                                style={{ 
                                                  padding: isMobile ? '4px 8px' : 0, 
                                                  height: isMobile ? 'auto' : 'auto', 
                                                  fontSize: isMobile ? '12px' : '11px', 
                                                  color: '#dc2626',
                                                  minHeight: isMobile ? '32px' : 'auto'
                                                }}
                                              >
                                                {t('header.notifications.viewMessage') || 'View Message'}
                                              </Button>
                                            )}
                                            {notification.type === 'property_request' && (
                                              <Button 
                                                type="link" 
                                                size={isMobile ? "middle" : "small"} 
                                                style={{ 
                                                  padding: isMobile ? '4px 8px' : 0, 
                                                  height: isMobile ? 'auto' : 'auto', 
                                                  fontSize: isMobile ? '12px' : '11px', 
                                                  color: '#52c41a',
                                                  minHeight: isMobile ? '32px' : 'auto'
                                                }}
                                              >
                                                {t('header.notifications.viewRequest') || 'View Request'}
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
                              <div style={{ textAlign: 'center', padding: isMobile ? '10px' : '12px', borderTop: '1px solid #f0f0f0', marginTop: '8px' }}>
                                <Text type="secondary" style={{ fontSize: isMobile ? '11px' : '12px' }}>
                                  {t('header.notifications.showing', { count: notifications.length }) || `Showing ${notifications.length} notifications`}
                                </Text>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    }
                    placement={isMobile ? "bottom" : "bottomRight"}
                    trigger="click"
                    open={notificationsVisible}
                    onOpenChange={setNotificationsVisible}
                    overlayStyle={{
                      width: isMobile ? '90vw' : undefined,
                      maxWidth: isMobile ? '90vw' : undefined
                    }}
                  >
                    <Button 
                      type="text" 
                      icon={<Bell size={isMobile ? 16 : 18} strokeWidth={2.5} color="#dc2626" />} 
                      size={isMobile ? "small" : "small"}
                      style={{ 
                        borderRadius: '10px', 
                        width: isMobile ? '32px' : '36px', 
                        height: isMobile ? '32px' : '36px', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        background: 'rgba(102, 126, 234, 0.1)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(102, 126, 234, 0.2)',
                        boxShadow: '0 4px 12px rgba(102, 126, 234, 0.15)',
                        transition: 'all 0.3s ease'
                      }}
                      onMouseEnter={(e) => {
                        if (!isMobile) {
                          e.currentTarget.style.background = 'rgba(102, 126, 234, 0.2)';
                          e.currentTarget.style.transform = 'translateY(-2px) scale(1.05) rotate(-10deg)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isMobile) {
                          e.currentTarget.style.background = 'rgba(102, 126, 234, 0.1)';
                          e.currentTarget.style.transform = 'translateY(0) scale(1) rotate(0deg)';
                        }
                      }}
                    />
                  </Popover>
                </Badge>
              )}



              {/* User Avatar and Menu */}
              {isAuthenticated ? (
                  <Dropdown
                  menu={{
                    items: [
                      {
                        key: 'profile',
                        icon: <LayoutDashboard size={16} strokeWidth={2} />,
                        label: <Link to={
                          user?.role === 'admin' ? '/admin' : 
                          user?.role === 'marketing' ? '/marketing' :
                          user?.role === 'company' ? companyDashboardUrl : 
                          user?.role === 'agent' ? '/agent-dashboard' :
                          user?.role === 'furniture_vendor' ? '/furniture-vendor/dashboard' :
                          '/user-dashboard'
                        }>{translate('header.userMenu.dashboard', 'Dashboard')}</Link>
                      },
                      {
                        key: 'settings',
                        icon: <Settings size={16} strokeWidth={2} />,
                        label: <Link to="/settings">{translate('header.userMenu.settings', 'Settings')}</Link>
                      },
                      {
                        key: 'share',
                        icon: <Share2 size={16} strokeWidth={2} />,
                        label: translate('header.userMenu.share', 'Share Website'),
                        onClick: handleShare
                      },
                      {
                        type: 'divider'
                      },
                      {
                        key: 'logout',
                        icon: <LogOut size={16} strokeWidth={2} />,
                        label: translate('header.userMenu.logout', 'Logout'),
                        onClick: handleLogout
                      }
                    ]
                  }}
                  placement="bottomRight"
                >
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    cursor: 'pointer', 
                    padding: '5px 10px', 
                    borderRadius: '10px',
                    marginLeft: 8,
                    background: 'rgba(102, 126, 234, 0.1)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(102, 126, 234, 0.2)',
                    boxShadow: '0 4px 12px rgba(102, 126, 234, 0.15)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(102, 126, 234, 0.2)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(102, 126, 234, 0.1)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                  >
                    <Avatar 
                      size={28}
                      style={{ 
                        backgroundColor: user?.role === 'admin' ? '#ff6b6b' : 
                                       user?.role === 'company' ? '#51cf66' : '#dc2626', 
                        marginRight: 8,
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                        border: '2px solid rgba(255, 255, 255, 0.8)',
                        fontWeight: '700',
                        color: '#ffffff'
                      }}
                    >
                      {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </Avatar>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                      <Text style={{ fontSize: '12px', color: '#1a237e', lineHeight: '1.2', fontWeight: '700' }}>
                        {getFirstName(user?.name || '')}
                      </Text>
                      <Text style={{ 
                        fontSize: '9px', 
                        color: '#dc2626',
                        fontWeight: 'bold',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}>
                        {formatUserRole(user?.role)}
                      </Text>
                    </div>
                  </div>
                </Dropdown>
              ) : (
                <Button 
                  type="primary" 
                  size="small"
                  onClick={() => {
                    setActiveTab('login');
                    setAuthModalVisible(true);
                  }}
                  style={{ 
                    borderRadius: '10px', 
                    fontSize: '12px', 
                    height: '32px', 
                    padding: '0 16px',
                    background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
                    border: 'none',
                    color: '#ffffff',
                    fontWeight: '700',
                    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.3)';
                  }}
                >
                  {t('header.auth.login') || 'Login'}
                </Button>
              )}
            </>
          )}
        </div>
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
        width={isMobile ? '85%' : isTablet ? 320 : 280}
        styles={{ 
          body: { 
            padding: '0',
            overflow: 'hidden',
            height: '100%',
            display: 'flex',
            flexDirection: 'column'
          },
          wrapper: {
            height: '100vh'
          }
        }}
      >
        <style dangerouslySetInnerHTML={{__html: `
          /* Mobile Menu Styles */
          .mobile-menu-drawer .ant-menu {
            border: none !important;
            background: transparent !important;
          }
          
          .mobile-menu-drawer .ant-menu-item {
            height: auto !important;
            min-height: 44px !important;
            line-height: 1.5 !important;
            padding: 12px 16px !important;
            margin: 4px 0 !important;
            border-radius: 8px !important;
            font-size: 14px !important;
            font-weight: 500 !important;
            color: #1a237e !important;
            background: rgba(102, 126, 234, 0.08) !important;
            border: 1px solid rgba(102, 126, 234, 0.15) !important;
            transition: all 0.3s ease !important;
          }
          
          .mobile-menu-drawer .ant-menu-item:hover {
            background: rgba(102, 126, 234, 0.15) !important;
            transform: translateX(4px) !important;
          }
          
          .mobile-menu-drawer .ant-menu-item-selected {
            background: linear-gradient(135deg, rgba(102, 126, 234, 0.2), rgba(118, 75, 162, 0.2)) !important;
            color: #dc2626 !important;
            border-color: rgba(102, 126, 234, 0.3) !important;
          }
          
          .mobile-menu-drawer .ant-menu-item a {
            color: inherit !important;
            display: flex !important;
            align-items: center !important;
            gap: 8px !important;
            width: 100% !important;
          }
          
          /* Submenu Styles for Mobile */
          .mobile-menu-drawer .ant-menu-submenu {
            margin: 4px 0 !important;
          }
          
          .mobile-menu-drawer .ant-menu-submenu-title {
            height: auto !important;
            min-height: 44px !important;
            line-height: 1.5 !important;
            padding: 12px 16px !important;
            margin: 0 !important;
            border-radius: 8px !important;
            font-size: 14px !important;
            font-weight: 500 !important;
            color: #1a237e !important;
            background: rgba(102, 126, 234, 0.08) !important;
            border: 1px solid rgba(102, 126, 234, 0.15) !important;
            transition: all 0.3s ease !important;
            display: flex !important;
            align-items: center !important;
            gap: 8px !important;
          }
          
          .mobile-menu-drawer .ant-menu-submenu-title:hover {
            background: rgba(102, 126, 234, 0.15) !important;
            transform: translateX(4px) !important;
          }
          
          .mobile-menu-drawer .ant-menu-submenu-open > .ant-menu-submenu-title {
            background: linear-gradient(135deg, rgba(102, 126, 234, 0.2), rgba(118, 75, 162, 0.2)) !important;
            color: #dc2626 !important;
            border-color: rgba(102, 126, 234, 0.3) !important;
          }
          
          .mobile-menu-drawer .ant-menu-submenu .ant-menu {
            background: rgba(255, 255, 255, 0.5) !important;
            margin: 8px 0 0 0 !important;
            padding: 4px 0 !important;
            border-radius: 8px !important;
          }
          
          .mobile-menu-drawer .ant-menu-submenu .ant-menu-item {
            height: auto !important;
            min-height: 44px !important;
            line-height: 1.5 !important;
            padding: 10px 16px 10px 32px !important;
            margin: 2px 8px !important;
            border-radius: 6px !important;
            font-size: 13px !important;
            font-weight: 400 !important;
            color: #1a237e !important;
            background: rgba(102, 126, 234, 0.05) !important;
            border: 1px solid rgba(102, 126, 234, 0.1) !important;
          }
          
          .mobile-menu-drawer .ant-menu-submenu .ant-menu-item:hover {
            background: rgba(102, 126, 234, 0.12) !important;
            transform: translateX(4px) !important;
          }
          
          .mobile-menu-drawer .ant-menu-submenu .ant-menu-item-selected {
            background: rgba(102, 126, 234, 0.15) !important;
            color: #dc2626 !important;
            font-weight: 500 !important;
            border-color: rgba(102, 126, 234, 0.2) !important;
          }
          
          .mobile-menu-drawer .ant-menu-submenu .ant-menu-item a {
            color: inherit !important;
            display: flex !important;
            align-items: center !important;
            width: 100% !important;
          }
          
          /* Submenu Arrow Icon */
          .mobile-menu-drawer .ant-menu-submenu-arrow {
            color: #1a237e !important;
            font-size: 12px !important;
            right: 16px !important;
          }
          
          .mobile-menu-drawer .ant-menu-submenu-open > .ant-menu-submenu-title .ant-menu-submenu-arrow {
            color: #dc2626 !important;
          }
          
          /* Ensure icons are properly sized */
          .mobile-menu-drawer .ant-menu-item svg,
          .mobile-menu-drawer .ant-menu-submenu-title svg {
            width: 16px !important;
            height: 16px !important;
            flex-shrink: 0 !important;
          }
        `}} />
        <div style={{ 
          overflowY: 'auto', 
          overflowX: 'hidden',
          height: '100%',
          padding: isMobile ? '12px' : '16px',
          WebkitOverflowScrolling: 'touch',
          flex: 1
        }}>
        <Menu
          mode="vertical"
          selectedKeys={[location.pathname]}
          items={menuItems.map(item => {
            // On mobile, handle Properties dropdown click to show modal instead
            if (item.key === '/properties' && isMobile && item.children) {
              return {
                ...item,
                children: undefined, // Remove children to prevent submenu expansion
              };
            }
            return item;
          })}
          onClick={(e) => {
            // On mobile, show Properties modal instead of navigating
            if (e.key === '/properties' && isMobile) {
              e.domEvent?.stopPropagation();
              setPropertiesModalVisible(true);
            } else {
              closeMobileMenu();
            }
          }}
          onOpenChange={(openKeys) => {
            // Prevent submenu from opening on mobile for Properties
            if (isMobile && openKeys.includes('/properties')) {
              setPropertiesModalVisible(true);
            }
          }}
          className="mobile-menu-drawer"
          style={{ border: 'none', marginBottom: '16px' }}
        />
        
        {/* Mobile Search Bar removed as requested */}
        
        {/* Mobile Language Switcher */}
        <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
          <LanguageSwitcher />
        </div>

        {/* Mobile Currency Converter with Settings and Share buttons */}
        <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          {/* Settings Button - Left side of Currency Converter */}
          {isAuthenticated && (
            <Button
              type="text"
              icon={<Settings size={18} strokeWidth={2.5} color="#1a237e" />}
              onClick={() => {
                navigate('/settings');
                closeMobileMenu();
              }}
              style={{ 
                borderRadius: '10px', 
                width: '40px', 
                height: '40px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                background: 'rgba(102, 126, 234, 0.1)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(102, 126, 234, 0.2)',
                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.15)',
                transition: 'all 0.3s ease',
                padding: 0
              }}
              aria-label={translate('header.userMenu.settings', 'Settings')}
            />
          )}
          
          {/* Currency Converter - Center */}
          <CurrencyConverter />
          
          {/* Share Website Button - Right side of Currency Converter */}
          {isAuthenticated && (
            <Button
              type="text"
              icon={<Share2 size={18} strokeWidth={2.5} color="#dc2626" />}
              onClick={() => {
                handleShare();
                closeMobileMenu();
              }}
              style={{ 
                borderRadius: '10px', 
                width: '40px', 
                height: '40px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                background: 'rgba(102, 126, 234, 0.1)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(102, 126, 234, 0.2)',
                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.15)',
                transition: 'all 0.3s ease',
                padding: 0
              }}
              aria-label={translate('header.userMenu.share', 'Share Website')}
            />
          )}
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
                <Bell size={18} strokeWidth={2.5} style={{ marginRight: '8px', color: '#dc2626' }} />
                <span style={{ fontWeight: 500, color: '#1a237e' }}>{translate('header.notifications.title', 'Notifications')}</span>
              </div>
              <Badge count={notifications.filter(n => n.status === 'unread').length} size="small" />
            </div>
            
            {loadingNotifications ? (
              <div style={{ textAlign: 'center', padding: '12px', color: '#999', fontSize: '14px' }}>
                {translate('header.notifications.loading', 'Loading...')}
              </div>
            ) : notifications.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '12px', color: '#999', fontSize: '14px' }}>
                {translate('header.notifications.noNotifications', 'No notifications')}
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
                  <div style={{ textAlign: 'center', padding: '8px', color: '#dc2626', fontSize: '12px' }}>
                    {translate('header.notifications.moreNotifications', `${notifications.length - 5} more notifications`)}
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
                {translate('header.notifications.markAllRead', 'Mark all as read')}
              </Button>
            )}
          </div>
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
                <Settings size={18} strokeWidth={2.5} style={{ marginRight: '8px', color: '#dc2626' }} />
                <span style={{ fontWeight: 500, color: '#1890ff' }}>{translate('header.userMenu.adminPanel', 'Admin Panel')}</span>
              </div>
              <div style={{ fontSize: '12px', color: '#666' }}>
                {translate('header.userMenu.adminPanelDesc', 'Manage your platform')}
              </div>
            </div>
            <Button 
              type="default" 
              size="large" 
              style={{ width: '100%', marginBottom: '8px' }} 
              onClick={() => { closeMobileMenu(); window.location.href = '/admin/news-blog'; }}
            >
              {translate('header.userMenu.newsBlog', 'News & Blog')}
            </Button>
            <Button 
              type="default" 
              size="large" 
              style={{ width: '100%', marginBottom: '12px' }} 
              onClick={() => { closeMobileMenu(); window.location.href = '/marketing'; }}
            >
              {translate('header.userMenu.marketing', 'Marketing')}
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
              <Avatar 
                size="small" 
                style={{ 
                  marginRight: '8px', 
                  backgroundColor: user?.role === 'admin' ? '#ff4d4f' : 
                                   user?.role === 'company' ? '#52c41a' : '#1890ff' 
                }}
              >
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </Avatar>
              <div>
                <div style={{ fontWeight: 500, fontSize: '14px' }}>{getFirstName(user?.name || '')}</div>
                <div style={{ 
                  fontSize: '12px', 
                  color: user?.role === 'admin' ? '#ff4d4f' : 
                         user?.role === 'company' ? '#52c41a' : '#1890ff',
                  fontWeight: 'bold',
                  textTransform: 'uppercase'
                }}>
                  {formatUserRole(user?.role)}
                </div>
              </div>
            </div>
            <Button type="default" size="large" style={{ width: '100%', marginBottom: '8px' }} onClick={() => { 
              closeMobileMenu(); 
              window.location.href = user?.role === 'admin' ? '/admin' : 
                                   user?.role === 'company' ? companyDashboardUrl : 
                                   user?.role === 'furniture_vendor' ? '/furniture-vendor/dashboard' :
                                   '/user-dashboard'; 
            }}>
              {translate('header.auth.myDashboard', 'My Dashboard')}
            </Button>
            <Button type="default" size="large" style={{ width: '100%' }} onClick={() => { handleLogout(); closeMobileMenu(); }}>
              {translate('header.auth.logout', 'Logout')}
            </Button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Button type="default" size="large" style={{ width: '100%' }} onClick={showAuthModal}>
              {translate('header.auth.signup', 'Sign Up')}
            </Button>
            <Button 
              type="text" 
              size="large" 
              style={{ width: '100%', color: '#1890ff' }}
              onClick={() => {
                closeMobileMenu();
                setActiveTab('login');
                setAuthModalVisible(true);
              }}
            >
              {translate('header.auth.login', 'Login')}
            </Button>
          </div>
        )}
        </div>
      </Drawer>

      {/* Properties Dropdown Modal for Mobile */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Building2 size={20} strokeWidth={2.5} color="#1a237e" />
            <span style={{ fontSize: '18px', fontWeight: 600, color: '#1a237e' }}>
              {translate('header.menu.properties', 'Properties')}
            </span>
          </div>
        }
        open={propertiesModalVisible}
        onCancel={() => setPropertiesModalVisible(false)}
        footer={null}
        width={isMobile ? '90%' : 400}
        centered
        style={{ top: isMobile ? 20 : undefined }}
        styles={{
          body: {
            padding: '24px'
          }
        }}
      >
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          <Button
            type="default"
            size="large"
            block
            style={{
              height: '50px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-start',
              padding: '0 20px',
              fontSize: '15px',
              fontWeight: 500,
              borderRadius: '8px',
              border: '1px solid rgba(102, 126, 234, 0.2)',
              background: 'rgba(102, 126, 234, 0.05)'
            }}
            onClick={() => {
              navigate('/properties');
              setPropertiesModalVisible(false);
              closeMobileMenu();
            }}
          >
            {translate('header.menu.apartmentLending', 'Apartment Lending')}
          </Button>
          <Button
            type="default"
            size="large"
            block
            style={{
              height: '50px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-start',
              padding: '0 20px',
              fontSize: '15px',
              fontWeight: 500,
              borderRadius: '8px',
              border: '1px solid rgba(102, 126, 234, 0.2)',
              background: 'rgba(102, 126, 234, 0.05)'
            }}
            onClick={() => {
              navigate('/buy-properties');
              setPropertiesModalVisible(false);
              closeMobileMenu();
            }}
          >
            {translate('header.menu.apartmentsHousesBuying', 'Apartments and Houses Buying')}
          </Button>
          <Button
            type="default"
            size="large"
            block
            style={{
              height: '50px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-start',
              padding: '0 20px',
              fontSize: '15px',
              fontWeight: 500,
              borderRadius: '8px',
              border: '1px solid rgba(102, 126, 234, 0.2)',
              background: 'rgba(102, 126, 234, 0.05)'
            }}
            onClick={() => {
              navigate('/share-apartments');
              setPropertiesModalVisible(false);
              closeMobileMenu();
            }}
          >
            {translate('header.menu.shareApartments', 'Share Apartments')}
          </Button>
          <Button
            type="default"
            size="large"
            block
            style={{
              height: '50px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-start',
              padding: '0 20px',
              fontSize: '15px',
              fontWeight: 500,
              borderRadius: '8px',
              border: '1px solid rgba(102, 126, 234, 0.2)',
              background: 'rgba(102, 126, 234, 0.05)'
            }}
            onClick={() => {
              navigate('/commercial-properties');
              setPropertiesModalVisible(false);
              closeMobileMenu();
            }}
          >
            {translate('header.menu.commercialProperties', 'Commercial Properties')}
          </Button>
        </Space>
      </Modal>

      {/* Auth Modal */}
      <Modal
        title={
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ margin: 0, color: '#1890ff', fontSize: isMobile ? '1.2rem' : '1.5rem' }}>{t('header.authModal.title') || 'Welcome to SeaHome Net'}</h2>
            <p style={{ margin: '6px 0 0 0', color: '#666', fontSize: isMobile ? '12px' : '14px' }}>{t('header.authModal.subtitle') || 'Your dream home in Japan'}</p>
          </div>
        }
        open={authModalVisible}
        onCancel={closeAuthModal}
        footer={null}
        width={isMobile ? '85%' : 420}
        centered
        style={{ top: isMobile ? 20 : undefined }}
      >
        <Tabs 
          activeKey={activeTab} 
          onChange={setActiveTab}
          centered
          style={{ marginTop: 12 }}
          size={isMobile ? 'small' : 'middle'}
          items={[
            {
              key: 'signup',
              label: t('header.authModal.signupTab') || 'Sign Up',
              children: (
                <>
                  {/* Social Login Buttons */}
                  <div style={{ marginBottom: 16 }}>
                    <Button 
                      type="default" 
                      size={isMobile ? 'middle' : 'large'} 
                      block 
                      style={{ 
                        marginBottom: 0,
                        height: isMobile ? 40 : 44,
                        borderColor: '#db4437',
                        color: '#db4437',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8
                      }}
                      onClick={handleGoogleSignup}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24">
                        <path fill="#db4437" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#4285F4" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      {t('header.authModal.continueWithGoogle') || 'Continue with Google'}
                    </Button>
                  </div>

                  <Divider style={{ margin: '16px 0' }}>
                    <span style={{ color: '#666', fontSize: isMobile ? '11px' : '13px' }}>{t('header.authModal.orSignupEmail') || 'Or sign up with email'}</span>
                  </Divider>

                  <Form
                    form={signupForm}
                    layout="vertical"
                    onFinish={handleSignup}
                  >
                    <Form.Item
                      name="fullName"
                      label={t('header.authModal.fullName') || 'Full Name'}
                      rules={[{ required: true, message: t('header.authModal.enterFullName') || 'Please enter your full name' }]}
                    >
                      <Input 
                        prefix={<UserIcon size={14} strokeWidth={2} color="#999" />} 
                        placeholder={t('header.authModal.fullNamePlaceholder') || 'Enter your full name'}
                        size={isMobile ? 'middle' : 'middle'}
                      />
                    </Form.Item>

                    <Form.Item
                      name="email"
                      label={t('header.authModal.email') || 'Email'}
                      rules={[
                        { required: true, message: t('header.authModal.enterEmail') || 'Please enter your email' },
                        { type: 'email', message: t('header.authModal.validEmail') || 'Please enter a valid email' }
                      ]}
                    >
                      <Input 
                        prefix={<Mail size={14} strokeWidth={2} color="#999" />} 
                        placeholder={t('header.authModal.emailPlaceholder') || 'Enter your email'}
                        size={isMobile ? 'middle' : 'middle'}
                        id="signup-email"
                      />
                    </Form.Item>

                    <Form.Item
                      name="password"
                      label={t('header.authModal.password') || 'Password'}
                      rules={[
                        { required: true, message: t('header.authModal.enterPassword') || 'Please enter your password' },
                        { min: 6, message: t('header.authModal.passwordMinLength') || 'Password must be at least 6 characters' }
                      ]}
                    >
                      <Input.Password 
                        prefix={<Lock size={14} strokeWidth={2} color="#999" />} 
                        placeholder={t('header.authModal.passwordPlaceholder') || 'Enter your password'}
                        size={isMobile ? 'middle' : 'middle'}
                        id="signup-password"
                      />
                    </Form.Item>

                    <Form.Item
                      name="confirmPassword"
                      label={t('header.authModal.confirmPassword') || 'Confirm Password'}
                      rules={[
                        { required: true, message: t('header.authModal.confirmPasswordRequired') || 'Please confirm your password' },
                        ({ getFieldValue }) => ({
                          validator(_, value) {
                            if (!value || getFieldValue('password') === value) {
                              return Promise.resolve();
                            }
                            return Promise.reject(new Error(t('header.authModal.passwordsNotMatch') || 'Passwords do not match'));
                          },
                        }),
                      ]}
                    >
                      <Input.Password 
                        prefix={<Lock size={14} strokeWidth={2} color="#999" />} 
                        placeholder={t('header.authModal.confirmPasswordPlaceholder') || 'Confirm your password'}
                        size={isMobile ? 'middle' : 'middle'}
                        id="signup-confirm-password"
                      />
                    </Form.Item>

                    <Form.Item
                      name="agreement"
                      valuePropName="checked"
                      rules={[
                        {
                          validator: (_, value) =>
                            value ? Promise.resolve() : Promise.reject(new Error(t('header.authModal.mustAgree') || 'You must agree to the terms and privacy policy')),
                        },
                      ]}
                    >
                      <Checkbox>
                        {t('header.authModal.agreement', { 
                          terms: <a href="/terms" target="_blank" rel="noopener noreferrer">{t('header.authModal.terms') || 'Terms'}</a>,
                          privacy: <a href="/privacy" target="_blank" rel="noopener noreferrer">{t('header.authModal.privacy') || 'Privacy Policy'}</a>
                        }) || <>I agree to the <a href="/terms" target="_blank" rel="noopener noreferrer">Terms</a> and <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a></>}
                      </Checkbox>
                    </Form.Item>

                    <Form.Item>
                      <Button type="primary" htmlType="submit" size={isMobile ? 'middle' : 'middle'} block>
                        {t('header.authModal.createAccount') || 'Create Account'}
                      </Button>
                    </Form.Item>
                  </Form>
                </>
              )
            },
            {
              key: 'login',
              label: t('header.authModal.loginTab') || 'Login',
              children: (
                <>
                  {/* Social Login Buttons */}
                  <div style={{ marginBottom: 16 }}>
                    <Button 
                      type="default" 
                      size={isMobile ? 'middle' : 'large'} 
                      block 
                      style={{ 
                        marginBottom: 0,
                        height: isMobile ? 40 : 44,
                        borderColor: '#db4437',
                        color: '#db4437',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8
                      }}
                      onClick={handleGoogleSignup}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24">
                        <path fill="#db4437" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#4285F4" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      {t('header.authModal.continueWithGoogle') || 'Continue with Google'}
                    </Button>
                  </div>

                  <Divider style={{ margin: '16px 0' }}>
                    <span style={{ color: '#666', fontSize: isMobile ? '11px' : '13px' }}>{t('header.authModal.orLoginEmail') || 'Or login with email'}</span>
                  </Divider>

                  <Form
                    form={loginForm}
                    layout="vertical"
                    onFinish={handleLogin}
                  >
                    <Form.Item
                      name="email"
                      label={t('header.authModal.email') || 'Email'}
                      rules={[
                        { required: true, message: t('header.authModal.enterEmail') || 'Please enter your email' },
                        { type: 'email', message: t('header.authModal.validEmail') || 'Please enter a valid email' }
                      ]}
                    >
                      <Input 
                        prefix={<Mail size={14} strokeWidth={2} color="#999" />} 
                        placeholder={t('header.authModal.loginEmailPlaceholder') || 'Enter your email'}
                        size={isMobile ? 'middle' : 'middle'}
                        id="login-email"
                      />
                    </Form.Item>

                    <Form.Item
                      name="password"
                      label={t('header.authModal.password') || 'Password'}
                      rules={[{ required: true, message: t('header.authModal.enterPassword') || 'Please enter your password' }]}
                    >
                      <Input.Password 
                        prefix={<Lock size={14} strokeWidth={2} color="#999" />} 
                        placeholder={t('header.authModal.loginPasswordPlaceholder') || 'Enter your password'}
                        size={isMobile ? 'middle' : 'middle'}
                        id="login-password"
                      />
                    </Form.Item>

                    <Form.Item>
                      <Button type="primary" htmlType="submit" size={isMobile ? 'middle' : 'middle'} block>
                        {t('header.auth.login') || 'Login'}
                      </Button>
                    </Form.Item>

                    <div style={{ textAlign: 'center', marginTop: 16 }}>
                      <a 
                        onClick={showPasswordReset}
                        style={{ color: '#1890ff', cursor: 'pointer' }}
                      >
                        {t('header.authModal.forgotPassword') || 'Forgot Password?'}
                      </a>
                    </div>
                  </Form>
                </>
              )
            }
          ]}
        />

        {/* OTP Panel for user signup */}
        <OtpPanel
          open={otpOpen}
          email={pendingEmail}
          onVerified={handleOtpVerified}
          onCancel={() => setOtpOpen(false)}
          style={{ marginTop: 12 }}
        />

        <div style={{ textAlign: 'center', marginTop: 12, paddingTop: 12, borderTop: '1px solid #f0f0f0' }}>
          <p style={{ margin: 0, color: '#666', fontSize: isMobile ? '11px' : '12px' }}>
            {t('header.authModal.termsFooter', {
              terms: <a href="#" style={{ color: '#1890ff' }}>{t('header.authModal.termsOfService')}</a>,
              privacy: <a href="#" style={{ color: '#1890ff' }}>{t('header.authModal.privacyPolicy')}</a>
            })}
          </p>
        </div>
      </Modal>

      <PasswordReset 
        visible={passwordResetVisible}
        onClose={closePasswordReset}
      />
      
      {/* Spacer to push content below fixed header */}
      {!noSpacer && (
        <div style={{ 
          height: isMobile ? '48px' : '68px',
          width: '100%'
        }} />
      )}
    </>
  );
};

export default Header; 