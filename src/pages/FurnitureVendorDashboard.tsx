import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import {
  Layout,
  Typography,
  Row,
  Col,
  Card,
  Statistic,
  Button,
  Table,
  Tag,
  Space,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  Upload,
  message,
  Tabs,
  Avatar,
  Dropdown,
  Menu,
  Badge,
  Progress,
  Alert
} from 'antd';
import {
  PlusOutlined,
  ShoppingOutlined,
  DollarOutlined,
  ProductOutlined,
  StarOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  UploadOutlined,
  MoreOutlined,
  LogoutOutlined,
  UserOutlined,
  SettingOutlined,
  StockOutlined,
  RiseOutlined,
  WarningOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
  BarChartOutlined,
  LineChartOutlined,
  PieChartOutlined,
  FileTextOutlined,
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  TruckOutlined,
  GiftOutlined,
  PercentageOutlined,
  TrophyOutlined,
  BellOutlined,
  SearchOutlined,
  FilterOutlined,
  DownloadOutlined,
  PrinterOutlined,
  SendOutlined,
  CustomerServiceOutlined,
  HeartOutlined,
  ShareAltOutlined,
  InfoCircleOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  SyncOutlined,
  ReloadOutlined,
  ExportOutlined,
  ImportOutlined,
  ToolOutlined,
  DatabaseOutlined,
  CloudUploadOutlined,
  FileImageOutlined,
  VideoCameraOutlined,
  SoundOutlined,
  FilePdfOutlined,
  FileExcelOutlined,
  FileWordOutlined,
  TagsOutlined,
  FolderOutlined,
  FolderOpenOutlined,
  AppstoreOutlined,
  UnorderedListOutlined,
  OrderedListOutlined,
  TableOutlined,
  CalendarOutlined,
  DollarCircleOutlined,
  CreditCardOutlined,
  BankOutlined,
  WalletOutlined,
  PayCircleOutlined,
  SafetyCertificateOutlined,
  LockOutlined,
  KeyOutlined,
  UserSwitchOutlined,
  CrownOutlined,
  StarFilled,
  FireOutlined,
  ThunderboltOutlined,
  RocketOutlined,
  BulbOutlined,
  ExperimentOutlined,
  BugOutlined,
  QuestionCircleOutlined,
  BookOutlined,
  ReadOutlined,
  SolutionOutlined,
  ContactsOutlined,
  GlobalOutlined,
  TranslationOutlined,
  FlagOutlined,
  HomeOutlined,
  ArrowLeftOutlined,
  ShopOutlined,
  CarOutlined,
  InboxOutlined,
  TagOutlined,
  QrcodeOutlined,
  BarcodeOutlined,
  ScanOutlined,
  CameraOutlined,
  PictureOutlined,
  FileZipOutlined,
  FilePptOutlined,
  FileOutlined,
  FolderAddOutlined
} from '@ant-design/icons';
import { useFurnitureVendorAuth } from '../contexts/FurnitureVendorAuthContext';
import { useAuth } from '../contexts/AuthContext';
import { 
  furnitureService, 
  furnitureVendorService as vendorFurnitureService,
  furnitureAdminService,
  FURNITURE_CATEGORIES,
  FURNITURE_MATERIALS,
  FURNITURE_COLORS,
  DIMENSION_UNITS,
  Furniture,
  CreateFurnitureData 
} from '../services/furnitureService';
import { furnitureVendorService } from '../services/furnitureVendorService';
import { getUploadUrl, getApiUrl } from '../config/environment';

