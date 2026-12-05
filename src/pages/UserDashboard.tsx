import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { normalizeImageUrl } from '../utils/imageUrl';
import { io, Socket } from 'socket.io-client';
import { getSocketUrl } from '../config/api';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import PhoneVerificationModal from '../components/PhoneVerificationModal';
import MobileAppDownloadSection from '../components/MobileAppDownloadSection';
import paymentService from '../services/paymentService';
import type { Payment } from '../services/paymentService';
import { getUserId, isUserAuthenticated } from '../utils/userUtils';
import favoritesService, { FavoriteProperty, MinimalProperty } from '../services/favoritesService';
import { getCompanyDashboardUrl } from '../utils/companyUtils';
import { getUserDashboardUrl, validateUserSlug, getUserDashboardSectionUrl, sectionUrlToMenuKey, DASHBOARD_SECTION_KEYS } from '../utils/userUtils';
import { API_BASE_URL } from '../config/api';
import dayjs from 'dayjs';
import apartmentService from '../services/apartmentService';
import { apartmentApplicationService } from '../services/apartmentApplicationService';
import ApplicationTracking from '../components/ApplicationTracking';
import propertyRequestService from '../services/propertyRequestService';
import housingRequestService from '../services/housingRequestService';
import feedbackService from '../services/feedbackService';
import './UserDashboard.css';

import appointmentService, { Appointment } from '../services/appointmentService';
import visitRequestService, { VisitRequest } from '../services/visitRequestService';
import {
  Layout,
  Menu,
  Card,
  Row,
  Col,
  Statistic,
  Button,
  Space,
  Typography,
  Avatar,
  Badge,
  Tabs,
  Table,
  Tag,
  Progress,
  Calendar,
  List,
  Input,
  Select,
  Modal,
  Form,
  Upload,
  Divider,
  Alert,
  Tooltip,
  Dropdown,
  Popover,
  message,
  Timeline,
  Rate,
  Drawer,
  Collapse,
  Empty,
  DatePicker,
  TimePicker,
  Descriptions
} from 'antd';
import {
  HomeOutlined,
  CalendarOutlined,
  MessageOutlined,
  DollarOutlined,
  UserOutlined,
  SettingOutlined,
  PlusOutlined,
  SearchOutlined,
  BellOutlined,
  FileTextOutlined,
  ToolOutlined,
  TeamOutlined,
  BookOutlined,
  CreditCardOutlined,
  DownloadOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  SendOutlined,
  CheckOutlined,
  CloseOutlined,
  UploadOutlined,
  StarOutlined,
  HeartOutlined,
  ShareAltOutlined,
  MoreOutlined,
  FilterOutlined,
  SortAscendingOutlined,
  ReloadOutlined,
  ExportOutlined,
  ImportOutlined,
  PrinterOutlined,
  MailOutlined,
  PhoneOutlined,
  GlobalOutlined,
  LockOutlined,
  SafetyOutlined,
  KeyOutlined,
  IdcardOutlined,
  BankOutlined,
  WalletOutlined,
  GiftOutlined,
  TrophyOutlined,
  FireOutlined,
  ThunderboltOutlined,
  RocketOutlined,
  CrownOutlined,
  BulbOutlined,
  CompassOutlined,
  EnvironmentOutlined,
  CarOutlined,
  WifiOutlined,
  CoffeeOutlined,
  SmileOutlined,
  FrownOutlined,
  MehOutlined,
  LikeOutlined,
  DislikeOutlined,
  CommentOutlined,
  PictureOutlined,
  VideoCameraOutlined,
  CameraOutlined,
  AudioOutlined,
  WechatOutlined,
  FileOutlined,
  FolderOutlined,
  CloudOutlined,
  DatabaseOutlined,
  BarChartOutlined,
  PieChartOutlined,
  LineChartOutlined,
  AreaChartOutlined,

  HeatMapOutlined,
  DotChartOutlined,
  FundOutlined,
  RiseOutlined,
  FallOutlined,
  MinusOutlined,
  QuestionOutlined,
  InfoCircleOutlined,
  ExclamationCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  WarningOutlined,
  StopOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  StepForwardOutlined,
  StepBackwardOutlined,
  FastForwardOutlined,
  FastBackwardOutlined,
  ShrinkOutlined,
  ArrowsAltOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
  AimOutlined,
  BorderOutlined,
  BorderInnerOutlined,
  BorderTopOutlined,
  BorderBottomOutlined,
  BorderLeftOutlined,
  BorderRightOutlined,
  RadiusUpleftOutlined,
  RadiusUprightOutlined,
  RadiusBottomleftOutlined,
  RadiusBottomrightOutlined,
  CheckSquareOutlined,
  BorderOuterOutlined,
  BorderVerticleOutlined,
  BorderHorizontalOutlined,
  RadiusSettingOutlined,
  DashOutlined,
  MinusSquareOutlined,
  PlusSquareOutlined,
  BorderlessTableOutlined,
  PartitionOutlined,
  BlockOutlined,
  BranchesOutlined,
  ApartmentOutlined,
  GatewayOutlined,
  NodeIndexOutlined,
  NodeExpandOutlined,
  NodeCollapseOutlined,
  ClusterOutlined,
  GroupOutlined,
  TeamOutlined as TeamIcon,
  UsergroupAddOutlined,
  UsergroupDeleteOutlined,
  UserAddOutlined,
  UserDeleteOutlined,
  UserSwitchOutlined,
  UserOutlined as UserIcon,
  ContactsOutlined,
  SolutionOutlined,
  AuditOutlined,
  ExperimentOutlined,
  BugOutlined,
  BulbOutlined as BulbIcon,
  ContainerOutlined,
  ControlOutlined,
  DashboardOutlined,
  DatabaseOutlined as DatabaseIcon,
  DeleteOutlined as DeleteIcon,
  DiffOutlined,
  DisconnectOutlined,
  EditOutlined as EditIcon,
  EllipsisOutlined,
  ExceptionOutlined,
  EyeOutlined as EyeIcon,
  FieldBinaryOutlined,
  FieldNumberOutlined,
  FieldStringOutlined,
  FieldTimeOutlined,
  FileAddOutlined,
  FileDoneOutlined,
  FileExcelOutlined,
  FileExclamationOutlined,
  FileGifOutlined,
  FileImageOutlined,
  FileJpgOutlined,
  FileMarkdownOutlined,
  FilePdfOutlined,
  FilePptOutlined,
  FileSearchOutlined,
  FileSyncOutlined,
  FileTextOutlined as FileTextIcon,
  FileUnknownOutlined,
  FileWordOutlined,
  FileZipOutlined,
  FilterOutlined as FilterIcon,
  FireOutlined as FireIcon,
  FlagOutlined,
  FolderAddOutlined,
  FolderOpenOutlined,
  FolderViewOutlined,
  ForkOutlined,
  FormOutlined,
  FrownOutlined as FrownIcon,
  FunctionOutlined,
  FundOutlined as FundIcon,
  FunnelPlotOutlined,
  GatewayOutlined as GatewayIcon,
  GiftOutlined as GiftIcon,
  GlobalOutlined as GlobalIcon,
  GoldOutlined,
  HddOutlined,
  HeartOutlined as HeartIcon,
  HistoryOutlined,
  HomeOutlined as HomeIcon,
  HourglassOutlined,
  IdcardOutlined as IdcardIcon,
  ImportOutlined as ImportIcon,
  InboxOutlined,
  InsertRowAboveOutlined,
  InsertRowBelowOutlined,
  InsertRowLeftOutlined,
  InsertRowRightOutlined,
  KeyOutlined as KeyIcon,
  LaptopOutlined,
  LayoutOutlined,
  LeftOutlined,
  LikeOutlined as LikeIcon,
  LinkOutlined,
  LoadingOutlined,
  LockOutlined as LockIcon,
  MacCommandOutlined,
  MailOutlined as MailIcon,
  ManOutlined,
  MedicineBoxOutlined,
  MehOutlined as MehIcon,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  MergeCellsOutlined,
  MessageOutlined as MessageIcon,
  MobileOutlined,
  MoneyCollectOutlined,
  MonitorOutlined,
  MoreOutlined as MoreIcon,
  NodeCollapseOutlined as NodeCollapseIcon,
  NodeExpandOutlined as NodeExpandIcon,
  NotificationOutlined,
  NumberOutlined,
  OrderedListOutlined,
  PaperClipOutlined,
  PartitionOutlined as PartitionIcon,
  PauseOutlined,
  PayCircleOutlined,
  PercentageOutlined,
  PhoneOutlined as PhoneIcon,
  PicCenterOutlined,
  PicLeftOutlined,
  PicRightOutlined,
  PictureOutlined as PictureIcon,
  PieChartOutlined as PieChartIcon,
  PlayCircleOutlined as PlayCircleIcon,
  PlaySquareOutlined,
  PlusOutlined as PlusIcon,
  PoundOutlined,
  PoweroffOutlined,
  PrinterOutlined as PrinterIcon,
  ProfileOutlined,
  ProjectOutlined,
  PropertySafetyOutlined,
  PullRequestOutlined,
  PushpinOutlined,
  QrcodeOutlined,
  QuestionCircleOutlined,
  QuestionOutlined as QuestionIcon,
  RadiusBottomleftOutlined as RadiusBottomleftIcon,
  RadiusBottomrightOutlined as RadiusBottomrightIcon,
  RadiusSettingOutlined as RadiusSettingIcon,
  RadiusUpleftOutlined as RadiusUpleftIcon,
  RadiusUprightOutlined as RadiusUprightIcon,
  ReadOutlined,
  ReconciliationOutlined,
  RedEnvelopeOutlined,
  RedoOutlined,
  ReloadOutlined as ReloadIcon,
  RestOutlined,
  RightOutlined,
  RocketOutlined as RocketIcon,
  RollbackOutlined,
  RotateLeftOutlined,
  RotateRightOutlined,
  SafetyCertificateOutlined,
  SafetyOutlined as SafetyIcon,
  SaveOutlined,
  ScanOutlined,
  ScheduleOutlined,
  SearchOutlined as SearchIcon,
  SecurityScanOutlined,
  SelectOutlined,
  SendOutlined as SendIcon,
  SettingOutlined as SettingIcon,
  ShareAltOutlined as ShareAltIcon,
  ShopOutlined,
  ShoppingCartOutlined,
  ShoppingOutlined,
  SisternodeOutlined,
  SkinOutlined,
  SmileOutlined as SmileIcon,
  SolutionOutlined as SolutionIcon,
  SoundOutlined,
  SplitCellsOutlined,
  StarOutlined as StarIcon,
  SubnodeOutlined,
  SwapLeftOutlined,
  SwapOutlined,
  SwapRightOutlined,
  TableOutlined,
  TabletOutlined,
  TagOutlined,
  TagsOutlined,
  TeamOutlined as TeamIcon2,
  ThunderboltOutlined as ThunderboltOutlinedIcon,
  ToTopOutlined,
  ToolOutlined as ToolIcon,
  TrademarkCircleOutlined,
  TrademarkOutlined,
  TransactionOutlined,
  TranslationOutlined,
  TrophyOutlined as TrophyIcon,
  UngroupOutlined,
  UnlockOutlined,
  UnorderedListOutlined,
  UpOutlined,
  UploadOutlined as UploadIcon,
  UserAddOutlined as UserAddIcon,
  UserDeleteOutlined as UserDeleteIcon,
  UserOutlined as UserIcon2,
  UserSwitchOutlined as UserSwitchIcon,
  UsergroupAddOutlined as UsergroupAddIcon,
  UsergroupDeleteOutlined as UsergroupDeleteIcon,
  VerifiedOutlined,
  VideoCameraAddOutlined,
  VideoCameraOutlined as VideoCameraIcon,
  WalletOutlined as WalletIcon,
  WifiOutlined as WifiIcon,
  WomanOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';

type FriendAccount = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  createdAt: string;
};

type FriendPropertyRequest = {
  id: string;
  friendEmail: string;
  friendName: string;
  createdAt: string;
  payload: any;
  serverId?: string;
};


const { Header, Sider, Content } = Layout;
const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;
const { Search } = Input;

// Interfaces
interface Property {
  id: string;
  name: string;
  type: 'apartment' | 'house' | 'condo' | 'villa';
  address: string;
  status: 'owned' | 'rented' | 'booked';
  monthlyPayment: number;
  nextPayment: string;
  image: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  views: number;
  inquiries: number;
  rating: number;
  maintenanceRequests: number;
}

interface Booking {
  id: string;
  propertyName: string;
  propertyImage: string;
  checkIn: string;
  checkOut: string;
  status: 'upcoming' | 'active' | 'completed' | 'cancelled';
  totalAmount: number;
  paidAmount: number;
  guests: number;
  bookingCode: string;
}

interface Message {
  id: string;
  sender: string;
  senderAvatar: string;
  subject: string;
  content: string;
  timestamp: string;
  isRead: boolean;
  type: 'agent' | 'manager' | 'support' | 'system';
}

interface MaintenanceRequest {
  id: string;
  propertyName: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  createdAt: string;
  assignedTo: string;
  estimatedCompletion: string;
}

interface Document {
  id: string;
  name: string;
  type: 'lease' | 'receipt' | 'invoice' | 'contract' | 'other';
  size: string;
  uploadedAt: string;
  status: 'active' | 'expired' | 'pending';
}




interface Earnings {
  id: string;
  type: 'introduction' | 'referral' | 'bonus' | 'commission';
  amount: number;
  description: string;
  status: 'pending' | 'approved' | 'paid';
  date: string;
  friendName?: string;
  propertyName?: string;
}

interface Withdrawal {
  id: string;
  amount: number;
  method: 'bank' | 'paypal' | 'stripe' | 'crypto';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  date: string;
  accountDetails: string;
}

interface PropertyRequest {
  _id: string;
  customerId?: string;
  customerName: string;
  customerEmail: string;
  requestDate: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'assigned';
  rentBudget: string | number;
  initialCost: string | number;
  residents: string;
  moveInDate: string;
  layout: string;
  japaneseLevel: string;
  visaType: string;
  city: string;
  stationName?: string;
  numberOfPersons?: string;
  hasChildrenUnder10?: string;
  additionalNotes?: string;
  countryCode?: string;
  phoneNumber?: string;
  whatsappAvailable?: boolean;
  assignedAgent?: string;
  assignedCompany?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  notes?: string;
  source?: 'homepage' | 'phone' | 'email' | 'chat' | 'referral';
  responseMessage?: string;
  createdAt: string;
  updatedAt: string;
  // Process tracking fields
  processStage?: 'request_sent' | 'company_searching' | 'apartments_sent' | 'user_applied' | 'management_review' | 'owner_examination' | 'result';
  processHistory?: ProcessStage[];
  appliedApartments?: AppliedApartment[];
  currentStage?: ProcessStage;
}

interface ProcessStage {
  stage: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  timestamp: string;
  description: string;
  notes?: string;
}

interface AppliedApartment {
  id: string;
  name: string;
  address: string;
  rent: number;
  layout: string;
  image: string;
  status: 'applied' | 'under_review' | 'approved' | 'rejected';
  appliedDate: string;
  managementCompany: string;
  ownerName?: string;
  applicationNotes?: string;
}

interface Activity {
  id: string;
  type: 'booking' | 'payment' | 'message' | 'maintenance' | 'property_request' | 'favorite' | 'appointment' | 'document' | 'earnings' | 'withdrawal';
  title: string;
  description: string;
  timestamp: string;
  status?: 'pending' | 'completed' | 'cancelled' | 'in_progress' | 'upcoming' | 'active' | 'paid' | 'overdue' | 'failed' | 'confirmed' | 'approved' | 'processing';
  icon: React.ReactNode;
  color: string;
  actionUrl?: string;
  metadata?: any;
}

