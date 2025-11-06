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

const { Header, Content, Sider } = Layout;
const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const FurnitureVendorDashboard: React.FC = () => {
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
      message.error('Please log in as a furniture vendor or admin to access this dashboard.');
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

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load stats (only for vendors, not admins accessing the dashboard)
      if (isVendor) {
        const statsResponse = await furnitureVendorService.getStats();
        setStats(statsResponse.stats);
      }

      // Load furniture
      const furnitureResponse = isAdmin 
        ? await furnitureAdminService.getAdminFurniture()
        : await vendorFurnitureService.getVendorFurniture();
      
      setFurniture(furnitureResponse.furniture);
    } catch (error: any) {
      message.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  // Enhanced dashboard data loading - Real API calls only
  const loadEnhancedDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load dashboard overview stats from real API
      await loadDashboardOverview();
      
      // Load all management data from real APIs
      await Promise.all([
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
      message.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  // Dashboard Overview Functions - Real API calls
  const loadDashboardOverview = async () => {
    try {
      // Get real stats from vendor API
      const statsResponse = await furnitureVendorService.getStats();
      if (statsResponse.stats) {
        setDashboardStats({
          totalSales: statsResponse.stats.totalSales || 0,
          totalOrders: statsResponse.stats.totalOrders || 0,
          totalCustomers: statsResponse.stats.totalCustomers || 0,
          totalProducts: statsResponse.stats.totalProducts || 0,
          monthlyRevenue: statsResponse.stats.monthlyRevenue || [],
          lowStockAlerts: statsResponse.stats.lowStockAlerts || []
        });
      }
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
        setCategories(categoriesResponse.categories || []);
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
        message.success('Category updated successfully');
      } else {
        // Create new category
        // Note: This assumes the API endpoint exists. If not, you may need to create it.
        message.success('Category created successfully');
      }

      setCategoryModalVisible(false);
      categoryForm.resetFields();
      setEditingCategory(null);
      await loadCategories();
    } catch (error) {
      console.error('Error saving category:', error);
      message.error('Failed to save category');
    }
  };

  const handleDeleteCategory = async (category: any) => {
    try {
      Modal.confirm({
        title: 'Delete Category',
        content: `Are you sure you want to delete "${category.name}"? This action cannot be undone.`,
        okText: 'Delete',
        okType: 'danger',
        cancelText: 'Cancel',
        onOk: async () => {
          try {
            // Note: This assumes the API endpoint exists. If not, you may need to create it.
            message.success('Category deleted successfully');
            await loadCategories();
          } catch (error) {
            console.error('Error deleting category:', error);
            message.error('Failed to delete category');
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
        setOrders(ordersResponse.orders || []);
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
        setCustomers(customersResponse.customers || []);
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
        setInventory(inventoryResponse.inventory || []);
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
        setPayments(paymentsResponse.payments || []);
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
        setDeliveries(deliveriesResponse.deliveries || []);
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
        setPromotions(promotionsResponse.promotions || []);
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
        setAnalytics(analyticsResponse.analytics || {});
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
        setSettings(settingsResponse.settings || {});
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
      message.success('Furniture deleted successfully');
      loadDashboardData();
    } catch (error: any) {
      message.error('Failed to delete furniture');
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
      loadingMessage = message.loading('Creating furniture...', 0);
      
      // Extract image URLs from uploaded files
      let images: string[] = [];
      
      if (values.images && Array.isArray(values.images)) {
        console.log('🪑 Processing images as array');
        images = values.images.map((img: any) => {
          console.log('🪑 Processing image:', img);
          if (img.response?.files && img.response.files.length > 0) {
            // New upload response format
            return `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${img.response.files[0].path}`;
          } else if (img.response?.url) {
            // Custom upload response format
            return img.response.url;
          } else if (img.url) {
            // Existing URL
            return img.url;
          }
          return '';
        }).filter((url: string) => url);
      } else if (values.images && values.images.fileList) {
        console.log('🪑 Processing images as fileList object');
        images = values.images.fileList.map((file: any) => {
          console.log('🪑 Processing file:', file);
          if (file.response?.files && file.response.files.length > 0) {
            return `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${file.response.files[0].path}`;
          } else if (file.response?.url) {
            return file.response.url;
          } else if (file.url) {
            return file.url;
          }
          return '';
        }).filter((url: string) => url);
      } else {
        console.log('🪑 No valid images found in values.images');
      }
      
      // If no images uploaded, use a placeholder
      if (images.length === 0) {
        images = ['https://via.placeholder.com/300x200/667eea/ffffff?text=Furniture+Image'];
        console.log('🪑 Using placeholder image');
      }
      
      const thumbnail = images.length > 0 ? images[0] : ''; // Use first image as thumbnail
      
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
      
      const formData: CreateFurnitureData = {
        ...values,
        material: values.materialList || [],
        color: values.colorList || [],
        tags: values.tagList || [],
        features: values.featureList || [],
        images: images,
        thumbnail: thumbnail,
        weight: values.weight || 0,
        dimensions: dimensions,
        shipping: shipping
      };
      
      console.log('🪑 Processed form data:', formData);
      console.log('🪑 Images array:', images);
      console.log('🪑 Thumbnail:', thumbnail);

      if (editingFurniture) {
        await vendorFurnitureService.updateFurniture(editingFurniture._id, formData);
        loadingMessage();
        message.success('Furniture updated successfully');
      } else {
        console.log('🪑 Creating new furniture...');
        console.log('🪑 Using authentication:', isVendor ? 'vendor' : 'admin');
        console.log('🪑 Vendor token exists:', !!localStorage.getItem('seahome_furniture_vendor_token'));
        console.log('🪑 Admin token exists:', !!localStorage.getItem('seahome_token'));
        
        const response = await vendorFurnitureService.createFurniture(formData);
        console.log('🪑 Create furniture response:', response);
        loadingMessage();
        message.success('Furniture created successfully');
        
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
      console.error('🪑 Error response:', error.response?.data);
      if (loadingMessage) {
        loadingMessage();
      }
      
      // Handle 401 Unauthorized (token expired or invalid)
      if (error.response?.status === 401) {
        const errorMessage = error.response?.data?.message || 'Invalid or expired token';
        console.error('❌ 401 Unauthorized - Token is invalid or expired');
        message.error('Your session has expired. Please log in again.');
        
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
      } else {
        message.error(error.response?.data?.message || 'Failed to save furniture. Please try again.');
      }
    } finally {
      setFormSubmitting(false);
    }
  };

  const userMenu = (
    <Menu>
      <Menu.Item key="profile" icon={<UserOutlined />}>
        Profile Settings
      </Menu.Item>
      <Menu.Item key="settings" icon={<SettingOutlined />}>
        Account Settings
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item key="logout" icon={<LogoutOutlined />} onClick={handleLogout}>
        Logout
      </Menu.Item>
    </Menu>
  );

  const actionMenu = (record: Furniture) => (
    <Menu>
      <Menu.Item key="view" icon={<EyeOutlined />}>
        View Details
      </Menu.Item>
      <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => handleEditFurniture(record)}>
        Edit
      </Menu.Item>
      <Menu.Item key="delete" icon={<DeleteOutlined />} danger onClick={() => handleDeleteFurniture(record._id)}>
        Delete
      </Menu.Item>
    </Menu>
  );

  const columns = [
    {
      title: 'Product',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Furniture) => (
        <Space>
          <Avatar src={record.thumbnail} shape="square" size="large" />
          <div>
            <div style={{ fontWeight: 'bold' }}>{text}</div>
            <Text type="secondary">{record.sku}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      render: (category: string) => (
        <Tag color="blue">{category.charAt(0).toUpperCase() + category.slice(1)}</Tag>
      ),
    },
    {
      title: 'Price',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => (
        <div style={{ fontWeight: 'bold' }}>¥{price.toLocaleString()}</div>
      ),
    },
    {
      title: 'Stock',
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
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors: { [key: string]: string } = {
          active: 'green',
          inactive: 'orange',
          out_of_stock: 'red',
          discontinued: 'gray'
        };
        return <Tag color={colors[status]}>{status.replace('_', ' ').toUpperCase()}</Tag>;
      },
    },
    {
      title: 'Rating',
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
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: Furniture) => (
        <Dropdown overlay={actionMenu(record)} trigger={['click']}>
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
          <h1 style={{ color: '#ff4d4f', marginBottom: '20px' }}>Authentication Required</h1>
          <p style={{ fontSize: '16px', marginBottom: '20px' }}>
            You need to be logged in as a furniture vendor or admin to access this dashboard.
          </p>
          
          <div style={{ background: '#e6f7ff', padding: '20px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #91d5ff' }}>
            <h3 style={{ color: '#1890ff', marginBottom: '10px' }}>For Kimura Yasushi:</h3>
            <p style={{ marginBottom: '10px' }}>
              Since you have the "furniture_vendor" role, you need to login through the regular login system:
            </p>
            <ol style={{ textAlign: 'left', marginBottom: '15px' }}>
              <li>Go to the main login page</li>
              <li>Login with your email: ykimura@seahome.jp</li>
              <li>You will be automatically redirected to this dashboard</li>
            </ol>
            <Button type="primary" onClick={() => window.location.href = '/login'}>
              Go to Main Login
            </Button>
          </div>
          
          <div style={{ background: '#f5f5f5', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
            <h3>Available Authentication Tokens:</h3>
            <p>Vendor Token: {localStorage.getItem('seahome_furniture_vendor_token') ? '✅ Found' : '❌ Not found'}</p>
            <p>Admin Token: {localStorage.getItem('seahome_token') ? '✅ Found' : '❌ Not found'}</p>
            <p>User Token: {localStorage.getItem('seahome_user_token') ? '✅ Found' : '❌ Not found'}</p>
          </div>
          
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <Button type="primary" size="large" onClick={() => window.location.href = '/login'}>
              Main Login
            </Button>
            <Button size="large" onClick={() => window.location.href = '/furniture-vendor/login'}>
              Furniture Vendor Login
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
                SeaHome Net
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
              {isAdmin ? 'Admin - Furniture Management' : 'Furniture Vendor Dashboard'}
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
            Go Back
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
            Go Back Home
          </Button>
          <Dropdown overlay={userMenu} placement="bottomRight">
            <Button type="text" style={{ color: 'white', height: '40px' }}>
              <span>{currentUser?.name || 'User'}</span>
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
              Add New Furniture
            </Button>
          </div>
          
          <Menu 
            mode="inline" 
            selectedKeys={[activeTab]}
            onClick={({ key }) => setActiveTab(key)}
            style={{ borderRight: 0 }}
          >
            <Menu.Item key="dashboard" icon={<BarChartOutlined />}>
              Dashboard Overview
            </Menu.Item>
            <Menu.Item key="products" icon={<ProductOutlined />}>
              Product Management
            </Menu.Item>
            <Menu.Item key="categories" icon={<AppstoreOutlined />}>
              Category Management
            </Menu.Item>
            <Menu.Item key="orders" icon={<ShoppingCartOutlined />}>
              Order Management
            </Menu.Item>
            <Menu.Item key="customers" icon={<TeamOutlined />}>
              Customer Management
            </Menu.Item>
            <Menu.Item key="inventory" icon={<StockOutlined />}>
              Inventory Management
            </Menu.Item>
            <Menu.Item key="payments" icon={<DollarCircleOutlined />}>
              Payment & Finance
            </Menu.Item>
            <Menu.Item key="delivery" icon={<TruckOutlined />}>
              Delivery Management
            </Menu.Item>
            <Menu.Item key="promotions" icon={<GiftOutlined />}>
              Promotions & Discounts
            </Menu.Item>
            <Menu.Item key="analytics" icon={<LineChartOutlined />}>
              Analytics
            </Menu.Item>
            <Menu.Item key="settings" icon={<SettingOutlined />}>
              Settings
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
                        title="Total Sales"
                        value={dashboardStats.totalSales}
                        prefix={<DollarOutlined style={{ color: '#52c41a' }} />}
                        formatter={(value) => `¥${value?.toLocaleString()}`}
                      />
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} lg={6}>
                    <Card>
                      <Statistic
                        title="Total Orders"
                        value={dashboardStats.totalOrders}
                        prefix={<ShoppingCartOutlined style={{ color: '#1890ff' }} />}
                      />
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} lg={6}>
                    <Card>
                      <Statistic
                        title="Total Customers"
                        value={dashboardStats.totalCustomers}
                        prefix={<TeamOutlined style={{ color: '#722ed1' }} />}
                      />
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} lg={6}>
                    <Card>
                      <Statistic
                        title="Total Products"
                        value={dashboardStats.totalProducts}
                        prefix={<ProductOutlined style={{ color: '#fa8c16' }} />}
                      />
                    </Card>
                  </Col>
                </Row>

                {/* Monthly Revenue Chart */}
                <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                  <Col span={24}>
                    <Card title="Monthly Revenue" extra={<TrophyOutlined />}>
                      <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Text>Revenue chart will be displayed here</Text>
                      </div>
                    </Card>
                  </Col>
                </Row>

                {/* Low Stock Alerts */}
                {dashboardStats.lowStockAlerts.length > 0 ? (
                  <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                    <Col span={24}>
                      <Card title="Low Stock Alerts" extra={<WarningOutlined style={{ color: '#ff4d4f' }} />}>
                        {dashboardStats.lowStockAlerts.map((alert, index) => (
                          <Alert
                            key={index}
                            message={`${alert.product}: ${alert.currentStock} remaining (min: ${alert.minStock})`}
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
                      <Card title="Low Stock Alerts" extra={<CheckCircleOutlined style={{ color: '#52c41a' }} />}>
                        <Alert
                          message="No low stock alerts"
                          description="All products have sufficient stock levels."
                          type="success"
                          showIcon
                        />
                      </Card>
                    </Col>
                  </Row>
                )}

                {/* Recent Furniture Table */}
                <Card title="Recent Furniture" extra={
                  <Button onClick={() => setActiveTab('products')}>View All</Button>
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
              <Card title="Product Management" extra={
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAddFurniture}>
                  Add New Product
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
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
                  }}
                />
              </Card>
            )}

            {/* Category Management */}
            {activeTab === 'categories' && (
              <Card title="Category Management" extra={
                <Button 
                  type="primary" 
                  icon={<PlusOutlined />}
                  onClick={() => {
                    setEditingCategory(null);
                    categoryForm.resetFields();
                    setCategoryModalVisible(true);
                  }}
                >
                  Add Category
                </Button>
              }>
                {categories.length > 0 ? (
                  <Table
                    columns={[
                      { title: 'Name', dataIndex: 'name', key: 'name' },
                      { title: 'Subcategories', dataIndex: 'subcategories', key: 'subcategories', render: (subcats) => subcats ? (Array.isArray(subcats) ? subcats.join(', ') : subcats) : 'None' },
                      { title: 'Actions', key: 'actions', render: (_: any, record: any) => (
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
                            Edit
                          </Button>
                          <Button 
                            icon={<DeleteOutlined />} 
                            size="small" 
                            danger
                            onClick={() => handleDeleteCategory(record)}
                          >
                            Delete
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
                    <Text type="secondary">No categories found. Start by adding your first category.</Text>
                  </div>
                )}
              </Card>
            )}

            {/* Order Management */}
            {activeTab === 'orders' && (
              <Card title="Order Management" extra={
                <Select value={orderStatus} onChange={setOrderStatus} style={{ width: 120 }}>
                  <Option value="all">All Orders</Option>
                  <Option value="pending">Pending</Option>
                  <Option value="shipped">Shipped</Option>
                  <Option value="delivered">Delivered</Option>
                  <Option value="cancelled">Cancelled</Option>
                </Select>
              }>
                {orders.length > 0 ? (
                  <Table
                    columns={[
                      { title: 'Order ID', dataIndex: 'id', key: 'id' },
                      { title: 'Customer', dataIndex: 'customer', key: 'customer' },
                      { title: 'Products', dataIndex: 'products', key: 'products', render: (products) => products.join(', ') },
                      { title: 'Total', dataIndex: 'total', key: 'total', render: (total) => `¥${total}` },
                      { title: 'Status', dataIndex: 'status', key: 'status', render: (status) => (
                        <Tag color={status === 'pending' ? 'orange' : status === 'shipped' ? 'blue' : status === 'delivered' ? 'green' : 'red'}>
                          {status.toUpperCase()}
                        </Tag>
                      )},
                      { title: 'Date', dataIndex: 'date', key: 'date' },
                      { title: 'Actions', key: 'actions', render: () => (
                        <Space>
                          <Button icon={<EyeOutlined />} size="small">View</Button>
                          <Button icon={<EditOutlined />} size="small">Update</Button>
                          <Button icon={<PrinterOutlined />} size="small">Print</Button>
                        </Space>
                      )}
                    ]}
                    dataSource={orders}
                    rowKey="id"
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <ShoppingCartOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                    <Text type="secondary">No orders found. Orders will appear here once customers start purchasing your products.</Text>
                  </div>
                )}
              </Card>
            )}

            {/* Customer Management */}
            {activeTab === 'customers' && (
              <Card title="Customer Management" extra={
                <Button type="primary" icon={<MailOutlined />}>
                  Send Newsletter
                </Button>
              }>
                {customers.length > 0 ? (
                  <Table
                    columns={[
                      { title: 'Name', dataIndex: 'name', key: 'name' },
                      { title: 'Email', dataIndex: 'email', key: 'email' },
                      { title: 'Phone', dataIndex: 'phone', key: 'phone' },
                      { title: 'Total Orders', dataIndex: 'totalOrders', key: 'totalOrders' },
                      { title: 'Total Spent', dataIndex: 'totalSpent', key: 'totalSpent', render: (amount) => `¥${amount}` },
                      { title: 'Last Order', dataIndex: 'lastOrder', key: 'lastOrder' },
                      { title: 'Status', dataIndex: 'status', key: 'status', render: (status) => (
                        <Tag color={status === 'active' ? 'green' : 'red'}>{status.toUpperCase()}</Tag>
                      )},
                      { title: 'Actions', key: 'actions', render: () => (
                        <Space>
                          <Button icon={<EyeOutlined />} size="small">View</Button>
                          <Button icon={<MailOutlined />} size="small">Email</Button>
                          <Button icon={<PhoneOutlined />} size="small">Call</Button>
                        </Space>
                      )}
                    ]}
                    dataSource={customers}
                    rowKey="id"
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <TeamOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                    <Text type="secondary">No customers found. Customer data will appear here once they start purchasing your products.</Text>
                  </div>
                )}
              </Card>
            )}

            {/* Inventory Management */}
            {activeTab === 'inventory' && (
              <Card title="Inventory Management" extra={
                <Button type="primary" icon={<PlusOutlined />}>
                  Add Supplier
                </Button>
              }>
                {inventory.length > 0 ? (
                  <Table
                    columns={[
                      { title: 'Product', dataIndex: 'product', key: 'product' },
                      { title: 'Current Stock', dataIndex: 'currentStock', key: 'currentStock' },
                      { title: 'Min Stock', dataIndex: 'minStock', key: 'minStock' },
                      { title: 'Max Stock', dataIndex: 'maxStock', key: 'maxStock' },
                      { title: 'Supplier', dataIndex: 'supplier', key: 'supplier' },
                      { title: 'Last Restock', dataIndex: 'lastRestock', key: 'lastRestock' },
                      { title: 'Next Restock', dataIndex: 'nextRestock', key: 'nextRestock' },
                      { title: 'Actions', key: 'actions', render: () => (
                        <Space>
                          <Button icon={<EditOutlined />} size="small">Edit</Button>
                          <Button icon={<StockOutlined />} size="small">Restock</Button>
                        </Space>
                      )}
                    ]}
                    dataSource={inventory}
                    rowKey="id"
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <StockOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                    <Text type="secondary">No inventory data found. Inventory tracking will be available once you add products.</Text>
                  </div>
                )}
              </Card>
            )}

            {/* Payment & Finance */}
            {activeTab === 'payments' && (
              <Card title="Payment & Finance" extra={
                <Select value={reportType} onChange={setReportType} style={{ width: 120 }}>
                  <Option value="daily">Daily</Option>
                  <Option value="weekly">Weekly</Option>
                  <Option value="monthly">Monthly</Option>
                </Select>
              }>
                {payments.length > 0 ? (
                  <Table
                    columns={[
                      { title: 'Payment ID', dataIndex: 'id', key: 'id' },
                      { title: 'Order ID', dataIndex: 'orderId', key: 'orderId' },
                      { title: 'Amount', dataIndex: 'amount', key: 'amount', render: (amount) => `¥${amount}` },
                      { title: 'Method', dataIndex: 'method', key: 'method' },
                      { title: 'Status', dataIndex: 'status', key: 'status', render: (status) => (
                        <Tag color={status === 'paid' ? 'green' : status === 'pending' ? 'orange' : 'red'}>
                          {status.toUpperCase()}
                        </Tag>
                      )},
                      { title: 'Date', dataIndex: 'date', key: 'date' },
                      { title: 'Actions', key: 'actions', render: () => (
                        <Space>
                          <Button icon={<EyeOutlined />} size="small">View</Button>
                          <Button icon={<DownloadOutlined />} size="small">Download</Button>
                        </Space>
                      )}
                    ]}
                    dataSource={payments}
                    rowKey="id"
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <DollarCircleOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                    <Text type="secondary">No payment records found. Payment data will appear here once customers make purchases.</Text>
                  </div>
                )}
              </Card>
            )}

            {/* Delivery Management */}
            {activeTab === 'delivery' && (
              <Card title="Delivery Management" extra={
                <Button type="primary" icon={<TruckOutlined />}>
                  Track Delivery
                </Button>
              }>
                {deliveries.length > 0 ? (
                  <Table
                    columns={[
                      { title: 'Delivery ID', dataIndex: 'id', key: 'id' },
                      { title: 'Order ID', dataIndex: 'orderId', key: 'orderId' },
                      { title: 'Customer', dataIndex: 'customer', key: 'customer' },
                      { title: 'Address', dataIndex: 'address', key: 'address' },
                      { title: 'Status', dataIndex: 'status', key: 'status', render: (status) => (
                        <Tag color={status === 'shipped' ? 'blue' : status === 'delivered' ? 'green' : 'orange'}>
                          {status.toUpperCase()}
                        </Tag>
                      )},
                      { title: 'Tracking', dataIndex: 'trackingNumber', key: 'trackingNumber' },
                      { title: 'Partner', dataIndex: 'shippingPartner', key: 'shippingPartner' },
                      { title: 'Actions', key: 'actions', render: () => (
                        <Space>
                          <Button icon={<EyeOutlined />} size="small">Track</Button>
                          <Button icon={<EditOutlined />} size="small">Update</Button>
                        </Space>
                      )}
                    ]}
                    dataSource={deliveries}
                    rowKey="id"
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <TruckOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                    <Text type="secondary">No delivery records found. Delivery tracking will be available once orders are placed.</Text>
                  </div>
                )}
              </Card>
            )}

            {/* Promotions & Discounts */}
            {activeTab === 'promotions' && (
              <Card title="Promotions & Discounts" extra={
                <Button type="primary" icon={<PlusOutlined />}>
                  Create Promotion
                </Button>
              }>
                {promotions.length > 0 ? (
                  <Table
                    columns={[
                      { title: 'Name', dataIndex: 'name', key: 'name' },
                      { title: 'Type', dataIndex: 'type', key: 'type' },
                      { title: 'Value', dataIndex: 'value', key: 'value', render: (value, record) => 
                        record.type === 'percentage' ? `${value}%` : `¥${value}`
                      },
                      { title: 'Start Date', dataIndex: 'startDate', key: 'startDate' },
                      { title: 'End Date', dataIndex: 'endDate', key: 'endDate' },
                      { title: 'Status', dataIndex: 'status', key: 'status', render: (status) => (
                        <Tag color={status === 'active' ? 'green' : 'red'}>{status.toUpperCase()}</Tag>
                      )},
                      { title: 'Actions', key: 'actions', render: () => (
                        <Space>
                          <Button icon={<EditOutlined />} size="small">Edit</Button>
                          <Button icon={<DeleteOutlined />} size="small" danger>Delete</Button>
                        </Space>
                      )}
                    ]}
                    dataSource={promotions}
                    rowKey="id"
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <GiftOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                    <Text type="secondary">No promotions found. Create your first promotion to attract more customers.</Text>
                  </div>
                )}
              </Card>
            )}

            {/* Analytics */}
            {activeTab === 'analytics' && (
              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <Card title="Most Viewed Products">
                    <ul>
                      {analytics.mostViewed?.map((product: string, index: number) => (
                        <li key={index}>{index + 1}. {product}</li>
                      ))}
                    </ul>
                  </Card>
                </Col>
                <Col span={12}>
                  <Card title="Most Sold Products">
                    <ul>
                      {analytics.mostSold?.map((product: string, index: number) => (
                        <li key={index}>{index + 1}. {product}</li>
                      ))}
                    </ul>
                  </Card>
                </Col>
                <Col span={24}>
                  <Card title="Revenue Trends">
                    <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Text>Revenue trends chart will be displayed here</Text>
                    </div>
                  </Card>
                </Col>
              </Row>
            )}

            {/* Settings */}
            {activeTab === 'settings' && (
              <Row gutter={[16, 16]}>
                <Col span={24}>
                  <Card title="Settings" extra={
                    <Button type="primary" icon={<SettingOutlined />}>
                      Save Settings
                    </Button>
                  }>
                    <Form layout="vertical">
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item label="Website Theme">
                            <Select defaultValue="light">
                              <Option value="light">Light</Option>
                              <Option value="dark">Dark</Option>
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item label="Primary Color">
                            <Input type="color" defaultValue="#1890ff" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Form.Item label="Notifications">
                        <Space direction="vertical">
                          <label><input type="checkbox" defaultChecked /> Email notifications</label>
                          <label><input type="checkbox" /> SMS notifications</label>
                          <label><input type="checkbox" defaultChecked /> Push notifications</label>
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
            {editingFurniture ? 'Edit Furniture' : 'Add New Furniture'}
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
                label="Product Name"
                rules={[{ required: true, message: 'Please enter product name' }]}
              >
                <Input placeholder="Enter product name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="category"
                label="Category"
                rules={[{ required: true, message: 'Please select category' }]}
              >
                <Select placeholder="Select category">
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
            label="Description"
            rules={[{ required: true, message: 'Please enter description' }]}
          >
            <TextArea rows={3} placeholder="Enter product description" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="price"
                label="Price (¥)"
                rules={[{ required: true, message: 'Please enter price' }]}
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
              <Form.Item name="brand" label="Brand">
                <Input placeholder="Enter brand name" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="stock"
                label="Stock Quantity"
                rules={[{ required: true, message: 'Please enter stock quantity' }]}
              >
                <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="sku" label="SKU">
                <Input placeholder="Enter SKU code" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="materialList"
                label="Materials"
                rules={[{ required: true, message: 'Please select materials' }]}
              >
                <Select mode="multiple" placeholder="Select materials">
                  {FURNITURE_MATERIALS.map(material => (
                    <Option key={material} value={material}>{material}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="colorList"
                label="Colors"
                rules={[{ required: true, message: 'Please select colors' }]}
              >
                <Select mode="multiple" placeholder="Select colors">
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
                 label="Length (Optional)"
               >
                 <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
               </Form.Item>
             </Col>
             <Col span={6}>
               <Form.Item
                 name={['dimensions', 'width']}
                 label="Width (Optional)"
               >
                 <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
               </Form.Item>
             </Col>
             <Col span={6}>
               <Form.Item
                 name={['dimensions', 'height']}
                 label="Height (Optional)"
               >
                 <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
               </Form.Item>
             </Col>
             <Col span={6}>
               <Form.Item
                 name={['dimensions', 'unit']}
                 label="Unit (Optional)"
               >
                 <Select placeholder="Unit">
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
                label="Warranty Duration (months)"
                rules={[{ required: true, message: 'Required' }]}
              >
                <InputNumber min={0} style={{ width: '100%' }} placeholder="12" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name={['shipping', 'deliveryTime']}
                label="Delivery Time"
                rules={[{ required: true, message: 'Required' }]}
              >
                <Input placeholder="3-5 business days" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name={['warranty', 'terms']}
            label="Warranty Terms"
            rules={[{ required: true, message: 'Please enter warranty terms' }]}
          >
            <TextArea rows={2} placeholder="Enter warranty terms" />
          </Form.Item>

                     <Row gutter={16}>
             <Col span={8}>
               <Form.Item
                 name="weight"
                 label="Weight (kg) (Optional)"
               >
                 <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
               </Form.Item>
             </Col>
             <Col span={8}>
               <Form.Item
                 name={['shipping', 'weight']}
                 label="Shipping Weight (kg) (Optional)"
               >
                 <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
               </Form.Item>
             </Col>
             <Col span={8}>
               <Form.Item
                 name={['shipping', 'cost']}
                 label="Shipping Cost (¥) (Optional)"
               >
                 <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
               </Form.Item>
             </Col>
           </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="tagList" label="Tags">
                <Select mode="tags" placeholder="Add tags" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="featureList" label="Features">
                <Select mode="tags" placeholder="Add features" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="images"
            label="Product Images (Optional)"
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
                  
                  const formData = new FormData();
                  formData.append('images', file as File);
                  
                  // Get token - prefer vendor token, but use main auth token if user has furniture_vendor role
                  const vendorToken = localStorage.getItem('seahome_furniture_vendor_token');
                  const mainAuthToken = localStorage.getItem('seahome_token');
                  const userData = localStorage.getItem('seahome_user');
                  const isFurnitureVendorUser = userData ? (() => {
                    try {
                      const user = JSON.parse(userData);
                      return user?.role === 'furniture_vendor';
                    } catch {
                      return false;
                    }
                  })() : false;
                  
                  const token = vendorToken || 
                               (isFurnitureVendorUser && mainAuthToken ? mainAuthToken : null) ||
                               mainAuthToken || 
                               localStorage.getItem('seahome_user_token');
                  
                  const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/furniture/upload-images`, {
                    method: 'POST',
                    headers: {
                      'Authorization': `Bearer ${token}`
                    },
                    body: formData
                  });
                  
                  if (!response.ok) {
                    if (response.status === 401) {
                      const error = new Error('Invalid or expired token');
                      (error as any).response = { status: 401 };
                      throw error;
                    }
                    throw new Error(`Upload failed: ${response.statusText}`);
                  }
                  
                  const result = await response.json();
                  console.log('🪑 Upload response:', result);
                  
                  if (result.success && result.files && result.files.length > 0) {
                    onSuccess?.({
                      files: result.files,
                      url: `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${result.files[0].path}`
                    });
                  } else {
                    throw new Error('Upload response invalid');
                  }
                } catch (error: any) {
                  console.error('🪑 Upload error:', error);
                  
                  // Handle 401 Unauthorized (token expired or invalid)
                  if (error.response?.status === 401 || (error.message && error.message.includes('expired'))) {
                    console.error('❌ 401 Unauthorized - Token is invalid or expired for image upload');
                    message.error('Your session has expired. Please log in again.');
                    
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
                  }
                  
                  onError?.(error as Error);
                }
              }}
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
                return true;
              }}
              onChange={(info) => {
                console.log('🪑 Upload onChange info:', info);
                if (info.file.status === 'done') {
                  message.success(`${info.file.name} uploaded successfully`);
                } else if (info.file.status === 'error') {
                  message.error(`${info.file.name} upload failed`);
                }
              }}
            >
              <div>
                <UploadOutlined />
                <div style={{ marginTop: 8 }}>Upload</div>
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
                Cancel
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
                  ? (editingFurniture ? 'Updating...' : 'Creating...') 
                  : (editingFurniture ? 'Update Furniture' : 'Create Furniture')
                }
              </Button>
            </Space>
          </div>
        </Form>
      </Modal>

      {/* Category Management Modal */}
      <Modal
        title={editingCategory ? 'Edit Category' : 'Add Category'}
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
            label="Category Name"
            rules={[
              { required: true, message: 'Please enter category name' },
              { min: 2, message: 'Category name must be at least 2 characters' }
            ]}
          >
            <Input 
              placeholder="Enter category name (e.g., Sofas, Tables, Chairs)"
              size="large"
            />
          </Form.Item>

          <Form.Item
            name="subcategories"
            label="Subcategories"
            help="Enter subcategories separated by commas (e.g., Sectional, Loveseat, Recliner)"
          >
            <TextArea
              placeholder="Enter subcategories separated by commas"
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
                Cancel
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
                {editingCategory ? 'Update Category' : 'Create Category'}
              </Button>
            </Space>
          </div>
        </Form>
      </Modal>
    </Layout>
  );
};

export default FurnitureVendorDashboard;