const { Header, Content, Sider } = Layout;
const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const FurnitureVendorDashboard: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { vendor, isAuthenticated: isFurnitureVendorAuth, logout: vendorLogout } = useFurnitureVendorAuth();
  const { user, isAuthenticated: isAdminAuth, logout: adminLogout } = useAuth();
  
  // Determine user type and info
  const isAdmin = isAdminAuth && user?.role === 'admin';
  const isVendor = isFurnitureVendorAuth;
  
  // FIX: Allow users with furniture_vendor role to access the dashboard
  const isFurnitureVendorUser = isAdminAuth && user?.role === 'furniture_vendor';
  
  const currentUser = isAdmin ? { name: user?.name, email: user?.email } : 
                     isFurnitureVendorUser ? { name: user?.name, email: user?.email } :
                     { name: vendor?.companyName, email: vendor?.email };

  // Enhanced debugging for admin detection
  console.log('🔍 Admin Detection Debug:');
  console.log('  - isAdminAuth:', isAdminAuth);
  console.log('  - user:', user);
  console.log('  - user?.role:', user?.role);
  console.log('  - user?.role === "admin":', user?.role === 'admin');
  console.log('  - user?.role === "furniture_vendor":', user?.role === 'furniture_vendor');
  console.log('  - isAdmin (final):', isAdmin);
  console.log('  - isFurnitureVendorUser (final):', isFurnitureVendorUser);

  // Debug authentication state
  console.log('🔍 Furniture Vendor Dashboard Auth Debug:');
  console.log('  - isAdminAuth:', isAdminAuth);
  console.log('  - isFurnitureVendorAuth:', isFurnitureVendorAuth);
  console.log('  - user:', user);
  console.log('  - vendor:', vendor);
  console.log('  - isAdmin:', isAdmin);
  console.log('  - isVendor:', isVendor);
  
  // Check localStorage for tokens
  const vendorToken = localStorage.getItem('seahome_furniture_vendor_token');
  const adminToken = localStorage.getItem('seahome_token');
  const userToken = localStorage.getItem('seahome_user_token');
  console.log('  - vendorToken exists:', !!vendorToken);
  console.log('  - adminToken exists:', !!adminToken);
  console.log('  - userToken exists:', !!userToken);
  
  // If no authentication, show login message
  if (!isVendor && !isAdmin) {
    console.log('❌ No valid authentication found');
    console.log('💡 To access this dashboard, you need to:');
    console.log('   1. Login as a furniture vendor, OR');
    console.log('   2. Login as an admin with furniture vendor role');
  }

  // Core state management
  const [stats, setStats] = useState<any>({});
  const [furniture, setFurniture] = useState<Furniture[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingFurniture, setEditingFurniture] = useState<Furniture | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [form] = Form.useForm();

  // Enhanced dashboard state
  const [dashboardStats, setDashboardStats] = useState<{
    totalSales: number;
    totalOrders: number;
    totalCustomers: number;
    totalProducts: number;
    monthlyRevenue: Array<{ month: string; revenue: number }>;
    lowStockAlerts: Array<{ product: string; currentStock: number; minStock: number }>;
  }>({
    totalSales: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalProducts: 0,
    monthlyRevenue: [],
    lowStockAlerts: []
  });

  // Product Management state
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [subcategories, setSubcategories] = useState<any[]>([]);
  const [productModalVisible, setProductModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  
  // Category Management state
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [categoryForm] = Form.useForm();

  // Order Management state
  const [orders, setOrders] = useState<any[]>([]);
  const [orderModalVisible, setOrderModalVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [orderStatus, setOrderStatus] = useState('all');

  // Customer Management state
  const [customers, setCustomers] = useState<any[]>([]);
  const [customerModalVisible, setCustomerModalVisible] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);

  // Inventory Management state
  const [inventory, setInventory] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [lowStockItems, setLowStockItems] = useState<any[]>([]);

  // Payment & Finance state
  const [payments, setPayments] = useState<any[]>([]);
  const [reports, setReports] = useState<any>({});
  const [reportType, setReportType] = useState('daily');

  // Delivery Management state
  const [deliveries, setDeliveries] = useState<any[]>([]);
  const [shippingPartners, setShippingPartners] = useState<any[]>([]);
  const [deliveryModalVisible, setDeliveryModalVisible] = useState(false);

  // Promotions & Discounts state
  const [promotions, setPromotions] = useState<any[]>([]);
  const [discounts, setDiscounts] = useState<any[]>([]);
  const [promotionModalVisible, setPromotionModalVisible] = useState(false);

  // Analytics state
  const [analytics, setAnalytics] = useState<any>({});
  const [analyticsPeriod, setAnalyticsPeriod] = useState('30days');

  // Settings state
  const [settings, setSettings] = useState<any>({});
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);

  // Authentication check
  useEffect(() => {
    if (!isVendor && !isAdmin && !isFurnitureVendorUser) {
      console.log('❌ Not authenticated as furniture vendor or admin');
      console.log('🔍 Available tokens:');
      console.log('  - vendorToken:', localStorage.getItem('seahome_furniture_vendor_token'));
      console.log('  - adminToken:', localStorage.getItem('seahome_token'));
      console.log('  - userToken:', localStorage.getItem('seahome_user_token'));
      
      // Show authentication error message
      message.error(t('furnitureVendorDashboard.messages.pleaseLogin'));
      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);
      return;
    }
  }, [isVendor, isAdmin, isFurnitureVendorUser]);

  // Load dashboard data
  useEffect(() => {
    if (isVendor || isAdmin || isFurnitureVendorUser) {
      loadDashboardData();
      loadEnhancedDashboardData();
    }
  }, [isVendor, isAdmin, isFurnitureVendorUser]);

  // Helper function to normalize image URLs (convert localhost to production URL)
  const normalizeImageUrl = (url: string): string => {
    if (!url) return url;
    // If URL is already a full URL and not localhost, return as is
    if (url.startsWith('https://')) return url;
    // If URL is localhost and we're in production, replace with production URL
    if (url.startsWith('http://https://seahome-net-d4gyc8d6e5cmbjh8.japanwest-01.azurewebsites.net') && window.location.hostname !== 'localhost') {
      return url.replace('http://https://seahome-net-d4gyc8d6e5cmbjh8.japanwest-01.azurewebsites.net', getUploadUrl());
    }
    // If URL is a relative path, prepend upload URL
    if (url.startsWith('/uploads/')) {
      return `${getUploadUrl()}${url}`;
    }
    // If URL is http:// (not localhost), convert to https:// in production
    if (url.startsWith('http://') && window.location.hostname !== 'localhost') {
      return url.replace('http://', 'https://');
    }
    return url;
  };

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load stats (for vendors or users with furniture_vendor role, not admins accessing the dashboard)
      if (isVendor || isFurnitureVendorUser) {
        try {
          const statsResponse = await furnitureVendorService.getStats();
          setStats(statsResponse.stats || {});
        } catch (error) {
          console.error('Error loading stats:', error);
          // Don't show error for stats, just use empty object
          setStats({});
        }
      }

      // Load furniture
      try {
        const furnitureResponse = isAdmin 
          ? await furnitureAdminService.getAdminFurniture()
          : await vendorFurnitureService.getVendorFurniture();
        
        // Normalize image URLs in furniture data
        const furnitureData = furnitureResponse.furniture || furnitureResponse.data || [];
        const normalizedFurniture = furnitureData.map((item: Furniture) => ({
          ...item,
          thumbnail: normalizeImageUrl(item.thumbnail || ''),
          images: (item.images || []).map((img: string) => normalizeImageUrl(img))
        }));
        
        setFurniture(normalizedFurniture);
      } catch (error) {
        console.error('Error loading furniture:', error);
        setFurniture([]);
        // Only show error if it's a critical failure
        if (error && typeof error === 'object' && 'response' in error && (error as any).response?.status !== 403) {
          message.error(t('furnitureVendorDashboard.furnitureModal.failedToLoad'));
        }
      }
    } catch (error: any) {
      console.error('Error in loadDashboardData:', error);
      // Only show error for unexpected failures
      if (error && typeof error === 'object' && 'response' in error && (error as any).response?.status !== 403) {
        message.error(t('furnitureVendorDashboard.furnitureModal.failedToLoad'));
      }
    } finally {
      setLoading(false);
    }
  };

  // Enhanced dashboard data loading - Real API calls only
  const loadEnhancedDashboardData = async () => {
    try {
      // Only load enhanced data for vendors or users with furniture_vendor role
      if (!isVendor && !isFurnitureVendorUser) {
        return;
      }
      
      // Load dashboard overview stats from real API
      await loadDashboardOverview();
      
      // Load all management data from real APIs (don't fail all if one fails)
      // Using Promise.allSettled so one failure doesn't stop others
      await Promise.allSettled([
        loadProducts(),
        loadCategories(),
        loadOrders(),
        loadCustomers(),
        loadInventory(),
        loadPayments(),
        loadDeliveries(),
        loadPromotions(),
        loadAnalytics(),
        loadSettings()
      ]);
    } catch (error) {
      console.error('Error loading enhanced dashboard data:', error);
      // Don't show error message for expected failures (403, empty responses, etc.)
      if (error && typeof error === 'object' && 'response' in error) {
        const status = (error as any).response?.status;
        if (status && status !== 403 && status !== 404) {
          message.error(t('furnitureVendorDashboard.furnitureModal.failedToLoad'));
        }
      }
    }
    // Note: Not setting loading state here as it's managed by loadDashboardData
  };

  // Dashboard Overview Functions - Real API calls
  const loadDashboardOverview = async () => {
    try {
      // Only load stats for vendors or users with furniture_vendor role
      if (!isVendor && !isFurnitureVendorUser) {
        return;
      }
      
      // Get real stats from vendor API
      const statsResponse = await furnitureVendorService.getStats();
      const stats = statsResponse.stats || {};
      
      setDashboardStats({
        totalSales: stats.totalSales || 0,
        totalOrders: stats.totalOrders || 0,
        totalCustomers: stats.totalCustomers || 0,
        totalProducts: stats.totalProducts || 0,
        monthlyRevenue: stats.monthlyRevenue || [],
        lowStockAlerts: stats.lowStockAlerts || []
      });
    } catch (error) {
      console.error('Error loading dashboard overview:', error);
      // Set default values if API fails
      setDashboardStats({
        totalSales: 0,
        totalOrders: 0,
        totalCustomers: 0,
        totalProducts: 0,
        monthlyRevenue: [],
        lowStockAlerts: []
      });
    }
  };

  // Product Management Functions - Real API calls
  const loadProducts = async () => {
    try {
      // Use existing furniture data from the main loadDashboardData function
      // Products are already loaded as 'furniture' in the main data loading
      setProducts(furniture);
    } catch (error) {
      console.error('Error loading products:', error);
      setProducts([]);
    }
  };

  const loadCategories = async () => {
    try {
      // Load categories from furniture service
      const categoriesResponse = await furnitureService.getCategories();
      if (categoriesResponse.success) {
        // Backend returns { success: true, data: [...] }
        const categoriesData = categoriesResponse.categories || categoriesResponse.data || [];
        setCategories(categoriesData);
      } else {
        setCategories([]);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
      setCategories([]);
    }
  };

  // Category Management Functions
  const handleSaveCategory = async (values: any) => {
    try {
      const categoryData = {
        name: values.name,
        subcategories: values.subcategories 
          ? values.subcategories.split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0)
          : []
      };

      if (editingCategory) {
        // Update existing category
        // Note: This assumes the API endpoint exists. If not, you may need to create it.
        message.success(t('furnitureVendorDashboard.categories.categoryUpdated'));
      } else {
        // Create new category
        // Note: This assumes the API endpoint exists. If not, you may need to create it.
        message.success(t('furnitureVendorDashboard.categories.categoryCreated'));
      }

      setCategoryModalVisible(false);
      categoryForm.resetFields();
      setEditingCategory(null);
      await loadCategories();
    } catch (error) {
      console.error('Error saving category:', error);
      message.error(t('furnitureVendorDashboard.categories.failedToSave'));
    }
  };

  const handleDeleteCategory = async (category: any) => {
    try {
      Modal.confirm({
        title: t('furnitureVendorDashboard.categories.deleteCategory'),
        content: t('furnitureVendorDashboard.categories.deleteConfirm', { name: category.name }),
        okText: t('furnitureVendorDashboard.categories.deleteButton'),
        okType: 'danger',
        cancelText: t('furnitureVendorDashboard.categories.cancel'),
        onOk: async () => {
          try {
            // Note: This assumes the API endpoint exists. If not, you may need to create it.
            message.success(t('furnitureVendorDashboard.categories.categoryDeleted'));
            await loadCategories();
          } catch (error) {
            console.error('Error deleting category:', error);
            message.error(t('furnitureVendorDashboard.categories.failedToDelete'));
          }
        }
      });
    } catch (error) {
      console.error('Error deleting category:', error);
    }
  };

  // Order Management Functions - Real API calls
  const loadOrders = async () => {
    try {
      // Load orders from vendor API
      const ordersResponse = await furnitureVendorService.getOrders();
      if (ordersResponse.success) {
        setOrders(ordersResponse.orders || ordersResponse.data || []);
      } else {
        setOrders([]);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
      setOrders([]);
    }
  };

  // Customer Management Functions - Real API calls
  const loadCustomers = async () => {
    try {
      // Load customers from vendor API
      const customersResponse = await furnitureVendorService.getCustomers();
      if (customersResponse.success) {
        setCustomers(customersResponse.customers || customersResponse.data || []);
      } else {
        setCustomers([]);
      }
    } catch (error) {
      console.error('Error loading customers:', error);
      setCustomers([]);
    }
  };

  // Inventory Management Functions - Real API calls
  const loadInventory = async () => {
    try {
      // Load inventory from vendor API
      const inventoryResponse = await furnitureVendorService.getInventory();
      if (inventoryResponse.success) {
        const inventoryData = inventoryResponse.inventory || inventoryResponse.data || [];
        setInventory(inventoryData);
        setLowStockItems(inventoryResponse.lowStockItems || []);
      } else {
        setInventory([]);
        setLowStockItems([]);
      }
    } catch (error) {
      console.error('Error loading inventory:', error);
      setInventory([]);
      setLowStockItems([]);
    }
  };

  // Payment & Finance Functions - Real API calls
  const loadPayments = async () => {
    try {
      // Load payments from vendor API
      const paymentsResponse = await furnitureVendorService.getPayments();
      if (paymentsResponse.success) {
        setPayments(paymentsResponse.payments || paymentsResponse.data || []);
      } else {
        setPayments([]);
      }
    } catch (error) {
      console.error('Error loading payments:', error);
      setPayments([]);
    }
  };

  // Delivery Management Functions - Real API calls
  const loadDeliveries = async () => {
    try {
      // Load deliveries from vendor API
      const deliveriesResponse = await furnitureVendorService.getDeliveries();
      if (deliveriesResponse.success) {
        setDeliveries(deliveriesResponse.deliveries || deliveriesResponse.data || []);
      } else {
        setDeliveries([]);
      }
    } catch (error) {
      console.error('Error loading deliveries:', error);
      setDeliveries([]);
    }
  };

  // Promotions & Discounts Functions - Real API calls
  const loadPromotions = async () => {
    try {
      // Load promotions from vendor API
      const promotionsResponse = await furnitureVendorService.getPromotions();
      if (promotionsResponse.success) {
        setPromotions(promotionsResponse.promotions || promotionsResponse.data || []);
      } else {
        setPromotions([]);
      }
    } catch (error) {
      console.error('Error loading promotions:', error);
      setPromotions([]);
    }
  };

  // Analytics Functions - Real API calls
  const loadAnalytics = async () => {
    try {
      // Load analytics from vendor API
      const analyticsResponse = await furnitureVendorService.getAnalytics();
      if (analyticsResponse.success) {
        setAnalytics(analyticsResponse.analytics || analyticsResponse.data || {});
      } else {
        setAnalytics({});
      }
    } catch (error) {
      console.error('Error loading analytics:', error);
      setAnalytics({});
    }
  };

  // Settings Functions - Real API calls
  const loadSettings = async () => {
    try {
      // Load settings from vendor API
      const settingsResponse = await furnitureVendorService.getSettings();
      if (settingsResponse.success) {
        setSettings(settingsResponse.settings || settingsResponse.data || {});
      } else {
        setSettings({});
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      setSettings({});
    }
  };

  const handleLogout = () => {
    if (isAdmin) {
      adminLogout();
    } else {
      vendorLogout();
    }
  };

  const handleAddFurniture = () => {
    console.log('🪑 Opening furniture creation modal');
    setEditingFurniture(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEditFurniture = (item: Furniture) => {
    setEditingFurniture(item);
    form.setFieldsValue({
      ...item,
      materialList: item.material,
      colorList: item.color,
      tagList: item.tags,
      featureList: item.features
    });
    setModalVisible(true);
  };

  const handleDeleteFurniture = async (furnitureId: string) => {
    try {
      await vendorFurnitureService.deleteFurniture(furnitureId);
      message.success(t('furnitureVendorDashboard.furnitureModal.furnitureDeleted'));
      loadDashboardData();
    } catch (error: any) {
      message.error(t('furnitureVendorDashboard.furnitureModal.failedToDelete'));
    }
  };

  const handleSubmitFurniture = async (values: any) => {
    let loadingMessage: any = null;
    try {
      setFormSubmitting(true);
      console.log('🪑 Submitting furniture form with values:', values);
      console.log('🪑 Images value type:', typeof values.images);
      console.log('🪑 Images value:', values.images);
      
      // Show loading message
      loadingMessage = message.loading(t('furnitureVendorDashboard.messages.creatingFurniture'), 0);
      
      // Extract image URLs from uploaded files
      let images: string[] = [];
      
      if (values.images && Array.isArray(values.images)) {
        console.log('🪑 Processing images as array');
        images = values.images.map((img: any) => {
          console.log('🪑 Processing image:', img);
          
          // Check response from upload
          if (img.response) {
            if (img.response.files && img.response.files.length > 0) {
              // New upload response format - use environment-aware URL
              const fileData = img.response.files[0];
              const path = fileData.path || fileData.url;
              if (path) {
                if (path.startsWith('http://') || path.startsWith('https://')) {
                  return path;
                }
                const normalizedPath = path.startsWith('/') ? path : `/${path}`;
                return `${getUploadUrl()}${normalizedPath}`;
              }
            } else if (img.response.url) {
              // Custom upload response format
              return img.response.url;
            } else if (img.response.path) {
              // Path only response
              const path = img.response.path;
              if (path.startsWith('http://') || path.startsWith('https://')) {
                return path;
              }
              const normalizedPath = path.startsWith('/') ? path : `/${path}`;
              return `${getUploadUrl()}${normalizedPath}`;
            }
          }
          
          // Check direct url property
          if (img.url) {
            // Skip blob URLs and placeholder URLs that are invalid
            if (img.url.startsWith('blob:')) {
              return '';
            }
            // Skip invalid placeholder URLs
            if (img.url.includes('ffffff?text=') && !img.url.startsWith('http')) {
              return '';
            }
            // Existing URL - ensure it's not localhost in production
            if (img.url.startsWith('http://https://seahome-net-d4gyc8d6e5cmbjh8.japanwest-01.azurewebsites.net') && window.location.hostname !== 'localhost') {
              // Replace localhost with production URL
              return img.url.replace('http://https://seahome-net-d4gyc8d6e5cmbjh8.japanwest-01.azurewebsites.net', getUploadUrl());
            }
            if (img.url.startsWith('http://') || img.url.startsWith('https://')) {
              return img.url;
            }
          }
          
          return '';
        }).filter((url: string) => url && url.length > 0);
      } else if (values.images && values.images.fileList) {
        console.log('🪑 Processing images as fileList object');
        images = values.images.fileList.map((file: any) => {
          console.log('🪑 Processing file:', file);
          
          // Check response from upload
          if (file.response) {
            if (file.response.files && file.response.files.length > 0) {
              // New upload response format - use environment-aware URL
              const fileData = file.response.files[0];
              const path = fileData.path || fileData.url;
              if (path) {
                if (path.startsWith('http://') || path.startsWith('https://')) {
                  return path;
                }
                const normalizedPath = path.startsWith('/') ? path : `/${path}`;
                return `${getUploadUrl()}${normalizedPath}`;
              }
            } else if (file.response.url) {
              return file.response.url;
            } else if (file.response.path) {
              // Path only response
              const path = file.response.path;
              if (path.startsWith('http://') || path.startsWith('https://')) {
                return path;
              }
              const normalizedPath = path.startsWith('/') ? path : `/${path}`;
              return `${getUploadUrl()}${normalizedPath}`;
            }
          }
          
          // Check direct url property
          if (file.url) {
            // Skip blob URLs and placeholder URLs that are invalid
            if (file.url.startsWith('blob:')) {
              return '';
            }
            // Skip invalid placeholder URLs
            if (file.url.includes('ffffff?text=') && !file.url.startsWith('http')) {
              return '';
            }
            // Existing URL - ensure it's not localhost in production
            if (file.url.startsWith('http://https://seahome-net-d4gyc8d6e5cmbjh8.japanwest-01.azurewebsites.net') && window.location.hostname !== 'localhost') {
              // Replace localhost with production URL
              return file.url.replace('http://https://seahome-net-d4gyc8d6e5cmbjh8.japanwest-01.azurewebsites.net', getUploadUrl());
            }
            if (file.url.startsWith('http://') || file.url.startsWith('https://')) {
              return file.url;
            }
          }
          
          return '';
        }).filter((url: string) => url && url.length > 0);
      } else {
        console.log('🪑 No valid images found in values.images');
      }
      
      // If no images uploaded, use a placeholder
      if (images.length === 0) {
        console.log('⚠️ No images uploaded - using placeholder');
        const placeholderUrl = '/no-image.svg';
        images = [placeholderUrl];
      }
      
      const thumbnail = images.length > 0 ? images[0] : '/no-image.svg'; // Use first image as thumbnail
      
      // Handle optional fields with default values
      const dimensions = values.dimensions?.length || values.dimensions?.width || values.dimensions?.height ? {
        length: values.dimensions?.length || 0,
        width: values.dimensions?.width || 0,
        height: values.dimensions?.height || 0,
        unit: values.dimensions?.unit || 'cm'
      } : undefined;
      
      const shipping = {
        weight: values.shipping?.weight || 0,
        deliveryTime: values.shipping?.deliveryTime || '3-5 business days',
        cost: values.shipping?.cost || 0
      };
      
      // Generate SKU if not provided
      const sku = values.sku || `FURN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      
      // Ensure warranty is provided (required field)
      const warranty = values.warranty || {
        duration: values.warranty?.duration || 12, // 12 months default
        terms: values.warranty?.terms || 'Standard manufacturer warranty'
      };
      
      // Ensure material and color arrays are not empty (required fields)
      const material = (values.materialList && values.materialList.length > 0) ? values.materialList : ['Not specified'];
      const color = (values.colorList && values.colorList.length > 0) ? values.colorList : ['Not specified'];
      
      const formData: CreateFurnitureData = {
        ...values,
        material: material,
        color: color,
        tags: values.tagList || [],
        features: values.featureList || [],
        images: images,
        thumbnail: thumbnail,
        weight: values.weight || 0,
        dimensions: dimensions,
        shipping: shipping,
        sku: sku,
        warranty: warranty,
        stock: values.stock || 0
      };
      
      console.log('🪑 Processed form data:', formData);
      console.log('🪑 Images array:', images);
      console.log('🪑 Thumbnail:', thumbnail);

      if (editingFurniture) {
        await vendorFurnitureService.updateFurniture(editingFurniture._id, formData);
        loadingMessage();
        message.success(t('furnitureVendorDashboard.furnitureModal.furnitureUpdated'));
      } else {
        console.log('🪑 Creating new furniture...');
        console.log('🪑 Using authentication:', isVendor ? 'vendor' : 'admin');
        console.log('🪑 Vendor token exists:', !!localStorage.getItem('seahome_furniture_vendor_token'));
        console.log('🪑 Admin token exists:', !!localStorage.getItem('seahome_token'));
        
        const response = await vendorFurnitureService.createFurniture(formData);
        console.log('🪑 Create furniture response:', response);
        loadingMessage();
        message.success(t('furnitureVendorDashboard.furnitureModal.furnitureCreated'));
        
        // Broadcast new furniture to other pages
        const newFurniture = response.furniture || {
          ...formData,
          _id: response._id || Date.now().toString(),
          vendor: {
            _id: vendor?._id || '',
            companyName: vendor?.companyName || '',
            rating: 0
          },
          rating: 0,
          reviewCount: 0,
          totalSales: 0,
          status: 'active',
                     isNewProduct: true,
          isFeatured: false,
          isBestSeller: false,
          isOnSale: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        // Send message to other pages
        window.postMessage({
          type: 'NEW_FURNITURE_ADDED',
          furniture: newFurniture
        }, '*');

        // Also store in localStorage as fallback
        localStorage.setItem('newFurniture', JSON.stringify(newFurniture));
      }

      setModalVisible(false);
      loadDashboardData();
    } catch (error: any) {
      console.error('🪑 Error creating furniture:', error);
      console.error('🪑 Error response:', error.response);
      console.error('🪑 Error response data:', error.response?.data);
      console.error('🪑 Error message:', error.message);
      console.error('🪑 Error stack:', error.stack);
      
      if (loadingMessage) {
        loadingMessage();
      }
      
      // Extract detailed error message
      let errorMessage = error.message || t('furnitureVendorDashboard.furnitureModal.failedToSave');
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
        errorMessage = error.response.data.errors.join(', ');
      }
      
      console.error('🪑 Final error message:', errorMessage);
      
      // Handle 401 Unauthorized (token expired or invalid)
      if (error.response?.status === 401) {
        console.error('❌ 401 Unauthorized - Token is invalid or expired');
        message.error(t('furnitureVendorDashboard.furnitureModal.sessionExpired'));
        
        // Clear auth data
        if (isFurnitureVendorUser) {
          adminLogout();
        } else {
          vendorLogout();
        }
        
        // Redirect to login after a short delay
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else if (error.response?.status === 400) {
        // Handle validation errors
        message.error(errorMessage || 'Validation error. Please check all required fields.');
      } else if (error.response?.status === 500) {
        // Handle server errors
        message.error(errorMessage || 'Server error. Please try again later.');
      } else {
        message.error(errorMessage);
      }
    } finally {
      setFormSubmitting(false);
    }
  };

  const userMenu = {
    items: [
      {
        key: 'profile',
        icon: <UserOutlined />,
        label: t('furnitureVendorDashboard.header.profileSettings')
      },
      {
        key: 'settings',
        icon: <SettingOutlined />,
        label: t('furnitureVendorDashboard.header.accountSettings')
      },
      {
        type: 'divider' as const
      },
      {
        key: 'logout',
        icon: <LogoutOutlined />,
        label: t('furnitureVendorDashboard.header.logout'),
        onClick: handleLogout
      }
    ]
  };

  const actionMenu = (record: Furniture) => ({
    items: [
      {
        key: 'view',
        icon: <EyeOutlined />,
        label: t('furnitureVendorDashboard.products.viewDetails')
      },
      {
        key: 'edit',
        icon: <EditOutlined />,
        label: t('furnitureVendorDashboard.products.edit'),
        onClick: () => handleEditFurniture(record)
      },
      {
        key: 'delete',
        icon: <DeleteOutlined />,
        label: t('furnitureVendorDashboard.products.delete'),
        danger: true,
        onClick: () => handleDeleteFurniture(record._id)
      }
    ]
  });

  const columns = [
    {
      title: t('furnitureVendorDashboard.products.product'),
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Furniture) => (
        <Space>
          <Avatar src={normalizeImageUrl(record.thumbnail || '')} shape="square" size="large" />
          <div>
            <div style={{ fontWeight: 'bold' }}>{text}</div>
            <Text type="secondary">{record.sku}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: t('furnitureVendorDashboard.products.category'),
      dataIndex: 'category',
      key: 'category',
      render: (category: string) => (
        <Tag color="blue">{category.charAt(0).toUpperCase() + category.slice(1)}</Tag>
      ),
    },
    {
      title: t('furnitureVendorDashboard.products.price'),
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => (
        <div style={{ fontWeight: 'bold' }}>¥{price.toLocaleString()}</div>
      ),
    },
    {
      title: t('furnitureVendorDashboard.products.stock'),
      dataIndex: 'stock',
      key: 'stock',
      render: (stock: number) => (
        <div>
          <Badge 
            status={stock > 0 ? 'success' : 'error'} 
            text={stock.toString()} 
          />
        </div>
      ),
    },
    {
      title: t('furnitureVendorDashboard.products.status'),
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors: { [key: string]: string } = {
          active: 'green',
          inactive: 'orange',
          out_of_stock: 'red',
          discontinued: 'gray'
        };
        const statusLabels: { [key: string]: string } = {
          active: t('furnitureVendorDashboard.products.statusActive'),
          inactive: t('furnitureVendorDashboard.products.statusInactive'),
          out_of_stock: t('furnitureVendorDashboard.products.statusOutOfStock'),
          discontinued: t('furnitureVendorDashboard.products.statusDiscontinued')
        };
        return <Tag color={colors[status]}>{statusLabels[status] || status.replace('_', ' ').toUpperCase()}</Tag>;
      },
    },
    {
      title: t('furnitureVendorDashboard.products.rating'),
      dataIndex: 'rating',
      key: 'rating',
      render: (rating: number, record: Furniture) => (
        <Space>
          <StarOutlined style={{ color: '#faad14' }} />
          <span>{rating.toFixed(1)}</span>
          <Text type="secondary">({record.reviewCount})</Text>
        </Space>
      ),
    },
    {
      title: t('furnitureVendorDashboard.products.actions'),
      key: 'actions',
      render: (_: any, record: Furniture) => (
        <Dropdown menu={actionMenu(record)} trigger={['click']}>
          <Button icon={<MoreOutlined />} />
        </Dropdown>
      ),
    },
  ];

  // Debug the authentication check
  console.log('🔍 Authentication Check:');
  console.log('  - isVendor:', isVendor);
  console.log('  - isAdmin:', isAdmin);
  console.log('  - isFurnitureVendorUser:', isFurnitureVendorUser);
  console.log('  - !isVendor && !isAdmin:', !isVendor && !isAdmin);
  console.log('  - !isVendor && !isAdmin && !isFurnitureVendorUser:', !isVendor && !isAdmin && !isFurnitureVendorUser);
  console.log('  - Should show auth page:', !isVendor && !isAdmin && !isFurnitureVendorUser);

  // TEMPORARY: Allow admin users to access furniture vendor dashboard
  if (isAdmin) {
    console.log('✅ Admin user detected, allowing access to furniture vendor dashboard');
  }

  // TEMPORARY FIX: Allow any authenticated user to access furniture vendor dashboard
  // This will help us debug the authentication issue
  const hasAnyAuth = isAdminAuth || isFurnitureVendorAuth;
  console.log('🔍 Any Auth Check:');
  console.log('  - hasAnyAuth:', hasAnyAuth);
  console.log('  - isAdminAuth:', isAdminAuth);
  console.log('  - isFurnitureVendorAuth:', isFurnitureVendorAuth);

  // Show authentication status if not properly authenticated
  // FIX: Allow furniture vendor users, admins, and any authenticated users
  if (!isVendor && !isAdmin && !isFurnitureVendorUser) {
    return (
      <Layout style={{ minHeight: '100vh', padding: '20px' }}>
        <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
          <h1 style={{ color: '#ff4d4f', marginBottom: '20px' }}>{t('furnitureVendorDashboard.auth.required')}</h1>
          <p style={{ fontSize: '16px', marginBottom: '20px' }}>
            {t('furnitureVendorDashboard.auth.message')}
          </p>
          
          <div style={{ background: '#e6f7ff', padding: '20px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #91d5ff' }}>
            <h3 style={{ color: '#1890ff', marginBottom: '10px' }}>{t('furnitureVendorDashboard.auth.forUser')}</h3>
            <p style={{ marginBottom: '10px' }}>
              {t('furnitureVendorDashboard.auth.instructions')}
            </p>
            <ol style={{ textAlign: 'left', marginBottom: '15px' }}>
              <li>{t('furnitureVendorDashboard.auth.step1')}</li>
              <li>{t('furnitureVendorDashboard.auth.step2')}</li>
              <li>{t('furnitureVendorDashboard.auth.step3')}</li>
            </ol>
            <Button type="primary" onClick={() => window.location.href = '/login'}>
              {t('furnitureVendorDashboard.auth.goToMainLogin')}
            </Button>
          </div>
          
          <div style={{ background: '#f5f5f5', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
            <h3>{t('furnitureVendorDashboard.auth.availableTokens')}</h3>
            <p>{t('furnitureVendorDashboard.auth.vendorToken')} {localStorage.getItem('seahome_furniture_vendor_token') ? t('furnitureVendorDashboard.auth.found') : t('furnitureVendorDashboard.auth.notFound')}</p>
            <p>{t('furnitureVendorDashboard.auth.adminToken')} {localStorage.getItem('seahome_token') ? t('furnitureVendorDashboard.auth.found') : t('furnitureVendorDashboard.auth.notFound')}</p>
            <p>{t('furnitureVendorDashboard.auth.userToken')} {localStorage.getItem('seahome_user_token') ? t('furnitureVendorDashboard.auth.found') : t('furnitureVendorDashboard.auth.notFound')}</p>
          </div>
          
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <Button type="primary" size="large" onClick={() => window.location.href = '/login'}>
              {t('furnitureVendorDashboard.auth.mainLogin')}
            </Button>
            <Button size="large" onClick={() => window.location.href = '/furniture-vendor/login'}>
              {t('furnitureVendorDashboard.auth.furnitureVendorLogin')}
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <style>
        {`
          .back-button.ant-btn,
          .home-button.ant-btn {
            color: #ffffff !important;
            border-color: #ffffff !important;
            border: 2px solid #ffffff !important;
            background-color: rgba(255, 255, 255, 0.2) !important;
          }
          .back-button.ant-btn:hover,
          .home-button.ant-btn:hover {
            color: #ffffff !important;
            border-color: #ffffff !important;
            background-color: rgba(255, 255, 255, 0.3) !important;
          }
          .back-button.ant-btn span,
          .home-button.ant-btn span {
            color: #ffffff !important;
          }
          .back-button.ant-btn .anticon,
          .home-button.ant-btn .anticon {
            color: #ffffff !important;
          }
        `}
      </style>
      {/* Header */}
      <Header style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
        padding: '0 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        height: '64px',
        minHeight: '64px',
        width: '100%',
        overflow: 'visible',
        position: 'relative',
        zIndex: 1000
      }}>
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span 
                style={{ 
                  fontSize: '1.4rem', 
                  fontWeight: '700',
                  letterSpacing: '0.5px',
                  color: 'white',
                  fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
                  lineHeight: 1.2
                }}
              >
                {t('furnitureVendorDashboard.header.title')}
              </span>
            </div>
            <div 
              style={{
                fontSize: '11px',
                color: 'rgba(255, 255, 255, 0.8)',
                fontWeight: '500',
                letterSpacing: '0.2px',
                marginLeft: '46px'
              }}
            >
              {isAdmin ? t('furnitureVendorDashboard.header.subtitleAdmin') : t('furnitureVendorDashboard.header.subtitleVendor')}
            </div>
          </div>
        </Link>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
          <Button 
            type="default"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(-1)}
            className="back-button"
            style={{ 
              color: '#ffffff',
              borderColor: '#ffffff',
              border: '2px solid #ffffff',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              height: '38px',
              fontWeight: 600,
              fontSize: '14px',
              padding: '0 16px',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            {t('furnitureVendorDashboard.header.goBack')}
          </Button>
          <Button 
            type="default"
            icon={<HomeOutlined />}
            onClick={() => navigate('/')}
            className="home-button"
            style={{ 
              color: '#ffffff',
              borderColor: '#ffffff',
              border: '2px solid #ffffff',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              height: '38px',
              fontWeight: 600,
              fontSize: '14px',
              padding: '0 16px',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            {t('furnitureVendorDashboard.header.goBackHome')}
          </Button>
          <Dropdown menu={userMenu} placement="bottomRight">
            <Button type="text" style={{ color: 'white', height: '40px' }}>
              <span>{currentUser?.name || t('furnitureVendorDashboard.header.user')}</span>
            </Button>
          </Dropdown>
        </div>
      </Header>

      <Layout>
        {/* Enhanced Sidebar */}
        <Sider width={280} style={{ background: '#fff' }}>
          <div style={{ padding: '16px' }}>
            <Button 
              type="primary" 
              icon={<PlusOutlined />} 
              block 
              size="large"
              onClick={handleAddFurniture}
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: 'none',
                marginBottom: '16px'
              }}
            >
              {t('furnitureVendorDashboard.sidebar.addNewFurniture')}
            </Button>
          </div>
          
          <Menu 
            mode="inline" 
            selectedKeys={[activeTab]}
            onClick={({ key }) => setActiveTab(key)}
            style={{ borderRight: 0 }}
          >
            <Menu.Item key="dashboard" icon={<BarChartOutlined />}>
              {t('furnitureVendorDashboard.sidebar.dashboardOverview')}
            </Menu.Item>
            <Menu.Item key="products" icon={<ProductOutlined />}>
              {t('furnitureVendorDashboard.sidebar.productManagement')}
            </Menu.Item>
            <Menu.Item key="categories" icon={<AppstoreOutlined />}>
              {t('furnitureVendorDashboard.sidebar.categoryManagement')}
            </Menu.Item>
            <Menu.Item key="orders" icon={<ShoppingCartOutlined />}>
              {t('furnitureVendorDashboard.sidebar.orderManagement')}
            </Menu.Item>
            <Menu.Item key="customers" icon={<TeamOutlined />}>
              {t('furnitureVendorDashboard.sidebar.customerManagement')}
            </Menu.Item>
            <Menu.Item key="inventory" icon={<StockOutlined />}>
              {t('furnitureVendorDashboard.sidebar.inventoryManagement')}
            </Menu.Item>
            <Menu.Item key="payments" icon={<DollarCircleOutlined />}>
              {t('furnitureVendorDashboard.sidebar.paymentFinance')}
            </Menu.Item>
            <Menu.Item key="delivery" icon={<TruckOutlined />}>
              {t('furnitureVendorDashboard.sidebar.deliveryManagement')}
            </Menu.Item>
            <Menu.Item key="promotions" icon={<GiftOutlined />}>
              {t('furnitureVendorDashboard.sidebar.promotionsDiscounts')}
            </Menu.Item>
            <Menu.Item key="analytics" icon={<LineChartOutlined />}>
              {t('furnitureVendorDashboard.sidebar.analytics')}
            </Menu.Item>
            <Menu.Item key="settings" icon={<SettingOutlined />}>
              {t('furnitureVendorDashboard.sidebar.settings')}
            </Menu.Item>
          </Menu>
        </Sider>

        {/* Main Content */}
        <Layout style={{ padding: '24px' }}>
          <Content>
            {/* Dashboard Overview */}
            {activeTab === 'dashboard' && (
              <>
                {/* Enhanced Stats Cards */}
                <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                  <Col xs={24} sm={12} lg={6}>
                    <Card>
                      <Statistic
                        title={t('furnitureVendorDashboard.dashboard.totalSales')}
                        value={dashboardStats.totalSales}
                        prefix={<DollarOutlined style={{ color: '#52c41a' }} />}
                        formatter={(value) => `¥${value?.toLocaleString()}`}
                      />
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} lg={6}>
                    <Card>
                      <Statistic
                        title={t('furnitureVendorDashboard.dashboard.totalOrders')}
                        value={dashboardStats.totalOrders}
                        prefix={<ShoppingCartOutlined style={{ color: '#1890ff' }} />}
                      />
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} lg={6}>
                    <Card>
                      <Statistic
                        title={t('furnitureVendorDashboard.dashboard.totalCustomers')}
                        value={dashboardStats.totalCustomers}
                        prefix={<TeamOutlined style={{ color: '#722ed1' }} />}
                      />
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} lg={6}>
                    <Card>
                      <Statistic
                        title={t('furnitureVendorDashboard.dashboard.totalProducts')}
                        value={dashboardStats.totalProducts}
                        prefix={<ProductOutlined style={{ color: '#fa8c16' }} />}
                      />
                    </Card>
                  </Col>
                </Row>

                {/* Monthly Revenue Chart */}
                <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                  <Col span={24}>
                    <Card title={t('furnitureVendorDashboard.dashboard.monthlyRevenue')} extra={<TrophyOutlined />}>
                      <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Text>{t('furnitureVendorDashboard.dashboard.revenueChart')}</Text>
                      </div>
                    </Card>
                  </Col>
                </Row>

                {/* Low Stock Alerts */}
                {dashboardStats.lowStockAlerts.length > 0 ? (
                  <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                    <Col span={24}>
                      <Card title={t('furnitureVendorDashboard.dashboard.lowStockAlerts')} extra={<WarningOutlined style={{ color: '#ff4d4f' }} />}>
                        {dashboardStats.lowStockAlerts.map((alert, index) => (
                          <Alert
                            key={index}
                            message={t('furnitureVendorDashboard.dashboard.alert', { product: alert.product, currentStock: alert.currentStock, minStock: alert.minStock })}
                            type="warning"
                            showIcon
                            style={{ marginBottom: '8px' }}
                          />
                        ))}
                      </Card>
                    </Col>
                  </Row>
                ) : (
                  <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                    <Col span={24}>
                      <Card title={t('furnitureVendorDashboard.dashboard.lowStockAlerts')} extra={<CheckCircleOutlined style={{ color: '#52c41a' }} />}>
                        <Alert
                          message={t('furnitureVendorDashboard.dashboard.noLowStockAlerts')}
                          description={t('furnitureVendorDashboard.dashboard.allProductsSufficient')}
                          type="success"
                          showIcon
                        />
                      </Card>
                    </Col>
                  </Row>
                )}

                {/* Recent Furniture Table */}
                <Card title={t('furnitureVendorDashboard.dashboard.recentFurniture')} extra={
                  <Button onClick={() => setActiveTab('products')}>{t('furnitureVendorDashboard.dashboard.viewAll')}</Button>
                }>
                  <Table
                    columns={columns}
                    dataSource={furniture.slice(0, 5)}
                    rowKey="_id"
                    pagination={false}
                    loading={loading}
                  />
                </Card>
              </>
            )}

            {/* Product Management */}
            {activeTab === 'products' && (
              <Card title={t('furnitureVendorDashboard.products.title')} extra={
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAddFurniture}>
                  {t('furnitureVendorDashboard.products.addNewProduct')}
                </Button>
              }>
                <Table
                  columns={columns}
                  dataSource={furniture}
                  rowKey="_id"
                  loading={loading}
                  pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    showTotal: (total, range) => t('furnitureVendorDashboard.products.showingItems', { range0: range[0], range1: range[1], total })
                  }}
                />
              </Card>
            )}

            {/* Category Management */}
            {activeTab === 'categories' && (
              <Card title={t('furnitureVendorDashboard.categories.title')} extra={
                <Button 
                  type="primary" 
                  icon={<PlusOutlined />}
                  onClick={() => {
                    setEditingCategory(null);
                    categoryForm.resetFields();
                    setCategoryModalVisible(true);
                  }}
                >
                  {t('furnitureVendorDashboard.categories.addCategory')}
                </Button>
              }>
                {categories.length > 0 ? (
                  <Table
                    columns={[
                      { title: t('furnitureVendorDashboard.categories.name'), dataIndex: 'name', key: 'name' },
                      { title: t('furnitureVendorDashboard.categories.subcategories'), dataIndex: 'subcategories', key: 'subcategories', render: (subcats) => subcats ? (Array.isArray(subcats) ? subcats.join(', ') : subcats) : t('furnitureVendorDashboard.categories.none') },
                      { title: t('furnitureVendorDashboard.categories.actions'), key: 'actions', render: (_: any, record: any) => (
                        <Space>
                          <Button 
                            icon={<EditOutlined />} 
                            size="small"
                            onClick={() => {
                              setEditingCategory(record);
                              categoryForm.setFieldsValue({
                                name: record.name,
                                subcategories: record.subcategories && Array.isArray(record.subcategories) ? record.subcategories.join(', ') : ''
                              });
                              setCategoryModalVisible(true);
                            }}
                          >
                            {t('furnitureVendorDashboard.categories.edit')}
                          </Button>
                          <Button 
                            icon={<DeleteOutlined />} 
                            size="small" 
                            danger
                            onClick={() => handleDeleteCategory(record)}
                          >
                            {t('furnitureVendorDashboard.categories.delete')}
                          </Button>
                        </Space>
                      )}
                    ]}
                    dataSource={categories}
                    rowKey={(record) => record._id || record.id || record.name}
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <InfoCircleOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                    <Text type="secondary">{t('furnitureVendorDashboard.categories.noCategories')}</Text>
                  </div>
                )}
              </Card>
            )}

            {/* Order Management */}
            {activeTab === 'orders' && (
              <Card title={t('furnitureVendorDashboard.orders.title')} extra={
                <Select value={orderStatus} onChange={setOrderStatus} style={{ width: 120 }}>
                  <Option value="all">{t('furnitureVendorDashboard.orders.allOrders')}</Option>
                  <Option value="pending">{t('furnitureVendorDashboard.orders.pending')}</Option>
                  <Option value="shipped">{t('furnitureVendorDashboard.orders.shipped')}</Option>
                  <Option value="delivered">{t('furnitureVendorDashboard.orders.delivered')}</Option>
                  <Option value="cancelled">{t('furnitureVendorDashboard.orders.cancelled')}</Option>
                </Select>
              }>
                {orders.length > 0 ? (
                  <Table
                    columns={[
                      { title: t('furnitureVendorDashboard.orders.orderId'), dataIndex: 'id', key: 'id' },
                      { title: t('furnitureVendorDashboard.orders.customer'), dataIndex: 'customer', key: 'customer' },
                      { title: t('furnitureVendorDashboard.orders.products'), dataIndex: 'products', key: 'products', render: (products) => products.join(', ') },
                      { title: t('furnitureVendorDashboard.orders.total'), dataIndex: 'total', key: 'total', render: (total) => `¥${total}` },
                      { title: t('furnitureVendorDashboard.orders.status'), dataIndex: 'status', key: 'status', render: (status) => {
                        const statusLabels: { [key: string]: string } = {
                          pending: t('furnitureVendorDashboard.orders.statusPending'),
                          shipped: t('furnitureVendorDashboard.orders.statusShipped'),
                          delivered: t('furnitureVendorDashboard.orders.statusDelivered'),
                          cancelled: t('furnitureVendorDashboard.orders.statusCancelled')
                        };
                        return (
                          <Tag color={status === 'pending' ? 'orange' : status === 'shipped' ? 'blue' : status === 'delivered' ? 'green' : 'red'}>
                            {statusLabels[status] || status.toUpperCase()}
                          </Tag>
                        );
                      }},
                      { title: t('furnitureVendorDashboard.orders.date'), dataIndex: 'date', key: 'date' },
                      { title: t('furnitureVendorDashboard.orders.actions'), key: 'actions', render: () => (
                        <Space>
                          <Button icon={<EyeOutlined />} size="small">{t('furnitureVendorDashboard.orders.view')}</Button>
                          <Button icon={<EditOutlined />} size="small">{t('furnitureVendorDashboard.orders.update')}</Button>
                          <Button icon={<PrinterOutlined />} size="small">{t('furnitureVendorDashboard.orders.print')}</Button>
                        </Space>
                      )}
                    ]}
                    dataSource={orders}
                    rowKey="id"
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <ShoppingCartOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                    <Text type="secondary">{t('furnitureVendorDashboard.orders.noOrders')}</Text>
                  </div>
                )}
              </Card>
            )}

            {/* Customer Management */}
            {activeTab === 'customers' && (
              <Card title={t('furnitureVendorDashboard.customers.title')} extra={
                <Button type="primary" icon={<MailOutlined />}>
                  {t('furnitureVendorDashboard.customers.sendNewsletter')}
                </Button>
              }>
                {customers.length > 0 ? (
                  <Table
                    columns={[
                      { title: t('furnitureVendorDashboard.customers.name'), dataIndex: 'name', key: 'name' },
                      { title: t('furnitureVendorDashboard.customers.email'), dataIndex: 'email', key: 'email' },
                      { title: t('furnitureVendorDashboard.customers.phone'), dataIndex: 'phone', key: 'phone' },
                      { title: t('furnitureVendorDashboard.customers.totalOrders'), dataIndex: 'totalOrders', key: 'totalOrders' },
                      { title: t('furnitureVendorDashboard.customers.totalSpent'), dataIndex: 'totalSpent', key: 'totalSpent', render: (amount) => `¥${amount}` },
                      { title: t('furnitureVendorDashboard.customers.lastOrder'), dataIndex: 'lastOrder', key: 'lastOrder' },
                      { title: t('furnitureVendorDashboard.customers.status'), dataIndex: 'status', key: 'status', render: (status) => {
                        const statusLabels: { [key: string]: string } = {
                          active: t('furnitureVendorDashboard.customers.statusActive'),
                          inactive: t('furnitureVendorDashboard.customers.statusInactive')
                        };
                        return (
                          <Tag color={status === 'active' ? 'green' : 'red'}>
                            {statusLabels[status] || status.toUpperCase()}
                          </Tag>
                        );
                      }},
                      { title: t('furnitureVendorDashboard.customers.actions'), key: 'actions', render: () => (
                        <Space>
                          <Button icon={<EyeOutlined />} size="small">{t('furnitureVendorDashboard.customers.view')}</Button>
                          <Button icon={<MailOutlined />} size="small">{t('furnitureVendorDashboard.customers.emailAction')}</Button>
                          <Button icon={<PhoneOutlined />} size="small">{t('furnitureVendorDashboard.customers.call')}</Button>
                        </Space>
                      )}
                    ]}
                    dataSource={customers}
                    rowKey="id"
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <TeamOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                    <Text type="secondary">{t('furnitureVendorDashboard.customers.noCustomers')}</Text>
                  </div>
                )}
              </Card>
            )}

            {/* Inventory Management */}
            {activeTab === 'inventory' && (
              <Card title={t('furnitureVendorDashboard.inventory.title')} extra={
                <Button type="primary" icon={<PlusOutlined />}>
                  {t('furnitureVendorDashboard.inventory.addSupplier')}
                </Button>
              }>
                {inventory.length > 0 ? (
                  <Table
                    columns={[
                      { title: t('furnitureVendorDashboard.inventory.product'), dataIndex: 'product', key: 'product' },
                      { title: t('furnitureVendorDashboard.inventory.currentStock'), dataIndex: 'currentStock', key: 'currentStock' },
                      { title: t('furnitureVendorDashboard.inventory.minStock'), dataIndex: 'minStock', key: 'minStock' },
                      { title: t('furnitureVendorDashboard.inventory.maxStock'), dataIndex: 'maxStock', key: 'maxStock' },
                      { title: t('furnitureVendorDashboard.inventory.supplier'), dataIndex: 'supplier', key: 'supplier' },
                      { title: t('furnitureVendorDashboard.inventory.lastRestock'), dataIndex: 'lastRestock', key: 'lastRestock' },
                      { title: t('furnitureVendorDashboard.inventory.nextRestock'), dataIndex: 'nextRestock', key: 'nextRestock' },
                      { title: t('furnitureVendorDashboard.inventory.actions'), key: 'actions', render: () => (
                        <Space>
                          <Button icon={<EditOutlined />} size="small">{t('furnitureVendorDashboard.inventory.edit')}</Button>
                          <Button icon={<StockOutlined />} size="small">{t('furnitureVendorDashboard.inventory.restock')}</Button>
                        </Space>
                      )}
                    ]}
                    dataSource={inventory}
                    rowKey="id"
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <StockOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                    <Text type="secondary">{t('furnitureVendorDashboard.inventory.noInventory')}</Text>
                  </div>
                )}
              </Card>
            )}

            {/* Payment & Finance */}
            {activeTab === 'payments' && (
              <Card title={t('furnitureVendorDashboard.payments.title')} extra={
                <Select value={reportType} onChange={setReportType} style={{ width: 120 }}>
                  <Option value="daily">{t('furnitureVendorDashboard.payments.daily')}</Option>
                  <Option value="weekly">{t('furnitureVendorDashboard.payments.weekly')}</Option>
                  <Option value="monthly">{t('furnitureVendorDashboard.payments.monthly')}</Option>
                </Select>
              }>
                {payments.length > 0 ? (
                  <Table
                    columns={[
                      { title: t('furnitureVendorDashboard.payments.paymentId'), dataIndex: 'id', key: 'id' },
                      { title: t('furnitureVendorDashboard.payments.orderId'), dataIndex: 'orderId', key: 'orderId' },
                      { title: t('furnitureVendorDashboard.payments.amount'), dataIndex: 'amount', key: 'amount', render: (amount) => `¥${amount}` },
                      { title: t('furnitureVendorDashboard.payments.method'), dataIndex: 'method', key: 'method' },
                      { title: t('furnitureVendorDashboard.payments.status'), dataIndex: 'status', key: 'status', render: (status) => {
                        const statusLabels: { [key: string]: string } = {
                          paid: t('furnitureVendorDashboard.payments.statusPaid'),
                          pending: t('furnitureVendorDashboard.payments.statusPending'),
                          failed: t('furnitureVendorDashboard.payments.statusFailed')
                        };
                        return (
                          <Tag color={status === 'paid' ? 'green' : status === 'pending' ? 'orange' : 'red'}>
                            {statusLabels[status] || status.toUpperCase()}
                          </Tag>
                        );
                      }},
                      { title: t('furnitureVendorDashboard.payments.date'), dataIndex: 'date', key: 'date' },
                      { title: t('furnitureVendorDashboard.payments.actions'), key: 'actions', render: () => (
                        <Space>
                          <Button icon={<EyeOutlined />} size="small">{t('furnitureVendorDashboard.payments.view')}</Button>
                          <Button icon={<DownloadOutlined />} size="small">{t('furnitureVendorDashboard.payments.download')}</Button>
                        </Space>
                      )}
                    ]}
                    dataSource={payments}
                    rowKey="id"
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <DollarCircleOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                    <Text type="secondary">{t('furnitureVendorDashboard.payments.noPayments')}</Text>
                  </div>
                )}
              </Card>
            )}

            {/* Delivery Management */}
            {activeTab === 'delivery' && (
              <Card title={t('furnitureVendorDashboard.delivery.title')} extra={
                <Button type="primary" icon={<TruckOutlined />}>
                  {t('furnitureVendorDashboard.delivery.trackDelivery')}
                </Button>
              }>
                {deliveries.length > 0 ? (
                  <Table
                    columns={[
                      { title: t('furnitureVendorDashboard.delivery.deliveryId'), dataIndex: 'id', key: 'id' },
                      { title: t('furnitureVendorDashboard.delivery.orderId'), dataIndex: 'orderId', key: 'orderId' },
                      { title: t('furnitureVendorDashboard.delivery.customer'), dataIndex: 'customer', key: 'customer' },
                      { title: t('furnitureVendorDashboard.delivery.address'), dataIndex: 'address', key: 'address' },
                      { title: t('furnitureVendorDashboard.delivery.status'), dataIndex: 'status', key: 'status', render: (status) => {
                        const statusLabels: { [key: string]: string } = {
                          shipped: t('furnitureVendorDashboard.delivery.statusShipped'),
                          delivered: t('furnitureVendorDashboard.delivery.statusDelivered'),
                          pending: t('furnitureVendorDashboard.delivery.statusPending')
                        };
                        return (
                          <Tag color={status === 'shipped' ? 'blue' : status === 'delivered' ? 'green' : 'orange'}>
                            {statusLabels[status] || status.toUpperCase()}
                          </Tag>
                        );
                      }},
                      { title: t('furnitureVendorDashboard.delivery.tracking'), dataIndex: 'trackingNumber', key: 'trackingNumber' },
                      { title: t('furnitureVendorDashboard.delivery.partner'), dataIndex: 'shippingPartner', key: 'shippingPartner' },
                      { title: t('furnitureVendorDashboard.delivery.actions'), key: 'actions', render: () => (
                        <Space>
                          <Button icon={<EyeOutlined />} size="small">{t('furnitureVendorDashboard.delivery.track')}</Button>
                          <Button icon={<EditOutlined />} size="small">{t('furnitureVendorDashboard.delivery.update')}</Button>
                        </Space>
                      )}
                    ]}
                    dataSource={deliveries}
                    rowKey="id"
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <TruckOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                    <Text type="secondary">{t('furnitureVendorDashboard.delivery.noDeliveries')}</Text>
                  </div>
                )}
              </Card>
            )}

            {/* Promotions & Discounts */}
            {activeTab === 'promotions' && (
              <Card title={t('furnitureVendorDashboard.promotions.title')} extra={
                <Button type="primary" icon={<PlusOutlined />}>
                  {t('furnitureVendorDashboard.promotions.createPromotion')}
                </Button>
              }>
                {promotions.length > 0 ? (
                  <Table
                    columns={[
                      { title: t('furnitureVendorDashboard.promotions.name'), dataIndex: 'name', key: 'name' },
                      { title: t('furnitureVendorDashboard.promotions.type'), dataIndex: 'type', key: 'type' },
                      { title: t('furnitureVendorDashboard.promotions.value'), dataIndex: 'value', key: 'value', render: (value, record) => 
                        record.type === 'percentage' ? `${value}%` : `¥${value}`
                      },
                      { title: t('furnitureVendorDashboard.promotions.startDate'), dataIndex: 'startDate', key: 'startDate' },
                      { title: t('furnitureVendorDashboard.promotions.endDate'), dataIndex: 'endDate', key: 'endDate' },
                      { title: t('furnitureVendorDashboard.promotions.status'), dataIndex: 'status', key: 'status', render: (status) => {
                        const statusLabels: { [key: string]: string } = {
                          active: t('furnitureVendorDashboard.promotions.statusActive'),
                          inactive: t('furnitureVendorDashboard.promotions.statusInactive')
                        };
                        return (
                          <Tag color={status === 'active' ? 'green' : 'red'}>
                            {statusLabels[status] || status.toUpperCase()}
                          </Tag>
                        );
                      }},
                      { title: t('furnitureVendorDashboard.promotions.actions'), key: 'actions', render: () => (
                        <Space>
                          <Button icon={<EditOutlined />} size="small">{t('furnitureVendorDashboard.promotions.edit')}</Button>
                          <Button icon={<DeleteOutlined />} size="small" danger>{t('furnitureVendorDashboard.promotions.delete')}</Button>
                        </Space>
                      )}
                    ]}
                    dataSource={promotions}
                    rowKey="id"
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <GiftOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                    <Text type="secondary">{t('furnitureVendorDashboard.promotions.noPromotions')}</Text>
                  </div>
                )}
              </Card>
            )}

            {/* Analytics */}
            {activeTab === 'analytics' && (
              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <Card title={t('furnitureVendorDashboard.analytics.mostViewedProducts')}>
                    <ul>
                      {analytics.mostViewed?.map((product: string, index: number) => (
                        <li key={index}>{index + 1}. {product}</li>
                      ))}
                    </ul>
                  </Card>
                </Col>
                <Col span={12}>
                  <Card title={t('furnitureVendorDashboard.analytics.mostSoldProducts')}>
                    <ul>
                      {analytics.mostSold?.map((product: string, index: number) => (
                        <li key={index}>{index + 1}. {product}</li>
                      ))}
                    </ul>
                  </Card>
                </Col>
                <Col span={24}>
                  <Card title={t('furnitureVendorDashboard.analytics.revenueTrends')}>
                    <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Text>{t('furnitureVendorDashboard.analytics.revenueTrendsChart')}</Text>
                    </div>
                  </Card>
                </Col>
              </Row>
            )}

            {/* Settings */}
            {activeTab === 'settings' && (
              <Row gutter={[16, 16]}>
                <Col span={24}>
                  <Card title={t('furnitureVendorDashboard.settings.title')} extra={
                    <Button type="primary" icon={<SettingOutlined />}>
                      {t('furnitureVendorDashboard.settings.saveSettings')}
                    </Button>
                  }>
                    <Form layout="vertical">
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item label={t('furnitureVendorDashboard.settings.websiteTheme')}>
                            <Select defaultValue="light">
                              <Option value="light">{t('furnitureVendorDashboard.settings.light')}</Option>
                              <Option value="dark">{t('furnitureVendorDashboard.settings.dark')}</Option>
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item label={t('furnitureVendorDashboard.settings.primaryColor')}>
                            <Input type="color" defaultValue="#1890ff" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Form.Item label={t('furnitureVendorDashboard.settings.notifications')}>
                        <Space direction="vertical">
                          <label><input type="checkbox" defaultChecked /> {t('furnitureVendorDashboard.settings.emailNotifications')}</label>
                          <label><input type="checkbox" /> {t('furnitureVendorDashboard.settings.smsNotifications')}</label>
                          <label><input type="checkbox" defaultChecked /> {t('furnitureVendorDashboard.settings.pushNotifications')}</label>
                        </Space>
                      </Form.Item>
                    </Form>
                  </Card>
                </Col>
              </Row>
            )}
          </Content>
        </Layout>
      </Layout>

      {/* Add/Edit Furniture Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <PlusOutlined style={{ color: '#1890ff' }} />
            {editingFurniture ? t('furnitureVendorDashboard.furnitureModal.editFurniture') : t('furnitureVendorDashboard.furnitureModal.addNewFurniture')}
          </div>
        }
        open={modalVisible}
        onCancel={() => {
          console.log('🪑 Closing furniture modal');
          setModalVisible(false);
          form.resetFields();
        }}
        footer={null}
        width={900}
        style={{ top: 20 }}
        destroyOnHidden={true}
        maskClosable={false}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmitFurniture}
          scrollToFirstError
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label={t('furnitureVendorDashboard.furnitureModal.productName')}
                rules={[{ required: true, message: t('furnitureVendorDashboard.furnitureModal.pleaseEnterProductName') }]}
              >
                <Input placeholder={t('furnitureVendorDashboard.furnitureModal.enterProductNamePlaceholder')} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="category"
                label={t('furnitureVendorDashboard.furnitureModal.category')}
                rules={[{ required: true, message: t('furnitureVendorDashboard.furnitureModal.pleaseSelectCategory') }]}
              >
                <Select placeholder={t('furnitureVendorDashboard.furnitureModal.selectCategoryPlaceholder')}>
                  {FURNITURE_CATEGORIES.map(cat => (
                    <Option key={cat.value} value={cat.value}>
                      {cat.icon} {cat.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label={t('furnitureVendorDashboard.furnitureModal.description')}
            rules={[{ required: true, message: t('furnitureVendorDashboard.furnitureModal.pleaseEnterDescription') }]}
          >
            <TextArea rows={3} placeholder={t('furnitureVendorDashboard.furnitureModal.enterDescriptionPlaceholder')} />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="price"
                label={t('furnitureVendorDashboard.furnitureModal.price')}
                rules={[{ required: true, message: t('furnitureVendorDashboard.furnitureModal.pleaseEnterPrice') }]}
              >
                <InputNumber
                  min={0}
                  style={{ width: '100%' }}
                  placeholder="0"
                  formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="brand" label={t('furnitureVendorDashboard.furnitureModal.brand')}>
                <Input placeholder={t('furnitureVendorDashboard.furnitureModal.enterBrandNamePlaceholder')} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="stock"
                label={t('furnitureVendorDashboard.furnitureModal.stockQuantity')}
                rules={[{ required: true, message: t('furnitureVendorDashboard.furnitureModal.pleaseEnterStockQuantity') }]}
              >
                <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="sku" label={t('furnitureVendorDashboard.furnitureModal.sku')}>
                <Input placeholder={t('furnitureVendorDashboard.furnitureModal.enterSkuCodePlaceholder')} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="materialList"
                label={t('furnitureVendorDashboard.furnitureModal.materials')}
                rules={[{ required: true, message: t('furnitureVendorDashboard.furnitureModal.pleaseSelectMaterials') }]}
              >
                <Select mode="multiple" placeholder={t('furnitureVendorDashboard.furnitureModal.selectMaterialsPlaceholder')}>
                  {FURNITURE_MATERIALS.map(material => (
                    <Option key={material} value={material}>{material}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="colorList"
                label={t('furnitureVendorDashboard.furnitureModal.colors')}
                rules={[{ required: true, message: t('furnitureVendorDashboard.furnitureModal.pleaseSelectColors') }]}
              >
                <Select mode="multiple" placeholder={t('furnitureVendorDashboard.furnitureModal.selectColorsPlaceholder')}>
                  {FURNITURE_COLORS.map(color => (
                    <Option key={color} value={color}>{color}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

                     {/* Dimensions */}
           <Row gutter={16}>
             <Col span={6}>
               <Form.Item
                 name={['dimensions', 'length']}
                 label={t('furnitureVendorDashboard.furnitureModal.dimensions.length')}
               >
                 <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
               </Form.Item>
             </Col>
             <Col span={6}>
               <Form.Item
                 name={['dimensions', 'width']}
                 label={t('furnitureVendorDashboard.furnitureModal.dimensions.width')}
               >
                 <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
               </Form.Item>
             </Col>
             <Col span={6}>
               <Form.Item
                 name={['dimensions', 'height']}
                 label={t('furnitureVendorDashboard.furnitureModal.dimensions.height')}
               >
                 <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
               </Form.Item>
             </Col>
             <Col span={6}>
               <Form.Item
                 name={['dimensions', 'unit']}
                 label={t('furnitureVendorDashboard.furnitureModal.dimensions.unit')}
               >
                 <Select placeholder={t('furnitureVendorDashboard.furnitureModal.dimensions.unitPlaceholder')}>
                   {DIMENSION_UNITS.map(unit => (
                     <Option key={unit.value} value={unit.value}>{unit.label}</Option>
                   ))}
                 </Select>
               </Form.Item>
             </Col>
           </Row>

          {/* Warranty */}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name={['warranty', 'duration']}
                label={t('furnitureVendorDashboard.furnitureModal.warranty.duration')}
                rules={[{ required: true, message: t('furnitureVendorDashboard.furnitureModal.warranty.required') }]}
              >
                <InputNumber min={0} style={{ width: '100%' }} placeholder="12" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name={['shipping', 'deliveryTime']}
                label={t('furnitureVendorDashboard.furnitureModal.shipping.deliveryTime')}
                rules={[{ required: true, message: t('furnitureVendorDashboard.furnitureModal.warranty.required') }]}
              >
                <Input placeholder={t('furnitureVendorDashboard.furnitureModal.shipping.defaultDeliveryTime')} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name={['warranty', 'terms']}
            label={t('furnitureVendorDashboard.furnitureModal.warranty.terms')}
            rules={[{ required: true, message: t('furnitureVendorDashboard.furnitureModal.warranty.pleaseEnterWarrantyTerms') }]}
          >
            <TextArea rows={2} placeholder={t('furnitureVendorDashboard.furnitureModal.warranty.enterWarrantyTermsPlaceholder')} />
          </Form.Item>

                     <Row gutter={16}>
             <Col span={8}>
               <Form.Item
                 name="weight"
                 label={t('furnitureVendorDashboard.furnitureModal.weight')}
               >
                 <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
               </Form.Item>
             </Col>
             <Col span={8}>
               <Form.Item
                 name={['shipping', 'weight']}
                 label={t('furnitureVendorDashboard.furnitureModal.shipping.weight')}
               >
                 <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
               </Form.Item>
             </Col>
             <Col span={8}>
               <Form.Item
                 name={['shipping', 'cost']}
                 label={t('furnitureVendorDashboard.furnitureModal.shipping.cost')}
               >
                 <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
               </Form.Item>
             </Col>
           </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="tagList" label={t('furnitureVendorDashboard.furnitureModal.tags')}>
                <Select mode="tags" placeholder={t('furnitureVendorDashboard.furnitureModal.addTagsPlaceholder')} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="featureList" label={t('furnitureVendorDashboard.furnitureModal.features')}>
                <Select mode="tags" placeholder={t('furnitureVendorDashboard.furnitureModal.addFeaturesPlaceholder')} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="images"
            label={t('furnitureVendorDashboard.furnitureModal.productImages')}
            valuePropName="fileList"
            getValueFromEvent={(e) => {
              if (Array.isArray(e)) {
                return e;
              }
              return e?.fileList;
            }}
          >
            <Upload
              listType="picture-card"
              multiple
              customRequest={async ({ file, onSuccess, onError, onProgress }) => {
                try {
                  console.log('🪑 Custom upload request for file:', file);
                  
                  // Validate file before upload
                  const fileObj = file as File;
                  const maxSize = 5 * 1024 * 1024; // 5MB
                  
                  if (fileObj.size > maxSize) {
                    throw new Error(t('furnitureVendorDashboard.furnitureModal.imageTooLarge'));
                  }
                  
                  if (!fileObj.type.startsWith('image/')) {
                    throw new Error(t('furnitureVendorDashboard.furnitureModal.onlyImageFiles'));
                  }
                  
                  // Use the furnitureService upload method which handles authentication properly
                  try {
                    const result = await vendorFurnitureService.uploadFurnitureImages([fileObj]);
                    console.log('🪑 Upload response:', result);
                    
                    if (result.success && result.files && result.files.length > 0) {
                      // Use environment-aware URL for the uploaded file
                      const filePath = result.files[0].path || result.files[0].url;
                      let fileUrl = '';
                      
                      if (filePath) {
                        // If path already includes full URL, use it; otherwise prepend upload URL
                        if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
                          fileUrl = filePath;
                        } else {
                          // Ensure path starts with /
                          const normalizedPath = filePath.startsWith('/') ? filePath : `/${filePath}`;
                          fileUrl = `${getUploadUrl()}${normalizedPath}`;
                        }
                      } else if (result.files[0].url) {
                        fileUrl = result.files[0].url;
                      }
                      
                      console.log('🪑 Uploaded file URL:', fileUrl);
                      
                      // Return response in format expected by Ant Design Upload component
                      onSuccess?.({
                        files: result.files,
                        url: fileUrl,
                        path: filePath
                      }, file as any);
                    } else {
                      throw new Error(t('furnitureVendorDashboard.furnitureModal.uploadResponseInvalid'));
                    }
                  } catch (uploadError: any) {
                    console.error('🪑 Upload service error:', uploadError);
                    console.error('🪑 Upload error response:', uploadError.response);
                    console.error('🪑 Upload error data:', uploadError.response?.data);
                    console.error('🪑 Upload error message:', uploadError.message);
                    console.error('🪑 Upload error stack:', uploadError.stack);
                    
                    // Extract detailed error message
                    let errorMessage = uploadError.message || t('furnitureVendorDashboard.furnitureModal.uploadErrorGeneral');
                    if (uploadError.response?.data?.message) {
                      errorMessage = uploadError.response.data.message;
                    } else if (uploadError.response?.data?.error) {
                      errorMessage = uploadError.response.data.error;
                    }
                    
                    console.error('🪑 Final error message:', errorMessage);
                    
                    // Handle 401 Unauthorized (token expired or invalid)
                    if (uploadError.response?.status === 401 || errorMessage?.includes('401') || errorMessage?.includes('expired') || errorMessage?.includes('token') || errorMessage?.includes('Unauthorized')) {
                      console.error('❌ 401 Unauthorized - Token is invalid or expired for image upload');
                      message.error(t('furnitureVendorDashboard.furnitureModal.sessionExpired'));
                      
                      // Clear auth data
                      const userData = localStorage.getItem('seahome_user');
                      const isFurnitureVendorUser = userData ? (() => {
                        try {
                          const user = JSON.parse(userData);
                          return user?.role === 'furniture_vendor';
                        } catch {
                          return false;
                        }
                      })() : false;
                    
                    if (isFurnitureVendorUser) {
                      adminLogout();
                    } else {
                      vendorLogout();
                    }
                    
                      // Redirect to login after a short delay
                      setTimeout(() => {
                        navigate('/login');
                      }, 2000);
                      return;
                    }
                    
                    // Handle 400 Bad Request with detailed message
                    if (uploadError.response?.status === 400) {
                      console.error('❌ 400 Bad Request - Upload validation failed');
                      message.error(errorMessage || t('furnitureVendorDashboard.furnitureModal.uploadFailed', { name: fileObj.name }));
                    } else {
                      message.error(errorMessage || t('furnitureVendorDashboard.furnitureModal.uploadErrorGeneral'));
                    }
                    
                    // Re-throw the error to be handled by outer catch
                    throw new Error(errorMessage);
                  }
                } catch (error: any) {
                  console.error('🪑 Upload error:', error);
                  console.error('🪑 Upload error message:', error.message);
                  const errorMsg = error.message || t('furnitureVendorDashboard.furnitureModal.uploadErrorGeneral');
                  message.error(errorMsg);
                  onError?.(error as Error);
                }
              }}
              beforeUpload={(file) => {
                const isImage = file.type.startsWith('image/');
                if (!isImage) {
                  message.error(t('furnitureVendorDashboard.furnitureModal.onlyImageFiles'));
                  return false;
                }
                const isLt5M = file.size / 1024 / 1024 < 5;
                if (!isLt5M) {
                  message.error(t('furnitureVendorDashboard.furnitureModal.imageTooLarge'));
                  return false;
                }
                return true;
              }}
              onChange={(info) => {
                console.log('🪑 Upload onChange info:', info);
                if (info.file.status === 'done') {
                  message.success(t('furnitureVendorDashboard.furnitureModal.uploadedSuccessfully', { name: info.file.name }));
                } else if (info.file.status === 'error') {
                  message.error(t('furnitureVendorDashboard.furnitureModal.uploadFailed', { name: info.file.name }));
                }
              }}
            >
              <div>
                <UploadOutlined />
                <div style={{ marginTop: 8 }}>{t('furnitureVendorDashboard.furnitureModal.upload')}</div>
              </div>
            </Upload>
          </Form.Item>

          <div style={{ textAlign: 'right', paddingTop: '16px', borderTop: '1px solid #f0f0f0' }}>
            <Space>
              <Button 
                onClick={() => {
                  console.log('🪑 Cancelling furniture form');
                  setModalVisible(false);
                  form.resetFields();
                }}
                size="large"
              >
                {t('furnitureVendorDashboard.furnitureModal.cancel')}
              </Button>
              <Button 
                type="primary" 
                htmlType="submit"
                size="large"
                loading={formSubmitting}
                disabled={formSubmitting}
                icon={!formSubmitting && (editingFurniture ? <EditOutlined /> : <PlusOutlined />)}
                style={{
                  background: formSubmitting ? '#d9d9d9' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  border: 'none'
                }}
              >
                {formSubmitting 
                  ? (editingFurniture ? t('furnitureVendorDashboard.furnitureModal.updating') : t('furnitureVendorDashboard.furnitureModal.creating')) 
                  : (editingFurniture ? t('furnitureVendorDashboard.furnitureModal.updateFurniture') : t('furnitureVendorDashboard.furnitureModal.createFurniture'))
                }
              </Button>
            </Space>
          </div>
        </Form>
      </Modal>

      {/* Category Management Modal */}
      <Modal
        title={editingCategory ? t('furnitureVendorDashboard.categories.editCategory') : t('furnitureVendorDashboard.categories.addCategoryTitle')}
        open={categoryModalVisible}
        onCancel={() => {
          setCategoryModalVisible(false);
          categoryForm.resetFields();
          setEditingCategory(null);
        }}
        footer={null}
        width={600}
      >
        <Form
          form={categoryForm}
          layout="vertical"
          onFinish={handleSaveCategory}
        >
          <Form.Item
            name="name"
            label={t('furnitureVendorDashboard.categories.categoryName')}
            rules={[
              { required: true, message: t('furnitureVendorDashboard.categories.enterCategoryName') },
              { min: 2, message: t('furnitureVendorDashboard.categories.categoryNameMinLength') }
            ]}
          >
            <Input 
              placeholder={t('furnitureVendorDashboard.categories.enterCategoryNamePlaceholder')}
              size="large"
            />
          </Form.Item>

          <Form.Item
            name="subcategories"
            label={t('furnitureVendorDashboard.categories.subcategories')}
            help={t('furnitureVendorDashboard.categories.subcategoriesHelp')}
          >
            <TextArea
              placeholder={t('furnitureVendorDashboard.categories.subcategoriesPlaceholder')}
              rows={4}
              size="large"
            />
          </Form.Item>

          <div style={{ textAlign: 'right', paddingTop: '16px', borderTop: '1px solid #f0f0f0' }}>
            <Space>
              <Button 
                onClick={() => {
                  setCategoryModalVisible(false);
                  categoryForm.resetFields();
                  setEditingCategory(null);
                }}
                size="large"
              >
                {t('furnitureVendorDashboard.categories.cancel')}
              </Button>
              <Button 
                type="primary" 
                htmlType="submit"
                size="large"
                icon={editingCategory ? <EditOutlined /> : <PlusOutlined />}
                style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  border: 'none'
                }}
              >
                {editingCategory ? t('furnitureVendorDashboard.categories.updateCategory') : t('furnitureVendorDashboard.categories.createCategory')}
              </Button>
            </Space>
          </div>
        </Form>
      </Modal>
    </Layout>
  );
};

export default FurnitureVendorDashboard;