const UserDashboard: React.FC = () => {
  const { t } = useTranslation();
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const { userName, section } = useParams<{ userName: string; section?: string }>();
  const location = useLocation();

  // Derive selected menu from URL section (default overview)
  const selectedMenu = (() => {
    if (!section) return 'overview';
    const key = sectionUrlToMenuKey(section);
    return DASHBOARD_SECTION_KEYS.has(key) ? key : 'overview';
  })();
  
  // Validate URL matches logged-in user and redirect if needed
  useEffect(() => {
    if (user && userName) {
      // Check if URL userName matches the logged-in user's name
      if (!validateUserSlug(userName, user.name)) {
        // Redirect to correct user-specific dashboard URL (keep section if valid)
        const key = section ? sectionUrlToMenuKey(section) : 'overview';
        const correctUrl = section && DASHBOARD_SECTION_KEYS.has(key)
          ? getUserDashboardSectionUrl(user.name, key)
          : getUserDashboardUrl(user.name);
        navigate(correctUrl, { replace: true });
        return;
      }
    } else if (user && !userName && location.pathname === '/user-dashboard') {
      // Legacy route - redirect to user-specific URL with overview
      navigate(getUserDashboardSectionUrl(user.name, 'overview'), { replace: true });
      return;
    }
  }, [user, userName, navigate, location.pathname, section]);

  // When no section in URL, redirect to .../overview
  useEffect(() => {
    if (userName && section === undefined) {
      navigate(getUserDashboardSectionUrl(userName, 'overview'), { replace: true });
    }
  }, [userName, section, navigate]);

  // Invalid section in URL -> redirect to overview
  useEffect(() => {
    if (userName && section && !DASHBOARD_SECTION_KEYS.has(sectionUrlToMenuKey(section))) {
      navigate(getUserDashboardSectionUrl(userName, 'overview'), { replace: true });
    }
  }, [userName, section, navigate]);
  
  // Redirect company users to their company dashboard
  useEffect(() => {
    if (user?.role === 'company') {
      const redirectToCompanyDashboard = async () => {
        try {
          // First try to get company name from API
          const token = localStorage.getItem('seahome_token');
          if (token) {
            const response = await fetch(`${API_BASE_URL}/companies/my-company`, {
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              }
            });
            
            if (response.ok) {
              const data = await response.json();
              if (data.success && data.data?.name) {
                const companyDashboardUrl = getCompanyDashboardUrl(data.data.name, user.id || user._id);
                navigate(companyDashboardUrl, { replace: true });
                return;
              }
            }
          }
          
          // Fallback: use user name if available
          if (user.name && user.name.trim() && user.name !== 'company') {
            const companyDashboardUrl = getCompanyDashboardUrl(user.name, user.id || user._id);
            navigate(companyDashboardUrl, { replace: true });
            return;
          }
        } catch (error) {
          console.warn('Error fetching company data for redirect:', error);
        }
      };
      
      redirectToCompanyDashboard();
    }
  }, [user, navigate]);
  
  // State management (selectedMenu is derived from URL section above)
  const [properties, setProperties] = useState<Property[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [appointments, setAppointments] = useState<VisitRequest[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(false);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<dayjs.Dayjs | null>(null);
  const [calendarDetailsModalVisible, setCalendarDetailsModalVisible] = useState(false);
  const [selectedVisitRequest, setSelectedVisitRequest] = useState<VisitRequest | null>(null);
  const [viewVisitRequestModalVisible, setViewVisitRequestModalVisible] = useState(false);
  const [editVisitRequestModalVisible, setEditVisitRequestModalVisible] = useState(false);
  const [editVisitRequestForm] = Form.useForm();
  const [updatingVisitRequest, setUpdatingVisitRequest] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [paymentDetailModalVisible, setPaymentDetailModalVisible] = useState(false);
  const [maintenanceRequests, setMaintenanceRequests] = useState<MaintenanceRequest[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);

  const [favourites, setFavourites] = useState<FavoriteProperty[]>([]);
  const [loading, setLoading] = useState(false);
  const [userFeedback, setUserFeedback] = useState<any[]>([]);

  const [introduceModalVisible, setIntroduceModalVisible] = useState(false);
  const [introduceForm] = Form.useForm();
  const [creatingFriendAccount, setCreatingFriendAccount] = useState(false);
  const [friendAccounts, setFriendAccounts] = useState<FriendAccount[]>([]);
  const [friendsPropertyRequestsModalVisible, setFriendsPropertyRequestsModalVisible] = useState(false);
  const [friendsPropertyRequestForm] = Form.useForm();
  const [creatingFriendPropertyRequest, setCreatingFriendPropertyRequest] = useState(false);
  const [friendPropertyRequests, setFriendPropertyRequests] = useState<FriendPropertyRequest[]>([]);
  const [earnings, setEarnings] = useState<Earnings[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [withdrawalModalVisible, setWithdrawalModalVisible] = useState(false);
  const [withdrawalForm] = Form.useForm();
  const [workWithUsModalVisible, setWorkWithUsModalVisible] = useState(false);
  const [workWithUsForm] = Form.useForm();
  const [commentModalVisible, setCommentModalVisible] = useState(false);
  const [commentForm] = Form.useForm();
  const [submittingComment, setSubmittingComment] = useState(false);
  const [propertyRequests, setPropertyRequests] = useState<PropertyRequest[]>([]);
  
  // Property requests filter and sort state
  const [propertyRequestSearchTerm, setPropertyRequestSearchTerm] = useState('');
  const [propertyRequestStatusFilter, setPropertyRequestStatusFilter] = useState<string>('');
  const [propertyRequestSortBy, setPropertyRequestSortBy] = useState<string>('date');
  
  // Lent apartments and applications state
  const [lentApartments, setLentApartments] = useState<any[]>([]);
  const [myApplications, setMyApplications] = useState<any[]>([]);
  const [loadingLentApartments, setLoadingLentApartments] = useState(false);
  const [loadingApplications, setLoadingApplications] = useState(false);
  
  // Profile image upload states
  const [profileImageModalVisible, setProfileImageModalVisible] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string>('');
  
  // Recent activity state
  const [recentActivities, setRecentActivities] = useState<Activity[]>([]);
  const [activityLoading, setActivityLoading] = useState(false);
  
  // Phone verification state
  const [phoneVerificationModalVisible, setPhoneVerificationModalVisible] = useState(false);
  
  // Function to generate recent activities from all data sources
  const generateRecentActivities = () => {
    const activities: Activity[] = [];
    
    // Add booking activities
    bookings.forEach(booking => {
      activities.push({
        id: `booking-${booking.id}`,
        type: 'booking',
        title: booking.status === 'upcoming' ? t('userDashboard.recentActivity.bookingScheduled') : booking.status === 'completed' ? t('userDashboard.recentActivity.bookingCompleted') : t('userDashboard.recentActivity.bookingUpdated'),
        description: `${booking.propertyName} - ${t('userDashboard.bookings.checkIn')}: ${booking.checkIn}`,
        timestamp: booking.checkIn || new Date().toISOString(),
        status: booking.status as any,
        icon: <CalendarOutlined />,
        color: booking.status === 'completed' ? '#52c41a' : booking.status === 'cancelled' ? '#ff4d4f' : '#1890ff',
        actionUrl: '/user-dashboard?menu=bookings'
      });
    });
    
    // Add payment activities
    payments.forEach(payment => {
      activities.push({
        id: `payment-${payment._id}`,
        type: 'payment',
        title: payment.status === 'paid' ? t('userDashboard.recentActivity.paymentCompleted') : payment.status === 'pending' ? t('userDashboard.recentActivity.paymentPending') : t('userDashboard.recentActivity.paymentOverdue'),
        description: `¥${payment.amount.toLocaleString()} for ${payment.propertyName || 'N/A'} (${payment.paymentType === 'initial_cost' ? 'Initial Cost' : payment.paymentType})`,
        timestamp: payment.dueDate,
        status: payment.status as any,
        icon: <DollarOutlined />,
        color: payment.status === 'paid' ? '#52c41a' : payment.status === 'overdue' ? '#ff4d4f' : '#faad14',
        actionUrl: '/user-dashboard?menu=payments'
      });
    });
    
    // Add message activities
    messages.forEach(message => {
      activities.push({
        id: `message-${message.id}`,
        type: 'message',
        title: t('userDashboard.recentActivity.newMessage'),
        description: `From ${message.sender}: ${message.content.substring(0, 50)}...`,
        timestamp: message.timestamp,
        icon: <MessageOutlined />,
        color: '#1890ff',
        actionUrl: '/user-dashboard?menu=communications'
      });
    });
    
    // Add maintenance request activities
    maintenanceRequests.forEach(request => {
      activities.push({
        id: `maintenance-${request.id}`,
        type: 'maintenance',
        title: request.status === 'completed' ? t('userDashboard.recentActivity.maintenanceCompleted') : request.status === 'in_progress' ? t('userDashboard.recentActivity.maintenanceInProgress') : t('userDashboard.recentActivity.maintenanceSubmitted'),
        description: `${request.title} - ${request.propertyName}`,
        timestamp: request.createdAt,
        status: request.status as any,
        icon: <ToolOutlined />,
        color: request.status === 'completed' ? '#52c41a' : request.status === 'cancelled' ? '#ff4d4f' : '#faad14',
        actionUrl: '/user-dashboard?menu=maintenance'
      });
    });
    
    // Add property request activities
    propertyRequests.forEach(request => {
      activities.push({
        id: `property-request-${request._id}`,
        type: 'property_request',
        title: request.status === 'completed' ? t('userDashboard.recentActivity.propertyRequestCompleted') : request.status === 'in_progress' ? t('userDashboard.recentActivity.propertyRequestInProgress') : t('userDashboard.recentActivity.propertyRequestSubmitted'),
        description: `${request.city} - ${request.layout} (${request.residents})`,
        timestamp: request.createdAt || request.requestDate,
        status: request.status as any,
        icon: <FileTextOutlined />,
        color: request.status === 'completed' ? '#52c41a' : request.status === 'cancelled' ? '#ff4d4f' : '#faad14',
        actionUrl: '/user-dashboard?menu=property-requests'
      });
    });
    
    // Add appointment activities
    appointments.forEach(appointment => {
      activities.push({
        id: `appointment-${appointment._id}`,
        type: 'appointment',
        title: appointment.status === 'completed' ? t('userDashboard.recentActivity.appointmentCompleted') : appointment.status === 'cancelled' ? t('userDashboard.recentActivity.appointmentCancelled') : t('userDashboard.recentActivity.appointmentScheduled'),
        description: `${appointment.apartmentTitle} - ${appointment.preferredDate} at ${appointment.preferredTime}`,
        timestamp: appointment.createdAt,
        status: appointment.status as any,
        icon: <CalendarOutlined />,
        color: appointment.status === 'completed' ? '#52c41a' : appointment.status === 'cancelled' ? '#ff4d4f' : '#1890ff',
        actionUrl: '/user-dashboard?menu=bookings'
      });
    });
    
    // Add earnings activities
    earnings.forEach(earning => {
      activities.push({
        id: `earning-${earning.id}`,
        type: 'earnings',
        title: earning.status === 'paid' ? t('userDashboard.recentActivity.earningPaid') : earning.status === 'pending' ? t('userDashboard.recentActivity.earningPending') : t('userDashboard.recentActivity.earningApproved'),
        description: `$${earning.amount} from ${earning.type} - ${earning.description}`,
        timestamp: earning.date,
        status: earning.status as any,
        icon: <GiftOutlined />,
        color: earning.status === 'paid' ? '#52c41a' : earning.status === 'pending' ? '#faad14' : '#1890ff',
        actionUrl: '/user-dashboard?menu=earnings'
      });
    });
    
    // Add withdrawal activities
    withdrawals.forEach(withdrawal => {
      activities.push({
        id: `withdrawal-${withdrawal.id}`,
        type: 'withdrawal',
        title: withdrawal.status === 'completed' ? t('userDashboard.recentActivity.withdrawalCompleted') : withdrawal.status === 'pending' ? t('userDashboard.recentActivity.withdrawalPending') : t('userDashboard.recentActivity.withdrawalFailed'),
        description: `$${withdrawal.amount} to ${withdrawal.accountDetails}`,
        timestamp: withdrawal.date,
        status: withdrawal.status as any,
        icon: <DollarOutlined />,
        color: withdrawal.status === 'completed' ? '#52c41a' : withdrawal.status === 'failed' ? '#ff4d4f' : '#faad14',
        actionUrl: '/user-dashboard?menu=earnings'
      });
    });
    
    // Sort by timestamp (most recent first) and limit to 20 items
    return activities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 20);
  };
  
  // Update recent activities when data changes
  useEffect(() => {
    console.log('🔄 Updating recent activities...');
    console.log('📊 Data counts:', {
      bookings: bookings.length,
      payments: payments.length,
      messages: messages.length,
      maintenanceRequests: maintenanceRequests.length,
      propertyRequests: propertyRequests.length,
      appointments: appointments.length,
      earnings: earnings.length,
      withdrawals: withdrawals.length
    });
    
    const activities = generateRecentActivities();
    console.log('✅ Generated activities:', activities.length);
    
    setRecentActivities(activities);
  }, [bookings, payments, messages, maintenanceRequests, propertyRequests, appointments, earnings, withdrawals]);
  
  // Real-time socket states
  const [socket, setSocket] = useState<Socket | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30000); // 30 seconds
  const [lastUpdateTime, setLastUpdateTime] = useState<Date>(new Date());
  
  // SeaHome Email states
  const [creatingEmail, setCreatingEmail] = useState(false);
  const [changingEmail, setChangingEmail] = useState(false);
  const [changeEmailModalVisible, setChangeEmailModalVisible] = useState(false);
  const [changeEmailForm] = Form.useForm();
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(false);

  // Check if mobile
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  // Debug SeaHome email persistence
  useEffect(() => {
    console.log('🔍 UserDashboard - User data on mount:', user);
    console.log('🔍 UserDashboard - SeaHome email:', user?.seahomeEmail);
    console.log('🔍 UserDashboard - SeaHome ID:', user?.seahomeId);
    
    // Check localStorage directly
    const savedUserData = localStorage.getItem('seahome_user');
    if (savedUserData) {
      const parsed = JSON.parse(savedUserData);
      console.log('💾 UserDashboard - Raw localStorage data:', parsed);
      console.log('💾 UserDashboard - localStorage seahomeEmail:', parsed.seahomeEmail);
      console.log('💾 UserDashboard - localStorage seahomeId:', parsed.seahomeId);
    }
  }, [user]);

  useEffect(() => {
    // Auto-select sections via query params (e.g. ?section=communications&from=visit)
    try {
      const params = new URLSearchParams(window.location.search);
      const section = params.get('section');
      const from = params.get('from');
      if (section === 'communications' && userName) {
        navigate(getUserDashboardSectionUrl(userName, 'communications'));
        if (from === 'visit' && !user?.seahomeEmail) {
          message.info('Create your SeaHome Email to request a property visit.');
        }
      }
    } catch (e) {
      // ignore if URLSearchParams not available
    }
  }, [userName, navigate, user?.seahomeEmail]);

  // Load user feedback
  const loadUserFeedback = () => {
    if (user) {
      const userId = getUserId(user) || user._id || '';
      const feedback = feedbackService.getUserFeedback(userId);
      setUserFeedback(feedback);
    }
  };

  // Load feedback when feedback-reviews menu is selected
  useEffect(() => {
    if (selectedMenu === 'feedback-reviews' && user) {
      loadUserFeedback();
    }
  }, [selectedMenu, user]);

  // Load payments when payments menu is selected
  useEffect(() => {
    if (selectedMenu === 'payments' && user) {
      loadPayments();
    }
  }, [selectedMenu, user]);

  const loadPayments = async () => {
    try {
      setLoadingPayments(true);
      const response = await paymentService.getMyPayments();
      if (response && response.success) {
        setPayments(response.data || []);
      } else {
        console.error('Payment service response:', response);
        // If no payments, set empty array instead of showing error
        setPayments([]);
        // Only show error if there's an actual error message
        if (response && response.message) {
          message.error(response.message || 'Failed to load payments');
        }
      }
    } catch (error: any) {
      console.error('Error loading payments:', error);
      // Check if it's a network error or API error
      if (error.response) {
        // API responded with error status
        const errorMessage = error.response.data?.message || error.response.data?.error || 'Failed to load payments';
        console.error('API Error:', error.response.status, errorMessage);
        // If 404 or no payments found, just set empty array
        if (error.response.status === 404) {
          setPayments([]);
        } else {
          message.error(errorMessage);
        }
      } else if (error.request) {
        // Request was made but no response received
        console.error('Network Error: No response from server');
        message.error('Network error. Please check your connection and try again.');
      } else {
        // Something else happened
        console.error('Error:', error.message);
        message.error('Failed to load payments. Please try again.');
      }
      // Set empty array on error to prevent UI issues
      setPayments([]);
    } finally {
      setLoadingPayments(false);
    }
  };

  const mockMaintenanceRequests: MaintenanceRequest[] = [
    {
      id: '1',
      propertyName: 'Sunset Beach Villa',
      title: 'Kitchen Sink Repair',
      description: 'The kitchen sink is leaking and needs immediate repair.',
      priority: 'medium',
      status: 'in_progress',
      createdAt: '2024-01-08',
      assignedTo: 'John Smith',
      estimatedCompletion: '2024-01-12'
    },
    {
      id: '2',
      propertyName: 'Downtown Luxury Apartment',
      title: 'HVAC Maintenance',
      description: 'Annual HVAC system maintenance and filter replacement.',
      priority: 'low',
      status: 'open',
      createdAt: '2024-01-10',
      assignedTo: 'Mike Johnson',
      estimatedCompletion: '2024-01-15'
    }
  ];

  const mockDocuments: Document[] = [
    {
      id: '1',
      name: 'Lease Agreement - Sunset Villa',
      type: 'lease',
      size: '2.5 MB',
      uploadedAt: '2024-01-01',
      status: 'active'
    },
    {
      id: '2',
      name: 'Rent Receipt - December 2023',
      type: 'receipt',
      size: '1.2 MB',
      uploadedAt: '2024-01-05',
      status: 'active'
    }
  ];




  // No mock data - use real API data only

  // No mock data - use real API data only

  const mockPropertyRequests: PropertyRequest[] = [
    {
      _id: '1',
      customerId: 'user1',
      customerName: 'John Doe',
      customerEmail: 'john@example.com',
      requestDate: '2024-01-15',
      status: 'pending',
      rentBudget: '¥80,000 - ¥120,000',
      initialCost: '¥200,000 - ¥300,000',
      residents: '2 people',
      moveInDate: '2024-03-01',
      layout: '2LDK',
      japaneseLevel: 'Beginner',
      visaType: 'Student Visa',
      city: 'Tokyo',
      stationName: 'Tokyo Station',
      additionalNotes: 'Looking for a place near Shibuya station with good access to universities.',
      assignedAgent: undefined,
      responseMessage: undefined,
      createdAt: '2024-01-15T00:00:00.000Z',
      updatedAt: '2024-01-15T00:00:00.000Z',
      processStage: 'request_sent',
      processHistory: [
        {
          stage: 'request_sent',
          status: 'completed',
          timestamp: '2024-01-15T10:30:00Z',
          description: 'Property request submitted successfully'
        }
      ],
      appliedApartments: [],
      currentStage: {
        stage: 'request_sent',
        status: 'completed',
        timestamp: '2024-01-15T10:30:00Z',
        description: 'Property request submitted successfully'
      }
    },
    {
      _id: '2',
      customerId: 'user1',
      customerName: 'John Doe',
      customerEmail: 'john@example.com',
      requestDate: '2024-01-10',
      status: 'in_progress',
      rentBudget: '¥60,000 - ¥90,000',
      initialCost: '¥150,000 - ¥250,000',
      residents: '1 person',
      moveInDate: '2024-02-15',
      layout: '1K',
      japaneseLevel: 'Intermediate',
      visaType: 'Working Visa',
      city: 'Osaka',
      stationName: 'Umeda Station',
      additionalNotes: 'Prefer furnished apartment with balcony.',
      assignedAgent: 'Yuki Tanaka',
      responseMessage: 'We found 3 properties matching your criteria. Will contact you within 24 hours.',
      createdAt: '2024-01-10T00:00:00.000Z',
      updatedAt: '2024-01-12T00:00:00.000Z',
      processStage: 'apartments_sent',
      processHistory: [
        {
          stage: 'request_sent',
          status: 'completed',
          timestamp: '2024-01-10T14:20:00Z',
          description: 'Property request submitted successfully'
        },
        {
          stage: 'company_searching',
          status: 'completed',
          timestamp: '2024-01-11T09:00:00Z',
          description: 'SeaHome Net started searching for apartments'
        },
        {
          stage: 'apartments_sent',
          status: 'completed',
          timestamp: '2024-01-12T09:15:00Z',
          description: '3 suitable apartments found and sent to user'
        }
      ],
      appliedApartments: [
        {
          id: 'apt1',
          name: 'Sunshine Heights 1K',
          address: '2-3-4 Umeda, Osaka',
          rent: 75000,
          layout: '1K',
          image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=300',
          status: 'applied',
          appliedDate: '2024-01-12T15:30:00Z',
          managementCompany: 'Osaka Property Management',
          applicationNotes: 'Pet-friendly apartment with balcony'
        },
        {
          id: 'apt2',
          name: 'Green Garden Studio',
          address: '5-6-7 Umeda, Osaka',
          rent: 68000,
          layout: '1K',
          image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=300',
          status: 'applied',
          appliedDate: '2024-01-12T16:00:00Z',
          managementCompany: 'Green Real Estate',
          applicationNotes: 'Newly renovated studio near station'
        }
      ],
      currentStage: {
        stage: 'apartments_sent',
        status: 'completed',
        timestamp: '2024-01-12T09:15:00Z',
        description: '3 suitable apartments found and sent to user'
      }
    },
    {
      _id: '3',
      customerId: 'user1',
      customerName: 'John Doe',
      customerEmail: 'john@example.com',
      requestDate: '2024-01-05',
      status: 'completed',
      rentBudget: '¥100,000 - ¥150,000',
      initialCost: '¥300,000 - ¥400,000',
      residents: '3 people',
      moveInDate: '2024-01-20',
      layout: '3LDK',
      japaneseLevel: 'Advanced',
      visaType: 'Permanent Resident',
      city: 'Yokohama',
      stationName: 'Yokohama Station',
      additionalNotes: 'Family with children, need good schools nearby.',
      assignedAgent: 'Sachintha Abeysinghe',
      responseMessage: 'Successfully found and secured your apartment. Welcome to your new home!',
      createdAt: '2024-01-05T00:00:00.000Z',
      updatedAt: '2024-01-18T00:00:00.000Z',
      processStage: 'result',
      processHistory: [
        {
          stage: 'request_sent',
          status: 'completed',
          timestamp: '2024-01-05T16:45:00Z',
          description: 'Property request submitted successfully'
        },
        {
          stage: 'company_searching',
          status: 'completed',
          timestamp: '2024-01-06T10:00:00Z',
          description: 'SeaHome Net started searching for apartments'
        },
        {
          stage: 'apartments_sent',
          status: 'completed',
          timestamp: '2024-01-07T14:30:00Z',
          description: '2 suitable apartments found and sent to user'
        },
        {
          stage: 'user_applied',
          status: 'completed',
          timestamp: '2024-01-08T11:20:00Z',
          description: 'User applied for Yokohama Family Apartment'
        },
        {
          stage: 'management_review',
          status: 'completed',
          timestamp: '2024-01-10T09:15:00Z',
          description: 'Application reviewed by Yokohama Property Management'
        },
        {
          stage: 'owner_examination',
          status: 'completed',
          timestamp: '2024-01-15T16:45:00Z',
          description: 'Owner approved the application'
        },
        {
          stage: 'result',
          status: 'completed',
          timestamp: '2024-01-18T11:30:00Z',
          description: 'Application approved! Welcome to your new home!'
        }
      ],
      appliedApartments: [
        {
          id: 'apt3',
          name: 'Yokohama Family Apartment',
          address: '1-2-3 Yokohama Station, Yokohama',
          rent: 120000,
          layout: '3LDK',
          image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=300',
          status: 'approved',
          appliedDate: '2024-01-08T11:20:00Z',
          managementCompany: 'Yokohama Property Management',
          ownerName: 'Mr. Tanaka',
          applicationNotes: 'Perfect family apartment with 3 bedrooms and parking'
        }
      ],
      currentStage: {
        stage: 'result',
        status: 'completed',
        timestamp: '2024-01-18T11:30:00Z',
        description: 'Application approved! Welcome to your new home!'
      }
    }
  ];

  // Load favorites function
  const loadFavorites = () => {
    try {
      console.log('❤️ Loading favorites...');
      const userFavorites = favoritesService.getFavorites();
      console.log('❤️ Found favorites:', userFavorites.length);
      setFavourites(userFavorites);
    } catch (error) {
      console.error('❌ Error loading favorites:', error);
      setFavourites([]);
    }
  };

  // Load real property requests function
  const loadPropertyRequests = async () => {
    try {
      console.log('🔍 Loading property requests for user...');
      console.log('👤 Current user:', user?.email, getUserId(user));
      console.log('🔑 Auth token present:', !!localStorage.getItem('seahome_token'));
      
      // Check if user is authenticated
      if (!isUserAuthenticated(user)) {
        console.log('⚠️ User not authenticated, showing empty state');
        setPropertyRequests([]);
        return;
      }

      // Test API connectivity first
      console.log('🧪 Testing API connectivity...');
      const testResponse = await fetch(`${API_BASE_URL.replace('/api', '')}/health`);
      console.log('🏥 Health check response:', testResponse.status, testResponse.ok);
      
      // Fetch both regular property requests and homepage property requests
      console.log('📡 Making API calls...');
      const [propertyRequestsResponse, homepageRequestsResponse] = await Promise.allSettled([
        apartmentService.getUserPropertyRequests(),
        apartmentService.getUserHomepagePropertyRequests()
      ]);
      
      let allPropertyRequests: any[] = [];
      
      // Add regular property requests
      if (propertyRequestsResponse.status === 'fulfilled' && propertyRequestsResponse.value.success && propertyRequestsResponse.value.data) {
        console.log('📋 Regular property requests:', propertyRequestsResponse.value.data);
        // Mark as regular property requests
        const regularRequests = propertyRequestsResponse.value.data.map((req: any) => ({
          ...req,
          requestSource: 'regular' as const
        }));
        allPropertyRequests = [...allPropertyRequests, ...regularRequests];
      } else {
        console.log('❌ Regular property requests failed:', propertyRequestsResponse.status, 
          propertyRequestsResponse.status === 'fulfilled' ? propertyRequestsResponse.value : 'Rejected');
      }
      
      // Add homepage property requests for this user
      if (homepageRequestsResponse.status === 'fulfilled' && homepageRequestsResponse.value.success && homepageRequestsResponse.value.data) {
        console.log('🏠 Homepage property requests:', homepageRequestsResponse.value.data);
        // Mark as homepage property requests
        const homepageRequests = homepageRequestsResponse.value.data.map((req: any) => ({
          ...req,
          requestSource: 'homepage' as const
        }));
        allPropertyRequests = [...allPropertyRequests, ...homepageRequests];
      } else {
        console.log('❌ Homepage property requests failed:', homepageRequestsResponse.status, 
          homepageRequestsResponse.status === 'fulfilled' ? homepageRequestsResponse.value : 'Rejected');
      }
      
      console.log('✅ Combined property requests response:', allPropertyRequests);
      
      // Additional frontend filtering to ensure only this user's requests are shown
      const currentUserId = getUserId(user);
      const currentUserEmail = user?.email;
      
      const filteredRequests = allPropertyRequests.filter((request: any) => {
        // Filter by customerId, customerUserId, or customerEmail
        const matchesUserId = request.customerId === currentUserId || 
                             request.customerId?.toString() === currentUserId?.toString() ||
                             request.customerUserId === currentUserId ||
                             request.customerUserId?.toString() === currentUserId?.toString();
        const matchesEmail = request.customerEmail?.toLowerCase() === currentUserEmail?.toLowerCase();
        
        return matchesUserId || matchesEmail;
      });
      
      console.log(`🔍 Filtered ${allPropertyRequests.length} requests to ${filteredRequests.length} for user ${currentUserId}`);
      
      setPropertyRequests(filteredRequests);
      
      setLastUpdateTime(new Date());
      
      if (filteredRequests.length === 0) {
        console.log('ℹ️ No property requests found for user');
        // Don't add mock data - just show empty state
        console.log('✅ No property requests to display');
      } else {
        console.log(`✅ Loaded ${filteredRequests.length} property requests`);
      }
    } catch (error) {
      console.error('❌ Error loading property requests:', error);
      setPropertyRequests([]);
      message.error('Failed to load property requests. Please try refreshing.');
    }
  };

  useEffect(() => {
    console.log('🔍 UserDashboard loaded for user:', user);
    console.log('🔍 User ID:', getUserId(user));
    console.log('🔍 User role:', user?.role);
    console.log('🔍 Auth token present:', !!localStorage.getItem('seahome_token'));
    
    setProperties([]);
    setBookings([]);
    setMessages([]);
    setPayments([]);
    setMaintenanceRequests([]);
    setDocuments([]);

    console.log('🚀 Calling loadPropertyRequests...');
    loadPropertyRequests();
    
    console.log('❤️ Loading favorites...');
    loadFavorites();
    
    // Listen for storage changes (when favorites are added/removed from other tabs)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'seahome_favorites') {
        console.log('❤️ Favorites changed in another tab, reloading...');
        loadFavorites();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // Listen for custom favorites change events (same tab)
    const handleFavoritesChange = (e: CustomEvent) => {
      console.log('❤️ Favorites changed in same tab:', e.detail);
      loadFavorites();
    };
    
    window.addEventListener('favoritesChanged', handleFavoritesChange as EventListener);
    
    // Initialize real-time socket connection
    const initializeSocket = () => {
      const token = localStorage.getItem('seahome_token');
      const currentUser = user;
      
      if (token && currentUser) {
        console.log('🔌 Initializing Socket.IO connection for property requests...');
        
        const socketServerUrl = getSocketUrl();
        const newSocket = io(socketServerUrl, {
          auth: {
            token: token
          },
          transports: ['websocket', 'polling'],
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          reconnectionAttempts: 5,
          timeout: 20000
        });
        
        newSocket.on('connect', () => {
          console.log('✅ Socket.IO connected for property requests with ID:', newSocket.id);
          setSocketConnected(true);
          
          // Join user-specific room for property request updates
          newSocket.emit('join_property_requests', {
            userId: currentUser._id || currentUser.id,
            userEmail: currentUser.email
          });
        });
        
        newSocket.on('connect_error', (error) => {
          // Only log if it's not a transport error (which is common during initial connection)
          if (error.message && !error.message.includes('websocket error') && !error.message.includes('TransportError')) {
            console.error('❌ Socket.IO connection error:', error);
          }
          setSocketConnected(false);
        });

        newSocket.on('reconnect_attempt', () => {
          console.log('🔄 Socket.IO reconnection attempt...');
        });

        newSocket.on('reconnect', (attemptNumber) => {
          console.log(`✅ Socket.IO reconnected after ${attemptNumber} attempts`);
          setSocketConnected(true);
        });

        newSocket.on('reconnect_error', (error) => {
          // Suppress transport errors during reconnection
          if (error.message && !error.message.includes('websocket error') && !error.message.includes('TransportError')) {
            console.error('❌ Socket.IO reconnection error:', error);
          }
        });

        newSocket.on('reconnect_failed', () => {
          console.error('❌ Socket.IO reconnection failed after all attempts');
          setSocketConnected(false);
        });
        
        // Listen for property request updates
        newSocket.on('property_request_updated', (data) => {
          console.log('🔄 Property request updated via socket:', data);
          message.info('Property request status updated!');
          setLastUpdateTime(new Date());
          loadPropertyRequests(); // Refresh data
        });
        
        newSocket.on('property_request_created', (data) => {
          console.log('🆕 New property request created via socket:', data);
          message.success('New property request received!');
          setLastUpdateTime(new Date());
          loadPropertyRequests(); // Refresh data
        });
        
        newSocket.on('property_request_deleted', (data) => {
          console.log('🗑️ Property request deleted via socket:', data);
          message.warning('Property request was removed.');
          setLastUpdateTime(new Date());
          loadPropertyRequests(); // Refresh data
        });
        
        newSocket.on('disconnect', () => {
          console.log('❌ Socket.IO disconnected');
          setSocketConnected(false);
        });
        
        setSocket(newSocket);
      } else {
        console.log('⚠️ Socket.IO connection skipped - missing token or currentUser');
      }
    };
    
    initializeSocket();
    
    // Set up auto-refresh interval
    let refreshTimer: NodeJS.Timeout;
    if (autoRefresh) {
      refreshTimer = setInterval(() => {
        console.log('🔄 Auto-refreshing property requests...');
        loadPropertyRequests();
      }, refreshInterval);
    }
    
    // Cleanup function
    return () => {
      if (socket) {
        console.log('🧹 Cleaning up Socket.IO connection');
        socket.disconnect();
      }
      if (refreshTimer) {
        clearInterval(refreshTimer);
      }
      // Cleanup event listeners
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('favoritesChanged', handleFavoritesChange as EventListener);
    };
  }, []);

  // Load visit requests (my visits) on mount
  useEffect(() => {
    const loadMyVisitRequests = async () => {
      try {
        console.log('🔍 Loading visit requests for user (standalone effect)...');
        const response = await visitRequestService.getMyVisitRequests();
        console.log('✅ Visit requests response:', response);
        if (response.success && response.data) {
          setAppointments(response.data);
        } else {
          console.log('❌ No visit requests found or error:', response.message);
          setAppointments([]);
        }
      } catch (error) {
        console.error('❌ Error loading visit requests (standalone):', error);
        setAppointments([]);
      }
    };
    loadMyVisitRequests();
  }, []);

  // Load lent apartments
  useEffect(() => {
    const loadLentApartments = async () => {
      try {
        setLoadingLentApartments(true);
        const response = await apartmentService.getMyLentApartments();
        if (response.success && response.data) {
          setLentApartments(response.data);
        } else {
          setLentApartments([]);
        }
      } catch (error) {
        console.error('Error loading lent apartments:', error);
        setLentApartments([]);
      } finally {
        setLoadingLentApartments(false);
      }
    };
    loadLentApartments();
  }, []);

  // Load my applications
  useEffect(() => {
    const loadMyApplications = async () => {
      try {
        setLoadingApplications(true);
        const response = await apartmentApplicationService.getMyApplications();
        if (response.success && response.data) {
          setMyApplications(response.data);
        } else {
          setMyApplications([]);
        }
      } catch (error) {
        console.error('Error loading applications:', error);
        setMyApplications([]);
      } finally {
        setLoadingApplications(false);
      }
    };
    loadMyApplications();
  }, []);

  // Debug SeaHome email persistence on mount
  useEffect(() => {
    console.log('🔍 UserDashboard - User data on mount:', user);
    console.log('🔍 UserDashboard - SeaHome email:', user?.seahomeEmail);
    console.log('🔍 UserDashboard - SeaHome ID:', user?.seahomeId);
    const savedUserData = localStorage.getItem('seahome_user');
    if (savedUserData) {
      const parsed = JSON.parse(savedUserData);
      console.log('💾 UserDashboard - Raw localStorage data:', parsed);
      console.log('💾 UserDashboard - localStorage seahomeEmail:', parsed.seahomeEmail);
      console.log('💾 UserDashboard - localStorage seahomeId:', parsed.seahomeId);
    }
  }, [user]);

  // Check if user has rented properties
  const hasRentedProperties = properties.some(p => p.status === 'rented' || p.status === 'owned');

  const friendAccountsStorageKey = useMemo(() => {
    // Use email-based key so data persists even if userId shape changes across sessions.
    const emailKey = user?.email ? String(user.email).toLowerCase().trim() : '';
    if (emailKey) return `seahome_user_friends_email_${emailKey}`;

    const uid = user ? (getUserId(user) || (user as any)._id || (user as any).id) : 'anonymous';
    return `seahome_user_friends_${uid}`;
  }, [user]);

  const friendPropertyRequestsStorageKey = useMemo(() => {
    const emailKey = user?.email ? String(user.email).toLowerCase().trim() : '';
    if (emailKey) return `seahome_user_friend_property_requests_email_${emailKey}`;

    const uid = user ? (getUserId(user) || (user as any)._id || (user as any).id) : 'anonymous';
    return `seahome_user_friend_property_requests_${uid}`;
  }, [user]);

  useEffect(() => {
    try {
      // Migration: merge any old key variants into the current key.
      const uid = user ? (getUserId(user) || (user as any)._id || (user as any).id) : 'anonymous';
      const legacyKeys = [
        `seahome_user_friends_${uid}`,
        `seahome_user_friends_anonymous`,
      ];

      const currentRaw = localStorage.getItem(friendAccountsStorageKey);
      const currentParsed = currentRaw ? JSON.parse(currentRaw) : [];
      const currentList: FriendAccount[] = Array.isArray(currentParsed) ? currentParsed : [];

      const legacyLists: FriendAccount[] = legacyKeys.flatMap((k) => {
        try {
          const raw = localStorage.getItem(k);
          if (!raw) return [];
          const parsed = JSON.parse(raw);
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      });

      const mergedMap = new Map<string, FriendAccount>();
      [...legacyLists, ...currentList].forEach((f) => {
        if (!f?.email) return;
        mergedMap.set(String(f.email).toLowerCase().trim(), f);
      });

      const merged = Array.from(mergedMap.values());
      setFriendAccounts(merged);

      // Write merged list to the current key so it survives refresh/login.
      localStorage.setItem(friendAccountsStorageKey, JSON.stringify(merged));
    } catch {
      setFriendAccounts([]);
    }
  }, [friendAccountsStorageKey, user]);

  useEffect(() => {
    try {
      localStorage.setItem(friendAccountsStorageKey, JSON.stringify(friendAccounts));
    } catch {
      // ignore storage errors
    }
  }, [friendAccountsStorageKey, friendAccounts]);

  useEffect(() => {
    try {
      const uid = user ? (getUserId(user) || (user as any)._id || (user as any).id) : 'anonymous';
      const legacyKeys = [
        `seahome_user_friend_property_requests_${uid}`,
        `seahome_user_friend_property_requests_anonymous`,
      ];

      const currentRaw = localStorage.getItem(friendPropertyRequestsStorageKey);
      const currentParsed = currentRaw ? JSON.parse(currentRaw) : [];
      const currentList: FriendPropertyRequest[] = Array.isArray(currentParsed) ? currentParsed : [];

      const legacyLists: FriendPropertyRequest[] = legacyKeys.flatMap((k) => {
        try {
          const raw = localStorage.getItem(k);
          if (!raw) return [];
          const parsed = JSON.parse(raw);
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      });

      const merged = [...legacyLists, ...currentList];
      setFriendPropertyRequests(merged);
      localStorage.setItem(friendPropertyRequestsStorageKey, JSON.stringify(merged));
    } catch {
      setFriendPropertyRequests([]);
    }
  }, [friendPropertyRequestsStorageKey, user]);

  useEffect(() => {
    try {
      localStorage.setItem(friendPropertyRequestsStorageKey, JSON.stringify(friendPropertyRequests));
    } catch {
      // ignore storage errors
    }
  }, [friendPropertyRequestsStorageKey, friendPropertyRequests]);

  const generateTempPassword = () => {
    // Avoid punctuation that commonly breaks copy/paste or URI encoding.
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
    let out = '';
    for (let i = 0; i < 12; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
    return out;
  };

  useEffect(() => {
    if (introduceModalVisible) {
      introduceForm.setFieldsValue({
        friendPassword: generateTempPassword(),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [introduceModalVisible]);

  const handleIntroduceClick = () => {
    if (hasRentedProperties) {
      setIntroduceModalVisible(true);
    } else {
      Modal.confirm({
        title: 'Introduce and Earn Request',
        content: 'You need to have rented a property from SeaHome Net to introduce friends. Would you like to send a request to admin for approval?',
        okText: 'Send Request',
        cancelText: 'Cancel',
        onOk: () => {
          // Send request to admin
          message.success('Request sent to admin for approval. You will be notified once approved.');
        }
      });
    }
  };

  const openFriendsPropertyRequests = () => {
    setFriendsPropertyRequestsModalVisible(true);
    if (friendAccounts.length > 0) {
      const f = friendAccounts[0];
      friendsPropertyRequestForm.setFieldsValue({
        friendEmail: f.email,
        city: '',
        stations: [],
        rentBudget: undefined,
        initialCost: undefined,
        residents: undefined,
        numberOfPersons: undefined,
        moveInDate: undefined,
        layout: undefined,
        nationality: '',
        japaneseLevel: undefined,
        yearsInJapan: undefined,
        visaType: undefined,
        additionalNotes: '',
      });
    } else {
      friendsPropertyRequestForm.resetFields();
    }
  };

  const handleCreateFriendPropertyRequest = async (values: any) => {
    const friend = friendAccounts.find(f => f.email === values.friendEmail);
    if (!friend) {
      message.error('Please select a customer registered under you.');
      return;
    }

    try {
      setCreatingFriendPropertyRequest(true);

      const stations: string[] = Array.isArray(values.stations) ? values.stations : [];
      const stationName = stations.length > 0 ? stations.join(', ') : (values.stationName || '');

      const moveInDateISO = values.moveInDate ? dayjs(values.moveInDate).toISOString() : '';

      const combinedNotesParts: string[] = [];
      if (values.nationality) combinedNotesParts.push(`Nationality: ${values.nationality}`);
      if (typeof values.yearsInJapan !== 'undefined' && values.yearsInJapan !== null && values.yearsInJapan !== '') {
        combinedNotesParts.push(`How many years in Japan: ${values.yearsInJapan}`);
      }
      if (stations.length > 0) combinedNotesParts.push(`Stations: ${stations.join(', ')}`);
      if (values.additionalNotes) combinedNotesParts.push(`Other Requests: ${values.additionalNotes}`);

      const payload = {
        customerId: friend.id,
        customerName: friend.name,
        customerEmail: friend.email,
        requestDate: new Date().toISOString(),
        status: 'pending' as const,
        rentBudget: values.rentBudget ? String(values.rentBudget) : '',
        initialCost: values.initialCost ? String(values.initialCost) : '',
        residents: values.residents ? String(values.residents) : '',
        numberOfPersons: values.numberOfPersons ? String(values.numberOfPersons) : '',
        moveInDate: moveInDateISO,
        layout: values.layout ? String(values.layout) : '',
        japaneseLevel: values.japaneseLevel ? String(values.japaneseLevel) : '',
        visaType: values.visaType ? String(values.visaType) : '',
        city: values.city ? String(values.city) : '',
        stationName,
        additionalNotes: combinedNotesParts.join('\n').trim(),
      };

      const resp: any = await housingRequestService.submitHousingRequest(payload);

      if (!resp?.success) {
        message.error(resp?.message || 'Failed to create request');
        return;
      }

      const serverId = resp?.data?._id || resp?.data?.id;
      const saved: FriendPropertyRequest = {
        id: `${Date.now()}`,
        serverId: serverId ? String(serverId) : undefined,
        friendEmail: friend.email,
        friendName: friend.name,
        createdAt: new Date().toISOString(),
        payload,
      };

      setFriendPropertyRequests(prev => [saved, ...prev]);
      message.success('Property request created successfully!');
      setFriendsPropertyRequestsModalVisible(false);
      friendsPropertyRequestForm.resetFields();
    } catch (err: any) {
      console.error('Create friend property request error:', err);
      message.error(err?.response?.data?.message || err?.message || 'Failed to create request');
    } finally {
      setCreatingFriendPropertyRequest(false);
    }
  };

  const handleIntroduceSubmit = async (values: any) => {
    try {
      setCreatingFriendAccount(true);

      const token = localStorage.getItem('seahome_token');
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name: values.friendName,
          email: values.friendEmail,
          password: values.friendPassword,
          role: 'user',
          phone: values.friendPhone,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      let data: any = null;
      if (contentType.includes('application/json')) {
        data = await response.json().catch(() => null);
      } else {
        data = await response.json().catch(() => null);
      }

      if (!response.ok || !data?.success) {
        const backendMessage =
          data?.message ||
          data?.error ||
          (Array.isArray(data?.errors) && (data.errors[0]?.msg || data.errors[0]?.message)) ||
          '';

        if (response.status === 409) {
          message.error(backendMessage || 'An account with this email already exists.');
          return;
        }
        message.error(backendMessage || `Failed to create user account (${response.status} ${response.statusText})`);
        return;
      }

      const friendId = data?.data?.userId || data?.data?._id || data?.data?.id || `${Date.now()}`;
      const newFriend: FriendAccount = {
        id: String(friendId),
        name: values.friendName,
        email: values.friendEmail,
        phone: values.friendPhone,
        createdAt: new Date().toISOString(),
      };

      setFriendAccounts(prev => [newFriend, ...prev]);

      Modal.success({
        title: 'User account created',
        content: (
          <div>
            <div><strong>Email:</strong> {values.friendEmail}</div>
            <div><strong>Temporary Password:</strong> {values.friendPassword}</div>
            <div style={{ marginTop: 8, color: '#666' }}>
              Save these details and share them with your friend.
            </div>
          </div>
        ),
      });

      setIntroduceModalVisible(false);
      introduceForm.resetFields();
      if (userName) navigate(getUserDashboardSectionUrl(userName, 'my-friends'));
    } catch (err: any) {
      console.error('Create friend account error:', err);
      message.error('Network error. Please try again.');
    } finally {
      setCreatingFriendAccount(false);
    }
  };

  const handleWithdrawalSubmit = (values: any) => {
    console.log('Withdrawal form values:', values);
    const newWithdrawal: Withdrawal = {
      id: Date.now().toString(),
      amount: values.amount,
      method: values.method,
      status: 'pending',
      date: new Date().toISOString().split('T')[0],
      accountDetails: values.accountDetails
    };
    setWithdrawals(prev => [newWithdrawal, ...prev]);
    message.success('Withdrawal request submitted successfully! You will receive your payment within 3-5 business days.');
    setWithdrawalModalVisible(false);
    withdrawalForm.resetFields();
  };

  const handleWorkWithUsClick = () => {
    setWorkWithUsModalVisible(true);
  };

  const handleCommentSubmit = async (values: any) => {
    if (!user) {
      message.error('Please log in to submit feedback');
      return;
    }

    try {
      setSubmittingComment(true);
      const userId = getUserId(user) || user._id || '';
      const result = await feedbackService.submitFeedback(
        {
          subject: values.subject,
          message: values.message,
          category: values.category || 'general',
          rating: values.rating
        },
        userId,
        user.name || user.email || 'User',
        user.email || ''
      );

      if (result.success) {
        message.success('Thank you for your feedback! We appreciate your input.');
        setCommentModalVisible(false);
        commentForm.resetFields();
        // Refresh feedback list
        loadUserFeedback();
      } else {
        message.error(result.message || 'Failed to submit feedback. Please try again.');
      }
    } catch (error: any) {
      console.error('Error submitting comment:', error);
      message.error('Failed to submit feedback. Please try again.');
    } finally {
      setSubmittingComment(false);
    }
  };

  // Manual refresh function for property requests
  const handleRefreshPropertyRequests = async () => {
    try {
      console.log('🔄 Manually refreshing property requests...');
      message.loading('Refreshing property requests...', 1);
      
      // Fetch both regular property requests and homepage property requests
      const [propertyRequestsResponse, homepageRequestsResponse] = await Promise.allSettled([
        apartmentService.getUserPropertyRequests(),
        apartmentService.getUserHomepagePropertyRequests()
      ]);
      
      let allPropertyRequests: any[] = [];
      
      // Add regular property requests
      if (propertyRequestsResponse.status === 'fulfilled' && propertyRequestsResponse.value.success && propertyRequestsResponse.value.data) {
        allPropertyRequests = [...allPropertyRequests, ...propertyRequestsResponse.value.data];
      }
      
      // Add homepage property requests for this user
      if (homepageRequestsResponse.status === 'fulfilled' && homepageRequestsResponse.value.success && homepageRequestsResponse.value.data) {
        allPropertyRequests = [...allPropertyRequests, ...homepageRequestsResponse.value.data];
      }
      
      // Only set real data, don't fallback to mock data
      setPropertyRequests(allPropertyRequests);
      setLastUpdateTime(new Date());
      
      if (allPropertyRequests.length > 0) {
        message.success(`Refreshed ${allPropertyRequests.length} property requests successfully!`);
      } else {
        message.info('No property requests found. Submit a new request to get started!');
      }
    } catch (error) {
      console.error('❌ Error refreshing property requests:', error);
      message.error('Failed to refresh property requests');
    }
  };

  // Clear all property requests function
  const handleClearAllPropertyRequests = () => {
    Modal.confirm({
      title: 'Clear All Property Requests',
      content: 'Are you sure you want to clear all property requests? This action cannot be undone.',
      okText: 'Clear All',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: () => {
        setPropertyRequests([]);
        setLastUpdateTime(new Date());
        message.success('All property requests cleared successfully!');
      }
    });
  };

  // Delete individual property request function
  const handleDeletePropertyRequest = async (record: PropertyRequest) => {
    Modal.confirm({
      title: 'Delete Property Request',
      content: `Are you sure you want to permanently delete this property request for ${record.city || record.stationName || 'this location'}? This action cannot be undone.`,
      okText: 'Delete Permanently',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          let deleted = false;
          let deleteError: any = null;
          
          // Determine request source and use appropriate delete method
          const requestSource = (record as any).requestSource || 'homepage'; // Default to homepage since that's what we're seeing
          
          if (requestSource === 'homepage') {
            // For homepage property requests, try user-specific endpoint first
            try {
              const result = await apartmentService.deleteUserHomepagePropertyRequest(record._id);
              if (result?.success !== false) {
                deleted = true;
                console.log('✅ Deleted from user homepage property requests endpoint');
              }
            } catch (error1: any) {
              console.log('⚠️ User homepage endpoint failed:', error1);
              deleteError = error1;
              
              // If user endpoint fails with 403, the backend doesn't allow user deletion
              // Show helpful message
              if (error1?.response?.status === 403) {
                throw new Error('You do not have permission to delete this property request. The backend may need to be updated to allow users to delete their own requests.');
              }
            }
          } else {
            // For regular property requests, use regular endpoint
            try {
              const result = await propertyRequestService.deletePropertyRequest(record._id);
              if (result?.success !== false) {
                deleted = true;
                console.log('✅ Deleted from regular property requests endpoint');
              }
            } catch (error1: any) {
              console.log('⚠️ Regular endpoint failed:', error1);
              deleteError = error1;
            }
          }
          
          if (deleted) {
            // Remove from local state immediately
            setPropertyRequests(prev => prev.filter(req => req._id !== record._id));
            setLastUpdateTime(new Date());
            
            // Reload property requests from server to ensure consistency
            message.loading('Refreshing property requests...', 1);
            await loadPropertyRequests();
            
            message.success('Property request deleted permanently!');
          } else {
            throw deleteError || new Error('Failed to delete property request from both endpoints');
          }
        } catch (error: any) {
          console.error('Error deleting property request:', error);
          
          // Provide more specific error messages
          let errorMessage = 'Failed to delete property request. Please try again.';
          
          if (error?.response?.status === 403) {
            errorMessage = 'You do not have permission to delete this property request. The backend may need to be updated to allow users to delete their own requests. Please contact support.';
          } else if (error?.response?.status === 404) {
            errorMessage = 'Property request not found. It may have already been deleted.';
          } else if (error?.response?.data?.message) {
            errorMessage = error.response.data.message;
          } else if (error?.message) {
            errorMessage = error.message;
          }
          
          message.error(errorMessage);
          
          // Even if deletion fails, reload to ensure we have the latest data
          try {
            await loadPropertyRequests();
          } catch (reloadError) {
            console.error('Error reloading property requests:', reloadError);
          }
        }
      }
    });
  };

  // Force reload data from server
  const handleForceReload = async () => {
    try {
      console.log('🔄 Force reloading property requests from server...');
      message.loading('Force reloading data from server...', 2);
      
      // Clear current data first
      setPropertyRequests([]);
      
      // Wait a moment then reload
      setTimeout(async () => {
        await loadPropertyRequests();
        message.success('Data force reloaded from server!');
      }, 1000);
    } catch (error) {
      console.error('❌ Error force reloading:', error);
      message.error('Failed to force reload data');
    }
  };

  // Handle auto-refresh interval changes
  useEffect(() => {
    if (autoRefresh) {
      const timer = setInterval(() => {
        console.log('🔄 Auto-refreshing property requests...');
        handleRefreshPropertyRequests();
      }, refreshInterval);
      
      return () => clearInterval(timer);
    }
  }, [autoRefresh, refreshInterval]);

  // Filter and sort property requests
  const filteredAndSortedPropertyRequests = useMemo(() => {
    let filtered = [...propertyRequests];

    // Apply search filter
    if (propertyRequestSearchTerm) {
      const searchLower = propertyRequestSearchTerm.toLowerCase();
      filtered = filtered.filter(request => 
        (request.customerName?.toLowerCase().includes(searchLower)) ||
        (request.customerEmail?.toLowerCase().includes(searchLower)) ||
        (request.city?.toLowerCase().includes(searchLower)) ||
        (request.stationName?.toLowerCase().includes(searchLower)) ||
        (request.layout?.toLowerCase().includes(searchLower)) ||
        (request.visaType?.toLowerCase().includes(searchLower))
      );
    }

    // Apply status filter
    if (propertyRequestStatusFilter) {
      filtered = filtered.filter(request => request.status === propertyRequestStatusFilter);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (propertyRequestSortBy) {
        case 'date':
          return new Date(b.requestDate || b.createdAt).getTime() - new Date(a.requestDate || a.createdAt).getTime();
        case 'status':
          const statusOrder: Record<string, number> = {
            'pending': 1,
            'in_progress': 2,
            'assigned': 3,
            'completed': 4,
            'cancelled': 5
          };
          return (statusOrder[a.status] || 99) - (statusOrder[b.status] || 99);
        case 'city':
          return (a.city || '').localeCompare(b.city || '');
        default:
          return 0;
      }
    });

    return filtered;
  }, [propertyRequests, propertyRequestSearchTerm, propertyRequestStatusFilter, propertyRequestSortBy]);

  const handleWorkWithUsSubmit = (values: any) => {
    console.log('Work with us form values:', values);
    message.success('Your application to work with us as a company has been submitted successfully! Our admin team will review your application and contact you within 3-5 business days.');
    setWorkWithUsModalVisible(false);
    workWithUsForm.resetFields();
  };

  // SeaHome Email handlers
  const handleCreateSeaHomeEmail = async () => {
    setCreatingEmail(true);
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        message.error('Authentication required. Please log in again.');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/users/${getUserId(user)}/generate-seahome-credentials`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ SeaHome email created:', data.data);
        message.success(`SeaHome email created successfully! Your email is: ${data.data.seahomeEmail}`);
        
        // Mark that email has been created once (so we don't show the alert again)
        localStorage.setItem('seahome_email_created_once', 'true');
        
        // Update user data in context
        const updatedUserData = {
          seahomeEmail: data.data.seahomeEmail,
          seahomeId: data.data.seahomeId
        };
        console.log('🔄 Updating user with:', updatedUserData);
        updateUser(updatedUserData);
        
        // Verify the update was saved
        setTimeout(() => {
          const savedUserData = localStorage.getItem('seahome_user');
          console.log('💾 Saved user data after update:', savedUserData ? JSON.parse(savedUserData) : null);
          
          // Show additional success message with the email
          message.success({
            content: `Your SeaHome email ${data.data.seahomeEmail} has been saved and will persist across sessions!`,
            duration: 5,
          });
        }, 100);
      } else {
        const errorData = await response.json();
        if (response.status === 401) {
          message.error('Authentication required. Please log in again.');
        } else if (response.status === 400) {
          message.error(errorData.message || 'Failed to create SeaHome email');
        } else {
          message.error('Failed to create SeaHome email. Please try again.');
        }
      }
    } catch (error) {
      console.error('Error creating SeaHome email:', error);
      message.error('Failed to create SeaHome email. Please try again.');
    } finally {
      setCreatingEmail(false);
    }
  };


  const handleCopySeaHomeEmail = () => {
    if (user?.seahomeEmail) {
      navigator.clipboard.writeText(user.seahomeEmail);
      message.success('SeaHome email copied to clipboard!');
    }
  };

  const handleChangeSeaHomeEmail = () => {
    // Check if email has already been changed
    if (user?.seahomeEmailChanged) {
      message.warning('You can only change your Seamail email once. Your current email is permanent and cannot be changed again.');
      return;
    }
    setChangeEmailModalVisible(true);
    changeEmailForm.resetFields();
  };

  // Check if email is available
  const checkEmailAvailability = async (emailName: string): Promise<boolean> => {
    if (!emailName || emailName.length < 3) {
      return true; // Don't check if too short
    }
    
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) return true;

      const response = await fetch(`${API_BASE_URL}/users/check-seahome-email-availability`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ emailName }),
      });

      if (response.ok) {
        const data = await response.json();
        return data.available === true;
      }
      return false;
    } catch (error) {
      console.error('Error checking email availability:', error);
      return true; // Allow on error to not block user
    }
  };

  const handleChangeEmailSubmit = async (values: any) => {
    setChangingEmail(true);
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        message.error('Authentication required. Please log in again.');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/users/${getUserId(user)}/change-seahome-email`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          newEmailName: values.emailName
        }),
      });

      if (response.ok) {
        const data = await response.json();
        message.success(`SeaHome email changed successfully! Your new email is: ${data.data.seahomeEmail}`);
        message.warning('This is your one-time email change. Your email is now permanent and cannot be changed again.');
        updateUser({
          seahomeEmail: data.data.seahomeEmail,
          seahomeEmailChanged: data.data.seahomeEmailChanged || true
        });
        setChangeEmailModalVisible(false);
        
        // Show additional success message
        setTimeout(() => {
          message.success({
            content: `Your SeaHome email has been updated and will persist across sessions!`,
            duration: 4,
          });
        }, 100);
      } else {
        const errorData = await response.json();
        if (response.status === 400) {
          const errorMessage = errorData.message || 'Email name is already in use or you have already changed your email once';
          
          // If the error is about email already in use, set it on the form field
          if (errorMessage.includes('already in use')) {
            changeEmailForm.setFields([
              {
                name: 'emailName',
                errors: ['This email is already in use by another user. Please choose a different email name.']
              }
            ]);
          } else {
            message.error(errorMessage);
          }
        } else if (response.status === 401) {
          message.error('Authentication required. Please log in again.');
        } else {
          message.error('Failed to change SeaHome email. Please try again.');
        }
      }
    } catch (error) {
      console.error('Error changing SeaHome email:', error);
      message.error('Failed to change SeaHome email. Please try again.');
    } finally {
      setChangingEmail(false);
    }
  };

  // Delete booking handler
  const handleDeleteBooking = async (bookingId: string) => {
    Modal.confirm({
      title: 'Delete Booking',
      content: 'Are you sure you want to permanently delete this booking? This action cannot be undone.',
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          // Remove from state (bookings are currently frontend-only)
          setBookings(prevBookings => prevBookings.filter(b => b.id !== bookingId));
          message.success('Booking deleted successfully');
        } catch (error) {
          console.error('Error deleting booking:', error);
          message.error('Failed to delete booking. Please try again.');
        }
      }
    });
  };

  // View visit request handler
  const handleViewVisitRequest = (visitRequest: VisitRequest) => {
    setSelectedVisitRequest(visitRequest);
    setViewVisitRequestModalVisible(true);
  };

  // Modify visit request handler
  const handleModifyVisitRequest = (visitRequest: VisitRequest) => {
    setSelectedVisitRequest(visitRequest);
    editVisitRequestForm.setFieldsValue({
      preferredDate: dayjs(visitRequest.preferredDate),
      preferredTime: visitRequest.preferredTime,
      additionalNotes: visitRequest.additionalNotes || ''
    });
    setEditVisitRequestModalVisible(true);
  };

  // Update visit request handler
  const handleUpdateVisitRequest = async (values: any) => {
    if (!selectedVisitRequest) return;

    setUpdatingVisitRequest(true);
    try {
      const updateData = {
        preferredDate: values.preferredDate.format('YYYY-MM-DD'),
        preferredTime: values.preferredTime,
        additionalNotes: values.additionalNotes || ''
      };

      let updated = false;

      // Try to update via visit request service first
      try {
        const result = await visitRequestService.updateVisitRequest(selectedVisitRequest._id, updateData);
        if (result?.success !== false) {
          updated = true;
          console.log('✅ Updated visit request:', result);
        }
      } catch (vrError: any) {
        console.log('⚠️ Visit request update failed:', vrError?.response?.status);
        
        // If visit request update fails, try appointment service for legacy appointments
        if (vrError?.response?.status === 404 || vrError?.response?.data?.message?.includes('not found')) {
          try {
            await appointmentService.updateAppointment(selectedVisitRequest._id, {
              date: updateData.preferredDate,
              time: updateData.preferredTime,
              notes: updateData.additionalNotes
            });
            updated = true;
            console.log('✅ Updated as appointment');
          } catch (apptError: any) {
            console.error('❌ Appointment update also failed:', apptError);
            throw apptError;
          }
        } else {
          throw vrError;
        }
      }

      if (updated) {
        message.success('Visit request updated successfully');
        setEditVisitRequestModalVisible(false);
        setSelectedVisitRequest(null);
        editVisitRequestForm.resetFields();
        
        // Reload visit requests
        const response = await visitRequestService.getMyVisitRequests();
        if (response.success && response.data) {
          setAppointments(response.data);
        } else {
          setAppointments([]);
        }
      }
    } catch (error: any) {
      console.error('Error updating visit request:', error);
      message.error(error?.response?.data?.message || 'Failed to update visit request. Please try again.');
    } finally {
      setUpdatingVisitRequest(false);
    }
  };

  // Delete visit request handler
  const handleDeleteVisitRequest = async (visitRequestId: string) => {
    Modal.confirm({
      title: 'Delete Visit Request',
      content: 'Are you sure you want to permanently delete this visit request? This action cannot be undone.',
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          let deleted = false;
          let lastError: any = null;

          // Try visit request endpoint first
          try {
            console.log('🗑️ Attempting to delete visit request:', visitRequestId);
            const result = await visitRequestService.deleteVisitRequest(visitRequestId);
            if (result?.success !== false) {
              deleted = true;
              console.log('✅ Deleted visit request:', visitRequestId);
            } else {
              lastError = { message: result?.message || 'Delete failed' };
            }
          } catch (vrError: any) {
            console.log('⚠️ Visit request delete failed:', vrError?.response?.status, vrError?.response?.data?.message);
            lastError = vrError;
            
            // If visit request delete fails with 404, try appointment delete (legacy appointments)
            if (vrError?.response?.status === 404) {
              console.log('🔄 Visit request not found, trying as legacy appointment...');
              try {
                // Try using deleteAppointment instead of cancelAppointment for actual deletion
                const result = await appointmentService.cancelAppointment(visitRequestId);
                if (result?.success !== false) {
                  deleted = true;
                  console.log('✅ Deleted as legacy appointment:', visitRequestId);
                } else {
                  lastError = { message: result?.message || 'Appointment not found' };
                }
              } catch (apptError: any) {
                console.log('⚠️ Appointment delete also failed:', apptError?.response?.status, apptError?.response?.data?.message);
                // If both fail with 404, it means the record doesn't exist
                if (apptError?.response?.status === 404) {
                  lastError = { 
                    message: 'Visit request not found. It may have already been deleted.',
                    response: { status: 404 }
                  };
                } else {
                  lastError = apptError;
                }
              }
            }
          }

          if (deleted) {
            message.success('Visit request deleted successfully');
          } else if (lastError?.response?.status === 404) {
            // If 404, the visit request may already be deleted, so remove it from the UI anyway
            message.warning('Visit request not found. Removing from list...');
          } else {
            // Provide more helpful error messages
            let errorMessage = 'Failed to delete visit request';
            if (lastError?.response?.status === 403) {
              errorMessage = 'You do not have permission to delete this visit request.';
            } else if (lastError?.response?.data?.message) {
              errorMessage = lastError.response.data.message;
            } else if (lastError?.message) {
              errorMessage = lastError.message;
            }
            message.error(errorMessage);
            return; // Don't remove from UI if there was a real error
          }

          // Remove from UI immediately (optimistic update)
          setAppointments(prevAppointments => 
            prevAppointments.filter(appointment => appointment._id !== visitRequestId)
          );

          // Reload visit requests to ensure sync with backend
          try {
            const response = await visitRequestService.getMyVisitRequests();
            if (response.success && response.data) {
              setAppointments(response.data);
            }
          } catch (reloadError) {
            console.error('Error reloading visit requests:', reloadError);
            // Keep the optimistic update even if reload fails
          }
        } catch (error: any) {
          console.error('Error deleting visit request:', error);
          message.error('Failed to delete visit request. Please try again.');
        }
      }
    });
  };

  // Calendar handlers
  const getBookingsForDate = (date: dayjs.Dayjs) => {
    const dateStr = date.format('YYYY-MM-DD');
    return bookings.filter(booking => {
      const checkIn = dayjs(booking.checkIn).format('YYYY-MM-DD');
      const checkOut = dayjs(booking.checkOut).format('YYYY-MM-DD');
      return dateStr >= checkIn && dateStr <= checkOut;
    });
  };

  const getVisitRequestsForDate = (date: dayjs.Dayjs) => {
    const dateStr = date.format('YYYY-MM-DD');
    return appointments.filter(appointment => {
      const visitDate = dayjs(appointment.preferredDate).format('YYYY-MM-DD');
      return dateStr === visitDate;
    });
  };

  const handleCalendarDateSelect = (date: dayjs.Dayjs) => {
    setSelectedCalendarDate(date);
    const dateBookings = getBookingsForDate(date);
    const dateVisitRequests = getVisitRequestsForDate(date);
    
    if (dateBookings.length > 0 || dateVisitRequests.length > 0) {
      setCalendarDetailsModalVisible(true);
    } else {
      message.info('No bookings or visit requests for this date');
    }
  };

  const dateCellRender = (date: dayjs.Dayjs) => {
    const dateBookings = getBookingsForDate(date);
    const dateVisitRequests = getVisitRequestsForDate(date);
    const hasBookings = dateBookings.length > 0;
    const hasVisitRequests = dateVisitRequests.length > 0;

    if (hasBookings || hasVisitRequests) {
      return (
        <div style={{ 
          minHeight: '24px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          {hasBookings && (
            <div style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              backgroundColor: '#1890ff',
              marginBottom: '2px'
            }} />
          )}
          {hasVisitRequests && (
            <div style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              backgroundColor: '#52c41a',
              marginBottom: '2px'
            }} />
          )}
        </div>
      );
    }
    return null;
  };

  // Profile image upload handlers
  const handleProfileImageClick = () => {
    console.log('🖱️ Profile image clicked, opening modal');
    setProfileImageModalVisible(true);
  };

  const handleImageUpload = (info: any) => {
    console.log('📸 Image upload triggered:', info);
    const file = info.file.originFileObj || info.file;
    console.log('📁 File object:', file);
    
    if (file) {
      console.log('✅ File selected:', file.name, file.type, file.size);
      setProfileImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        console.log('🖼️ Image preview created:', result ? 'Yes' : 'No');
        setProfileImagePreview(result);
      };
      reader.readAsDataURL(file);
    } else {
      console.error('❌ No file found in upload info');
    }
  };

  const handleImageUploadSubmit = async () => {
    if (!profileImageFile) {
      message.error('Please select an image first');
      return;
    }

    setUploadingImage(true);
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        message.error('Authentication required. Please log in again.');
        return;
      }

      // Convert image to base64 for persistent storage
      const convertToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      };

      const base64Image = await convertToBase64(profileImageFile);
      console.log('📸 Converted image to base64, length:', base64Image.length);
      
      try {
        const formData = new FormData();
        formData.append('avatar', profileImageFile);

        const response = await fetch(`${API_BASE_URL}/api/users/${getUserId(user)}/upload-avatar`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          console.log('✅ Profile image uploaded successfully:', data);
          message.success('Profile image updated successfully!');
          updateUser({
            avatar: data.data.avatarUrl
          });
          
          // Clear any preserved avatar since we now have a server-stored one
          localStorage.removeItem('seahome_preserved_avatar');
          console.log('🧹 Cleared preserved avatar after successful server upload');
        } else {
          const errorData = await response.json();
          console.error('❌ API upload failed:', errorData);
          // Fallback to base64 storage
          message.warning('Server upload failed. Saving locally for now.');
          updateUser({
            avatar: base64Image
          });
        }
      } catch (apiError) {
        console.error('❌ API error, using fallback:', apiError);
        // Fallback to base64 storage
        message.warning('Server upload failed. Saving locally for now.');
        updateUser({
          avatar: base64Image
        });
      }

      setProfileImageModalVisible(false);
      setProfileImageFile(null);
      setProfileImagePreview('');
      
    } catch (error) {
      console.error('Error uploading profile image:', error);
      message.error('Failed to upload profile image. Please try again.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleImageUploadCancel = () => {
    setProfileImageModalVisible(false);
    setProfileImageFile(null);
    setProfileImagePreview('');
  };

  // Calculate total earnings
  const totalEarnings = earnings.reduce((sum, earning) => sum + earning.amount, 0);
  const totalPaid = earnings.filter(e => e.status === 'paid').reduce((sum, earning) => sum + earning.amount, 0);
  const totalPending = earnings.filter(e => e.status === 'pending' || e.status === 'approved').reduce((sum, earning) => sum + earning.amount, 0);
  const totalWithdrawn = withdrawals.filter(w => w.status === 'completed').reduce((sum, withdrawal) => sum + withdrawal.amount, 0);
  const availableBalance = totalPaid - totalWithdrawn;



  const menuItems = [
    // Overview
    {
      key: 'overview',
      icon: <DashboardOutlined />,
      label: t('userDashboard.menu.overview', 'Overview')
    },
    // Recent Activity
    {
      key: 'recent-activity',
      icon: <BellOutlined />,
      label: t('userDashboard.menu.recentActivity', 'Recent Activity')
    },
    // Bookings
    {
      key: 'bookings',
      icon: <CalendarOutlined />,
      label: t('userDashboard.menu.bookings')
    },
    // Chat In Chat
    {
      key: 'chatspot',
      icon: <MessageOutlined />,
      label: t('userDashboard.menu.chatspot', 'Chat In Chat')
    },
    // Seamail
    {
      key: 'communications',
      icon: <MessageOutlined />,
      label: t('userDashboard.menu.communications', 'Seamail')
    },
    // Divider - Property Management
    {
      type: 'divider' as const,
      key: 'divider-property-management'
    },
    {
      type: 'group' as const,
      label: t('userDashboard.menu.propertyManagement', '🔹 Property Management'),
      children: [
        {
          key: 'properties',
          icon: <HomeOutlined />,
          label: t('userDashboard.menu.properties')
        },
        {
          key: 'property-requests',
          icon: <FileTextOutlined />,
          label: t('userDashboard.menu.propertyRequests')
        },
        {
          key: 'maintenance',
          icon: <ToolOutlined />,
          label: t('userDashboard.menu.maintenance')
        },
        {
          key: 'documents',
          icon: <FileTextOutlined />,
          label: t('userDashboard.menu.documents')
        }
      ]
    },
    // Divider - Finance
    {
      type: 'divider' as const,
      key: 'divider-finance'
    },
    {
      type: 'group' as const,
      label: t('userDashboard.menu.finance', '🔹 Finance'),
      children: [
        {
          key: 'payments',
          icon: <DollarOutlined />,
          label: t('userDashboard.menu.payments')
        },
        {
          key: 'earnings',
          icon: <GiftOutlined />,
          label: t('userDashboard.menu.earnings')
        }
      ]
    },
    // Divider - User & Community
    {
      type: 'divider' as const,
      key: 'divider-user-community'
    },
    {
      type: 'group' as const,
      label: t('userDashboard.menu.userAndCommunity', '🔹 User & Community'),
      children: [
        {
          key: 'favourites',
          icon: <HeartOutlined />,
          label: t('userDashboard.menu.favourites')
        },
        {
          key: 'my-friends',
          icon: <UsergroupAddOutlined />,
          label: t('userDashboard.menu.myFriends', 'My Friends')
        },
        {
          key: 'community',
          icon: <TeamOutlined />,
          label: t('userDashboard.menu.community')
        },
        {
          key: 'profile',
          icon: <UserOutlined />,
          label: t('userDashboard.menu.profile')
        },
        {
          key: 'feedback-reviews',
          icon: <StarOutlined />,
          label: t('userDashboard.menu.feedbackReviews', 'Feedback & Reviews')
        }
      ]
    }
  ];

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }} className="user-dashboard">
      {/* Desktop Sidebar */}
      {!isMobile && (
        <Sider
          width={220}
          className="user-dashboard-sidebar"
          style={{
            background: '#fff',
            boxShadow: '2px 0 8px rgba(0,0,0,0.1)',
            position: 'fixed',
            left: 0,
            top: isMobile ? 48 : 68, /* Start below site header (Header height) */
            height: isMobile ? 'calc(100vh - 48px)' : 'calc(100vh - 68px)',
            zIndex: 998,
            overflowY: 'scroll',
            overflowX: 'hidden',
            borderTop: 'none',
            paddingTop: 0,
            marginTop: 0,
            WebkitOverflowScrolling: 'touch' /* Smooth scrolling on iOS */
          }}
        >
          <Menu
            mode="inline"
            selectedKeys={[selectedMenu]}
            items={menuItems}
            onClick={({ key }) => {
              if (key.startsWith('divider-')) return;
              if (userName && DASHBOARD_SECTION_KEYS.has(key)) {
                navigate(getUserDashboardSectionUrl(userName, key));
              }
            }}
            style={{ 
              borderRight: 0, 
              padding: '8px 0',
              paddingTop: '16px',
              marginTop: 0,
              background: '#fff',
              fontSize: '14px'
            }}
            theme="light"
            className="user-dashboard-menu"
          />
        </Sider>
      )}

      {/* Mobile Drawer - Hamburger Menu */}
      <Drawer
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <MenuFoldOutlined style={{ fontSize: '20px' }} />
            <span style={{ fontSize: '18px', fontWeight: '600' }}>{t('userDashboard.menu.title')}</span>
          </div>
        }
        placement="left"
        onClose={() => setSidebarVisible(false)}
        open={sidebarVisible}
        bodyStyle={{ padding: 0 }}
        width={280}
        zIndex={1000}
        closable={true}
        maskClosable={true}
      >
        <Menu
          mode="inline"
          selectedKeys={[selectedMenu]}
          items={menuItems}
          onClick={({ key }) => {
            if (key.startsWith('divider-')) return;
            if (userName && DASHBOARD_SECTION_KEYS.has(key)) {
              navigate(getUserDashboardSectionUrl(userName, key));
              setSidebarVisible(false);
            }
          }}
          style={{ 
            borderRight: 0, 
            padding: '8px 0',
            paddingTop: '8px',
            marginTop: 0,
            background: '#fff',
            fontSize: '14px'
          }}
          theme="light"
          className="user-dashboard-menu"
        />
      </Drawer>

      <Layout style={{ 
        marginLeft: isMobile ? 0 : 220, 
        padding: 0, 
        minHeight: `calc(100vh - ${isMobile ? '66px' : '76px'})`
      }}>
        <Header
          style={{
            background: '#fff',
            padding: isMobile ? '0 12px' : '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            height: isMobile ? '64px' : '88px',
            position: 'sticky',
            top: 0,
            zIndex: 999,
            width: '100%',
            overflow: 'visible'
          }}
        >
          {/* Left Side: Mobile Menu Toggle, Back Button, and Home Button */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: isMobile ? '8px' : '12px',
            flex: isMobile ? '0 0 auto' : 'none',
            minWidth: isMobile ? 'auto' : 'none',
            position: 'relative',
            zIndex: 10,
            overflow: 'visible'
          }}>
            {/* Mobile Menu Toggle - Hamburger Button */}
            {isMobile && (
              <Button
                type="default"
                icon={<MenuUnfoldOutlined />}
                onClick={() => setSidebarVisible(true)}
                aria-label="Open menu"
                style={{
                  fontSize: '20px',
                  width: 40,
                  height: 40,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '8px',
                  border: '1px solid #d9d9d9',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  backgroundColor: '#fff',
                  flexShrink: 0,
                  padding: 0,
                  minWidth: 40
                }}
              />
            )}

            {/* Back Button - Always Visible */}
            <Button
              type="default"
              icon={<LeftOutlined style={{ 
                fontSize: isMobile ? '18px' : '16px',
                color: isMobile ? '#1890ff' : '#fff',
                fontWeight: 'bold'
              }} />}
              onClick={() => {
                if (window.history.length > 1) {
                  navigate(-1);
                } else {
                  navigate('/');
                }
              }}
              aria-label="Go back"
              className="dashboard-nav-button"
              data-mobile-nav="true"
              style={{
                fontSize: isMobile ? '18px' : '16px',
                height: isMobile ? 44 : 42,
                width: isMobile ? 44 : 'auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: isMobile ? '10px' : '10px',
                border: isMobile ? '2px solid #1890ff' : 'none',
                boxShadow: isMobile ? '0 2px 8px rgba(24, 144, 255, 0.2)' : '0 2px 8px rgba(102, 126, 234, 0.15)',
                background: isMobile ? '#fff' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: isMobile ? '#1890ff' : '#fff',
                padding: isMobile ? '0' : '0 20px',
                fontWeight: isMobile ? '600' : '500',
                transition: 'all 0.3s ease',
                flexShrink: 0,
                minWidth: isMobile ? 44 : 'auto',
                cursor: 'pointer',
                position: 'relative',
                zIndex: 1
              }}
              onMouseEnter={(e) => {
                if (!isMobile) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.25)';
                } else {
                  e.currentTarget.style.background = '#e6f7ff';
                  e.currentTarget.style.borderColor = '#40a9ff';
                  e.currentTarget.style.transform = 'scale(0.98)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isMobile) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(102, 126, 234, 0.15)';
                } else {
                  e.currentTarget.style.background = '#fff';
                  e.currentTarget.style.borderColor = '#1890ff';
                  e.currentTarget.style.transform = 'scale(1)';
                }
              }}
            >
              {!isMobile && <span style={{ marginLeft: '8px', fontSize: '14px' }}>Back</span>}
            </Button>

            {/* Home Button */}
            <Button
              type="default"
              icon={<HomeOutlined />}
              onClick={() => navigate('/')}
              aria-label="Go to home page"
              className="dashboard-nav-button"
              data-mobile-nav="true"
              style={{
                fontSize: isMobile ? '20px' : '16px',
                height: isMobile ? 44 : 42,
                width: isMobile ? 44 : 'auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: isMobile ? '10px' : '10px',
                border: isMobile ? '1px solid #e8e8e8' : 'none',
                boxShadow: isMobile ? '0 2px 6px rgba(0,0,0,0.12)' : '0 2px 8px rgba(102, 126, 234, 0.15)',
                background: isMobile ? '#f8f9fa' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: isMobile ? '#333' : '#fff',
                padding: isMobile ? '0' : '0 20px',
                fontWeight: isMobile ? '500' : '500',
                transition: 'all 0.3s ease',
                flexShrink: 0,
                minWidth: isMobile ? 44 : 'auto',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                if (!isMobile) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.25)';
                } else {
                  e.currentTarget.style.background = '#e9ecef';
                  e.currentTarget.style.transform = 'scale(0.98)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isMobile) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(102, 126, 234, 0.15)';
                } else {
                  e.currentTarget.style.background = '#f8f9fa';
                  e.currentTarget.style.transform = 'scale(1)';
                }
              }}
            >
              {!isMobile && <span style={{ marginLeft: '8px', fontSize: '14px' }}>Home</span>}
            </Button>
          </div>

          {/* Right Side: Comment Button, User Info and Avatar */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: isMobile ? '8px' : '16px', 
            flex: isMobile ? '0 0 auto' : 1, 
            justifyContent: 'flex-end',
            flexShrink: 0
          }}>
            {/* Comment/Feedback Button */}
            <Button
              type="default"
              icon={<CommentOutlined />}
              onClick={() => setCommentModalVisible(true)}
              aria-label="Add comment or feedback"
              style={{
                fontSize: isMobile ? '18px' : '16px',
                height: isMobile ? 44 : 42,
                width: isMobile ? 44 : 'auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: isMobile ? '10px' : '10px',
                border: isMobile ? '1px solid #e8e8e8' : 'none',
                boxShadow: isMobile ? '0 2px 6px rgba(0,0,0,0.12)' : '0 2px 8px rgba(220, 38, 38, 0.15)',
                background: isMobile ? '#fff' : 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
                color: isMobile ? '#dc2626' : '#fff',
                padding: isMobile ? '0' : '0 20px',
                fontWeight: isMobile ? '500' : '500',
                transition: 'all 0.3s ease',
                flexShrink: 0,
                minWidth: isMobile ? 44 : 'auto',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                if (!isMobile) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(220, 38, 38, 0.25)';
                } else {
                  e.currentTarget.style.background = '#fef2f2';
                  e.currentTarget.style.transform = 'scale(0.98)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isMobile) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(220, 38, 38, 0.15)';
                } else {
                  e.currentTarget.style.background = '#fff';
                  e.currentTarget.style.transform = 'scale(1)';
                }
              }}
            >
              {!isMobile && <span style={{ marginLeft: '8px', fontSize: '14px' }}>Feedback</span>}
            </Button>

            {!isMobile && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                {user?.seahomeEmail && (
                  <div style={{ marginBottom: '4px' }}>
                    <Typography.Text type="secondary" style={{ fontSize: '13px', lineHeight: '1.2', margin: 0 }}>
                      <MailOutlined style={{ marginRight: '6px' }} />
                      {user.seahomeEmail}
                    </Typography.Text>
                    {user?.seahomeId && (
                      <Typography.Text type="secondary" style={{ fontSize: '13px', lineHeight: '1.2', margin: '0 0 0 16px' }}>
                        <IdcardOutlined style={{ marginRight: '6px' }} />
                        ID: {user.seahomeId}
                      </Typography.Text>
                    )}
                  </div>
                )}
              </div>
            )}
            <Avatar
              size={isMobile ? 'default' : 'large'}
              src={user?.avatar && user.avatar.trim() !== '' ? user.avatar : undefined}
              style={{ 
                backgroundColor: '#1890ff',
                flexShrink: 0,
                cursor: 'pointer'
              }}
            >
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </Avatar>
          </div>
        </Header>

        <Content style={{ 
          padding: isMobile ? '8px 16px 16px 16px' : '8px 24px 24px 24px', 
          background: '#f5f5f5', 
          minHeight: isMobile ? 'calc(100vh - 80px)' : 'calc(100vh - 88px)' 
        }}>
          {selectedMenu === 'overview' && (
            <div>
              {/* Enhanced Welcome Section with Glassmorphism */}
              <div style={{ 
                marginBottom: isMobile ? 16 : 32,
                padding: isMobile ? '20px' : '40px',
                background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.95) 0%, rgba(118, 75, 162, 0.95) 50%, rgba(114, 46, 209, 0.95) 100%)',
                borderRadius: isMobile ? 16 : 20,
                color: 'white',
                boxShadow: '0 8px 32px rgba(102, 126, 234, 0.4)',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div style={{
                  position: 'absolute',
                  top: isMobile ? -30 : -50,
                  right: isMobile ? -30 : -50,
                  width: isMobile ? 120 : 200,
                  height: isMobile ? 120 : 200,
                  background: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: '50%',
                  filter: 'blur(40px)'
                }} />
                <div style={{
                  position: 'absolute',
                  bottom: isMobile ? -20 : -30,
                  left: isMobile ? -20 : -30,
                  width: isMobile ? 100 : 150,
                  height: isMobile ? 100 : 150,
                  background: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: '50%',
                  filter: 'blur(30px)'
                }} />
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 10 : 12, marginBottom: isMobile ? 10 : 12 }}>
                    <div style={{
                      width: isMobile ? 48 : 56,
                      height: isMobile ? 48 : 56,
                      borderRadius: '50%',
                      background: 'rgba(255, 255, 255, 0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backdropFilter: 'blur(10px)',
                      border: '2px solid rgba(255, 255, 255, 0.3)',
                      flexShrink: 0
                    }}>
                      <UserOutlined style={{ fontSize: isMobile ? 24 : 28, color: 'white' }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Title level={2} style={{ 
                        color: 'white', 
                        margin: 0, 
                        fontSize: isMobile ? '20px' : '32px', 
                        fontWeight: 700,
                        lineHeight: 1.2,
                        wordBreak: 'break-word'
                      }}>
                        {t('userDashboard.welcome', { name: user?.name || 'User' })}
                      </Title>
                      <Text style={{ 
                        color: 'rgba(255,255,255,0.9)', 
                        fontSize: isMobile ? '13px' : '16px', 
                        display: 'block', 
                        marginTop: isMobile ? 2 : 4 
                      }}>
                        {dayjs().format('dddd, MMMM DD, YYYY')}
                      </Text>
                    </div>
                  </div>
                  <Paragraph style={{ 
                    color: 'rgba(255,255,255,0.95)', 
                    margin: 0, 
                    fontSize: isMobile ? '14px' : '18px', 
                    lineHeight: 1.6 
                  }}>
                    {t('userDashboard.welcomeMessage')}
                  </Paragraph>
                </div>
              </div>

              {/* Advanced Statistics Cards with Hover Effects */}
              <Row 
                gutter={isMobile ? [4, 4] : [20, 20]} 
                style={{ 
                  marginBottom: isMobile ? 16 : 32,
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: isMobile ? 'stretch' : 'flex-start'
                }}
              >
                <Col xs={6} sm={12} lg={6} style={{ marginBottom: isMobile ? 12 : 0 }}>
                  <Card 
                    hoverable={!isMobile}
                    style={{ 
                      borderRadius: isMobile ? 12 : 16, 
                      boxShadow: '0 4px 20px rgba(102, 126, 234, 0.15)',
                      border: 'none',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      cursor: isMobile ? 'default' : 'pointer',
                      overflow: 'hidden',
                      position: 'relative',
                      height: isMobile ? '100%' : 'auto',
                      minHeight: isMobile ? '90px' : 'auto',
                      display: 'flex',
                      flexDirection: 'column'
                    }}
                    bodyStyle={{ padding: isMobile ? '8px' : '16px', position: 'relative', zIndex: 1, flex: 1, display: 'flex', flexDirection: 'column' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.boxShadow = '0 8px 30px rgba(102, 126, 234, 0.3)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 4px 20px rgba(102, 126, 234, 0.15)';
                    }}
                  >
                    <div style={{
                      position: 'absolute',
                      top: -15,
                      right: -15,
                      width: 70,
                      height: 70,
                      background: 'rgba(255, 255, 255, 0.1)',
                      borderRadius: '50%',
                      filter: 'blur(20px)'
                    }} />
                    <Statistic
                      title={<span style={{ color: 'rgba(255,255,255,0.9)', fontSize: isMobile ? '8px' : '11px', fontWeight: 500, letterSpacing: '0.5px' }}>{t('userDashboard.overview.myProperties')}</span>}
                      value={properties.length}
                      valueStyle={{ color: 'white', fontSize: isMobile ? '16px' : '28px', fontWeight: 700, marginTop: isMobile ? 2 : 4 }}
                      prefix={<HomeOutlined style={{ color: 'rgba(255,255,255,0.9)', fontSize: isMobile ? 12 : 20, marginRight: isMobile ? 2 : 6 }} />}
                    />
                    <div style={{ marginTop: isMobile ? 4 : 10, display: 'flex', alignItems: 'center', gap: isMobile ? 2 : 6 }}>
                      <RiseOutlined style={{ color: 'rgba(255,255,255,0.8)', fontSize: isMobile ? 8 : 12 }} />
                      <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: isMobile ? '8px' : '11px' }}>Active</Text>
                    </div>
                  </Card>
                </Col>
                <Col xs={6} sm={12} lg={6} style={{ marginBottom: isMobile ? 12 : 0 }}>
                  <Card 
                    hoverable={!isMobile}
                    style={{ 
                      borderRadius: isMobile ? 12 : 16, 
                      boxShadow: '0 4px 20px rgba(82, 196, 26, 0.15)',
                      border: 'none',
                      background: 'linear-gradient(135deg, #52c41a 0%, #73d13d 100%)',
                      color: 'white',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      cursor: isMobile ? 'default' : 'pointer',
                      overflow: 'hidden',
                      position: 'relative',
                      width: '100%',
                      height: isMobile ? '100%' : 'auto',
                      minHeight: isMobile ? '90px' : 'auto',
                      display: 'flex',
                      flexDirection: 'column'
                    }}
                    bodyStyle={{ padding: isMobile ? '8px' : '16px', position: 'relative', zIndex: 1, flex: 1, display: 'flex', flexDirection: 'column' }}
                    onMouseEnter={(e) => {
                      if (!isMobile) {
                        e.currentTarget.style.transform = 'translateY(-4px)';
                        e.currentTarget.style.boxShadow = '0 8px 30px rgba(82, 196, 26, 0.3)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isMobile) {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 4px 20px rgba(82, 196, 26, 0.15)';
                      }
                    }}
                  >
                    <div style={{
                      position: 'absolute',
                      top: -15,
                      right: -15,
                      width: 70,
                      height: 70,
                      background: 'rgba(255, 255, 255, 0.1)',
                      borderRadius: '50%',
                      filter: 'blur(20px)'
                    }} />
                    <Statistic
                      title={<span style={{ color: 'rgba(255,255,255,0.9)', fontSize: isMobile ? '8px' : '11px', fontWeight: 500, letterSpacing: '0.5px' }}>{t('userDashboard.overview.activeBookings')}</span>}
                      value={bookings.filter(b => b.status === 'upcoming' || b.status === 'active').length}
                      valueStyle={{ color: 'white', fontSize: isMobile ? '16px' : '28px', fontWeight: 700, marginTop: isMobile ? 2 : 4 }}
                      prefix={<CalendarOutlined style={{ color: 'rgba(255,255,255,0.9)', fontSize: isMobile ? 12 : 20, marginRight: isMobile ? 2 : 6 }} />}
                    />
                    <div style={{ marginTop: isMobile ? 4 : 10, display: 'flex', alignItems: 'center', gap: isMobile ? 2 : 6 }}>
                      <ClockCircleOutlined style={{ color: 'rgba(255,255,255,0.8)', fontSize: isMobile ? 8 : 12 }} />
                      <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: isMobile ? '8px' : '11px' }}>Scheduled</Text>
                    </div>
                  </Card>
                </Col>
                <Col xs={6} sm={12} lg={6} style={{ marginBottom: isMobile ? 12 : 0 }}>
                  <Card 
                    hoverable={!isMobile}
                    style={{ 
                      borderRadius: isMobile ? 12 : 16, 
                      boxShadow: '0 4px 20px rgba(114, 46, 209, 0.15)',
                      border: 'none',
                      background: 'linear-gradient(135deg, #722ed1 0%, #9254de 100%)',
                      color: 'white',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      cursor: isMobile ? 'default' : 'pointer',
                      overflow: 'hidden',
                      position: 'relative',
                      width: '100%',
                      height: isMobile ? '100%' : 'auto',
                      minHeight: isMobile ? '90px' : 'auto',
                      display: 'flex',
                      flexDirection: 'column'
                    }}
                    bodyStyle={{ padding: isMobile ? '8px' : '16px', position: 'relative', zIndex: 1, flex: 1, display: 'flex', flexDirection: 'column' }}
                    onMouseEnter={(e) => {
                      if (!isMobile) {
                        e.currentTarget.style.transform = 'translateY(-4px)';
                        e.currentTarget.style.boxShadow = '0 8px 30px rgba(114, 46, 209, 0.3)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isMobile) {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 4px 20px rgba(114, 46, 209, 0.15)';
                      }
                    }}
                  >
                    <div style={{
                      position: 'absolute',
                      top: -15,
                      right: -15,
                      width: 70,
                      height: 70,
                      background: 'rgba(255, 255, 255, 0.1)',
                      borderRadius: '50%',
                      filter: 'blur(20px)'
                    }} />
                    <Statistic
                      title={<span style={{ color: 'rgba(255,255,255,0.9)', fontSize: isMobile ? '8px' : '11px', fontWeight: 500, letterSpacing: '0.5px' }}>{t('userDashboard.overview.propertyRequests')}</span>}
                      value={propertyRequests.filter(r => r.status === 'pending' || r.status === 'in_progress').length}
                      valueStyle={{ color: 'white', fontSize: isMobile ? '16px' : '28px', fontWeight: 700, marginTop: isMobile ? 2 : 4 }}
                      prefix={<FileTextOutlined style={{ color: 'rgba(255,255,255,0.9)', fontSize: isMobile ? 12 : 20, marginRight: isMobile ? 2 : 6 }} />}
                    />
                    <div style={{ marginTop: isMobile ? 4 : 10, display: 'flex', alignItems: 'center', gap: isMobile ? 2 : 6 }}>
                      <FileTextOutlined style={{ color: 'rgba(255,255,255,0.8)', fontSize: isMobile ? 8 : 12 }} />
                      <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: isMobile ? '8px' : '11px' }}>Under Review</Text>
                    </div>
                  </Card>
                </Col>
                <Col xs={6} sm={12} lg={6} style={{ marginBottom: isMobile ? 12 : 0 }}>
                  <Card 
                    hoverable={!isMobile}
                    style={{ 
                      borderRadius: isMobile ? 12 : 16, 
                      boxShadow: '0 4px 20px rgba(250, 173, 20, 0.15)',
                      border: 'none',
                      background: 'linear-gradient(135deg, #fa8c16 0%, #ffa940 100%)',
                      color: 'white',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      cursor: isMobile ? 'default' : 'pointer',
                      overflow: 'hidden',
                      position: 'relative',
                      width: '100%',
                      height: isMobile ? '100%' : 'auto',
                      minHeight: isMobile ? '90px' : 'auto',
                      display: 'flex',
                      flexDirection: 'column'
                    }}
                    bodyStyle={{ padding: isMobile ? '8px' : '16px', position: 'relative', zIndex: 1, flex: 1, display: 'flex', flexDirection: 'column' }}
                    onMouseEnter={(e) => {
                      if (!isMobile) {
                        e.currentTarget.style.transform = 'translateY(-4px)';
                        e.currentTarget.style.boxShadow = '0 8px 30px rgba(250, 140, 22, 0.3)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isMobile) {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 4px 20px rgba(250, 140, 22, 0.15)';
                      }
                    }}
                  >
                    <div style={{
                      position: 'absolute',
                      top: -15,
                      right: -15,
                      width: 70,
                      height: 70,
                      background: 'rgba(255, 255, 255, 0.1)',
                      borderRadius: '50%',
                      filter: 'blur(20px)'
                    }} />
                    <Statistic
                      title={<span style={{ color: 'rgba(255,255,255,0.9)', fontSize: isMobile ? '8px' : '11px', fontWeight: 500, letterSpacing: '0.5px' }}>Appointments</span>}
                      value={0}
                      valueStyle={{ color: 'white', fontSize: isMobile ? '16px' : '28px', fontWeight: 700, marginTop: isMobile ? 2 : 4 }}
                      prefix={<CalendarOutlined style={{ color: 'rgba(255,255,255,0.9)', fontSize: isMobile ? 12 : 20, marginRight: isMobile ? 2 : 6 }} />}
                    />
                    <div style={{ marginTop: isMobile ? 4 : 10, display: 'flex', alignItems: 'center', gap: isMobile ? 2 : 6 }}>
                      <CheckCircleOutlined style={{ color: 'rgba(255,255,255,0.8)', fontSize: isMobile ? 8 : 12 }} />
                      <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: isMobile ? '8px' : '11px' }}>Confirmed</Text>
                    </div>
                  </Card>
                </Col>
              </Row>

              {/* Lent Apartments Section */}
              {lentApartments.length > 0 && (
                <Row gutter={isMobile ? [12, 12] : [20, 20]} style={{ marginBottom: isMobile ? 20 : 32 }}>
                  <Col xs={24}>
                    <Card
                      title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <HomeOutlined style={{ fontSize: 20, color: '#1890ff' }} />
                          <span style={{ fontSize: '18px', fontWeight: 700 }}>My Lent Apartments</span>
                        </div>
                      }
                      style={{ 
                        borderRadius: 20, 
                        boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
                        border: 'none'
                      }}
                      loading={loadingLentApartments}
                    >
                      <Row gutter={isMobile ? [12, 12] : [16, 16]}>
                        {lentApartments.map((apartment: any) => (
                          <Col xs={24} sm={12} lg={8} key={apartment._id}>
                            <Card
                              hoverable={!isMobile}
                              cover={
                                apartment.images && apartment.images.length > 0 ? (
                                  <img
                                    alt={apartment.title}
                                    src={normalizeImageUrl(apartment.images[0])}
                                    style={{ 
                                      height: isMobile ? 180 : 200, 
                                      objectFit: 'cover',
                                      width: '100%'
                                    }}
                                  />
                                ) : (
                                  <div style={{ 
                                    height: isMobile ? 180 : 200, 
                                    background: '#f0f0f0', 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'center' 
                                  }}>
                                    <HomeOutlined style={{ fontSize: isMobile ? 36 : 48, color: '#d9d9d9' }} />
                                  </div>
                                )
                              }
                              style={{ 
                                borderRadius: isMobile ? 12 : 12,
                                marginBottom: isMobile ? 0 : 0
                              }}
                              bodyStyle={{ padding: isMobile ? '12px' : '16px' }}
                            >
                              <Card.Meta
                                title={
                                  <Text strong style={{ fontSize: isMobile ? '14px' : '16px' }}>
                                    {apartment.title}
                                  </Text>
                                }
                                description={
                                  <div>
                                    <div style={{ marginTop: isMobile ? 6 : 8, fontSize: isMobile ? '12px' : '14px' }}>
                                      <EnvironmentOutlined style={{ marginRight: 4 }} /> 
                                      <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>
                                        {apartment.location || apartment.propertyAddress}
                                      </Text>
                                    </div>
                                    <div style={{ marginTop: isMobile ? 6 : 8 }}>
                                      <Text strong style={{ 
                                        color: '#1890ff', 
                                        fontSize: isMobile ? '16px' : '18px' 
                                      }}>
                                        ¥{apartment.rent?.toLocaleString()}/month
                                      </Text>
                                    </div>
                                    <div style={{ marginTop: isMobile ? 6 : 8 }}>
                                      <Tag color="green" style={{ fontSize: isMobile ? '11px' : '12px' }}>
                                        {apartment.status === 'active' ? 'Active' : apartment.status}
                                      </Tag>
                                    </div>
                                  </div>
                                }
                              />
                            </Card>
                          </Col>
                        ))}
                      </Row>
                    </Card>
                  </Col>
                </Row>
              )}

              {/* Application Tracking Section */}
              {myApplications.length > 0 && (
                <Row gutter={isMobile ? [12, 12] : [20, 20]} style={{ marginBottom: isMobile ? 20 : 32 }}>
                  <Col xs={24}>
                    <Card
                      title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 8 : 10 }}>
                          <FileTextOutlined style={{ fontSize: isMobile ? 18 : 20, color: '#722ed1' }} />
                          <span style={{ fontSize: isMobile ? '16px' : '18px', fontWeight: 700 }}>
                            My Apartment Applications
                          </span>
                        </div>
                      }
                      style={{ 
                        borderRadius: isMobile ? 16 : 20, 
                        boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
                        border: 'none'
                      }}
                      bodyStyle={{ padding: isMobile ? '12px' : '24px' }}
                      loading={loadingApplications}
                    >
                      {myApplications.map((application: any) => {
                        const apartment = application.apartment;
                        const trackingStage = application.trackingStage || 'application_taken';
                        const stages = [
                          { key: 'application_taken', label: 'Application Taken', icon: <FileTextOutlined /> },
                          { key: 'management_company_examination', label: 'Management Company Under Examination', icon: <ClockCircleOutlined /> },
                          { key: 'management_company_pass', label: 'Management Company Passed', icon: <CheckCircleOutlined /> },
                          { key: 'guarantee_company_examination', label: 'Guarantee Company Under Examination', icon: <ClockCircleOutlined /> },
                          { key: 'guarantee_company_pass', label: 'Guarantee Company Passed', icon: <CheckCircleOutlined /> },
                          { key: 'moving_date_set', label: 'Moving Date Set', icon: <CalendarOutlined /> },
                          { key: 'contract_started', label: 'Contract Started', icon: <KeyOutlined /> },
                          { key: 'completed', label: 'Completed', icon: <CheckCircleOutlined /> }
                        ];
                        const currentStageIndex = stages.findIndex(s => s.key === trackingStage);
                        const isCompleted = trackingStage === 'completed';
                        const showUtilities = isCompleted && application.utilityCompanies;
                        const showCancellation = application.contractCancelled;

                        return (
                          <Card
                            key={application._id}
                            style={{ 
                              marginBottom: isMobile ? 12 : 16, 
                              borderRadius: isMobile ? 10 : 12 
                            }}
                            bodyStyle={{ padding: isMobile ? '12px' : '16px' }}
                            title={
                              <div>
                                <Text strong style={{ fontSize: isMobile ? '14px' : '16px' }}>
                                  {apartment?.title || 'Apartment Application'}
                                </Text>
                                <div style={{ marginTop: isMobile ? 4 : 4 }}>
                                  <Tag 
                                    color={application.status === 'approved' ? 'green' : application.status === 'rejected' ? 'red' : 'orange'}
                                    style={{ fontSize: isMobile ? '11px' : '12px' }}
                                  >
                                    {application.status}
                                  </Tag>
                                </div>
                              </div>
                            }
                          >
                            {/* Tracking Timeline */}
                            <div style={{ marginBottom: isMobile ? 16 : 24 }}>
                              <Timeline
                                mode={isMobile ? 'left' : 'left'}
                                items={stages.map((stage, index) => {
                                  const isActive = index <= currentStageIndex;
                                  const isCurrent = index === currentStageIndex;
                                  return {
                                    color: isActive ? (isCurrent ? '#1890ff' : '#52c41a') : '#d9d9d9',
                                    children: (
                                      <div>
                                        <div style={{ 
                                          display: 'flex', 
                                          alignItems: 'flex-start', 
                                          gap: isMobile ? 6 : 8,
                                          flexWrap: 'wrap'
                                        }}>
                                          <span style={{ fontSize: isMobile ? '14px' : '16px' }}>{stage.icon}</span>
                                          <Text 
                                            strong={isCurrent} 
                                            style={{ 
                                              color: isActive ? (isCurrent ? '#1890ff' : '#52c41a') : '#8c8c8c',
                                              fontSize: isMobile ? '12px' : '14px',
                                              lineHeight: '1.4'
                                            }}
                                          >
                                            {stage.label}
                                          </Text>
                                        </div>
                                        {isCurrent && (
                                          <div style={{ marginTop: 4, marginLeft: isMobile ? 20 : 24 }}>
                                            <Text type="secondary" style={{ fontSize: isMobile ? '11px' : '12px' }}>
                                              Current Stage
                                            </Text>
                                          </div>
                                        )}
                                      </div>
                                    )
                                  };
                                })}
                              />
                            </div>

                            {/* Moving Date and Contract Start Date */}
                            {(application.movingDate || application.contractStartDate) && (
                              <div style={{ 
                                marginBottom: isMobile ? 12 : 16, 
                                padding: isMobile ? '12px' : '16px', 
                                background: '#f5f5f5', 
                                borderRadius: isMobile ? 6 : 8 
                              }}>
                                <Title level={5} style={{ fontSize: isMobile ? '14px' : '16px', marginBottom: isMobile ? 8 : 12 }}>
                                  Important Dates
                                </Title>
                                {application.movingDate && (
                                  <div style={{ marginTop: isMobile ? 6 : 8, fontSize: isMobile ? '12px' : '14px' }}>
                                    <CalendarOutlined style={{ marginRight: 6 }} /> 
                                    <Text strong style={{ fontSize: isMobile ? '12px' : '14px' }}>Moving Date: </Text>
                                    <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>
                                      {dayjs(application.movingDate).format('MMMM DD, YYYY')}
                                    </Text>
                                  </div>
                                )}
                                {application.contractStartDate && (
                                  <div style={{ marginTop: isMobile ? 6 : 8, fontSize: isMobile ? '12px' : '14px' }}>
                                    <KeyOutlined style={{ marginRight: 6 }} /> 
                                    <Text strong style={{ fontSize: isMobile ? '12px' : '14px' }}>Contract Start Date: </Text>
                                    <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>
                                      {dayjs(application.contractStartDate).format('MMMM DD, YYYY')}
                                    </Text>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Utility Companies */}
                            {showUtilities && (
                              <div style={{ marginBottom: isMobile ? 12 : 16 }}>
                                <Title level={5} style={{ fontSize: isMobile ? '14px' : '16px', marginBottom: isMobile ? 8 : 12 }}>
                                  Utility Companies
                                </Title>
                                <Row gutter={isMobile ? [12, 12] : [16, 16]} style={{ marginTop: isMobile ? 8 : 12 }}>
                                  {application.utilityCompanies.gas && (
                                    <Col xs={24} sm={24} md={8}>
                                      <Card 
                                        size="small" 
                                        title={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>Gas</span>}
                                        bodyStyle={{ padding: isMobile ? '12px' : '16px' }}
                                      >
                                        <div style={{ fontSize: isMobile ? '12px' : '14px' }}>
                                          <div style={{ marginBottom: isMobile ? 4 : 6 }}>
                                            <Text strong style={{ fontSize: isMobile ? '12px' : '14px' }}>Company: </Text>
                                            <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>
                                              {application.utilityCompanies.gas.companyName}
                                            </Text>
                                          </div>
                                          <div style={{ marginBottom: isMobile ? 4 : 6 }}>
                                            <Text strong style={{ fontSize: isMobile ? '12px' : '14px' }}>Phone: </Text>
                                            <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>
                                              {application.utilityCompanies.gas.contactPhone}
                                            </Text>
                                          </div>
                                          {application.utilityCompanies.gas.accountNumber && (
                                            <div>
                                              <Text strong style={{ fontSize: isMobile ? '12px' : '14px' }}>Account: </Text>
                                              <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>
                                                {application.utilityCompanies.gas.accountNumber}
                                              </Text>
                                            </div>
                                          )}
                                        </div>
                                      </Card>
                                    </Col>
                                  )}
                                  {application.utilityCompanies.water && (
                                    <Col xs={24} sm={24} md={8}>
                                      <Card 
                                        size="small" 
                                        title={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>Water</span>}
                                        bodyStyle={{ padding: isMobile ? '12px' : '16px' }}
                                      >
                                        <div style={{ fontSize: isMobile ? '12px' : '14px' }}>
                                          <div style={{ marginBottom: isMobile ? 4 : 6 }}>
                                            <Text strong style={{ fontSize: isMobile ? '12px' : '14px' }}>Company: </Text>
                                            <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>
                                              {application.utilityCompanies.water.companyName}
                                            </Text>
                                          </div>
                                          <div style={{ marginBottom: isMobile ? 4 : 6 }}>
                                            <Text strong style={{ fontSize: isMobile ? '12px' : '14px' }}>Phone: </Text>
                                            <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>
                                              {application.utilityCompanies.water.contactPhone}
                                            </Text>
                                          </div>
                                          {application.utilityCompanies.water.accountNumber && (
                                            <div>
                                              <Text strong style={{ fontSize: isMobile ? '12px' : '14px' }}>Account: </Text>
                                              <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>
                                                {application.utilityCompanies.water.accountNumber}
                                              </Text>
                                            </div>
                                          )}
                                        </div>
                                      </Card>
                                    </Col>
                                  )}
                                  {application.utilityCompanies.electricity && (
                                    <Col xs={24} sm={24} md={8}>
                                      <Card 
                                        size="small" 
                                        title={<span style={{ fontSize: isMobile ? '13px' : '14px' }}>Electricity</span>}
                                        bodyStyle={{ padding: isMobile ? '12px' : '16px' }}
                                      >
                                        <div style={{ fontSize: isMobile ? '12px' : '14px' }}>
                                          <div style={{ marginBottom: isMobile ? 4 : 6 }}>
                                            <Text strong style={{ fontSize: isMobile ? '12px' : '14px' }}>Company: </Text>
                                            <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>
                                              {application.utilityCompanies.electricity.companyName}
                                            </Text>
                                          </div>
                                          <div style={{ marginBottom: isMobile ? 4 : 6 }}>
                                            <Text strong style={{ fontSize: isMobile ? '12px' : '14px' }}>Phone: </Text>
                                            <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>
                                              {application.utilityCompanies.electricity.contactPhone}
                                            </Text>
                                          </div>
                                          {application.utilityCompanies.electricity.accountNumber && (
                                            <div>
                                              <Text strong style={{ fontSize: isMobile ? '12px' : '14px' }}>Account: </Text>
                                              <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>
                                                {application.utilityCompanies.electricity.accountNumber}
                                              </Text>
                                            </div>
                                          )}
                                        </div>
                                      </Card>
                                    </Col>
                                  )}
                                </Row>
                              </div>
                            )}

                            {/* Agreement Documents */}
                            {isCompleted && application.agreementDocuments && (
                              <div style={{ marginBottom: isMobile ? 12 : 16 }}>
                                <Title level={5} style={{ fontSize: isMobile ? '14px' : '16px', marginBottom: isMobile ? 8 : 12 }}>
                                  Agreement Documents
                                </Title>
                                <Space 
                                  direction="vertical" 
                                  style={{ width: '100%', marginTop: isMobile ? 8 : 12 }} 
                                  size={isMobile ? 'small' : 'middle'}
                                >
                                  {application.agreementDocuments.contract && (
                                    <Button 
                                      icon={<DownloadOutlined />} 
                                      onClick={() => window.open(application.agreementDocuments.contract)}
                                      block={isMobile}
                                      {...(isMobile ? { size: 'middle' as const } : {})}
                                      style={{ fontSize: isMobile ? '13px' : '14px' }}
                                    >
                                      Download Contract
                                    </Button>
                                  )}
                                  {application.agreementDocuments.gasAgreement && (
                                    <Button 
                                      icon={<DownloadOutlined />} 
                                      onClick={() => window.open(application.agreementDocuments.gasAgreement)}
                                      block={isMobile}
                                      {...(isMobile ? { size: 'middle' as const } : {})}
                                      style={{ fontSize: isMobile ? '13px' : '14px' }}
                                    >
                                      Download Gas Agreement
                                    </Button>
                                  )}
                                  {application.agreementDocuments.waterAgreement && (
                                    <Button 
                                      icon={<DownloadOutlined />} 
                                      onClick={() => window.open(application.agreementDocuments.waterAgreement)}
                                      block={isMobile}
                                      {...(isMobile ? { size: 'middle' as const } : {})}
                                      style={{ fontSize: isMobile ? '13px' : '14px' }}
                                    >
                                      Download Water Agreement
                                    </Button>
                                  )}
                                  {application.agreementDocuments.electricityAgreement && (
                                    <Button 
                                      icon={<DownloadOutlined />} 
                                      onClick={() => window.open(application.agreementDocuments.electricityAgreement)}
                                      block={isMobile}
                                      {...(isMobile ? { size: 'middle' as const } : {})}
                                      style={{ fontSize: isMobile ? '13px' : '14px' }}
                                    >
                                      Download Electricity Agreement
                                    </Button>
                                  )}
                                  {application.agreementDocuments.otherDocuments && application.agreementDocuments.otherDocuments.length > 0 && (
                                    application.agreementDocuments.otherDocuments.map((doc: string, idx: number) => (
                                      <Button 
                                        key={idx} 
                                        icon={<DownloadOutlined />} 
                                        onClick={() => window.open(doc)}
                                        block={isMobile}
                                        {...(isMobile ? { size: 'middle' as const } : {})}
                                        style={{ fontSize: isMobile ? '13px' : '14px' }}
                                      >
                                        Download Document {idx + 1}
                                      </Button>
                                    ))
                                  )}
                                </Space>
                              </div>
                            )}

                            {/* Contract Cancellation */}
                            {isCompleted && !showCancellation && (
                              <div style={{ marginTop: isMobile ? 12 : 16 }}>
                                <Button 
                                  danger 
                                  icon={<CloseOutlined />}
                                  onClick={() => {
                                    Modal.confirm({
                                      title: 'Cancel Contract',
                                      content: 'Are you sure you want to cancel this contract?',
                                      onOk: () => {
                                        message.info('Cancellation request submitted. Please contact support for details.');
                                      }
                                    });
                                  }}
                                  block={isMobile}
                                  {...(isMobile ? { size: 'middle' as const } : {})}
                                  style={{ fontSize: isMobile ? '13px' : '14px' }}
                                >
                                  Cancel Contract
                                </Button>
                              </div>
                            )}

                            {showCancellation && (
                              <div style={{ 
                                marginTop: isMobile ? 12 : 16, 
                                padding: isMobile ? '12px' : '16px', 
                                background: '#fff1f0', 
                                borderRadius: isMobile ? 6 : 8, 
                                border: '1px solid #ffccc7' 
                              }}>
                                <Title level={5} style={{ color: '#cf1322', fontSize: isMobile ? '14px' : '16px' }}>
                                  Contract Cancelled
                                </Title>
                                {application.cancellationDate && (
                                  <div style={{ marginTop: isMobile ? 6 : 8, fontSize: isMobile ? '12px' : '14px' }}>
                                    <Text strong style={{ fontSize: isMobile ? '12px' : '14px' }}>Cancellation Date: </Text>
                                    <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>
                                      {dayjs(application.cancellationDate).format('MMMM DD, YYYY')}
                                    </Text>
                                  </div>
                                )}
                                {application.cancellationReason && (
                                  <div style={{ marginTop: isMobile ? 6 : 8, fontSize: isMobile ? '12px' : '14px' }}>
                                    <Text strong style={{ fontSize: isMobile ? '12px' : '14px' }}>Reason: </Text>
                                    <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>
                                      {application.cancellationReason}
                                    </Text>
                                  </div>
                                )}
                                {application.cancellationDetails && (
                                  <div style={{ marginTop: isMobile ? 6 : 8, fontSize: isMobile ? '12px' : '14px' }}>
                                    <Text strong style={{ fontSize: isMobile ? '12px' : '14px' }}>Details: </Text>
                                    <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>
                                      {application.cancellationDetails}
                                    </Text>
                                  </div>
                                )}
                              </div>
                            )}
                          </Card>
                        );
                      })}
                    </Card>
                  </Col>
                </Row>
              )}


              {/* Enhanced Property Overview */}
              <Row gutter={[20, 20]}>
                <Col xs={24}>
                  <Card
                    title={
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: isMobile ? 8 : 12,
                        flexWrap: isMobile ? 'wrap' : 'nowrap'
                      }}>
                        <div style={{
                          width: isMobile ? 32 : 40,
                          height: isMobile ? 32 : 40,
                          borderRadius: 12,
                          background: 'linear-gradient(135deg, #52c41a 0%, #73d13d 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 4px 12px rgba(82, 196, 26, 0.3)',
                          flexShrink: 0
                        }}>
                          <HomeOutlined style={{ color: 'white', fontSize: isMobile ? 16 : 20 }} />
                        </div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ 
                            fontSize: isMobile ? '14px' : '18px', 
                            fontWeight: 700, 
                            color: '#262626',
                            lineHeight: 1.2
                          }}>
                            {isMobile ? 'My Properties' : 'My Properties Overview'}
                          </div>
                          {!isMobile && (
                            <Text type="secondary" style={{ fontSize: '12px' }}>Manage and view all your properties</Text>
                          )}
                        </div>
                      </div>
                    }
                    extra={
                      <Space 
                        wrap={isMobile}
                        size={isMobile ? 'small' : 'middle'}
                        style={{ 
                          width: isMobile ? '100%' : 'auto',
                          justifyContent: isMobile ? 'flex-end' : 'flex-start'
                        }}
                      >
                        <Button 
                          type="primary" 
                          icon={<FileTextOutlined />}
                          onClick={() => navigate('/track-applied-apartments')}
                          size={isMobile ? 'small' : 'middle'}
                          style={{ 
                            borderRadius: 8,
                            fontWeight: 600,
                            fontSize: isMobile ? '12px' : '14px',
                            height: isMobile ? '32px' : 'auto',
                            padding: isMobile ? '0 12px' : '0 20px',
                            whiteSpace: isMobile ? 'nowrap' : 'normal'
                          }}
                        >
                          {isMobile ? (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <FileTextOutlined />
                              <span>Track</span>
                            </span>
                          ) : (
                            'Track Applied Apartments'
                          )}
                        </Button>
                        <Button 
                          type="text" 
                          icon={<EyeOutlined />}
                          size={isMobile ? 'small' : 'middle'}
                          style={{ 
                            color: '#1890ff',
                            borderRadius: 8,
                            fontWeight: 600,
                            fontSize: isMobile ? '12px' : '14px',
                            height: isMobile ? '32px' : 'auto',
                            padding: isMobile ? '0 8px' : '0 16px'
                          }}
                        >
                          {isMobile ? <EyeOutlined /> : 'View All'}
                        </Button>
                      </Space>
                    }
                    style={{ 
                      borderRadius: isMobile ? 16 : 20, 
                      boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
                      border: 'none'
                    }}
                    headStyle={{
                      padding: isMobile ? '16px' : '24px',
                      borderBottom: '1px solid #f0f0f0'
                    }}
                    bodyStyle={{
                      padding: isMobile ? '16px' : '24px'
                    }}
                  >
                    {properties.length > 0 ? (
                      <Row gutter={[20, 20]}>
                        {properties.map((property) => (
                          <Col xs={24} sm={12} md={8} key={property.id}>
                            <Card
                              hoverable
                              style={{ 
                                borderRadius: 16,
                                overflow: 'hidden',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                border: 'none',
                                boxShadow: '0 2px 12px rgba(0,0,0,0.08)'
                              }}
                              cover={
                                <div style={{ position: 'relative', overflow: 'hidden' }}>
                                  <img
                                    alt={property.name}
                                    src={property.image}
                                    style={{ 
                                      height: 220, 
                                      width: '100%', 
                                      objectFit: 'cover',
                                      transition: 'transform 0.3s ease'
                                    }}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.transform = 'scale(1.05)';
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.transform = 'scale(1)';
                                    }}
                                  />
                                  <div style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    right: 0,
                                    bottom: 0,
                                    background: 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.3) 100%)'
                                  }} />
                                  <Tag
                                    color={property.status === 'owned' ? 'green' : property.status === 'rented' ? 'blue' : 'orange'}
                                    style={{
                                      position: 'absolute',
                                      top: 12,
                                      right: 12,
                                      borderRadius: 8,
                                      padding: '4px 12px',
                                      fontWeight: 600,
                                      fontSize: '12px',
                                      border: 'none',
                                      boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                                    }}
                                  >
                                    {property.status?.charAt(0).toUpperCase() + property.status?.slice(1) || 'Pending'}
                                  </Tag>
                                </div>
                              }
                              bodyStyle={{ padding: '20px' }}
                            >
                              <Card.Meta
                                title={
                                  <Text strong style={{ fontSize: '16px', color: '#262626', display: 'block', marginBottom: 8 }}>
                                    {property.name}
                                  </Text>
                                }
                                description={
                                  <div>
                                    <Text type="secondary" style={{ fontSize: '13px', display: 'block', marginBottom: 12 }}>
                                      {property.address}
                                    </Text>
                                    <Space size="middle" style={{ marginBottom: 12 }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                        <HomeOutlined style={{ color: '#1890ff', fontSize: 14 }} />
                                        <Text style={{ fontSize: '13px' }}>{property.bedrooms} beds</Text>
                                      </div>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                        <ToolOutlined style={{ color: '#52c41a', fontSize: 14 }} />
                                        <Text style={{ fontSize: '13px' }}>{property.bathrooms} baths</Text>
                                      </div>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                        <ArrowsAltOutlined style={{ color: '#faad14', fontSize: 14 }} />
                                        <Text style={{ fontSize: '13px' }}>{property.area} sq m</Text>
                                      </div>
                                    </Space>
                                    <div style={{
                                      padding: '12px',
                                      background: 'linear-gradient(135deg, rgba(24, 144, 255, 0.1) 0%, rgba(64, 169, 255, 0.1) 100%)',
                                      borderRadius: 12,
                                      border: '1px solid rgba(24, 144, 255, 0.2)'
                                    }}>
                                      <Text strong style={{ fontSize: '20px', color: '#1890ff' }}>
                                        ${property.monthlyPayment}
                                      </Text>
                                      <Text type="secondary" style={{ fontSize: '12px', marginLeft: 4 }}>/month</Text>
                                    </div>
                                  </div>
                                }
                              />
                            </Card>
                          </Col>
                        ))}
                      </Row>
                    ) : (
                      <div style={{ 
                        textAlign: 'center', 
                        padding: '60px 20px',
                        background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%)',
                        borderRadius: 16,
                        border: '2px dashed #d9d9d9'
                      }}>
                        <HomeOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 16 }} />
                        <div style={{ fontSize: '18px', fontWeight: 600, color: '#595959', marginBottom: 8 }}>
                          No Properties Yet
                        </div>
                        <Text type="secondary" style={{ fontSize: '14px', display: 'block', marginBottom: 20 }}>
                          Start by submitting a property request or browsing available properties
                        </Text>
                        <Button
                          type="primary"
                          icon={<PlusOutlined />}
                          size="large"
                          onClick={() => window.location.href = '/'}
                          style={{
                            borderRadius: 12,
                            fontWeight: 600,
                            height: 48,
                            paddingLeft: 24,
                            paddingRight: 24
                          }}
                        >
                          Browse Properties
                        </Button>
                      </div>
                    )}
                  </Card>
                </Col>
              </Row>
            </div>
          )}

          {selectedMenu === 'recent-activity' && (
            <div>
              {/* Activity Filters */}
              <Card style={{ marginBottom: 16, borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                <Row gutter={[16, 16]} align="middle">
                  <Col xs={24} sm={12} md={8}>
                    <Select
                      placeholder={t('userDashboard.properties.filterByType')}
                      style={{ width: '100%' }}
                      allowClear
                      onChange={(value) => {
                        // Filter activities by type
                        if (value) {
                          const filtered = generateRecentActivities().filter(activity => activity.type === value);
                          setRecentActivities(filtered);
                        } else {
                          const activities = generateRecentActivities();
                          setRecentActivities(activities);
                        }
                      }}
                    >
                      <Option value="booking">Bookings</Option>
                      <Option value="payment">Payments</Option>
                      <Option value="message">Messages</Option>
                      <Option value="maintenance">Maintenance</Option>
                      <Option value="property_request">Property Requests</Option>
                      <Option value="appointment">Appointments</Option>
                      <Option value="earnings">Earnings</Option>
                      <Option value="withdrawal">Withdrawals</Option>
                    </Select>
                  </Col>
                  <Col xs={24} sm={12} md={8}>
                    <Select
                      placeholder={t('userDashboard.properties.filterByStatus')}
                      style={{ width: '100%' }}
                      allowClear
                      onChange={(value) => {
                        // Filter activities by status
                        if (value) {
                          const filtered = generateRecentActivities().filter(activity => activity.status === value);
                          setRecentActivities(filtered);
                        } else {
                          const activities = generateRecentActivities();
                          setRecentActivities(activities);
                        }
                      }}
                    >
                      <Option value="pending">Pending</Option>
                      <Option value="completed">Completed</Option>
                      <Option value="cancelled">Cancelled</Option>
                      <Option value="in_progress">In Progress</Option>
                    </Select>
                  </Col>
                  <Col xs={24} sm={12} md={8}>
                    <Button
                      type="primary"
                      icon={<ReloadOutlined />}
                      onClick={() => {
                        const activities = generateRecentActivities();
                        setRecentActivities(activities);
                      }}
                      style={{ width: '100%' }}
                    >
                      Refresh All
                    </Button>
                  </Col>
                </Row>
              </Card>

              {/* Activity Timeline */}
              <Card
                title={
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <BellOutlined style={{ color: '#1890ff' }} />
                    <span style={{ fontSize: '18px', fontWeight: 'bold' }}>All Activities</span>
                    <Badge count={recentActivities.length} style={{ backgroundColor: '#1890ff' }} />
                  </div>
                }
                style={{ 
                  borderRadius: 12, 
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  border: 'none'
                }}
              >
                {recentActivities.length > 0 ? (
                  <Timeline
                    items={recentActivities.map((activity, index) => ({
                      key: activity.id,
                      dot: (
                        <div style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          background: activity.color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontSize: '16px',
                          fontWeight: 'bold',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                        }}>
                          {activity.icon}
                        </div>
                      ),
                      children: (
                        <Card
                          size="small"
                          style={{
                            marginLeft: '12px',
                            borderRadius: '8px',
                            border: '1px solid #f0f0f0',
                            boxShadow: '0 1px 4px rgba(0,0,0,0.1)'
                          }}
                        >
                          <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            alignItems: 'flex-start',
                            marginBottom: '8px'
                          }}>
                            <div style={{ fontWeight: 'bold', color: '#333', fontSize: '16px' }}>
                              {activity.title}
                            </div>
                            <div style={{ 
                              fontSize: '12px', 
                              color: '#999',
                              whiteSpace: 'nowrap',
                              marginLeft: '8px'
                            }}>
                              {new Date(activity.timestamp).toLocaleDateString()} {new Date(activity.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </div>
                          </div>
                          <div style={{ 
                            color: '#666', 
                            fontSize: '14px',
                            marginBottom: '8px'
                          }}>
                            {activity.description}
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            {activity.status && (
                              <Tag 
                                color={
                                  activity.status === 'completed' ? 'green' :
                                  activity.status === 'pending' ? 'orange' :
                                  activity.status === 'cancelled' || activity.status === 'failed' ? 'red' :
                                  'blue'
                                }
                                style={{ fontSize: '12px' }}
                              >
                                {activity.status.charAt(0).toUpperCase() + activity.status.slice(1)}
                              </Tag>
                            )}
                            {activity.actionUrl && (
                              <Button
                                type="link"
                                size="small"
                                onClick={() => {
                                  // Navigate to the relevant section
                                  const url = new URL(activity.actionUrl!, window.location.origin);
                                  const menu = url.searchParams.get('menu');
                                  if (menu && userName && DASHBOARD_SECTION_KEYS.has(menu)) {
                                    navigate(getUserDashboardSectionUrl(userName, menu));
                                  }
                                }}
                                style={{ padding: 0, height: 'auto' }}
                              >
                                View Details →
                              </Button>
                            )}
                          </div>
                        </Card>
                      )
                    }))}
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                    <BellOutlined style={{ fontSize: 48, marginBottom: 16, color: '#d9d9d9' }} />
                    <div style={{ fontSize: '16px', marginBottom: '8px' }}>No recent activity</div>
                    <div style={{ fontSize: '14px' }}>Your activities will appear here as you use the platform</div>
                  </div>
                )}
              </Card>
            </div>
          )}

          {selectedMenu === 'properties' && (
            <div>
              {/* Properties Header */}
              <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24} sm={12} md={8}>
                  <Search
                    placeholder="Search properties..."
                    style={{ borderRadius: 6 }}
                  />
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder={t('userDashboard.properties.filterByType')}
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="all">{t('userDashboard.properties.allTypes')}</Option>
                    <Option value="apartment">{t('userDashboard.favourites.apartment')}</Option>
                    <Option value="house">{t('userDashboard.favourites.house')}</Option>
                    <Option value="condo">{t('userDashboard.favourites.condo')}</Option>
                    <Option value="villa">{t('userDashboard.favourites.villa')}</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder={t('userDashboard.properties.filterByStatus')}
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="all">{t('userDashboard.properties.allStatus')}</Option>
                    <Option value="owned">{t('userDashboard.properties.owned')}</Option>
                    <Option value="rented">{t('userDashboard.properties.rented')}</Option>
                    <Option value="booked">{t('userDashboard.properties.booked')}</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Space size="middle">
                    <Button
                      icon={<PlusOutlined />}
                      type="primary"
                      style={{ borderRadius: 6, fontWeight: '500' }}
                    >
                      {t('userDashboard.properties.addProperty')}
                    </Button>
                    <Button
                      icon={<ExportOutlined />}
                      style={{ borderRadius: 6, fontWeight: '500' }}
                    >
                      {t('userDashboard.properties.export')}
                    </Button>
                  </Space>
                </Col>
              </Row>

              {/* Properties Table */}
              <Card
                title={t('userDashboard.properties.title')}
                style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                extra={
                  <Space>
                    <Text type="secondary">{t('userDashboard.properties.total', { count: properties.length })}</Text>
                    <Text type="secondary">{t('userDashboard.properties.value', { value: properties.reduce((sum, p) => sum + p.monthlyPayment, 0).toLocaleString() })}</Text>
                  </Space>
                }
              >
                <Table
                  scroll={{ x: isMobile ? 'max-content' : undefined }}
                  columns={[
                    {
                      title: t('userDashboard.properties.property'),
                      dataIndex: 'name',
                      key: 'name',
                      render: (text: string, record: Property) => (
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <img
                            src={record.image}
                            alt={text}
                            style={{ width: isMobile ? 40 : 60, height: isMobile ? 30 : 40, objectFit: 'cover', borderRadius: 4, marginRight: isMobile ? 8 : 12 }}
                          />
                          <div>
                            <Text strong style={{ fontSize: isMobile ? '12px' : '14px' }}>{text}</Text>
                            <br />
                            <Text type="secondary" style={{ fontSize: isMobile ? '10px' : 12 }}>{record.address}</Text>
                          </div>
                        </div>
                      )
                    },
                    {
                      title: t('userDashboard.properties.type'),
                      dataIndex: 'type',
                      key: 'type',
                      render: (type: string) => (
                        <Tag color="blue" style={{ borderRadius: 4 }}>
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </Tag>
                      )
                    },
                    {
                      title: t('userDashboard.properties.status'),
                      dataIndex: 'status',
                      key: 'status',
                      render: (status: string) => (
                        <Tag
                          color={status === 'owned' ? 'green' : status === 'rented' ? 'blue' : 'orange'}
                          style={{ borderRadius: 4 }}
                        >
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </Tag>
                      )
                    },
                    {
                      title: t('userDashboard.properties.monthlyPayment'),
                      dataIndex: 'monthlyPayment',
                      key: 'monthlyPayment',
                      render: (amount: number) => (
                        <Text strong>${amount.toLocaleString()}</Text>
                      )
                    },
                    {
                      title: t('userDashboard.properties.performance'),
                      key: 'performance',
                      render: (_, record: Property) => (
                        <div>
                          <div style={{ marginBottom: 4 }}>
                            <Text type="secondary" style={{ fontSize: 12 }}>{t('userDashboard.properties.views', { count: record.views })}</Text>
                          </div>
                          <div style={{ marginBottom: 4 }}>
                            <Text type="secondary" style={{ fontSize: 12 }}>{t('userDashboard.properties.inquiries', { count: record.inquiries })}</Text>
                          </div>
                          <div>
                            <Text type="secondary" style={{ fontSize: 12 }}>{t('userDashboard.properties.rating', { rating: record.rating })}</Text>
                          </div>
                        </div>
                      )
                    },
                    {
                      title: t('userDashboard.properties.actions'),
                      key: 'actions',
                      render: (_, record: Property) => (
                        <Space size="small">
                          <Button
                            size="small"
                            icon={<EyeOutlined />}
                            style={{ borderRadius: 4 }}
                          >
                            {t('userDashboard.properties.view')}
                          </Button>
                          <Button
                            size="small"
                            icon={<EditOutlined />}
                            style={{ borderRadius: 4 }}
                          >
                            {t('userDashboard.properties.edit')}
                          </Button>
                          <Dropdown
                            menu={{
                              items: [
                                { key: 'analytics', label: t('userDashboard.properties.viewAnalytics'), icon: <BarChartOutlined /> },
                                { key: 'maintenance', label: t('userDashboard.properties.requestMaintenance'), icon: <ToolOutlined /> },
                                { key: 'documents', label: t('userDashboard.properties.viewDocuments'), icon: <FileTextOutlined /> },
                                { key: 'delete', label: t('userDashboard.properties.delete'), icon: <DeleteOutlined />, danger: true }
                              ]
                            }}
                          >
                            <Button size="small" icon={<MoreOutlined />} style={{ borderRadius: 4 }} />
                          </Dropdown>
                        </Space>
                      )
                    }
                  ]}
                  dataSource={properties}
                  rowKey="id"
                  pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    showTotal: (total, range) => t('userDashboard.properties.showingProperties', { range0: range[0], range1: range[1], total }),
                  }}
                />
              </Card>

              {/* Property Application Tracking */}
              {myApplications.length > 0 && (
                <Card
                  id="application-tracking-section"
                  title={
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <FileTextOutlined style={{ fontSize: 18, color: '#722ed1' }} />
                      <span style={{ fontSize: '16px', fontWeight: 700 }}>
                        Property Application Tracking
                      </span>
                    </div>
                  }
                  style={{ 
                    marginTop: 24,
                    borderRadius: 8, 
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)' 
                  }}
                >
                  {myApplications.map((application: any) => (
                    <ApplicationTracking
                      key={application._id}
                      application={application}
                      showDetails={true}
                    />
                  ))}
                </Card>
              )}
            </div>
          )}

          {selectedMenu === 'favourites' && (
            <div>
              {/* Favourites Header */}
              <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24} sm={12} md={8}>
                  <Search
                    placeholder="Search favourites..."
                    style={{ borderRadius: 6 }}
                  />
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder={t('userDashboard.properties.filterByType')}
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="all">{t('userDashboard.properties.allTypes')}</Option>
                    <Option value="apartment">{t('userDashboard.favourites.apartment')}</Option>
                    <Option value="house">{t('userDashboard.favourites.house')}</Option>
                    <Option value="condo">{t('userDashboard.favourites.condo')}</Option>
                    <Option value="villa">{t('userDashboard.favourites.villa')}</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder="Sort by"
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="recent">Recently Added</Option>
                    <Option value="price">Price</Option>
                    <Option value="rating">Rating</Option>
                    <Option value="name">Name</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Space size="middle">
                    <Button
                      icon={<ReloadOutlined />}
                      onClick={loadFavorites}
                      loading={loading}
                      style={{ borderRadius: 6, fontWeight: '500' }}
                    >
                      Refresh
                    </Button>
                    <Button
                      icon={<HeartOutlined />}
                      type="primary"
                      style={{ borderRadius: 6, fontWeight: '500' }}
                    >
                      Add to Favourites
                    </Button>
                    <Button
                      icon={<ShareAltOutlined />}
                      style={{ borderRadius: 6, fontWeight: '500' }}
                    >
                      Share List
                    </Button>
                  </Space>
                </Col>
              </Row>

              {/* Favourites Statistics */}
              <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24} sm={12} md={6}>
                  <Card style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                    <Statistic
                      title="Total Favourites"
                      value={favourites.length}
                      valueStyle={{ color: '#ff4d4f' }}
                      prefix={<HeartOutlined />}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                    <Statistic
                      title="Average Price"
                      value={favourites.length > 0 ? Math.round(favourites.reduce((sum, f) => sum + f.property.price, 0) / favourites.length) : 0}
                      valueStyle={{ color: '#52c41a' }}
                      prefix="¥"
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                    <Statistic
                      title="Properties"
                      value={favourites.length}
                      valueStyle={{ color: '#faad14' }}
                      prefix={<HomeOutlined />}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                    <Statistic
                      title="Total Value"
                      value={favourites.reduce((sum, f) => sum + f.property.price, 0).toLocaleString()}
                      valueStyle={{ color: '#1890ff' }}
                      prefix="¥"
                    />
                  </Card>
                </Col>
              </Row>

              {/* Favourites Grid */}
              <Row gutter={[16, 16]}>
                {favourites.map((favourite) => (
                  <Col xs={24} sm={12} lg={8} xl={6} key={favourite.id}>
                    <Card
                      hoverable
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                      cover={
                        <div style={{ position: 'relative' }}>
                          <img
                            alt={favourite.property?.title || 'Property'}
                            src={favourite.property?.image || '/no-image.svg'}
                            style={{ height: 200, width: '100%', objectFit: 'cover', borderRadius: '8px 8px 0 0' }}
                          />
                          <div style={{ position: 'absolute', top: 8, right: 8 }}>
                            <Button
                              type="primary"
                              shape="circle"
                              size="small"
                              icon={<HeartOutlined />}
                              style={{ backgroundColor: '#ff4d4f', borderColor: '#ff4d4f' }}
                            />
                          </div>
                          <div style={{ position: 'absolute', bottom: 8, left: 8 }}>
                            <Tag color="blue" style={{ borderRadius: 4 }}>
                              {favourite.property?.propertyType ? favourite.property.propertyType.charAt(0).toUpperCase() + favourite.property.propertyType.slice(1) : 'Property'}
                            </Tag>
                          </div>
                        </div>
                      }
                      actions={[
                        <Button
                          key="view"
                          type="link"
                          icon={<EyeOutlined />}
                          style={{ color: '#1890ff' }}
                          onClick={() => {
                            const propertyId = favourite.property?.id;
                            if (propertyId) {
                              navigate(`/property/${propertyId}`);
                            } else {
                              console.error('No property ID found for favorite:', favourite);
                              message.error('Property ID not found');
                            }
                          }}
                        >
                          View Details
                        </Button>,
                        <Button
                          key="remove"
                          type="link"
                          icon={<DeleteOutlined />}
                          style={{ color: '#ff4d4f' }}
                          onClick={() => {
                            Modal.confirm({
                              title: 'Remove from Favourites',
                              content: `Are you sure you want to remove "${favourite.property?.title || 'Property'}" from your favourites?`,
                              okText: 'Remove',
                              okType: 'danger',
                              cancelText: 'Cancel',
                              onOk: () => {
                                favoritesService.removeFromFavorites(favourite.property?.id || '');
                                setFavourites(favourites.filter(f => f.id !== favourite.id));
                                message.success('Removed from favourites');
                              }
                            });
                          }}
                        >
                          Remove
                        </Button>
                      ]}
                    >
                      <Card.Meta
                        title={
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <Text strong style={{ fontSize: 16, marginBottom: 4 }}>
                              {favourite.property?.title || 'Untitled Property'}
                            </Text>
                          </div>
                        }
                        description={
                          <div>
                            <div style={{ marginBottom: 8 }}>
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                {favourite.property?.location || 'Location TBD'}, {favourite.property?.city || 'City TBD'}
                              </Text>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                              <Space size="small">
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                  {favourite.property?.bedrooms || 0} beds
                                </Text>
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                  {favourite.property?.size || 0} {favourite.property?.sizeUnit || 'sqm'}
                                </Text>
                              </Space>
                              <Text strong style={{ color: '#52c41a', fontSize: 16 }}>
                                ¥{(favourite.property?.price || 0).toLocaleString()}/mo
                              </Text>
                            </div>
                            <div style={{ marginTop: 8 }}>
                              <Text type="secondary" style={{ fontSize: 11 }}>
                                Added on {new Date(favourite.addedAt).toLocaleDateString()}
                              </Text>
                            </div>
                          </div>
                        }
                      />
                    </Card>
                  </Col>
                ))}
              </Row>

              {/* Empty State */}
              {favourites.length === 0 && (
                <Card style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', textAlign: 'center', padding: 48 }}>
                  <HeartOutlined style={{ fontSize: 64, color: '#d9d9d9', marginBottom: 16 }} />
                  <Title level={4} style={{ color: '#8c8c8c', marginBottom: 8 }}>
                    No Favourites Yet
                  </Title>
                  <Text type="secondary" style={{ marginBottom: 24 }}>
                    Start building your dream property list by adding properties to your favourites.
                  </Text>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    size="large"
                    style={{ borderRadius: 6, fontWeight: '500' }}
                  >
                    Browse Properties
                  </Button>
                </Card>
              )}
            </div>
          )}

          {selectedMenu === 'bookings' && (
            <div>
              {/* Bookings Header */}
              <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24} sm={12} md={8}>
                  <Search
                    placeholder="Search bookings..."
                    style={{ borderRadius: 6 }}
                  />
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder={t('userDashboard.properties.filterByStatus')}
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="all">All Status</Option>
                    <Option value="upcoming">Upcoming</Option>
                    <Option value="active">Active</Option>
                    <Option value="completed">Completed</Option>
                    <Option value="cancelled">Cancelled</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder="Sort by"
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="date">Date</Option>
                    <Option value="amount">Amount</Option>
                    <Option value="status">Status</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Space size="middle">
                    <Button
                      icon={<PlusOutlined />}
                      type="primary"
                      style={{ borderRadius: 6, fontWeight: '500' }}
                    >
                      New Booking
                    </Button>
                    <Button
                      icon={<CalendarOutlined />}
                      style={{ borderRadius: 6, fontWeight: '500' }}
                    >
                      View Calendar
                    </Button>
                  </Space>
                </Col>
              </Row>

              {/* Bookings Content with Tabs */}
              <Row gutter={[16, 16]}>
                <Col xs={24} lg={16}>
                  <Card
                    title="My Bookings & Visit Requests"
                    style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    extra={
                      <Space>
                        <Text type="secondary">Total: {bookings.length + appointments.length}</Text>
                        <Text type="secondary">Value: ${bookings.reduce((sum, b) => sum + b.totalAmount, 0).toLocaleString()}</Text>
                      </Space>
                    }
                  >
                    <Tabs
                      defaultActiveKey="bookings"
                      items={[
                        {
                          key: 'bookings',
                          label: (
                            <span>
                              <CalendarOutlined />
                              Regular Bookings ({bookings.length})
                            </span>
                          ),
                          children: (
                    <Table
                      scroll={{ x: isMobile ? 'max-content' : undefined }}
                      columns={[
                        {
                          title: 'Property',
                          dataIndex: 'propertyName',
                          key: 'propertyName',
                          render: (text: string, record: Booking) => (
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                              <img
                                src={record.propertyImage}
                                alt={text}
                                style={{ width: isMobile ? 40 : 60, height: isMobile ? 30 : 40, objectFit: 'cover', borderRadius: 4, marginRight: isMobile ? 8 : 12 }}
                              />
                              <div>
                                <Text strong style={{ fontSize: isMobile ? '12px' : '14px' }}>{text}</Text>
                                <br />
                                <Text type="secondary" style={{ fontSize: isMobile ? '10px' : 12 }}>Code: {record.bookingCode}</Text>
                              </div>
                            </div>
                          )
                        },
                        {
                          title: 'Dates',
                          key: 'dates',
                          render: (_, record: Booking) => (
                            <div>
                              <div style={{ marginBottom: 4 }}>
                                <Text type="secondary" style={{ fontSize: 12 }}>Check-in: {dayjs(record.checkIn).format('MMM DD')}</Text>
                              </div>
                              <div>
                                <Text type="secondary" style={{ fontSize: 12 }}>Check-out: {dayjs(record.checkOut).format('MMM DD')}</Text>
                              </div>
                            </div>
                          )
                        },
                        {
                          title: 'Status',
                          dataIndex: 'status',
                          key: 'status',
                          render: (status: string) => (
                            <Tag
                              color={
                                status === 'upcoming' ? 'blue' :
                                status === 'active' ? 'green' :
                                status === 'completed' ? 'default' :
                                'red'
                              }
                              style={{ borderRadius: 4 }}
                            >
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </Tag>
                          )
                        },
                        {
                          title: 'Amount',
                          key: 'amount',
                          render: (_, record: Booking) => (
                            <div>
                              <Text strong>${record.totalAmount}</Text>
                              <br />
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                Paid: ${record.paidAmount}
                              </Text>
                            </div>
                          )
                        },
                        {
                          title: 'Actions',
                          key: 'actions',
                          render: (_, record: Booking) => (
                            <Space size="small">
                              <Button
                                size="small"
                                icon={<EyeOutlined />}
                                style={{ borderRadius: 4 }}
                              >
                                View
                              </Button>
                              {record.status === 'upcoming' && (
                                <Button
                                  size="small"
                                  icon={<EditOutlined />}
                                  style={{ borderRadius: 4 }}
                                >
                                  Modify
                                </Button>
                              )}
                              <Button
                                size="small"
                                icon={<DeleteOutlined />}
                                danger
                                style={{ borderRadius: 4 }}
                                onClick={() => handleDeleteBooking(record.id)}
                              >
                                Delete
                              </Button>
                              <Dropdown
                                menu={{
                                  items: [
                                    { key: 'details', label: 'View Details', icon: <EyeOutlined /> },
                                    { key: 'cancel', label: 'Cancel Booking', icon: <CloseOutlined />, danger: true },
                                    { key: 'review', label: 'Write Review', icon: <StarOutlined /> },
                                    { key: 'receipt', label: 'Download Receipt', icon: <DownloadOutlined /> }
                                  ]
                                }}
                              >
                                <Button size="small" icon={<MoreOutlined />} style={{ borderRadius: 4 }} />
                              </Dropdown>
                            </Space>
                          )
                        }
                      ]}
                      dataSource={bookings}
                      rowKey="id"
                      pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showQuickJumper: true,
                        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} bookings`,
                      }}
                    />
                          ),
                        },
                        {
                          key: 'visit-requests',
                          label: (
                            <span>
                              <CalendarOutlined />
                              Visit Requests ({appointments.length})
                            </span>
                          ),
                          children: (
                            <Table
                              scroll={{ x: 'max-content' }}
                              columns={[
                                {
                                  title: 'Apartment',
                                  key: 'apartment',
                                  width: 200,
                                  render: (_, record: VisitRequest) => (
                                    <div>
                                      <div style={{ fontWeight: 'bold' }}>
                                        {record.apartmentTitle || 'Unknown Apartment'}
                                      </div>
                                      <div style={{ fontSize: '12px', color: '#666' }}>
                                        {record.apartmentLocation || 'Unknown Location'}
                                      </div>
                                    </div>
                                  )
                                },
                                {
                                  title: 'Visit Date & Time',
                                  key: 'visitDateTime',
                                  width: 150,
                                  render: (_, record: VisitRequest) => (
                                    <div>
                                      <div style={{ fontWeight: 'bold' }}>
                                        {new Date(record.preferredDate).toLocaleDateString()}
                                      </div>
                                      <div style={{ fontSize: '12px', color: '#666' }}>
                                        {record.preferredTime}
                                      </div>
                                    </div>
                                  )
                                },
                                {
                                  title: 'Status',
                                  dataIndex: 'status',
                                  key: 'status',
                                  width: 100,
                                  render: (status: string) => (
                                    <Tag color={
                                      status === 'pending' ? 'blue' : 
                                      status === 'confirmed' ? 'green' : 'red'
                                    }>
                                      {status.charAt(0).toUpperCase() + status.slice(1)}
                                    </Tag>
                                  )
                                },
                                {
                                  title: 'Created Date',
                                  dataIndex: 'createdAt',
                                  key: 'createdAt',
                                  width: 120,
                                  render: (date: string) => new Date(date).toLocaleDateString()
                                },
                                {
                                  title: 'Actions',
                                  key: 'actions',
                                  width: 250,
                                  fixed: 'right' as const,
                                  render: (_, record: VisitRequest) => (
                                    <Space size="small" wrap>
                                      <Button 
                                        type="link" 
                                        icon={<EyeOutlined />}
                                        onClick={() => handleViewVisitRequest(record)}
                                        style={{ padding: '4px 8px' }}
                                      >
                                        View
                                      </Button>
                                      {record.status === 'pending' && (
                                        <Button
                                          size="small"
                                          icon={<EditOutlined />}
                                          style={{ borderRadius: 4 }}
                                          onClick={() => handleModifyVisitRequest(record)}
                                        >
                                          Modify
                                        </Button>
                                      )}
                                      <Button
                                        size="small"
                                        type="primary"
                                        danger
                                        icon={<DeleteOutlined />}
                                        style={{ borderRadius: 4, minWidth: '70px' }}
                                        onClick={() => handleDeleteVisitRequest(record._id)}
                                      >
                                        Delete
                                      </Button>
                                    </Space>
                                  )
                                }
                              ]}
                              dataSource={appointments}
                              loading={loadingAppointments}
                              rowKey="_id"
                              pagination={{
                                pageSize: 10,
                                showSizeChanger: true,
                                showQuickJumper: true,
                                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} visit requests`,
                              }}
                            />
                          )
                        }
                      ]}
                    />
                  </Card>
                </Col>

                <Col xs={24} lg={8}>
                  <Space direction="vertical" style={{ width: '100%' }} size="middle">
                    <Card
                      title="Booking Calendar"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <Calendar
                        fullscreen={false}
                        style={{ borderRadius: 8 }}
                        cellRender={(date) => dateCellRender(date)}
                        onSelect={(date) => handleCalendarDateSelect(date)}
                      />
                      <div style={{ marginTop: 12, fontSize: '12px', color: '#666' }}>
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 4 }}>
                          <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#1890ff', marginRight: 8 }} />
                          <span>Bookings</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#52c41a', marginRight: 8 }} />
                          <span>Visit Requests</span>
                        </div>
                      </div>
                    </Card>

                    <Card
                      title="Quick Stats"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <Space direction="vertical" style={{ width: '100%' }} size="middle">
                        <Statistic
                          title="Upcoming Bookings"
                          value={bookings.filter(b => b.status === 'upcoming').length}
                          valueStyle={{ color: '#1890ff' }}
                        />
                        <Statistic
                          title="Active Bookings"
                          value={bookings.filter(b => b.status === 'active').length}
                          valueStyle={{ color: '#52c41a' }}
                        />
                        <Statistic
                          title="Pending Visit Requests"
                          value={appointments.filter(a => a.status === 'pending').length}
                          valueStyle={{ color: '#faad14' }}
                        />
                        <Statistic
                          title="Total Spent"
                          value={bookings.reduce((sum, b) => sum + b.paidAmount, 0)}
                          prefix="$"
                          valueStyle={{ color: '#722ed1' }}
                        />
                      </Space>
                    </Card>
                  </Space>
                </Col>
              </Row>
            </div>
          )}

          {selectedMenu === 'messages' && (
            <div>
              {/* Messages Header */}
              <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24} sm={12} md={8}>
                  <Search
                    placeholder="Search messages..."
                    style={{ borderRadius: 6 }}
                  />
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder={t('userDashboard.properties.filterByType')}
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="all">All Types</Option>
                    <Option value="agent">Agent</Option>
                    <Option value="manager">Manager</Option>
                    <Option value="support">Support</Option>
                    <Option value="system">System</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder={t('userDashboard.properties.filterByStatus')}
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="all">All Messages</Option>
                    <Option value="unread">Unread</Option>
                    <Option value="read">Read</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Space size="middle">
                    <Button
                      icon={<PlusOutlined />}
                      type="primary"
                      style={{ borderRadius: 6, fontWeight: '500' }}
                    >
                      New Message
                    </Button>
                    <Button
                      icon={<ReloadOutlined />}
                      style={{ borderRadius: 6, fontWeight: '500' }}
                    >
                      Refresh
                    </Button>
                  </Space>
                </Col>
              </Row>

              {/* Messages Content */}
              <Row gutter={[16, 16]}>
                <Col xs={24} lg={16}>
                  <Card
                    title="Messages"
                    style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    extra={
                      <Space>
                        <Text type="secondary">Total: {messages.length} messages</Text>
                        <Text type="secondary">Unread: {messages.filter(m => !m.isRead).length}</Text>
                      </Space>
                    }
                  >
                    <List
                      dataSource={messages}
                      renderItem={(message) => (
                        <List.Item
                          style={{
                            padding: '16px',
                            border: message.isRead ? 'none' : '1px solid #e6f7ff',
                            backgroundColor: message.isRead ? 'transparent' : '#f6ffed',
                            borderRadius: 8,
                            marginBottom: 8
                          }}
                        >
                          <List.Item.Meta
                            avatar={
                              <Badge dot={!message.isRead}>
                                <Avatar
                                  src={message.senderAvatar}
                                  size="large"
                                />
                              </Badge>
                            }
                            title={
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Text strong={!message.isRead}>{message.sender}</Text>
                                <Space size="small">
                                  <Tag
                                    color={
                                      message.type === 'agent' ? 'blue' :
                                      message.type === 'manager' ? 'green' :
                                      message.type === 'support' ? 'orange' :
                                      'default'
                                    }
                                    style={{ borderRadius: 4 }}
                                  >
                                    {message.type.charAt(0).toUpperCase() + message.type.slice(1)}
                                  </Tag>
                                  <Text type="secondary" style={{ fontSize: 12 }}>
                                    {dayjs(message.timestamp).format('MMM DD, HH:mm')}
                                  </Text>
                                </Space>
                              </div>
                            }
                            description={
                              <div>
                                <Text strong style={{ fontSize: 14, marginBottom: 8, display: 'block' }}>
                                  {message.subject}
                                </Text>
                                <Text type="secondary" style={{ fontSize: 13 }}>
                                  {message.content}
                                </Text>
                              </div>
                            }
                          />
                          <Space size="small">
                            <Button
                              size="small"
                              icon={<EyeOutlined />}
                              style={{ borderRadius: 4 }}
                            >
                              View
                            </Button>
                            <Button
                              size="small"
                              icon={<SendOutlined />}
                              style={{ borderRadius: 4 }}
                            >
                              Reply
                            </Button>
                            <Dropdown
                              menu={{
                                items: [
                                  { key: 'mark_read', label: 'Mark as Read', icon: <CheckOutlined /> },
                                  { key: 'forward', label: 'Forward', icon: <SendOutlined /> },
                                  { key: 'archive', label: 'Archive', icon: <FolderOutlined /> },
                                  { key: 'delete', label: 'Delete', icon: <DeleteOutlined />, danger: true }
                                ]
                              }}
                            >
                              <Button size="small" icon={<MoreOutlined />} style={{ borderRadius: 4 }} />
                            </Dropdown>
                          </Space>
                        </List.Item>
                      )}
                    />
                  </Card>
                </Col>

                <Col xs={24} lg={8}>
                  <Space direction="vertical" style={{ width: '100%' }} size="middle">
                    <Card
                      title="Quick Actions"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <Space direction="vertical" style={{ width: '100%' }} size="middle">
                        <Button
                          icon={<MessageOutlined />}
                          type="primary"
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Contact Agent
                        </Button>
                        <Button
                          icon={<WechatOutlined />}
                          type="primary"
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                          onClick={() => window.location.href = '/ChatInChat'}
                        >
                          Open ChatInChat
                        </Button>
                        <Button
                          icon={<MessageOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Contact Agent
                        </Button>
                        <Button
                          icon={<ToolOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Support Chat
                        </Button>
                        <Button
                          icon={<PhoneOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Call Support
                        </Button>
                      </Space>
                    </Card>

                    <Card
                      title="Message Statistics"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <Space direction="vertical" style={{ width: '100%' }} size="middle">
                        <Statistic
                          title="Total Messages"
                          value={messages.length}
                          valueStyle={{ color: '#1890ff' }}
                        />
                        <Statistic
                          title="Unread Messages"
                          value={messages.filter(m => !m.isRead).length}
                          valueStyle={{ color: '#ff4d4f' }}
                        />
                        <Statistic
                          title="This Month"
                          value={messages.filter(m => dayjs(m.timestamp).isAfter(dayjs().subtract(30, 'day'))).length}
                          valueStyle={{ color: '#52c41a' }}
                        />
                      </Space>
                    </Card>

                    <Card
                      title="Recent Contacts"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <List
                        size="small"
                        dataSource={Array.from(new Set(messages.map(m => m.sender))).slice(0, 5)}
                        renderItem={(sender) => (
                          <List.Item>
                            <List.Item.Meta
                              avatar={<Avatar size="small" />}
                              title={<Text strong style={{ fontSize: 12 }}>{sender}</Text>}
                              description={
                                <Text type="secondary" style={{ fontSize: 11 }}>
                                  {messages.filter(m => m.sender === sender).length} messages
                                </Text>
                              }
                            />
                            <Button size="small" style={{ borderRadius: 4 }}>
                              Message
                            </Button>
                          </List.Item>
                        )}
                      />
                    </Card>
                  </Space>
                </Col>
              </Row>
            </div>
          )}



          {selectedMenu === 'chatspot' && (
            <div>
              {/* Chat In Chat Header */}
              <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24} sm={12} md={8}>
                  <Search
                    placeholder="Search conversations..."
                    style={{ borderRadius: 6 }}
                  />
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder="Filter by role"
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="all">All Roles</Option>
                    <Option value="admin">Admin</Option>
                    <Option value="company">Company</Option>
                    <Option value="user">User</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder={t('userDashboard.properties.filterByStatus')}
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="all">All Status</Option>
                    <Option value="online">Online</Option>
                    <Option value="offline">Offline</Option>
                    <Option value="away">Away</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Space size="middle">
                    <Button
                      icon={<MessageOutlined />}
                      type="primary"
                      style={{ borderRadius: 6, fontWeight: '500' }}
                      onClick={() => window.location.href = '/ChatSpot'}
                    >
                      Chat In Chat
                    </Button>
                    <Button
                      icon={<ReloadOutlined />}
                      style={{ borderRadius: 6, fontWeight: '500' }}
                    >
                      Refresh
                    </Button>
                  </Space>
                </Col>
              </Row>

              {/* Chat In Chat Content */}
              <Row gutter={[16, 16]}>
                <Col xs={24} lg={16}>
                  <Card
                    title="Chat In Chat"
                    style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    extra={
                      <Space>
                        <Text type="secondary">Real-time messaging with SeaHome team</Text>
                        <Badge count={3} style={{ backgroundColor: '#52c41a' }} />
                      </Space>
                    }
                  >
                    {user && !(user as any).phoneVerified && (
                      <Alert
                        message="Phone Verification Required"
                        description="To use our chat system, you must verify your phone number. Please add and verify your phone number to continue."
                        type="warning"
                        showIcon
                        icon={<PhoneOutlined />}
                        style={{ marginBottom: 24 }}
                        action={
                          <Button
                            type="primary"
                            size="small"
                            onClick={() => setPhoneVerificationModalVisible(true)}
                          >
                            Verify Phone
                          </Button>
                        }
                      />
                    )}
                    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                      <MessageOutlined style={{ fontSize: '64px', color: '#d9d9d9', marginBottom: '16px' }} />
                      <Title level={3} style={{ color: '#666', marginBottom: '8px' }}>
                        Chat In Chat
                      </Title>
                      <Text type="secondary" style={{ fontSize: '16px', marginBottom: '24px', display: 'block' }}>
                        Connect with SeaHome admins, companies, and other users in real-time
                      </Text>
                      <Space size="middle">
                        <Button
                          type="primary"
                          size="large"
                          icon={<MessageOutlined />}
                          onClick={() => {
                            if (user && !(user as any).phoneVerified) {
                              message.warning('Please verify your phone number first to use the chat system.');
                              setPhoneVerificationModalVisible(true);
                            } else {
                              window.location.href = '/ChatSpot';
                            }
                          }}
                          style={{ borderRadius: 6, height: '48px', padding: '0 24px' }}
                        >
                          Chat In Chat
                        </Button>
                        <Button
                          size="large"
                          icon={<UserOutlined />}
                          onClick={() => {
                            if (user && !(user as any).phoneVerified) {
                              message.warning('Please verify your phone number first to use the chat system.');
                              setPhoneVerificationModalVisible(true);
                            } else {
                              window.location.href = '/ChatSpot';
                            }
                          }}
                          style={{ borderRadius: 6, height: '48px', padding: '0 24px' }}
                        >
                          View Profile
                        </Button>
                      </Space>
                    </div>
                  </Card>
                </Col>

                <Col xs={24} lg={8}>
                  <Space direction="vertical" style={{ width: '100%' }} size="middle">
                    <Card
                      title="Chat Features"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <Space direction="vertical" style={{ width: '100%' }} size="middle">
                        <div style={{ display: 'flex', alignItems: 'center', padding: '8px 0' }}>
                          <CheckOutlined style={{ color: '#52c41a', marginRight: '8px' }} />
                          <Text>Real-time messaging</Text>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', padding: '8px 0' }}>
                          <CheckOutlined style={{ color: '#52c41a', marginRight: '8px' }} />
                          <Text>Direct chat with admins</Text>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', padding: '8px 0' }}>
                          <CheckOutlined style={{ color: '#52c41a', marginRight: '8px' }} />
                          <Text>Connect with companies</Text>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', padding: '8px 0' }}>
                          <CheckOutlined style={{ color: '#52c41a', marginRight: '8px' }} />
                          <Text>File sharing support</Text>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', padding: '8px 0' }}>
                          <CheckOutlined style={{ color: '#52c41a', marginRight: '8px' }} />
                          <Text>Message status tracking</Text>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', padding: '8px 0' }}>
                          <CheckOutlined style={{ color: '#52c41a', marginRight: '8px' }} />
                          <Text>User role indicators</Text>
                        </div>
                      </Space>
                    </Card>

                    <Card
                      title="Quick Actions"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <Space direction="vertical" style={{ width: '100%' }} size="middle">
                        <Button
                          icon={<MessageOutlined />}
                          type="primary"
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                          onClick={() => window.location.href = '/ChatSpot'}
                        >
                          Start New Chat
                        </Button>
                        <Button
                          icon={<UserOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                          onClick={() => window.location.href = '/ChatSpot'}
                        >
                          View Contacts
                        </Button>
                        <Button
                          icon={<MessageOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Contact Admin
                        </Button>
                        <Button
                          icon={<BankOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Contact Company
                        </Button>
                        <Button
                          icon={<ToolOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Support Chat
                        </Button>
                        <Button
                          icon={<SettingOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                          onClick={() => window.location.href = '/ChatSpot'}
                        >
                          Chat Settings
                        </Button>
                      </Space>
                    </Card>
                  </Space>
                </Col>
              </Row>

              {/* Mobile App Download Section */}
              <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
                <Col xs={24}>
                  <MobileAppDownloadSection />
                </Col>
              </Row>
            </div>
          )}

          {selectedMenu === 'communications' && (
            <div>
              {/* SeaHome Email Creation Section */}
              <Card 
                title={t('userDashboard.communications.seahomeEmailAddress')} 
                style={{ marginBottom: 16, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                extra={
                  <Space>
                    <MailOutlined style={{ color: '#1890ff' }} />
                    <Text strong>{t('userDashboard.communications.yourUniqueSeahomeEmail')}</Text>
                  </Space>
                }
              >
                <Row gutter={[16, 16]} align="middle">
                  <Col xs={24} md={12}>
                    <div>
                      <Text strong>{t('userDashboard.communications.currentSeahomeEmail')}</Text>
                      <div style={{ marginTop: 8 }}>
                        {user?.seahomeEmail ? (
                          <div>
                            <Tag color="blue" style={{ fontSize: '14px', padding: '8px 12px' }}>
                              <MailOutlined style={{ marginRight: 8 }} />
                              {user.seahomeEmail}
                            </Tag>
                            <div style={{ marginTop: 8 }}>
                              <Text type="secondary">
                                <IdcardOutlined style={{ marginRight: 4 }} />
                                {t('userDashboard.communications.id')} {user.seahomeId}
                              </Text>
                            </div>
                            <div style={{ marginTop: 8 }}>
                              {user?.seahomeEmailChanged ? (
                                <Tag color="orange" icon={<LockOutlined />} style={{ fontSize: '12px' }}>
                                  Permanent Email (Cannot be changed)
                                </Tag>
                              ) : (
                                <Tag color="green" icon={<CheckCircleOutlined />} style={{ fontSize: '12px' }}>
                                  {t('userDashboard.communications.savedAndPersistent')}
                                </Tag>
                              )}
                            </div>
                          </div>
                        ) : (
                          // Show alert only if user doesn't have email (check actual user data, not localStorage flag)
                          !user?.seahomeEmail && (
                            <Alert
                              message={t('userDashboard.communications.noSeahomeEmailAssigned')}
                              description={t('userDashboard.communications.noSeahomeEmailMessage')}
                              type="warning"
                              showIcon
                              style={{ marginTop: 8 }}
                            />
                          )
                        )}
                      </div>
                    </div>
                  </Col>
                  <Col xs={24} md={12}>
                    <div style={{ textAlign: 'right' }}>
                      {!user?.seahomeEmail ? (
                        <Button 
                          type="primary" 
                          size="large"
                          icon={<PlusOutlined />}
                          onClick={handleCreateSeaHomeEmail}
                          loading={creatingEmail}
                          style={{ borderRadius: 6 }}
                        >
                          {t('userDashboard.communications.createSeahomeEmail')}
                        </Button>
                      ) : (
                        <Space>
                          <Button 
                            type="primary"
                            icon={<MailOutlined />}
                            onClick={handleCopySeaHomeEmail}
                          >
                            {t('userDashboard.communications.copyEmail')}
                          </Button>
                          <Button 
                            type="default"
                            icon={<MailOutlined />}
                            onClick={() => navigate('/seamail')}
                          >
                            Check My Email
                          </Button>
                          {!user?.seahomeEmailChanged && (
                            <Button 
                              type="default"
                              icon={<EditOutlined />}
                              onClick={handleChangeSeaHomeEmail}
                            >
                              Change Email
                            </Button>
                          )}
                        </Space>
                      )}
                    </div>
                  </Col>
                </Row>
                
                {user?.seahomeEmail && (
                  <>
                    <Divider />
                    <div>
                      <Text strong>{t('userDashboard.communications.howToUse')}</Text>
                      <List
                        size="small"
                        style={{ marginTop: 8 }}
                        dataSource={[
                          t('userDashboard.communications.useItem1'),
                          t('userDashboard.communications.useItem2'),
                          t('userDashboard.communications.useItem3'),
                          t('userDashboard.communications.useItem4'),
                          t('userDashboard.communications.useItem5')
                        ]}
                        renderItem={(item) => (
                          <List.Item>
                            <List.Item.Meta
                              avatar={<CheckOutlined style={{ color: '#52c41a' }} />}
                              title={<Text>{item}</Text>}
                            />
                          </List.Item>
                        )}
                      />
                    </div>
                  </>
                )}
              </Card>

              {/* Change SeaHome Email Modal */}
              <Modal
                title={t('userDashboard.communications.changeSeahomeEmail')}
                open={changeEmailModalVisible}
                onCancel={() => setChangeEmailModalVisible(false)}
                footer={null}
                width={500}
              >
                <Form
                  form={changeEmailForm}
                  layout="vertical"
                  onFinish={handleChangeEmailSubmit}
                >
                  <Alert
                    message="Important: One-Time Email Change"
                    description="You can only change your Seamail email once. After this change, your email will be permanent and cannot be changed again. Please choose carefully."
                    type="warning"
                    showIcon
                    style={{ marginBottom: 16 }}
                  />
                  <Alert
                    message={t('userDashboard.communications.emailNameGuidelines')}
                    description={t('userDashboard.communications.emailNameGuidelinesDesc')}
                    type="info"
                    showIcon
                    style={{ marginBottom: 16 }}
                  />
                  
                  <Form.Item
                    label={t('userDashboard.communications.newEmailName')}
                    name="emailName"
                    rules={[
                      { required: true, message: t('userDashboard.communications.enterEmailName') },
                      { 
                        pattern: /^[a-zA-Z0-9.]+$/, 
                        message: t('userDashboard.communications.onlyLettersNumbers')
                      },
                      { 
                        min: 3, 
                        message: t('userDashboard.communications.emailNameMinLength')
                      },
                      { 
                        max: 20, 
                        message: t('userDashboard.communications.emailNameMaxLength')
                      },
                      {
                        validator: async (_, value) => {
                          if (!value || value.length < 3) {
                            return Promise.resolve();
                          }
                          const isAvailable = await checkEmailAvailability(value);
                          if (!isAvailable) {
                            return Promise.reject(new Error('This email is already in use by another user. Please choose a different email name.'));
                          }
                          return Promise.resolve();
                        }
                      }
                    ]}
                    extra={t('userDashboard.communications.emailNameExtra')}
                  >
                    <Input 
                      placeholder={t('userDashboard.communications.enterEmailNamePlaceholder')} 
                      addonAfter="@seahomenet.com"
                    />
                  </Form.Item>

                  <Form.Item>
                    <Space>
                      <Button 
                        type="primary" 
                        htmlType="submit" 
                        loading={changingEmail}
                        icon={<EditOutlined />}
                      >
                        {t('userDashboard.communications.changeEmail')}
                      </Button>
                      <Button onClick={() => setChangeEmailModalVisible(false)}>
                        {t('userDashboard.communications.cancel')}
                      </Button>
                    </Space>
                  </Form.Item>
                </Form>
              </Modal>

              {/* Calendar Date Details Modal */}
              <Modal
                title={`Bookings & Visit Requests - ${selectedCalendarDate?.format('MMMM DD, YYYY')}`}
                open={calendarDetailsModalVisible}
                onCancel={() => {
                  setCalendarDetailsModalVisible(false);
                  setSelectedCalendarDate(null);
                }}
                footer={[
                  <Button key="close" onClick={() => {
                    setCalendarDetailsModalVisible(false);
                    setSelectedCalendarDate(null);
                  }}>
                    Close
                  </Button>
                ]}
                width={600}
              >
                {selectedCalendarDate && (
                  <div>
                    {(() => {
                      const dateBookings = getBookingsForDate(selectedCalendarDate);
                      const dateVisitRequests = getVisitRequestsForDate(selectedCalendarDate);
                      
                      return (
                        <Space direction="vertical" style={{ width: '100%' }} size="middle">
                          {dateBookings.length > 0 && (
                            <div>
                              <Text strong style={{ fontSize: 16, color: '#1890ff' }}>
                                <CalendarOutlined style={{ marginRight: 8 }} />
                                Bookings ({dateBookings.length})
                              </Text>
                              <List
                                style={{ marginTop: 12 }}
                                dataSource={dateBookings}
                                renderItem={(booking) => (
                                  <List.Item>
                                    <List.Item.Meta
                                      avatar={
                                        <img
                                          src={booking.propertyImage}
                                          alt={booking.propertyName}
                                          style={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 4 }}
                                        />
                                      }
                                      title={
                                        <Space>
                                          <Text strong>{booking.propertyName}</Text>
                                          <Tag color={
                                            booking.status === 'upcoming' ? 'blue' :
                                            booking.status === 'active' ? 'green' :
                                            booking.status === 'completed' ? 'default' : 'red'
                                          }>
                                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                                          </Tag>
                                        </Space>
                                      }
                                      description={
                                        <div>
                                          <div>Booking Code: <Text code>{booking.bookingCode}</Text></div>
                                          <div>Check-in: {dayjs(booking.checkIn).format('MMM DD, YYYY')}</div>
                                          <div>Check-out: {dayjs(booking.checkOut).format('MMM DD, YYYY')}</div>
                                          <div>Guests: {booking.guests}</div>
                                          <div>Amount: <Text strong>${booking.totalAmount}</Text> (Paid: ${booking.paidAmount})</div>
                                        </div>
                                      }
                                    />
                                  </List.Item>
                                )}
                              />
                            </div>
                          )}

                          {dateVisitRequests.length > 0 && (
                            <div>
                              <Text strong style={{ fontSize: 16, color: '#52c41a' }}>
                                <CalendarOutlined style={{ marginRight: 8 }} />
                                Visit Requests ({dateVisitRequests.length})
                              </Text>
                              <List
                                style={{ marginTop: 12 }}
                                dataSource={dateVisitRequests}
                                renderItem={(visitRequest) => (
                                  <List.Item>
                                    <List.Item.Meta
                                      title={
                                        <Space>
                                          <Text strong>{visitRequest.apartmentTitle || 'Unknown Apartment'}</Text>
                                          <Tag color={
                                            visitRequest.status === 'pending' ? 'blue' :
                                            visitRequest.status === 'confirmed' ? 'green' : 'red'
                                          }>
                                            {visitRequest.status.charAt(0).toUpperCase() + visitRequest.status.slice(1)}
                                          </Tag>
                                        </Space>
                                      }
                                      description={
                                        <div>
                                          <div>Location: {visitRequest.apartmentLocation || 'Unknown Location'}</div>
                                          <div>Date: {dayjs(visitRequest.preferredDate).format('MMM DD, YYYY')}</div>
                                          <div>Time: {visitRequest.preferredTime}</div>
                                          {visitRequest.additionalNotes && (
                                            <div>Notes: <Text type="secondary">{visitRequest.additionalNotes}</Text></div>
                                          )}
                                        </div>
                                      }
                                    />
                                  </List.Item>
                                )}
                              />
                            </div>
                          )}

                          {dateBookings.length === 0 && dateVisitRequests.length === 0 && (
                            <Empty description="No bookings or visit requests for this date" />
                          )}
                        </Space>
                      );
                    })()}
                  </div>
                )}
              </Modal>

              {/* View Visit Request Modal */}
              <Modal
                title="Visit Request Details"
                open={viewVisitRequestModalVisible}
                onCancel={() => {
                  setViewVisitRequestModalVisible(false);
                  setSelectedVisitRequest(null);
                }}
                footer={[
                  <Button key="close" onClick={() => {
                    setViewVisitRequestModalVisible(false);
                    setSelectedVisitRequest(null);
                  }}>
                    Close
                  </Button>
                ]}
                width={600}
              >
                {selectedVisitRequest && (
                  <Descriptions column={1} bordered>
                    <Descriptions.Item label="Apartment">
                      <Text strong>{selectedVisitRequest.apartmentTitle || 'Unknown Apartment'}</Text>
                    </Descriptions.Item>
                    <Descriptions.Item label="Location">
                      {selectedVisitRequest.apartmentLocation || 'Unknown Location'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Visit Date">
                      {dayjs(selectedVisitRequest.preferredDate).format('MMMM DD, YYYY')}
                    </Descriptions.Item>
                    <Descriptions.Item label="Visit Time">
                      {selectedVisitRequest.preferredTime}
                    </Descriptions.Item>
                    <Descriptions.Item label="Status">
                      <Tag color={
                        selectedVisitRequest.status === 'pending' ? 'blue' :
                        selectedVisitRequest.status === 'confirmed' ? 'green' : 'red'
                      }>
                        {selectedVisitRequest.status.charAt(0).toUpperCase() + selectedVisitRequest.status.slice(1)}
                      </Tag>
                    </Descriptions.Item>
                    {selectedVisitRequest.additionalNotes && (
                      <Descriptions.Item label="Additional Notes">
                        {selectedVisitRequest.additionalNotes}
                      </Descriptions.Item>
                    )}
                    <Descriptions.Item label="Created Date">
                      {dayjs(selectedVisitRequest.createdAt).format('MMMM DD, YYYY, hh:mm A')}
                    </Descriptions.Item>
                    {selectedVisitRequest.updatedAt && (
                      <Descriptions.Item label="Last Updated">
                        {dayjs(selectedVisitRequest.updatedAt).format('MMMM DD, YYYY, hh:mm A')}
                      </Descriptions.Item>
                    )}
                  </Descriptions>
                )}
              </Modal>

              {/* Edit Visit Request Modal */}
              <Modal
                title="Modify Visit Request"
                open={editVisitRequestModalVisible}
                onCancel={() => {
                  setEditVisitRequestModalVisible(false);
                  setSelectedVisitRequest(null);
                  editVisitRequestForm.resetFields();
                }}
                footer={null}
                width={500}
              >
                <Form
                  form={editVisitRequestForm}
                  layout="vertical"
                  onFinish={handleUpdateVisitRequest}
                >
                  <Form.Item
                    label="Visit Date"
                    name="preferredDate"
                    rules={[{ required: true, message: 'Please select a visit date' }]}
                  >
                    <DatePicker
                      style={{ width: '100%' }}
                      format="YYYY-MM-DD"
                      disabledDate={(current) => current && current < dayjs().startOf('day')}
                    />
                  </Form.Item>

                  <Form.Item
                    label="Visit Time"
                    name="preferredTime"
                    rules={[{ required: true, message: 'Please select a visit time' }]}
                  >
                    <Select
                      placeholder="Select time"
                      style={{ width: '100%' }}
                    >
                      <Option value="09:00">09:00 AM</Option>
                      <Option value="10:00">10:00 AM</Option>
                      <Option value="11:00">11:00 AM</Option>
                      <Option value="12:00">12:00 PM</Option>
                      <Option value="13:00">01:00 PM</Option>
                      <Option value="14:00">02:00 PM</Option>
                      <Option value="15:00">03:00 PM</Option>
                      <Option value="16:00">04:00 PM</Option>
                      <Option value="17:00">05:00 PM</Option>
                      <Option value="18:00">06:00 PM</Option>
                      <Option value="19:00">07:00 PM</Option>
                    </Select>
                  </Form.Item>

                  <Form.Item
                    label="Additional Notes"
                    name="additionalNotes"
                  >
                    <Input.TextArea
                      rows={4}
                      placeholder="Any additional information or special requests..."
                    />
                  </Form.Item>

                  <Form.Item>
                    <Space>
                      <Button
                        type="primary"
                        htmlType="submit"
                        loading={updatingVisitRequest}
                        icon={<EditOutlined />}
                      >
                        Update Visit Request
                      </Button>
                      <Button onClick={() => {
                        setEditVisitRequestModalVisible(false);
                        setSelectedVisitRequest(null);
                        editVisitRequestForm.resetFields();
                      }}>
                        Cancel
                      </Button>
                    </Space>
                  </Form.Item>
                </Form>
              </Modal>
            </div>
          )}

          {selectedMenu === 'property-requests' && (
            <div>
              {/* Real-time Status Indicator */}
              <Row style={{ marginBottom: isMobile ? 12 : 16 }}>
                <Col span={24}>
                  <Alert
                    message={
                      <Space direction={isMobile ? 'vertical' : 'horizontal'} size={isMobile ? 'small' : 'middle'} style={{ width: isMobile ? '100%' : 'auto' }}>
                        <Tag color={socketConnected ? 'green' : 'red'} style={{ fontSize: isMobile ? '11px' : '12px' }}>
                          {socketConnected ? '🟢 Real-time Connected' : '🔴 Real-time Disconnected'}
                        </Tag>
                        <span style={{ fontSize: isMobile ? '12px' : '14px' }}>Property requests are updating in real-time</span>
                        {autoRefresh && (
                          <Tag color="blue" style={{ fontSize: isMobile ? '11px' : '12px' }}>Auto-refresh: {refreshInterval / 1000}s</Tag>
                        )}
                      </Space>
                    }
                    type={socketConnected ? 'success' : 'warning'}
                    showIcon
                    closable={false}
                    style={{ borderRadius: 6, fontSize: isMobile ? '12px' : '14px' }}
                  />
                </Col>
              </Row>

              {/* Debug Information */}
              <Row style={{ marginBottom: isMobile ? 12 : 16 }}>
                <Col span={24}>
                  <Collapse size={isMobile ? 'small' : 'small'} style={{ borderRadius: 6 }}>
                    <Collapse.Panel header={<span style={{ fontSize: isMobile ? '12px' : '14px' }}>🔧 Debug Information</span>} key="debug">
                      <Row gutter={[16, 8]}>
                        <Col xs={24} sm={12} span={12}>
                          <Text strong style={{ fontSize: isMobile ? '11px' : '13px' }}>User Email:</Text> <span style={{ fontSize: isMobile ? '11px' : '13px' }}>{user?.email || 'Not available'}</span>
                        </Col>
                        <Col xs={24} sm={12} span={12}>
                          <Text strong style={{ fontSize: isMobile ? '11px' : '13px' }}>User ID:</Text> <span style={{ fontSize: isMobile ? '11px' : '13px' }}>{getUserId(user) || 'Not available'}</span>
                        </Col>
                        <Col xs={24} sm={12} span={12}>
                          <Text strong style={{ fontSize: isMobile ? '11px' : '13px' }}>Token Status:</Text> 
                          <Tag color={localStorage.getItem('seahome_token') ? 'green' : 'red'} style={{ fontSize: isMobile ? '10px' : '12px' }}>
                            {localStorage.getItem('seahome_token') ? 'Present' : 'Missing'}
                          </Tag>
                        </Col>
                        <Col xs={24} sm={12} span={12}>
                          <Text strong style={{ fontSize: isMobile ? '11px' : '13px' }}>Data Count:</Text> <span style={{ fontSize: isMobile ? '11px' : '13px' }}>{propertyRequests.length} requests</span>
                        </Col>
                        <Col xs={24} sm={12} span={12}>
                          <Text strong style={{ fontSize: isMobile ? '11px' : '13px' }}>Last Update:</Text> <span style={{ fontSize: isMobile ? '11px' : '13px' }}>{lastUpdateTime.toLocaleString()}</span>
                        </Col>
                        <Col xs={24} sm={12} span={12}>
                          <Text strong style={{ fontSize: isMobile ? '11px' : '13px' }}>Auto-refresh:</Text> 
                          <Tag color={autoRefresh ? 'green' : 'red'} style={{ fontSize: isMobile ? '10px' : '12px' }}>
                            {autoRefresh ? 'Enabled' : 'Disabled'}
                          </Tag>
                        </Col>
                      </Row>
                    </Collapse.Panel>
                  </Collapse>
                </Col>
              </Row>
              
              {/* Property Requests Header */}
              <Row gutter={[16, 16]} style={{ marginBottom: isMobile ? 12 : 16 }}>
                <Col xs={24} sm={24} md={8} lg={8}>
                  <Search
                    placeholder="Search property requests..."
                    style={{ borderRadius: 6 }}
                    size={isMobile ? 'small' : 'middle'}
                    value={propertyRequestSearchTerm}
                    onChange={(e) => setPropertyRequestSearchTerm(e.target.value)}
                    onSearch={(value) => setPropertyRequestSearchTerm(value)}
                    allowClear
                    enterButton={<SearchOutlined />}
                  />
                </Col>
                <Col xs={24} sm={12} md={4} lg={4}>
                  <Select
                    placeholder="Filter by status"
                    style={{ width: '100%', borderRadius: 6 }}
                    size={isMobile ? 'small' : 'middle'}
                    value={propertyRequestStatusFilter || undefined}
                    onChange={(value) => setPropertyRequestStatusFilter(value || '')}
                    allowClear
                  >
                    <Option value="pending">Pending</Option>
                    <Option value="in_progress">In Progress</Option>
                    <Option value="assigned">Assigned</Option>
                    <Option value="completed">Completed</Option>
                    <Option value="cancelled">Cancelled</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={4} lg={4}>
                  <Select
                    placeholder="Sort by"
                    style={{ width: '100%', borderRadius: 6 }}
                    size={isMobile ? 'small' : 'middle'}
                    value={propertyRequestSortBy}
                    onChange={(value) => setPropertyRequestSortBy(value)}
                  >
                    <Option value="date">Date (Newest)</Option>
                    <Option value="status">Status</Option>
                    <Option value="city">City</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={24} md={8} lg={8}>
                  <Space size={isMobile ? 'small' : 'middle'} wrap={isMobile} style={{ width: isMobile ? '100%' : 'auto' }}>
                    <Button
                      icon={<PlusOutlined />}
                      type="primary"
                      style={{ borderRadius: 6, fontWeight: '500' }}
                      onClick={() => window.location.href = '/'}
                      size={isMobile ? 'small' : 'middle'}
                      block={isMobile}
                    >
                      New Request
                    </Button>
                    <Tooltip title="Toggle auto-refresh">
                      <Button
                        icon={autoRefresh ? <CheckOutlined /> : <CloseOutlined />}
                        type={autoRefresh ? 'primary' : 'default'}
                        style={{ borderRadius: 6, fontWeight: '500' }}
                        onClick={() => setAutoRefresh(!autoRefresh)}
                        size={isMobile ? 'small' : 'middle'}
                        block={isMobile}
                      >
                        Auto
                      </Button>
                    </Tooltip>
                    {propertyRequests.length > 0 && (
                      <Tooltip title="Clear all property requests">
                        <Button
                          icon={<DeleteOutlined />}
                          danger
                          style={{ borderRadius: 6, fontWeight: '500' }}
                          onClick={handleClearAllPropertyRequests}
                          size={isMobile ? 'small' : 'middle'}
                          block={isMobile}
                        >
                          Clear All
                        </Button>
                      </Tooltip>
                    )}
                  </Space>
                </Col>
              </Row>

              {/* Property Requests Statistics */}
              <Row gutter={[16, 16]} style={{ marginBottom: isMobile ? 12 : 16 }}>
                <Col xs={12} sm={12} md={6}>
                  <Card style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }} bodyStyle={{ padding: isMobile ? '12px' : '16px' }}>
                    <Statistic
                      title={<span style={{ fontSize: isMobile ? '11px' : '13px' }}>Total Requests</span>}
                      value={propertyRequests.length}
                      valueStyle={{ color: '#1890ff', fontSize: isMobile ? '18px' : '24px' }}
                      prefix={<FileTextOutlined style={{ fontSize: isMobile ? '14px' : '20px' }} />}
                    />
                  </Card>
                </Col>
                <Col xs={12} sm={12} md={6}>
                  <Card style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }} bodyStyle={{ padding: isMobile ? '12px' : '16px' }}>
                    <Statistic
                      title={<span style={{ fontSize: isMobile ? '11px' : '13px' }}>Pending Requests</span>}
                      value={propertyRequests.filter(r => r.status === 'pending').length}
                      valueStyle={{ color: '#faad14', fontSize: isMobile ? '18px' : '24px' }}
                      prefix={<ClockCircleOutlined style={{ fontSize: isMobile ? '14px' : '20px' }} />}
                    />
                  </Card>
                </Col>
                <Col xs={12} sm={12} md={6}>
                  <Card style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }} bodyStyle={{ padding: isMobile ? '12px' : '16px' }}>
                    <Statistic
                      title={<span style={{ fontSize: isMobile ? '11px' : '13px' }}>In Progress</span>}
                      value={propertyRequests.filter(r => r.status === 'in_progress').length}
                      valueStyle={{ color: '#1890ff', fontSize: isMobile ? '18px' : '24px' }}
                      prefix={<ToolOutlined style={{ fontSize: isMobile ? '14px' : '20px' }} />}
                    />
                  </Card>
                </Col>
                <Col xs={12} sm={12} md={6}>
                  <Card style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }} bodyStyle={{ padding: isMobile ? '12px' : '16px' }}>
                    <Statistic
                      title={<span style={{ fontSize: isMobile ? '11px' : '13px' }}>Completed</span>}
                      value={propertyRequests.filter(r => r.status === 'completed').length}
                      valueStyle={{ color: '#52c41a', fontSize: isMobile ? '18px' : '24px' }}
                      prefix={<CheckCircleOutlined style={{ fontSize: isMobile ? '14px' : '20px' }} />}
                    />
                  </Card>
                </Col>
              </Row>

              {/* Property Requests Content */}
              <Row gutter={[16, 16]}>
                <Col xs={24}>
                  <Card
                    title={
                      <Space>
                        <span>My Property Requests</span>
                        {socketConnected && (
                          <Tag color="green" style={{ fontSize: '10px' }}>
                            Live
                          </Tag>
                        )}
                      </Space>
                    }
                    style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    extra={
                      <Space 
                        direction={isMobile ? 'vertical' : 'horizontal'} 
                        size={isMobile ? 'small' : 'middle'}
                        style={{ width: isMobile ? '100%' : 'auto' }}
                        wrap={isMobile}
                      >
                        <Button 
                          type="primary" 
                          size={isMobile ? 'small' : 'small'}
                          icon={<ReloadOutlined />}
                          onClick={loadPropertyRequests}
                          loading={loading}
                          block={isMobile}
                        >
                          Refresh
                        </Button>
                        {!isMobile && (
                          <>
                            <Text type="secondary" style={{ fontSize: isMobile ? '11px' : '13px' }}>Total: {propertyRequests.length} requests</Text>
                            <Text type="secondary" style={{ fontSize: isMobile ? '11px' : '13px' }}>Active: {propertyRequests.filter(r => r.status === 'pending' || r.status === 'in_progress').length}</Text>
                            {socketConnected && (
                              <Tag color="blue" style={{ fontSize: '10px' }}>
                                Last updated: {lastUpdateTime.toLocaleTimeString()}
                              </Tag>
                            )}
                            <Tag color={propertyRequests.length > 0 ? 'green' : 'orange'} style={{ fontSize: '10px' }}>
                              {propertyRequests.length > 0 ? 'Real Data' : 'No Data'}
                            </Tag>
                          </>
                        )}
                      </Space>
                    }
                  >
                    <Table
                      scroll={isMobile ? { x: 'max-content' } : undefined}
                      size={isMobile ? 'small' : 'middle'}
                      columns={[
                        {
                          title: 'Request Details',
                          key: 'details',
                          width: isMobile ? 180 : 250,
                          render: (_, record: PropertyRequest) => (
                            <div>
                              <div style={{ marginBottom: 8 }}>
                                <Text strong style={{ fontSize: 14 }}>
                                  {record.city} • {record.layout} • {record.residents}
                                </Text>
                              </div>
                              <div style={{ marginBottom: 4 }}>
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                  Budget: {typeof record.rentBudget === 'string' ? record.rentBudget : `¥${record.rentBudget?.toLocaleString()}`}
                                </Text>
                              </div>
                              <div style={{ marginBottom: 4 }}>
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                  Initial Cost: {typeof record.initialCost === 'string' ? record.initialCost : `¥${record.initialCost?.toLocaleString()}`}
                                </Text>
                              </div>
                              <div>
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                  Move-in: {dayjs(record.moveInDate).format('MMM DD, YYYY')}
                                </Text>
                              </div>
                            </div>
                          )
                        },
                        {
                          title: 'Location',
                          key: 'location',
                          width: isMobile ? 120 : 150,
                          render: (_, record: PropertyRequest) => (
                            <div>
                              <div style={{ marginBottom: 4 }}>
                                <Text strong style={{ fontSize: 12 }}>{record.city}</Text>
                              </div>
                              {record.stationName && (
                                <div>
                                  <Text type="secondary" style={{ fontSize: 11 }}>
                                    Near: {record.stationName}
                                  </Text>
                                </div>
                              )}
                            </div>
                          )
                        },
                        {
                          title: 'Requirements',
                          key: 'requirements',
                          width: isMobile ? 150 : 200,
                          render: (_, record: PropertyRequest) => (
                            <div>
                              <div style={{ marginBottom: 4 }}>
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                  Japanese: {record.japaneseLevel}
                                </Text>
                              </div>
                              <div style={{ marginBottom: 4 }}>
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                  Visa: {record.visaType}
                                </Text>
                              </div>
                              {record.numberOfPersons && (
                                <div style={{ marginBottom: 4 }}>
                                  <Text type="secondary" style={{ fontSize: 12 }}>
                                    Persons: {record.numberOfPersons}
                                  </Text>
                                </div>
                              )}
                              {record.hasChildrenUnder10 && (
                                <div style={{ marginBottom: 4 }}>
                                  <Text type="secondary" style={{ fontSize: 12 }}>
                                    Children: {record.hasChildrenUnder10 === 'yes' ? 'Yes' : 'No'}
                                  </Text>
                                </div>
                              )}
                              {record.source && (
                                <div>
                                  <Tag color="blue" style={{ fontSize: '12px' }}>{record.source}</Tag>
                                </div>
                              )}
                            </div>
                          )
                        },
                        {
                          title: 'Process Stage',
                          key: 'processStage',
                          width: isMobile ? 120 : 150,
                          render: (_, record: PropertyRequest) => (
                            <div>
                              <Tag
                                color={
                                  record.processStage === 'request_sent' ? 'blue' :
                                  record.processStage === 'company_searching' ? 'orange' :
                                  record.processStage === 'apartments_sent' ? 'cyan' :
                                  record.processStage === 'user_applied' ? 'purple' :
                                  record.processStage === 'management_review' ? 'geekblue' :
                                  record.processStage === 'owner_examination' ? 'volcano' :
                                  'green'
                                }
                                style={{ borderRadius: 4 }}
                              >
                                {record.processStage === 'request_sent' ? 'Request Sent' :
                                 record.processStage === 'company_searching' ? 'Company Searching' :
                                 record.processStage === 'apartments_sent' ? 'Apartments Sent' :
                                 record.processStage === 'user_applied' ? 'User Applied' :
                                 record.processStage === 'management_review' ? 'Management Review' :
                                 record.processStage === 'owner_examination' ? 'Owner Examination' :
                                 'Result'}
                              </Tag>
                            </div>
                          )
                        },
                        {
                          title: 'Status',
                          dataIndex: 'status',
                          key: 'status',
                          render: (status: string) => (
                            <Tag
                              color={
                                status === 'pending' ? 'orange' :
                                status === 'in_progress' ? 'blue' :
                                status === 'assigned' ? 'purple' :
                                status === 'completed' ? 'green' :
                                'red'
                              }
                              style={{ borderRadius: 4 }}
                            >
                              {status === 'in_progress' ? 'In Progress' : status.charAt(0).toUpperCase() + status.slice(1)}
                            </Tag>
                          )
                        },
                        {
                          title: 'Agent',
                          key: 'agent',
                          width: isMobile ? 100 : 120,
                          render: (_, record: PropertyRequest) => (
                            <div>
                              {record.assignedAgent ? (
                                <div>
                                  <Text strong style={{ fontSize: 12 }}>{record.assignedAgent}</Text>
                                  <br />
                                  <Text type="secondary" style={{ fontSize: 11 }}>
                                    Assigned
                                  </Text>
                                </div>
                              ) : (
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                  Not assigned yet
                                </Text>
                              )}
                            </div>
                          )
                        },
                        {
                          title: 'Response',
                          key: 'response',
                          width: isMobile ? 120 : 150,
                          render: (_, record: PropertyRequest) => (
                            <div>
                              {record.responseMessage ? (
                                <div>
                                  <Text type="secondary" style={{ fontSize: 11 }}>
                                    {record.responseMessage.length > 50 
                                      ? record.responseMessage.substring(0, 50) + '...'
                                      : record.responseMessage
                                    }
                                  </Text>
                                </div>
                              ) : (
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                  No response yet
                                </Text>
                              )}
                            </div>
                          )
                        },
                        {
                          title: 'Actions',
                          key: 'actions',
                          width: isMobile ? 100 : 150,
                          fixed: (isMobile ? 'right' : undefined) as 'right' | undefined,
                          render: (_, record: PropertyRequest) => (
                            <Space size="small" direction={isMobile ? 'vertical' : 'horizontal'}>
                              <Button
                                size="small"
                                icon={<EyeOutlined />}
                                style={{ borderRadius: 4 }}
                                block={isMobile}
                              >
                                {isMobile ? '' : 'View'}
                              </Button>
                              {record.status === 'pending' && !isMobile && (
                                <Button
                                  size="small"
                                  icon={<EditOutlined />}
                                  style={{ borderRadius: 4 }}
                                >
                                  Edit
                                </Button>
                              )}
                              <Dropdown
                                menu={{
                                  items: [
                                    { key: 'details', label: 'View Details', icon: <EyeOutlined /> },
                                    { key: 'contact', label: 'Contact Agent', icon: <MessageOutlined /> },
                                    { key: 'cancel', label: 'Cancel Request', icon: <CloseOutlined />, danger: true },
                                    { 
                                      key: 'delete', 
                                      label: 'Delete Request', 
                                      icon: <DeleteOutlined />, 
                                      danger: true,
                                      onClick: () => handleDeletePropertyRequest(record)
                                    }
                                  ]
                                }}
                              >
                                <Button size="small" icon={<MoreOutlined />} style={{ borderRadius: 4 }} block={isMobile} />
                              </Dropdown>
                            </Space>
                          )
                        }
                      ]}
                      dataSource={filteredAndSortedPropertyRequests}
                      rowKey="_id"
                      pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showQuickJumper: true,
                        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} requests`,
                      }}
                    />
                  </Card>
                </Col>
              </Row>
            </div>
          )}

          {selectedMenu === 'earnings' && (
            <div>
              {/* Earnings Header */}
              <Row gutter={[12, 12]} style={{ marginBottom: 12 }}>
                <Col xs={24} sm={12} md={8}>
                  <Search
                    placeholder="Search earnings..."
                    style={{ borderRadius: 6 }}
                  />
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder={t('userDashboard.properties.filterByType')}
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="all">All Types</Option>
                    <Option value="introduction">Introduction</Option>
                    <Option value="referral">Referral</Option>
                    <Option value="bonus">Bonus</Option>
                    <Option value="commission">Commission</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder={t('userDashboard.properties.filterByStatus')}
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="all">All Status</Option>
                    <Option value="pending">Pending</Option>
                    <Option value="approved">Approved</Option>
                    <Option value="paid">Paid</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Space size="middle">
                    <Button
                      icon={<DownloadOutlined />}
                      style={{ borderRadius: 6, fontWeight: '500' }}
                    >
                      Export History
                    </Button>
                  </Space>
                </Col>
              </Row>

              {/* Earnings Statistics */}
              <Row gutter={[12, 12]} style={{ marginBottom: 12 }}>
                <Col xs={24} sm={12} md={6}>
                  <Card bodyStyle={{ padding: '12px 16px' }} style={{ borderRadius: 6, boxShadow: '0 2px 4px rgba(0,0,0,0.08)' }}>
                    <Statistic
                      title={<span style={{ fontSize: '12px' }}>Total Earnings</span>}
                      value={totalEarnings}
                      valueStyle={{ color: '#52c41a', fontSize: '18px' }}
                      prefix={<GiftOutlined style={{ fontSize: '14px' }} />}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card bodyStyle={{ padding: '12px 16px' }} style={{ borderRadius: 6, boxShadow: '0 2px 4px rgba(0,0,0,0.08)' }}>
                    <Statistic
                      title={<span style={{ fontSize: '12px' }}>Available Balance</span>}
                      value={availableBalance}
                      valueStyle={{ color: '#1890ff', fontSize: '18px' }}
                      prefix={<WalletOutlined style={{ fontSize: '14px' }} />}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card bodyStyle={{ padding: '12px 16px' }} style={{ borderRadius: 6, boxShadow: '0 2px 4px rgba(0,0,0,0.08)' }}>
                    <Statistic
                      title={<span style={{ fontSize: '12px' }}>Pending Earnings</span>}
                      value={totalPending}
                      valueStyle={{ color: '#faad14', fontSize: '18px' }}
                      prefix={<ClockCircleOutlined style={{ fontSize: '14px' }} />}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card bodyStyle={{ padding: '12px 16px' }} style={{ borderRadius: 6, boxShadow: '0 2px 4px rgba(0,0,0,0.08)' }}>
                    <Statistic
                      title={<span style={{ fontSize: '12px' }}>Total Withdrawn</span>}
                      value={totalWithdrawn}
                      valueStyle={{ color: '#722ed1', fontSize: '18px' }}
                      prefix={<BankOutlined style={{ fontSize: '14px' }} />}
                    />
                  </Card>
                </Col>
              </Row>

              {/* Earnings Content */}
              <Row gutter={[12, 12]}>
                <Col xs={24} lg={16}>
                  <Card
                    title={<span style={{ fontSize: '14px' }}>Earnings History</span>}
                    bodyStyle={{ padding: '12px' }}
                    style={{ borderRadius: 6, boxShadow: '0 2px 4px rgba(0,0,0,0.08)' }}
                    extra={
                      <Space>
                        <Text type="secondary">Total: {earnings.length} earnings</Text>
                        <Text type="secondary">Value: ¥{totalEarnings.toLocaleString()}</Text>
                      </Space>
                    }
                  >
                    <Table
                      size="small"
                      columns={[
                        {
                          title: 'Type',
                          dataIndex: 'type',
                          key: 'type',
                          width: 100,
                          render: (type: string) => (
                            <Tag
                              color={
                                type === 'introduction' ? 'blue' :
                                type === 'referral' ? 'green' :
                                type === 'bonus' ? 'orange' :
                                'purple'
                              }
                              style={{ borderRadius: 4, fontSize: '11px' }}
                            >
                              {type.charAt(0).toUpperCase() + type.slice(1)}
                            </Tag>
                          )
                        },
                        {
                          title: 'Amount',
                          dataIndex: 'amount',
                          key: 'amount',
                          width: 120,
                          render: (amount: number) => (
                            <Text strong style={{ fontSize: 13, color: '#52c41a' }}>¥{amount.toLocaleString()}</Text>
                          )
                        },
                        {
                          title: 'Description',
                          dataIndex: 'description',
                          key: 'description',
                          render: (text: string, record: Earnings) => (
                            <div>
                              <Text strong>{text}</Text>
                              {record.friendName && (
                                <div>
                                  <Text type="secondary" style={{ fontSize: 12 }}>
                                    Friend: {record.friendName}
                                  </Text>
                                </div>
                              )}
                              {record.propertyName && (
                                <div>
                                  <Text type="secondary" style={{ fontSize: 12 }}>
                                    Property: {record.propertyName}
                                  </Text>
                                </div>
                              )}
                            </div>
                          )
                        },
                        {
                          title: 'Status',
                          dataIndex: 'status',
                          key: 'status',
                          render: (status: string) => (
                            <Tag
                              color={
                                status === 'paid' ? 'green' :
                                status === 'approved' ? 'blue' :
                                'orange'
                              }
                              style={{ borderRadius: 4 }}
                            >
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </Tag>
                          )
                        },
                        {
                          title: 'Date',
                          dataIndex: 'date',
                          key: 'date',
                          render: (date: string) => (
                            <Text>{dayjs(date).format('MMM DD, YYYY')}</Text>
                          )
                        },
                        {
                          title: 'Actions',
                          key: 'actions',
                          render: (_, record: Earnings) => (
                            <Space size="small">
                              <Button
                                size="small"
                                icon={<EyeOutlined />}
                                style={{ borderRadius: 4 }}
                              >
                                View
                              </Button>
                              {record.status === 'paid' && (
                                <Button
                                  size="small"
                                  type="primary"
                                  style={{ borderRadius: 4 }}
                                  onClick={() => setWithdrawalModalVisible(true)}
                                >
                                  Withdraw
                                </Button>
                              )}
                            </Space>
                          )
                        }
                      ]}
                      dataSource={earnings}
                      rowKey="id"
                      pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showQuickJumper: true,
                        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} earnings`,
                      }}
                    />
                  </Card>
                </Col>

                <Col xs={24} lg={8}>
                  <Space direction="vertical" style={{ width: '100%' }} size="small">
                    <Card
                      title={<span style={{ fontSize: '14px' }}>Quick Actions</span>}
                      bodyStyle={{ padding: '12px' }}
                      style={{ borderRadius: 6, boxShadow: '0 2px 4px rgba(0,0,0,0.08)' }}
                    >
                      <Space direction="vertical" style={{ width: '100%' }} size="small">
                        <Button
                          icon={<GiftOutlined />}
                          type="primary"
                          onClick={() => setWithdrawalModalVisible(true)}
                          disabled={availableBalance <= 0}
                          size="small"
                          style={{ 
                            width: '100%', 
                            borderRadius: 4, 
                            fontWeight: '500', 
                            fontSize: '12px',
                            backgroundColor: '#d4af37',
                            borderColor: '#d4af37'
                          }}
                        >
                          Withdraw Earnings
                        </Button>
                        <Button
                          icon={<UserAddOutlined />}
                          onClick={() => setIntroduceModalVisible(true)}
                          size="small"
                          style={{ width: '100%', borderRadius: 4, fontWeight: '500', fontSize: '12px' }}
                        >
                          Introduce Friends
                        </Button>
                        <Button
                          icon={<TrophyOutlined />}
                          size="small"
                          style={{ width: '100%', borderRadius: 4, fontWeight: '500', fontSize: '12px' }}
                        >
                          View Rewards
                        </Button>
                        <Button
                          icon={<HistoryOutlined />}
                          size="small"
                          style={{ width: '100%', borderRadius: 4, fontWeight: '500', fontSize: '12px' }}
                        >
                          Withdrawal History
                        </Button>
                      </Space>
                    </Card>

                    <Card
                      title={<span style={{ fontSize: '14px' }}>Earnings Tips</span>}
                      bodyStyle={{ padding: '12px' }}
                      style={{ borderRadius: 6, boxShadow: '0 2px 4px rgba(0,0,0,0.08)' }}
                    >
                      <Space direction="vertical" style={{ width: '100%' }} size={4}>
                        <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                          <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 6, fontSize: '11px', marginTop: 2 }} />
                          <Text style={{ fontSize: 11, lineHeight: '1.4' }}>Introduce friends to earn ¥5,000 per successful rental</Text>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                          <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 6, fontSize: '11px', marginTop: 2 }} />
                          <Text style={{ fontSize: 11, lineHeight: '1.4' }}>Get ¥10,000 for 3+ introductions in a month</Text>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                          <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 6, fontSize: '11px', marginTop: 2 }} />
                          <Text style={{ fontSize: 11, lineHeight: '1.4' }}>If you are able to introduce more than 5+ introductions per month, you will get ¥15,000 per each introduction. Withdraw anytime with multiple payment options</Text>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                          <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 6, fontSize: '11px', marginTop: 2 }} />
                          <Text style={{ fontSize: 11, lineHeight: '1.4' }}>Earnings are processed within 24-48 hours</Text>
                        </div>
                      </Space>
                    </Card>
                  </Space>
                </Col>
              </Row>
            </div>
          )}

          {selectedMenu === 'payments' && (
            <div>
              {/* Payments Header */}
              <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24} sm={12} md={8}>
                  <Search
                    placeholder="Search payments..."
                    style={{ borderRadius: 6 }}
                  />
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder={t('userDashboard.properties.filterByType')}
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="all">All Types</Option>
                    <Option value="rent">Rent</Option>
                    <Option value="utilities">Utilities</Option>
                    <Option value="maintenance">Maintenance</Option>
                    <Option value="deposit">Deposit</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder={t('userDashboard.properties.filterByStatus')}
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="all">All Status</Option>
                    <Option value="paid">Paid</Option>
                    <Option value="pending">Pending</Option>
                    <Option value="overdue">Overdue</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Space size="middle">
                    <Button
                      icon={<PlusOutlined />}
                      type="primary"
                      style={{ borderRadius: 6, fontWeight: '500' }}
                    >
                      Make Payment
                    </Button>
                    <Button
                      icon={<DownloadOutlined />}
                      style={{ borderRadius: 6, fontWeight: '500' }}
                    >
                      Export History
                    </Button>
                  </Space>
                </Col>
              </Row>

              {/* Payments Content */}
              <Row gutter={[16, 16]}>
                <Col xs={24} lg={16}>
                  <Card
                    title="Payment History"
                    style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    extra={
                      <Space>
                        <Text type="secondary">Total: {payments.length} payments</Text>
                        <Text type="secondary">Pending: ${payments.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0).toLocaleString()}</Text>
                      </Space>
                    }
                  >
                    <Table
                      columns={[
                        {
                          title: 'Property',
                          dataIndex: 'propertyName',
                          key: 'propertyName',
                          render: (text: string) => (
                            <Text strong>{text}</Text>
                          )
                        },
                        {
                          title: 'Type',
                          dataIndex: 'paymentType',
                          key: 'paymentType',
                          render: (type: string) => (
                            <Tag
                              color={
                                type === 'rent' ? 'blue' :
                                type === 'utilities' ? 'green' :
                                type === 'maintenance' ? 'orange' :
                                type === 'deposit' ? 'purple' :
                                type === 'initial_cost' ? 'cyan' :
                                'default'
                              }
                              style={{ borderRadius: 4 }}
                            >
                              {type === 'initial_cost' ? 'Initial Cost' : type.charAt(0).toUpperCase() + type.slice(1)}
                            </Tag>
                          )
                        },
                        {
                          title: 'Amount',
                          dataIndex: 'amount',
                          key: 'amount',
                          render: (amount: number) => (
                            <Text strong style={{ fontSize: 16 }}>¥{amount.toLocaleString()}</Text>
                          )
                        },
                        {
                          title: 'Due Date',
                          dataIndex: 'dueDate',
                          key: 'dueDate',
                          render: (date: string) => (
                            <Text>{dayjs(date).format('MMM DD, YYYY')}</Text>
                          )
                        },
                        {
                          title: 'Status',
                          dataIndex: 'status',
                          key: 'status',
                          render: (status: string) => (
                            <Tag
                              color={
                                status === 'paid' ? 'green' :
                                status === 'pending' ? 'orange' :
                                'red'
                              }
                              style={{ borderRadius: 4 }}
                            >
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </Tag>
                          )
                        },
                        {
                          title: 'Actions',
                          key: 'actions',
                          render: (_, record: Payment) => (
                            <Space size="small">
                              {record.status === 'pending' && (
                                <Button
                                  size="small"
                                  type="primary"
                                  style={{ borderRadius: 4 }}
                                >
                                  Pay Now
                                </Button>
                              )}
                              <Button
                                size="small"
                                icon={<EyeOutlined />}
                                style={{ borderRadius: 4 }}
                                onClick={() => {
                                  setSelectedPayment(record);
                                  setPaymentDetailModalVisible(true);
                                }}
                              >
                                View
                              </Button>
                              <Dropdown
                                menu={{
                                  items: [
                                    { key: 'receipt', label: 'Download Receipt', icon: <DownloadOutlined /> },
                                    { key: 'invoice', label: 'View Invoice', icon: <FileTextOutlined /> },
                                    { key: 'history', label: 'Payment History', icon: <HistoryOutlined /> },
                                    { key: 'dispute', label: 'Dispute Payment', icon: <ExclamationCircleOutlined />, danger: true }
                                  ]
                                }}
                              >
                                <Button size="small" icon={<MoreOutlined />} style={{ borderRadius: 4 }} />
                              </Dropdown>
                            </Space>
                          )
                        }
                      ]}
                      dataSource={payments}
                      rowKey="_id"
                      loading={loadingPayments}
                      pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showQuickJumper: true,
                        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} payments`,
                      }}
                    />
                  </Card>
                </Col>

                <Col xs={24} lg={8}>
                  <Space direction="vertical" style={{ width: '100%' }} size="middle">
                    <Card
                      title="Payment Overview"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <Space direction="vertical" style={{ width: '100%' }} size="middle">
                        <Statistic
                          title="Total Paid This Month"
                          value={payments.filter(p => p.status === 'paid' && dayjs(p.dueDate).isAfter(dayjs().startOf('month'))).reduce((sum, p) => sum + p.amount, 0)}
                          prefix="¥"
                          valueStyle={{ color: '#52c41a' }}
                        />
                        <Statistic
                          title="Pending Payments"
                          value={payments.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0)}
                          prefix="¥"
                          valueStyle={{ color: '#faad14' }}
                        />
                        <Statistic
                          title="Overdue Amount"
                          value={payments.filter(p => p.status === 'overdue').reduce((sum, p) => sum + p.amount, 0)}
                          prefix="¥"
                          valueStyle={{ color: '#ff4d4f' }}
                        />
                      </Space>
                    </Card>
                  </Space>
                </Col>
              </Row>

              {/* Payment Detail Modal */}
              <Modal
                title="Payment Details"
                open={paymentDetailModalVisible}
                onCancel={() => {
                  setPaymentDetailModalVisible(false);
                  setSelectedPayment(null);
                }}
                footer={[
                  <Button key="close" onClick={() => {
                    setPaymentDetailModalVisible(false);
                    setSelectedPayment(null);
                  }}>
                    Close
                  </Button>
                ]}
                width={800}
              >
                {selectedPayment && (
                  <div>
                    <Descriptions bordered column={2} style={{ marginBottom: 24 }}>
                      <Descriptions.Item label="Property" span={2}>
                        {selectedPayment.propertyName || 'N/A'}
                      </Descriptions.Item>
                      <Descriptions.Item label="Payment Type">
                        <Tag color={
                          selectedPayment.paymentType === 'rent' ? 'blue' :
                          selectedPayment.paymentType === 'utilities' ? 'green' :
                          selectedPayment.paymentType === 'maintenance' ? 'orange' :
                          selectedPayment.paymentType === 'deposit' ? 'purple' :
                          selectedPayment.paymentType === 'initial_cost' ? 'cyan' :
                          'default'
                        }>
                          {selectedPayment.paymentType === 'initial_cost' ? 'Initial Cost' : selectedPayment.paymentType.charAt(0).toUpperCase() + selectedPayment.paymentType.slice(1)}
                        </Tag>
                      </Descriptions.Item>
                      <Descriptions.Item label="Amount">
                        <Text strong style={{ fontSize: 18 }}>¥{selectedPayment.amount.toLocaleString()}</Text>
                      </Descriptions.Item>
                      <Descriptions.Item label="Due Date">
                        {dayjs(selectedPayment.dueDate).format('MMMM DD, YYYY')}
                      </Descriptions.Item>
                      <Descriptions.Item label="Status">
                        <Tag color={
                          selectedPayment.status === 'paid' ? 'green' :
                          selectedPayment.status === 'pending' ? 'orange' :
                          selectedPayment.status === 'overdue' ? 'red' :
                          'default'
                        }>
                          {selectedPayment.status.charAt(0).toUpperCase() + selectedPayment.status.slice(1)}
                        </Tag>
                      </Descriptions.Item>
                      {selectedPayment.description && (
                        <Descriptions.Item label="Description" span={2}>
                          {selectedPayment.description}
                        </Descriptions.Item>
                      )}
                      {selectedPayment.notes && (
                        <Descriptions.Item label="Notes" span={2}>
                          {selectedPayment.notes}
                        </Descriptions.Item>
                      )}
                      {selectedPayment.sentBy && (
                        <Descriptions.Item label="Sent By" span={2}>
                          {selectedPayment.sentBy.name} ({selectedPayment.sentBy.email})
                        </Descriptions.Item>
                      )}
                    </Descriptions>

                    {/* Monthly Rent Details */}
                    {selectedPayment.monthlyRentDetails && (
                      <Card title="Monthly Rent Details" style={{ marginBottom: 16 }}>
                        <Descriptions bordered column={1}>
                          <Descriptions.Item label="Rent">
                            <Text strong>¥{selectedPayment.monthlyRentDetails.rent.toLocaleString()}</Text>
                          </Descriptions.Item>
                          {selectedPayment.monthlyRentDetails.maintenanceFee && (
                            <Descriptions.Item label="Maintenance Fee">
                              ¥{selectedPayment.monthlyRentDetails.maintenanceFee.toLocaleString()}
                            </Descriptions.Item>
                          )}
                          {selectedPayment.monthlyRentDetails.utilities && (
                            <Descriptions.Item label="Utilities">
                              ¥{selectedPayment.monthlyRentDetails.utilities.toLocaleString()}
                            </Descriptions.Item>
                          )}
                          <Descriptions.Item label="Total Monthly Amount">
                            <Text strong style={{ fontSize: 18, color: '#1890ff' }}>
                              ¥{selectedPayment.monthlyRentDetails.totalMonthlyAmount.toLocaleString()}
                            </Text>
                          </Descriptions.Item>
                          <Descriptions.Item label="Month/Year">
                            {selectedPayment.monthlyRentDetails.month} / {selectedPayment.monthlyRentDetails.year}
                          </Descriptions.Item>
                        </Descriptions>
                      </Card>
                    )}

                    {/* Initial Cost Details */}
                    {selectedPayment.initialCostDetails && (
                      <Card title="Initial Cost Details">
                        <Descriptions bordered column={1}>
                          <Descriptions.Item label="Deposit">
                            <Text strong>¥{selectedPayment.initialCostDetails.deposit.toLocaleString()}</Text>
                          </Descriptions.Item>
                          {selectedPayment.initialCostDetails.keyMoney && (
                            <Descriptions.Item label="Key Money">
                              ¥{selectedPayment.initialCostDetails.keyMoney.toLocaleString()}
                            </Descriptions.Item>
                          )}
                          {selectedPayment.initialCostDetails.agencyFee && (
                            <Descriptions.Item label="Agency Fee">
                              ¥{selectedPayment.initialCostDetails.agencyFee.toLocaleString()}
                            </Descriptions.Item>
                          )}
                          {selectedPayment.initialCostDetails.guaranteeFee && (
                            <Descriptions.Item label="Guarantee Fee">
                              ¥{selectedPayment.initialCostDetails.guaranteeFee.toLocaleString()}
                            </Descriptions.Item>
                          )}
                          {selectedPayment.initialCostDetails.fireInsurance && (
                            <Descriptions.Item label="Fire Insurance">
                              ¥{selectedPayment.initialCostDetails.fireInsurance.toLocaleString()}
                            </Descriptions.Item>
                          )}
                          {selectedPayment.initialCostDetails.otherFees && (
                            <Descriptions.Item label="Other Fees">
                              ¥{selectedPayment.initialCostDetails.otherFees.toLocaleString()}
                            </Descriptions.Item>
                          )}
                          <Descriptions.Item label="Total Initial Cost">
                            <Text strong style={{ fontSize: 18, color: '#1890ff' }}>
                              ¥{selectedPayment.initialCostDetails.totalInitialCost.toLocaleString()}
                            </Text>
                          </Descriptions.Item>
                        </Descriptions>
                      </Card>
                    )}
                  </div>
                )}
              </Modal>
            </div>
          )}

          {selectedMenu === 'maintenance' && (
            <div>
              {/* Maintenance Header */}
              <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24} sm={12} md={8}>
                  <Search
                    placeholder="Search maintenance requests..."
                    style={{ borderRadius: 6 }}
                  />
                </Col>
              </Row>

              {/* Maintenance Content */}
              <Row gutter={[16, 16]}>
                <Col xs={24} lg={16}>
                  <Card
                    title="Maintenance Requests"
                    style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    extra={
                      <Space>
                        <Text type="secondary">Total: {maintenanceRequests.length} requests</Text>
                        <Text type="secondary">Open: {maintenanceRequests.filter(r => r.status === 'open' || r.status === 'in_progress').length}</Text>
                      </Space>
                    }
                  >
                    <Table
                      columns={[
                        {
                          title: 'Property',
                          dataIndex: 'propertyName',
                          key: 'propertyName',
                          render: (text: string) => (
                            <Text strong>{text}</Text>
                          )
                        },
                        {
                          title: 'Request',
                          dataIndex: 'title',
                          key: 'title',
                          render: (text: string, record: MaintenanceRequest) => (
                            <div>
                              <Text strong>{text}</Text>
                              <br />
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                {record.description.length > 50 ? record.description.substring(0, 50) + '...' : record.description}
                              </Text>
                            </div>
                          )
                        },
                        {
                          title: 'Priority',
                          dataIndex: 'priority',
                          key: 'priority',
                          render: (priority: string) => (
                            <Tag
                              color={
                                priority === 'urgent' ? 'red' :
                                priority === 'high' ? 'orange' :
                                priority === 'medium' ? 'blue' :
                                'green'
                              }
                              style={{ borderRadius: 4 }}
                            >
                              {priority.charAt(0).toUpperCase() + priority.slice(1)}
                            </Tag>
                          )
                        },
                        {
                          title: 'Status',
                          dataIndex: 'status',
                          key: 'status',
                          render: (status: string) => (
                            <Tag
                              color={
                                status === 'open' ? 'orange' :
                                status === 'in_progress' ? 'blue' :
                                status === 'completed' ? 'green' :
                                'red'
                              }
                              style={{ borderRadius: 4 }}
                            >
                              {status.replace('_', ' ').split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                            </Tag>
                          )
                        },
                        {
                          title: 'Assigned To',
                          dataIndex: 'assignedTo',
                          key: 'assignedTo',
                          render: (text: string) => (
                            <Text>{text}</Text>
                          )
                        },
                        {
                          title: 'Actions',
                          key: 'actions',
                          render: (_, record: MaintenanceRequest) => (
                            <Space size="small">
                              <Button
                                size="small"
                                icon={<EyeOutlined />}
                                style={{ borderRadius: 4 }}
                              >
                                View
                              </Button>
                              {record.status === 'open' && (
                                <Button
                                  size="small"
                                  icon={<EditOutlined />}
                                  style={{ borderRadius: 4 }}
                                >
                                  Edit
                                </Button>
                              )}
                              <Dropdown
                                menu={{
                                  items: [
                                    { key: 'details', label: 'View Details', icon: <EyeOutlined /> },
                                    { key: 'update', label: 'Update Status', icon: <EditOutlined /> },
                                    { key: 'cancel', label: 'Cancel Request', icon: <CloseOutlined />, danger: true }
                                  ]
                                }}
                              >
                                <Button size="small" icon={<MoreOutlined />} style={{ borderRadius: 4 }} />
                              </Dropdown>
                            </Space>
                          )
                        }
                      ]}
                      dataSource={maintenanceRequests}
                      rowKey="id"
                      pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showQuickJumper: true,
                        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} requests`,
                      }}
                    />
                  </Card>
                </Col>

                <Col xs={24} lg={8}>
                  <Space direction="vertical" style={{ width: '100%' }} size="middle">
                    <Card
                      title="Quick Actions"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <Space direction="vertical" style={{ width: '100%' }} size="middle">
                        <Button
                          icon={<ToolOutlined />}
                          type="primary"
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Request Maintenance
                        </Button>
                        <Button
                          icon={<PhoneOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Emergency Contact
                        </Button>
                        <Button
                          icon={<ScheduleOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Schedule Inspection
                        </Button>
                      </Space>
                    </Card>
                  </Space>
                </Col>
              </Row>
            </div>
          )}

          {selectedMenu === 'documents' && (
            <div>
              {/* Documents Header */}
              <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24} sm={12} md={8}>
                  <Search
                    placeholder="Search documents..."
                    style={{ borderRadius: 6 }}
                  />
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder={t('userDashboard.properties.filterByType')}
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="all">All Types</Option>
                    <Option value="lease">Lease</Option>
                    <Option value="receipt">Receipt</Option>
                    <Option value="invoice">Invoice</Option>
                    <Option value="contract">Contract</Option>
                    <Option value="other">Other</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder={t('userDashboard.properties.filterByStatus')}
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="all">All Status</Option>
                    <Option value="active">Active</Option>
                    <Option value="expired">Expired</Option>
                    <Option value="pending">Pending</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Space size="middle">
                    <Button
                      icon={<UploadOutlined />}
                      type="primary"
                      style={{ borderRadius: 6, fontWeight: '500' }}
                    >
                      Upload Document
                    </Button>
                    <Button
                      icon={<DownloadOutlined />}
                      style={{ borderRadius: 6, fontWeight: '500' }}
                    >
                      Download All
                    </Button>
                  </Space>
                </Col>
              </Row>

              {/* Documents Content */}
              <Row gutter={[16, 16]}>
                <Col xs={24} lg={16}>
                  <Card
                    title="My Documents"
                    style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    extra={
                      <Space>
                        <Text type="secondary">Total: {documents.length} documents</Text>
                        <Text type="secondary">Active: {documents.filter(d => d.status === 'active').length}</Text>
                      </Space>
                    }
                  >
                    <Table
                      columns={[
                        {
                          title: 'Document',
                          dataIndex: 'name',
                          key: 'name',
                          render: (text: string, record: Document) => (
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                              <FileTextOutlined
                                style={{
                                  fontSize: 24,
                                  marginRight: 12,
                                  color: '#1890ff'
                                }}
                              />
                              <div>
                                <Text strong>{text}</Text>
                                <br />
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                  Size: {record.size}
                                </Text>
                              </div>
                            </div>
                          )
                        },
                        {
                          title: 'Type',
                          dataIndex: 'type',
                          key: 'type',
                          render: (type: string) => (
                            <Tag
                              color={
                                type === 'lease' ? 'blue' :
                                type === 'receipt' ? 'green' :
                                type === 'invoice' ? 'orange' :
                                type === 'contract' ? 'purple' :
                                'default'
                              }
                              style={{ borderRadius: 4 }}
                            >
                              {type.charAt(0).toUpperCase() + type.slice(1)}
                            </Tag>
                          )
                        },
                        {
                          title: 'Status',
                          dataIndex: 'status',
                          key: 'status',
                          render: (status: string) => (
                            <Tag
                              color={
                                status === 'active' ? 'green' :
                                status === 'expired' ? 'red' :
                                'orange'
                              }
                              style={{ borderRadius: 4 }}
                            >
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </Tag>
                          )
                        },
                        {
                          title: 'Uploaded',
                          dataIndex: 'uploadedAt',
                          key: 'uploadedAt',
                          render: (date: string) => (
                            <Text>{dayjs(date).format('MMM DD, YYYY')}</Text>
                          )
                        },
                        {
                          title: 'Actions',
                          key: 'actions',
                          render: (_, record: Document) => (
                            <Space size="small">
                              <Button
                                size="small"
                                icon={<EyeOutlined />}
                                style={{ borderRadius: 4 }}
                              >
                                View
                              </Button>
                              <Button
                                size="small"
                                icon={<DownloadOutlined />}
                                style={{ borderRadius: 4 }}
                              >
                                Download
                              </Button>
                              <Dropdown
                                menu={{
                                  items: [
                                    { key: 'preview', label: 'Preview', icon: <EyeOutlined /> },
                                    { key: 'share', label: 'Share', icon: <ShareAltOutlined /> },
                                    { key: 'edit', label: 'Edit', icon: <EditOutlined /> },
                                    { key: 'delete', label: 'Delete', icon: <DeleteOutlined />, danger: true }
                                  ]
                                }}
                              >
                                <Button size="small" icon={<MoreOutlined />} style={{ borderRadius: 4 }} />
                              </Dropdown>
                            </Space>
                          )
                        }
                      ]}
                      dataSource={documents}
                      rowKey="id"
                      pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showQuickJumper: true,
                        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} documents`,
                      }}
                    />
                  </Card>
                </Col>

                <Col xs={24} lg={8}>
                  <Space direction="vertical" style={{ width: '100%' }} size="middle">
                    <Card
                      title="Quick Actions"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <Space direction="vertical" style={{ width: '100%' }} size="middle">
                        <Button
                          icon={<UploadOutlined />}
                          type="primary"
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Upload New
                        </Button>
                        <Button
                          icon={<FolderOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Create Folder
                        </Button>
                        <Button
                          icon={<CloudOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Cloud Backup
                        </Button>
                      </Space>
                    </Card>
                  </Space>
                </Col>
              </Row>
            </div>
          )}

          {selectedMenu === 'community' && (
            <div>
              {/* Community Header */}
              <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24} sm={12} md={8}>
                  <Search
                    placeholder="Search community posts..."
                    style={{ borderRadius: 6 }}
                  />
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder="Filter by category"
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="all">All Categories</Option>
                    <Option value="events">Events</Option>
                    <Option value="announcements">Announcements</Option>
                    <Option value="discussions">Discussions</Option>
                    <Option value="help">Help & Support</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder="Sort by"
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="recent">Most Recent</Option>
                    <Option value="popular">Most Popular</Option>
                    <Option value="trending">Trending</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Space size="middle">
                    <Button
                      icon={<PlusOutlined />}
                      type="primary"
                      style={{ borderRadius: 6, fontWeight: '500' }}
                    >
                      New Post
                    </Button>
                    <Button
                      icon={<TeamOutlined />}
                      style={{ borderRadius: 6, fontWeight: '500' }}
                    >
                      Join Groups
                    </Button>
                  </Space>
                </Col>
              </Row>

              {/* Community Content */}
              <Row gutter={[16, 16]}>
                <Col xs={24} lg={16}>
                  <Card
                    title="Community Feed"
                    style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    extra={
                      <Space>
                        <Text type="secondary">Community Feed</Text>
                      </Space>
                    }
                  >
                    <List
                      dataSource={[]}
                      locale={{
                        emptyText: (
                          <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                            <TeamOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                            <div style={{ fontSize: '16px', color: '#8c8c8c', marginBottom: '8px' }}>No Community Posts</div>
                            <div style={{ fontSize: '14px', color: '#bfbfbf' }}>Community posts will appear here when the API is implemented</div>
                          </div>
                        )
                      }}
                    />
                  </Card>
                </Col>

                <Col xs={24} lg={8}>
                  <Space direction="vertical" style={{ width: '100%' }} size="middle">
                    <Card
                      title="Community Stats"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <div style={{ textAlign: 'center', padding: '20px' }}>
                        <TeamOutlined style={{ fontSize: '32px', color: '#d9d9d9', marginBottom: '12px' }} />
                        <div style={{ fontSize: '14px', color: '#8c8c8c', marginBottom: '8px' }}>Community Stats</div>
                        <div style={{ fontSize: '12px', color: '#bfbfbf' }}>Stats will be available when the API is implemented</div>
                      </div>
                    </Card>

                    <Card
                      title="Upcoming Events"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <List
                        size="small"
                        dataSource={[]}
                        locale={{
                          emptyText: (
                            <div style={{ padding: '20px', textAlign: 'center' }}>
                              <CalendarOutlined style={{ fontSize: '24px', color: '#d9d9d9', marginBottom: '8px' }} />
                              <div style={{ fontSize: '12px', color: '#8c8c8c' }}>No upcoming events</div>
                            </div>
                          )
                        }}
                      />
                    </Card>

                    <Card
                      title="Quick Actions"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <Space direction="vertical" style={{ width: '100%' }} size="middle">
                        <Button
                          icon={<PlusOutlined />}
                          type="primary"
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Create Post
                        </Button>
                        <Button
                          icon={<CalendarOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          View Events
                        </Button>
                        <Button
                          icon={<TeamOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Find Neighbors
                        </Button>
                      </Space>
                    </Card>
                  </Space>
                </Col>
              </Row>
            </div>
          )}

          {selectedMenu === 'my-friends' && (
            <div>
              <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24} sm={12} md={8}>
                  <Search
                    placeholder="Search friends..."
                    style={{ borderRadius: 6 }}
                    allowClear
                  />
                </Col>
                <Col xs={24} sm={12} md={16} style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Space wrap>
                    <Button
                      icon={<FileTextOutlined />}
                      onClick={openFriendsPropertyRequests}
                      style={{ borderRadius: 6, fontWeight: 600 }}
                    >
                      Friends Property Requests
                    </Button>
                    <Button
                      type="primary"
                      icon={<UserAddOutlined />}
                      onClick={() => setIntroduceModalVisible(true)}
                      style={{ borderRadius: 6, backgroundColor: '#d4af37', borderColor: '#d4af37', fontWeight: 600 }}
                    >
                      Create User Account
                    </Button>
                  </Space>
                </Col>
              </Row>

              <Card
                title="My Friends"
                style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
              >
                <List
                  dataSource={friendAccounts}
                  locale={{
                    emptyText: (
                      <div style={{ padding: 24 }}>
                        <Empty
                          description="No friends yet. Create a user account from Earnings → Introduce Friends."
                        />
                      </div>
                    )
                  }}
                  renderItem={(f: FriendAccount) => (
                    <List.Item>
                      <List.Item.Meta
                        avatar={
                          <Avatar style={{ backgroundColor: '#1890ff' }}>
                            {(f.name || f.email || 'F').charAt(0).toUpperCase()}
                          </Avatar>
                        }
                        title={
                          <Space size="small">
                            <Text strong>{f.name}</Text>
                            <Tag color="blue">{f.email}</Tag>
                            <Tag color="gold">
                              Requests: {friendPropertyRequests.filter(r => r.friendEmail === f.email).length}
                            </Tag>
                          </Space>
                        }
                        description={
                          <Space direction="vertical" size={0}>
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              Created: {dayjs(f.createdAt).format('MMM DD, YYYY HH:mm')}
                            </Text>
                            {f.phone && (
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                Phone: {f.phone}
                              </Text>
                            )}
                          </Space>
                        }
                      />
                    </List.Item>
                  )}
                />
              </Card>

              <Modal
                title="Friends Property Requests"
                open={friendsPropertyRequestsModalVisible}
                onCancel={() => setFriendsPropertyRequestsModalVisible(false)}
                footer={null}
                width={800}
              >
                {friendAccounts.length === 0 ? (
                  <Alert
                    type="info"
                    showIcon
                    message="No friends found"
                    description="Create a user account first, then you can view that friend’s property requests here."
                  />
                ) : (
                  <>
                    <div style={{ marginBottom: 12 }}>
                      <Text type="secondary">
                        Create a property request for a selected friend. This will be saved and visible in Admin → Apartment Inquiries → User&apos;s Property Requests.
                      </Text>
                    </div>

                    <Form
                      form={friendsPropertyRequestForm}
                      layout="vertical"
                      onFinish={handleCreateFriendPropertyRequest}
                    >
                      <Form.Item
                        label="Select the User"
                        name="friendEmail"
                        rules={[{ required: true, message: 'Select a customer registered under you' }]}
                      >
                        <Select placeholder="Select a customer registered under you">
                          {friendAccounts.map((f) => (
                            <Option key={f.email} value={f.email}>
                              {f.name} — {f.email}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>

                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item label="Area / City" name="city" rules={[{ required: true, message: 'Please enter Area / City' }]}>
                            <Input placeholder="Tokyo / Yokohama / ..." />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item label="Stations" name="stations">
                            <Select mode="tags" placeholder="Type station names and press Enter" />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item label="Rent Budget (Japanese Yen)" name="rentBudget" rules={[{ required: true, message: 'Please enter rent budget' }]}>
                            <Input prefix="¥" type="number" placeholder="e.g. 120000" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item label="Initial Cost Budget Maximum (Japanese Yen)" name="initialCost" rules={[{ required: true, message: 'Please enter initial cost budget' }]}>
                            <Input prefix="¥" type="number" placeholder="e.g. 300000" />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item label="Number of Residents" name="residents" rules={[{ required: true, message: 'Select option' }]}>
                            <Select placeholder="Select option">
                              {/* Must match backend enum: ['alone','family','friends','couple'] */}
                              <Option value="alone">Single</Option>
                              <Option value="couple">Couple</Option>
                              <Option value="family">Family</Option>
                              <Option value="friends">Friends / Roommates</Option>
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            noStyle
                            shouldUpdate={(prev, next) => prev?.residents !== next?.residents}
                          >
                            {({ getFieldValue }) => {
                              const r = getFieldValue('residents');
                              const needsPersons = r === 'family' || r === 'friends';
                              return (
                                <Form.Item
                                  label="Number of Persons"
                                  name="numberOfPersons"
                                  rules={needsPersons ? [{ required: true, message: 'Please select number of persons' }] : []}
                                >
                                  {/* Must match backend enum: ['2','3','4','5','6+'] */}
                                  <Select placeholder="Select option" disabled={!needsPersons} allowClear>
                                    {['2','3','4','5','6+'].map(n => (
                                      <Option key={n} value={n}>{n}</Option>
                                    ))}
                                  </Select>
                                </Form.Item>
                              );
                            }}
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item label="Move-in Date" name="moveInDate" rules={[{ required: true, message: 'Please select move-in date' }]}>
                            <DatePicker style={{ width: '100%' }} />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item label="Layout (Number of Rooms)" name="layout" rules={[{ required: true, message: 'Select layout' }]}>
                            <Select placeholder="Select layout">
                              {['1R','1K','1DK','1LDK','2K','2DK','2LDK','3K','3DK','3LDK','4LDK'].map(l => (
                                <Option key={l} value={l}>{l}</Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item label="Nationality" name="nationality">
                            <Input placeholder="e.g. Sri Lankan" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item label="Japanese Language Ability" name="japaneseLevel" rules={[{ required: true, message: 'Select level' }]}>
                            <Select placeholder="Select level">
                              <Option value="none">None</Option>
                              <Option value="basic">Basic</Option>
                              <Option value="conversational">Conversational</Option>
                              {/* Must match backend enum: ['none','basic','conversational','fluent','native'] */}
                              <Option value="fluent">Fluent</Option>
                              <Option value="native">Native</Option>
                            </Select>
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item label="How Many Years in Japan Now" name="yearsInJapan">
                            <Input type="number" placeholder="e.g. 2" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item label="Visa Type" name="visaType" rules={[{ required: true, message: 'Select visa type' }]}>
                            <Select placeholder="Select visa type">
                              <Option value="student">Student</Option>
                              <Option value="work">Work</Option>
                              <Option value="dependent">Dependent</Option>
                              <Option value="permanent_resident">Permanent Resident</Option>
                              <Option value="tourist">Tourist</Option>
                              <Option value="other">Other</Option>
                            </Select>
                          </Form.Item>
                        </Col>
                      </Row>

                      <Form.Item label="Other Requests" name="additionalNotes">
                        <Input.TextArea rows={4} placeholder="Other requests..." />
                      </Form.Item>

                      <Space style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button onClick={() => setFriendsPropertyRequestsModalVisible(false)}>
                          Cancel
                        </Button>
                        <Button
                          type="primary"
                          htmlType="submit"
                          loading={creatingFriendPropertyRequest}
                        >
                          Create Request
                        </Button>
                      </Space>
                    </Form>
                  </>
                )}
              </Modal>
            </div>
          )}

          {selectedMenu === 'profile' && (
            <div>
              {/* Profile Header */}
              <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24}>
                  <Card
                    style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                  >
                    <Row gutter={[16, 16]} align="middle">
                      <Col xs={24} sm={8}>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ position: 'relative', display: 'inline-block' }}>
                            <Avatar
                              size={120}
                              src={user?.avatar && user.avatar.trim() !== '' ? user.avatar : undefined}
                              style={{ 
                                marginBottom: 16, 
                                backgroundColor: '#1890ff',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease'
                              }}
                              onClick={handleProfileImageClick}
                            >
                              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                            </Avatar>
                            <div
                              style={{
                                position: 'absolute',
                                bottom: 20,
                                right: 0,
                                backgroundColor: '#1890ff',
                                borderRadius: '50%',
                                width: 32,
                                height: 32,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                                transition: 'all 0.3s ease'
                              }}
                              onClick={handleProfileImageClick}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = '#40a9ff';
                                e.currentTarget.style.transform = 'scale(1.1)';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = '#1890ff';
                                e.currentTarget.style.transform = 'scale(1)';
                              }}
                            >
                              <CameraOutlined style={{ color: 'white', fontSize: '14px' }} />
                            </div>
                          </div>
                          <Title level={4} style={{ margin: 0 }}>{user?.name || 'User'}</Title>
                          <Text type="secondary">{user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Member'}</Text>
                          <div style={{ marginTop: 8 }}>
                            <Button 
                              type="link" 
                              size="small" 
                              onClick={handleProfileImageClick}
                              style={{ padding: 0, height: 'auto' }}
                            >
                              Change Profile Picture
                            </Button>
                          </div>
                        </div>
                      </Col>
                      <Col xs={24} sm={16}>
                        <Row gutter={[16, 16]}>
                          <Col xs={24} sm={12}>
                            <Statistic
                              title="Properties"
                              value={properties.length}
                              valueStyle={{ color: '#1890ff' }}
                            />
                          </Col>
                          <Col xs={24} sm={12}>
                            <Statistic
                              title="Bookings"
                              value={bookings.length}
                              valueStyle={{ color: '#52c41a' }}
                            />
                          </Col>
                          <Col xs={24} sm={12}>
                            <Statistic
                              title="User ID"
                              value={getUserId(user) || 'N/A'}
                              valueStyle={{ color: '#722ed1', fontSize: '14px' }}
                            />
                          </Col>
                          <Col xs={24} sm={12}>
                            <Statistic
                              title="Favorites"
                              value={favourites.length}
                              valueStyle={{ color: '#faad14' }}
                            />
                          </Col>
                        </Row>
                      </Col>
                    </Row>
                  </Card>
                </Col>
              </Row>

              {/* Profile Content */}
              <Row gutter={[16, 16]}>
                <Col xs={24} lg={16}>
                  <Card
                    title="Personal Information"
                    style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    extra={
                      <Button
                        icon={<EditOutlined />}
                        style={{ borderRadius: 6, fontWeight: '500' }}
                      >
                        Edit Profile
                      </Button>
                    }
                  >
                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={12}>
                        <div style={{ marginBottom: 16 }}>
                          <Text strong>Full Name</Text>
                          <br />
                          <Text>{user?.name || 'Not provided'}</Text>
                        </div>
                        <div style={{ marginBottom: 16 }}>
                          <Text strong>Email</Text>
                          <br />
                          <Text>{user?.email || 'Not provided'}</Text>
                        </div>
                        <div style={{ marginBottom: 16 }}>
                          <Text strong>Phone</Text>
                          <br />
                          <Text>{user?.phone || 'Not provided'}</Text>
                        </div>
                        <div style={{ marginBottom: 16 }}>
                          <Text strong>User ID</Text>
                          <br />
                          <Text code>{getUserId(user) || 'Not available'}</Text>
                        </div>
                      </Col>
                      <Col xs={24} sm={12}>
                        <div style={{ marginBottom: 16 }}>
                          <Text strong>Role</Text>
                          <br />
                          <Tag color="blue">{user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'User'}</Tag>
                        </div>
                        <div style={{ marginBottom: 16 }}>
                          <Text strong>SeaHome Email</Text>
                          <br />
                          <Text>{user?.seahomeEmail || 'Not created'}</Text>
                        </div>
                        <div style={{ marginBottom: 16 }}>
                          <Text strong>SeaHome ID</Text>
                          <br />
                          <Text code>{user?.seahomeId || 'Not available'}</Text>
                        </div>
                        <div style={{ marginBottom: 16 }}>
                          <Text strong>Verification Status</Text>
                          <br />
                          <Tag color={user?.isVerified ? 'green' : 'orange'}>
                            {user?.isVerified ? 'Verified' : 'Not Verified'}
                          </Tag>
                        </div>
                      </Col>
                    </Row>
                  </Card>
                </Col>

                <Col xs={24} lg={8}>
                  <Space direction="vertical" style={{ width: '100%' }} size="middle">
                    <Card
                      title="Account Settings"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <Space direction="vertical" style={{ width: '100%' }} size="middle">
                        <Button
                          icon={<LockOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Change Password
                        </Button>
                        <Button
                          icon={<SafetyOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Two-Factor Auth
                        </Button>
                        <Button
                          icon={<BellOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Notification Settings
                        </Button>
                        <Button
                          icon={<GlobalOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Privacy Settings
                        </Button>
                      </Space>
                    </Card>

                    <Card
                      title="Account Activity"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <List
                        size="small"
                        dataSource={[]}
                        locale={{
                          emptyText: (
                            <div style={{ padding: '20px', textAlign: 'center' }}>
                              <BellOutlined style={{ fontSize: '24px', color: '#d9d9d9', marginBottom: '8px' }} />
                              <div style={{ fontSize: '12px', color: '#8c8c8c' }}>No recent activity</div>
                            </div>
                          )
                        }}
                      />
                    </Card>

                    <Card
                      title="Support"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <Space direction="vertical" style={{ width: '100%' }} size="middle">
                        <Button
                          icon={<QuestionOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Help Center
                        </Button>
                        <Button
                          icon={<MessageOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Contact Support
                        </Button>
                        <Button
                          icon={<FileTextOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Terms of Service
                        </Button>
                      </Space>
                    </Card>
                  </Space>
                </Col>
              </Row>
            </div>
          )}

          {selectedMenu === 'feedback-reviews' && (
            <div>
              <Card
                style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', marginBottom: 24 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
                  <StarOutlined style={{ fontSize: 24, color: '#faad14', marginRight: 12 }} />
                  <Title level={2} style={{ margin: 0 }}>
                    {t('userDashboard.feedbackReviews.title', 'Feedback & Reviews')}
                  </Title>
                </div>
                <Paragraph style={{ fontSize: 16, color: '#666', marginBottom: 24 }}>
                  {t('userDashboard.feedbackReviews.description', 'Share your experience with SeaHome Net. Your feedback helps us improve our services and helps other users make informed decisions.')}
                </Paragraph>
              </Card>

              <Row gutter={[16, 16]}>
                <Col xs={24} lg={12}>
                  <Card
                    title={
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <CommentOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                        {t('userDashboard.feedbackReviews.submitFeedback', 'Submit Feedback')}
                      </div>
                    }
                    style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', height: '100%' }}
                  >
                    <Paragraph style={{ marginBottom: 16 }}>
                      {t('userDashboard.feedbackReviews.submitDescription', 'Have a suggestion, found a bug, or want to share your thoughts? We\'d love to hear from you!')}
                    </Paragraph>
                    <Button
                      type="primary"
                      icon={<CommentOutlined />}
                      onClick={() => setCommentModalVisible(true)}
                      size="large"
                      style={{ width: '100%', borderRadius: 6 }}
                    >
                      {t('userDashboard.feedbackReviews.submitFeedbackButton', 'Submit Feedback')}
                    </Button>
                  </Card>
                </Col>

                <Col xs={24} lg={12}>
                  <Card
                    title={
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <StarOutlined style={{ marginRight: 8, color: '#faad14' }} />
                        {t('userDashboard.feedbackReviews.writeReview', 'Write a Review')}
                      </div>
                    }
                    style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', height: '100%' }}
                  >
                    <Paragraph style={{ marginBottom: 16 }}>
                      {t('userDashboard.feedbackReviews.reviewDescription', 'Share your experience with our platform. Help others discover the best properties in Japan!')}
                    </Paragraph>
                    <Button
                      type="default"
                      icon={<StarOutlined />}
                      size="large"
                      style={{ width: '100%', borderRadius: 6, borderColor: '#faad14', color: '#faad14' }}
                    >
                      {t('userDashboard.feedbackReviews.writeReviewButton', 'Write Review')}
                    </Button>
                  </Card>
                </Col>
              </Row>

              <Card
                title={
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <FileTextOutlined style={{ marginRight: 8, color: '#52c41a' }} />
                      {t('userDashboard.feedbackReviews.myFeedback', 'My Feedback History')}
                    </div>
                    <Button
                      icon={<ReloadOutlined />}
                      onClick={loadUserFeedback}
                      size="small"
                    >
                      {t('userDashboard.feedbackReviews.refresh', 'Refresh')}
                    </Button>
                  </div>
                }
                style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', marginTop: 24 }}
              >
                {userFeedback.length === 0 ? (
                  <Empty
                    description={t('userDashboard.feedbackReviews.noFeedback', 'No feedback submitted yet. Be the first to share your thoughts!')}
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                  />
                ) : (
                  <List
                    dataSource={userFeedback}
                    renderItem={(feedback: any) => (
                      <List.Item
                        style={{
                          border: '1px solid #f0f0f0',
                          borderRadius: 8,
                          marginBottom: 16,
                          padding: 16,
                          background: '#fff'
                        }}
                      >
                        <List.Item.Meta
                          avatar={
                            <Avatar style={{ backgroundColor: '#1890ff' }}>
                              {feedback.userName?.charAt(0)?.toUpperCase() || 'U'}
                            </Avatar>
                          }
                          title={
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Text strong>{feedback.subject || t('userDashboard.feedbackReviews.noSubject', 'No Subject')}</Text>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {feedback.rating && (
                                  <Rate disabled defaultValue={feedback.rating} style={{ fontSize: 14 }} />
                                )}
                                <Tag color={feedback.category === 'compliment' ? 'green' : feedback.category === 'complaint' ? 'red' : 'blue'}>
                                  {feedback.category || 'general'}
                                </Tag>
                              </div>
                            </div>
                          }
                          description={
                            <div>
                              <Paragraph style={{ marginBottom: 8, color: '#666' }}>
                                {feedback.message}
                              </Paragraph>
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                {dayjs(feedback.timestamp).format('YYYY-MM-DD HH:mm')}
                              </Text>
                            </div>
                          }
                        />
                      </List.Item>
                    )}
                  />
                )}
              </Card>
            </div>
          )}

          {/* Profile Image Upload Modal */}
          <Modal
            title="Change Profile Picture"
            open={profileImageModalVisible}
            onCancel={handleImageUploadCancel}
            footer={[
              <Button key="cancel" onClick={handleImageUploadCancel}>
                Cancel
              </Button>,
              <Button 
                key="upload" 
                type="primary" 
                loading={uploadingImage}
                onClick={handleImageUploadSubmit}
                disabled={!profileImageFile}
              >
                Upload Image
              </Button>
            ]}
            width={500}
          >
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ marginBottom: 20 }}>
                <Upload
                  name="avatar"
                  listType="picture-card"
                  showUploadList={false}
                  beforeUpload={(file) => {
                    console.log('📤 Before upload check:', file);
                    return false; // Prevent auto upload
                  }}
                  onChange={handleImageUpload}
                  accept="image/*"
                  maxCount={1}
                >
                  <div style={{ cursor: 'pointer' }}>
                    <PlusOutlined style={{ fontSize: '24px', color: '#1890ff' }} />
                    <div style={{ marginTop: 8, color: '#666' }}>Upload Image</div>
                    <div style={{ fontSize: '12px', color: '#999', marginTop: 4 }}>
                      Click to select
                    </div>
                  </div>
                </Upload>
              </div>
              
              {profileImagePreview && (
                <div style={{ marginBottom: 20 }}>
                  <Text strong>Preview:</Text>
                  <div style={{ marginTop: 8 }}>
                    <Avatar
                      size={100}
                      src={profileImagePreview}
                      style={{ border: '2px solid #d9d9d9' }}
                    />
                  </div>
                </div>
              )}
              
              <Alert
                message="Image Guidelines"
                description="Please upload a clear photo of yourself. Supported formats: JPG, PNG, GIF. Maximum size: 5MB."
                type="info"
                showIcon
                style={{ textAlign: 'left' }}
              />
            </div>
          </Modal>

          {/* Introduce and Earn Modal */}
          <Modal
            title={
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <GiftOutlined style={{ color: '#d4af37', marginRight: 8, fontSize: 20 }} />
                <span>Introduce & Earn</span>
              </div>
            }
            open={introduceModalVisible}
            onCancel={() => {
              setIntroduceModalVisible(false);
              introduceForm.resetFields();
            }}
            footer={null}
            width={600}
            style={{ borderRadius: 8 }}
          >
            <div style={{ marginBottom: 24 }}>
              <Alert
                message="Earn Rewards by Introducing Friends!"
                description="Introduce your friends to SeaHome Net and earn rewards when they rent properties. You'll receive a gift once your friend successfully rents an apartment."
                type="info"
                showIcon
                style={{ marginBottom: 16 }}
              />
              
              <Card style={{ backgroundColor: '#f6ffed', borderColor: '#b7eb8f' }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                  <TrophyOutlined style={{ color: '#52c41a', marginRight: 8 }} />
                  <Text strong style={{ color: '#52c41a' }}>Rewards Program</Text>
                </div>
                <ul style={{ margin: 0, paddingLeft: 20 }}>
                  <li>¥10,000 gift card for each successful introduction</li>
                  <li>Additional ¥5,000 bonus for 3+ introductions in a month</li>
                  <li>Exclusive member benefits and discounts</li>
                  <li>Priority support for introducers</li>
                </ul>
              </Card>
            </div>

            <Form
              form={introduceForm}
              layout="vertical"
              onFinish={handleIntroduceSubmit}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="Friend's Name"
                    name="friendName"
                    rules={[{ required: true, message: 'Please enter your friend\'s name' }]}
                  >
                    <Input placeholder="Enter friend's full name" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="Friend's Email"
                    name="friendEmail"
                    rules={[
                      { required: true, message: 'Please enter your friend\'s email' },
                      { type: 'email', message: 'Please enter a valid email' }
                    ]}
                  >
                    <Input placeholder="Enter friend's email address" />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="Friend's Phone"
                    name="friendPhone"
                    rules={[{ required: true, message: 'Please enter your friend\'s phone number' }]}
                  >
                    <Input placeholder="Enter friend's phone number" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="Relationship"
                    name="relationship"
                    rules={[{ required: true, message: 'Please select your relationship' }]}
                  >
                    <Select placeholder="Select relationship">
                      <Option value="family">Family</Option>
                      <Option value="friend">Friend</Option>
                      <Option value="colleague">Colleague</Option>
                      <Option value="neighbor">Neighbor</Option>
                      <Option value="other">Other</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                label="Temporary Password"
                name="friendPassword"
                rules={[{ required: true, message: 'Password is required' }]}
              >
                <Input.Password
                  placeholder="Auto-generated password"
                  prefix={<LockOutlined />}
                />
              </Form.Item>

              <Form.Item
                label="Additional Notes"
                name="notes"
              >
                <Input.TextArea 
                  rows={2} 
                  placeholder="Any additional information about your friend's preferences..."
                />
              </Form.Item>

              <div style={{ textAlign: 'center', marginTop: 24 }}>
                <Space size="middle">
                  <Button
                    onClick={() => {
                      setIntroduceModalVisible(false);
                      introduceForm.resetFields();
                    }}
                    style={{ borderRadius: 6 }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="primary"
                    htmlType="submit"
                    icon={<UserAddOutlined />}
                    loading={creatingFriendAccount}
                    style={{ 
                      borderRadius: 6, 
                      backgroundColor: '#d4af37', 
                      borderColor: '#d4af37',
                      fontWeight: '500'
                    }}
                  >
                    Create User Account
                  </Button>
                </Space>
              </div>
            </Form>
          </Modal>

          {/* Withdrawal Modal */}
          <Modal
            title={
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <BankOutlined style={{ color: '#1890ff', marginRight: 8, fontSize: 20 }} />
                <span>Withdraw Earnings</span>
              </div>
            }
            open={withdrawalModalVisible}
            onCancel={() => {
              setWithdrawalModalVisible(false);
              withdrawalForm.resetFields();
            }}
            footer={null}
            width={500}
            style={{ borderRadius: 8 }}
          >
            <div style={{ marginBottom: 24 }}>
              <Alert
                message="Available Balance"
                description={`You have ¥${availableBalance.toLocaleString()} available for withdrawal.`}
                type="info"
                showIcon
                style={{ marginBottom: 16 }}
              />
              
              <Card style={{ backgroundColor: '#f6ffed', borderColor: '#b7eb8f' }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                  <InfoCircleOutlined style={{ color: '#52c41a', marginRight: 8 }} />
                  <Text strong style={{ color: '#52c41a' }}>Withdrawal Information</Text>
                </div>
                <ul style={{ margin: 0, paddingLeft: 20 }}>
                  <li>Minimum withdrawal: ¥5,000</li>
                  <li>Processing time: 3-5 business days</li>
                  <li>No withdrawal fees</li>
                  <li>Multiple payment methods available</li>
                </ul>
              </Card>
            </div>

            <Form
              form={withdrawalForm}
              layout="vertical"
              onFinish={handleWithdrawalSubmit}
            >
              <Form.Item
                label="Withdrawal Amount"
                name="amount"
                rules={[
                  { required: true, message: 'Please enter withdrawal amount' },
                  { 
                    validator: (_, value) => {
                      if (value && value < 5000) {
                        return Promise.reject('Minimum withdrawal amount is ¥5,000');
                      }
                      if (value && value > availableBalance) {
                        return Promise.reject('Amount exceeds available balance');
                      }
                      return Promise.resolve();
                    }
                  }
                ]}
              >
                <Input 
                  placeholder="Enter amount (minimum ¥5,000)"
                  prefix="¥"
                  type="number"
                  max={availableBalance}
                />
              </Form.Item>

              <Form.Item
                label="Payment Method"
                name="method"
                rules={[{ required: true, message: 'Please select payment method' }]}
              >
                <Select placeholder="Select payment method">
                  <Option value="bank">Bank Transfer</Option>
                  <Option value="paypal">PayPal</Option>
                  <Option value="stripe">Stripe</Option>
                  <Option value="crypto">Cryptocurrency</Option>
                </Select>
              </Form.Item>

              <Form.Item
                label="Account Details"
                name="accountDetails"
                rules={[{ required: true, message: 'Please enter account details' }]}
              >
                <Input.TextArea 
                  rows={3} 
                  placeholder="Enter your account details (bank account, PayPal email, crypto address, etc.)"
                />
              </Form.Item>

              <div style={{ textAlign: 'center', marginTop: 24 }}>
                <Space size="middle">
                  <Button
                    onClick={() => {
                      setWithdrawalModalVisible(false);
                      withdrawalForm.resetFields();
                    }}
                    style={{ borderRadius: 6 }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="primary"
                    htmlType="submit"
                    icon={<BankOutlined />}
                    style={{ 
                      borderRadius: 6, 
                      backgroundColor: '#1890ff', 
                      borderColor: '#1890ff',
                      fontWeight: '500'
                    }}
                  >
                    Submit Withdrawal
                  </Button>
                </Space>
              </div>
            </Form>
          </Modal>

          {/* Work with Us as Company Modal */}
          <Modal
            title={
              <div style={{ textAlign: 'center' }}>
                <TeamOutlined style={{ fontSize: 24, color: '#722ed1', marginRight: 8 }} />
                <span style={{ fontSize: 18, fontWeight: '600', color: '#722ed1' }}>
                  Work with Us as Company
                </span>
              </div>
            }
            open={workWithUsModalVisible}
            onCancel={() => setWorkWithUsModalVisible(false)}
            footer={null}
            width={600}
            centered
            style={{ borderRadius: 12 }}
          >
            <div style={{ marginBottom: 24 }}>
              <Alert
                message="Company Partnership Application"
                description="Join SeaHome Net as a property management company and start listing your properties. Our admin team will review your application and contact you within 3-5 business days."
                type="info"
                showIcon
                style={{ borderRadius: 8, marginBottom: 16 }}
              />
              
              <Card style={{ borderRadius: 8, backgroundColor: '#f8f9fa' }}>
                <Title level={5} style={{ color: '#722ed1', marginBottom: 16 }}>
                  <TrophyOutlined style={{ marginRight: 8 }} />
                  Benefits of Working with Us
                </Title>
                <ul style={{ margin: 0, paddingLeft: 20 }}>
                  <li>List unlimited properties on our platform</li>
                  <li>Access to thousands of potential tenants</li>
                  <li>Professional property management tools</li>
                  <li>Dedicated support team</li>
                  <li>Competitive commission rates</li>
                  <li>Marketing and promotional support</li>
                </ul>
              </Card>
            </div>

            <Form
              form={workWithUsForm}
              layout="vertical"
              onFinish={handleWorkWithUsSubmit}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="Company Name"
                    name="companyName"
                    rules={[{ required: true, message: 'Please enter company name' }]}
                  >
                    <Input placeholder="Enter your company name" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="Business Type"
                    name="businessType"
                    rules={[{ required: true, message: 'Please select business type' }]}
                  >
                    <Select placeholder="Select business type">
                      <Option value="real_estate">Real Estate Agency</Option>
                      <Option value="property_management">Property Management</Option>
                      <Option value="construction">Construction Company</Option>
                      <Option value="investment">Investment Company</Option>
                      <Option value="other">Other</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="Contact Person"
                    name="contactPerson"
                    rules={[{ required: true, message: 'Please enter contact person name' }]}
                  >
                    <Input placeholder="Enter contact person name" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="Phone Number"
                    name="phoneNumber"
                    rules={[{ required: true, message: 'Please enter phone number' }]}
                  >
                    <Input placeholder="Enter phone number" />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                label="Email Address"
                name="email"
                rules={[
                  { required: true, message: 'Please enter email address' },
                  { type: 'email', message: 'Please enter a valid email address' }
                ]}
              >
                <Input placeholder="Enter email address" />
              </Form.Item>

              <Form.Item
                label="Company Address"
                name="address"
                rules={[{ required: true, message: 'Please enter company address' }]}
              >
                <Input.TextArea 
                  rows={3} 
                  placeholder="Enter your company's full address"
                />
              </Form.Item>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="Years in Business"
                    name="yearsInBusiness"
                    rules={[{ required: true, message: 'Please enter years in business' }]}
                  >
                    <Input placeholder="e.g., 5" type="number" min={1} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="Number of Properties"
                    name="numberOfProperties"
                    rules={[{ required: true, message: 'Please enter number of properties' }]}
                  >
                    <Input placeholder="e.g., 50" type="number" min={1} />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                label="Why do you want to work with SeaHome Net?"
                name="motivation"
                rules={[{ required: true, message: 'Please tell us why you want to work with us' }]}
              >
                <Input.TextArea 
                  rows={4} 
                  placeholder="Tell us about your motivation and goals for partnering with SeaHome Net..."
                />
              </Form.Item>

              <Form.Item
                label="Additional Information"
                name="additionalInfo"
              >
                <Input.TextArea 
                  rows={3} 
                  placeholder="Any additional information about your company, experience, or special requirements..."
                />
              </Form.Item>

              <div style={{ textAlign: 'center', marginTop: 24 }}>
                <Space size="middle">
                  <Button
                    onClick={() => {
                      setWorkWithUsModalVisible(false);
                      workWithUsForm.resetFields();
                    }}
                    style={{ borderRadius: 6 }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="primary"
                    htmlType="submit"
                    icon={<TeamOutlined />}
                    style={{ 
                      borderRadius: 6, 
                      backgroundColor: '#722ed1', 
                      borderColor: '#722ed1',
                      fontWeight: '500'
                    }}
                  >
                    Submit Application
                  </Button>
                </Space>
              </div>
            </Form>
          </Modal>

          {/* Comment/Feedback Modal */}
          <Modal
            title={
              <div style={{ textAlign: 'center' }}>
                <CommentOutlined style={{ fontSize: 24, color: '#dc2626', marginRight: 8 }} />
                <span style={{ fontSize: 18, fontWeight: '600', color: '#dc2626' }}>
                  Share Your Feedback
                </span>
              </div>
            }
            open={commentModalVisible}
            onCancel={() => {
              setCommentModalVisible(false);
              commentForm.resetFields();
            }}
            footer={null}
            width={600}
            centered
            style={{ borderRadius: 12 }}
          >
            <div style={{ marginBottom: 24 }}>
              <Alert
                message="We Value Your Opinion"
                description="Your feedback helps us improve our service. Please share your thoughts, suggestions, or report any issues you've encountered."
                type="info"
                showIcon
                style={{ borderRadius: 8, marginBottom: 16 }}
              />
            </div>

            <Form
              form={commentForm}
              layout="vertical"
              onFinish={handleCommentSubmit}
            >
              <Form.Item
                label="Subject"
                name="subject"
                rules={[{ required: true, message: 'Please enter a subject' }]}
              >
                <Input placeholder="Brief description of your feedback" />
              </Form.Item>

              <Form.Item
                label="Category"
                name="category"
                initialValue="general"
              >
                <Select placeholder="Select category">
                  <Option value="general">General Feedback</Option>
                  <Option value="compliment">Compliment</Option>
                  <Option value="suggestion">Suggestion</Option>
                  <Option value="bug_report">Bug Report</Option>
                  <Option value="complaint">Complaint</Option>
                  <Option value="feature_request">Feature Request</Option>
                </Select>
              </Form.Item>

              <Form.Item
                label="Rating (Optional)"
                name="rating"
                help="Rate your overall experience with our service"
              >
                <Rate allowHalf />
              </Form.Item>

              <Form.Item
                label="Your Feedback"
                name="message"
                rules={[
                  { required: true, message: 'Please enter your feedback' },
                  { min: 10, message: 'Please provide at least 10 characters' }
                ]}
              >
                <Input.TextArea 
                  rows={6} 
                  placeholder="Please share your thoughts, suggestions, or report any issues. Your feedback is valuable to us!"
                  showCount
                  maxLength={1000}
                />
              </Form.Item>

              <div style={{ textAlign: 'center', marginTop: 24 }}>
                <Space size="middle">
                  <Button
                    onClick={() => {
                      setCommentModalVisible(false);
                      commentForm.resetFields();
                    }}
                    style={{ borderRadius: 6 }}
                    disabled={submittingComment}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="primary"
                    htmlType="submit"
                    icon={<CommentOutlined />}
                    loading={submittingComment}
                    style={{ 
                      borderRadius: 6, 
                      backgroundColor: '#dc2626', 
                      borderColor: '#dc2626',
                      fontWeight: '500'
                    }}
                  >
                    Submit Feedback
                  </Button>
                </Space>
              </div>
            </Form>
          </Modal>
        </Content>
      </Layout>

      {/* Phone Verification Modal */}
      <PhoneVerificationModal
        open={phoneVerificationModalVisible}
        onVerified={async () => {
          // Refresh user data after verification
          if (user) {
            try {
              const token = localStorage.getItem('seahome_token');
              const response = await fetch(`${API_BASE_URL}/users/profile`, {
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json',
                },
              });
              if (response.ok) {
                const data = await response.json();
                if (data.success && data.data) {
                  // Update user in context
                  updateUser(data.data);
                  message.success('Phone verified successfully! You can now use the chat system.');
                }
              }
            } catch (error) {
              console.error('Error refreshing user data:', error);
            }
          }
          setPhoneVerificationModalVisible(false);
        }}
        onCancel={() => {
          setPhoneVerificationModalVisible(false);
        }}
        currentPhone={(user as any)?.phone}
      />
    </Layout>
  );
};

export default UserDashboard;