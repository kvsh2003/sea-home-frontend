import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Layout, 
  Card, 
  Row, 
  Col, 
  Statistic, 
  Table, 
  Button,
  Tag, 
  Space, 
  Modal,
  Form,
  Input,
  Select,
  message,
  Progress,
  Avatar,
  Typography,
  Tabs,
  List,
  Badge,
  Tooltip,
  Dropdown,
  Menu,
  Alert,
  Empty,
  Spin,
  Switch,
  Drawer,
  Descriptions,
  Upload,
  Popconfirm,
  Pagination,
  Checkbox
} from 'antd';
import { 
  HomeOutlined, 
  UserOutlined, 
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  SearchOutlined,
  FilterOutlined,
  DownloadOutlined,
  BellOutlined,
  SettingOutlined,
  BarChartOutlined,
  DollarOutlined,
  CalendarOutlined,
  PhoneOutlined,
  MailOutlined,
  EnvironmentOutlined,
  StarOutlined,
  HeartOutlined,
  MessageOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  ReloadOutlined,
  ExportOutlined,
  UploadOutlined,
  TeamOutlined,
  BankOutlined,
  SafetyCertificateOutlined,
  TrophyOutlined,
  RiseOutlined,
  FallOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  QuestionCircleOutlined,
  CreditCardOutlined,
  WalletOutlined,
  FolderOutlined,
  StopOutlined,
  ThunderboltOutlined,
  LogoutOutlined,
  LockOutlined,
  FacebookFilled,
  LinkOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import dayjs from 'dayjs';
import {
  companyNameToSlug,
  validateCompanySlug,
  getCompanyDashboardUrl,
  getAuthUserId,
  normalizeCompanyDashboardSection,
} from '../utils/companyUtils';
import { API_BASE_URL } from '../config/api';
import apartmentService from '../services/apartmentService';
import { frontendMailService } from '../services/frontendMailService';
import { switchSiteLanguage } from '../utils/googleTranslate';
import { getUserAvatarUrl } from '../utils/imageUrl';
import PropertyRequestsPanel from '../components/PropertyRequestsPanel';
import AppliedPropertiesPanel from '../components/AppliedPropertiesPanel';
import VisitRequestsPanel from '../components/VisitRequestsPanel';
import CompanyAgentsPanel from '../components/CompanyAgentsPanel';
import PropertyPermissionRequestsPanel from '../components/PropertyPermissionRequestsPanel';
import propertyPermissionService, { PropertyPermissionRequestItem } from '../services/propertyPermissionService';
import inquiryService from '../services/inquiryService';
import appointmentService from '../services/appointmentService';
import visitRequestService, { VisitRequest } from '../services/visitRequestService';
import { apartmentApplicationService } from '../services/apartmentApplicationService';
import CompanyDigitalDocuments from '../components/company-documents/CompanyDigitalDocuments';
import './CompanyDashboard.css';

const { Header, Sider, Content } = Layout;
const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

type CompanySectionHeaderProps = {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  iconBg?: string;
  extra?: React.ReactNode;
};

const CompanySectionHeader: React.FC<CompanySectionHeaderProps> = ({
  icon,
  title,
  subtitle,
  iconBg = 'linear-gradient(135deg, #2563eb, #0ea5e9)',
  extra,
}) => (
  <div className="company-page-section-header">
    <div className="company-page-title-wrap">
      <span className="company-page-title-icon" style={{ background: iconBg }}>
        {icon}
      </span>
      <div>
        <Title level={3} className="company-page-title">{title}</Title>
        {subtitle ? <span className="company-page-subtitle">{subtitle}</span> : null}
      </div>
    </div>
    {extra ? <div>{extra}</div> : null}
  </div>
);

interface DashboardStats {
  totalProperties: number;
  activeProperties: number;
  pendingProperties: number;
  totalInquiries: number;
  newInquiries: number;
  totalAppointments: number;
  upcomingAppointments: number;
  totalViews: number;
  monthlyViews: number;
  totalFavorites: number;
  monthlyFavorites: number;
  totalRevenue: number;
  monthlyRevenue: number;
}

interface PropertyData {
  _id: string;
  title: string;
  rent: number;
  location: string;
  status: 'active' | 'pending' | 'rejected' | 'applied' | 'sold';
  views: number;
  favorites: number;
  inquiries: number;
  createdAt: string;
  images: string[];
  layout: string;
  size: number;
  furnished: boolean;
  facebookPostId?: string;
  facebookPostUrl?: string;
  facebookPublishedAt?: string;
}

interface InquiryData {
  _id: string;
  apartmentId: string;
  apartmentTitle: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  message: string;
  status: 'pending' | 'replied' | 'closed';
  createdAt: string;
  repliedAt?: string;
}

interface AppointmentData {
  _id: string;
  apartmentId: string;
  apartmentTitle: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  notes?: string;
  createdAt: string;
}

const CompanyDashboard: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [passwordForm] = Form.useForm();
  const [portfolioForm] = Form.useForm();
  const [savingPortfolio, setSavingPortfolio] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [overviewTaskFilter, setOverviewTaskFilter] = useState<'all' | 'pending' | 'replied'>('all');

  const handleSavePortfolio = async (values: any) => {
    try {
      setSavingPortfolio(true);
      const token = localStorage.getItem('seahome_token');
      const res = await fetch(`${API_BASE_URL}/companies/my-company`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          portfolio: {
            headline: values.headline || '',
            bio: values.bio || '',
            location: values.location || '',
            yearsExperience: Number(values.yearsExperience) || 5,
            propertiesSold: Number(values.propertiesSold) || 100,
            successRate: Number(values.successRate) || 98,
            specializations: Array.isArray(values.specializations) ? values.specializations : [],
            website: values.website || '',
            instagram: values.instagram || '',
            linkedin: values.linkedin || '',
            youtube: values.youtube || '',
            whatsapp: values.whatsapp || '',
          },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        message.error(data?.message || 'Failed to save portfolio details');
        return;
      }
      message.success('Company portfolio details saved to database!');
      setCompanyInfo((prev) => ({
        ...(prev || { name: user?.name || 'Company' }),
        portfolio: {
          headline: values.headline || '',
          bio: values.bio || '',
          location: values.location || '',
          yearsExperience: Number(values.yearsExperience) || 5,
          propertiesSold: Number(values.propertiesSold) || 100,
          successRate: Number(values.successRate) || 98,
          specializations: Array.isArray(values.specializations) ? values.specializations : [],
          website: values.website || '',
          instagram: values.instagram || '',
          linkedin: values.linkedin || '',
          youtube: values.youtube || '',
          whatsapp: values.whatsapp || '',
        },
      }));
    } catch {
      message.error('Could not save portfolio details');
    } finally {
      setSavingPortfolio(false);
    }
  };

  const handleChangePassword = async (values: { currentPassword: string; newPassword: string; confirmPassword: string }) => {
    if (values.newPassword !== values.confirmPassword) {
      message.error('New password and confirmation do not match');
      return;
    }
    try {
      setChangingPassword(true);
      const token = localStorage.getItem('seahome_token');
      const res = await fetch(`${API_BASE_URL}/users/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        message.error(data?.message || 'Failed to change password');
        return;
      }
      message.success('Password updated successfully');
      passwordForm.resetFields();
    } catch {
      message.error('Could not update password');
    } finally {
      setChangingPassword(false);
    }
  };

  const handleLogoutAllDevices = async () => {
    try {
      const token = localStorage.getItem('seahome_token');
      await fetch(`${API_BASE_URL}/auth/logout-all`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('Logged out from all devices');
      await logout();
      navigate('/');
    } catch {
      message.error('Failed to log out all devices');
    }
  };

  const handleLanguageChange = (lng: 'en' | 'ja') => {
    switchSiteLanguage(lng);
    message.success(lng === 'ja' ? '言語を日本語に変更しました' : 'Language switched to English');
  };
  const navigate = useNavigate();
  const params = useParams<{ userName?: string; userId?: string; section?: string; companyName?: string }>();

  useEffect(() => {
    const blockedSections = new Set([
      'billing',
      'earnings',
      'analytics',
      'usage-limit',
      'documents',
      'inquiries',
      'appointments',
      'activity-logs',
    ]);
    if (params.section && blockedSections.has(params.section)) {
      const basePath = params.userName && params.userId
        ? `/${params.userName}/${params.userId}/company-dashboard/overview`
        : '/';
      navigate(basePath, { replace: true });
    }
  }, [params.section, params.userName, params.userId, navigate]);
  const routeUserName = params.userName || params.companyName;
  const routeUserId = params.userId;
  const routeSection = normalizeCompanyDashboardSection(params.section);
  const { user, isAuthenticated, logout, updateUser } = useAuth();
  const authUserId = getAuthUserId(user);
  const [loading, setLoading] = useState(true);
  const [companyInfo, setCompanyInfo] = useState<{
    name: string;
    email?: string;
    phone?: string;
    address?: string;
    country?: string;
    logo?: string;
    supportedLanguages?: string[];
    portfolio?: any;
  } | null>(null);
  const [companyProfileChecked, setCompanyProfileChecked] = useState(false);

  const getMissingCompanySettings = (info: any): string[] => {
    if (!info) return ['Company Profile'];
    const missing: string[] = [];
    if (!info.name || !String(info.name).trim()) missing.push('Company Name');
    if (!info.phone || !String(info.phone).trim()) missing.push('Phone Number');
    if (!info.country || !String(info.country).trim()) missing.push('Country');
    if (!info.address || !String(info.address).trim()) missing.push('Company Address');
    if (!info.logo || !String(info.logo).trim()) missing.push('Company Logo');
    if (!Array.isArray(info.supportedLanguages) || info.supportedLanguages.length === 0) {
      missing.push('Supported Languages');
    }
    const pf = info.portfolio || {};
    if (!pf.headline || !String(pf.headline).trim()) missing.push('Portfolio Headline');
    if (!pf.bio || !String(pf.bio).trim()) missing.push('About Your Company');
    if ((!pf.location || !String(pf.location).trim()) && (!info.address || !String(info.address).trim())) {
      missing.push('Portfolio Location');
    }
    if (!Array.isArray(pf.specializations) || pf.specializations.length === 0) {
      missing.push('Specializations');
    }
    return missing;
  };

  const missingSettingsFields = companyProfileChecked ? getMissingCompanySettings(companyInfo) : [];
  const isSettingsIncomplete = companyProfileChecked && missingSettingsFields.length > 0;

  // Auto-redirect to /list-property once all mandatory settings are completed if redirected from "Sell Property"
  useEffect(() => {
    const isAgentRole = String(user?.role || '') === 'company_agent';
    if (!isAgentRole && companyProfileChecked && !isSettingsIncomplete) {
      const nextPath = new URLSearchParams(window.location.search).get('next');
      if (nextPath === '/list-property') {
        message.success('Company settings completed! Redirecting to Add Property...');
        navigate('/list-property', { replace: true });
      }
    }
  }, [user?.role, companyProfileChecked, isSettingsIncomplete, navigate]);
  const [propertiesViewMode, setPropertiesViewMode] = useState<'cards' | 'table'>('cards');
  const [propSearch, setPropSearch] = useState<string>('');
  const [propStatusFilter, setPropStatusFilter] = useState<string | undefined>(undefined);
  const [propTypeFilter, setPropTypeFilter] = useState<string | undefined>(undefined);
  const [propPurposeFilter, setPropPurposeFilter] = useState<string | undefined>(undefined);
  const [propAddedByFilter, setPropAddedByFilter] = useState<string | undefined>(undefined);
  const [propSort, setPropSort] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');
  const [propPage, setPropPage] = useState<number>(1);
  const [propPageSize, setPropPageSize] = useState<number>(9);
  const [stats, setStats] = useState<DashboardStats>({
    totalProperties: 0,
    activeProperties: 0,
    pendingProperties: 0,
    totalInquiries: 0,
    newInquiries: 0,
    totalAppointments: 0,
    upcomingAppointments: 0,
    totalViews: 0,
    monthlyViews: 0,
    totalFavorites: 0,
    monthlyFavorites: 0,
    totalRevenue: 0,
    monthlyRevenue: 0
  });
  const [properties, setProperties] = useState<PropertyData[]>([]);
  const [inquiries, setInquiries] = useState<InquiryData[]>([]);
  const [appointments, setAppointments] = useState<AppointmentData[]>([]);
  const [visitRequests, setVisitRequests] = useState<VisitRequest[]>([]);
  const [visitRequestsLoading, setVisitRequestsLoading] = useState(false);
  const [apartmentApplications, setApartmentApplications] = useState<any[]>([]);
  const [permissionRequests, setPermissionRequests] = useState<PropertyPermissionRequestItem[]>([]);
  const [permissionRequestsLoading, setPermissionRequestsLoading] = useState(false);
  const [permRequestTarget, setPermRequestTarget] = useState<{ property: any; defaultAction: 'edit' | 'delete' | 'both' } | null>(null);
  const [permRequestAction, setPermRequestAction] = useState<'edit' | 'delete' | 'both'>('edit');
  const [permRequestReason, setPermRequestReason] = useState<string>('');
  const [submittingPermRequest, setSubmittingPermRequest] = useState(false);

  // Facebook Page upload modal state
  const [fbModalProperty, setFbModalProperty] = useState<any | null>(null);
  const [fbPreviewLoading, setFbPreviewLoading] = useState(false);
  const [fbPreviewData, setFbPreviewData] = useState<{
    caption: string;
    images: string[];
    publicPropertyUrl: string;
    alreadyPublished: boolean;
    facebookPostId: string | null;
    facebookPostUrl: string | null;
    facebookPublishedAt: string | null;
    supportEmail: string;
  } | null>(null);
  const [fbTermsAccepted, setFbTermsAccepted] = useState(false);
  const [fbPublishing, setFbPublishing] = useState(false);

  const openFacebookUploadModal = async (record: any) => {
    if (isSubAgent) {
      message.warning('Only company accounts can publish properties to Facebook.');
      return;
    }
    setFbModalProperty(record);
    setFbTermsAccepted(false);
    setFbPreviewData(null);
    setFbPreviewLoading(true);
    try {
      const res = await apartmentService.getFacebookPublishPreview(record._id);
      if (res?.success && res?.data) {
        setFbPreviewData(res.data);
      } else {
        message.error(res?.message || 'Failed to load Facebook post preview');
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Could not load Facebook post preview');
    } finally {
      setFbPreviewLoading(false);
    }
  };

  const handlePublishToFacebook = async () => {
    if (!fbModalProperty?._id) return;
    if (!fbTermsAccepted) {
      message.warning('Please read and accept the Privacy Policy and Terms & Conditions first.');
      return;
    }
    setFbPublishing(true);
    try {
      const res = await apartmentService.publishApartmentToFacebook(fbModalProperty._id, true);
      if (res?.success && res?.data) {
        message.success('Property successfully published to the SeaHomeNet Facebook Page!');
        const published = res.data;
        setFbPreviewData((prev) =>
          prev
            ? {
                ...prev,
                alreadyPublished: true,
                facebookPostId: published.facebookPostId || null,
                facebookPostUrl: published.facebookPostUrl || null,
                facebookPublishedAt: published.facebookPublishedAt || new Date().toISOString(),
              }
            : prev
        );
        setFbModalProperty((prev: any) =>
          prev
            ? {
                ...prev,
                facebookPostId: published.facebookPostId,
                facebookPostUrl: published.facebookPostUrl,
                facebookPublishedAt: published.facebookPublishedAt,
              }
            : prev
        );
        setProperties((prev) =>
          prev.map((p: any) =>
            p._id === fbModalProperty._id
              ? {
                  ...p,
                  facebookPostId: published.facebookPostId,
                  facebookPostUrl: published.facebookPostUrl,
                  facebookPublishedAt: published.facebookPublishedAt,
                }
              : p
          )
        );
      } else {
        message.error(res?.message || 'Failed to publish to Facebook');
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to publish property to Facebook Page');
    } finally {
      setFbPublishing(false);
    }
  };
  const [selectedTab, setSelectedTab] = useState(routeSection);
  const isSubAgent = String(user?.role || '') === 'company_agent';
  const [liveAgentPerms, setLiveAgentPerms] = useState<Record<string, boolean> | null>(
    () => ((user as any)?.agentPermissions || null)
  );

  // Fetch latest sub-agent permissions from backend profile on load so permission toggle changes apply immediately
  useEffect(() => {
    if (!isSubAgent) return;
    const token = localStorage.getItem('seahome_token');
    if (!token) return;
    fetch(`${API_BASE_URL}/users/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((res) => {
        if (res?.success && res?.data?.agentPermissions) {
          setLiveAgentPerms(res.data.agentPermissions);
        }
      })
      .catch(() => {});
  }, [isSubAgent]);

  const canAccessSection = (sectionKey: string): boolean => {
    if (!isSubAgent) return true;
    if (sectionKey === 'sub-agents') return false;
    const perms = liveAgentPerms || (user as any)?.agentPermissions || {};
    const map: Record<string, string> = {
      overview: 'overview',
      properties: 'properties',
      'applied-properties': 'appliedProperties',
      'property-requests': 'propertyRequests',
      'visit-requests': 'visitRequests',
      'permission-requests': 'properties',
      settings: 'settings',
    };
    if (sectionKey === 'permission-requests') {
      return Boolean(perms.properties || perms.appliedProperties || perms.visitRequests || perms.propertyRequests);
    }
    const permKey = map[sectionKey];
    return permKey ? Boolean(perms[permKey]) : false;
  };

  const loadPermissionRequests = async () => {
    try {
      setPermissionRequestsLoading(true);
      const list = await propertyPermissionService.listRequests();
      setPermissionRequests(list);
    } catch {
      setPermissionRequests([]);
    } finally {
      setPermissionRequestsLoading(false);
    }
  };

  const getSubAgentPropertyAccess = (record: any) => {
    if (!isSubAgent) {
      return { isOwner: true, canEdit: true, canDelete: true, pendingReq: null as PropertyPermissionRequestItem | null, approvedEdit: false, approvedDelete: false };
    }
    const creatorId = String(record?.submittedBy?.userId || '');
    if (creatorId && authUserId && creatorId === String(authUserId)) {
      return { isOwner: true, canEdit: true, canDelete: true, pendingReq: null as PropertyPermissionRequestItem | null, approvedEdit: false, approvedDelete: false };
    }
    const mine = permissionRequests.filter(
      (r) => String(r.apartmentId) === String(record?._id) && String(r.requesterId) === String(authUserId)
    );
    const approvedEdit = mine.some((r) => r.status === 'approved' && (r.actionType === 'edit' || r.actionType === 'both'));
    const approvedDelete = mine.some((r) => r.status === 'approved' && (r.actionType === 'delete' || r.actionType === 'both'));
    const pendingReq = mine.find((r) => r.status === 'pending') || null;
    return {
      isOwner: false,
      canEdit: approvedEdit,
      canDelete: approvedDelete,
      pendingReq,
      approvedEdit,
      approvedDelete,
    };
  };

  const openPermissionRequestModal = (property: any, defaultAction: 'edit' | 'delete' | 'both') => {
    setPermRequestTarget({ property, defaultAction });
    setPermRequestAction(defaultAction);
    setPermRequestReason('');
  };

  const handleSubmitPermRequest = async () => {
    if (!permRequestTarget) return;
    setSubmittingPermRequest(true);
    try {
      const res = await propertyPermissionService.createRequest({
        apartmentId: permRequestTarget.property._id,
        actionType: permRequestAction,
        reason: permRequestReason,
      });
      if (res.success) {
        message.success('Permission request sent to the property owner / company.');
        const targets = [res.emailTargets?.ownerEmail, res.emailTargets?.companyEmail, companyInfo?.email].filter(Boolean) as string[];
        if (targets.length > 0) {
          frontendMailService.sendPermissionRequestEmail({
            recipients: targets,
            requesterName: user?.name || 'Sub-Agent',
            requesterEmail: user?.email,
            resourceType: 'property',
            resourceTitle: permRequestTarget.property?.title || 'Property',
            actionType: permRequestAction,
            reason: permRequestReason,
            ownerName: res.emailTargets?.ownerName || permRequestTarget.property?.submittedBy?.name || companyInfo?.name,
            companyName: res.emailTargets?.companyName || companyInfo?.name,
          }).catch(() => {});
        }
        setPermRequestTarget(null);
        setPermRequestReason('');
        await loadPermissionRequests();
      } else {
        message.error(res.message || 'Failed to send request');
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to send permission request');
    } finally {
      setSubmittingPermRequest(false);
    }
  };

  const firstAllowedSubAgentSection = (): string => {
    const order = ['overview', 'properties', 'applied-properties', 'property-requests', 'visit-requests', 'settings'];
    return order.find((k) => canAccessSection(k)) || 'overview';
  };

  const buildDashboardUrl = (displayName: string, section: string = 'overview') => {
    const id = authUserId || routeUserId || '';
    return getCompanyDashboardUrl(displayName, id, section);
  };

  const goToSection = (sectionKey: string) => {
    const section = normalizeCompanyDashboardSection(sectionKey);
    if (isSubAgent && !canAccessSection(section)) {
      message.warning('Access to this section is restricted by your company administrator.');
      const fallback = firstAllowedSubAgentSection();
      setSelectedTab(fallback as any);
      const displayName = companyInfo?.name || user?.name || routeUserName || '';
      if (displayName && (authUserId || routeUserId)) {
        navigate(buildDashboardUrl(displayName, fallback), { replace: true });
      }
      return;
    }
    if (!isSubAgent && isSettingsIncomplete && section !== 'settings') {
      message.warning('Please complete all required Company Settings before accessing the dashboard.');
      setSelectedTab('settings');
      const displayName = companyInfo?.name || user?.name || routeUserName || '';
      if (displayName && (authUserId || routeUserId)) {
        navigate(buildDashboardUrl(displayName, 'settings'), { replace: true });
      }
      return;
    }
    setSelectedTab(section);
    const displayName = companyInfo?.name || user?.name || routeUserName || '';
    if (displayName && (authUserId || routeUserId)) {
      navigate(buildDashboardUrl(displayName, section), { replace: false });
    }
  };

  // Keep selected tab in sync with URL section param & enforce mandatory settings completion / sub-agent permissions
  useEffect(() => {
    if (isSubAgent) {
      if (!canAccessSection(routeSection)) {
        const fallback = firstAllowedSubAgentSection();
        setSelectedTab(fallback as any);
        const displayName = companyInfo?.name || user?.name || routeUserName || '';
        if (displayName && (authUserId || routeUserId) && routeSection !== fallback) {
          navigate(buildDashboardUrl(displayName, fallback), { replace: true });
        }
        return;
      }
      setSelectedTab(routeSection);
      return;
    }
    if (isSettingsIncomplete) {
      if (selectedTab !== 'settings') {
        setSelectedTab('settings');
      }
      const displayName = companyInfo?.name || user?.name || routeUserName || '';
      if (displayName && (authUserId || routeUserId) && routeSection !== 'settings') {
        navigate(buildDashboardUrl(displayName, 'settings'), { replace: true });
      }
      return;
    }
    if (params.section || routeUserId) {
      setSelectedTab(routeSection);
      return;
    }
    // Legacy /:companyName/company-dashboard → new path with overview
    if (params.companyName && user?.name && authUserId) {
      navigate(getCompanyDashboardUrl(params.companyName, authUserId, 'overview'), { replace: true });
    }
  }, [isSettingsIncomplete, selectedTab, companyInfo?.name, routeUserName, params.section, params.companyName, routeSection, routeUserId, user?.name, authUserId, navigate]);
  const [propertyModalVisible, setPropertyModalVisible] = useState(false);
  const [inquiryModalVisible, setInquiryModalVisible] = useState(false);
  const [previewProperty, setPreviewProperty] = useState<any | null>(null);
  const [previewImageIdx, setPreviewImageIdx] = useState<number>(0);

  const getMissingDraftFields = (record: any): string[] => {
    const missing: string[] = [];
    if (!record.title || String(record.title).trim() === '' || record.title === 'Untitled Property Draft') {
      missing.push('Title');
    }
    if (!record.type) missing.push('Property Type');
    if (!record.rent || Number(record.rent) <= 0) missing.push('Rent');
    if (!record.layout) missing.push('Layout');
    if (!record.area || Number(record.area) <= 0) missing.push('Area');
    if (!record.propertyAddress && !record.location) missing.push('Address');
    if (!Array.isArray(record.images) || record.images.length < 1) missing.push('At least 1 Photo');
    return missing;
  };
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryData | null>(null);
  const [replyForm] = Form.useForm();
  const [profileForm] = Form.useForm();
  const [notificationForm] = Form.useForm();
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);

  // Fetch company information and validate URL
  useEffect(() => {
    const fetchCompanyInfo = async () => {
      if (!isAuthenticated || (user?.role !== 'company' && (user?.role as string) !== 'company_agent')) {
        setLoading(false);
        return;
      }
      
      try {
        const token = localStorage.getItem('seahome_token');
        if (!token) {
          console.error('No authentication token found');
          setLoading(false);
          navigate('/login');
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
          if (data.success && data.data) {
            const companyNameFromApi = data.data.name;
            const resolvedLogo = data.data.logo || user?.avatar || '';
            const resolvedInfo = {
              name: companyNameFromApi,
              email: data.data.email || user?.email || '',
              phone: data.data.phone || '',
              address: data.data.address || '',
              country: data.data.country || '',
              logo: resolvedLogo,
              supportedLanguages: Array.isArray(data.data.supportedLanguages) ? data.data.supportedLanguages : [],
              portfolio: data.data.portfolio || {},
            };
            setCompanyInfo(resolvedInfo);
            setCompanyProfileChecked(true);
            if (resolvedLogo) {
              setLogoPreview(resolvedLogo);
            }

            const missingNow = getMissingCompanySettings(resolvedInfo);
            if (!isSubAgent && missingNow.length > 0 && routeSection !== 'settings') {
              setSelectedTab('settings');
              if (companyNameFromApi && authUserId) {
                navigate(getCompanyDashboardUrl(companyNameFromApi, authUserId, 'settings'), { replace: true });
              }
            }
            
            // Update profile form with company data
            profileForm.setFieldsValue({
              companyName: companyNameFromApi,
              email: user?.email || '',
              phone: data.data.phone || '',
              address: data.data.address || '',
              country: data.data.country || '',
              logo: data.data.logo || '',
              supportedLanguages: data.data.supportedLanguages || []
            });
            if (data.data.portfolio) {
              portfolioForm.setFieldsValue({
                headline: data.data.portfolio.headline || '',
                bio: data.data.portfolio.bio || '',
                location: data.data.portfolio.location || data.data.address || '',
                yearsExperience: data.data.portfolio.yearsExperience ?? 5,
                propertiesSold: data.data.portfolio.propertiesSold ?? 100,
                successRate: data.data.portfolio.successRate ?? 98,
                specializations: data.data.portfolio.specializations || [],
                website: data.data.portfolio.website || '',
                instagram: data.data.portfolio.instagram || '',
                linkedin: data.data.portfolio.linkedin || '',
                youtube: data.data.portfolio.youtube || '',
                whatsapp: data.data.portfolio.whatsapp || '',
              });
            }
            
            // Set logo preview if logo exists
            if (data.data.logo) {
              setLogoPreview(data.data.logo);
            }

            // Validate URL matches /{name}/{userId}/company-dashboard/{section}
            const expectedUrl = getCompanyDashboardUrl(
              companyNameFromApi,
              authUserId,
              routeSection
            );
            const nameOk = routeUserName
              ? validateCompanySlug(routeUserName, companyNameFromApi)
              : false;
            const idOk = Boolean(routeUserId && authUserId && routeUserId === authUserId);

            if (!nameOk || !idOk || !params.section) {
              navigate(expectedUrl, { replace: true });
              setLoading(false);
              return;
            }

            // URL is valid, load dashboard data
            loadDashboardData();
          } else {
            // API returned success but no data
            console.error('Company data not found in API response');
            setLoading(false);
            message.error('Company information not found. Please contact support.');
          }
        } else if (response.status === 404) {
          // Company not found, try using user name as fallback
          if (user?.name && authUserId) {
            const fallbackCompanyName = user.name;
            setCompanyInfo((prev) => prev || { name: fallbackCompanyName });
            const correctUrl = getCompanyDashboardUrl(fallbackCompanyName, authUserId, routeSection);
            const nameOk = routeUserName
              ? validateCompanySlug(routeUserName, fallbackCompanyName)
              : false;
            const idOk = Boolean(routeUserId && routeUserId === authUserId);
            if (!nameOk || !idOk || !params.section) {
              navigate(correctUrl, { replace: true });
              setLoading(false);
              return;
            }
            loadDashboardData();
          } else {
            console.error('Company not found and no user name available');
            setLoading(false);
            message.error('Company information not found. Please contact support.');
          }
        } else if (response.status === 401) {
          // Unauthorized - token expired or invalid
          console.error('Authentication failed');
          setLoading(false);
          localStorage.removeItem('seahome_token');
          localStorage.removeItem('seahome_user');
          navigate('/login');
          message.error('Your session has expired. Please login again.');
        } else {
          // Other error
          const errorData = await response.json().catch(() => ({}));
          console.error('Error fetching company info:', errorData);
          setLoading(false);
          message.error(errorData.message || 'Failed to load company information. Please try again.');
        }
      } catch (error) {
        console.error('Error fetching company info:', error);
        // Fallback to user name if API fails
        if (user?.name && authUserId) {
          const fallbackCompanyName = user.name;
          setCompanyInfo((prev) => prev || { name: fallbackCompanyName });
          const correctUrl = getCompanyDashboardUrl(fallbackCompanyName, authUserId, routeSection);
          const nameOk = routeUserName
            ? validateCompanySlug(routeUserName, fallbackCompanyName)
            : false;
          const idOk = Boolean(routeUserId && routeUserId === authUserId);
          if (!nameOk || !idOk || !params.section) {
            navigate(correctUrl, { replace: true });
            setLoading(false);
            return;
          }
          loadDashboardData();
        } else {
          setLoading(false);
          message.error('Failed to load company information. Please try again.');
        }
      }
    };

    const isCompanyOrSubAgent = user?.role === 'company' || (user?.role as string) === 'company_agent';
    if (isAuthenticated && isCompanyOrSubAgent) {
      fetchCompanyInfo();
    } else if (!isAuthenticated) {
      setLoading(false);
      navigate('/login');
    } else if (!isCompanyOrSubAgent) {
      setLoading(false);
      message.error('Access denied. Only company accounts can access this dashboard.');
      if (user?.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    }
  }, [isAuthenticated, user, routeUserName, routeUserId, authUserId, navigate]);

  // Check if mobile
  useEffect(() => {
    const checkIsMobile = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile) setSidebarVisible(false);
    };
    
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load properties (using company-specific service)
      try {
        const propertiesResponse = await apartmentService.getCompanyProperties();
        if (propertiesResponse.success) {
          const companyProperties = propertiesResponse.data || [];
          setProperties(companyProperties);
          
          // Calculate stats from properties
          const totalProperties = companyProperties.length;
          const activeProperties = companyProperties.filter((p: any) => p.status === 'active').length;
          const pendingProperties = companyProperties.filter((p: any) => p.status === 'pending').length;
          const totalViews = companyProperties.reduce((sum: number, p: any) => sum + (p.views || 0), 0);
          const totalFavorites = companyProperties.reduce((sum: number, p: any) => sum + (p.favorites || 0), 0);
          
          setStats(prev => ({
            ...prev,
            totalProperties,
            activeProperties,
            pendingProperties,
            totalViews,
            totalFavorites
          }));
        }
      } catch (error) {
        console.error('Error loading properties:', error);
        // Set default values if service is not available
        setProperties([]);
        setStats(prev => ({
          ...prev,
          totalProperties: 0,
          activeProperties: 0,
          pendingProperties: 0,
          totalViews: 0,
          totalFavorites: 0
        }));
      }

      // Load inquiries
      try {
        const inquiriesResponse = await inquiryService.getCompanyInquiries();
        if (inquiriesResponse.success) {
          setInquiries(inquiriesResponse.data || []);
          
          const totalInquiries = inquiriesResponse.data?.length || 0;
          const newInquiries = inquiriesResponse.data?.filter((i: any) => i.status === 'pending').length || 0;
          
          setStats(prev => ({
            ...prev,
            totalInquiries,
            newInquiries
          }));
        }
      } catch (error) {
        console.error('Error loading inquiries:', error);
        // Set default values if service is not available
        setStats(prev => ({
          ...prev,
          totalInquiries: 0,
          newInquiries: 0
        }));
      }

      // Load appointments
      try {
        const appointmentsResponse = await appointmentService.getCompanyAppointments();
        if (appointmentsResponse.success) {
          setAppointments(appointmentsResponse.data || []);
          
          const totalAppointments = appointmentsResponse.data?.length || 0;
          const upcomingAppointments = appointmentsResponse.data?.filter((a: any) => 
            a.status === 'confirmed' && dayjs(a.date).isAfter(dayjs())
          ).length || 0;
          
          setStats(prev => ({
            ...prev,
            totalAppointments,
            upcomingAppointments
          }));
        }
      } catch (error) {
        console.error('Error loading appointments:', error);
        // Set default values if service is not available
        setStats(prev => ({
          ...prev,
          totalAppointments: 0,
          upcomingAppointments: 0
        }));
      }

      // Load visit requests
      try {
        setVisitRequestsLoading(true);
        const visitRequestsResponse = await visitRequestService.getCompanyVisitRequests();
        if (visitRequestsResponse.success) {
          setVisitRequests(visitRequestsResponse.data || []);
        }
      } catch (error) {
        console.error('Error loading visit requests:', error);
        setVisitRequests([]);
      } finally {
        setVisitRequestsLoading(false);
      }

      // Load apartment applications for company properties
      try {
        const applicationsResponse = await apartmentApplicationService.getCompanyApplications();
        if (applicationsResponse.success) {
          setApartmentApplications(applicationsResponse.data || []);
        }
      } catch (error) {
        console.error('Error loading apartment applications:', error);
        setApartmentApplications([]);
      }

      // Load property permission requests
      loadPermissionRequests();

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      // Only show error message if it's a critical error, not if individual services fail
      // Individual services already handle their own errors
    } finally {
      setLoading(false);
    }
  };

  // Categorized sidebar menu items (Spark Pixel Team layout)
  const menuItems = [
    {
      type: 'group' as const,
      label: 'Main Menu',
      children: [
        {
          key: 'overview',
          icon: <DashboardOutlined />,
          label: !canAccessSection('overview')
            ? <Tooltip title="Restricted by company" placement="right"><span>{t('companyDashboard.menu.overview', 'Overview')}</span></Tooltip>
            : t('companyDashboard.menu.overview', 'Overview'),
          disabled: (!isSubAgent && isSettingsIncomplete) || !canAccessSection('overview'),
        },
        {
          key: 'properties',
          icon: <HomeOutlined />,
          label: !canAccessSection('properties')
            ? <Tooltip title="Restricted by company" placement="right"><span>{t('companyDashboard.menu.properties', 'Properties')}</span></Tooltip>
            : t('companyDashboard.menu.properties', 'Properties'),
          disabled: (!isSubAgent && isSettingsIncomplete) || !canAccessSection('properties'),
        },
        {
          key: 'applied-properties',
          icon: <ClockCircleOutlined />,
          label: !canAccessSection('applied-properties')
            ? <Tooltip title="Restricted by company" placement="right"><span>{t('companyDashboard.menu.appliedProperties', 'Applied Properties')}</span></Tooltip>
            : t('companyDashboard.menu.appliedProperties', 'Applied Properties'),
          disabled: (!isSubAgent && isSettingsIncomplete) || !canAccessSection('applied-properties'),
        },
      ],
    },
    {
      type: 'group' as const,
      label: 'Operations',
      children: [
        {
          key: 'property-requests',
          icon: <HomeOutlined />,
          label: !canAccessSection('property-requests')
            ? <Tooltip title="Restricted by company" placement="right"><span>Property Requests</span></Tooltip>
            : 'Property Requests',
          disabled: (!isSubAgent && isSettingsIncomplete) || !canAccessSection('property-requests'),
        },
        {
          key: 'visit-requests',
          icon: <EyeOutlined />,
          label: !canAccessSection('visit-requests')
            ? <Tooltip title="Restricted by company" placement="right"><span>{t('companyDashboard.menu.visitRequests', 'Visit Requests')}</span></Tooltip>
            : t('companyDashboard.menu.visitRequests', 'Visit Requests'),
          disabled: (!isSubAgent && isSettingsIncomplete) || !canAccessSection('visit-requests'),
        },
        {
          key: 'permission-requests',
          icon: <SafetyCertificateOutlined />,
          label: (() => {
            const pendingCount = permissionRequests.filter((r) =>
              r.status === 'pending' && (!isSubAgent || String(r.ownerId) === String(authUserId))
            ).length;
            return (
              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 6 }}>
                <span>Permission Requests</span>
                {pendingCount > 0 && (
                  <span style={{ fontSize: 10.5, fontWeight: 700, padding: '0 7px', lineHeight: '18px', borderRadius: 999, background: '#0b0b0b', color: '#ffffff' }}>
                    {pendingCount}
                  </span>
                )}
              </span>
            );
          })(),
          disabled: (!isSubAgent && isSettingsIncomplete) || !canAccessSection('permission-requests'),
        },
        {
          key: 'sub-agents',
          icon: <UserOutlined />,
          label: isSubAgent
            ? <Tooltip title="Restricted by company (Main Owner Only)" placement="right"><span>Sub-Agents</span></Tooltip>
            : 'Sub-Agents',
          disabled: isSubAgent || isSettingsIncomplete,
        },
      ],
    },
    {
      type: 'group' as const,
      label: 'Finance & Insights',
      children: [
        {
          key: 'billing',
          icon: <CreditCardOutlined />,
          label: <Tooltip title="Coming Soon" placement="right"><span>{t('companyDashboard.menu.billing', 'Billing Informations')}</span></Tooltip>,
          disabled: true,
        },
        {
          key: 'earnings',
          icon: <DollarOutlined />,
          label: <Tooltip title="Coming Soon" placement="right"><span>{t('companyDashboard.menu.earnings', 'Earnings')}</span></Tooltip>,
          disabled: true,
        },
        {
          key: 'analytics',
          icon: <BarChartOutlined />,
          label: <Tooltip title="Coming Soon" placement="right"><span>{t('companyDashboard.menu.analytics', 'Analytics')}</span></Tooltip>,
          disabled: true,
        },
        {
          key: 'usage-limit',
          icon: <StopOutlined />,
          label: <Tooltip title="Coming Soon" placement="right"><span>{t('companyDashboard.menu.usageLimit', 'Usage Limit')}</span></Tooltip>,
          disabled: true,
        },
      ],
    },
    {
      type: 'group' as const,
      label: 'Workspace',
      children: [
        {
          key: 'documents',
          icon: <FolderOutlined />,
          label: <Tooltip title="Coming Soon" placement="right"><span>{t('companyDashboard.menu.documents', 'Digital documents')}</span></Tooltip>,
          disabled: true,
        },
        {
          key: 'settings',
          icon: <SettingOutlined />,
          label: !canAccessSection('settings')
            ? <Tooltip title="Restricted by company" placement="right"><span>{t('companyDashboard.menu.settings', 'Settings')}</span></Tooltip>
            : t('companyDashboard.menu.settings', 'Settings'),
          disabled: !canAccessSection('settings'),
        },
      ],
    },
  ].map((group) => ({
    ...group,
    children: isSubAgent
      ? group.children.filter((item: any) => !item.disabled && canAccessSection(item.key))
      : group.children,
  })).filter((group) => group.children.length > 0);

  const sectionTitleMap: Record<string, string> = {
    overview: t('companyDashboard.menu.overview', 'Overview'),
    properties: t('companyDashboard.menu.properties', 'Properties'),
    'applied-properties': t('companyDashboard.menu.appliedProperties', 'Applied Properties'),
    inquiries: t('companyDashboard.menu.inquiries', 'Inquiries'),
    'property-requests': 'Property Requests',
    appointments: t('companyDashboard.menu.appointments', 'Appointments'),
    'visit-requests': t('companyDashboard.menu.visitRequests', 'Visit Requests'),
    'permission-requests': 'Permission Requests',
    'sub-agents': 'Company Sub-Agents',
    billing: t('companyDashboard.menu.billing', 'Billing Informations'),
    earnings: t('companyDashboard.menu.earnings', 'Earnings'),
    analytics: t('companyDashboard.menu.analytics', 'Analytics'),
    'usage-limit': t('companyDashboard.menu.usageLimit', 'Usage Limit'),
    documents: t('companyDashboard.menu.documents', 'Digital documents'),
    settings: t('companyDashboard.menu.settings', 'Settings'),
  };

  // Removed full-screen blocking loading spinner so sidebar & tabs render instantaneously

  const siteHeaderOffset = 0;

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }} className="company-dashboard">
      {/* Desktop Sidebar */}
      {!isMobile && (
        <Sider
          width={248}
          className="company-dashboard-sidebar"
          style={{
            position: 'fixed',
            height: '100vh',
            left: 0,
            top: 0,
            zIndex: 998,
            overflow: 'hidden',
          }}
        >
          <div className="company-sidebar-brand" onClick={() => goToSection('overview')} style={{ marginBottom: 10 }}>
            <Avatar
              size={36}
              src={getUserAvatarUrl(companyInfo?.logo || user?.avatar)}
              style={{ background: '#111827', color: '#ffffff', fontWeight: 700, flexShrink: 0, borderRadius: 10 }}
            >
              {(companyInfo?.name || user?.name || 'C').charAt(0).toUpperCase()}
            </Avatar>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 10.5, color: '#737373', fontWeight: 600, lineHeight: 1.2, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Company Workspace
              </div>
              <div style={{ fontSize: 13.5, color: '#171717', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {companyInfo?.name || user?.name || 'SeaHomeNet'}
              </div>
              <div style={{ fontSize: 11, color: '#6b7280', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {isSubAgent ? `Sub-Agent · ${user?.name || user?.email}` : (user?.email || 'company@seahomenet.com')}
              </div>
            </div>
          </div>

          <Menu
            mode="inline"
            selectedKeys={[selectedTab]}
            items={menuItems}
            onClick={({ key }) => goToSection(key)}
            style={{ borderRight: 0, fontSize: '13.5px' }}
            theme="light"
            className="company-dashboard-menu"
          />

          <div className="company-sidebar-footer">
            <button type="button" className="company-sidebar-footer-btn" onClick={() => navigate('/')}>
              <HomeOutlined /> Back to Home
            </button>
            <button
              type="button"
              className="company-sidebar-footer-btn company-sidebar-logout-btn"
              onClick={() => {
                logout();
                navigate('/');
              }}
            >
              <LogoutOutlined /> Logout
            </button>
          </div>
        </Sider>
      )}

      {/* Mobile Drawer - Hamburger Menu */}
      <Drawer
        rootClassName="company-mobile-drawer"
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BankOutlined style={{ fontSize: 16, color: '#171717' }} />
            <span style={{ fontSize: 15, fontWeight: 600, color: '#171717' }}>
              {companyInfo?.name || 'Company Workspace'}
            </span>
          </div>
        }
        placement="left"
        onClose={() => setSidebarVisible(false)}
        open={sidebarVisible}
        bodyStyle={{ padding: 0, display: 'flex', flexDirection: 'column' }}
        width={272}
        zIndex={1000}
        closable={true}
        maskClosable={true}
      >
        <Menu
          mode="inline"
          selectedKeys={[selectedTab]}
          items={menuItems}
          onClick={({ key }) => {
            goToSection(key);
            setSidebarVisible(false);
          }}
          style={{ borderRight: 0, fontSize: '13.5px' }}
          theme="light"
          className="company-dashboard-menu"
        />
        <div className="company-sidebar-footer">
          <div className="company-sidebar-footer-actions">
            <button type="button" className="company-sidebar-footer-btn" onClick={() => navigate('/')}>
              <HomeOutlined /> Home
            </button>
            <button
              type="button"
              className="company-sidebar-footer-btn"
              onClick={() => {
                logout();
                navigate('/');
              }}
            >
              <LogoutOutlined /> Logout
            </button>
          </div>
        </div>
      </Drawer>

      <Layout style={{
        marginLeft: isMobile ? 0 : 248,
        padding: 0,
        minHeight: '100vh',
        background: '#f4f5f7',
      }}>
        <div className="cd-sheet-wrap">
          <div className="cd-white-sheet">
            <div className="cd-breadcrumb-bar">
              {/* Left Side: Mobile Menu Toggle + Breadcrumb */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {isMobile && (
                  <Button
                    type="text"
                    icon={sidebarVisible ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                    onClick={() => setSidebarVisible(!sidebarVisible)}
                    style={{ fontSize: 17, color: '#111827' }}
                  />
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5 }}>
                  <span style={{ color: '#6b7280', fontWeight: 500 }}>Dashboard</span>
                  <span style={{ color: '#9ca3af' }}>›</span>
                  <span style={{ color: '#111827', fontWeight: 600 }}>
                    {sectionTitleMap[selectedTab] || 'Overview'}
                  </span>
                </div>
              </div>

              {/* Global Language Switcher (EN / 日本語) */}
              <div style={{ display: 'inline-flex', alignItems: 'center', background: '#f4f5f7', padding: 3, borderRadius: 999, border: '1px solid #e5e7eb' }}>
                <button
                  type="button"
                  onClick={() => handleLanguageChange('en')}
                  style={{
                    height: 26,
                    padding: '0 10px',
                    borderRadius: 999,
                    border: 'none',
                    background: !i18n.language?.startsWith('ja') ? '#111827' : 'transparent',
                    color: !i18n.language?.startsWith('ja') ? '#ffffff' : '#6b7280',
                    fontSize: 11.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => handleLanguageChange('ja')}
                  style={{
                    height: 26,
                    padding: '0 10px',
                    borderRadius: 999,
                    border: 'none',
                    background: i18n.language?.startsWith('ja') ? '#111827' : 'transparent',
                    color: i18n.language?.startsWith('ja') ? '#ffffff' : '#6b7280',
                    fontSize: 11.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  日本語
                </button>
              </div>
            </div>
            <Content className="company-dash-content">
        <div className="company-page">
            <Tabs 
              activeKey={selectedTab} 
              onChange={(key) => goToSection(key)}
              className="company-page-tabs"
              renderTabBar={() => <></>}
            >
              <TabPane tab={t('companyDashboard.tabs.overview', 'Overview')} key="overview">
                {(() => {
                  const activeCount = properties.filter((p: any) => p.status === 'active').length;
                  const draftCount = properties.filter((p: any) => p.status === 'draft').length;
                  const bookingCount = properties.filter((p: any) => p.status === 'booking').length;
                  const totalPortfolioRent = properties.reduce((sum: number, p: any) => sum + (Number(p.rent) || 0), 0);
                  const profileChecks = [
                    Boolean(companyInfo?.name || user?.name),
                    Boolean(companyInfo?.email || user?.email),
                    Boolean(companyInfo?.phone || user?.phone),
                    Boolean(companyInfo?.address),
                    Boolean(companyInfo?.logo),
                    properties.length > 0,
                  ];
                  const profilePct = Math.round((profileChecks.filter(Boolean).length / profileChecks.length) * 100);
                  const companyInitials = String(companyInfo?.name || user?.name || 'SH')
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();
                  const filteredTasks = inquiries.filter((inq: any) => {
                    if (overviewTaskFilter === 'pending') return inq.status !== 'replied' && inq.status !== 'resolved';
                    if (overviewTaskFilter === 'replied') return inq.status === 'replied' || inq.status === 'resolved';
                    return true;
                  });

                  return (
                    <div className="company-page-stack" style={{ gap: 20 }}>
                      {/* Hero Profile & KPI Banner (Editorial Reference Layout) */}
                      <div
                        style={{
                          background: 'linear-gradient(125deg, #ffffff 52%, #f1f5f9 80%, #e0ebf8 100%)',
                          border: '1px solid #eceef2',
                          borderRadius: 20,
                          padding: '22px 24px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 20 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                            <div style={{ position: 'relative', width: 64, height: 64, flexShrink: 0 }}>
                              <Progress
                                type="circle"
                                percent={profilePct}
                                width={64}
                                strokeWidth={6}
                                strokeColor="#111827"
                                trailColor="#e5e7eb"
                                format={() =>
                                  companyInfo?.logo ? (
                                    <img
                                      src={companyInfo.logo}
                                      alt={companyInfo.name || 'Company'}
                                      style={{ width: 46, height: 46, borderRadius: '50%', objectFit: 'cover', display: 'block', margin: '0 auto' }}
                                    />
                                  ) : (
                                    <span style={{ fontSize: 18, fontWeight: 700, color: '#111827' }}>{companyInitials}</span>
                                  )
                                }
                              />
                            </div>
                            <div>
                              <div style={{ fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 2 }}>
                                {companyInfo?.name || user?.name || 'Company Profile'} • {companyInfo?.email || user?.email}
                              </div>
                              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                                <span style={{ fontSize: 28, fontWeight: 800, color: '#111827', lineHeight: 1 }}>{profilePct}%</span>
                                <span style={{ fontSize: 12.5, color: '#6b7280' }}>
                                  {profilePct === 100 ? 'Profile complete' : 'Complete your company profile & logo to boost listing visibility'}
                                </span>
                              </div>
                            </div>
                          </div>

                          <Space wrap>
                            <Button
                              type="primary"
                              style={{ borderRadius: 999, height: 38, padding: '0 18px', fontWeight: 600 }}
                              onClick={() => goToSection('settings')}
                            >
                              Update Profile
                            </Button>
                            <Button
                              style={{ borderRadius: 999, height: 38, padding: '0 18px', fontWeight: 600 }}
                              onClick={() => {
                                const slug = companyInfo?.name ? companyNameToSlug(companyInfo.name) : '';
                                navigate(slug ? `/${slug}/list-property` : '/list-property');
                              }}
                            >
                              + Add Property
                            </Button>
                          </Space>
                        </div>

                        {/* 4 Inner Stat Cards */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: 12 }}>
                          <div style={{ background: 'rgba(255,255,255,0.92)', border: '1px solid #eceef2', borderRadius: 14, padding: '14px 16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: '#6b7280', fontWeight: 500 }}>
                              <HomeOutlined /> Total Properties
                            </div>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 8 }}>
                              <span style={{ fontSize: 24, fontWeight: 800, color: '#111827' }}>{properties.length}</span>
                              <span style={{ fontSize: 11.5, color: '#15803d', fontWeight: 600 }}>{activeCount} active</span>
                            </div>
                          </div>

                          <div style={{ background: 'rgba(255,255,255,0.92)', border: '1px solid #eceef2', borderRadius: 14, padding: '14px 16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: '#6b7280', fontWeight: 500 }}>
                              <FileTextOutlined /> Drafts &amp; Bookings
                            </div>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 8 }}>
                              <span style={{ fontSize: 24, fontWeight: 800, color: '#111827' }}>{draftCount}</span>
                              <span style={{ fontSize: 11.5, color: '#6b7280', fontWeight: 500 }}>drafts • {bookingCount} booking</span>
                            </div>
                          </div>

                          <div style={{ background: 'rgba(255,255,255,0.92)', border: '1px solid #eceef2', borderRadius: 14, padding: '14px 16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: '#6b7280', fontWeight: 500 }}>
                              <CalendarOutlined /> Inquiries &amp; Visits
                            </div>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 8 }}>
                              <span style={{ fontSize: 24, fontWeight: 800, color: '#111827' }}>{inquiries.length + appointments.length}</span>
                              <span style={{ fontSize: 11.5, color: '#6b7280', fontWeight: 500 }}>{stats.newInquiries} new</span>
                            </div>
                          </div>

                          <div style={{ background: 'rgba(255,255,255,0.92)', border: '1px solid #eceef2', borderRadius: 14, padding: '14px 16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: '#6b7280', fontWeight: 500 }}>
                              <DollarOutlined /> Portfolio Rent Value
                            </div>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 8 }}>
                              <span style={{ fontSize: 22, fontWeight: 800, color: '#111827' }}>¥{totalPortfolioRent.toLocaleString()}</span>
                              <span style={{ fontSize: 11.5, color: '#6b7280' }}>/mo</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Recent Properties Card Strip */}
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: 15.5, fontWeight: 700, color: '#111827' }}>Your Properties</span>
                            <span style={{ padding: '2px 9px', borderRadius: 999, background: '#111827', color: '#ffffff', fontSize: 11.5, fontWeight: 700 }}>
                              {properties.length}
                            </span>
                          </div>
                          <Button type="link" style={{ color: '#111827', fontWeight: 600 }} onClick={() => goToSection('properties')}>
                            View All →
                          </Button>
                        </div>

                        {properties.length === 0 ? (
                          <div style={{ background: '#ffffff', border: '1px dashed #d1d5db', borderRadius: 16, padding: 28, textAlign: 'center', color: '#6b7280' }}>
                            No properties listed yet. Click <strong>+ Add Property</strong> to publish your first residence.
                          </div>
                        ) : (
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 290px), 1fr))', gap: 14 }}>
                            {properties.slice(0, 3).map((prop: any) => {
                              const cur = prop.currency || 'JPY';
                              const pfx = cur === 'JPY' ? '¥' : `${cur} `;
                              return (
                                <div
                                  key={prop._id}
                                  onClick={() => { setPreviewImageIdx(0); setPreviewProperty(prop); }}
                                  style={{
                                    background: '#ffffff',
                                    border: '1px solid #eceef2',
                                    borderRadius: 16,
                                    padding: 16,
                                    cursor: 'pointer',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 12,
                                  }}
                                >
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                                      <Avatar
                                        shape="square"
                                        size={44}
                                        src={prop.images?.[0]}
                                        icon={<HomeOutlined />}
                                        style={{ borderRadius: 10, flexShrink: 0, background: '#f4f5f7', color: '#111827' }}
                                      />
                                      <div style={{ minWidth: 0 }}>
                                        <div style={{ fontSize: 14.5, fontWeight: 700, color: '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                          {prop.title}
                                        </div>
                                        <div style={{ fontSize: 12, color: '#6b7280', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                          {prop.type || 'Property'} • {prop.countryCode || 'JP'}
                                        </div>
                                      </div>
                                    </div>
                                    <span
                                      style={{
                                        padding: '3px 9px',
                                        borderRadius: 999,
                                        fontSize: 11,
                                        fontWeight: 600,
                                        background: prop.status === 'active' ? '#ecfdf5' : prop.status === 'booking' ? '#fffbeb' : '#f4f5f7',
                                        color: prop.status === 'active' ? '#15803d' : prop.status === 'booking' ? '#b45309' : '#374151',
                                        textTransform: 'capitalize',
                                        flexShrink: 0,
                                      }}
                                    >
                                      {prop.status || 'active'}
                                    </span>
                                  </div>

                                  <div style={{ fontSize: 12.5, color: '#4b5563', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {[prop.propertyAddress, prop.location].filter(Boolean).join(' • ') || 'Location not set'}
                                  </div>

                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid #f3f4f6', fontSize: 12.5 }}>
                                    <div>
                                      <div style={{ fontSize: 11, color: '#9ca3af' }}>Monthly Rent</div>
                                      <strong style={{ color: '#111827' }}>{pfx}{Number(prop.rent || 0).toLocaleString()}</strong>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                      <div style={{ fontSize: 11, color: '#9ca3af' }}>Specs</div>
                                      <strong style={{ color: '#111827' }}>{prop.layout || '—'} • {prop.area || prop.size || 0}㎡</strong>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Bottom 2-Column Split: Active Listings Table + Recent Inquiries/Tasks */}
                      <Row gutter={[16, 16]}>
                        <Col xs={24} lg={15}>
                          <div style={{ background: '#ffffff', border: '1px solid #eceef2', borderRadius: 16, padding: '16px 18px', height: '100%' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span style={{ fontSize: 15, fontWeight: 700, color: '#111827' }}>Active Listings &amp; Drafts</span>
                                <span style={{ padding: '2px 8px', borderRadius: 999, background: '#111827', color: '#ffffff', fontSize: 11, fontWeight: 700 }}>
                                  {properties.length}
                                </span>
                              </div>
                            </div>
                            <Table
                              dataSource={properties.slice(0, 6)}
                              rowKey="_id"
                              columns={[
                                {
                                  title: 'Property',
                                  key: 'property',
                                  render: (record: any) => (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                      <Avatar size={34} shape="square" src={record.images?.[0]} icon={<HomeOutlined />} style={{ borderRadius: 8, background: '#f4f5f7', color: '#111827' }} />
                                      <div>
                                        <div style={{ fontWeight: 600, color: '#111827', fontSize: 13 }}>{record.title}</div>
                                        <div style={{ fontSize: 11.5, color: '#6b7280' }}>{record.layout || '—'} • {record.area || record.size || 0}㎡</div>
                                      </div>
                                    </div>
                                  ),
                                },
                                {
                                  title: 'Country',
                                  dataIndex: 'countryCode',
                                  key: 'countryCode',
                                  render: (c: string) => <span style={{ fontSize: 12.5, color: '#374151', fontWeight: 500 }}>{c || 'JP'}</span>,
                                },
                                {
                                  title: 'Rent',
                                  key: 'rent',
                                  render: (record: any) => {
                                    const pfx = (record.currency || 'JPY') === 'JPY' ? '¥' : `${record.currency} `;
                                    return <strong style={{ color: '#111827' }}>{pfx}{Number(record.rent || 0).toLocaleString()}</strong>;
                                  },
                                },
                                {
                                  title: 'Status',
                                  dataIndex: 'status',
                                  key: 'status',
                                  render: (status: string) => (
                                    <span
                                      style={{
                                        padding: '3px 10px',
                                        borderRadius: 999,
                                        fontSize: 11,
                                        fontWeight: 600,
                                        background: status === 'active' ? '#ecfdf5' : status === 'booking' ? '#fffbeb' : '#f4f5f7',
                                        color: status === 'active' ? '#15803d' : status === 'booking' ? '#b45309' : '#374151',
                                        textTransform: 'uppercase',
                                      }}
                                    >
                                      {status || 'active'}
                                    </span>
                                  ),
                                },
                              ]}
                              pagination={false}
                              size="small"
                            />
                          </div>
                        </Col>

                        <Col xs={24} lg={9}>
                          <div style={{ background: '#ffffff', border: '1px solid #eceef2', borderRadius: 16, padding: '16px 18px', height: '100%' }}>
                            <div style={{ fontSize: 15, fontWeight: 700, color: '#111827', marginBottom: 12 }}>
                              Recent Inquiries &amp; Activity
                            </div>
                            <div style={{ display: 'flex', background: '#f4f5f7', padding: 3, borderRadius: 10, marginBottom: 14 }}>
                              {(['all', 'pending', 'replied'] as const).map((tab) => (
                                <button
                                  key={tab}
                                  type="button"
                                  onClick={() => setOverviewTaskFilter(tab)}
                                  style={{
                                    flex: 1,
                                    height: 28,
                                    borderRadius: 8,
                                    border: 'none',
                                    background: overviewTaskFilter === tab ? '#ffffff' : 'transparent',
                                    color: overviewTaskFilter === tab ? '#111827' : '#6b7280',
                                    fontSize: 12,
                                    fontWeight: overviewTaskFilter === tab ? 600 : 500,
                                    cursor: 'pointer',
                                    textTransform: 'capitalize',
                                  }}
                                >
                                  {tab}
                                </button>
                              ))}
                            </div>

                            {filteredTasks.length === 0 ? (
                              <div style={{ padding: '24px 12px', textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>
                                No inquiries in this view yet.
                              </div>
                            ) : (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                {filteredTasks.slice(0, 5).map((inq: any) => (
                                  <div
                                    key={inq._id}
                                    onClick={() => goToSection('inquiries')}
                                    style={{
                                      padding: '10px 12px',
                                      borderRadius: 12,
                                      border: '1px solid #f1f2f4',
                                      background: '#fafafa',
                                      cursor: 'pointer',
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      gap: 8,
                                    }}
                                  >
                                    <div style={{ minWidth: 0 }}>
                                      <div style={{ fontSize: 13, fontWeight: 600, color: '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {inq.subject || inq.message || 'Property Inquiry'}
                                      </div>
                                      <div style={{ fontSize: 11.5, color: '#6b7280' }}>
                                        {inq.userName || inq.userEmail || 'User'}
                                      </div>
                                    </div>
                                    <span style={{ padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 600, background: inq.status === 'replied' ? '#ecfdf5' : '#fffbeb', color: inq.status === 'replied' ? '#15803d' : '#b45309' }}>
                                      {inq.status || 'new'}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </Col>
                      </Row>
                    </div>
                  );
                })()}
              </TabPane>

              <TabPane tab={t('companyDashboard.tabs.properties', 'Properties')} key="properties">
                <div className="company-page-panel">
                  <CompanySectionHeader
                    icon={<HomeOutlined />}
                    title="Property Management"
                    subtitle={`${properties.length} properties`}
                    iconBg="linear-gradient(135deg, #2563eb, #0ea5e9)"
                    extra={
                      <Space wrap>
                        <div style={{ display: 'inline-flex', background: '#f4f5f7', padding: 3, borderRadius: 8, border: '1px solid #e5e7eb' }}>
                          <button
                            type="button"
                            onClick={() => setPropertiesViewMode('cards')}
                            style={{
                              height: 28,
                              padding: '0 10px',
                              borderRadius: 6,
                              border: 'none',
                              background: propertiesViewMode === 'cards' ? '#ffffff' : 'transparent',
                              color: '#111827',
                              fontSize: 12,
                              fontWeight: propertiesViewMode === 'cards' ? 600 : 500,
                              cursor: 'pointer',
                            }}
                          >
                            Cards
                          </button>
                          <button
                            type="button"
                            onClick={() => setPropertiesViewMode('table')}
                            style={{
                              height: 28,
                              padding: '0 10px',
                              borderRadius: 6,
                              border: 'none',
                              background: propertiesViewMode === 'table' ? '#ffffff' : 'transparent',
                              color: '#111827',
                              fontSize: 12,
                              fontWeight: propertiesViewMode === 'table' ? 600 : 500,
                              cursor: 'pointer',
                            }}
                          >
                            Table
                          </button>
                        </div>
                        <Button
                          type="primary"
                          icon={<PlusOutlined />}
                          onClick={() => {
                            if (companyInfo?.name) {
                              const slug = companyNameToSlug(companyInfo.name);
                              navigate(`/${slug}/list-property`);
                            } else {
                              navigate('/list-property');
                            }
                          }}
                        >
                          Add Property
                        </Button>
                      </Space>
                    }
                  />
                  <div className="company-page-section-body company-page-table-wrap">
                {(() => {
                  const propTypes = Array.from(new Set(properties.map((p: any) => String(p.type || '').trim()).filter(Boolean)));
                  const filteredProperties = properties
                    .filter((p: any) => {
                      const q = propSearch.trim().toLowerCase();
                      if (q) {
                        const hay = `${p.title || ''} ${p.location || ''} ${p.propertyAddress || ''} ${p.type || ''} ${p.layout || ''} ${p.submittedBy?.name || ''}`.toLowerCase();
                        if (!hay.includes(q)) return false;
                      }
                      if (propStatusFilter && String(p.status || 'active') !== propStatusFilter) return false;
                      if (propTypeFilter && String(p.type || '').toLowerCase() !== propTypeFilter.toLowerCase()) return false;
                      if (propPurposeFilter && String(p.listingPurpose || 'rent').toLowerCase() !== propPurposeFilter.toLowerCase()) return false;
                      if (propAddedByFilter === 'company' && p.submittedBy?.role === 'company_agent') return false;
                      if (propAddedByFilter === 'sub_agent' && p.submittedBy?.role !== 'company_agent') return false;
                      if (propAddedByFilter === 'mine' && String(p.submittedBy?.userId || '') !== String(authUserId)) return false;
                      return true;
                    })
                    .sort((a: any, b: any) => {
                      if (propSort === 'price_asc') return Number(a.rent || 0) - Number(b.rent || 0);
                      if (propSort === 'price_desc') return Number(b.rent || 0) - Number(a.rent || 0);
                      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
                    });
                  const safePropPage = Math.min(propPage, Math.max(1, Math.ceil(filteredProperties.length / propPageSize)));
                  const paginatedProperties = filteredProperties.slice((safePropPage - 1) * propPageSize, safePropPage * propPageSize);
                  const hasPropFilters = Boolean(propSearch.trim() || propStatusFilter || propTypeFilter || propPurposeFilter || propAddedByFilter || propSort !== 'newest');

                  return (
                    <>
                      {/* Properties Full Filter Bar */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 16, padding: '12px 14px', borderRadius: 14, background: '#fafafa', border: '1px solid #eceef2' }}>
                        <Input
                          allowClear
                          prefix={<SearchOutlined style={{ color: '#737373' }} />}
                          placeholder="Search title, address, layout, creator..."
                          value={propSearch}
                          onChange={(e) => { setPropSearch(e.target.value); setPropPage(1); }}
                          style={{ flex: '1 1 220px', borderRadius: 10 }}
                        />
                        <Select
                          allowClear
                          placeholder="Status"
                          value={propStatusFilter}
                          onChange={(v) => { setPropStatusFilter(v); setPropPage(1); }}
                          style={{ width: 130 }}
                          options={[
                            { value: 'active', label: 'Active' },
                            { value: 'booking', label: 'Booking' },
                            { value: 'sold', label: 'Sold' },
                            { value: 'inactive', label: 'Inactive' },
                            { value: 'draft', label: 'Draft' },
                          ]}
                        />
                        <Select
                          allowClear
                          placeholder="Type"
                          value={propTypeFilter}
                          onChange={(v) => { setPropTypeFilter(v); setPropPage(1); }}
                          style={{ width: 130 }}
                          options={propTypes.map((t) => ({ value: t, label: t }))}
                        />
                        <Select
                          allowClear
                          placeholder="Purpose"
                          value={propPurposeFilter}
                          onChange={(v) => { setPropPurposeFilter(v); setPropPage(1); }}
                          style={{ width: 120 }}
                          options={[
                            { value: 'rent', label: 'Rent' },
                            { value: 'sale', label: 'Sale' },
                          ]}
                        />
                        <Select
                          allowClear
                          placeholder="Added By"
                          value={propAddedByFilter}
                          onChange={(v) => { setPropAddedByFilter(v); setPropPage(1); }}
                          style={{ width: 140 }}
                          options={[
                            { value: 'company', label: 'Company' },
                            { value: 'sub_agent', label: 'Sub-Agents' },
                            ...(isSubAgent ? [{ value: 'mine', label: 'Added by Me' }] : []),
                          ]}
                        />
                        <Select
                          value={propSort}
                          onChange={(v) => { setPropSort(v); setPropPage(1); }}
                          style={{ width: 145 }}
                          options={[
                            { value: 'newest', label: 'Sort: Newest' },
                            { value: 'price_asc', label: 'Price: Low → High' },
                            { value: 'price_desc', label: 'Price: High → Low' },
                          ]}
                        />
                        {hasPropFilters && (
                          <Button
                            size="small"
                            onClick={() => {
                              setPropSearch('');
                              setPropStatusFilter(undefined);
                              setPropTypeFilter(undefined);
                              setPropPurposeFilter(undefined);
                              setPropAddedByFilter(undefined);
                              setPropSort('newest');
                              setPropPage(1);
                            }}
                            style={{ borderRadius: 999 }}
                          >
                            Clear
                          </Button>
                        )}
                      </div>

                {propertiesViewMode === 'cards' ? (
                  filteredProperties.length === 0 ? (
                    <Empty description={properties.length === 0 ? 'No properties yet' : 'No properties match your filters'} style={{ padding: '48px 0' }} />
                  ) : (
                    <>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 290px), 1fr))', gap: 16, alignItems: 'start' }}>
                      {paginatedProperties.map((record: any) => {
                        const cardCurrency = record.currency || 'JPY';
                        const cardPrefix = cardCurrency === 'JPY' ? '¥' : `${cardCurrency} `;
                        const cardPurpose = (record.listingPurpose || 'rent').replace('_', ' ').toUpperCase();
                        const propAccess = getSubAgentPropertyAccess(record);
                        return (
                          <div
                            key={record._id}
                            style={{
                              border: '1px solid #eceef2',
                              borderRadius: 16,
                              overflow: 'hidden',
                              background: '#ffffff',
                              display: 'flex',
                              flexDirection: 'column',
                            }}
                          >
                            <div style={{ position: 'relative', height: 174, background: '#f4f4f5' }}>
                              {record.images?.[0] ? (
                                <img
                                  src={record.images[0]}
                                  alt={record.title}
                                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                />
                              ) : (
                                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a3a3a3', fontSize: 28 }}>
                                  <HomeOutlined />
                                </div>
                              )}
                              <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 5,
                                    height: 24,
                                    padding: '0 10px',
                                    borderRadius: 999,
                                    fontSize: 10.5,
                                    fontWeight: 700,
                                    letterSpacing: '0.03em',
                                    background: '#ffffff',
                                    color: record.status === 'active' ? '#15803d' : record.status === 'booking' ? '#b45309' : '#374151',
                                    border: '1px solid rgba(0,0,0,0.08)',
                                  }}
                                >
                                  <span
                                    style={{
                                      width: 6,
                                      height: 6,
                                      borderRadius: '50%',
                                      background: record.status === 'active' ? '#16a34a' : record.status === 'booking' ? '#d97706' : '#6b7280',
                                    }}
                                  />
                                  {String(record.status || 'active').toUpperCase()}
                                </span>
                                {companyInfo?.logo && (
                                  <span
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: 5,
                                      height: 24,
                                      padding: '0 8px 0 3px',
                                      borderRadius: 999,
                                      background: '#ffffff',
                                      border: '1px solid rgba(0,0,0,0.08)',
                                      fontSize: 10.5,
                                      fontWeight: 600,
                                      color: '#111827',
                                    }}
                                  >
                                    <img src={companyInfo.logo} alt={companyInfo.name || 'Company'} style={{ width: 18, height: 18, borderRadius: '50%', objectFit: 'cover' }} />
                                    <span>{companyInfo.name || user?.name}</span>
                                  </span>
                                )}
                              </div>
                              {record.status === 'draft' && (() => {
                                const expMs = record.draftExpiresAt
                                  ? new Date(record.draftExpiresAt).getTime()
                                  : (record.updatedAt ? new Date(record.updatedAt).getTime() + 48 * 60 * 60 * 1000 : Date.now() + 48 * 60 * 60 * 1000);
                                const remMs = Math.max(0, expMs - Date.now());
                                const h = Math.floor(remMs / (1000 * 60 * 60));
                                const m = Math.floor((remMs % (1000 * 60 * 60)) / (1000 * 60));
                                return (
                                  <span style={{ position: 'absolute', bottom: 8, left: 10, background: 'rgba(17,24,39,0.82)', color: '#fef3c7', fontSize: 10.5, fontWeight: 600, padding: '3px 9px', borderRadius: 999 }}>
                                    ⏳ Deletes in {h}h {m}m
                                  </span>
                                );
                              })()}
                              {Array.isArray(record.images) && record.images.length > 0 && (
                                <span style={{ position: 'absolute', bottom: 8, right: 10, background: 'rgba(17,17,17,0.75)', color: '#ffffff', fontSize: 11, padding: '2px 8px', borderRadius: 999 }}>
                                  {record.images.length} photo{record.images.length > 1 ? 's' : ''}
                                </span>
                              )}
                            </div>
                            <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                              <div>
                                <div style={{ fontSize: 15.5, fontWeight: 600, color: '#111827' }}>{record.title}</div>
                                <div style={{ fontSize: 12.5, color: '#6b7280', marginTop: 2 }}>
                                  {[record.location, record.propertyAddress, record.region, record.postalCode].filter(Boolean).join(' • ')}
                                </div>
                              </div>

                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: 11.5, color: '#171717' }}>
                                {record.type && (
                                  <span style={{ padding: '2px 8px', borderRadius: 999, background: '#f5f5f5', border: '1px solid #e5e5e5', textTransform: 'capitalize' }}>
                                    <strong>Type:</strong> {record.type}
                                  </span>
                                )}
                                <span style={{ padding: '2px 8px', borderRadius: 999, background: '#f5f5f5', border: '1px solid #e5e5e5' }}>
                                  <strong>Bedrooms:</strong> {record.bedrooms ?? 0}
                                </span>
                                {record.bathrooms !== undefined && (
                                  <span style={{ padding: '2px 8px', borderRadius: 999, background: '#f5f5f5', border: '1px solid #e5e5e5' }}>
                                    <strong>Bathrooms:</strong> {record.bathrooms}
                                  </span>
                                )}
                                <span style={{ padding: '2px 8px', borderRadius: 999, background: '#f5f5f5', border: '1px solid #e5e5e5' }}>
                                  <strong>Area:</strong> {record.area ?? record.size ?? 0} {record.areaUnit || 'sqm'}
                                </span>
                                {record.layout && (
                                  <span style={{ padding: '2px 8px', borderRadius: 999, background: '#f5f5f5', border: '1px solid #e5e5e5' }}>
                                    <strong>Layout:</strong> {record.layout}
                                  </span>
                                )}
                              </div>

                              <div style={{ fontSize: 16.5, fontWeight: 700, color: '#111827', marginTop: 2 }}>
                                {cardPrefix}{Number(record.rent || 0).toLocaleString()}
                                {record.listingPurpose !== 'sale' && (
                                  <span style={{ fontSize: 12, fontWeight: 400, color: '#6b7280' }}>
                                    {' '}/ {record.billingPeriod || 'month'}
                                  </span>
                                )}
                              </div>

                              {record.submittedBy?.name && (
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
                                  <span
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: 5,
                                      fontSize: 11,
                                      fontWeight: 600,
                                      padding: '3px 9px',
                                      borderRadius: 999,
                                      background: record.submittedBy.role === 'company_agent' ? '#eff6ff' : '#f4f4f5',
                                      border: record.submittedBy.role === 'company_agent' ? '1px solid #bfdbfe' : '1px solid #e4e4e7',
                                      color: record.submittedBy.role === 'company_agent' ? '#1d4ed8' : '#27272a',
                                    }}
                                  >
                                    <UserOutlined style={{ fontSize: 10 }} />
                                    <span>
                                      Added by: {record.submittedBy.role === 'company_agent' ? 'Sub-Agent' : 'Company'} · {record.submittedBy.name}
                                    </span>
                                  </span>
                                </div>
                              )}

                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 4 }}>
                                <span style={{ fontSize: 12, fontWeight: 500, color: '#6b7280' }}>Status</span>
                                {(() => {
                                  const missingForPublish = record.status === 'draft' ? getMissingDraftFields(record) : [];
                                  const isIncompleteDraft = record.status === 'draft' && missingForPublish.length > 0;
                                  return (
                                    <Tooltip
                                      title={
                                        !propAccess.canEdit
                                          ? 'Request edit permission from the property creator or company owner to change status'
                                          : isIncompleteDraft
                                          ? `Complete required fields (${missingForPublish.join(', ')}) to publish`
                                          : ''
                                      }
                                    >
                                      <Select
                                        size="small"
                                        disabled={!propAccess.canEdit}
                                        value={record.status || 'active'}
                                        style={{ width: 126 }}
                                        onChange={async (nextStatus: any) => {
                                          if (isIncompleteDraft && nextStatus !== 'draft') {
                                            message.warning(`Complete all required fields before publishing: ${missingForPublish.join(', ')}`);
                                            return;
                                          }
                                          try {
                                            await apartmentService.updateApartment(record._id, { status: nextStatus });
                                            message.success(`Status updated to ${nextStatus}`);
                                            const notifyEmail = companyInfo?.email || record.contactEmail || user?.email;
                                            const subAgentOwnerEmail =
                                              record.submittedBy?.role === 'company_agent' ? record.submittedBy?.email : '';
                                            if (notifyEmail) {
                                              frontendMailService.sendPropertyNotificationEmail({
                                                to: notifyEmail,
                                                userName: companyInfo?.name || user?.name,
                                                action: 'updated',
                                                apartment: { ...record, status: nextStatus },
                                              }).catch(() => {});
                                              if (subAgentOwnerEmail && subAgentOwnerEmail.toLowerCase() !== notifyEmail.toLowerCase()) {
                                                frontendMailService.sendPropertyNotificationEmail({
                                                  to: subAgentOwnerEmail,
                                                  userName: record.submittedBy?.name || 'Sub-Agent',
                                                  action: 'updated',
                                                  apartment: { ...record, status: nextStatus },
                                                }).catch(() => {});
                                              }
                                              if (isSubAgent) {
                                                frontendMailService.sendSubAgentActivityEmail({
                                                  companyEmail: notifyEmail,
                                                  companyName: companyInfo?.name,
                                                  subAgentName: user?.name || 'Sub-Agent',
                                                  subAgentEmail: user?.email,
                                                  section: 'Property',
                                                  action: `Status Updated to ${String(nextStatus).toUpperCase()}`,
                                                  recordTitle: record.title || 'Property',
                                                }).catch(() => {});
                                              }
                                            }
                                            loadDashboardData();
                                          } catch {
                                            message.error('Failed to update status');
                                          }
                                        }}
                                      >
                                        {isIncompleteDraft ? (
                                          <Select.Option value="draft">● Draft</Select.Option>
                                        ) : (
                                          <>
                                            <Select.Option value="active">● Active</Select.Option>
                                            <Select.Option value="booking">● Booking</Select.Option>
                                            <Select.Option value="sold">● Sold</Select.Option>
                                            <Select.Option value="inactive">● Inactive</Select.Option>
                                            <Select.Option value="draft">● Draft</Select.Option>
                                          </>
                                        )}
                                      </Select>
                                    </Tooltip>
                                  );
                                })()}
                              </div>

                              {Array.isArray((record as any).units) && (record as any).units.length > 0 && (
                                <div
                                  style={{
                                    marginTop: 8,
                                    padding: '8px 10px',
                                    borderRadius: 10,
                                    background: '#f9fafb',
                                    border: '1px solid #f3f4f6',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 6,
                                  }}
                                >
                                  <span style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                    Units / Rooms ({(record as any).units.filter((u: any) => !u.status || u.status === 'active').length}/{(record as any).units.length} Available)
                                  </span>
                                  {(record as any).units.map((unit: any, uIdx: number) => {
                                    const uStatus = unit.status || 'active';
                                    return (
                                      <div
                                        key={`${unit.unitNumber}-${uIdx}`}
                                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}
                                      >
                                        <span style={{ fontSize: 12, fontWeight: 600, color: uStatus === 'sold' || uStatus === 'rented' ? '#9ca3af' : '#111827', textDecoration: uStatus === 'sold' || uStatus === 'rented' ? 'line-through' : 'none' }}>
                                          Room {unit.unitNumber}
                                        </span>
                                        <Select
                                          size="small"
                                          value={uStatus}
                                          style={{ width: 108 }}
                                          onChange={async (nextUnitStatus: string) => {
                                            try {
                                              const updatedUnits = (record as any).units.map((u: any, idx: number) =>
                                                idx === uIdx ? { ...u, status: nextUnitStatus } : u
                                              );
                                              const allSold = updatedUnits.every(
                                                (u: any) => u.status === 'sold' || u.status === 'rented'
                                              );
                                              const nextListingStatus = allSold
                                                ? 'sold'
                                                : record.status === 'sold'
                                                ? 'active'
                                                : record.status || 'active';
                                              await apartmentService.updateApartment(record._id, {
                                                units: updatedUnits,
                                                status: nextListingStatus,
                                              } as any);
                                              message.success(
                                                allSold
                                                  ? `Room ${unit.unitNumber} marked ${nextUnitStatus}. All units sold — listing disabled.`
                                                  : `Room ${unit.unitNumber} updated to ${nextUnitStatus}`
                                              );
                                              loadDashboardData();
                                            } catch {
                                              message.error('Failed to update unit status');
                                            }
                                          }}
                                        >
                                          <Select.Option value="active">Available</Select.Option>
                                          <Select.Option value="booking">Booking</Select.Option>
                                          <Select.Option value="sold">Sold Out</Select.Option>
                                          <Select.Option value="rented">Rented</Select.Option>
                                        </Select>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}

                              <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 10, borderTop: '1px solid #f3f4f6' }}>
                                <Button
                                  size="small"
                                  type="primary"
                                  style={{ flex: 1, borderRadius: 999, height: 32 }}
                                  onClick={() => {
                                    setPreviewImageIdx(0);
                                    setPreviewProperty(record);
                                  }}
                                >
                                  View
                                </Button>
                                {propAccess.canEdit ? (
                                  <Button
                                    size="small"
                                    style={{ flex: 1, borderRadius: 999, height: 32 }}
                                    onClick={() => {
                                      const editUrl = companyInfo?.name
                                        ? `/${companyNameToSlug(companyInfo.name)}/list-property?edit=${record._id}`
                                        : `/list-property?edit=${record._id}`;
                                      navigate(editUrl);
                                    }}
                                  >
                                    Edit
                                  </Button>
                                ) : propAccess.pendingReq ? (
                                  <Button
                                    size="small"
                                    disabled
                                    style={{ flex: 1, borderRadius: 999, height: 32, fontSize: 11 }}
                                  >
                                    Pending
                                  </Button>
                                ) : (
                                  <Button
                                    size="small"
                                    icon={<LockOutlined />}
                                    style={{ flex: 1, borderRadius: 999, height: 32, fontSize: 11.5 }}
                                    onClick={() => openPermissionRequestModal(record, 'edit')}
                                  >
                                    Req Edit
                                  </Button>
                                )}
                                {propAccess.canDelete ? (
                                  <Popconfirm
                                    title="Delete this property?"
                                    description="Are you sure you want to permanently delete this property?"
                                    okText="Yes"
                                    cancelText="No"
                                    okButtonProps={{ danger: true }}
                                    onConfirm={async () => {
                                      try {
                                        await apartmentService.deleteApartment(record._id);
                                        message.success('Property deleted successfully');
                                        const notifyEmail = companyInfo?.email || record.contactEmail || user?.email;
                                        const subAgentOwnerEmail =
                                          record.submittedBy?.role === 'company_agent' ? record.submittedBy?.email : '';
                                        if (notifyEmail) {
                                          frontendMailService.sendPropertyNotificationEmail({
                                            to: notifyEmail,
                                            userName: companyInfo?.name || user?.name,
                                            action: 'deleted',
                                            apartment: record,
                                          }).catch(() => {});
                                          if (subAgentOwnerEmail && subAgentOwnerEmail.toLowerCase() !== notifyEmail.toLowerCase()) {
                                            frontendMailService.sendPropertyNotificationEmail({
                                              to: subAgentOwnerEmail,
                                              userName: record.submittedBy?.name || 'Sub-Agent',
                                              action: 'deleted',
                                              apartment: record,
                                            }).catch(() => {});
                                          }
                                          if (isSubAgent) {
                                            frontendMailService.sendSubAgentActivityEmail({
                                              companyEmail: notifyEmail,
                                              companyName: companyInfo?.name,
                                              subAgentName: user?.name || 'Sub-Agent',
                                              subAgentEmail: user?.email,
                                              section: 'Property',
                                              action: 'Deleted',
                                              recordTitle: record.title || 'Property',
                                            }).catch(() => {});
                                          }
                                        }
                                        loadDashboardData();
                                      } catch (err: any) {
                                        message.error(err?.response?.data?.message || 'Failed to delete property');
                                      }
                                    }}
                                  >
                                    <Button size="small" danger style={{ borderRadius: 999, height: 32 }}>
                                      Delete
                                    </Button>
                                  </Popconfirm>
                                ) : propAccess.pendingReq ? null : (
                                  <Button
                                    size="small"
                                    danger
                                    icon={<LockOutlined />}
                                    style={{ borderRadius: 999, height: 32, fontSize: 11.5 }}
                                    onClick={() => openPermissionRequestModal(record, 'delete')}
                                  >
                                    Req Del
                                  </Button>
                                )}
                              </div>

                              {!isSubAgent && (
                                <div style={{ marginTop: 6 }}>
                                  {record.facebookPostId && !String(record.facebookPostId).startsWith('PUBLISHING_IN_PROGRESS') ? (
                                    <Button
                                      size="small"
                                      block
                                      icon={<FacebookFilled />}
                                      onClick={() => openFacebookUploadModal(record)}
                                      style={{
                                        borderRadius: 999,
                                        height: 32,
                                        fontWeight: 600,
                                        fontSize: 12,
                                        background: '#ecfdf5',
                                        borderColor: '#6ee7b7',
                                        color: '#065f46',
                                      }}
                                    >
                                      Posted on Facebook ✓
                                    </Button>
                                  ) : (
                                    <Tooltip title={record.status === 'draft' ? 'Activate this draft property before uploading to Facebook' : 'Publish this property to the SeaHomeNet Facebook Page'}>
                                      <Button
                                        size="small"
                                        block
                                        disabled={record.status === 'draft'}
                                        icon={<FacebookFilled />}
                                        onClick={() => openFacebookUploadModal(record)}
                                        style={{
                                          borderRadius: 999,
                                          height: 32,
                                          fontWeight: 600,
                                          fontSize: 12,
                                          background: record.status === 'draft' ? '#f3f4f6' : '#1877F2',
                                          borderColor: record.status === 'draft' ? '#e5e7eb' : '#1877F2',
                                          color: record.status === 'draft' ? '#9ca3af' : '#ffffff',
                                        }}
                                      >
                                        Facebook Upload
                                      </Button>
                                    </Tooltip>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {filteredProperties.length > propPageSize && (
                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
                        <Pagination
                          current={safePropPage}
                          pageSize={propPageSize}
                          total={filteredProperties.length}
                          showSizeChanger
                          pageSizeOptions={['6', '9', '12', '24']}
                          showTotal={(total, range) => `${range[0]}–${range[1]} of ${total} properties`}
                          onChange={(page, size) => {
                            setPropPage(page);
                            setPropPageSize(size);
                          }}
                        />
                      </div>
                    )}
                    </>
                  )
                ) : (
                <Table
                  dataSource={filteredProperties}
                  columns={[
    {
      title: 'Property',
                      key: 'property',
                      render: (record: PropertyData) => (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Avatar 
                            size="small" 
                            src={record.images?.[0]}
                            icon={<HomeOutlined />}
                          />
                          <div>
                            <div style={{ fontWeight: 500 }}>{record.title}</div>
                            <div style={{ fontSize: '12px', color: '#666' }}>
                              {record.layout} • {record.size}㎡
                            </div>
                          </div>
                        </div>
                      ),
                    },
                    {
                      title: 'Location',
                      dataIndex: 'location',
                      key: 'location',
                      render: (location: string) => (
        <div>
                          <EnvironmentOutlined style={{ marginRight: 4, color: '#666' }} />
                          {location}
        </div>
                      ),
                    },
                    {
                      title: 'Rent',
                      dataIndex: 'rent',
                      key: 'rent',
                      render: (rent: number) => (
                        <div style={{ fontWeight: 500, color: '#1890ff' }}>
                          ¥{rent.toLocaleString()}
                        </div>
                      ),
    },
    {
      title: t('companyDashboard.properties.status', 'Status'),
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
                        <Tag color={status === 'active' ? 'green' : status === 'pending' ? 'orange' : 'red'}>
                          {status.toUpperCase()}
        </Tag>
                      ),
                    },
                    {
                      title: t('companyDashboard.properties.actions', 'Actions'),
                      key: 'actions',
                      render: (record: PropertyData) => (
                        <Space wrap>
                          <Tooltip title="View Details">
                            <Button 
                              type="text" 
                              icon={<EyeOutlined />} 
                              onClick={() => navigate(`/property/${record._id}`)}
                            />
                          </Tooltip>
                          {!isSubAgent && (
                            <Tooltip title={record.facebookPostId && !String(record.facebookPostId).startsWith('PUBLISHING_IN_PROGRESS') ? 'Posted on Facebook — View Details' : 'Facebook Upload'}>
                              <Button
                                size="small"
                                icon={<FacebookFilled />}
                                disabled={String(record.status) === 'draft'}
                                onClick={() => openFacebookUploadModal(record)}
                                style={{
                                  borderRadius: 999,
                                  fontWeight: 600,
                                  fontSize: 11.5,
                                  background: record.facebookPostId && !String(record.facebookPostId).startsWith('PUBLISHING_IN_PROGRESS') ? '#ecfdf5' : '#1877F2',
                                  borderColor: record.facebookPostId && !String(record.facebookPostId).startsWith('PUBLISHING_IN_PROGRESS') ? '#6ee7b7' : '#1877F2',
                                  color: record.facebookPostId && !String(record.facebookPostId).startsWith('PUBLISHING_IN_PROGRESS') ? '#065f46' : '#ffffff',
                                }}
                              >
                                {record.facebookPostId && !String(record.facebookPostId).startsWith('PUBLISHING_IN_PROGRESS') ? 'Posted' : 'FB Upload'}
                              </Button>
                            </Tooltip>
                          )}
                          <Tooltip title="Edit Property">
                            <Button 
                              type="text" 
                              icon={<EditOutlined />} 
                              onClick={() => navigate(`/edit-property/${record._id}`)}
                            />
                          </Tooltip>
                          <Tooltip title="Delete Property">
                            <Button 
                              type="text" 
                              danger 
                              icon={<DeleteOutlined />}
                              onClick={() => {
                                Modal.confirm({
                                  title: 'Delete Property',
                                  content: 'Are you sure you want to delete this property? This action cannot be undone.',
                                  okText: 'Delete',
                                  okType: 'danger',
                                  onOk: async () => {
                                    try {
                                      // Note: This would need a delete property service
                                      // For now, just show success message
                                      message.success('Property deleted successfully');
                                      loadDashboardData();
                                    } catch (error) {
                                      message.error('Failed to delete property');
                                    }
                                  }
                                });
                              }}
                            />
                          </Tooltip>
                        </Space>
                      ),
                    },
                  ]}
                  rowKey="_id"
                  pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} properties`,
                  }}
                />
                )}
                    </>
                  );
                })()}
                                </div>
                </div>
</TabPane>

              <TabPane tab={t('companyDashboard.tabs.appliedProperties', 'Applied Properties')} key="applied-properties">
                <div className="company-page-panel" style={{ padding: 24 }}>
                  <AppliedPropertiesPanel mode="company" />
                </div>
              </TabPane>

              <TabPane tab="Property Requests" key="property-requests">
                <div className="company-page-panel" style={{ padding: 24 }}>
                  <PropertyRequestsPanel mode="company" />
                </div>
              </TabPane>



              <TabPane tab={t('companyDashboard.tabs.visitRequests', 'Visit Requests')} key="visit-requests">
                <div className="company-page-panel" style={{ padding: 24 }}>
                  <VisitRequestsPanel mode="company" />
                </div>
              </TabPane>

              <TabPane tab="Permission Requests" key="permission-requests">
                <div className="company-page-panel" style={{ padding: 24 }}>
                  <PropertyPermissionRequestsPanel
                    requests={permissionRequests}
                    loading={permissionRequestsLoading}
                    currentUserId={authUserId}
                    isMainCompanyOwner={!isSubAgent}
                    onRefresh={loadPermissionRequests}
                  />
                </div>
              </TabPane>

              {!isSubAgent && (
                <TabPane tab="Sub-Agents" key="sub-agents">
                  <div className="company-page-panel" style={{ padding: 24 }}>
                    <CompanyAgentsPanel />
                  </div>
                </TabPane>
              )}


              <TabPane tab={t('companyDashboard.tabs.analytics', 'Analytics')} key="analytics">
                <div className="company-page-panel">
                  <CompanySectionHeader
                    icon={<BarChartOutlined />}
                    title="Analytics"
                    subtitle="Performance metrics and insights"
                    iconBg="linear-gradient(135deg, #2563eb, #4f46e5)"
                  />
                  <div className="company-page-section-body">
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
                    <Card title={t('companyDashboard.analytics.propertyPerformance', 'Property Performance')}>
                      <div style={{ textAlign: 'center', padding: '40px 0' }}>
                        <BarChartOutlined style={{ fontSize: 48, color: '#1890ff', marginBottom: 16 }} />
                        <Title level={4}>{t('companyDashboard.analytics.analyticsDashboard', 'Analytics Dashboard')}</Title>
                        <Text type="secondary">
                          {t('companyDashboard.analytics.description', 'Detailed analytics and performance metrics coming soon')}
                        </Text>
                      </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
                    <Card title={t('companyDashboard.analytics.revenueOverview', 'Revenue Overview')}>
                      <div style={{ textAlign: 'center', padding: '40px 0' }}>
                        <DollarOutlined style={{ fontSize: 48, color: '#52c41a', marginBottom: 16 }} />
                        <Title level={4}>{t('companyDashboard.analytics.revenueTracking', 'Revenue Tracking')}</Title>
                        <Text type="secondary">
                          {t('companyDashboard.analytics.revenueDescription', 'Revenue and financial analytics coming soon')}
                        </Text>
                      </div>
                    </Card>
              </Col>
            </Row>
                                </div>
                </div>
</TabPane>

              <TabPane tab={t('companyDashboard.tabs.billing', 'Billing Informations')} key="billing">
                <div className="company-page-panel">
                  <CompanySectionHeader
                    icon={<CreditCardOutlined />}
                    title="Billing Informations"
                    subtitle="Subscription and payment details"
                    iconBg="linear-gradient(135deg, #f97316, #ea580c)"
                  />
                  <div className="company-page-section-body">
                    {isSettingsIncomplete && (
                      <div
                        style={{
                          marginBottom: 20,
                          padding: '16px 20px',
                          borderRadius: 14,
                          background: '#fff7ed',
                          border: '1px solid #fed7aa',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                        }}
                      >
                        <div style={{ fontSize: 14.5, fontWeight: 700, color: '#9a3412' }}>
                          Complete Your Company Profile &amp; Portfolio Settings to Unlock the Dashboard
                        </div>
                        <div style={{ fontSize: 13, color: '#7c2d12' }}>
                          Please fill in and save all required details below before accessing Overview, Properties, and other dashboard tabs:
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
                          {missingSettingsFields.map((field) => (
                            <span
                              key={field}
                              style={{
                                padding: '3px 10px',
                                borderRadius: 999,
                                background: '#ffedd5',
                                border: '1px solid #fdba74',
                                color: '#9a3412',
                                fontSize: 12,
                                fontWeight: 600,
                              }}
                            >
                              • {field}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                <Row gutter={[16, 16]}>
                  <Col xs={24} lg={16}>
                    <Card title={
                      <Space>
                        <CreditCardOutlined style={{ color: '#722ed1' }} />
                        <span>Billing Information</span>
                      </Space>
                    }>
                      <div style={{ textAlign: 'center', padding: '40px 0' }}>
                        <CreditCardOutlined style={{ fontSize: 48, color: '#722ed1', marginBottom: 16 }} />
                        <Title level={4}>Billing & Payment Information</Title>
                        <Text type="secondary">
                          Manage your billing details, payment methods, and subscription information.
                        </Text>
                        <div style={{ marginTop: 24 }}>
                          <Button type="primary" icon={<CreditCardOutlined />}>
                            Update Payment Method
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </Col>
                  <Col xs={24} lg={8}>
                    <Card title="Current Plan">
                      <div style={{ textAlign: 'center', padding: '20px 0' }}>
                        <Title level={3} style={{ color: '#1890ff' }}>Premium</Title>
                        <Text type="secondary">Active Subscription</Text>
                        <div style={{ marginTop: 16 }}>
                          <Text strong>Next Billing Date:</Text>
                          <div style={{ marginTop: 8 }}>
                            <Text>January 15, 2025</Text>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </Col>
                </Row>
                                </div>
                </div>
</TabPane>

              <TabPane tab={t('companyDashboard.tabs.earnings', 'Earnings')} key="earnings">
                <div className="company-page-panel">
                  <CompanySectionHeader
                    icon={<DollarOutlined />}
                    title="Earnings"
                    subtitle="Revenue and payout overview"
                    iconBg="linear-gradient(135deg, #22c55e, #16a34a)"
                  />
                  <div className="company-page-section-body">
                    {isSettingsIncomplete && (
                      <div
                        style={{
                          marginBottom: 20,
                          padding: '16px 20px',
                          borderRadius: 14,
                          background: '#fff7ed',
                          border: '1px solid #fed7aa',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                        }}
                      >
                        <div style={{ fontSize: 14.5, fontWeight: 700, color: '#9a3412' }}>
                          Complete Your Company Profile &amp; Portfolio Settings to Unlock the Dashboard
                        </div>
                        <div style={{ fontSize: 13, color: '#7c2d12' }}>
                          Please fill in and save all required details below before accessing Overview, Properties, and other dashboard tabs:
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
                          {missingSettingsFields.map((field) => (
                            <span
                              key={field}
                              style={{
                                padding: '3px 10px',
                                borderRadius: 999,
                                background: '#ffedd5',
                                border: '1px solid #fdba74',
                                color: '#9a3412',
                                fontSize: 12,
                                fontWeight: 600,
                              }}
                            >
                              • {field}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                <Row gutter={[16, 16]}>
                  <Col xs={24} sm={12} md={8}>
                    <Card>
                      <Statistic
                        title="Total Earnings"
                        value={stats.totalRevenue}
                        prefix={<DollarOutlined />}
                        valueStyle={{ color: '#52c41a' }}
                        precision={2}
                      />
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} md={8}>
                    <Card>
                      <Statistic
                        title="This Month"
                        value={stats.monthlyRevenue}
                        prefix={<DollarOutlined />}
                        valueStyle={{ color: '#1890ff' }}
                        precision={2}
                      />
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} md={8}>
                    <Card>
                      <Statistic
                        title="Pending Payments"
                        value={0}
                        prefix={<DollarOutlined />}
                        valueStyle={{ color: '#faad14' }}
                        precision={2}
                      />
                    </Card>
                  </Col>
                  <Col xs={24}>
                    <Card title={
                      <Space>
                        <DollarOutlined style={{ color: '#52c41a' }} />
                        <span>Earnings Overview</span>
                      </Space>
                    }>
                      <div style={{ textAlign: 'center', padding: '40px 0' }}>
                        <BarChartOutlined style={{ fontSize: 48, color: '#52c41a', marginBottom: 16 }} />
                        <Title level={4}>Earnings Dashboard</Title>
                        <Text type="secondary">
                          Detailed earnings reports and payment history coming soon.
                        </Text>
                      </div>
                    </Card>
                  </Col>
                </Row>
                                </div>
                </div>
</TabPane>

              <TabPane tab={t('companyDashboard.tabs.usageLimit', 'Usage Limit')} key="usage-limit">
                <div className="company-page-panel">
                  <CompanySectionHeader
                    icon={<StopOutlined />}
                    title="Usage Limit"
                    subtitle="Plan limits and current usage"
                    iconBg="linear-gradient(135deg, #ef4444, #dc2626)"
                  />
                  <div className="company-page-section-body">
                    {isSettingsIncomplete && (
                      <div
                        style={{
                          marginBottom: 20,
                          padding: '16px 20px',
                          borderRadius: 14,
                          background: '#fff7ed',
                          border: '1px solid #fed7aa',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                        }}
                      >
                        <div style={{ fontSize: 14.5, fontWeight: 700, color: '#9a3412' }}>
                          Complete Your Company Profile &amp; Portfolio Settings to Unlock the Dashboard
                        </div>
                        <div style={{ fontSize: 13, color: '#7c2d12' }}>
                          Please fill in and save all required details below before accessing Overview, Properties, and other dashboard tabs:
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
                          {missingSettingsFields.map((field) => (
                            <span
                              key={field}
                              style={{
                                padding: '3px 10px',
                                borderRadius: 999,
                                background: '#ffedd5',
                                border: '1px solid #fdba74',
                                color: '#9a3412',
                                fontSize: 12,
                                fontWeight: 600,
                              }}
                            >
                              • {field}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                <Row gutter={[16, 16]}>
                  <Col xs={24} lg={12}>
                    <Card title={
                      <Space>
                        <StopOutlined style={{ color: '#faad14' }} />
                        <span>Usage Limits</span>
                      </Space>
                    }>
                      <div style={{ marginBottom: 24 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                          <Text strong>Properties Listed</Text>
                          <Text>{stats.totalProperties} / Unlimited</Text>
                        </div>
                        <Progress 
                          percent={stats.totalProperties > 0 ? Math.min((stats.totalProperties / 100) * 100, 100) : 0} 
                          status="active"
                        />
                      </div>
                      <div style={{ marginBottom: 24 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                          <Text strong>Monthly Inquiries</Text>
                          <Text>{stats.newInquiries} / Unlimited</Text>
                        </div>
                        <Progress 
                          percent={stats.newInquiries > 0 ? Math.min((stats.newInquiries / 100) * 100, 100) : 0} 
                          status="active"
                        />
                      </div>
                      <div style={{ marginBottom: 24 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                          <Text strong>Storage Used</Text>
                          <Text>2.5 GB / 10 GB</Text>
                        </div>
                        <Progress 
                          percent={25} 
                          status="active"
                        />
                      </div>
                    </Card>
                  </Col>
                  <Col xs={24} lg={12}>
                    <Card title="Plan Details">
                      <List
                        dataSource={[
                          { label: 'Plan Type', value: 'Premium' },
                          { label: 'Properties Limit', value: 'Unlimited' },
                          { label: 'Storage', value: '10 GB' },
                          { label: 'Support', value: 'Priority' },
                        ]}
                        renderItem={(item) => (
                          <List.Item>
                            <List.Item.Meta
                              title={item.label}
                              description={item.value}
                            />
                          </List.Item>
                        )}
                      />
                      <div style={{ marginTop: 24 }}>
                        <Button type="primary" block>
                          Upgrade Plan
                        </Button>
                      </div>
                    </Card>
                  </Col>
                </Row>
                                </div>
                </div>
</TabPane>

              <TabPane tab={t('companyDashboard.tabs.documents', 'Digital documents')} key="documents">
                <div className="company-page-panel">
                  <CompanySectionHeader
                    icon={<FolderOutlined />}
                    title={t('companyDashboard.documents.title', 'Digital documents')}
                    subtitle={t(
                      'companyDashboard.documents.description',
                      'Create Room Information and Invoice documents manually, save templates, add logo and digital stamp.'
                    )}
                    iconBg="linear-gradient(135deg, #64748b, #475569)"
                  />
                  <div className="company-page-section-body">
                    <CompanyDigitalDocuments
                      userId={authUserId || routeUserId || 'company'}
                      companyName={companyInfo?.name || user?.name || routeUserName}
                    />
                  </div>
                </div>
              </TabPane>

              <TabPane tab={t('companyDashboard.tabs.settings', 'Settings')} key="settings">
                <div className="company-page-panel">
                  <CompanySectionHeader
                    icon={<SettingOutlined />}
                    title="Settings"
                    subtitle="Company profile and preferences"
                    iconBg="linear-gradient(135deg, #334155, #0f172a)"
                  />
                  <div className="company-page-section-body">
                    {isSettingsIncomplete && (
                      <div
                        style={{
                          marginBottom: 20,
                          padding: '16px 20px',
                          borderRadius: 14,
                          background: '#fff7ed',
                          border: '1px solid #fed7aa',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                        }}
                      >
                        <div style={{ fontSize: 14.5, fontWeight: 700, color: '#9a3412' }}>
                          Complete Your Company Profile &amp; Portfolio Settings to Unlock the Dashboard
                        </div>
                        <div style={{ fontSize: 13, color: '#7c2d12' }}>
                          Please fill in and save all required details below before accessing Overview, Properties, and other dashboard tabs:
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
                          {missingSettingsFields.map((field) => (
                            <span
                              key={field}
                              style={{
                                padding: '3px 10px',
                                borderRadius: 999,
                                background: '#ffedd5',
                                border: '1px solid #fdba74',
                                color: '#9a3412',
                                fontSize: 12,
                                fontWeight: 600,
                              }}
                            >
                              • {field}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                <Row gutter={[16, 16]}>
                  <Col xs={24} lg={12}>
                    <Card title="Company Profile">
                      <Form 
                        form={profileForm}
                        layout="vertical"
                        initialValues={{
                          companyName: user?.name || '',
                          email: user?.email || '',
                          phone: user?.phone || '',
                          address: '',
                          logo: '',
                          supportedLanguages: []
                        }}
                        onFinish={async (values) => {
                          try {
                            setUpdatingProfile(true);
                            const token = localStorage.getItem('seahome_token');
                            
                            // Handle logo upload if file is selected
                            let logoUrl = values.logo || '';
                            if (logoFile) {
                              // Upload logo file to Azure
                              const formData = new FormData();
                              formData.append('logo', logoFile);
                              
                              try {
                                const uploadResponse = await fetch(`${API_BASE_URL}/companies/upload-logo`, {
                                  method: 'POST',
                                  headers: {
                                    'Authorization': `Bearer ${token}`
                                  },
                                  body: formData
                                });
                                
                                if (uploadResponse.ok) {
                                  const uploadData = await uploadResponse.json();
                                  if (uploadData.success && uploadData.data?.url) {
                                    logoUrl = uploadData.data.url;
                                  }
                                } else {
                                  message.warning('Logo upload failed, but profile will be updated with existing logo URL if provided.');
                                }
                              } catch (uploadError) {
                                console.error('Logo upload error:', uploadError);
                                message.warning('Logo upload failed, but profile will be updated with existing logo URL if provided.');
                              }
                            }
                            
                            const response = await fetch(`${API_BASE_URL}/companies/my-company`, {
                              method: 'PUT',
                              headers: {
                                'Authorization': `Bearer ${token}`,
                                'Content-Type': 'application/json'
                              },
                              body: JSON.stringify({
                                name: values.companyName,
                                phone: values.phone,
                                address: values.address,
                                country: values.country === 'Other' ? (values.customCountry || '').trim() : (values.country || '').trim(),
                                logo: logoUrl,
                                supportedLanguages: values.supportedLanguages || []
                              })
                            });

                            if (response.ok) {
                              const data = await response.json();
                              if (data.success) {
                                message.success('Company profile updated successfully!');
                                setCompanyInfo((prev) => ({
                                  ...(prev || { name: '' }),
                                  name: values.companyName || prev?.name || '',
                                  phone: values.phone ?? prev?.phone,
                                  address: values.address ?? prev?.address,
                                  country: (values.country === 'Other' ? (values.customCountry || '').trim() : (values.country || '').trim()) || prev?.country,
                                  logo: logoUrl || prev?.logo,
                                  supportedLanguages: Array.isArray(values.supportedLanguages)
                                    ? values.supportedLanguages
                                    : prev?.supportedLanguages || [],
                                }));
                                if (logoUrl) {
                                  setLogoPreview(logoUrl);
                                  updateUser({ avatar: logoUrl });
                                }
                                setLogoFile(null);
                                // Update company info state if name changed
                                if (values.companyName && values.companyName !== companyInfo?.name) {
                                  setCompanyInfo((prev) => ({
                                    ...(prev || { name: values.companyName }),
                                    name: values.companyName,
                                  }));
                                  // Redirect to new URL if company name changed
                                  const newUrl = getCompanyDashboardUrl(values.companyName, authUserId, selectedTab);
                                  navigate(newUrl, { replace: true });
                                }
                                // Refresh dashboard data
                                loadDashboardData();
                              } else {
                                message.error(data.message || 'Failed to update profile');
                              }
                            } else {
                              const errorData = await response.json().catch(() => ({}));
                              message.error(errorData.message || 'Failed to update profile');
                            }
                          } catch (error) {
                            console.error('Error updating company profile:', error);
                            message.error('Failed to update company profile. Please try again.');
                          } finally {
                            setUpdatingProfile(false);
                          }
                        }}
                      >
                        <Form.Item 
                          name="companyName"
                          label="Company Name"
                          rules={[{ required: true, message: 'Please enter company name' }]}
                        >
                          <Input placeholder="Enter company name" />
                        </Form.Item>
                        <Form.Item 
                          name="email"
                          label="Email"
                        >
                          <Input disabled placeholder="Email cannot be changed" />
                        </Form.Item>
                        <Form.Item 
                          name="phone"
                          label="Phone"
                        >
                          <Input placeholder="Enter phone number" />
                        </Form.Item>
                        <Form.Item
                          name="country"
                          label="Country"
                          rules={[{ required: true, message: 'Please select your country' }]}
                        >
                          <Select
                            showSearch
                            allowClear
                            placeholder="Select country"
                            options={[
                              'Sri Lanka', 'Japan', 'India', 'Nepal', 'Bangladesh', 'Vietnam', 'Philippines',
                              'Indonesia', 'China', 'South Korea', 'United States', 'United Kingdom',
                              'Australia', 'Canada', 'Germany', 'France', 'Malaysia', 'Thailand', 'Singapore', 'UAE', 'Other',
                            ].map((c) => ({ value: c, label: c }))}
                          />
                        </Form.Item>
                        <Form.Item noStyle shouldUpdate={(prev, cur) => prev.country !== cur.country}>
                          {({ getFieldValue }) =>
                            getFieldValue('country') === 'Other' ? (
                              <Form.Item name="customCountry" label="Custom Country">
                                <Input placeholder="Type your country name..." />
                              </Form.Item>
                            ) : null
                          }
                        </Form.Item>
                        <Form.Item 
                          name="address"
                          label="Address"
                        >
                          <Input.TextArea rows={3} placeholder="Enter company address" />
                        </Form.Item>
                        
                        <Form.Item 
                          name="logo"
                          label="Company Logo"
                          tooltip="Upload your company logo. Supported formats: JPG, PNG, GIF. Maximum size: 5MB."
                        >
                          <div>
                            <Upload
                              name="logo"
                              listType="picture-card"
                              showUploadList={false}
                              beforeUpload={(file) => {
                                const isImage = file.type.startsWith('image/');
                                if (!isImage) {
                                  message.error('You can only upload image files!');
                                  return false;
                                }
                                const isLt5M = file.size / 1024 / 1024 < 5;
                                if (!isLt5M) {
                                  message.error('Image must be smaller than 5MB!');
                                  return false;
                                }
                                setLogoFile(file);
                                const reader = new FileReader();
                                reader.onload = (e) => {
                                  setLogoPreview(e.target?.result as string);
                                };
                                reader.readAsDataURL(file);
                                return false; // Prevent auto upload
                              }}
                              accept="image/*"
                              maxCount={1}
                            >
                              {logoPreview ? (
                                <div style={{ position: 'relative', width: 96, height: 96, borderRadius: 10, overflow: 'hidden' }}>
                                  <img src={logoPreview} alt="Company logo" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                                  <button
                                    type="button"
                                    title="Remove logo"
                                    style={{
                                      position: 'absolute',
                                      top: 4,
                                      right: 4,
                                      width: 22,
                                      height: 22,
                                      borderRadius: '50%',
                                      border: 'none',
                                      background: 'rgba(17, 24, 39, 0.8)',
                                      color: '#ffffff',
                                      cursor: 'pointer',
                                      fontSize: 13,
                                      lineHeight: '22px',
                                      textAlign: 'center',
                                      padding: 0,
                                    }}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setLogoPreview(null);
                                      setLogoFile(null);
                                      profileForm.setFieldsValue({ logo: '' });
                                    }}
                                  >
                                    ×
                                  </button>
                                </div>
                              ) : (
                                <div>
                                  <UploadOutlined style={{ fontSize: 22, color: '#111827' }} />
                                  <div style={{ marginTop: 8, color: '#6b7280', fontSize: 12 }}>Upload Logo</div>
                                </div>
                              )}
                            </Upload>
                            {logoPreview && (
                              <div style={{ marginTop: 8 }}>
                                <Text type="secondary" style={{ fontSize: '12px' }}>
                                  Preview: Your logo will be displayed on your company profile
                                </Text>
                              </div>
                            )}
                          </div>
                        </Form.Item>
                        
                        <Form.Item 
                          name="supportedLanguages"
                          label="Supported Languages"
                          tooltip="Select the languages your company can communicate in with clients"
                        >
                          <Select
                            mode="multiple"
                            placeholder="Select supported languages"
                            allowClear
                            style={{ width: '100%' }}
                          >
                            <Select.Option value="English">English</Select.Option>
                            <Select.Option value="日本語">日本語 (Japanese)</Select.Option>
                            <Select.Option value="한국어">한국어 (Korean)</Select.Option>
                            <Select.Option value="中文">中文 (Chinese)</Select.Option>
                            <Select.Option value="Français">Français (French)</Select.Option>
                            <Select.Option value="Español">Español (Spanish)</Select.Option>
                            <Select.Option value="Deutsch">Deutsch (German)</Select.Option>
                            <Select.Option value="ไทย">ไทย (Thai)</Select.Option>
                            <Select.Option value="Tiếng Việt">Tiếng Việt (Vietnamese)</Select.Option>
                            <Select.Option value="Português">Português (Portuguese)</Select.Option>
                            <Select.Option value="Italiano">Italiano (Italian)</Select.Option>
                            <Select.Option value="Русский">Русский (Russian)</Select.Option>
                            <Select.Option value="සිංහල (Sinhala)">සිංහල (Sinhala)</Select.Option>
                            <Select.Option value="မြန်မာဘာသာစကား (Burmese)">မြန်မာဘာသာစကား (Burmese)</Select.Option>
                            <Select.Option value="Tagalog (Filipino)">Tagalog (Filipino)</Select.Option>
                          </Select>
                        </Form.Item>
                        
                        <Button type="primary" htmlType="submit" loading={updatingProfile}>
                          Update Profile
                        </Button>
                      </Form>
                    </Card>

                    {(user?.role === 'company' || (isSubAgent && canAccessSection('settings'))) && (
                      <Card
                        title="Company Portfolio Details"
                        style={{ marginTop: 16 }}
                        extra={
                          <Button
                            size="small"
                            onClick={() => navigate(`/agent/${(user as any)?.parentCompanyId || (user as any)?._id || (user as any)?.id}`)}
                          >
                            View Public Portfolio ↗
                          </Button>
                        }
                      >
                        <Form form={portfolioForm} layout="vertical" onFinish={handleSavePortfolio}>
                          <Form.Item name="headline" label="Portfolio Headline / Tagline">
                            <Input placeholder="e.g. Curated Residences & Global Real Estate" />
                          </Form.Item>
                          <Form.Item name="bio" label="About Your Company">
                            <Input.TextArea rows={3} placeholder="Tell tenants and investors about your company, mission, and expertise..." />
                          </Form.Item>
                          <Row gutter={12}>
                            <Col xs={24} sm={12}>
                              <Form.Item name="location" label="Headquarters / City">
                                <Input placeholder="e.g. New York, USA" />
                              </Form.Item>
                            </Col>
                            <Col xs={24} sm={12}>
                              <Form.Item name="website" label="Website URL">
                                <Input placeholder="https://yourcompany.com" />
                              </Form.Item>
                            </Col>
                          </Row>
                          <Row gutter={12}>
                            <Col xs={8}>
                              <Form.Item name="yearsExperience" label="Years Exp.">
                                <Input type="number" min={0} placeholder="5" />
                              </Form.Item>
                            </Col>
                            <Col xs={8}>
                              <Form.Item name="propertiesSold" label="Placed / Sold">
                                <Input type="number" min={0} placeholder="100" />
                              </Form.Item>
                            </Col>
                            <Col xs={8}>
                              <Form.Item name="successRate" label="Success (%)">
                                <Input type="number" min={0} max={100} placeholder="98" />
                              </Form.Item>
                            </Col>
                          </Row>
                          <Form.Item name="specializations" label="Specializations & Services">
                            <Select mode="tags" placeholder="Select or type specializations">
                              <Select.Option value="Residential Rentals">Residential Rentals</Select.Option>
                              <Select.Option value="Luxury Apartments">Luxury Apartments</Select.Option>
                              <Select.Option value="International Relocation">International Relocation</Select.Option>
                              <Select.Option value="Commercial Real Estate">Commercial Real Estate</Select.Option>
                              <Select.Option value="Short Stay & Villas">Short Stay &amp; Villas</Select.Option>
                              <Select.Option value="Property Management">Property Management</Select.Option>
                            </Select>
                          </Form.Item>
                          <Row gutter={12}>
                            <Col xs={24} sm={12}>
                              <Form.Item name="instagram" label="Instagram URL (Optional)">
                                <Input placeholder="https://instagram.com/..." />
                              </Form.Item>
                            </Col>
                            <Col xs={24} sm={12}>
                              <Form.Item name="linkedin" label="LinkedIn URL (Optional)">
                                <Input placeholder="https://linkedin.com/in/..." />
                              </Form.Item>
                            </Col>
                            <Col xs={24} sm={12}>
                              <Form.Item name="youtube" label="YouTube URL (Optional)">
                                <Input placeholder="https://youtube.com/..." />
                              </Form.Item>
                            </Col>
                            <Col xs={24} sm={12}>
                              <Form.Item name="whatsapp" label="WhatsApp Number / Link (Optional)">
                                <Input placeholder="+1 (555) 123-4567" />
                              </Form.Item>
                            </Col>
                          </Row>
                          <Button type="primary" htmlType="submit" loading={savingPortfolio}>
                            Save Portfolio Details
                          </Button>
                        </Form>
                      </Card>
                    )}
                  </Col>
                  <Col xs={24} lg={12}>
          <Card title="Change Password">
            <Form form={passwordForm} layout="vertical" onFinish={handleChangePassword}>
              <Form.Item
                name="currentPassword"
                label="Current Password"
                rules={[{ required: true, message: 'Please enter your current password' }]}
              >
                <Input.Password placeholder="Enter current password" />
              </Form.Item>
              <Form.Item
                name="newPassword"
                label="New Password"
                rules={[
                  { required: true, message: 'Please enter a new password' },
                  { min: 8, message: 'Password must be at least 8 characters' },
                ]}
              >
                <Input.Password placeholder="Minimum 8 characters (letters & numbers)" />
              </Form.Item>
              <Form.Item
                name="confirmPassword"
                label="Confirm New Password"
                dependencies={['newPassword']}
                rules={[
                  { required: true, message: 'Please confirm your new password' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('newPassword') === value) return Promise.resolve();
                      return Promise.reject(new Error('Passwords do not match'));
                    },
                  }),
                ]}
              >
                <Input.Password placeholder="Re-enter new password" />
              </Form.Item>
              <Button type="primary" htmlType="submit" loading={changingPassword}>
                Update Password
              </Button>
            </Form>
          </Card>

          <Card title="Language & Session Security" style={{ marginTop: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>Website Language</div>
                  <div style={{ fontSize: 12, color: '#6b7280' }}>Switch interface between English and Japanese</div>
                </div>
                <Space>
                  <Button
                    type={!i18n.language?.startsWith('ja') ? 'primary' : 'default'}
                    size="small"
                    onClick={() => handleLanguageChange('en')}
                  >
                    English
                  </Button>
                  <Button
                    type={i18n.language?.startsWith('ja') ? 'primary' : 'default'}
                    size="small"
                    onClick={() => handleLanguageChange('ja')}
                  >
                    日本語
                  </Button>
                </Space>
              </div>
              <div style={{ borderTop: '1px solid #f1f2f4', paddingTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>Active Sessions</div>
                  <div style={{ fontSize: 12, color: '#6b7280' }}>Revoke tokens and sign out from all devices</div>
                </div>
                <Popconfirm
                  title="Sign out from all devices?"
                  okText="Yes"
                  cancelText="No"
                  okButtonProps={{ danger: true }}
                  onConfirm={handleLogoutAllDevices}
                >
                  <Button danger size="small">Log Out All Devices</Button>
                </Popconfirm>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
                                </div>
                </div>
</TabPane>
            </Tabs>
        </div>

        {/* Reply to Inquiry Modal */}
        <Modal
          title="Reply to Inquiry"
          open={inquiryModalVisible}
          onCancel={() => {
            setInquiryModalVisible(false);
            setSelectedInquiry(null);
            replyForm.resetFields();
          }}
          footer={null}
          width={600}
        >
          {selectedInquiry && (
    <div>
              <Alert
                message="Inquiry Details"
                description={
                  <div>
                    <p><strong>From:</strong> {selectedInquiry.userName} ({selectedInquiry.userEmail})</p>
                    <p><strong>Property:</strong> {selectedInquiry.apartmentTitle}</p>
                    <p><strong>Message:</strong> {selectedInquiry.message}</p>
    </div>
                }
                type="info"
                style={{ marginBottom: 16 }}
              />
              <Form form={replyForm} onFinish={async (values) => {
                try {
                  if (selectedInquiry) {
                    await inquiryService.replyToInquiry(selectedInquiry._id, { reply: values.reply });
                    message.success('Reply sent successfully');
                    setInquiryModalVisible(false);
                    setSelectedInquiry(null);
                    replyForm.resetFields();
                    loadDashboardData(); // Refresh data
                  }
                } catch (error) {
                  message.error('Failed to send reply');
                }
              }}>
                <Form.Item
                  name="reply"
                  label="Your Reply"
                  rules={[{ required: true, message: 'Please enter your reply' }]}
                >
                  <Input.TextArea rows={6} placeholder="Enter your reply to the inquiry..." />
                </Form.Item>
                <Form.Item>
          <Space>
                    <Button type="primary" htmlType="submit">
                      Send Reply
                    </Button>
                    <Button onClick={() => {
                      setInquiryModalVisible(false);
                      setSelectedInquiry(null);
                      replyForm.resetFields();
                    }}>
                      Cancel
                    </Button>
          </Space>
                </Form.Item>
              </Form>
            </div>
          )}
        </Modal>

        {/* Inline Property Preview Modal */}
        <Modal
          wrapClassName="sol-modal"
          title={
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: 44 }}>
              <span style={{ fontSize: 16, fontWeight: 700, color: '#111827' }}>
                {previewProperty?.title || 'Property Preview'}
              </span>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>
                {previewProperty?.status || 'active'}
              </span>
            </div>
          }
          open={!!previewProperty}
          onCancel={() => setPreviewProperty(null)}
          footer={null}
          centered
          width={960}
        >
          {previewProperty && (() => {
            const imgs: string[] = Array.isArray(previewProperty.images) ? previewProperty.images.filter(Boolean) : [];
            const safeIdx = previewImageIdx < imgs.length ? previewImageIdx : 0;
            const cur = previewProperty.currency || 'JPY';
            const prefix = cur === 'JPY' ? '¥' : `${cur} `;
            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {imgs.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ width: '100%', height: 300, borderRadius: 14, overflow: 'hidden', border: '1px solid #eceef2', background: '#f4f5f7' }}>
                      <img src={imgs[safeIdx]} alt={previewProperty.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    </div>
                    {imgs.length > 1 && (
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {imgs.map((src, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setPreviewImageIdx(i)}
                            style={{
                              width: 78,
                              height: 54,
                              padding: 0,
                              borderRadius: 8,
                              overflow: 'hidden',
                              border: i === safeIdx ? '2px solid #111827' : '1px solid #e5e7eb',
                              cursor: 'pointer',
                              background: '#f4f5f7',
                            }}
                          >
                            <img src={src} alt={`Thumb ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{ padding: 24, borderRadius: 12, border: '1px dashed #d1d5db', background: '#fafafa', textAlign: 'center', color: '#6b7280', fontSize: 13 }}>
                    No photos uploaded yet
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingBottom: 12, borderBottom: '1px solid #eceef2' }}>
                  <div>
                    <div style={{ fontSize: 19, fontWeight: 700, color: '#111827' }}>{previewProperty.title}</div>
                    <div style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>
                      {[previewProperty.propertyAddress, previewProperty.location].filter(Boolean).join(' • ') || '—'}
                    </div>
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#111827' }}>
                    {prefix}{Number(previewProperty.rent || 0).toLocaleString()}
                    {previewProperty.listingPurpose !== 'sale' && (
                      <span style={{ fontSize: 12, fontWeight: 500, color: '#6b7280' }}> / {previewProperty.billingPeriod || 'month'}</span>
                    )}
                  </div>
                </div>

                {(() => {
                  const rawCode = String(previewProperty.countryCode || '').trim().toUpperCase();
                  let countryName = rawCode || '—';
                  if (rawCode && rawCode.length === 2) {
                    try {
                      countryName = new Intl.DisplayNames(['en'], { type: 'region' }).of(rawCode) || rawCode;
                    } catch {
                      countryName = rawCode;
                    }
                  }
                  const purposeMap: Record<string, string> = {
                    rent: 'Apartment Lending (For Rent)',
                    sale: 'Apartments & Houses Buying (For Sale)',
                    share: 'Share Apartments',
                    commercial: 'Commercial Properties',
                  };
                  const purposeLabel = purposeMap[String(previewProperty.listingPurpose || 'rent').toLowerCase()] || (previewProperty.listingPurpose || 'For Rent');
                  const parsedVisas: string[] = Array.isArray(previewProperty.visaType)
                    ? previewProperty.visaType.map((v: any) => String(v).replace(/^["']+|["']+$/g, '').trim()).filter(Boolean)
                    : typeof previewProperty.visaType === 'string'
                    ? previewProperty.visaType.split(',').map((v: string) => v.replace(/^["'\[\]]+|["'\[\]]+$/g, '').trim()).filter(Boolean)
                    : [];
                  const previewUnits: any[] = Array.isArray(previewProperty.units) ? previewProperty.units : [];
                  return (
                    <>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 12, background: '#fafafa', padding: 14, borderRadius: 12, border: '1px solid #eceef2', fontSize: 13 }}>
                        <div><strong>Listing Category:</strong> {purposeLabel}</div>
                        <div><strong>Type:</strong> {previewProperty.type || '—'}</div>
                        <div><strong>Layout:</strong> {previewProperty.layout || '—'}</div>
                        <div><strong>Bedrooms:</strong> {previewProperty.bedrooms ?? 0}</div>
                        <div><strong>Bathrooms:</strong> {previewProperty.bathrooms ?? 1}</div>
                        <div><strong>Area:</strong> {previewProperty.area ?? 0} {previewProperty.areaUnit || 'sqm'}</div>
                        <div><strong>Country:</strong> {countryName}</div>
                        <div><strong>Currency:</strong> {cur}</div>
                        <div><strong>{previewProperty.listingPurpose === 'sale' ? 'Down Payment / Deposit' : 'Initial Cost / Deposit'}:</strong> {prefix}{Number(previewProperty.deposit || 0).toLocaleString()}</div>
                        <div><strong>Maintenance Fee:</strong> {prefix}{Number(previewProperty.maintenanceFee || 0).toLocaleString()}</div>
                        {previewProperty.listingPurpose !== 'sale' && (
                          <div><strong>Key Money:</strong> {prefix}{Number(previewProperty.keyMoney || 0).toLocaleString()}</div>
                        )}
                        <div><strong>Available From:</strong> {previewProperty.availableFrom ? new Date(previewProperty.availableFrom).toLocaleDateString() : '—'}</div>
                        <div><strong>Available To:</strong> {previewProperty.availableTo ? new Date(previewProperty.availableTo).toLocaleDateString() : '—'}</div>
                        <div><strong>City / Prefecture:</strong> {[previewProperty.city, previewProperty.prefecture].filter(Boolean).join(', ') || '—'}</div>
                        <div><strong>Owner Company:</strong> {previewProperty.propertyOwnerCompany || previewProperty.agentName || '—'}</div>
                        <div><strong>Contact Email:</strong> {previewProperty.contactEmail || '—'}</div>
                        {previewProperty.contactPhone && (
                          <div><strong>Contact Phone:</strong> {previewProperty.contactPhone}</div>
                        )}
                        {Array.isArray(previewProperty.roomNumbers) && previewProperty.roomNumbers.filter(Boolean).length > 0 && (
                          <div style={{ gridColumn: '1 / -1' }}><strong>Room Numbers:</strong> {previewProperty.roomNumbers.filter(Boolean).join(', ')}</div>
                        )}
                        {parsedVisas.length > 0 && (
                          <div style={{ gridColumn: '1 / -1' }}><strong>Visa Types Accepted:</strong> {parsedVisas.join(', ')}</div>
                        )}
                      </div>

                      {previewUnits.length > 0 && (
                        <div style={{ background: '#fafafa', padding: 14, borderRadius: 12, border: '1px solid #eceef2' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                            <span style={{ fontWeight: 700, fontSize: 13.5, color: '#111827' }}>
                              Units / Rooms ({previewUnits.length})
                            </span>
                            <span style={{ fontSize: 12, fontWeight: 600, color: '#6b7280' }}>
                              {previewUnits.filter((u) => !u.status || u.status === 'active').length} Available
                            </span>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 210px), 1fr))', gap: 10 }}>
                            {previewUnits.map((u: any, idx: number) => {
                              const uStatus = u.status || 'active';
                              const isSoldOut = uStatus === 'sold' || uStatus === 'rented';
                              return (
                                <div
                                  key={`${u.unitNumber}-${idx}`}
                                  style={{
                                    padding: '10px 12px',
                                    borderRadius: 10,
                                    background: isSoldOut ? '#f3f4f6' : '#ffffff',
                                    border: '1px solid #e5e7eb',
                                    opacity: isSoldOut ? 0.72 : 1,
                                    fontSize: 12.5,
                                  }}
                                >
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                                    <strong style={{ color: '#111827', textDecoration: isSoldOut ? 'line-through' : 'none' }}>
                                      Room {u.unitNumber}
                                    </strong>
                                    <span
                                      style={{
                                        fontSize: 10,
                                        fontWeight: 700,
                                        textTransform: 'uppercase',
                                        padding: '2px 7px',
                                        borderRadius: 999,
                                        background: isSoldOut ? '#0b0b0b' : uStatus === 'active' ? '#dcfce7' : '#fef3c7',
                                        color: isSoldOut ? '#ffffff' : uStatus === 'active' ? '#166534' : '#92400e',
                                      }}
                                    >
                                      {isSoldOut ? 'SOLD OUT' : uStatus === 'active' ? 'Available' : uStatus}
                                    </span>
                                  </div>
                                  <div style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 2 }}>
                                    {prefix}{Number(u.rent || previewProperty.rent || 0).toLocaleString()}
                                    {previewProperty.listingPurpose !== 'sale' && (
                                      <span style={{ fontSize: 11, fontWeight: 400, color: '#6b7280' }}> /mo</span>
                                    )}
                                  </div>
                                  <div style={{ color: '#6b7280' }}>
                                    {[
                                      u.layout || previewProperty.layout,
                                      u.area ? `${u.area} sqm` : null,
                                      u.bedrooms !== undefined ? `${u.bedrooms} bd` : null,
                                      u.bathrooms !== undefined ? `${u.bathrooms} ba` : null,
                                      u.floor || null,
                                    ]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}

                {((Array.isArray(previewProperty.rentItems) && previewProperty.rentItems.length > 0) ||
                  (Array.isArray(previewProperty.initialCostItems) && previewProperty.initialCostItems.length > 0)) && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 12 }}>
                    {Array.isArray(previewProperty.rentItems) && previewProperty.rentItems.length > 0 && (
                      <div style={{ background: '#fafafa', padding: 14, borderRadius: 12, border: '1px solid #eceef2', fontSize: 13 }}>
                        <div style={{ fontWeight: 700, color: '#111827', marginBottom: 8 }}>Rent Items</div>
                        {previewProperty.rentItems.map((it: any, idx: number) => (
                          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0' }}>
                            <span>{it.information}</span>
                            <strong>{prefix}{Number(it.price || 0).toLocaleString()}</strong>
                          </div>
                        ))}
                      </div>
                    )}
                    {Array.isArray(previewProperty.initialCostItems) && previewProperty.initialCostItems.length > 0 && (
                      <div style={{ background: '#fafafa', padding: 14, borderRadius: 12, border: '1px solid #eceef2', fontSize: 13 }}>
                        <div style={{ fontWeight: 700, color: '#111827', marginBottom: 8 }}>Initial Cost Items</div>
                        {previewProperty.initialCostItems.map((it: any, idx: number) => (
                          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0' }}>
                            <span>{it.information}</span>
                            <strong>{prefix}{Number(it.price || 0).toLocaleString()}</strong>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {Array.isArray(previewProperty.nearbyStations) && previewProperty.nearbyStations.length > 0 && (
                  <div style={{ background: '#fafafa', padding: 14, borderRadius: 12, border: '1px solid #eceef2', fontSize: 13 }}>
                    <div style={{ fontWeight: 700, color: '#111827', marginBottom: 8 }}>Nearby Stations</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {previewProperty.nearbyStations.map((st: any, idx: number) => (
                        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span><strong>{st.name}</strong>{st.line ? ` (${st.line})` : ''}</span>
                          <span style={{ color: '#6b7280' }}>
                            {st.walkingMinutes ? `${st.walkingMinutes} min walk` : ''}{st.distanceKm ? ` • ${st.distanceKm} km` : ''}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {Array.isArray(previewProperty.amenities) && previewProperty.amenities.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {previewProperty.amenities.map((a: string) => (
                      <span key={a} style={{ padding: '4px 10px', borderRadius: 999, background: '#18181b', color: '#ffffff', fontSize: 12 }}>
                        ✓ {a}
                      </span>
                    ))}
                  </div>
                )}

                {(previewProperty.description || previewProperty.additionalDetails) && (
                  <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.6, background: '#fafafa', padding: 14, borderRadius: 12, border: '1px solid #eceef2' }}>
                    {previewProperty.description && <div style={{ marginBottom: previewProperty.additionalDetails ? 8 : 0 }}>{previewProperty.description}</div>}
                    {previewProperty.additionalDetails && <div style={{ color: '#4b5563', whiteSpace: 'pre-wrap' }}>{previewProperty.additionalDetails}</div>}
                  </div>
                )}

                {(previewProperty.latitude || previewProperty.longitude || previewProperty.googleMapsUrl) && (
                  <div style={{ background: '#fafafa', padding: 14, borderRadius: 12, border: '1px solid #eceef2' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, fontSize: 12.5 }}>
                      <span><strong>Coordinates:</strong> {previewProperty.latitude ?? 35.6762}, {previewProperty.longitude ?? 139.6503}</span>
                      {previewProperty.googleMapsUrl && (
                        <a href={previewProperty.googleMapsUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#111827', fontWeight: 600, textDecoration: 'underline' }}>
                          Open in Google Maps ↗
                        </a>
                      )}
                    </div>
                    <div style={{ height: 210, borderRadius: 10, overflow: 'hidden', border: '1px solid #e5e7eb' }}>
                      <iframe
                        title="Property location preview"
                        width="100%"
                        height="100%"
                        style={{ border: 0, display: 'block' }}
                        loading="lazy"
                        src={`https://maps.google.com/maps?q=${previewProperty.latitude ?? 35.6762},${previewProperty.longitude ?? 139.6503}&z=15&output=embed`}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </Modal>

        {/* Facebook Page Upload Preview & Terms Confirmation Modal */}
        <Modal
          wrapClassName="sol-modal"
          open={Boolean(fbModalProperty)}
          onCancel={() => {
            if (!fbPublishing) {
              setFbModalProperty(null);
              setFbPreviewData(null);
              setFbTermsAccepted(false);
            }
          }}
          width="96vw"
          style={{ top: 18, maxWidth: 1320, paddingBottom: 18 }}
          bodyStyle={{ padding: '10px 4px 4px', overflow: 'visible' }}
          footer={null}
          title={
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: '#1877F2',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 18,
                  flexShrink: 0,
                }}
              >
                <FacebookFilled />
              </span>
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#1877F2' }}>
                  SEAHOMENET FACEBOOK PAGE
                </div>
                <div style={{ fontSize: 17, fontWeight: 700, color: '#0b0b0b' }}>
                  {fbPreviewData?.alreadyPublished || fbModalProperty?.facebookPostId
                    ? 'Published on Facebook'
                    : 'Upload Property to Facebook'}
                </div>
              </div>
            </div>
          }
        >
          {fbPreviewLoading ? (
            <div style={{ padding: '40px 0', textAlign: 'center' }}>
              <Spin size="large" />
              <div style={{ marginTop: 12, fontSize: 13, color: '#6b7280' }}>
                Preparing live Facebook post preview...
              </div>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 440px), 1fr))',
                gap: 22,
                alignItems: 'start',
                paddingTop: 4,
              }}
            >
              {/* Left Column: Authentic Compact Facebook Post Preview */}
              <div
                style={{
                  border: '1px solid #dadde1',
                  borderRadius: 12,
                  background: '#ffffff',
                  overflow: 'hidden',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                }}
              >
                {/* FB Post Header */}
                <div
                  style={{
                    padding: '10px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        background: '#0b0b0b',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: 12.5,
                        border: '2px solid #1877F2',
                      }}
                    >
                      SH
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13.5, color: '#050505', lineHeight: 1.2 }}>
                        SeaHomeNet
                      </div>
                      <div style={{ fontSize: 11, color: '#65676b' }}>
                        Just now · 🌐 Public
                      </div>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: 10.5,
                      fontWeight: 600,
                      color: '#1877F2',
                      background: '#e7f3ff',
                      padding: '3px 9px',
                      borderRadius: 999,
                    }}
                  >
                    Original FB Preview
                  </span>
                </div>

                {/* FB Post Caption (on top, authentic Facebook layout) */}
                <div
                  style={{
                    padding: '2px 14px 10px',
                    fontSize: 12,
                    lineHeight: 1.42,
                    color: '#050505',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {fbPreviewData?.caption || 'No caption generated.'}
                </div>

                {/* FB Post Media (edge-to-edge below caption) */}
                {fbPreviewData?.images && fbPreviewData.images.length > 0 ? (
                  <div style={{ background: '#f0f2f5', borderTop: '1px solid #e4e6eb', borderBottom: '1px solid #e4e6eb' }}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns:
                          fbPreviewData.images.length === 1
                            ? '1fr'
                            : fbPreviewData.images.length === 2
                            ? '1fr 1fr'
                            : 'repeat(3, 1fr)',
                        gap: 2,
                      }}
                    >
                      {fbPreviewData.images.slice(0, 6).map((imgUrl, idx) => (
                        <div
                          key={`${imgUrl}-${idx}`}
                          style={{
                            position: 'relative',
                            overflow: 'hidden',
                            height: fbPreviewData.images.length === 1 ? 200 : 105,
                            background: '#e4e6eb',
                          }}
                        >
                          <img
                            src={imgUrl}
                            alt={`Property photo ${idx + 1}`}
                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                          />
                          {idx === 5 && fbPreviewData.images.length > 6 && (
                            <div
                              style={{
                                position: 'absolute',
                                inset: 0,
                                background: 'rgba(0,0,0,0.55)',
                                color: '#ffffff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 700,
                                fontSize: 16,
                              }}
                            >
                              +{fbPreviewData.images.length - 6}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div style={{ padding: '10px 14px', fontSize: 12, color: '#65676b', borderTop: '1px solid #e4e6eb', background: '#f0f2f5' }}>
                    No property photos found — this will be published as a link post.
                  </div>
                )}

                {/* Authentic FB Engagement Bar */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1fr',
                    padding: '8px 12px',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#65676b',
                    textAlign: 'center',
                    background: '#ffffff',
                  }}
                >
                  <span>👍 Like</span>
                  <span>💬 Comment</span>
                  <span>↗ Share</span>
                </div>
              </div>

              {/* Right Column: Status / Terms & Privacy / Actions */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Already Published Status Banner */}
                {(fbPreviewData?.alreadyPublished || fbModalProperty?.facebookPostId) && (
                  <div
                    style={{
                      background: '#ecfdf5',
                      border: '1px solid #6ee7b7',
                      borderRadius: 14,
                      padding: '16px 18px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#065f46', fontWeight: 700, fontSize: 14 }}>
                        <CheckCircleOutlined style={{ fontSize: 16 }} />
                        <span>Already published on SeaHomeNet Facebook Page</span>
                      </div>
                      {(fbPreviewData?.facebookPostUrl || fbModalProperty?.facebookPostUrl) && (
                        <Button
                          size="small"
                          type="primary"
                          icon={<LinkOutlined />}
                          href={fbPreviewData?.facebookPostUrl || fbModalProperty?.facebookPostUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ background: '#1877F2', borderColor: '#1877F2', borderRadius: 999, fontWeight: 600 }}
                        >
                          View Facebook Post
                        </Button>
                      )}
                    </div>
                    <div style={{ fontSize: 12.5, color: '#047857' }}>
                      <strong>Facebook Post ID:</strong> {fbPreviewData?.facebookPostId || fbModalProperty?.facebookPostId}
                      {(fbPreviewData?.facebookPublishedAt || fbModalProperty?.facebookPublishedAt) && (
                        <div>
                          <strong>Published:</strong>{' '}
                          {new Date(fbPreviewData?.facebookPublishedAt || fbModalProperty?.facebookPublishedAt).toLocaleString()}
                        </div>
                      )}
                    </div>
                    <div style={{ fontSize: 12.5, color: '#065f46', borderTop: '1px solid #a7f3d0', paddingTop: 10 }}>
                      Each property can only be uploaded to Facebook <strong>once</strong>. Need to <strong>edit or delete</strong> this Facebook post? Please send an email to{' '}
                      <a
                        href={`mailto:seahome.jp@gmail.com?subject=${encodeURIComponent(
                          `Facebook Post Edit/Delete Request - ${fbModalProperty?.title || 'Property'} (${fbModalProperty?._id || ''})`
                        )}&body=${encodeURIComponent(
                          `Hello SeaHomeNet Team,\n\nI would like to request an edit/deletion for the following Facebook post:\n- Property Title: ${fbModalProperty?.title || ''}\n- Property ID: ${fbModalProperty?._id || ''}\n- Facebook Post ID: ${fbPreviewData?.facebookPostId || fbModalProperty?.facebookPostId || ''}\n\nRequested Change:\n`
                        )}`}
                        style={{ fontWeight: 700, color: '#065f46', textDecoration: 'underline' }}
                      >
                        seahome.jp@gmail.com
                      </a>{' '}
                      with your Property ID and Facebook Post ID.
                    </div>
                  </div>
                )}

                {/* Terms & Privacy Policy Notice (shown before publishing) */}
                {!(fbPreviewData?.alreadyPublished || fbModalProperty?.facebookPostId) && (
                  <>
                    <div
                      style={{
                        background: '#fffbeb',
                        border: '1px solid #fcd34d',
                        borderRadius: 14,
                        padding: '16px 18px',
                        fontSize: 13,
                        color: '#78350f',
                        lineHeight: 1.65,
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 14, color: '#92400e', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <ExclamationCircleOutlined />
                        <span>Facebook Publishing Policy, Privacy &amp; Terms</span>
                      </div>
                      <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <li>
                          <strong>One-Time Upload:</strong> Each property can only be uploaded to the <strong>SeaHomeNet</strong> Facebook Page <strong>once</strong>.
                        </li>
                        <li>
                          <strong>Public Disclosure:</strong> All public details of this property (title, pricing, location, specifications, amenities, photos, company contact, and direct SeaHomeNet URL) will be publicly posted on Facebook.
                        </li>
                        <li>
                          <strong>Edit &amp; Delete Policy:</strong> Once uploaded to Facebook, this post <strong>cannot be edited or deleted directly</strong> from the dashboard. If you need to edit or remove the post later, you must send an email request to{' '}
                          <a
                            href="mailto:seahome.jp@gmail.com"
                            style={{ fontWeight: 700, color: '#92400e', textDecoration: 'underline' }}
                          >
                            seahome.jp@gmail.com
                          </a>{' '}
                          including the Property ID and Facebook Post ID.
                        </li>
                        <li>
                          <strong>Accuracy &amp; Privacy:</strong> You confirm that all property information and images are accurate, lawful, and contain no private personal data without consent.
                        </li>
                      </ul>
                    </div>

                    <div
                      style={{
                        padding: '12px 16px',
                        borderRadius: 12,
                        background: '#f9fafb',
                        border: '1px solid #e5e7eb',
                      }}
                    >
                      <Checkbox
                        checked={fbTermsAccepted}
                        onChange={(e) => setFbTermsAccepted(e.target.checked)}
                      >
                        <span style={{ fontSize: 13, color: '#111827', fontWeight: 500 }}>
                          I have read and agree to the{' '}
                          <a href="/privacy" target="_blank" rel="noopener noreferrer" style={{ color: '#0b0b0b', fontWeight: 700, textDecoration: 'underline' }}>
                            Privacy Policy
                          </a>{' '}
                          &amp;{' '}
                          <a href="/terms" target="_blank" rel="noopener noreferrer" style={{ color: '#0b0b0b', fontWeight: 700, textDecoration: 'underline' }}>
                            Terms and Conditions
                          </a>
                          , and understand that any future edit or deletion of this Facebook post must be requested via{' '}
                          <strong>seahome.jp@gmail.com</strong>.
                        </span>
                      </Checkbox>
                    </div>
                  </>
                )}

                {/* Footer Buttons */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 4 }}>
                  <Button
                    style={{ borderRadius: 999, height: 40, padding: '0 22px' }}
                    disabled={fbPublishing}
                    onClick={() => {
                      setFbModalProperty(null);
                      setFbPreviewData(null);
                      setFbTermsAccepted(false);
                    }}
                  >
                    Close
                  </Button>
                  {!(fbPreviewData?.alreadyPublished || fbModalProperty?.facebookPostId) && (
                    <Button
                      type="primary"
                      icon={<FacebookFilled />}
                      loading={fbPublishing}
                      disabled={!fbTermsAccepted || fbPreviewLoading || fbModalProperty?.status === 'draft'}
                      onClick={handlePublishToFacebook}
                      style={{
                        borderRadius: 999,
                        height: 40,
                        padding: '0 24px',
                        fontWeight: 700,
                        background: !fbTermsAccepted ? undefined : '#1877F2',
                        borderColor: !fbTermsAccepted ? undefined : '#1877F2',
                      }}
                    >
                      {fbPublishing ? 'Uploading to Facebook...' : 'Publish to Facebook'}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </Modal>

        {/* Sub-Agent Request Property Permission Modal */}
        <Modal
          wrapClassName="sol-modal"
          open={Boolean(permRequestTarget)}
          onCancel={() => setPermRequestTarget(null)}
          onOk={handleSubmitPermRequest}
          confirmLoading={submittingPermRequest}
          okText="Send Permission Request"
          okButtonProps={{ style: { background: '#0b0b0b', borderColor: '#0b0b0b', borderRadius: 999, fontWeight: 700 } }}
          cancelButtonProps={{ style: { borderRadius: 999 } }}
          title={
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#6b7280', marginBottom: 4 }}>
                PROPERTY PERMISSION REQUEST
              </div>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#0b0b0b' }}>
                {permRequestTarget?.property?.title || 'Property'}
              </div>
            </div>
          }
        >
          {permRequestTarget && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 8 }}>
              <div style={{ fontSize: 13, color: '#4b5563', background: '#f8f9fa', padding: '10px 14px', borderRadius: 12, border: '1px solid #ececec' }}>
                This property was added by{' '}
                <strong>
                  {permRequestTarget.property?.submittedBy?.name
                    ? `${permRequestTarget.property.submittedBy.role === 'company_agent' ? 'Sub-Agent' : 'Company'} · ${permRequestTarget.property.submittedBy.name}`
                    : 'the Company Owner'}
                </strong>
                . Request approval below to edit or delete it.
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Permission Type</div>
                <Select
                  value={permRequestAction}
                  onChange={(v) => setPermRequestAction(v)}
                  style={{ width: '100%' }}
                  options={[
                    { value: 'edit', label: 'Edit / Update Property' },
                    { value: 'delete', label: 'Delete Property' },
                    { value: 'both', label: 'Both Edit & Delete Property' },
                  ]}
                />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Reason / Message</div>
                <Input.TextArea
                  rows={3}
                  value={permRequestReason}
                  onChange={(e) => setPermRequestReason(e.target.value)}
                  placeholder="Explain why you need to update or delete this property..."
                  style={{ borderRadius: 10 }}
                />
              </div>
            </div>
          )}
        </Modal>
        </Content>
          </div>
        </div>
      </Layout>
    </Layout>
  );
};

export default CompanyDashboard; 