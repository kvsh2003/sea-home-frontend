import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { io, Socket } from 'socket.io-client';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import CommunicationDashboard from '../components/CommunicationDashboard';
import { getUserId, isUserAuthenticated } from '../utils/userUtils';
import favoritesService, { FavoriteProperty, MinimalProperty } from '../services/favoritesService';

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
import dayjs from 'dayjs';
import apartmentService from '../services/apartmentService';

import { API_BASE_URL } from '../config/api';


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
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  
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
  
  // Function to generate recent activities from all data sources
  const generateRecentActivities = () => {
    const activities: Activity[] = [];
    
    // Add booking activities
    bookings.forEach(booking => {
      activities.push({
        id: `booking-${booking.id}`,
        type: 'booking',
        title: `Booking ${booking.status === 'upcoming' ? 'Scheduled' : booking.status === 'completed' ? 'Completed' : 'Updated'}`,
        description: `${booking.propertyName} - Check-in: ${booking.checkIn}`,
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
        title: `Payment ${payment.status === 'paid' ? 'Completed' : payment.status === 'pending' ? 'Pending' : 'Overdue'}`,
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
        title: 'New Message',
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
        title: `Maintenance Request ${request.status === 'completed' ? 'Completed' : request.status === 'in_progress' ? 'In Progress' : 'Submitted'}`,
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
        title: `Property Request ${request.status === 'completed' ? 'Completed' : request.status === 'in_progress' ? 'In Progress' : 'Submitted'}`,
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
        title: `Appointment ${appointment.status === 'completed' ? 'Completed' : appointment.status === 'cancelled' ? 'Cancelled' : 'Scheduled'}`,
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
        title: `Earning ${earning.status === 'paid' ? 'Paid' : earning.status === 'pending' ? 'Pending' : 'Approved'}`,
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
        title: `Withdrawal ${withdrawal.status === 'completed' ? 'Completed' : withdrawal.status === 'pending' ? 'Pending' : 'Failed'}`,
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
      const testResponse = await fetch(`${API_BASE_URL}/api/health`);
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
      
      setPropertyRequests(allPropertyRequests);
      
      setLastUpdateTime(new Date());
      
      if (allPropertyRequests.length === 0) {
        console.log('ℹ️ No property requests found for user');
        // Add some temporary mock data for testing
        const mockData: PropertyRequest[] = [
          {
            _id: 'temp-1',
            customerId: getUserId(user) || undefined,
            customerName: user?.name || 'Test User',
            customerEmail: user?.email || 'test@example.com',
            requestDate: new Date().toISOString(),
            status: 'pending' as const,
            rentBudget: '100000',
            initialCost: '200000',
            residents: '2',
            moveInDate: '2024-02-01',
            layout: '2LDK',
            japaneseLevel: 'Beginner',
            visaType: 'Student',
            city: 'Tokyo',
            stationName: 'Shibuya',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        ];
        console.log('🧪 Adding temporary mock data for testing');
        setPropertyRequests(mockData);
        message.info('No real property requests found. Showing test data. Submit a new request to get started!');
      } else {
        console.log(`✅ Loaded ${allPropertyRequests.length} property requests`);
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

      const response = await fetch(`${API_BASE_URL}/api/users/${getUserId(user)}/generate-seahome-credentials`, {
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

      const response = await fetch(`${API_BASE_URL}/api/users/${getUserId(user)}/change-seahome-email`, {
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
      label: 'Overview'
    },
    {
      key: 'recent-activity',
      icon: <BellOutlined />,
      label: 'Recent Activity'
    },
    {
      key: 'properties',
      icon: <HomeOutlined />,
      label: 'My Properties'
    },
    {
      key: 'favourites',
      icon: <HeartOutlined />,
      label: 'Favourites'
    },
    {
      key: 'bookings',
      icon: <CalendarOutlined />,
      label: 'Bookings'
    },
    {
      key: 'chatspot',
      icon: <MessageOutlined />,
      label: 'ChatSpot'
    },
    {
      key: 'communications',
      icon: <MessageOutlined />,
      label: 'Communications'
    },
    {
      key: 'payments',
      icon: <DollarOutlined />,
      label: 'Payments'
    },
    {
      key: 'earnings',
      icon: <GiftOutlined />,
      label: 'Earnings'
    },
    {
      key: 'property-requests',
      icon: <FileTextOutlined />,
      label: 'Property Requests'
    },
    {
      key: 'maintenance',
      icon: <ToolOutlined />,
      label: 'Maintenance'
    },
    {
      key: 'documents',
      icon: <FileTextOutlined />,
      label: 'Documents'
    },
    {
      key: 'community',
      icon: <TeamOutlined />,
      label: 'Community'
    },
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Profile'
    }
  ];

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }} className="user-dashboard">
      <Sider
        width={isMobile ? 80 : 220}
        style={{
          background: '#fff',
          boxShadow: '2px 0 8px rgba(0,0,0,0.1)',
          position: 'fixed',
          height: `calc(100vh - ${isMobile ? '66px' : '76px'})`,
          left: 0,
          top: isMobile ? '66px' : '76px',
          zIndex: 998,
          overflowY: 'auto',
          borderTop: 'none'
        }}
        collapsed={isMobile}
        collapsedWidth={isMobile ? 80 : 220}
      >
        <div style={{ 
          padding: isMobile ? '12px 8px' : '16px 20px', 
          borderBottom: '1px solid #f0f0f0',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          textAlign: isMobile ? 'center' : 'left'
        }}>
          <Title level={4} style={{ 
            margin: 0, 
            color: 'white', 
            fontSize: isMobile ? '14px' : '16px',
            fontWeight: 'bold'
          }}>
            <UserOutlined style={{ marginRight: isMobile ? 4 : 8, fontSize: isMobile ? '14px' : '16px' }} />
            {isMobile ? 'Dashboard' : 'User Dashboard'}
          </Title>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[selectedMenu]}
          items={menuItems}
          onClick={({ key }) => setSelectedMenu(key)}
          style={{ 
            borderRight: 0, 
            padding: isMobile ? '4px 0' : '8px 0',
            background: '#fff',
            fontSize: isMobile ? '12px' : '14px'
          }}
          theme="light"
        />
      </Sider>

      <Layout style={{ 
        marginLeft: isMobile ? 80 : 220, 
        padding: 0, 
        minHeight: `calc(100vh - ${isMobile ? '66px' : '76px'})`
      }}>
        <Header
          style={{
            background: '#fff',
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            height: isMobile ? '80px' : '88px',
            position: 'sticky',
            top: 0,
            zIndex: 999
          }}
        >
          {/* Logo and Text with Link to Home */}
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: isMobile ? '10px' : '14px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img 
                  src="/logo-image.png" 
                  alt="SeaHome Net Logo" 
                  style={{ 
                    height: isMobile ? '28px' : '34px'
                  }}
                />
                <span 
                  style={{ 
                    fontSize: isMobile ? '1.2rem' : '1.4rem', 
                    fontWeight: '700',
                    letterSpacing: isMobile ? '0.3px' : '0.5px',
                    color: '#667eea',
                    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
                    lineHeight: 1.2,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text'
                  }}
                >
                  SeaHome Net
                </span>
              </div>
              <div 
                style={{
                  fontSize: isMobile ? '10px' : '11px',
                  color: '#8c8c8c',
                  fontWeight: '500',
                  letterSpacing: '0.2px',
                  marginLeft: isMobile ? '40px' : '46px'
                }}
              >
                Your Home in Japan
              </div>
            </div>
          </Link>

          {/* User Info and Avatar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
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
            <Avatar
              size="large"
              src={user?.avatar}
              style={{ backgroundColor: '#1890ff' }}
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
          {/* User ID Display */}
          <Card 
            style={{ 
              marginBottom: '16px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none',
              borderRadius: '12px',
              boxShadow: '0 4px 12px rgba(102, 126, 234, 0.15)'
            }}
            styles={{ body: { padding: '16px 20px' } }}
          >
            <Row align="middle" justify="space-between">
              <Col>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '18px'
                  }}>
                    <IdcardOutlined style={{ color: 'white' }} />
                  </div>
                  <div>
                    <Text style={{ 
                      color: 'white', 
                      fontSize: '14px', 
                      fontWeight: '500',
                      display: 'block',
                      marginBottom: '4px'
                    }}>
                      Your User ID
                    </Text>
                    <Text style={{ 
                      color: 'white', 
                      fontSize: '16px', 
                      fontWeight: 'bold',
                      fontFamily: 'monospace',
                      letterSpacing: '0.5px'
                    }}>
                      {getUserId(user) || 'Not Available'}
                    </Text>
                  </div>
                </div>
              </Col>
              <Col>
                <Tag 
                  color="rgba(255, 255, 255, 0.2)" 
                  style={{ 
                    color: 'white', 
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    borderRadius: '20px',
                    padding: '4px 12px',
                    fontSize: '12px',
                    fontWeight: '500'
                  }}
                >
                  <KeyOutlined style={{ marginRight: '4px' }} />
                  Unique Identifier
                </Tag>
              </Col>
            </Row>
          </Card>
          {selectedMenu === 'overview' && (
            <div>
              {/* Welcome Section */}
              <div style={{ 
                marginBottom: isMobile ? 16 : 24,
                padding: isMobile ? '16px' : '24px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: 12,
                color: 'white',
                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
              }}>
                <Title level={3} style={{ color: 'white', margin: '0 0 8px 0' }}>
                  Welcome back, {user?.name || 'User'}! 👋
                </Title>
                <Paragraph style={{ color: 'rgba(255,255,255,0.9)', margin: 0, fontSize: '16px' }}>
                  Here's what's happening with your properties and requests today.
                </Paragraph>
              </div>

              {/* Overview Statistics */}
              <Row gutter={isMobile ? [12, 12] : [16, 16]} style={{ marginBottom: isMobile ? 16 : 24 }}>
                <Col xs={24} sm={12} md={6}>
                  <Card 
                    style={{ 
                      borderRadius: 12, 
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                      border: 'none',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white'
                    }}
                  >
                    <Statistic
                      title={<span style={{ color: 'white', fontSize: '14px' }}>My Properties</span>}
                      value={properties.length}
                      valueStyle={{ color: 'white', fontSize: '28px' }}
                      prefix={<HomeOutlined style={{ color: 'white' }} />}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card 
                    style={{ 
                      borderRadius: 12, 
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                      border: 'none',
                      background: 'linear-gradient(135deg, #52c41a 0%, #73d13d 100%)',
                      color: 'white'
                    }}
                  >
                    <Statistic
                      title={<span style={{ color: 'white', fontSize: '14px' }}>Active Bookings</span>}
                      value={bookings.filter(b => b.status === 'upcoming' || b.status === 'active').length}
                      valueStyle={{ color: 'white', fontSize: '28px' }}
                      prefix={<CalendarOutlined style={{ color: 'white' }} />}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card 
                    style={{ 
                      borderRadius: 12, 
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                      border: 'none',
                      background: 'linear-gradient(135deg, #faad14 0%, #ffc53d 100%)',
                      color: 'white'
                    }}
                  >
                    <Statistic
                      title={<span style={{ color: 'white', fontSize: '14px' }}>Pending Payments</span>}
                      value={payments.filter(p => p.status === 'pending').length}
                      valueStyle={{ color: 'white', fontSize: '28px' }}
                      prefix={<DollarOutlined style={{ color: 'white' }} />}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card 
                    style={{ 
                      borderRadius: 12, 
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                      border: 'none',
                      background: 'linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%)',
                      color: 'white'
                    }}
                  >
                    <Statistic
                      title={<span style={{ color: 'white', fontSize: '14px' }}>Open Requests</span>}
                      value={maintenanceRequests.filter(r => r.status === 'open' || r.status === 'in_progress').length}
                      valueStyle={{ color: 'white', fontSize: '28px' }}
                      prefix={<ToolOutlined style={{ color: 'white' }} />}
                    />
                  </Card>
                </Col>
              </Row>

              {/* Property Requests Card */}
              <Row gutter={isMobile ? [12, 12] : [16, 16]} style={{ marginBottom: isMobile ? 16 : 24 }}>
                <Col xs={24} sm={12} md={6}>
                  <Card 
                    style={{ 
                      borderRadius: 12, 
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                      border: 'none',
                      background: 'linear-gradient(135deg, #722ed1 0%, #9254de 100%)',
                      color: 'white'
                    }}
                  >
                    <Statistic
                      title={<span style={{ color: 'white', fontSize: '14px' }}>Property Requests</span>}
                      value={propertyRequests.filter(r => r.status === 'pending' || r.status === 'in_progress').length}
                      valueStyle={{ color: 'white', fontSize: '28px' }}
                      prefix={<FileTextOutlined style={{ color: 'white' }} />}
                    />
                  </Card>
                </Col>
              </Row>

              {/* Quick Actions */}
              <Row gutter={isMobile ? [12, 12] : [16, 16]} style={{ marginBottom: isMobile ? 16 : 24 }}>
                <Col xs={24} lg={16}>
                  <Card
                    title={
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <BellOutlined style={{ color: '#1890ff' }} />
                        <span style={{ fontSize: '16px', fontWeight: 'bold' }}>Recent Activity</span>
                        {recentActivities.length > 0 && (
                          <Badge count={recentActivities.length} style={{ backgroundColor: '#1890ff' }} />
                        )}
                      </div>
                    }
                    style={{ 
                      borderRadius: 12, 
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                      border: 'none'
                    }}
                    extra={
                      <Space>
                        <Button 
                          type="link" 
                          icon={<ReloadOutlined />}
                          style={{ color: '#1890ff' }}
                          onClick={() => {
                            console.log('🔄 Manual refresh triggered');
                            const activities = generateRecentActivities();
                            console.log('📊 Generated activities:', activities.length);
                            setRecentActivities(activities);
                          }}
                        >
                          Refresh
                        </Button>
                      </Space>
                    }
                  >
                    {recentActivities.length > 0 ? (
                      <Timeline
                        items={recentActivities.map((activity, index) => ({
                          key: activity.id,
                          dot: (
                            <div style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              background: activity.color,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'white',
                              fontSize: '14px',
                              fontWeight: 'bold'
                            }}>
                              {activity.icon}
                            </div>
                          ),
                          children: (
                            <div style={{ marginLeft: '8px' }}>
                              <div style={{ 
                                display: 'flex', 
                                justifyContent: 'space-between', 
                                alignItems: 'flex-start',
                                marginBottom: '4px'
                              }}>
                                <div style={{ fontWeight: 'bold', color: '#333', fontSize: '14px' }}>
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
                                fontSize: '13px',
                                marginBottom: '4px'
                              }}>
                                {activity.description}
                              </div>
                              {activity.status && (
                                <Tag 
                                  color={
                                    activity.status === 'completed' ? 'green' :
                                    activity.status === 'pending' ? 'orange' :
                                    activity.status === 'cancelled' || activity.status === 'failed' ? 'red' :
                                    'blue'
                                  }
                                  style={{ fontSize: '11px' }}
                                >
                                  {activity.status.charAt(0).toUpperCase() + activity.status.slice(1)}
                                </Tag>
                              )}
                            </div>
                          )
                        }))}
                      />
                    ) : (
                      <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                        <BellOutlined style={{ fontSize: 24, marginBottom: 8 }} />
                        <div>No recent activity</div>
                      </div>
                    )}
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
                          icon={<PlusOutlined />}
                          type="primary"
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          New Booking
                        </Button>
                        <Button
                          icon={<ToolOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Request Maintenance
                        </Button>
                        <Button
                          icon={<DollarOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Make Payment
                        </Button>
                        <Button
                          icon={<MessageOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Contact Support
                        </Button>
                        <Button
                          icon={<GiftOutlined />}
                          type="primary"
                          ghost
                          onClick={handleIntroduceClick}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500', borderColor: '#d4af37', color: '#d4af37' }}
                        >
                          Introduce & Earn
                        </Button>
                        <Button
                          icon={<TeamOutlined />}
                          type="primary"
                          ghost
                          onClick={handleWorkWithUsClick}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500', borderColor: '#722ed1', color: '#722ed1' }}
                        >
                          Work with Us as Company
                        </Button>
                        <Button
                          icon={<FileTextOutlined />}
                          type="primary"
                          ghost
                          onClick={() => window.location.href = '/'}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500', borderColor: '#1890ff', color: '#1890ff' }}
                        >
                          Submit Property Request
                        </Button>
                      </Space>
                    </Card>

                    <Card
                      title="Upcoming Payments"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <List
                        size="small"
                        dataSource={payments.filter(p => p.status === 'pending').slice(0, 3)}
                        renderItem={(payment) => (
                          <List.Item>
                            <List.Item.Meta
                              title={<Text strong style={{ fontSize: 12 }}>{payment.propertyName}</Text>}
                              description={
                                <div>
                                  <Text type="secondary" style={{ fontSize: 11 }}>
                                    ${payment.amount} - Due {dayjs(payment.dueDate).format('MMM DD')}
                                  </Text>
                                </div>
                              }
                            />
                            <Button size="small" type="primary" style={{ borderRadius: 6 }}>
                              Pay
                            </Button>
                          </List.Item>
                        )}
                      />
                    </Card>
                  </Space>
                </Col>
              </Row>

              {/* Property Overview */}
              <Row gutter={[24, 24]}>
                <Col xs={24}>
                  <Card
                    title="My Properties Overview"
                    style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    extra={
                      <Button type="link" icon={<EyeOutlined />}>
                        View All
                      </Button>
                    }
                  >
                    <Row gutter={[16, 16]}>
                      {properties.map((property) => (
                        <Col xs={24} sm={12} md={8} key={property.id}>
                          <Card
                            hoverable
                            style={{ borderRadius: 8 }}
                            cover={
                              <div style={{ position: 'relative' }}>
                                <img
                                  alt={property.name}
                                  src={property.image}
                                  style={{ height: 200, width: '100%', objectFit: 'cover' }}
                                />
                                <Tag
                                  color={property.status === 'owned' ? 'green' : 'blue'}
                                  style={{
                                    position: 'absolute',
                                    top: 8,
                                    right: 8,
                                    borderRadius: 4
                                  }}
                                >
                                  {property.status?.charAt(0).toUpperCase() + property.status?.slice(1) || 'Pending'}
                                </Tag>
                              </div>
                            }
                          >
                            <Card.Meta
                              title={property.name}
                              description={
                                <div>
                                  <Text type="secondary">{property.address}</Text>
                                  <br />
                                  <Space size="small">
                                    <Text type="secondary">{property.bedrooms} beds</Text>
                                    <Text type="secondary">•</Text>
                                    <Text type="secondary">{property.bathrooms} baths</Text>
                                    <Text type="secondary">•</Text>
                                    <Text type="secondary">{property.area} sq m</Text>
                                  </Space>
                                  <br />
                                  <Text strong>${property.monthlyPayment}/month</Text>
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
            </div>
          )}

          {selectedMenu === 'recent-activity' && (
            <div>
              {/* Recent Activity Header */}
              <div style={{ 
                marginBottom: isMobile ? 16 : 24,
                padding: isMobile ? '16px' : '24px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: 12,
                color: 'white',
                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
              }}>
                <Title level={3} style={{ color: 'white', margin: '0 0 8px 0' }}>
                  Recent Activity 📊
                </Title>
                <Paragraph style={{ color: 'rgba(255,255,255,0.9)', margin: 0, fontSize: '16px' }}>
                  Track all your recent activities and stay updated with your account.
                </Paragraph>
              </div>

              {/* Activity Filters */}
              <Card style={{ marginBottom: 16, borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                <Row gutter={[16, 16]} align="middle">
                  <Col xs={24} sm={12} md={8}>
                    <Select
                      placeholder="Filter by type"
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
                      placeholder="Filter by status"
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
                                  if (menu) {
                                    setSelectedMenu(menu);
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
                    placeholder="Filter by type"
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="all">All Types</Option>
                    <Option value="apartment">Apartment</Option>
                    <Option value="house">House</Option>
                    <Option value="condo">Condo</Option>
                    <Option value="villa">Villa</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder="Filter by status"
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="all">All Status</Option>
                    <Option value="owned">Owned</Option>
                    <Option value="rented">Rented</Option>
                    <Option value="booked">Booked</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Space size="middle">
                    <Button
                      icon={<PlusOutlined />}
                      type="primary"
                      style={{ borderRadius: 6, fontWeight: '500' }}
                    >
                      Add Property
                    </Button>
                    <Button
                      icon={<ExportOutlined />}
                      style={{ borderRadius: 6, fontWeight: '500' }}
                    >
                      Export
                    </Button>
                  </Space>
                </Col>
              </Row>

              {/* Properties Table */}
              <Card
                title="My Properties"
                style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                extra={
                  <Space>
                    <Text type="secondary">Total: {properties.length} properties</Text>
                    <Text type="secondary">Value: ${properties.reduce((sum, p) => sum + p.monthlyPayment, 0).toLocaleString()}</Text>
                  </Space>
                }
              >
                <Table
                  columns={[
                    {
                      title: 'Property',
                      dataIndex: 'name',
                      key: 'name',
                      render: (text: string, record: Property) => (
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <img
                            src={record.image}
                            alt={text}
                            style={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 4, marginRight: 12 }}
                          />
                          <div>
                            <Text strong>{text}</Text>
                            <br />
                            <Text type="secondary" style={{ fontSize: 12 }}>{record.address}</Text>
                          </div>
                        </div>
                      )
                    },
                    {
                      title: 'Type',
                      dataIndex: 'type',
                      key: 'type',
                      render: (type: string) => (
                        <Tag color="blue" style={{ borderRadius: 4 }}>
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
                          color={status === 'owned' ? 'green' : status === 'rented' ? 'blue' : 'orange'}
                          style={{ borderRadius: 4 }}
                        >
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </Tag>
                      )
                    },
                    {
                      title: 'Monthly Payment',
                      dataIndex: 'monthlyPayment',
                      key: 'monthlyPayment',
                      render: (amount: number) => (
                        <Text strong>${amount.toLocaleString()}</Text>
                      )
                    },
                    {
                      title: 'Performance',
                      key: 'performance',
                      render: (_, record: Property) => (
                        <div>
                          <div style={{ marginBottom: 4 }}>
                            <Text type="secondary" style={{ fontSize: 12 }}>Views: {record.views}</Text>
                          </div>
                          <div style={{ marginBottom: 4 }}>
                            <Text type="secondary" style={{ fontSize: 12 }}>Inquiries: {record.inquiries}</Text>
                          </div>
                          <div>
                            <Text type="secondary" style={{ fontSize: 12 }}>Rating: {record.rating}/5</Text>
                          </div>
                        </div>
                      )
                    },
                    {
                      title: 'Actions',
                      key: 'actions',
                      render: (_, record: Property) => (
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
                            icon={<EditOutlined />}
                            style={{ borderRadius: 4 }}
                          >
                            Edit
                          </Button>
                          <Dropdown
                            menu={{
                              items: [
                                { key: 'analytics', label: 'View Analytics', icon: <BarChartOutlined /> },
                                { key: 'maintenance', label: 'Request Maintenance', icon: <ToolOutlined /> },
                                { key: 'documents', label: 'View Documents', icon: <FileTextOutlined /> },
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
                  dataSource={properties}
                  rowKey="id"
                  pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} properties`,
                  }}
                />
              </Card>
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
                    placeholder="Filter by type"
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="all">All Types</Option>
                    <Option value="apartment">Apartment</Option>
                    <Option value="house">House</Option>
                    <Option value="condo">Condo</Option>
                    <Option value="villa">Villa</Option>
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
                            src={favourite.property?.image || 'https://via.placeholder.com/300x200?text=No+Image'}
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
                    placeholder="Filter by status"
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
                                style={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 4, marginRight: 12 }}
                              />
                              <div>
                                <Text strong>{text}</Text>
                                <br />
                                <Text type="secondary" style={{ fontSize: 12 }}>Code: {record.bookingCode}</Text>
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
                              columns={[
                                {
                                  title: 'Apartment',
                                  key: 'apartment',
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
                                  render: (date: string) => new Date(date).toLocaleDateString()
                                },
                                {
                                  title: 'Actions',
                                  key: 'actions',
                                  render: (_, record: VisitRequest) => (
                                    <Space>
                                      <Button type="link" icon={<EyeOutlined />}>
                                        View
                                      </Button>
                                      {record.status === 'pending' && (
                                        <Button
                                          size="small"
                                          icon={<EditOutlined />}
                                          style={{ borderRadius: 4 }}
                                        >
                                          Modify
                                        </Button>
                                      )}
                                      <Dropdown
                                        menu={{
                                          items: [
                                            { key: 'details', label: 'View Details', icon: <EyeOutlined /> },
                                            { key: 'cancel', label: 'Cancel Request', icon: <CloseOutlined />, danger: true },
                                            { key: 'review', label: 'Write Review', icon: <StarOutlined /> }
                                          ]
                                        }}
                                      >
                                        <Button size="small" icon={<MoreOutlined />} style={{ borderRadius: 4 }} />
                                      </Dropdown>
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
                      />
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
                    placeholder="Filter by type"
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
                    placeholder="Filter by status"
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
              {/* ChatSpot Header */}
              <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24} sm={12} md={8}>
                  <Search
                    placeholder="Search ChatSpot conversations..."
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
                    placeholder="Filter by status"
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
                      Open ChatSpot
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

              {/* ChatSpot Content */}
              <Row gutter={[16, 16]}>
                <Col xs={24} lg={16}>
                  <Card
                    title="ChatSpot Conversations"
                    style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    extra={
                      <Space>
                        <Text type="secondary">Real-time messaging with SeaHome team</Text>
                        <Badge count={3} style={{ backgroundColor: '#52c41a' }} />
                      </Space>
                    }
                  >
                    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                      <MessageOutlined style={{ fontSize: '64px', color: '#d9d9d9', marginBottom: '16px' }} />
                      <Title level={3} style={{ color: '#666', marginBottom: '8px' }}>
                        Welcome to ChatSpot
                      </Title>
                      <Text type="secondary" style={{ fontSize: '16px', marginBottom: '24px', display: 'block' }}>
                        Connect with SeaHome admins, companies, and other users in real-time
                      </Text>
                      <Space size="middle">
                        <Button
                          type="primary"
                          size="large"
                          icon={<MessageOutlined />}
                          onClick={() => window.location.href = '/ChatSpot'}
                          style={{ borderRadius: 6, height: '48px', padding: '0 24px' }}
                        >
                          Launch ChatSpot
                        </Button>
                        <Button
                          size="large"
                          icon={<UserOutlined />}
                          onClick={() => window.location.href = '/ChatSpot'}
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
                      title="ChatSpot Features"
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
                          ChatSpot Settings
                        </Button>
                      </Space>
                    </Card>

                    <Card
                      title="Recent Activity"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <List
                        size="small"
                        dataSource={[
                          { name: 'SeaHome Admin', role: 'admin', status: 'online', time: '2 min ago' },
                          { name: 'Property Company', role: 'company', status: 'away', time: '15 min ago' },
                          { name: 'Support Agent', role: 'user', status: 'offline', time: '1 hour ago' }
                        ]}
                        renderItem={(contact) => (
                          <List.Item>
                            <List.Item.Meta
                              avatar={
                                <Badge
                                  dot={contact.status === 'online'}
                                  color={contact.status === 'online' ? '#52c41a' : contact.status === 'away' ? '#faad14' : '#d9d9d9'}
                                >
                                  <Avatar size="small" />
                                </Badge>
                              }
                              title={
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <Text strong style={{ fontSize: 12 }}>{contact.name}</Text>
                                  <Tag color={contact.role === 'admin' ? '#ff4d4f' : contact.role === 'company' ? '#1890ff' : '#52c41a'}>
                                    {contact.role?.toUpperCase() || 'USER'}
                                  </Tag>
                                </div>
                              }
                              description={
                                <Text type="secondary" style={{ fontSize: 11 }}>
                                  {contact.status} • {contact.time}
                                </Text>
                              }
                            />
                            <Button size="small" style={{ borderRadius: 4 }}>
                              Chat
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

          {selectedMenu === 'communications' && (
            <div>
              {/* SeaHome Email Creation Section */}
              <Card 
                title="SeaHome Email Address" 
                style={{ marginBottom: 16, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                extra={
                  <Space>
                    <MailOutlined style={{ color: '#1890ff' }} />
                    <Text strong>Your Unique SeaHome Email</Text>
                  </Space>
                }
              >
                <Row gutter={[16, 16]} align="middle">
                  <Col xs={24} md={12}>
                    <div>
                      <Text strong>Current SeaHome Email:</Text>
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
                                ID: {user.seahomeId}
                              </Text>
                            </div>
                            <div style={{ marginTop: 8 }}>
                              <Tag color="green" icon={<CheckCircleOutlined />} style={{ fontSize: '12px' }}>
                                Saved & Persistent
                              </Tag>
                            </div>
                          </div>
                        ) : (
                          <Alert
                            message="No SeaHome Email Assigned"
                            description="You don't have a SeaHome email address yet. Create one to communicate with companies, admins, and agents."
                            type="warning"
                            showIcon
                            style={{ marginTop: 8 }}
                          />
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
                          Create SeaHome Email
                        </Button>
                      ) : (
                        <Space>
                          <Button 
                            type="primary"
                            icon={<MailOutlined />}
                            onClick={handleCopySeaHomeEmail}
                          >
                            Copy Email
                          </Button>
                          <Button 
                            icon={<EditOutlined />}
                            onClick={handleChangeSeaHomeEmail}
                          >
                            Change Email
                          </Button>
                        </Space>
                      )}
                    </div>
                  </Col>
                </Row>
                
                {user?.seahomeEmail && (
                  <>
                    <Divider />
                    <div>
                      <Text strong>How to use your SeaHome email:</Text>
                      <List
                        size="small"
                        style={{ marginTop: 8 }}
                        dataSource={[
                          'Communicate with property management companies',
                          'Send inquiries to SeaHome Net admins',
                          'Contact agents and support teams',
                          'Receive notifications and updates',
                          'Access exclusive SeaHome Net features'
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

              {/* Communication Dashboard */}
              <CommunicationDashboard />

              {/* Change SeaHome Email Modal */}
              <Modal
                title="Change SeaHome Email"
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
                    message="Email Name Guidelines"
                    description="Choose a unique name for your SeaHome email. Only letters, numbers, and dots are allowed. The name will be followed by @seahomenet.com"
                    type="info"
                    showIcon
                    style={{ marginBottom: 16 }}
                  />
                  
                  <Form.Item
                    label="New Email Name"
                    name="emailName"
                    rules={[
                      { required: true, message: 'Please enter the email name' },
                      { 
                        pattern: /^[a-zA-Z0-9.]+$/, 
                        message: 'Only letters, numbers, and dots are allowed' 
                      },
                      { 
                        min: 3, 
                        message: 'Email name must be at least 3 characters' 
                      },
                      { 
                        max: 20, 
                        message: 'Email name must be less than 20 characters' 
                      }
                    ]}
                    extra="This will create: yourname@seahomenet.com"
                  >
                    <Input 
                      placeholder="Enter email name (e.g., john.doe)" 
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
                        Change Email
                      </Button>
                      <Button onClick={() => setChangeEmailModalVisible(false)}>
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
              <Row style={{ marginBottom: 16 }}>
                <Col span={24}>
                  <Alert
                    message={
                      <Space>
                        <Tag color={socketConnected ? 'green' : 'red'}>
                          {socketConnected ? '🟢 Real-time Connected' : '🔴 Real-time Disconnected'}
                        </Tag>
                        <span>Property requests are updating in real-time</span>
                        {autoRefresh && (
                          <Tag color="blue">Auto-refresh: {refreshInterval / 1000}s</Tag>
                        )}
                      </Space>
                    }
                    type={socketConnected ? 'success' : 'warning'}
                    showIcon
                    closable={false}
                    style={{ borderRadius: 6 }}
                  />
                </Col>
              </Row>

              {/* Debug Information */}
              <Row style={{ marginBottom: 16 }}>
                <Col span={24}>
                  <Collapse size="small" style={{ borderRadius: 6 }}>
                    <Collapse.Panel header="🔧 Debug Information" key="debug">
                      <Row gutter={[16, 8]}>
                        <Col span={12}>
                          <Text strong>User Email:</Text> {user?.email || 'Not available'}
                        </Col>
                        <Col span={12}>
                          <Text strong>User ID:</Text> {getUserId(user) || 'Not available'}
                        </Col>
                        <Col span={12}>
                          <Text strong>Token Status:</Text> 
                          <Tag color={localStorage.getItem('seahome_token') ? 'green' : 'red'}>
                            {localStorage.getItem('seahome_token') ? 'Present' : 'Missing'}
                          </Tag>
                        </Col>
                        <Col span={12}>
                          <Text strong>Data Count:</Text> {propertyRequests.length} requests
                        </Col>
                        <Col span={12}>
                          <Text strong>Last Update:</Text> {lastUpdateTime.toLocaleString()}
                        </Col>
                        <Col span={12}>
                          <Text strong>Auto-refresh:</Text> 
                          <Tag color={autoRefresh ? 'green' : 'red'}>
                            {autoRefresh ? 'Enabled' : 'Disabled'}
                          </Tag>
                        </Col>
                      </Row>
                    </Collapse.Panel>
                  </Collapse>
                </Col>
              </Row>
              
              {/* Property Requests Header */}
              <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24} sm={12} md={8}>
                  <Search
                    placeholder="Search property requests..."
                    style={{ borderRadius: 6 }}
                  />
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder="Filter by status"
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="all">All Status</Option>
                    <Option value="pending">Pending</Option>
                    <Option value="in_progress">In Progress</Option>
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
                    <Option value="status">Status</Option>
                    <Option value="city">City</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Space size="middle">
                    <Button
                      icon={<PlusOutlined />}
                      type="primary"
                      style={{ borderRadius: 6, fontWeight: '500' }}
                      onClick={() => window.location.href = '/'}
                    >
                      New Request
                    </Button>
                    <Button
                      icon={<ReloadOutlined />}
                      style={{ borderRadius: 6, fontWeight: '500' }}
                      onClick={handleRefreshPropertyRequests}
                    >
                      Refresh
                    </Button>
                    <Tooltip title="Toggle auto-refresh">
                      <Button
                        icon={autoRefresh ? <CheckOutlined /> : <CloseOutlined />}
                        type={autoRefresh ? 'primary' : 'default'}
                        style={{ borderRadius: 6, fontWeight: '500' }}
                        onClick={() => setAutoRefresh(!autoRefresh)}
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
                        >
                          Clear All
                        </Button>
                      </Tooltip>
                    )}
                    <Tooltip title="Force reload from server">
                      <Button
                        icon={<ReloadOutlined />}
                        type="dashed"
                        style={{ borderRadius: 6, fontWeight: '500' }}
                        onClick={handleForceReload}
                      >
                        Force Reload
                      </Button>
                    </Tooltip>
                  </Space>
                </Col>
              </Row>

              {/* Property Requests Statistics */}
              <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24} sm={12} md={6}>
                  <Card style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                    <Statistic
                      title="Total Requests"
                      value={propertyRequests.length}
                      valueStyle={{ color: '#1890ff' }}
                      prefix={<FileTextOutlined />}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                    <Statistic
                      title="Pending Requests"
                      value={propertyRequests.filter(r => r.status === 'pending').length}
                      valueStyle={{ color: '#faad14' }}
                      prefix={<ClockCircleOutlined />}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                    <Statistic
                      title="In Progress"
                      value={propertyRequests.filter(r => r.status === 'in_progress').length}
                      valueStyle={{ color: '#1890ff' }}
                      prefix={<ToolOutlined />}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                    <Statistic
                      title="Completed"
                      value={propertyRequests.filter(r => r.status === 'completed').length}
                      valueStyle={{ color: '#52c41a' }}
                      prefix={<CheckCircleOutlined />}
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
                      <Space>
                        <Button 
                          type="primary" 
                          size="small"
                          icon={<ReloadOutlined />}
                          onClick={loadPropertyRequests}
                          loading={loading}
                        >
                          Refresh
                        </Button>
                        <Text type="secondary">Total: {propertyRequests.length} requests</Text>
                        <Text type="secondary">Active: {propertyRequests.filter(r => r.status === 'pending' || r.status === 'in_progress').length}</Text>
                        {socketConnected && (
                          <Tag color="blue" style={{ fontSize: '10px' }}>
                            Last updated: {lastUpdateTime.toLocaleTimeString()}
                          </Tag>
                        )}
                        <Tag color={propertyRequests.length > 0 ? 'green' : 'orange'} style={{ fontSize: '10px' }}>
                          {propertyRequests.length > 0 ? 'Real Data' : 'No Data'}
                        </Tag>
                      </Space>
                    }
                  >
                    {propertyRequests.length === 0 ? (
                      <div style={{ 
                        textAlign: 'center', 
                        padding: '40px 20px',
                        background: '#fafafa',
                        borderRadius: '8px',
                        border: '2px dashed #d9d9d9'
                      }}>
                        <FileTextOutlined style={{ 
                          fontSize: '48px', 
                          color: '#d9d9d9', 
                          marginBottom: '16px' 
                        }} />
                        <div style={{ 
                          fontSize: '18px', 
                          fontWeight: 'bold', 
                          color: '#666',
                          marginBottom: '8px'
                        }}>
                          No Property Requests Found
                        </div>
                        <div style={{ 
                          fontSize: '14px', 
                          color: '#999',
                          marginBottom: '20px'
                        }}>
                          {!isUserAuthenticated(user) ? 
                            'Please log in to view your property requests, or submit a new request from the homepage.' :
                            'You haven\'t submitted any property requests yet. Submit your first request from the homepage!'
                          }
                        </div>
                        <Space>
                          <Button 
                            type="primary" 
                            icon={<PlusOutlined />}
                            onClick={() => window.location.href = '/'}
                          >
                            Submit New Request
                          </Button>
                          {!isUserAuthenticated(user) && (
                            <Button 
                              icon={<UserOutlined />}
                              onClick={() => window.location.href = '/login'}
                            >
                              Log In
                            </Button>
                          )}
                        </Space>
                      </div>
                    ) : (
                    <Table
                      columns={[
                        {
                          title: 'Request Details',
                          key: 'details',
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
                          render: (_, record: PropertyRequest) => (
                            <Space size="small">
                              <Button
                                size="small"
                                icon={<EyeOutlined />}
                                style={{ borderRadius: 4 }}
                              >
                                View
                              </Button>
                              {record.status === 'pending' && (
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
                                <Button size="small" icon={<MoreOutlined />} style={{ borderRadius: 4 }} />
                              </Dropdown>
                            </Space>
                          )
                        }
                      ]}
                      dataSource={propertyRequests}
                      rowKey="_id"
                      pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showQuickJumper: true,
                        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} requests`,
                      }}
                    />
                    )}
                  </Card>
                </Col>
              </Row>

              {/* Empty State */}
              {propertyRequests.length === 0 && (
                <Card style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', textAlign: 'center', padding: 48 }}>
                  <FileTextOutlined style={{ fontSize: 64, color: '#d9d9d9', marginBottom: 16 }} />
                  <Title level={4} style={{ color: '#8c8c8c', marginBottom: 8 }}>
                    No Property Requests Yet
                  </Title>
                  <Text type="secondary" style={{ marginBottom: 24 }}>
                    Start your property search by submitting a request from the homepage.
                  </Text>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    size="large"
                    style={{ borderRadius: 6, fontWeight: '500' }}
                    onClick={() => window.location.href = '/'}
                  >
                    Submit New Request
                  </Button>
                </Card>
              )}
            </div>
          )}

          {selectedMenu === 'earnings' && (
            <div>
              {/* Earnings Header */}
              <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24} sm={12} md={8}>
                  <Search
                    placeholder="Search earnings..."
                    style={{ borderRadius: 6 }}
                  />
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder="Filter by type"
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
                    placeholder="Filter by status"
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
                      icon={<GiftOutlined />}
                      type="primary"
                      onClick={() => setWithdrawalModalVisible(true)}
                      disabled={availableBalance <= 0}
                      style={{ borderRadius: 6, fontWeight: '500', backgroundColor: '#d4af37', borderColor: '#d4af37' }}
                    >
                      Withdraw Earnings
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

              {/* Earnings Statistics */}
              <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24} sm={12} md={6}>
                  <Card style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                    <Statistic
                      title="Total Earnings"
                      value={totalEarnings}
                      valueStyle={{ color: '#52c41a' }}
                      prefix={<GiftOutlined />}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                    <Statistic
                      title="Available Balance"
                      value={availableBalance}
                      valueStyle={{ color: '#1890ff' }}
                      prefix={<WalletOutlined />}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                    <Statistic
                      title="Pending Earnings"
                      value={totalPending}
                      valueStyle={{ color: '#faad14' }}
                      prefix={<ClockCircleOutlined />}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                    <Statistic
                      title="Total Withdrawn"
                      value={totalWithdrawn}
                      valueStyle={{ color: '#722ed1' }}
                      prefix={<BankOutlined />}
                    />
                  </Card>
                </Col>
              </Row>

              {/* Earnings Content */}
              <Row gutter={[16, 16]}>
                <Col xs={24} lg={16}>
                  <Card
                    title="Earnings History"
                    style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    extra={
                      <Space>
                        <Text type="secondary">Total: {earnings.length} earnings</Text>
                        <Text type="secondary">Value: ¥{totalEarnings.toLocaleString()}</Text>
                      </Space>
                    }
                  >
                    <Table
                      columns={[
                        {
                          title: 'Type',
                          dataIndex: 'type',
                          key: 'type',
                          render: (type: string) => (
                            <Tag
                              color={
                                type === 'introduction' ? 'blue' :
                                type === 'referral' ? 'green' :
                                type === 'bonus' ? 'orange' :
                                'purple'
                              }
                              style={{ borderRadius: 4 }}
                            >
                              {type.charAt(0).toUpperCase() + type.slice(1)}
                            </Tag>
                          )
                        },
                        {
                          title: 'Amount',
                          dataIndex: 'amount',
                          key: 'amount',
                          render: (amount: number) => (
                            <Text strong style={{ fontSize: 16, color: '#52c41a' }}>¥{amount.toLocaleString()}</Text>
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
                  <Space direction="vertical" style={{ width: '100%' }} size="middle">
                    <Card
                      title="Withdrawal History"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <List
                        size="small"
                        dataSource={withdrawals.slice(0, 5)}
                        renderItem={(withdrawal) => (
                          <List.Item>
                            <List.Item.Meta
                              title={
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <Text strong style={{ fontSize: 12 }}>¥{withdrawal.amount.toLocaleString()}</Text>
                                  <Tag
                                    color={
                                      withdrawal.status === 'completed' ? 'green' :
                                      withdrawal.status === 'processing' ? 'blue' :
                                      withdrawal.status === 'pending' ? 'orange' :
                                      'red'
                                    }
                                    style={{ borderRadius: 4, fontSize: 10 }}
                                  >
                                    {withdrawal.status.charAt(0).toUpperCase() + withdrawal.status.slice(1)}
                                  </Tag>
                                </div>
                              }
                              description={
                                <div>
                                  <Text type="secondary" style={{ fontSize: 11 }}>
                                    {withdrawal.method.toUpperCase()} • {dayjs(withdrawal.date).format('MMM DD')}
                                  </Text>
                                  <br />
                                  <Text type="secondary" style={{ fontSize: 11 }}>
                                    {withdrawal.accountDetails}
                                  </Text>
                                </div>
                              }
                            />
                          </List.Item>
                        )}
                      />
                    </Card>

                    <Card
                      title="Quick Actions"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <Space direction="vertical" style={{ width: '100%' }} size="middle">
                        <Button
                          icon={<GiftOutlined />}
                          type="primary"
                          onClick={() => setWithdrawalModalVisible(true)}
                          disabled={availableBalance <= 0}
                          style={{ 
                            width: '100%', 
                            borderRadius: 6, 
                            fontWeight: '500',
                            backgroundColor: '#d4af37',
                            borderColor: '#d4af37'
                          }}
                        >
                          Withdraw Earnings
                        </Button>
                        <Button
                          icon={<UserAddOutlined />}
                          onClick={() => setIntroduceModalVisible(true)}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Introduce Friends
                        </Button>
                        <Button
                          icon={<TrophyOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          View Rewards
                        </Button>
                      </Space>
                    </Card>

                    <Card
                      title="Earnings Tips"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <Space direction="vertical" style={{ width: '100%' }} size="small">
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8 }} />
                          <Text style={{ fontSize: 12 }}>Introduce friends to earn ¥10,000 per successful rental</Text>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8 }} />
                          <Text style={{ fontSize: 12 }}>Get ¥5,000 bonus for 3+ introductions in a month</Text>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8 }} />
                          <Text style={{ fontSize: 12 }}>Withdraw anytime with multiple payment options</Text>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8 }} />
                          <Text style={{ fontSize: 12 }}>Earnings are processed within 24-48 hours</Text>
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
                    placeholder="Filter by type"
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
                    placeholder="Filter by status"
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
                          dataIndex: 'type',
                          key: 'type',
                          render: (type: string) => (
                            <Tag
                              color={
                                type === 'rent' ? 'blue' :
                                type === 'utilities' ? 'green' :
                                type === 'maintenance' ? 'orange' :
                                'purple'
                              }
                              style={{ borderRadius: 4 }}
                            >
                              {type.charAt(0).toUpperCase() + type.slice(1)}
                            </Tag>
                          )
                        },
                        {
                          title: 'Amount',
                          dataIndex: 'amount',
                          key: 'amount',
                          render: (amount: number) => (
                            <Text strong style={{ fontSize: 16 }}>${amount.toLocaleString()}</Text>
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
                      rowKey="id"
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
                          prefix="$"
                          valueStyle={{ color: '#52c41a' }}
                        />
                        <Statistic
                          title="Pending Payments"
                          value={payments.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0)}
                          prefix="$"
                          valueStyle={{ color: '#faad14' }}
                        />
                        <Statistic
                          title="Overdue Amount"
                          value={payments.filter(p => p.status === 'overdue').reduce((sum, p) => sum + p.amount, 0)}
                          prefix="$"
                          valueStyle={{ color: '#ff4d4f' }}
                        />
                      </Space>
                    </Card>

                    <Card
                      title="Quick Actions"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <Space direction="vertical" style={{ width: '100%' }} size="middle">
                        <Button
                          icon={<CreditCardOutlined />}
                          type="primary"
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Pay All Pending
                        </Button>
                        <Button
                          icon={<BankOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Setup Auto-Pay
                        </Button>
                        <Button
                          icon={<WalletOutlined />}
                          style={{ width: '100%', borderRadius: 6, fontWeight: '500' }}
                        >
                          Payment Methods
                        </Button>
                      </Space>
                    </Card>

                    <Card
                      title="Upcoming Payments"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <List
                        size="small"
                        dataSource={payments.filter(p => p.status === 'pending').slice(0, 3)}
                        renderItem={(payment) => (
                          <List.Item>
                            <List.Item.Meta
                              title={<Text strong style={{ fontSize: 12 }}>{payment.propertyName}</Text>}
                              description={
                                <div>
                                  <Text type="secondary" style={{ fontSize: 11 }}>
                                    ${payment.amount} - Due {dayjs(payment.dueDate).format('MMM DD')}
                                  </Text>
                                </div>
                              }
                            />
                            <Button size="small" type="primary" style={{ borderRadius: 4 }}>
                              Pay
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
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder="Filter by priority"
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="all">All Priorities</Option>
                    <Option value="urgent">Urgent</Option>
                    <Option value="high">High</Option>
                    <Option value="medium">Medium</Option>
                    <Option value="low">Low</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder="Filter by status"
                    style={{ width: '100%', borderRadius: 6 }}
                  >
                    <Option value="all">All Status</Option>
                    <Option value="open">Open</Option>
                    <Option value="in_progress">In Progress</Option>
                    <Option value="completed">Completed</Option>
                    <Option value="cancelled">Cancelled</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Space size="middle">
                    <Button
                      icon={<PlusOutlined />}
                      type="primary"
                      style={{ borderRadius: 6, fontWeight: '500' }}
                    >
                      New Request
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
                      title="Maintenance Overview"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <Space direction="vertical" style={{ width: '100%' }} size="middle">
                        <Statistic
                          title="Open Requests"
                          value={maintenanceRequests.filter(r => r.status === 'open').length}
                          valueStyle={{ color: '#faad14' }}
                        />
                        <Statistic
                          title="In Progress"
                          value={maintenanceRequests.filter(r => r.status === 'in_progress').length}
                          valueStyle={{ color: '#1890ff' }}
                        />
                        <Statistic
                          title="Completed This Month"
                          value={maintenanceRequests.filter(r => r.status === 'completed' && dayjs(r.createdAt).isAfter(dayjs().startOf('month'))).length}
                          valueStyle={{ color: '#52c41a' }}
                        />
                      </Space>
                    </Card>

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

                    <Card
                      title="Recent Requests"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <List
                        size="small"
                        dataSource={maintenanceRequests.slice(0, 3)}
                        renderItem={(request) => (
                          <List.Item>
                            <List.Item.Meta
                              title={<Text strong style={{ fontSize: 12 }}>{request.title}</Text>}
                              description={
                                <div>
                                  <Text type="secondary" style={{ fontSize: 11 }}>
                                    {request.propertyName}
                                  </Text>
                                  <br />
                                  <Tag
                                    color={
                                      request.priority === 'urgent' ? 'red' :
                                      request.priority === 'high' ? 'orange' :
                                      request.priority === 'medium' ? 'blue' :
                                      'green'
                                    }
                                    style={{ borderRadius: 2 }}
                                  >
                                    {request.priority}
                                  </Tag>
                                </div>
                              }
                            />
                          </List.Item>
                        )}
                      />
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
                    placeholder="Filter by type"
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
                    placeholder="Filter by status"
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
                      title="Document Overview"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <Space direction="vertical" style={{ width: '100%' }} size="middle">
                        <Statistic
                          title="Total Documents"
                          value={documents.length}
                          valueStyle={{ color: '#1890ff' }}
                        />
                        <Statistic
                          title="Active Documents"
                          value={documents.filter(d => d.status === 'active').length}
                          valueStyle={{ color: '#52c41a' }}
                        />
                        <Statistic
                          title="Expired Documents"
                          value={documents.filter(d => d.status === 'expired').length}
                          valueStyle={{ color: '#ff4d4f' }}
                        />
                      </Space>
                    </Card>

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

                    <Card
                      title="Recent Uploads"
                      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                    >
                      <List
                        size="small"
                        dataSource={documents.slice(0, 3)}
                        renderItem={(document) => (
                          <List.Item>
                            <List.Item.Meta
                              avatar={<FileTextOutlined style={{ color: '#1890ff' }} />}
                              title={<Text strong style={{ fontSize: 12 }}>{document.name}</Text>}
                              description={
                                <Text type="secondary" style={{ fontSize: 11 }}>
                                  {dayjs(document.uploadedAt).format('MMM DD')} • {document.size}
                                </Text>
                              }
                            />
                            <Button size="small" icon={<DownloadOutlined />} style={{ borderRadius: 4 }}>
                              Download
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
                              src={user?.avatar}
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
                label="Message to Friend"
                name="message"
                rules={[{ required: true, message: 'Please enter a message for your friend' }]}
              >
                <Input.TextArea 
                  rows={4} 
                  placeholder="Write a personal message to your friend about SeaHome Net..."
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
                    icon={<SendOutlined />}
                    style={{ 
                      borderRadius: 6, 
                      backgroundColor: '#d4af37', 
                      borderColor: '#d4af37',
                      fontWeight: '500'
                    }}
                  >
                    Send Introduction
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
        </Content>
      </Layout>
    </Layout>
  );
};

// Process Tracking Panel Component
const ProcessTrackingPanel: React.FC<{ request: PropertyRequest }> = ({ request }) => {
  const processStages = [
    {
      key: 'request_sent',
      title: '1. Request Sent',
      description: 'Your apartment request has been submitted',
      icon: <SendOutlined />,
      color: 'blue'
    },
    {
      key: 'company_searching',
      title: '2. Company Searching',
      description: 'SeaHome Net is finding suitable apartments',
      icon: <SearchOutlined />,
      color: 'orange'
    },
    {
      key: 'apartments_sent',
      title: '3. Apartments Sent',
      description: 'Suitable apartments have been sent to you',
      icon: <MailOutlined />,
      color: 'cyan'
    },
    {
      key: 'user_applied',
      title: '4. User Applied',
      description: 'You have applied for an apartment',
      icon: <FileTextOutlined />,
      color: 'purple'
    },
    {
      key: 'management_review',
      title: '5. Management Review',
      description: 'Application is being reviewed by management company',
      icon: <TeamOutlined />,
      color: 'geekblue'
    },
    {
      key: 'owner_examination',
      title: '6. Owner Examination',
      description: 'Owner is examining your application',
      icon: <UserOutlined />,
      color: 'volcano'
    },
    {
      key: 'result',
      title: '7. Result',
      description: 'Final decision has been made',
      icon: <CheckOutlined />,
      color: 'green'
    }
  ];

  const getCurrentStageIndex = () => {
    return processStages.findIndex(stage => stage.key === request.processStage);
  };

  const currentStageIndex = getCurrentStageIndex();

  return (
    <div style={{ padding: '20px', backgroundColor: '#fafafa' }}>
      {/* Process Timeline */}
      <div style={{ marginBottom: '24px' }}>
        <Text strong style={{ fontSize: '16px', marginBottom: '16px', display: 'block' }}>
          Process Tracking
        </Text>
        
        <Timeline
          mode="left"
          items={processStages.map((stage, index) => {
            const isCompleted = index <= currentStageIndex;
            const isCurrent = index === currentStageIndex;
            
            return {
              color: isCompleted ? stage.color : 'gray',
              children: (
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    marginBottom: '8px',
                    opacity: isCompleted ? 1 : 0.6
                  }}>
                    <div style={{ 
                      marginRight: '12px',
                      fontSize: '16px',
                      color: isCompleted ? stage.color : '#ccc'
                    }}>
                      {stage.icon}
                    </div>
                    <Text strong style={{ 
                      fontSize: '14px',
                      color: isCompleted ? '#000' : '#999'
                    }}>
                      {stage.title}
                    </Text>
                    {isCurrent && (
                      <Tag color={stage.color} style={{ marginLeft: '8px' }}>
                        Current
                      </Tag>
                    )}
                  </div>
                  <Text type="secondary" style={{ fontSize: '12px' }}>
                    {stage.description}
                  </Text>
                  {request.processHistory?.find(h => h.stage === stage.key) && (
                    <div style={{ marginTop: '4px' }}>
                      <Text type="secondary" style={{ fontSize: '11px' }}>
                        {dayjs(request.processHistory.find(h => h.stage === stage.key)?.timestamp).format('MMM DD, YYYY HH:mm')}
                      </Text>
                    </div>
                  )}
                </div>
              )
            };
          })}
        />
      </div>

      {/* Applied Apartments */}
      {request.appliedApartments && request.appliedApartments.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <Text strong style={{ fontSize: '16px', marginBottom: '16px', display: 'block' }}>
            Applied Apartments
          </Text>
          
          <Row gutter={[16, 16]}>
            {request.appliedApartments.map((apartment) => (
              <Col xs={24} sm={12} md={8} key={apartment.id}>
                <Card
                  size="small"
                  cover={
                    <img
                      alt={apartment.name}
                      src={apartment.image}
                      style={{ height: 120, objectFit: 'cover' }}
                    />
                  }
                  actions={[
                    <Tag
                      color={
                        apartment.status === 'approved' ? 'green' :
                        apartment.status === 'rejected' ? 'red' :
                        apartment.status === 'under_review' ? 'orange' :
                        'blue'
                      }
                    >
                      {apartment.status === 'under_review' ? 'Under Review' :
                       apartment.status.charAt(0).toUpperCase() + apartment.status.slice(1)}
                    </Tag>
                  ]}
                >
                  <Card.Meta
                    title={apartment.name}
                    description={
                      <div>
                        <div style={{ marginBottom: '4px' }}>
                          <Text type="secondary" style={{ fontSize: '12px' }}>
                            {apartment.address}
                          </Text>
                        </div>
                        <div style={{ marginBottom: '4px' }}>
                          <Text strong style={{ fontSize: '14px' }}>
                            ¥{apartment.rent.toLocaleString()}/month
                          </Text>
                        </div>
                        <div style={{ marginBottom: '4px' }}>
                          <Text type="secondary" style={{ fontSize: '12px' }}>
                            {apartment.layout} • {apartment.managementCompany}
                          </Text>
                        </div>
                        {apartment.ownerName && (
                          <div>
                            <Text type="secondary" style={{ fontSize: '12px' }}>
                              Owner: {apartment.ownerName}
                            </Text>
                          </div>
                        )}
                        {apartment.applicationNotes && (
                          <div style={{ marginTop: '8px' }}>
                            <Text type="secondary" style={{ fontSize: '11px' }}>
                              {apartment.applicationNotes}
                            </Text>
                          </div>
                        )}
                      </div>
                    }
                  />
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      )}

      {/* Current Stage Details */}
      {request.currentStage && (
        <div>
          <Text strong style={{ fontSize: '16px', marginBottom: '16px', display: 'block' }}>
            Current Stage Details
          </Text>
          
          <Card size="small">
            <div style={{ marginBottom: '8px' }}>
              <Text strong style={{ fontSize: '14px' }}>
                {request.currentStage.description}
              </Text>
            </div>
            <div style={{ marginBottom: '4px' }}>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                Status: {request.currentStage.status === 'completed' ? 'Completed' :
                        request.currentStage.status === 'in_progress' ? 'In Progress' :
                        request.currentStage.status === 'failed' ? 'Failed' : 'Pending'}
              </Text>
            </div>
            <div>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                Updated: {dayjs(request.currentStage.timestamp).format('MMM DD, YYYY HH:mm')}
              </Text>
            </div>
            {request.currentStage.notes && (
              <div style={{ marginTop: '8px' }}>
                <Text type="secondary" style={{ fontSize: '11px' }}>
                  Notes: {request.currentStage.notes}
                </Text>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
};

export default UserDashboard; 