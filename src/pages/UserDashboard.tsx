import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { io, Socket } from 'socket.io-client';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import CommunicationDashboard from '../components/CommunicationDashboard';
import { getUserId, isUserAuthenticated } from '../utils/userUtils';
import favoritesService, { FavoriteProperty, MinimalProperty } from '../services/favoritesService';
import { 
  Home, 
  BookOpen, 
  Settings, 
  HelpCircle, 
  LogOut, 
  ChevronDown,
  Search as SearchIconLucide,
  Bell,
  Play,
  Plus,
  FileText,
  Award,
  TrendingUp,
  TrendingDown,
  GraduationCap,
  Building2,
  Calendar as CalendarIcon,
  Star,
  FileCheck,
  Heart,
  AlertTriangle,
  Droplet,
  Gauge,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  MapPin,
  DollarSign,
  BarChart3,
  Activity
} from 'lucide-react';

import appointmentService, { Appointment } from '../services/appointmentService';
import visitRequestService, { VisitRequest } from '../services/visitRequestService';
import notificationService from '../services/notificationService';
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
  Collapse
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
  WarningOutlined,
  BarChartOutlined,
  DashboardOutlined,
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
import dayjs from 'dayjs';
import apartmentService from '../services/apartmentService';

import { API_BASE_URL } from '../config/api';


const { Header, Sider, Content } = Layout;
const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;
const { Search: InputSearch } = Input;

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

interface Payment {
  id: string;
  propertyName: string;
  type: 'rent' | 'utilities' | 'maintenance' | 'deposit';
  amount: number;
  dueDate: string;
  status: 'paid' | 'pending' | 'overdue';
  paymentMethod: string;
  transactionId: string;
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
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  
  const handleLogout = () => {
    logout();
    navigate('/');
  };
  
  // State management
  const [selectedMenu, setSelectedMenu] = useState('overview');
  const [properties, setProperties] = useState<Property[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [appointments, setAppointments] = useState<VisitRequest[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [maintenanceRequests, setMaintenanceRequests] = useState<MaintenanceRequest[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);

  const [favourites, setFavourites] = useState<FavoriteProperty[]>([]);
  const [loading, setLoading] = useState(false);

  const [introduceModalVisible, setIntroduceModalVisible] = useState(false);
  const [introduceForm] = Form.useForm();
  const [earnings, setEarnings] = useState<Earnings[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [withdrawalModalVisible, setWithdrawalModalVisible] = useState(false);
  const [withdrawalForm] = Form.useForm();
  const [workWithUsModalVisible, setWorkWithUsModalVisible] = useState(false);
  const [workWithUsForm] = Form.useForm();
  const [propertyRequests, setPropertyRequests] = useState<PropertyRequest[]>([]);
  
  // Profile image upload states
  const [profileImageModalVisible, setProfileImageModalVisible] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string>('');
  
  // Recent activity state
  const [recentActivities, setRecentActivities] = useState<Activity[]>([]);
  const [activityLoading, setActivityLoading] = useState(false);

  // Notification states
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
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  // Seamail states
  interface SeamailEmail {
    id: string;
    from: string;
    to: string;
    subject: string;
    body: string;
    timestamp: Date;
    isRead: boolean;
    isStarred: boolean;
    isSnoozed: boolean;
    folder: 'inbox' | 'sent' | 'drafts' | 'spam' | 'trash';
  }
  const [seamailAddress, setSeamailAddress] = useState<string>('');
  const [seamailEmails, setSeamailEmails] = useState<SeamailEmail[]>([]);
  const [currentEmailFolder, setCurrentEmailFolder] = useState<'compose' | 'inbox' | 'starred' | 'snoozed' | 'sent' | 'drafts' | 'all' | 'spam' | 'trash'>('inbox');
  const [composeModalVisible, setComposeModalVisible] = useState(false);
  const [composeForm] = Form.useForm();
  const [selectedEmail, setSelectedEmail] = useState<SeamailEmail | null>(null);
  const [companyEmails, setCompanyEmails] = useState<string[]>(['support@seamail.com', 'info@seamail.com', 'admin@seamail.com']);
  const [createSeamailModalVisible, setCreateSeamailModalVisible] = useState(false);
  const [createSeamailForm] = Form.useForm();
  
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
        id: `payment-${payment.id}`,
        type: 'payment',
        title: payment.status === 'paid' ? t('userDashboard.recentActivity.paymentCompleted') : payment.status === 'pending' ? t('userDashboard.recentActivity.paymentPending') : t('userDashboard.recentActivity.paymentOverdue'),
        description: `$${payment.amount} for ${payment.propertyName} (${payment.type})`,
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

  // Helper function to get first name only
  const getFirstName = (fullName: string | undefined) => {
    if (!fullName) return '';
    return fullName.split(' ')[0];
  };

  // Helper function to format user role for display
  const formatUserRole = (role: string | undefined) => {
    if (!role) return 'User';
    const roleMap: Record<string, string> = {
      'admin': 'Admin',
      'company': 'Company',
      'agent': 'Agent',
      'furniture_vendor': 'Furniture Vendor',
      'user': 'User'
    };
    return roleMap[role] || role.charAt(0).toUpperCase() + role.slice(1).replace(/_/g, ' ');
  };

  // Load notifications function
  const loadNotifications = async () => {
    if (!user) return;
    
    try {
      setLoadingNotifications(true);
      const response = await notificationService.getNotifications(undefined, undefined, 1, 1000);
      
      if (response.success && response.data) {
        const sortedNotifications = response.data.sort((a: Notification, b: Notification) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setNotifications(sortedNotifications);
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoadingNotifications(false);
    }
  };

  // Handle notification click
  const handleNotificationClick = (notification: Notification) => {
    if (notification.status === 'unread') {
      notificationService.markAsRead(notification._id).catch(console.error);
      setNotifications(prev =>
        prev.map(n => n._id === notification._id ? { ...n, status: 'read' } : n)
      );
    }

    if (notification.type === 'communication') {
      window.location.href = '/ChatSpot';
    } else if (notification.type === 'property_request') {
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
      message.error('Error marking notifications as read');
    }
  };

  // Seamail functions
  const loadSeamailAddress = () => {
    const stored = localStorage.getItem(`seamail_${getUserId(user)}`);
    if (stored) {
      setSeamailAddress(stored);
    }
  };

  const createSeamailAddress = (username: string) => {
    const email = `${username}@seamail.com`;
    localStorage.setItem(`seamail_${getUserId(user)}`, email);
    setSeamailAddress(email);
    message.success(`Seamail address created: ${email}`);
  };

  const loadSeamailEmails = () => {
    const stored = localStorage.getItem(`seamail_emails_${getUserId(user)}`);
    if (stored) {
      try {
        const emails = JSON.parse(stored);
        setSeamailEmails(emails.map((e: any) => ({
          ...e,
          timestamp: new Date(e.timestamp)
        })));
      } catch (error) {
        console.error('Error loading emails:', error);
        setSeamailEmails([]);
      }
    }
  };

  const saveSeamailEmails = (emails: SeamailEmail[]) => {
    localStorage.setItem(`seamail_emails_${getUserId(user)}`, JSON.stringify(emails));
    setSeamailEmails(emails);
  };

  const sendEmail = (values: any) => {
    if (!seamailAddress) {
      message.error('Please create a Seamail address first');
      return;
    }

    const newEmail: SeamailEmail = {
      id: Date.now().toString(),
      from: seamailAddress,
      to: values.to,
      subject: values.subject,
      body: values.body,
      timestamp: new Date(),
      isRead: false,
      isStarred: false,
      isSnoozed: false,
      folder: 'sent'
    };

    // Add to sent folder
    const updatedEmails = [...seamailEmails, newEmail];
    saveSeamailEmails(updatedEmails);
    
    // Also add to recipient's inbox (if it's a seamail address)
    if (values.to.endsWith('@seamail.com')) {
      const recipientEmail: SeamailEmail = {
        ...newEmail,
        folder: 'inbox',
        id: (Date.now() + 1).toString()
      };
      // In a real app, this would be sent to the server
    }

    composeForm.resetFields();
    setCurrentEmailFolder('sent');
    message.success('Email sent successfully');
  };

  const getFilteredEmails = () => {
    let filtered = seamailEmails;
    
    switch (currentEmailFolder) {
      case 'inbox':
        filtered = seamailEmails.filter(e => e.folder === 'inbox');
        break;
      case 'starred':
        filtered = seamailEmails.filter(e => e.isStarred);
        break;
      case 'snoozed':
        filtered = seamailEmails.filter(e => e.isSnoozed);
        break;
      case 'sent':
        filtered = seamailEmails.filter(e => e.folder === 'sent');
        break;
      case 'drafts':
        filtered = seamailEmails.filter(e => e.folder === 'drafts');
        break;
      case 'spam':
        filtered = seamailEmails.filter(e => e.folder === 'spam');
        break;
      case 'trash':
        filtered = seamailEmails.filter(e => e.folder === 'trash');
        break;
      case 'all':
        filtered = seamailEmails;
        break;
      default:
        filtered = seamailEmails.filter(e => e.folder === 'inbox');
    }
    
    return filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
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
  
  // Load notifications when user is available
  useEffect(() => {
    if (user) {
      loadNotifications();
    }
  }, [user]);

  // Refresh favorites when favourites menu is selected
  useEffect(() => {
    if (selectedMenu === 'favourites') {
      loadFavorites();
    }
  }, [selectedMenu]);

  // Load seamail data when seamail menu is selected
  useEffect(() => {
    if (selectedMenu === 'seamail') {
      loadSeamailAddress();
      loadSeamailEmails();
    }
  }, [selectedMenu, user]);

  // Load property requests when property request menu is selected
  useEffect(() => {
    if (selectedMenu === 'property-request') {
      loadPropertyRequests();
    }
  }, [selectedMenu, user]);

  // Load bookings/appointments when booking menu is selected
  useEffect(() => {
    if (selectedMenu === 'booking') {
      const loadBookings = async () => {
        try {
          setLoadingAppointments(true);
          const response = await visitRequestService.getMyVisitRequests();
          if (response.success && response.data) {
            setAppointments(response.data);
          } else {
            setAppointments([]);
          }
        } catch (error) {
          console.error('Error loading bookings:', error);
          setAppointments([]);
        } finally {
          setLoadingAppointments(false);
        }
      };
      loadBookings();
    }
  }, [selectedMenu, user]);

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
    // Auto-select sections via query params
    try {
      const params = new URLSearchParams(window.location.search);
      const section = params.get('section');
      const from = params.get('from');
      if (section === 'communications') {
        setSelectedMenu('communications');
        if (from === 'visit') {
          message.info('Create your SeaHome Email to request a property visit.');
        }
      }
    } catch (e) {
      // ignore if URLSearchParams not available
    }
  }, []);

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
        allPropertyRequests = [...allPropertyRequests, ...propertyRequestsResponse.value.data];
      } else {
        console.log('❌ Regular property requests failed:', propertyRequestsResponse.status, 
          propertyRequestsResponse.status === 'fulfilled' ? propertyRequestsResponse.value : 'Rejected');
      }
      
      // Add homepage property requests for this user
      if (homepageRequestsResponse.status === 'fulfilled' && homepageRequestsResponse.value.success && homepageRequestsResponse.value.data) {
        console.log('🏠 Homepage property requests:', homepageRequestsResponse.value.data);
        allPropertyRequests = [...allPropertyRequests, ...homepageRequestsResponse.value.data];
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
        
        const socketServerUrl = process.env.REACT_APP_SOCKET_URL || (process.env.NODE_ENV === 'production'
          ? 'wss://sh-net-backend-czcgbqg3daevhwff.japanwest-01.azurewebsites.net'
          : 'http://localhost:5000');
        const newSocket = io(socketServerUrl, {
          auth: {
            token: token
          },
          transports: ['websocket', 'polling']
        });
        
        newSocket.on('connect', () => {
          console.log('✅ Socket.IO connected for property requests with ID:', newSocket.id);
          setSocketConnected(true);
          
          // Join user-specific room for property request updates
          newSocket.emit('join_property_requests', {
            userId: currentUser.id,
            userEmail: currentUser.email
          });
        });
        
        newSocket.on('connect_error', (error) => {
          console.error('❌ Socket.IO connection error:', error);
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

  const handleIntroduceSubmit = (values: any) => {
    console.log('Introduce form values:', values);
    message.success('Introduction request submitted successfully! You will earn rewards once your friend rents a property.');
    setIntroduceModalVisible(false);
    introduceForm.resetFields();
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
  const handleDeletePropertyRequest = (record: PropertyRequest) => {
    Modal.confirm({
      title: 'Delete Property Request',
      content: `Are you sure you want to delete this property request for ${record.city}? This action cannot be undone.`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: () => {
        setPropertyRequests(prev => prev.filter(req => req._id !== record._id));
        setLastUpdateTime(new Date());
        message.success('Property request deleted successfully!');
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
    setChangeEmailModalVisible(true);
    changeEmailForm.resetFields();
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
        updateUser({
          seahomeEmail: data.data.seahomeEmail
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
          message.error(errorData.message || 'Email name is already in use');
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
    {
      key: 'overview',
      icon: <DashboardOutlined />,
      label: t('userDashboard.menu.overview')
    },
    {
      key: 'recent-activity',
      icon: <BellOutlined />,
      label: t('userDashboard.menu.recentActivity')
    },
    {
      key: 'properties',
      icon: <HomeOutlined />,
      label: t('userDashboard.menu.properties')
    },
    {
      key: 'favourites',
      icon: <HeartOutlined />,
      label: t('userDashboard.menu.favourites')
    },
    {
      key: 'bookings',
      icon: <CalendarOutlined />,
      label: t('userDashboard.menu.bookings')
    },
    {
      key: 'chatspot',
      icon: <MessageOutlined />,
      label: t('userDashboard.menu.chatspot')
    },
    {
      key: 'communications',
      icon: <MessageOutlined />,
      label: t('userDashboard.menu.communications')
    },
    {
      key: 'payments',
      icon: <DollarOutlined />,
      label: t('userDashboard.menu.payments')
    },
    {
      key: 'earnings',
      icon: <GiftOutlined />,
      label: t('userDashboard.menu.earnings')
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
    }
  ];

  return (
    <div>
      <Drawer
        title={null}
        placement="left"
        onClose={() => setSidebarVisible(false)}
        open={sidebarVisible}
        closable={true}
        maskClosable={true}
        style={{ zIndex: 1000 }}
        width={280}
        bodyStyle={{ padding: 0, background: '#ffffff' }}
      >
        <div style={{ 
          height: '100%', 
          display: 'flex', 
          flexDirection: 'column',
          background: '#ffffff',
          overflowY: 'auto',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none'
        } as React.CSSProperties}
        className="hide-scrollbar">
          {/* User Info Section */}
          <div style={{ 
            padding: '24px 20px', 
            borderBottom: '1px solid #e8e8e8',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: '8px'
          }}>
            <Typography.Text strong style={{ color: '#1a1a1a', fontSize: '14px', fontWeight: '600' }}>
              User ID
            </Typography.Text>
            <Typography.Text style={{ color: '#666', fontSize: '13px', wordBreak: 'break-all' }}>
              {getUserId(user) || 'N/A'}
            </Typography.Text>
            <Typography.Text strong style={{ color: '#1a1a1a', fontSize: '14px', fontWeight: '600', marginTop: '8px' }}>
              Email
            </Typography.Text>
            <Typography.Text style={{ color: '#666', fontSize: '13px', wordBreak: 'break-all' }}>
              {user?.email || 'N/A'}
            </Typography.Text>
          </div>

          {/* Main Menu */}
          <Menu
            mode="inline"
            selectedKeys={[selectedMenu]}
            items={[
              {
                key: 'overview',
                icon: <DashboardOutlined />,
                label: 'Dashboard'
              },
              {
                key: 'favourites',
                icon: <HeartOutlined />,
                label: 'Favourites'
              },
              {
                key: 'seamail',
                icon: <MailOutlined />,
                label: 'Seamail'
              },
              {
                key: 'property-request',
                icon: <FileTextOutlined />,
                label: 'Property Request'
              },
              {
                key: 'booking',
                icon: <CalendarOutlined />,
                label: 'Booking'
              },
              {
                key: 'my-properties',
                icon: <HomeOutlined />,
                label: 'My Properties'
              },
              {
                key: 'documents',
                icon: <FileTextOutlined />,
                label: 'Documents'
              },
              {
                key: 'payments',
                icon: <CreditCardOutlined />,
                label: 'Payments'
              },
              {
                key: 'earnings',
                icon: <DollarOutlined />,
                label: 'Earnings'
              },
              {
                key: 'message',
                icon: <MessageOutlined />,
                label: 'Message',
                onClick: () => {
                  navigate('/ChatSpot');
                  setSidebarVisible(false);
                }
              }
            ]}
            onClick={({ key }) => {
              if (key === 'message') {
                navigate('/ChatSpot');
                setSidebarVisible(false);
              } else {
                setSelectedMenu(key);
                setSidebarVisible(false);
              }
            }}
            style={{ 
              borderRight: 0, 
              padding: '8px 0',
              background: 'transparent',
              fontSize: '14px',
              flex: 1
            }}
            theme="light"
            className="user-dashboard-menu"
          />

          {/* Settings and Legal Links */}
          <div style={{ 
            padding: '16px 20px',
            borderTop: '1px solid #e8e8e8',
            marginTop: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}>
            <Button
              type="text"
              icon={<SettingOutlined />}
              onClick={() => setSelectedMenu('settings')}
              style={{ 
                width: '100%',
                textAlign: 'left',
                justifyContent: 'flex-start',
                height: '40px',
                padding: '0 12px'
              }}
            >
              Settings
            </Button>
            <Button
              type="text"
              onClick={() => window.open('/privacy-policy', '_blank')}
              style={{ 
                width: '100%',
                textAlign: 'left',
                justifyContent: 'flex-start',
                height: '40px',
                padding: '0 12px',
                fontSize: '13px'
              }}
            >
              Privacy Policy
            </Button>
            <Button
              type="text"
              onClick={() => window.open('/terms-and-conditions', '_blank')}
              style={{ 
                width: '100%',
                textAlign: 'left',
                justifyContent: 'flex-start',
                height: '40px',
                padding: '0 12px',
                fontSize: '13px'
              }}
            >
              Terms and Conditions
            </Button>
          </div>

          {/* Logout Button */}
          <div style={{ 
            padding: '16px 20px',
            borderTop: '1px solid #e8e8e8'
          }}>
            <Button
              type="text"
              icon={<LogOut size={18} color="#ff4d4f" />}
              onClick={handleLogout}
              style={{ 
                width: '100%',
                textAlign: 'left',
                color: '#ff4d4f',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}
            >
              Logout
            </Button>
          </div>
        </div>
      </Drawer>
      
      <Layout style={{ minHeight: '100vh' }}>
        {/* Left Sidebar - Desktop */}
        {!isMobile && (
          <Sider
            width={280}
            style={{
              background: '#ffffff',
              boxShadow: '2px 0 8px rgba(0,0,0,0.1)',
              position: 'fixed',
              left: 0,
              top: 0,
              bottom: 0,
              overflowY: 'auto',
              overflowX: 'hidden',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none'
            } as React.CSSProperties}
            className="hide-scrollbar"
            theme="light"
          >
            <div style={{ 
              height: '100%', 
              display: 'flex', 
              flexDirection: 'column',
              background: '#ffffff'
            }}>
              {/* User Info Section */}
              <div style={{ 
                padding: '24px 20px', 
                borderBottom: '1px solid #e8e8e8',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: '8px'
              }}>
                <Typography.Text strong style={{ color: '#1a1a1a', fontSize: '14px', fontWeight: '600' }}>
                  User ID
                </Typography.Text>
                <Typography.Text style={{ color: '#666', fontSize: '13px', wordBreak: 'break-all' }}>
                  {getUserId(user) || 'N/A'}
                </Typography.Text>
                <Typography.Text strong style={{ color: '#1a1a1a', fontSize: '14px', fontWeight: '600', marginTop: '8px' }}>
                  Email
                </Typography.Text>
                <Typography.Text style={{ color: '#666', fontSize: '13px', wordBreak: 'break-all' }}>
                  {user?.email || 'N/A'}
                </Typography.Text>
              </div>

              {/* Main Menu */}
              <Menu
                mode="inline"
                selectedKeys={[selectedMenu]}
                items={[
                  {
                    key: 'overview',
                    icon: <DashboardOutlined />,
                    label: 'Dashboard'
                  },
                  {
                    key: 'favourites',
                    icon: <HeartOutlined />,
                    label: 'Favourites'
                  },
                  {
                    key: 'seamail',
                    icon: <MailOutlined />,
                    label: 'Seamail'
                  },
                  {
                    key: 'property-request',
                    icon: <FileTextOutlined />,
                    label: 'Property Request'
                  },
                  {
                    key: 'booking',
                    icon: <CalendarOutlined />,
                    label: 'Booking'
                  },
                  {
                    key: 'my-properties',
                    icon: <HomeOutlined />,
                    label: 'My Properties'
                  },
                  {
                    key: 'documents',
                    icon: <FileTextOutlined />,
                    label: 'Documents'
                  },
                  {
                    key: 'payments',
                    icon: <CreditCardOutlined />,
                    label: 'Payments'
                  },
                  {
                    key: 'earnings',
                    icon: <DollarOutlined />,
                    label: 'Earnings'
                  },
                  {
                    key: 'message',
                    icon: <MessageOutlined />,
                    label: 'Message',
                    onClick: () => {
                      navigate('/ChatSpot');
                    }
                  }
                ]}
                onClick={({ key }) => {
                  if (key === 'message') {
                    navigate('/ChatSpot');
                  } else {
                    setSelectedMenu(key);
                  }
                }}
                style={{ 
                  borderRight: 0, 
                  padding: '8px 0',
                  background: 'transparent',
                  fontSize: '14px',
                  flex: 1
                }}
                theme="light"
                className="user-dashboard-menu"
              />

              {/* Settings and Legal Links */}
              <div style={{ 
                padding: '16px 20px',
                borderTop: '1px solid #e8e8e8',
                marginTop: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}>
                <Button
                  type="text"
                  icon={<SettingOutlined />}
                  onClick={() => setSelectedMenu('settings')}
                  style={{ 
                    width: '100%',
                    textAlign: 'left',
                    justifyContent: 'flex-start',
                    height: '40px',
                    padding: '0 12px'
                  }}
                >
                  Settings
                </Button>
                <Button
                  type="text"
                  onClick={() => window.open('/privacy-policy', '_blank')}
                  style={{ 
                    width: '100%',
                    textAlign: 'left',
                    justifyContent: 'flex-start',
                    height: '40px',
                    padding: '0 12px',
                    fontSize: '13px'
                  }}
                >
                  Privacy Policy
                </Button>
                <Button
                  type="text"
                  onClick={() => window.open('/terms-and-conditions', '_blank')}
                  style={{ 
                    width: '100%',
                    textAlign: 'left',
                    justifyContent: 'flex-start',
                    height: '40px',
                    padding: '0 12px',
                    fontSize: '13px'
                  }}
                >
                  Terms and Conditions
                </Button>
              </div>

              {/* Logout Button */}
              <div style={{ 
                padding: '16px 20px',
                borderTop: '1px solid #e8e8e8'
              }}>
                <Button
                  type="text"
                  icon={<LogOut size={18} color="#ff4d4f" />}
                  onClick={handleLogout}
                  style={{ 
                    width: '100%',
                    textAlign: 'left',
                    color: '#ff4d4f',
                    height: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}
                >
                  Logout
                </Button>
              </div>
            </div>
          </Sider>
        )}

        <Layout style={{ marginLeft: isMobile ? 0 : 280 }}>
          <Content style={{ 
            padding: isMobile ? '16px' : '32px', 
            background: '#f8f9fa', 
            minHeight: '100vh',
            position: 'relative'
          }}>
            {/* Mobile Hamburger Button */}
            {isMobile && (
              <Button
                type="primary"
                icon={<MenuUnfoldOutlined />}
                onClick={() => setSidebarVisible(true)}
                style={{
                  position: 'fixed',
                  top: '16px',
                  left: '16px',
                  zIndex: 1000,
                  width: 48,
                  height: 48,
                  borderRadius: '12px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              />
            )}

            {/* Top Right Header - Home, Back, Notification, and Avatar */}
            <div style={{
              position: 'fixed',
              top: isMobile ? '16px' : '24px',
              right: isMobile ? '16px' : '32px',
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              {/* Home Button */}
              <Tooltip title="Go to Home">
                <Button 
                  type="text" 
                  icon={<Home size={18} strokeWidth={2.5} color="#1890ff" />} 
                  size="small"
                  onClick={() => navigate('/')}
                  style={{ 
                    borderRadius: '10px', 
                    width: '36px', 
                    height: '36px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    background: 'rgba(24, 144, 255, 0.1)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(24, 144, 255, 0.2)',
                    boxShadow: '0 4px 12px rgba(24, 144, 255, 0.15)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(24, 144, 255, 0.2)';
                    e.currentTarget.style.transform = 'translateY(-2px) scale(1.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(24, 144, 255, 0.1)';
                    e.currentTarget.style.transform = 'translateY(0) scale(1)';
                  }}
                />
              </Tooltip>

              {/* Back Button */}
              <Tooltip title="Go Back">
                <Button 
                  type="text" 
                  icon={<ArrowLeft size={18} strokeWidth={2.5} color="#52c41a" />} 
                  size="small"
                  onClick={() => navigate(-1)}
                  style={{ 
                    borderRadius: '10px', 
                    width: '36px', 
                    height: '36px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    background: 'rgba(82, 196, 26, 0.1)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(82, 196, 26, 0.2)',
                    boxShadow: '0 4px 12px rgba(82, 196, 26, 0.15)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(82, 196, 26, 0.2)';
                    e.currentTarget.style.transform = 'translateY(-2px) scale(1.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(82, 196, 26, 0.1)';
                    e.currentTarget.style.transform = 'translateY(0) scale(1)';
                  }}
                />
              </Tooltip>

              {/* Notification Button */}
              <Badge count={notifications.filter(n => n.status === 'unread').length} size="small">
                <Popover
                  content={
                    <div style={{ width: 320, maxHeight: 400, overflowY: 'auto' }}>
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        marginBottom: '12px',
                        paddingBottom: '12px',
                        borderBottom: '1px solid #f0f0f0'
                      }}>
                        <Typography.Text strong style={{ fontSize: '16px' }}>
                          Notifications
                        </Typography.Text>
                        <div style={{ display: 'flex', gap: '8px' }}>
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
                        <div style={{ textAlign: 'center', padding: '20px' }}>
                          <Typography.Text type="secondary">Loading notifications...</Typography.Text>
                        </div>
                      ) : notifications.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '20px' }}>
                          <Typography.Text type="secondary">No notifications</Typography.Text>
                        </div>
                      ) : (
                        <List
                          dataSource={notifications.slice(0, 10)}
                          renderItem={(notification: Notification) => (
                            <List.Item
                              style={{
                                cursor: 'pointer',
                                backgroundColor: notification.status === 'unread' ? '#f0f7ff' : 'transparent',
                                padding: '12px',
                                borderRadius: '8px',
                                marginBottom: '8px',
                                border: notification.status === 'unread' ? '1px solid #1890ff' : '1px solid transparent'
                              }}
                              onClick={() => handleNotificationClick(notification)}
                            >
                              <List.Item.Meta
                                title={
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <Typography.Text strong style={{ fontSize: '13px' }}>
                                      {notification.title}
                                    </Typography.Text>
                                    {notification.status === 'unread' && (
                                      <div style={{
                                        width: '8px',
                                        height: '8px',
                                        borderRadius: '50%',
                                        backgroundColor: '#1890ff',
                                        marginLeft: '8px'
                                      }} />
                                    )}
                                  </div>
                                }
                                description={
                                  <Typography.Text 
                                    type="secondary" 
                                    style={{ 
                                      fontSize: '12px',
                                      marginTop: '4px',
                                      display: 'block',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      whiteSpace: 'nowrap',
                                      maxWidth: '280px'
                                    }}
                                  >
                                    {notification.message}
                                  </Typography.Text>
                                }
                              />
                              <Typography.Text 
                                type="secondary" 
                                style={{ fontSize: '10px', marginTop: '4px', display: 'block' }}
                              >
                                {new Date(notification.createdAt).toLocaleDateString()}
                              </Typography.Text>
                            </List.Item>
                          )}
                        />
                      )}
                      {notifications.length > 10 && (
                        <div style={{ textAlign: 'center', padding: '12px', borderTop: '1px solid #f0f0f0', marginTop: '8px' }}>
                          <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                            Showing {notifications.length} notifications
                          </Typography.Text>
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
                    icon={<Bell size={18} strokeWidth={2.5} color="#dc2626" />} 
                    size="small"
                    style={{ 
                      borderRadius: '10px', 
                      width: '36px', 
                      height: '36px', 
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
                      e.currentTarget.style.background = 'rgba(102, 126, 234, 0.2)';
                      e.currentTarget.style.transform = 'translateY(-2px) scale(1.05) rotate(-10deg)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(102, 126, 234, 0.1)';
                      e.currentTarget.style.transform = 'translateY(0) scale(1) rotate(0deg)';
                    }}
                  />
                </Popover>
              </Badge>

              {/* User Avatar and Menu */}
              <Dropdown
                menu={{
                  items: [
                    {
                      key: 'profile',
                      icon: <UserOutlined />,
                      label: 'Profile'
                    },
                    {
                      key: 'settings',
                      icon: <SettingOutlined />,
                      label: 'Settings'
                    },
                    {
                      type: 'divider'
                    },
                    {
                      key: 'logout',
                      icon: <LogOut size={16} strokeWidth={2} />,
                      label: 'Logout',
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
                    <Typography.Text style={{ fontSize: '12px', color: '#1a237e', lineHeight: '1.2', fontWeight: '700' }}>
                      {getFirstName(user?.name || '')}
                    </Typography.Text>
                    <Typography.Text style={{ 
                      fontSize: '9px', 
                      color: '#dc2626',
                      fontWeight: 'bold',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      {formatUserRole(user?.role)}
                    </Typography.Text>
                  </div>
                </div>
              </Dropdown>
            </div>
            
            {selectedMenu === 'overview' && (
              <div style={{ paddingTop: isMobile ? '80px' : '20px' }}>
                {/* Date Display */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  gap: '12px',
                  marginBottom: '40px',
                  marginTop: '20px',
                  padding: '12px 16px',
                  background: '#f0f7ff',
                  borderRadius: '8px'
                }}>
                  <CalendarOutlined style={{ color: '#1890ff', fontSize: '16px' }} />
                  <Typography.Text style={{ color: '#1890ff', fontSize: '14px', fontWeight: '500' }}>
                    {new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </Typography.Text>
                </div>

                {/* Main Content Layout */}
                <Row gutter={[24, 24]}>
                  {/* Left Column - Main Content */}
                  <Col xs={24} lg={16}>
                    {/* Welcome Message */}
                    <div style={{ marginBottom: '32px' }}>
                      <Typography.Title level={2} style={{ margin: 0, marginBottom: '8px', fontSize: '28px', fontWeight: '600' }}>
                        Good Morning, <span style={{ color: '#1890ff' }}>{user?.name?.split(' ')[0] || 'User'}!</span>
                      </Typography.Title>
                      <Typography.Text type="secondary" style={{ fontSize: '14px' }}>
                        It's a great day to stay ahead of your property management goals.
                      </Typography.Text>
                    </div>

                    {/* Property Summary Section */}
                    {properties.length > 0 && (
                      <div style={{ marginBottom: '32px' }}>
                        <Typography.Title level={4} style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600', color: '#1a1a1a' }}>
                          Property Summary
                        </Typography.Title>
                        <Row gutter={[16, 16]}>
                          <Col xs={24} sm={8}>
                            <Card style={{ 
                              borderRadius: '12px', 
                              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                              height: '100%',
                              display: 'flex',
                              flexDirection: 'column'
                            }}>
                              <div style={{ 
                                display: 'flex', 
                                justifyContent: 'space-between', 
                                alignItems: 'flex-start', 
                                marginBottom: '12px',
                                flex: 1
                              }}>
                                <div style={{ flex: 1 }}>
                                  <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Total Properties</Typography.Text>
                                  <Typography.Title level={2} style={{ margin: '8px 0', fontSize: '32px', fontWeight: '700' }}>
                                    {properties.length}
                                  </Typography.Title>
                                </div>
                                <BarChart3 size={24} color="#1890ff" style={{ flexShrink: 0 }} />
                              </div>
                            </Card>
                          </Col>
                        </Row>
                      </div>
                    )}

                    {/* Your Apartment Section */}
                    {properties.length > 0 && properties[0] && (
                      <div style={{ marginBottom: '32px' }}>
                        <Typography.Title level={4} style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600', color: '#1a1a1a' }}>
                          Your Apartment
                        </Typography.Title>
                        <Card style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                          {properties[0].image && (
                            <div style={{ marginBottom: '20px' }}>
                              <img
                                src={properties[0].image}
                                alt={properties[0].name || 'Property'}
                                style={{
                                  width: '100%',
                                  height: '300px',
                                  objectFit: 'cover',
                                  borderRadius: '8px'
                                }}
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/800x300?text=Property+Image';
                                }}
                              />
                            </div>
                          )}
                          <Row gutter={[16, 16]}>
                            {properties[0].name && (
                              <Col xs={24} sm={12}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                  <Home size={20} color="#1890ff" />
                                  <div>
                                    <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block' }}>Property Name</Typography.Text>
                                    <Typography.Text strong style={{ fontSize: '14px' }}>{properties[0].name}</Typography.Text>
                                  </div>
                                </div>
                              </Col>
                            )}
                            {properties[0].nextPayment && (
                              <Col xs={24} sm={12}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                  <CalendarIcon size={20} color="#1890ff" />
                                  <div>
                                    <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block' }}>Next Payment</Typography.Text>
                                    <Typography.Text strong style={{ fontSize: '14px' }}>
                                      {new Date(properties[0].nextPayment).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                                    </Typography.Text>
                                  </div>
                                </div>
                              </Col>
                            )}
                            {properties[0].address && (
                              <Col xs={24} sm={12}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                  <MapPin size={20} color="#1890ff" />
                                  <div>
                                    <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block' }}>Address</Typography.Text>
                                    <Typography.Text strong style={{ fontSize: '14px' }}>
                                      {properties[0].address}
                                    </Typography.Text>
                                  </div>
                                </div>
                              </Col>
                            )}
                            {properties[0].monthlyPayment && (
                              <Col xs={24} sm={12}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                  <DollarSign size={20} color="#1890ff" />
                                  <div>
                                    <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block' }}>Monthly Payment</Typography.Text>
                                    <Typography.Text strong style={{ fontSize: '14px' }}>${properties[0].monthlyPayment.toLocaleString()}</Typography.Text>
                                  </div>
                                </div>
                              </Col>
                            )}
                          </Row>
                        </Card>
                      </div>
                    )}

                  </Col>

                  {/* Right Column - Sidebar */}
                  <Col xs={24} lg={8}>
                    {/* Property Details */}
                    {(payments.length > 0 || properties.length > 0) && (
                      <Card style={{
                        background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
                        borderRadius: '12px',
                        boxShadow: '0 4px 12px rgba(24, 144, 255, 0.3)',
                        marginBottom: '24px'
                      }}>
                        <Typography.Title level={4} style={{ color: '#fff', marginBottom: '24px', fontSize: '18px', fontWeight: '600' }}>
                          Property Details
                        </Typography.Title>
                        {payments.length > 0 && payments[0] && (
                          <>
                            {payments[0].amount && (
                              <div style={{ marginBottom: '20px' }}>
                                <Typography.Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '13px', display: 'block', marginBottom: '4px' }}>
                                  Monthly Rent
                                </Typography.Text>
                                <Typography.Text style={{ color: '#fff', fontSize: '28px', fontWeight: '700' }}>
                                  ${payments[0].amount.toLocaleString()}
                                </Typography.Text>
                              </div>
                            )}
                            {payments[0].dueDate && (
                              <div style={{ marginBottom: '20px' }}>
                                <Typography.Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '13px', display: 'block', marginBottom: '4px' }}>
                                  Next Payment Date
                                </Typography.Text>
                                <Typography.Text style={{ color: '#fff', fontSize: '20px', fontWeight: '600' }}>
                                  {new Date(payments[0].dueDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                </Typography.Text>
                              </div>
                            )}
                          </>
                        )}
                      </Card>
                    )}

                    {/* Recent Activities */}
                    {recentActivities.length > 0 && (
                      <div>
                        <Typography.Title level={4} style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600', color: '#1a1a1a' }}>
                          Recent Activities
                        </Typography.Title>
                        <List
                          dataSource={recentActivities.slice(0, 5)}
                          renderItem={(activity) => {
                            const timeAgo = (() => {
                              const now = new Date();
                              const timestamp = new Date(activity.timestamp);
                              const diffMs = now.getTime() - timestamp.getTime();
                              const diffMins = Math.floor(diffMs / 60000);
                              const diffHours = Math.floor(diffMs / 3600000);
                              const diffDays = Math.floor(diffMs / 86400000);
                              
                              if (diffMins < 60) return `${diffMins} minutes ago`;
                              if (diffHours < 24) return `${diffHours} hours ago`;
                              return `${diffDays} days ago`;
                            })();

                            return (
                              <List.Item style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                                <List.Item.Meta
                                  avatar={
                                    activity.icon ? (
                                      <div style={{
                                        width: '48px',
                                        height: '48px',
                                        borderRadius: '6px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        background: '#f0f7ff'
                                      }}>
                                        {activity.icon}
                                      </div>
                                    ) : (
                                      <div style={{
                                        width: '48px',
                                        height: '48px',
                                        borderRadius: '6px',
                                        background: '#f0f0f0',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                      }}>
                                        <Activity size={20} color="#1890ff" />
                                      </div>
                                    )
                                  }
                                  title={
                                    <Typography.Text strong style={{ fontSize: '13px', color: '#1a1a1a' }}>
                                      {activity.title}
                                    </Typography.Text>
                                  }
                                  description={
                                    <div>
                                      <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block' }}>
                                        {activity.description}
                                      </Typography.Text>
                                      <Typography.Text type="secondary" style={{ fontSize: '11px', color: '#999' }}>
                                        {timeAgo}
                                      </Typography.Text>
                                    </div>
                                  }
                                />
                              </List.Item>
                            );
                          }}
                        />
                      </div>
                    )}
                  </Col>
                </Row>
              </div>
            )}
            {selectedMenu === 'favourites' && (
              <div style={{ paddingTop: isMobile ? '80px' : '20px' }}>
                <Typography.Title level={2} style={{ marginBottom: '24px', fontSize: '24px', fontWeight: '600' }}>
                  My Favourite Properties
                </Typography.Title>
                
                {favourites.length === 0 ? (
                  <Card style={{ textAlign: 'center', padding: '60px 20px', borderRadius: '12px' }}>
                    <HeartOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                    <Typography.Title level={4} type="secondary" style={{ marginBottom: '8px' }}>
                      No Favourite Properties Yet
                    </Typography.Title>
                    <Typography.Text type="secondary" style={{ fontSize: '14px', marginBottom: '24px', display: 'block' }}>
                      Start exploring properties and add them to your favourites!
                    </Typography.Text>
                    <Button 
                      type="primary" 
                      onClick={() => navigate('/properties')}
                      style={{
                        background: '#1890ff',
                        border: 'none',
                        borderRadius: '8px',
                        height: '40px',
                        padding: '0 24px'
                      }}
                    >
                      Browse Properties
                    </Button>
                  </Card>
                ) : (
                  <Row gutter={[24, 24]}>
                    {favourites.map((favorite) => (
                      <Col xs={24} sm={12} lg={6} xl={6} key={favorite.id || favorite.propertyId}>
                        <Card
                          hoverable
                          style={{
                            borderRadius: '12px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            overflow: 'hidden'
                          }}
                          cover={
                            <img
                              alt={favorite.property?.title || 'Property'}
                              src={favorite.property?.image || '/apartment-buildings-1029150_1280.jpg'}
                              style={{
                                height: '200px',
                                objectFit: 'cover',
                                width: '100%'
                              }}
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x200?text=Property+Image';
                              }}
                            />
                          }
                          actions={[
                            <Button
                              type="link"
                              icon={<Heart size={18} color="#ff4d4f" fill="#ff4d4f" />}
                              onClick={() => {
                                try {
                                  const success = favoritesService.removeFromFavorites(favorite.propertyId);
                                  if (success) {
                                    loadFavorites();
                                    message.success('Removed from favourites');
                                  } else {
                                    message.error('Failed to remove from favourites');
                                  }
                                } catch (error) {
                                  message.error('Failed to remove from favourites');
                                }
                              }}
                              style={{ color: '#ff4d4f' }}
                            >
                              Remove
                            </Button>,
                            <Button
                              type="link"
                              icon={<EyeOutlined />}
                              onClick={() => {
                                if (favorite.propertyId) {
                                  navigate(`/property/${favorite.propertyId}`);
                                }
                              }}
                            >
                              View
                            </Button>
                          ]}
                        >
                          <Card.Meta
                            title={
                              <Typography.Text strong style={{ fontSize: '16px' }}>
                                {favorite.property?.title || 'Property'}
                              </Typography.Text>
                            }
                            description={
                              <div>
                                {(favorite.property?.location || favorite.property?.city) && (
                                  <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <MapPin size={14} color="#666" />
                                    <Typography.Text type="secondary" style={{ fontSize: '13px' }}>
                                      {favorite.property.location || favorite.property.city}
                                    </Typography.Text>
                                  </div>
                                )}
                                {favorite.property?.price && (
                                  <div style={{ marginTop: '8px' }}>
                                    <Typography.Text strong style={{ fontSize: '18px', color: '#1890ff' }}>
                                      {favorite.property.currency || '$'}{favorite.property.price.toLocaleString()}
                                    </Typography.Text>
                                  </div>
                                )}
                                {favorite.property?.bedrooms && (
                                  <div style={{ marginTop: '8px', display: 'flex', gap: '16px' }}>
                                    <Typography.Text type="secondary" style={{ fontSize: '13px' }}>
                                      <Home size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                                      {favorite.property.bedrooms} Beds
                                    </Typography.Text>
                                    {favorite.property.size && (
                                      <Typography.Text type="secondary" style={{ fontSize: '13px' }}>
                                        <Building2 size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                                        {favorite.property.size} {favorite.property.sizeUnit || 'sqft'}
                                      </Typography.Text>
                                    )}
                                  </div>
                                )}
                              </div>
                            }
                          />
                        </Card>
                      </Col>
                    ))}
                  </Row>
                )}
              </div>
            )}
            {selectedMenu === 'seamail' && (
              <div style={{ paddingTop: isMobile ? '80px' : '20px' }}>
                {/* Seamail Header */}
                <div style={{ marginBottom: '24px' }}>
                  <Typography.Title level={2} style={{ margin: 0, marginBottom: '24px', fontSize: '24px', fontWeight: '600' }}>
                    Seamail
                  </Typography.Title>
                  
                  {!seamailAddress ? (
                    <Card style={{ borderRadius: '12px', textAlign: 'center', padding: '40px 20px' }}>
                      <MailOutlined style={{ fontSize: '48px', color: '#1890ff', marginBottom: '16px' }} />
                      <Typography.Title level={4} style={{ marginBottom: '8px' }}>
                        Create Your Seamail Address
                      </Typography.Title>
                      <Typography.Text type="secondary" style={{ marginBottom: '24px', display: 'block' }}>
                        Get your own @seamail.com email address to send and receive emails
                      </Typography.Text>
                      <Button
                        type="primary"
                        size="large"
                        onClick={() => setCreateSeamailModalVisible(true)}
                      >
                        Create Seamail Address
                      </Button>
                    </Card>
                  ) : (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                      <div>
                        <Typography.Text type="secondary" style={{ fontSize: '14px', display: 'block', marginBottom: '4px' }}>
                          Your Seamail Address
                        </Typography.Text>
                        <Typography.Text strong style={{ color: '#1890ff', fontSize: '18px' }}>
                          {seamailAddress}
                        </Typography.Text>
                      </div>
                      <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={() => {
                          setCurrentEmailFolder('compose');
                        }}
                      >
                        Compose
                      </Button>
                    </div>
                  )}
                </div>

                {seamailAddress && (
                  <Row gutter={[24, 24]}>
                    {/* Left Sidebar - Folders */}
                    <Col xs={24} sm={6}>
                      <Card style={{ borderRadius: '12px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <Button
                            type={currentEmailFolder === 'compose' ? 'primary' : 'text'}
                            icon={<PlusOutlined />}
                            onClick={() => {
                              setCurrentEmailFolder('compose');
                            }}
                            style={{ textAlign: 'left', justifyContent: 'flex-start' }}
                            block
                          >
                            Compose
                          </Button>
                          <Button
                            type={currentEmailFolder === 'inbox' ? 'primary' : 'text'}
                            icon={<MailOutlined />}
                            onClick={() => setCurrentEmailFolder('inbox')}
                            style={{ textAlign: 'left', justifyContent: 'flex-start' }}
                            block
                          >
                            Inbox ({seamailEmails.filter(e => e.folder === 'inbox').length})
                          </Button>
                          <Button
                            type={currentEmailFolder === 'starred' ? 'primary' : 'text'}
                            icon={<StarOutlined />}
                            onClick={() => setCurrentEmailFolder('starred')}
                            style={{ textAlign: 'left', justifyContent: 'flex-start' }}
                            block
                          >
                            Starred ({seamailEmails.filter(e => e.isStarred).length})
                          </Button>
                          <Button
                            type={currentEmailFolder === 'snoozed' ? 'primary' : 'text'}
                            icon={<ClockCircleOutlined />}
                            onClick={() => setCurrentEmailFolder('snoozed')}
                            style={{ textAlign: 'left', justifyContent: 'flex-start' }}
                            block
                          >
                            Snoozed ({seamailEmails.filter(e => e.isSnoozed).length})
                          </Button>
                          <Button
                            type={currentEmailFolder === 'sent' ? 'primary' : 'text'}
                            icon={<SendOutlined />}
                            onClick={() => setCurrentEmailFolder('sent')}
                            style={{ textAlign: 'left', justifyContent: 'flex-start' }}
                            block
                          >
                            Sent ({seamailEmails.filter(e => e.folder === 'sent').length})
                          </Button>
                          <Button
                            type={currentEmailFolder === 'drafts' ? 'primary' : 'text'}
                            icon={<FileTextOutlined />}
                            onClick={() => setCurrentEmailFolder('drafts')}
                            style={{ textAlign: 'left', justifyContent: 'flex-start' }}
                            block
                          >
                            Drafts ({seamailEmails.filter(e => e.folder === 'drafts').length})
                          </Button>
                          <Button
                            type={currentEmailFolder === 'all' ? 'primary' : 'text'}
                            icon={<MailOutlined />}
                            onClick={() => setCurrentEmailFolder('all')}
                            style={{ textAlign: 'left', justifyContent: 'flex-start' }}
                            block
                          >
                            All Mail ({seamailEmails.length})
                          </Button>
                          <Button
                            type={currentEmailFolder === 'spam' ? 'primary' : 'text'}
                            icon={<WarningOutlined />}
                            onClick={() => setCurrentEmailFolder('spam')}
                            style={{ textAlign: 'left', justifyContent: 'flex-start' }}
                            block
                          >
                            Spam ({seamailEmails.filter(e => e.folder === 'spam').length})
                          </Button>
                          <Button
                            type={currentEmailFolder === 'trash' ? 'primary' : 'text'}
                            icon={<DeleteOutlined />}
                            onClick={() => setCurrentEmailFolder('trash')}
                            style={{ textAlign: 'left', justifyContent: 'flex-start' }}
                            block
                          >
                            Trash ({seamailEmails.filter(e => e.folder === 'trash').length})
                          </Button>
                        </div>
                      </Card>

                      {/* Company Support Emails */}
                      <Card 
                        title="Support Emails" 
                        style={{ marginTop: '16px', borderRadius: '12px' }}
                        size="small"
                      >
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {companyEmails.map((email, index) => (
                            <Button
                              key={index}
                              type="link"
                              size="small"
                              onClick={() => {
                                composeForm.setFieldsValue({ to: email });
                                setCurrentEmailFolder('compose');
                              }}
                              style={{ padding: 0, textAlign: 'left', height: 'auto' }}
                            >
                              {email}
                            </Button>
                          ))}
                        </div>
                      </Card>
                    </Col>

                    {/* Right Content - Email List */}
                    <Col xs={24} sm={18}>
                      {currentEmailFolder === 'compose' ? (
                        <Card style={{ borderRadius: '12px' }}>
                          <Typography.Title level={4}>Compose Email</Typography.Title>
                          <Form
                            form={composeForm}
                            onFinish={sendEmail}
                            layout="vertical"
                          >
                            <Form.Item
                              name="to"
                              label="To"
                              rules={[{ required: true, message: 'Please enter recipient email' }]}
                            >
                              <Input placeholder="recipient@seamail.com or recipient@example.com" />
                            </Form.Item>
                            <Form.Item
                              name="subject"
                              label="Subject"
                              rules={[{ required: true, message: 'Please enter subject' }]}
                            >
                              <Input placeholder="Email subject" />
                            </Form.Item>
                            <Form.Item
                              name="body"
                              label="Message"
                              rules={[{ required: true, message: 'Please enter message' }]}
                            >
                              <Input.TextArea rows={10} placeholder="Type your message here..." />
                            </Form.Item>
                            <Form.Item>
                              <Space>
                                <Button type="primary" htmlType="submit">
                                  Send
                                </Button>
                                <Button onClick={() => {
                                  composeForm.resetFields();
                                  setCurrentEmailFolder('inbox');
                                }}>
                                  Cancel
                                </Button>
                              </Space>
                            </Form.Item>
                          </Form>
                        </Card>
                      ) : (
                        <Card style={{ borderRadius: '12px' }}>
                          <List
                            dataSource={getFilteredEmails()}
                            locale={{ emptyText: 'No emails in this folder' }}
                            renderItem={(email) => (
                              <List.Item
                                style={{
                                  cursor: 'pointer',
                                  backgroundColor: email.isRead ? '#fff' : '#f0f7ff',
                                  padding: '16px',
                                  borderBottom: '1px solid #f0f0f0'
                                }}
                                onClick={() => {
                                  setSelectedEmail(email);
                                  // Mark as read
                                  const updated = seamailEmails.map(e =>
                                    e.id === email.id ? { ...e, isRead: true } : e
                                  );
                                  saveSeamailEmails(updated);
                                }}
                              >
                                <List.Item.Meta
                                  avatar={
                                    <Avatar style={{ backgroundColor: '#1890ff' }}>
                                      {email.from.charAt(0).toUpperCase()}
                                    </Avatar>
                                  }
                                  title={
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                      <Typography.Text strong={!email.isRead} style={{ fontSize: '14px' }}>
                                        {email.from}
                                      </Typography.Text>
                                      <Space>
                                        {email.isStarred && <StarOutlined style={{ color: '#faad14' }} />}
                                        <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                                          {email.timestamp.toLocaleDateString()}
                                        </Typography.Text>
                                      </Space>
                                    </div>
                                  }
                                  description={
                                    <div>
                                      <Typography.Text strong={!email.isRead} style={{ fontSize: '13px', display: 'block', marginBottom: '4px' }}>
                                        {email.subject}
                                      </Typography.Text>
                                      <Typography.Text type="secondary" style={{ fontSize: '12px' }} ellipsis>
                                        {email.body.substring(0, 100)}...
                                      </Typography.Text>
                                    </div>
                                  }
                                />
                              </List.Item>
                            )}
                          />
                        </Card>
                      )}
                    </Col>
                  </Row>
                )}

                {/* Create Seamail Modal */}
                <Modal
                  title="Create Your Seamail Address"
                  open={createSeamailModalVisible}
                  onCancel={() => {
                    setCreateSeamailModalVisible(false);
                    createSeamailForm.resetFields();
                  }}
                  footer={null}
                >
                  <Form
                    form={createSeamailForm}
                    onFinish={(values) => {
                      createSeamailAddress(values.username);
                      setCreateSeamailModalVisible(false);
                      createSeamailForm.resetFields();
                    }}
                    layout="vertical"
                  >
                    <Form.Item
                      name="username"
                      label="Choose a username"
                      rules={[{ required: true, message: 'Please enter a username' }]}
                    >
                      <Input placeholder="username" addonAfter="@seamail.com" />
                    </Form.Item>
                    <Form.Item>
                      <Button type="primary" htmlType="submit" block>
                        Create Seamail Address
                      </Button>
                    </Form.Item>
                  </Form>
                </Modal>

              </div>
            )}
            {selectedMenu === 'property-request' && (
              <div style={{ paddingTop: isMobile ? '80px' : '20px' }}>
                <Typography.Title level={2} style={{ marginBottom: '24px', fontSize: '24px', fontWeight: '600' }}>
                  My Property Requests
                </Typography.Title>
                
                {propertyRequests.length === 0 ? (
                  <Card style={{ textAlign: 'center', padding: '60px 20px', borderRadius: '12px' }}>
                    <FileTextOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                    <Typography.Title level={4} type="secondary" style={{ marginBottom: '8px' }}>
                      No Property Requests Yet
                    </Typography.Title>
                    <Typography.Text type="secondary" style={{ fontSize: '14px', marginBottom: '24px', display: 'block' }}>
                      Submit a property request from the home page to see it here.
                    </Typography.Text>
                    <Button 
                      type="primary" 
                      onClick={() => navigate('/')}
                      style={{
                        background: '#1890ff',
                        border: 'none',
                        borderRadius: '8px',
                        height: '40px',
                        padding: '0 24px'
                      }}
                    >
                      Go to Home Page
                    </Button>
                  </Card>
                ) : (
                  <Row gutter={[24, 24]}>
                    {propertyRequests.map((request: any) => (
                      <Col xs={24} sm={12} lg={8} key={request._id || request.id}>
                        <Card
                          style={{
                            borderRadius: '12px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            height: '100%'
                          }}
                        >
                          {request.status && (
                            <div style={{ marginBottom: '16px' }}>
                              <Tag color={
                                request.status === 'completed' ? 'green' :
                                request.status === 'in_progress' ? 'blue' :
                                request.status === 'assigned' ? 'cyan' :
                                request.status === 'cancelled' ? 'red' : 'orange'
                              }>
                                {request.status.charAt(0).toUpperCase() + request.status.slice(1).replace('_', ' ')}
                              </Tag>
                            </div>
                          )}

                          <div style={{ marginBottom: '16px' }}>
                            <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                              Request Date
                            </Typography.Text>
                            <Typography.Text strong style={{ fontSize: '14px' }}>
                              {request.requestDate ? new Date(request.requestDate).toLocaleDateString() : request.createdAt ? new Date(request.createdAt).toLocaleDateString() : 'N/A'}
                            </Typography.Text>
                          </div>
                          
                          {request.customerName && (
                            <div style={{ marginBottom: '16px' }}>
                              <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                                Customer Name
                              </Typography.Text>
                              <Typography.Text style={{ fontSize: '14px' }}>
                                {request.customerName}
                              </Typography.Text>
                            </div>
                          )}

                          {request.city && (
                            <div style={{ marginBottom: '16px' }}>
                              <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                                City
                              </Typography.Text>
                              <Typography.Text style={{ fontSize: '14px' }}>
                                {request.city}
                              </Typography.Text>
                            </div>
                          )}
                          
                          {request.stationName && (
                            <div style={{ marginBottom: '16px' }}>
                              <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                                Station
                              </Typography.Text>
                              <Typography.Text style={{ fontSize: '14px' }}>
                                {request.stationName}
                              </Typography.Text>
                            </div>
                          )}
                          
                          {request.rentBudget && (
                            <div style={{ marginBottom: '16px' }}>
                              <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                                Rent Budget
                              </Typography.Text>
                              <Typography.Text strong style={{ fontSize: '16px', color: '#1890ff' }}>
                                ¥{typeof request.rentBudget === 'number' ? request.rentBudget.toLocaleString() : request.rentBudget}
                              </Typography.Text>
                            </div>
                          )}

                          {request.initialCost && (
                            <div style={{ marginBottom: '16px' }}>
                              <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                                Initial Cost
                              </Typography.Text>
                              <Typography.Text strong style={{ fontSize: '16px', color: '#1890ff' }}>
                                ¥{typeof request.initialCost === 'number' ? request.initialCost.toLocaleString() : request.initialCost}
                              </Typography.Text>
                            </div>
                          )}

                          {request.layout && (
                            <div style={{ marginBottom: '16px' }}>
                              <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                                Layout
                              </Typography.Text>
                              <Typography.Text style={{ fontSize: '14px' }}>
                                {request.layout}
                              </Typography.Text>
                            </div>
                          )}

                          {request.numberOfPersons && (
                            <div style={{ marginBottom: '16px' }}>
                              <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                                Number of Persons
                              </Typography.Text>
                              <Typography.Text style={{ fontSize: '14px' }}>
                                {request.numberOfPersons}
                              </Typography.Text>
                            </div>
                          )}

                          {request.residents && (
                            <div style={{ marginBottom: '16px' }}>
                              <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                                Residents
                              </Typography.Text>
                              <Typography.Text style={{ fontSize: '14px' }}>
                                {request.residents}
                              </Typography.Text>
                            </div>
                          )}
                          
                          {request.moveInDate && (
                            <div style={{ marginBottom: '16px' }}>
                              <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                                Move-in Date
                              </Typography.Text>
                              <Typography.Text style={{ fontSize: '14px' }}>
                                {new Date(request.moveInDate).toLocaleDateString()}
                              </Typography.Text>
                            </div>
                          )}

                          {request.visaType && (
                            <div style={{ marginBottom: '16px' }}>
                              <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                                Visa Type
                              </Typography.Text>
                              <Typography.Text style={{ fontSize: '14px' }}>
                                {request.visaType}
                              </Typography.Text>
                            </div>
                          )}

                          {request.japaneseLevel && (
                            <div style={{ marginBottom: '16px' }}>
                              <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                                Japanese Level
                              </Typography.Text>
                              <Typography.Text style={{ fontSize: '14px' }}>
                                {request.japaneseLevel}
                              </Typography.Text>
                            </div>
                          )}

                          {request.hasChildrenUnder10 && (
                            <div style={{ marginBottom: '16px' }}>
                              <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                                Children Under 10
                              </Typography.Text>
                              <Typography.Text style={{ fontSize: '14px' }}>
                                {request.hasChildrenUnder10 === 'yes' || request.hasChildrenUnder10 === true ? 'Yes' : 'No'}
                              </Typography.Text>
                            </div>
                          )}

                          {request.phoneNumber && (
                            <div style={{ marginBottom: '16px' }}>
                              <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                                Phone Number
                              </Typography.Text>
                              <Typography.Text style={{ fontSize: '14px' }}>
                                {request.countryCode ? `+${request.countryCode} ` : ''}{request.phoneNumber}
                              </Typography.Text>
                            </div>
                          )}
                          
                          {request.additionalNotes && (
                            <div style={{ marginBottom: '16px' }}>
                              <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                                Additional Notes
                              </Typography.Text>
                              <Typography.Text style={{ fontSize: '13px' }}>
                                {request.additionalNotes}
                              </Typography.Text>
                            </div>
                          )}

                          {request.notes && (
                            <div style={{ marginBottom: '16px' }}>
                              <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                                Notes
                              </Typography.Text>
                              <Typography.Text style={{ fontSize: '13px' }}>
                                {request.notes}
                              </Typography.Text>
                            </div>
                          )}
                        </Card>
                      </Col>
                    ))}
                  </Row>
                )}
              </div>
            )}

            {selectedMenu === 'booking' && (
              <div style={{ paddingTop: isMobile ? '80px' : '20px' }}>
                <Typography.Title level={2} style={{ marginBottom: '24px', fontSize: '24px', fontWeight: '600' }}>
                  My Bookings
                </Typography.Title>
                
                {loadingAppointments ? (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <Typography.Text type="secondary">Loading bookings...</Typography.Text>
                  </div>
                ) : appointments.length === 0 ? (
                  <Card style={{ textAlign: 'center', padding: '60px 20px', borderRadius: '12px' }}>
                    <CalendarOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                    <Typography.Title level={4} type="secondary" style={{ marginBottom: '8px' }}>
                      No Bookings Yet
                    </Typography.Title>
                    <Typography.Text type="secondary" style={{ fontSize: '14px', marginBottom: '24px', display: 'block' }}>
                      You haven't made any visit requests or apartment applications yet.
                    </Typography.Text>
                    <Button 
                      type="primary" 
                      onClick={() => navigate('/properties')}
                      style={{
                        background: '#1890ff',
                        border: 'none',
                        borderRadius: '8px',
                        height: '40px',
                        padding: '0 24px'
                      }}
                    >
                      Browse Properties
                    </Button>
                  </Card>
                ) : (
                  <Row gutter={[24, 24]}>
                    {appointments.map((booking: VisitRequest) => (
                      <Col xs={24} sm={12} lg={8} key={booking._id}>
                        <Card
                          style={{
                            borderRadius: '12px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            height: '100%'
                          }}
                        >
                          <div style={{ marginBottom: '16px' }}>
                            <Typography.Text strong style={{ fontSize: '16px', color: '#1890ff' }}>
                              {booking.apartmentTitle || 'Property Visit Request'}
                            </Typography.Text>
                          </div>
                          
                          {booking.apartmentLocation && (
                            <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <MapPin size={16} color="#666" />
                              <Typography.Text type="secondary" style={{ fontSize: '13px' }}>
                                {booking.apartmentLocation}
                              </Typography.Text>
                            </div>
                          )}
                          
                          {booking.preferredDate && (
                            <div style={{ marginBottom: '16px' }}>
                              <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                                Preferred Date
                              </Typography.Text>
                              <Typography.Text style={{ fontSize: '14px' }}>
                                {new Date(booking.preferredDate).toLocaleDateString()}
                              </Typography.Text>
                            </div>
                          )}
                          
                          {booking.preferredTime && (
                            <div style={{ marginBottom: '16px' }}>
                              <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                                Preferred Time
                              </Typography.Text>
                              <Typography.Text style={{ fontSize: '14px' }}>
                                {booking.preferredTime}
                              </Typography.Text>
                            </div>
                          )}
                          
                          {booking.status && (
                            <div style={{ marginBottom: '16px' }}>
                              <Tag color={
                                booking.status === 'confirmed' ? 'green' :
                                booking.status === 'completed' ? 'blue' :
                                booking.status === 'pending' ? 'orange' :
                                booking.status === 'cancelled' ? 'red' : 'default'
                              }>
                                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                              </Tag>
                            </div>
                          )}
                          
                          {booking.additionalNotes && (
                            <div>
                              <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                                Notes
                              </Typography.Text>
                              <Typography.Text style={{ fontSize: '13px' }}>
                                {booking.additionalNotes}
                              </Typography.Text>
                            </div>
                          )}
                          
                          {booking.createdAt && (
                            <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #f0f0f0' }}>
                              <Typography.Text type="secondary" style={{ fontSize: '11px' }}>
                                Requested: {new Date(booking.createdAt).toLocaleDateString()}
                              </Typography.Text>
                            </div>
                          )}
                        </Card>
                      </Col>
                    ))}
                  </Row>
                )}
              </div>
            )}

            {selectedMenu === 'my-properties' && (
              <div style={{ paddingTop: isMobile ? '80px' : '20px' }}>
                <Typography.Title level={2} style={{ marginBottom: '24px', fontSize: '24px', fontWeight: '600' }}>
                  My Properties
                </Typography.Title>
                
                {properties.length === 0 ? (
                  <Card style={{ textAlign: 'center', padding: '60px 20px', borderRadius: '12px' }}>
                    <HomeOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                    <Typography.Title level={4} type="secondary" style={{ marginBottom: '8px' }}>
                      No Properties Yet
                    </Typography.Title>
                    <Typography.Text type="secondary" style={{ fontSize: '14px', marginBottom: '24px', display: 'block' }}>
                      You don't have any properties assigned to you yet.
                    </Typography.Text>
                  </Card>
                ) : (
                  <Row gutter={[24, 24]}>
                    {properties.map((property: any) => (
                      <Col xs={24} sm={12} lg={8} key={property._id || property.id}>
                        <Card
                          hoverable
                          style={{
                            borderRadius: '12px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            height: '100%'
                          }}
                          cover={
                            property.image ? (
                              <img
                                alt={property.title || property.name}
                                src={property.image}
                                style={{
                                  height: '200px',
                                  objectFit: 'cover',
                                  width: '100%'
                                }}
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x200?text=Property+Image';
                                }}
                              />
                            ) : null
                          }
                        >
                          <Card.Meta
                            title={
                              <Typography.Text strong style={{ fontSize: '16px' }}>
                                {property.title || property.name || 'Property'}
                              </Typography.Text>
                            }
                            description={
                              <div>
                                {property.location && (
                                  <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <MapPin size={14} color="#666" />
                                    <Typography.Text type="secondary" style={{ fontSize: '13px' }}>
                                      {property.location}
                                    </Typography.Text>
                                  </div>
                                )}
                                {property.price && (
                                  <div style={{ marginTop: '8px' }}>
                                    <Typography.Text strong style={{ fontSize: '18px', color: '#1890ff' }}>
                                      ${property.price.toLocaleString()}
                                    </Typography.Text>
                                  </div>
                                )}
                              </div>
                            }
                          />
                        </Card>
                      </Col>
                    ))}
                  </Row>
                )}
              </div>
            )}

            {selectedMenu === 'documents' && (
              <div style={{ paddingTop: isMobile ? '80px' : '20px' }}>
                <Typography.Title level={2} style={{ marginBottom: '24px', fontSize: '24px', fontWeight: '600' }}>
                  Documents
                </Typography.Title>
                
                {documents.length === 0 ? (
                  <Card style={{ textAlign: 'center', padding: '60px 20px', borderRadius: '12px' }}>
                    <FileTextOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                    <Typography.Title level={4} type="secondary" style={{ marginBottom: '8px' }}>
                      No Documents Yet
                    </Typography.Title>
                    <Typography.Text type="secondary" style={{ fontSize: '14px', marginBottom: '24px', display: 'block' }}>
                      You don't have any documents uploaded yet.
                    </Typography.Text>
                  </Card>
                ) : (
                  <Row gutter={[24, 24]}>
                    {documents.map((doc: any) => (
                      <Col xs={24} sm={12} lg={8} key={doc._id || doc.id}>
                        <Card
                          style={{
                            borderRadius: '12px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            height: '100%'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                            <FileTextOutlined style={{ fontSize: '32px', color: '#1890ff' }} />
                            <div style={{ flex: 1 }}>
                              <Typography.Text strong style={{ fontSize: '16px', display: 'block' }}>
                                {doc.name || doc.title || 'Document'}
                              </Typography.Text>
                              {doc.type && (
                                <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                                  {doc.type}
                                </Typography.Text>
                              )}
                            </div>
                          </div>
                          {doc.uploadDate && (
                            <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                              Uploaded: {new Date(doc.uploadDate).toLocaleDateString()}
                            </Typography.Text>
                          )}
                        </Card>
                      </Col>
                    ))}
                  </Row>
                )}
              </div>
            )}

            {selectedMenu === 'payments' && (
              <div style={{ paddingTop: isMobile ? '80px' : '20px' }}>
                <Typography.Title level={2} style={{ marginBottom: '24px', fontSize: '24px', fontWeight: '600' }}>
                  Payments
                </Typography.Title>
                
                {payments.length === 0 ? (
                  <Card style={{ textAlign: 'center', padding: '60px 20px', borderRadius: '12px' }}>
                    <CreditCardOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                    <Typography.Title level={4} type="secondary" style={{ marginBottom: '8px' }}>
                      No Payments Yet
                    </Typography.Title>
                    <Typography.Text type="secondary" style={{ fontSize: '14px', marginBottom: '24px', display: 'block' }}>
                      You don't have any payment records yet.
                    </Typography.Text>
                  </Card>
                ) : (
                  <Row gutter={[24, 24]}>
                    {payments.map((payment: any) => (
                      <Col xs={24} sm={12} lg={8} key={payment._id || payment.id}>
                        <Card
                          style={{
                            borderRadius: '12px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            height: '100%'
                          }}
                        >
                          <div style={{ marginBottom: '16px' }}>
                            <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                              Property
                            </Typography.Text>
                            <Typography.Text strong style={{ fontSize: '16px' }}>
                              {payment.propertyName || 'N/A'}
                            </Typography.Text>
                          </div>
                          
                          <div style={{ marginBottom: '16px' }}>
                            <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                              Amount
                            </Typography.Text>
                            <Typography.Text strong style={{ fontSize: '20px', color: '#1890ff' }}>
                              ${payment.amount?.toLocaleString() || '0'}
                            </Typography.Text>
                          </div>
                          
                          {payment.type && (
                            <div style={{ marginBottom: '16px' }}>
                              <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                                Type
                              </Typography.Text>
                              <Typography.Text style={{ fontSize: '14px' }}>
                                {payment.type}
                              </Typography.Text>
                            </div>
                          )}
                          
                          {payment.status && (
                            <div style={{ marginBottom: '16px' }}>
                              <Tag color={
                                payment.status === 'paid' ? 'green' :
                                payment.status === 'pending' ? 'orange' :
                                payment.status === 'overdue' ? 'red' : 'default'
                              }>
                                {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                              </Tag>
                            </div>
                          )}
                          
                          {payment.dueDate && (
                            <div>
                              <Typography.Text type="secondary" style={{ fontSize: '11px' }}>
                                Due: {new Date(payment.dueDate).toLocaleDateString()}
                              </Typography.Text>
                            </div>
                          )}
                        </Card>
                      </Col>
                    ))}
                  </Row>
                )}
              </div>
            )}

            {selectedMenu === 'earnings' && (
              <div style={{ paddingTop: isMobile ? '80px' : '20px' }}>
                <Typography.Title level={2} style={{ marginBottom: '24px', fontSize: '24px', fontWeight: '600' }}>
                  Earnings
                </Typography.Title>
                
                {earnings.length === 0 ? (
                  <Card style={{ textAlign: 'center', padding: '60px 20px', borderRadius: '12px' }}>
                    <DollarOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                    <Typography.Title level={4} type="secondary" style={{ marginBottom: '8px' }}>
                      No Earnings Yet
                    </Typography.Title>
                    <Typography.Text type="secondary" style={{ fontSize: '14px', marginBottom: '24px', display: 'block' }}>
                      You don't have any earnings records yet.
                    </Typography.Text>
                  </Card>
                ) : (
                  <Row gutter={[24, 24]}>
                    {earnings.map((earning: any) => (
                      <Col xs={24} sm={12} lg={8} key={earning._id || earning.id}>
                        <Card
                          style={{
                            borderRadius: '12px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            height: '100%'
                          }}
                        >
                          <div style={{ marginBottom: '16px' }}>
                            <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                              Source
                            </Typography.Text>
                            <Typography.Text strong style={{ fontSize: '16px' }}>
                              {earning.source || earning.propertyName || 'N/A'}
                            </Typography.Text>
                          </div>
                          
                          <div style={{ marginBottom: '16px' }}>
                            <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                              Amount
                            </Typography.Text>
                            <Typography.Text strong style={{ fontSize: '20px', color: '#52c41a' }}>
                              ${earning.amount?.toLocaleString() || '0'}
                            </Typography.Text>
                          </div>
                          
                          {earning.date && (
                            <div style={{ marginBottom: '16px' }}>
                              <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                                Date
                              </Typography.Text>
                              <Typography.Text style={{ fontSize: '14px' }}>
                                {new Date(earning.date).toLocaleDateString()}
                              </Typography.Text>
                            </div>
                          )}
                          
                          {earning.status && (
                            <div>
                              <Tag color={
                                earning.status === 'paid' ? 'green' :
                                earning.status === 'pending' ? 'orange' : 'default'
                              }>
                                {earning.status.charAt(0).toUpperCase() + earning.status.slice(1)}
                              </Tag>
                            </div>
                          )}
                        </Card>
                      </Col>
                    ))}
                  </Row>
                )}
              </div>
            )}

            {selectedMenu !== 'overview' && selectedMenu !== 'favourites' && selectedMenu !== 'seamail' && selectedMenu !== 'property-request' && selectedMenu !== 'booking' && selectedMenu !== 'my-properties' && selectedMenu !== 'documents' && selectedMenu !== 'payments' && selectedMenu !== 'earnings' && (
              <div></div>
            )}
          </Content>
        </Layout>
      </Layout>
    </div>
  );
};

export default UserDashboard;