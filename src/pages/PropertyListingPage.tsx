import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { API_BASE_URL } from '../config/api';
import { 
  Layout, 
  Card, 
  Form, 
  Input, 
  Select, 
  InputNumber, 
  Button, 
  Row, 
  Col, 
  Upload, 
  message, 
  Alert, 
  Steps,
  Modal,
  Space,
  Typography,
  Divider,
  Tag,
  Checkbox,
  DatePicker,
  Progress
} from 'antd';
import { 
  UploadOutlined, 
  PlusOutlined, 
  MinusCircleOutlined,
  CheckCircleOutlined,
  FileTextOutlined,
  HomeOutlined,
  BankOutlined
} from '@ant-design/icons';
import { useNavigate, useSearchParams, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import Footer from '../components/Footer';
import apartmentService, { ApartmentData } from '../services/apartmentService';
import userService from '../services/userService';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { BUSINESS_CONSTANTS } from '../constants/business';
import { getApiUrl, setAuthToken } from '../config/environment';

const { Title, Paragraph, Text } = Typography;

const { Content } = Layout;
const { TextArea } = Input;
const { Option } = Select;
const { Step } = Steps;
const { RangePicker } = DatePicker;

interface CompanyInfo {
  companyName: string;
  email: string;
  password: string;
  confirmPassword: string;
  address: string;
  city: string;
  prefecture: string;
  website?: string;
  description?: string;
}

interface StationInfo {
  name: string;
  line?: string;
  distance: number;
  walkingTime?: number;
}

interface Agent {
  _id: string;
  name: string;
  email: string;
  phone?: string;
}

interface RentItem {
  information: string;
  price: number;
}

interface PropertyInfo {
  title: string;
  description: string;
  initialCost: number;
  rent: number;
  maintenanceFee: number;
  keyMoney: number;
  rentDescription: string;
  rentItems: RentItem[];
  initialCostItems: RentItem[];
  propertyType: string;
  layout: string;
  bedrooms: number;
  roomNumbers?: string[];
  visaType: string[];
  propertyOwnerCompany?: string;

  area: number;
  address: string;
  city: string;
  prefecture: string;
  googleMapsUrl: string;
  availableFrom: dayjs.Dayjs | null;
  availableTo: dayjs.Dayjs | null;
  amenities: string[];
  images: any[];
  contactEmail: string;
  additionalDetails?: string;
  agentName?: string;
  agentId?: string;
  stations: StationInfo[];
}

const PropertyListingPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const tp = (key: string, fallback?: string) => t(`listProperty.${key}`, fallback || key);
  const navigate = useNavigate();
  const { companyName } = useParams<{ companyName?: string }>();
  const [searchParams] = useSearchParams();
  const skipCompanyRegistration = searchParams.get('skipCompany') === 'true';
  const { user, isAuthenticated } = useAuth();
  const [companyEmail, setCompanyEmail] = useState<string>('');
  
  const canCreateProperty = isAuthenticated && (user?.role === 'admin' || user?.role === 'company');
  const [currentStep, setCurrentStep] = useState(0);
  
  // Token validation function
  const validateToken = async () => {
    const token = localStorage.getItem('seahome_token');
    if (!token) {
      console.log('❌ No token found');
      return false;
    }
    
    // Check if user is authenticated through AuthContext
    if (!isAuthenticated || !user) {
      console.log('❌ User not authenticated in context');
      return false;
    }
    
    // Check if user has the correct role
    if (user.role !== 'admin' && user.role !== 'company') {
      console.log('❌ User does not have correct role:', user.role);
      return false;
    }
    
    console.log('✅ Token validation successful - user authenticated and has correct role');
    return true;
  };
  
  const [companyForm] = Form.useForm();
  const [propertyForm] = Form.useForm();
  const [uploading, setUploading] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [stations, setStations] = useState<StationInfo[]>([]);
  const [imageFileList, setImageFileList] = useState<any[]>([]);
  const [propertyFormData, setPropertyFormData] = useState<PropertyInfo | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loadingAgents, setLoadingAgents] = useState(false);
  const [showManualCoordinateInput, setShowManualCoordinateInput] = useState(false);
  const [manualCoordinates, setManualCoordinates] = useState<{ latitude: number; longitude: number } | null>(null);

  // Fetch company email if accessed via company-specific URL
  useEffect(() => {
    const fetchCompanyEmail = async () => {
      let emailToUse = '';
      
      if (companyName && user?.role === 'company' && isAuthenticated) {
        try {
          const token = localStorage.getItem('seahome_token');
          const response = await fetch(`${API_BASE_URL}/companies/my-company`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          
          if (response.ok) {
            const data = await response.json();
            if (data.success && data.data?.email) {
              emailToUse = data.data.email;
            }
          }
        } catch (error) {
          console.error('Error fetching company email:', error);
        }
      }
      
      // Fallback to user email if company email not found
      if (!emailToUse && user?.email) {
        emailToUse = user.email;
      }
      
      // Set email state and form value
      if (emailToUse) {
        setCompanyEmail(emailToUse);
        // Set form value immediately
        propertyForm.setFieldsValue({ contactEmail: emailToUse });
        // Clear any existing validation errors for this field
        const fieldError = propertyForm.getFieldError('contactEmail');
        if (fieldError && fieldError.length > 0) {
          propertyForm.setFields([
            {
              name: 'contactEmail',
              errors: []
            }
          ]);
        }
      }
    };
    
    if (isAuthenticated && user) {
      fetchCompanyEmail();
    }
  }, [companyName, user, isAuthenticated, propertyForm]);

    // Cleanup object URLs when component unmounts
  useEffect(() => {
    return () => {
      imageFileList.forEach(file => {
        if (file.url) {
          URL.revokeObjectURL(file.url);
        }
        if (file.thumbUrl) {
          URL.revokeObjectURL(file.thumbUrl);
        }
      });
    };
  }, [imageFileList]);

  // Check authentication status
  useEffect(() => {
    const token = localStorage.getItem('seahome_token');
    const user = localStorage.getItem('seahome_user');
    
    if (!token || !user) {
      console.log('🔍 No authentication found, redirecting to login...');
      // You could redirect to login here or show a login prompt
    } else {
      console.log('✅ Authentication found');
      setAuthChecked(true);
    }
  }, []);

  // Fetch agents when component mounts
  useEffect(() => {
    const fetchAgents = async () => {
      try {
        setLoadingAgents(true);
        const response = await userService.getAgents();
        if (response.success) {
          setAgents(response.data);
        }
      } catch (error) {
        console.error('Error fetching agents:', error);
        message.error(tp('failedLoadAgents', 'Failed to load agents'));
      } finally {
        setLoadingAgents(false);
      }
    };

    if (isAuthenticated) {
      fetchAgents();
    }
  }, [isAuthenticated]);

  // Reset forms when step changes to prevent useForm warnings
  useEffect(() => {
  if (currentStep === 0 && !(skipCompanyRegistration || canCreateProperty)) {
    companyForm.resetFields();
  }

  if (
    (currentStep === 1 && !(skipCompanyRegistration || canCreateProperty)) ||
    (currentStep === 0 && (skipCompanyRegistration || canCreateProperty))
  ) {
    propertyForm.resetFields();
  }
}, [currentStep, skipCompanyRegistration, canCreateProperty, companyForm, propertyForm]);


  const steps = (skipCompanyRegistration || canCreateProperty) ? [
    {
      title: tp('stepProperty', 'Property Details'),
      icon: <HomeOutlined />,
      description: tp('stepPropertyDesc', 'Add property information')
    },
    {
      title: tp('stepReview', 'Review & Submit'),
      icon: <CheckCircleOutlined />,
      description: tp('stepReviewDesc', 'Review and publish')
    }
  ] : [
    {
      title: tp('stepCompany', 'Company Registration'),
      icon: <BankOutlined />,
      description: tp('stepCompanyDesc', 'Register your company')
    },
    {
      title: tp('stepProperty', 'Property Details'),
      icon: <HomeOutlined />,
      description: tp('stepPropertyDesc', 'Add property information')
    },
    {
      title: tp('stepReview', 'Review & Submit'),
      icon: <CheckCircleOutlined />,
      description: tp('stepReviewDesc', 'Review and publish')
    }
  ];

  const prefectures = [
    'Hokkaido', 'Aomori', 'Iwate', 'Miyagi', 'Akita', 'Yamagata', 'Fukushima',
    'Ibaraki', 'Tochigi', 'Gunma', 'Saitama', 'Chiba', 'Tokyo', 'Kanagawa',
    'Niigata', 'Toyama', 'Ishikawa', 'Fukui', 'Yamanashi', 'Nagano', 'Gifu',
    'Shizuoka', 'Aichi', 'Mie', 'Shiga', 'Kyoto', 'Osaka', 'Hyogo', 'Nara',
    'Wakayama', 'Tottori', 'Shimane', 'Okayama', 'Hiroshima', 'Yamaguchi',
    'Tokushima', 'Kagawa', 'Ehime', 'Kochi', 'Fukuoka', 'Saga', 'Nagasaki',
    'Kumamoto', 'Oita', 'Miyazaki', 'Kagoshima', 'Okinawa'
  ];

  const propertyTypes = [
    'Apartment', 'House', 'Condo', 'Studio', 'Loft', 'Penthouse', 
    'Townhouse', 'Villa', 'Guesthouse', 'Hotel', 'Ryokan', 'Minshuku'
  ];

  const layoutTypes = BUSINESS_CONSTANTS.LAYOUTS;
  const amenities = BUSINESS_CONSTANTS.AMENITIES;
  const visaTypes = BUSINESS_CONSTANTS.VISA_TYPES;



  // Handle agent selection and auto-fill contact email
  const handleAgentChange = (agentId: string) => {
    const selectedAgent = agents.find(agent => agent._id === agentId);
    if (selectedAgent) {
      propertyForm.setFieldsValue({
        agentName: selectedAgent.name,
        contactEmail: selectedAgent.email
      });
    }
  };

  const handleCompanySubmit = async (values: CompanyInfo) => {
    try {
      // Company registration logic
      
      // Register the company user
      const response = await fetch(`${getApiUrl('/auth/register')}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: values.email,
          password: values.password,
          name: values.companyName,
          role: 'company',
          // phone removed
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        message.error(errorData.message || tp('failedRegisterCompany', 'Failed to register company account'));
        return;
      }

      // Login the user automatically
      const loginResponse = await fetch(`${getApiUrl('/auth/login')}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: values.email,
          password: values.password,
        }),
      });

      if (!loginResponse.ok) {
        const errorData = await loginResponse.json();
        message.error(errorData.message || tp('failedLoginAfterRegister', 'Failed to login after registration'));
        return;
      }

      const loginData = await loginResponse.json();
      setAuthToken(loginData.token);
      
      message.success(tp('companyCreatedSuccess', 'Company account created and logged in successfully!'));
      setCurrentStep(1);
    } catch (error) {
      console.error('Error registering company:', error);
      message.error(tp('failedRegisterRetry', 'Failed to register company account. Please try again.'));
    }
  };

  const handlePropertySubmit = (values: PropertyInfo) => {
    // Store property form data
    console.log(values)
    // Validate that at least one image is uploaded
    if (!imageFileList || imageFileList.length === 0) {
      message.error(tp('pleaseUploadImage', 'Please upload at least one property image'));
      return;
    }
    
    // Add stations data and images to the form values
    const propertyData = { 
      ...values, 
      stations,
      images: imageFileList.map(file => ({
        name: file.name,
        url: file.url,
        uid: file.uid
      }))
    };
    // Prepare property data with stations and images
    
    // Store the form values in state to ensure they're available in review step
    setPropertyFormData(values);
    setCurrentStep((skipCompanyRegistration || canCreateProperty) ? 1 : 2);
  };

  const handleFinalSubmit = async () => {
    try {
      setUploading(true);
      
      // Check if user is authenticated through AuthContext
      if (!isAuthenticated || !user) {
        message.error(tp('pleaseLoginToCreate', 'Please log in to create a property listing'));
        setUploading(false);
        return;
      }

      // Check if user has the correct role
      if (user.role !== 'admin' && user.role !== 'company') {
        message.error(tp('onlyAdminCompanyShort', 'Only admin and company users can create property listings'));
        setUploading(false);
        return;
      }
      
      // Validate that at least one image is uploaded
      if (!imageFileList || imageFileList.length === 0) {
        message.error(tp('pleaseUploadImage', 'Please upload at least one property image'));
        setUploading(false);
        return;
      }
      
      // Validate the form first using Ant Design's validation
      try {
        await propertyForm.validateFields();
      } catch (validationError) {
        console.error('❌ Form validation failed:', validationError);
        message.error(tp('fillRequiredFields', 'Please fill out all required fields correctly'));
        setUploading(false);
        return;
      }
      
      // Always get fresh form values - merge with existing propertyFormData to preserve stations/images
      const formValues = propertyForm.getFieldsValue();
      const propertyValues = {
        ...propertyFormData,
        ...formValues, // Fresh form values override stored values
        stations: propertyFormData?.stations || stations,
        images: propertyFormData?.images || imageFileList
      };
      
      // Store updated values
      setPropertyFormData(propertyValues);
      
      // Ensure propertyValues is not null
      if (!propertyValues) {
        message.error(tp('fillRequiredPropertyInfo', 'Please fill out all required property information'));
        setUploading(false);
        return;
      }
      
      // Validate required fields - check both form values and stored values
      const requiredFields = ['title', 'propertyType', 'rent', 'layout', 'bedrooms', 'area', 'address'];
      const missingFields = requiredFields.filter(field => {
        const value = propertyValues[field as keyof typeof propertyValues];
        // Check if value is undefined, null, or empty string
        return value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
      });
      
      if (missingFields.length > 0) {
        console.error('❌ Missing required fields:', missingFields);
        console.error('📋 Current form values:', formValues);
        console.error('📋 Stored property data:', propertyFormData);
        message.error(tp('fillRequiredFieldsNamed', 'Please fill out all required fields: {{fields}}').replace('{{fields}}', missingFields.join(', ')));
        setUploading(false);
        return;
      }
      
      // Log property values for debugging
      console.log('📋 Property Values:', {
        title: propertyValues.title,
        description: propertyValues.description,
        type: propertyValues.propertyType,
        rent: propertyValues.rent,
        layout: propertyValues.layout,
        bedrooms: propertyValues.bedrooms,
        area: propertyValues.area,
        address: propertyValues.address
      });
      
      // Extract coordinates from Google Maps URL if available, or use manual coordinates
      let coordinates: { latitude: number; longitude: number } | null = null;
      
      // First check if manual coordinates are available
      if (manualCoordinates) {
        coordinates = manualCoordinates;
        console.log('✅ Using manual coordinates:', coordinates);
      } else if (propertyValues.googleMapsUrl) {
        coordinates = await extractCoordinatesFromGoogleMaps(propertyValues.googleMapsUrl);
        if (coordinates) {
          console.log('✅ Extracted coordinates from Google Maps URL:', coordinates);
        } else {
          console.log('⚠️ Could not extract coordinates from Google Maps URL');
        }
      }
      
      // Skip if no coordinates are available
      if (!coordinates) {
        console.log('❌ No coordinates available for property location');
        // Show a more helpful error message with options
        message.error(tp('coordsExtractFailed', 'Could not extract coordinates from the Google Maps URL. Please try a different URL format or provide coordinates manually using the manual input option below.'));
        
        // Show manual coordinate input modal
        setShowManualCoordinateInput(true);
        return;
      }

      // Validate all image files before submission
      const maxSizeMB = 4.9;
      const maxSizeBytes = maxSizeMB * 1024 * 1024;
      const invalidFiles: string[] = [];
      
      imageFileList.forEach((file) => {
        if (file.originFileObj) {
          const fileSizeMB = file.originFileObj.size / 1024 / 1024;
          if (file.originFileObj.size > maxSizeBytes) {
            invalidFiles.push(`${file.name} (${fileSizeMB.toFixed(2)}MB)`);
          }
        }
      });
      
      if (invalidFiles.length > 0) {
        message.error(
          `The following images are too large (max ${maxSizeMB}MB per file): ${invalidFiles.join(', ')}. Please remove or compress these images before submitting.`,
          10
        );
        return;
      }

      // Convert form data to API format
      console.log('📝 Property Values before creating apartment:', {
        additionalDetails: propertyValues.additionalDetails,
        hasAdditionalDetails: !!propertyValues.additionalDetails,
        additionalDetailsLength: propertyValues.additionalDetails?.length
      });
      
      // For company users, ensure property is associated with company, not agent
      // Only send agentId if user is admin or if explicitly needed
      // For company users, the backend will use user.id (company ID) if agentId is not provided
      const shouldSendAgentId = user?.role === 'admin' || (user?.role === 'company' && propertyValues.agentId);
      
      const apartmentData: ApartmentData = {
         title: propertyValues.title,
  description: propertyValues.description || propertyValues.title || tp('noDescriptionProvided', 'No description provided'),
  type: propertyValues.propertyType,
  rent: propertyValues.rent,
  deposit: propertyValues.initialCost || 0,
  keyMoney: propertyValues.keyMoney || 0,
  maintenanceFee: propertyValues.maintenanceFee || 0,
  area: propertyValues.area,  
  layout: propertyValues.layout,
  bedrooms: propertyValues.bedrooms, 
  availableFrom: propertyValues.availableFrom 
  ? propertyValues.availableFrom.toISOString()
  : new Date().toISOString(),
  propertyAddress: propertyValues.address, 
  furnished: propertyValues.amenities?.includes('Furnished') || false,
  visaFriendly: true,
  petFriendly: false,
  noGuarantor: false,
  location: `${propertyValues.address}${propertyValues.city ? `, ${propertyValues.city}` : ''}${propertyValues.prefecture ? `, ${propertyValues.prefecture}` : ''}`,
  latitude: coordinates?.latitude,
  longitude: coordinates?.longitude,
  images: imageFileList.map(file => file.originFileObj).filter(Boolean) as File[],
  rentItems: propertyValues.rentItems || [],
  initialCostItems: propertyValues.initialCostItems || [],
  nearbyStations: stations.map(s => ({
    name: s.name,
    line: s.line || tp('trainStationFallback', 'Train Station'),
    distanceKm: s.distance || 0,
    walkingMinutes: s.walkingTime || 0
  })),
  additionalDetails: propertyValues.additionalDetails?.trim() || '',
  roomNumbers: propertyValues.roomNumbers || [],
  amenities: propertyValues.amenities || [],
  visaType: propertyValues.visaType || [],
  // For company users: don't send agentId so backend uses company ID (user.id)
      // For admin users: send agentId if provided
      ...(shouldSendAgentId && propertyValues.agentId ? { agentId: propertyValues.agentId } : {}),
  agentName: propertyValues.agentName || user?.name || '',
  contactEmail: propertyValues.contactEmail || user?.email || '',
  googleMapsUrl: propertyValues.googleMapsUrl,
  propertyOwnerCompany: propertyValues.propertyOwnerCompany
      };
      
      // Send apartment data to API
      const response = await apartmentService.createApartment(apartmentData);
      
      if (response.success) {
        // Apartment saved successfully
        
        // Send message to properties page to refresh
        window.postMessage({
          type: 'NEW_APARTMENT_ADDED',
          apartmentData: response.data
        }, '*');
        
        // Also store in localStorage as fallback
        localStorage.setItem('pendingNewApartment', JSON.stringify(response.data));
        
        message.success(tp('propertyListedSuccess', 'Property listed successfully and saved to database!'));
        setSuccessModalVisible(true);
        
        // Check if user came from admin dashboard
        const fromAdmin = window.location.pathname.includes('/admin') || 
                         document.referrer.includes('/admin') ||
                         localStorage.getItem('fromAdminDashboard') === 'true';
        
        // Clear the flag
        localStorage.removeItem('fromAdminDashboard');
        
        // Redirect to admin dashboard if came from there, otherwise to properties page
        setTimeout(() => {
          if (fromAdmin) {
            navigate('/admin');
          } else {
            navigate('/properties');
          }
        }, 3000);
      } else {
        message.error(tp('failedSaveProperty', 'Failed to save property to database'));
      }
      
    } catch (error: any) {
      console.error('❌ Error saving apartment:', error);
      console.error('📊 Error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
        errors: error.response?.data?.errors
      });
      
      // Log full error response for debugging
      if (error.response?.data) {
        console.error('📋 Full error response:', JSON.stringify(error.response.data, null, 2));
        console.error('❌ Server error details:', error.response.data);
      }
      
      // Handle specific authentication errors
      if (error.response?.status === 401) {
        message.error(tp('sessionExpired', 'Your session has expired. Please log in again.'));
        // Don't clear localStorage immediately, let the user try again
        return;
      }
      
      // Handle file size errors specifically
      if (error.response?.data?.message?.includes('File too large') || 
          error.response?.data?.message?.includes('File size exceeds') ||
          error.response?.data?.code === 'LIMIT_FILE_SIZE') {
        message.error(tp('imagesTooLarge', 'One or more images are too large. Maximum file size is 4.9MB per image. Please compress or resize your images before uploading.'), 10);
        setUploading(false);
        return;
      }
      
      // Handle validation errors
      if (error.response?.status === 400) {
        const errorData = error.response?.data;
        console.error('❌ Validation error details:', errorData);
        
        // Use the error message from backend if available
        if (errorData?.message) {
          message.error(errorData.message, 8);
          setUploading(false);
          return;
        }
        
        if (errorData?.errors && Array.isArray(errorData.errors) && errorData.errors.length > 0) {
          const errorMessages = errorData.errors.map((e: string) => e).join(', ');
          console.error('❌ Validation errors:', errorMessages);
          message.error(`${tp('fillRequiredFields', 'Please fill out all required fields correctly')}: ${errorMessages}`);
        } else if (errorData?.message?.includes('images')) {
          message.error(errorData.message || tp('failedListProperty', 'Failed to list property. Please try again.'));
        } else if (errorData?.message) {
          console.error('❌ Error message:', errorData.message);
          message.error(errorData.message || tp('fillRequiredFields', 'Please fill out all required fields correctly'));
        } else {
          console.error('❌ Unknown validation error');
          message.error(tp('checkFormData', 'Please check your form data and try again. Check console for details.'));
        }
        return;
      }
      
      // Handle other specific errors
      if (error.response?.status === 403) {
        message.error(tp('accessDeniedCreate', 'Access denied. You do not have permission to create property listings.'));
        return;
      }
      
      // Handle 500 errors with more detail
      if (error.response?.status === 500) {
        const errorData = error.response?.data;
        const errorMessage = errorData?.error || errorData?.message || error.message || tp('serverError', 'Server error occurred. Please check the console for details.');
        console.error('❌ Server error details:', errorData);
        message.error(errorMessage);
        return;
      }
      
      const errorMessage = error.response?.data?.message || error.message || tp('failedListProperty', 'Failed to list property. Please try again.');
      message.error(errorMessage);
    } finally {
      setUploading(false);
    }
  };

  const handleAddStation = () => {
    if (stations.length >= 4) {
      message.warning(tp('maxStations', 'Maximum 4 stations allowed'));
      return;
    }
    setStations([...stations, { name: '', line: '', distance: 0, walkingTime: 0 }]);
  };

  const handleRemoveStation = (index: number) => {
    setStations(stations.filter((_, i) => i !== index));
  };

  const handleStationChange = (index: number, field: 'name' | 'line' | 'distance' | 'walkingTime', value: string | number) => {
    const newStations = [...stations];
    newStations[index] = { ...newStations[index], [field]: value };
    setStations(newStations);
  };

  // Function to extract address from Google Maps URL
  const extractAddressFromGoogleMaps = (url: string) => {
    try {
      // Handle different Google Maps URL formats
      let address = '';
      
      if (url.includes('maps.google.com') || url.includes('google.com/maps')) {
        // Extract from URL parameters
        const urlObj = new URL(url);
        const query = urlObj.searchParams.get('q') || urlObj.searchParams.get('address');
        
        if (query) {
          address = decodeURIComponent(query);
        } else {
          // Try to extract from path
          const pathParts = urlObj.pathname.split('/');
          const placeIndex = pathParts.findIndex(part => part === 'place');
          if (placeIndex !== -1 && pathParts[placeIndex + 1]) {
            address = decodeURIComponent(pathParts[placeIndex + 1].replace(/\+/g, ' '));
          }
        }
      }
      
      return address;
    } catch (error) {
      console.error('Error extracting address from Google Maps URL:', error);
      return '';
    }
  };

  // Function to resolve short URLs (like maps.app.goo.gl) to get the actual Google Maps URL
  const resolveShortUrl = async (url: string): Promise<string> => {
    try {
      if (url.includes('maps.app.goo.gl') || url.includes('goo.gl/maps')) {
        console.log('🔗 Attempting to resolve short URL:', url);
        
        // Try to resolve using a CORS proxy or direct method
        try {
          // First try: Use a CORS proxy (you can replace this with your own proxy)
          const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
          const response = await fetch(proxyUrl);
          const data = await response.json();
          
          if (data.contents) {
            // Extract the final URL from the response
            const finalUrl = data.contents;
            console.log('✅ Resolved URL via proxy:', finalUrl);
            return finalUrl;
          }
        } catch (proxyError) {
          console.log('⚠️ Proxy resolution failed, trying alternative method');
        }
        
        // Fallback: Try to extract coordinates directly from short URL patterns
        // Some short URLs contain encoded coordinate information
        const shortUrlPatterns = [
          // Pattern for maps.app.goo.gl with coordinates
          /maps\.app\.goo\.gl\/[^\/]+\/([^\/]+)/,
          // Pattern for goo.gl/maps with coordinates  
          /goo\.gl\/maps\/([^\/]+)/
        ];
        
        for (const pattern of shortUrlPatterns) {
          const match = url.match(pattern);
          if (match) {
            console.log('🔍 Found short URL pattern, attempting direct extraction');
            // For now, return the original URL and let the coordinate extraction handle it
            return url;
          }
        }
        
        console.log('⚠️ Could not resolve short URL, using original');
        return url;
      }
      return url;
    } catch (error) {
      console.error('❌ Error resolving short URL:', error);
      return url;
    }
  };

  // Function to extract coordinates from Google Maps URL
  const extractCoordinatesFromGoogleMaps = async (url: string): Promise<{ latitude: number; longitude: number } | null> => {
    try {
      console.log('🗺️ Extracting coordinates from URL:', url);
      
      // Check for various Google Maps URL formats
      const isGoogleMapsUrl = url.includes('maps.google.com') || 
                             url.includes('google.com/maps') || 
                             url.includes('maps.app.goo.gl') ||
                             url.includes('goo.gl/maps') ||
                             url.includes('maps.google.co.jp');
      
      if (!isGoogleMapsUrl) {
        console.log('❌ URL does not contain Google Maps domain');
        return null;
      }

      // Resolve short URLs first
      const resolvedUrl = await resolveShortUrl(url);
      const urlObj = new URL(resolvedUrl);
      
      // Method 1: Check for @lat,lng,zoom format in URL (most common)
      const atMatch = resolvedUrl.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/);
      if (atMatch) {
        const coords = {
          latitude: parseFloat(atMatch[1]),
          longitude: parseFloat(atMatch[2])
        };
        console.log('✅ Found coordinates via @ format:', coords);
        return coords;
      }
      
      // Method 2: Check for ll parameter
      const ll = urlObj.searchParams.get('ll');
      if (ll) {
        const [lat, lng] = ll.split(',');
        if (lat && lng) {
          const coords = {
            latitude: parseFloat(lat),
            longitude: parseFloat(lng)
          };
          console.log('✅ Found coordinates via ll parameter:', coords);
          return coords;
        }
      }
      
      // Method 3: Check for center parameter
      const center = urlObj.searchParams.get('center');
      if (center) {
        const [lat, lng] = center.split(',');
        if (lat && lng) {
          const coords = {
            latitude: parseFloat(lat),
            longitude: parseFloat(lng)
          };
          console.log('✅ Found coordinates via center parameter:', coords);
          return coords;
        }
      }
      
      // Method 4: Check for query parameter with coordinates
      const query = urlObj.searchParams.get('q');
      if (query) {
        const coordMatch = query.match(/(-?\d+\.?\d*),(-?\d+\.?\d*)/);
        if (coordMatch) {
          const coords = {
            latitude: parseFloat(coordMatch[1]),
            longitude: parseFloat(coordMatch[2])
          };
          console.log('✅ Found coordinates via query parameter:', coords);
          return coords;
        }
      }
      
      // Method 5: Check for coordinates in the resolved URL path
      const pathCoordMatch = resolvedUrl.match(/(-?\d+\.?\d*),(-?\d+\.?\d*)/);
      if (pathCoordMatch) {
        const coords = {
          latitude: parseFloat(pathCoordMatch[1]),
          longitude: parseFloat(pathCoordMatch[2])
        };
        console.log('✅ Found coordinates in URL path:', coords);
        return coords;
      }
      
      // Method 5: Check for place_id and try to extract from URL path
      const placeIdMatch = url.match(/place\/([^\/]+)/);
      if (placeIdMatch) {
        console.log('📍 Found place ID, but coordinates extraction not implemented for place IDs');
        return null;
      }
      
      console.log('❌ No coordinates found in URL');
      return null;
    } catch (error) {
      console.error('❌ Error extracting coordinates from Google Maps URL:', error);
      return null;
    }
  };

  // Function to parse address components
  const parseAddressComponents = (address: string) => {
    const components = {
      address: '',
      city: '',
      prefecture: ''
    };

    if (!address) return components;

    // Remove postal code from the beginning if present
    let cleanAddress = address.replace(/^\d{3}-?\d{4}\s*/, '');
    
    // Split address by commas and clean up
    const parts = cleanAddress.split(',').map(part => part.trim()).filter(part => part.length > 0);
    
    // Handle different address formats
    if (parts.length >= 1) {
      // First part is usually the street address
      components.address = parts[0];
    }
    
    if (parts.length >= 2) {
      // Second part is usually the city
      components.city = parts[1];
    }
    
    if (parts.length >= 3) {
      // Third part is usually the prefecture
      components.prefecture = parts[2];
    }
    
    // Postal code intentionally ignored

    // Clean up prefecture names (remove common suffixes)
    if (components.prefecture) {
      components.prefecture = components.prefecture
        .replace(/\s*Prefecture\s*$/i, '')
        .replace(/\s*都\s*$/, '')
        .replace(/\s*道\s*$/, '')
        .replace(/\s*府\s*$/, '')
        .replace(/\s*県\s*$/, '');
    }

    // Clean up city names (remove common suffixes)
    if (components.city) {
      components.city = components.city
        .replace(/\s*City\s*$/i, '')
        .replace(/\s*市\s*$/, '')
        .replace(/\s*区\s*$/, '')
        .replace(/\s*町\s*$/, '')
        .replace(/\s*村\s*$/, '');
    }

    return components;
  };

  // Function to handle Google Maps URL change
  const handleGoogleMapsUrlChange = async (url: string) => {
    const extractedAddress = extractAddressFromGoogleMaps(url);
    const extractedCoords = await extractCoordinatesFromGoogleMaps(url);
    
    if (extractedAddress) {
      const addressComponents = parseAddressComponents(extractedAddress);
      
      // Update form fields
      const formUpdates: any = {
        address: addressComponents.address
      };
      
      // If coordinates were extracted, also update them
      if (extractedCoords) {
        formUpdates.latitude = extractedCoords.latitude;
        formUpdates.longitude = extractedCoords.longitude;
        console.log('✅ Extracted coordinates from Google Maps URL:', extractedCoords);
      }
      
      propertyForm.setFieldsValue(formUpdates);
      
      if (extractedCoords) {
        message.success(tp('addressAndCoordsExtracted', 'Address and coordinates extracted from Google Maps URL!'));
      } else {
        message.success(tp('addressExtracted', 'Address extracted from Google Maps URL!'));
      }
    } else if (extractedCoords) {
      // Even if no address was extracted, update coordinates
      propertyForm.setFieldsValue({
        latitude: extractedCoords.latitude,
        longitude: extractedCoords.longitude
      });
      message.success(tp('coordsExtracted', 'Coordinates extracted from Google Maps URL!'));
    }
  };


  const renderCompanyForm = () => {
    // Only render if we need company registration
    if (skipCompanyRegistration || canCreateProperty) {
      return null;
    }
    
    return (
      <Card title={tp('companyRegistration', 'Company Registration')} style={{ marginBottom: 24 }}>
        <Alert
          message={tp('companyAccountCreation', 'Company Account Creation')}
          description={tp('companyAccountDesc', "By listing your property, we'll automatically create a company account for you. You can use these credentials to log in and manage your listings in the future.")}
          type="info"
          showIcon
          style={{ marginBottom: 24 }}
        />
        
        <Form
          form={companyForm}
          layout="vertical"
          onFinish={handleCompanySubmit}
        >
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="companyName"
              label={tp('companyName', 'Company Name')}
              rules={[{ required: true, message: tp('companyNameRequired', 'Please enter company name') }]}
            >
              <Input placeholder={tp('companyNamePlaceholder', 'Enter your company name')} size="large" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="email"
              label={tp('emailAddress', 'Email Address')}
              rules={[
                { required: true, message: tp('emailRequired', 'Please enter email address') },
                { type: 'email', message: tp('emailInvalid', 'Please enter a valid email') }
              ]}
            >
              <Input placeholder={tp('emailPlaceholder', 'Enter company email')} size="large" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item label={tp('roomNumbersOptional', 'Room Numbers (optional)')}>
          <div style={{ marginBottom: 8 }}>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              {tp('roomNumbersHint', 'Add up to 15 room numbers (e.g., 101, 402, 5A)')}
            </Text>
          </div>
          <Form.List name="roomNumbers">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Row gutter={16} key={key} style={{ marginBottom: 12, alignItems: 'center' }}>
                    <Col xs={24} md={20}>
                      <Form.Item
                        {...restField}
                        name={name}
                        style={{ marginBottom: 0 }}
                        rules={[{ required: true, message: tp('roomNumberRequired', 'Please enter room number') }]}
                      >
                        <Input placeholder={tp('roomNumberPlaceholder', 'Enter room number (e.g., 101)')} size="large" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={4}>
                      <Button 
                        type="text" 
                        danger 
                        icon={<MinusCircleOutlined />} 
                        onClick={() => remove(name)}
                        size="large"
                        style={{ marginTop: 4 }}
                      />
                    </Col>
                  </Row>
                ))}
                {fields.length < 15 && (
                  <Form.Item>
                    <Button 
                      type="dashed" 
                      onClick={() => add()} 
                      block 
                      icon={<PlusOutlined />}
                      size="large"
                    >
                      {tp('addRoomNumber', 'Add Room Number')}
                    </Button>
                  </Form.Item>
                )}
              </>
            )}
          </Form.List>
        </Form.Item>

        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="password"
              label={tp('password', 'Password')}
              rules={[
                { required: true, message: tp('passwordRequired', 'Please enter password') },
                { min: 8, message: tp('passwordMin', 'Password must be at least 8 characters') }
              ]}
            >
              <Input.Password placeholder={tp('passwordPlaceholder', 'Create a password')} size="large" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="confirmPassword"
              label={tp('confirmPassword', 'Confirm Password')}
              rules={[
                { required: true, message: tp('confirmPasswordRequired', 'Please confirm password') },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error(tp('passwordsNotMatch', 'Passwords do not match')));
                  },
                }),
              ]}
            >
              <Input.Password placeholder={tp('confirmPasswordPlaceholder', 'Confirm password')} size="large" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="website"
              label={tp('websiteOptional', 'Website (Optional)')}
            >
              <Input placeholder={tp('websitePlaceholder', 'Enter company website')} size="large" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="address"
          label={tp('address', 'Address')}
          rules={[{ required: true, message: tp('addressRequired', 'Please enter address') }]}
        >
          <Input placeholder={tp('addressPlaceholder', 'Enter company address')} size="large" />
        </Form.Item>

        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="city"
              label={tp('city', 'City')}
              rules={[{ required: true, message: tp('cityRequired', 'Please enter city') }]}
            >
              <Input placeholder={tp('cityPlaceholder', 'Enter city')} size="large" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="prefecture"
              label={tp('prefecture', 'Prefecture')}
              rules={[{ required: true, message: tp('prefectureRequired', 'Please select prefecture') }]}
            >
              <Select placeholder={tp('prefecturePlaceholder', 'Select prefecture')} size="large">
                {prefectures.map(pref => (
                  <Option key={pref} value={pref}>{tp(`prefectures.${pref}`, pref)}</Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="description"
          label={tp('companyDescriptionOptional', 'Company Description (Optional)')}
        >
          <TextArea 
            rows={4} 
            placeholder={tp('companyDescriptionPlaceholder', 'Tell us about your company...')}
          />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" size="large" block>
            {tp('continueToProperty', 'Continue to Property Details')}
          </Button>
        </Form.Item>
      </Form>
    </Card>
    );
  };

  const renderPropertyForm = () => {
    // Check if user has permission to create properties
    if (!canCreateProperty) {
      return (
        <Card title={tp('propertyInformation', 'Property Information')} style={{ marginBottom: 24 }}>
          <Alert
            message={tp('accessDenied', 'Access Denied')}
            description={tp('accessDeniedDesc', 'Only admin and company users can create property listings. Please contact an administrator to upgrade your account.')}
            type="error"
            showIcon
          />
        </Card>
      );
    }

    return (
      <Card title={tp('propertyInformation', 'Property Information')} style={{ marginBottom: 24 }}>
        <Form
          form={propertyForm}
          layout="vertical"
          onFinish={handlePropertySubmit}
        >
        <Row gutter={16}>
          <Col xs={24} md={16}>
            <Form.Item
              name="title"
              label={tp('propertyTitle', 'Property Title')}
              rules={[{ required: true, message: tp('propertyTitleRequired', 'Please enter property title') }]}
            >
              <Input placeholder={tp('propertyTitlePlaceholder', 'Enter property title')} size="large" />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item
              name="propertyType"
              label={tp('propertyType', 'Property Type')}
              rules={[{ required: true, message: tp('propertyTypeRequired', 'Please select property type') }]}
            >
              <Select placeholder={tp('propertyTypePlaceholder', 'Select type')} size="large">
                {propertyTypes.map(type => (
                  <Option key={type} value={type}>{type}</Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="propertyOwnerCompany"
          label={tp('propertyOwnerCompany', 'Property Owner Company')}
          rules={[{ required: true, message: tp('propertyOwnerCompanyRequired', 'Please select property owner company') }]}
        >
                    <Select placeholder={tp('propertyOwnerCompanyPlaceholder', 'Select Property Owner Company')} size="large">
            {['Seahome', 'Leopalace21', 'Apaman-shop', 'United', 'Eiburu', 'Village House', 'Other'].map((company) => (
              <Option key={company} value={company}>
                {tp(`ownerCompanies.${company}`, company)}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          name="visaType"
          label={tp('visaTypesAccepted', 'Visa Types Accepted')}
          rules={[{ required: true, message: tp('visaTypesRequired', 'Please select at least one visa type') }]}
        >
          <Select
            mode="multiple"
            placeholder={tp('visaTypesPlaceholder', 'Select visa types')}
            size="large"
            style={{ width: '100%' }}
            optionLabelProp="label"
          >
            {visaTypes.map(type => (
              <Option key={type} value={type} label={tp(`visaTypes.${type}`, type)}>
                {tp(`visaTypes.${type}`, type)}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="initialCost"
              label={tp('initialCostYen', 'Initial Cost (Japanese Yen)')}
              rules={[{ required: true, message: tp('initialCostRequired', 'Please enter initial cost') }]}
            >
              <InputNumber 
                min={0} 
                placeholder="0" 
                style={{ width: '100%' }} 
                size="large"
                formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="rent"
              label={tp('rentYen', 'Rent (Japanese Yen)')}
              rules={[{ required: true, message: tp('rentRequired', 'Please enter rent amount') }]}
            >
              <InputNumber 
                min={0} 
                placeholder="0" 
                style={{ width: '100%' }} 
                size="large"
                formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="maintenanceFee"
              label={tp('maintenanceFeeYen', 'Maintenance Fee (Japanese Yen)')}
              rules={[{ required: false, message: tp('maintenanceFeeRequired', 'Please enter maintenance fee') }]}
            >
              <InputNumber 
                min={0} 
                placeholder="0" 
                style={{ width: '100%' }} 
                size="large"
                formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="keyMoney"
              label={tp('keyMoneyYen', 'Key Money (Japanese Yen)')}
              rules={[{ required: false, message: tp('keyMoneyRequired', 'Please enter key money amount') }]}
            >
              <InputNumber 
                min={0} 
                placeholder="0" 
                style={{ width: '100%' }} 
                size="large"
                formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          label={tp('rentDescription', 'Rent Description')}
          required
          rules={[
            {
              validator: async (_, value) => {
                const rentItems = propertyForm.getFieldValue('rentItems') || [];
                if (!rentItems || rentItems.length === 0) {
                  throw new Error(tp('addAtLeastOneRentItem', 'Please add at least one rent item'));
                }
              }
            }
          ]}
        >
          <div style={{ marginBottom: 16 }}>
            <Text type="secondary" style={{ fontSize: '12px', marginBottom: 8, display: 'block' }}>
              Add up to 10 items that are included in the rent with their prices
            </Text>
          </div>
          
          <Form.List name="rentItems">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Row gutter={16} key={key} style={{ marginBottom: 16, alignItems: 'center' }}>
                    <Col xs={24} md={16}>
                      <Form.Item
                        {...restField}
                        name={[name, 'information']}
                        rules={[{ required: true, message: tp('enterInformation', 'Please enter information') }]}
                        style={{ marginBottom: 0 }}
                      >
                        <Input 
                          placeholder={tp('rentItemPlaceholder', 'e.g., Electricity, Water, Internet, etc.')}
                          size="large"
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={6}>
                      <Form.Item
                        {...restField}
                        name={[name, 'price']}
                        rules={[{ required: true, message: tp('enterPrice', 'Please enter price') }]}
                        style={{ marginBottom: 0 }}
                      >
                        <InputNumber 
                          placeholder={tp('pricePlaceholder', '¥0')}
                          style={{ width: '100%' }} 
                          size="large"
                          formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                          parser={(value: string | undefined) => value ? value.replace(/¥\s?|(,*)/g, '') : ''}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={2}>
                      <Button 
                        type="text" 
                        danger 
                        icon={<MinusCircleOutlined />} 
                        onClick={() => remove(name)}
                        size="large"
                        style={{ marginTop: 4 }}
                      />
                    </Col>
                  </Row>
                ))}
                
                {fields.length < 10 && (
                  <Form.Item>
                    <Button 
                      type="dashed" 
                      onClick={() => add()} 
                      block 
                      icon={<PlusOutlined />}
                      size="large"
                    >
                      {tp('addRentItem', 'Add Rent Item')}
                    </Button>
                  </Form.Item>
                )}
              </>
            )}
          </Form.List>
        </Form.Item>

        <Form.Item
          label={tp('initialCostDescription', 'Initial Cost Description')}
          required
          rules={[
            {
              validator: async (_, value) => {
                const initialCostItems = propertyForm.getFieldValue('initialCostItems') || [];
                if (!initialCostItems || initialCostItems.length === 0) {
                  throw new Error(tp('addAtLeastOneInitialCostItem', 'Please add at least one initial cost item'));
                }
              }
            }
          ]}
        >
          <div style={{ marginBottom: 16 }}>
            <Text type="secondary" style={{ fontSize: '12px', marginBottom: 8, display: 'block' }}>
              Add up to 10 items that are included in the initial cost with their prices
            </Text>
          </div>
          
          <Form.List name="initialCostItems">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Row gutter={16} key={key} style={{ marginBottom: 16, alignItems: 'center' }}>
                    <Col xs={24} md={16}>
                      <Form.Item
                        {...restField}
                        name={[name, 'information']}
                        rules={[{ required: true, message: tp('enterInformation', 'Please enter information') }]}
                        style={{ marginBottom: 0 }}
                      >
                        <Input 
                          placeholder={tp('initialCostItemPlaceholder', 'e.g., Deposit, Key Money, Agency Fee, etc.')}
                          size="large"
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={6}>
                      <Form.Item
                        {...restField}
                        name={[name, 'price']}
                        rules={[{ required: true, message: tp('enterPrice', 'Please enter price') }]}
                        style={{ marginBottom: 0 }}
                      >
                        <InputNumber 
                          placeholder={tp('pricePlaceholder', '¥0')}
                          style={{ width: '100%' }} 
                          size="large"
                          formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                          parser={(value: string | undefined) => value ? value.replace(/¥\s?|(,*)/g, '') : ''}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={2}>
                      <Button 
                        type="text" 
                        danger 
                        icon={<MinusCircleOutlined />} 
                        onClick={() => remove(name)}
                        size="large"
                        style={{ marginTop: 4 }}
                      />
                    </Col>
                  </Row>
                ))}
                
                {fields.length < 10 && (
                  <Form.Item>
                    <Button 
                      type="dashed" 
                      onClick={() => add()} 
                      block 
                      icon={<PlusOutlined />}
                      size="large"
                    >
                      {tp('addInitialCostItem', 'Add Initial Cost Item')}
                    </Button>
                  </Form.Item>
                )}
              </>
            )}
          </Form.List>
        </Form.Item>

                 <Row gutter={16}>
           <Col xs={24} md={6}>
             <Form.Item
               name="layout"
               label={tp('layout', 'Layout')}
               rules={[{ required: true, message: tp('layoutRequired', 'Please select layout') }]}
             >
               <Select placeholder={tp('layoutPlaceholder', 'Select layout')} size="large">
                 {layoutTypes.map(layout => (
                   <Option key={layout} value={layout}>{layout}</Option>
                 ))}
               </Select>
             </Form.Item>
           </Col>
           <Col xs={24} md={6}>
             <Form.Item
               name="bedrooms"
               label={tp('bedrooms', 'Bedrooms')}
               rules={[{ required: true, message: tp('bedroomsRequired', 'Please enter number of bedrooms') }]}
             >
               <InputNumber 
                 min={0} 
                 max={20} 
                 placeholder="0" 
                 style={{ width: '100%' }} 
                 size="large"
               />
             </Form.Item>
           </Col>
           
           <Col xs={24} md={6}>
             <Form.Item
               name="area"
               label={tp('areaSqm', 'Area (sqm)')}
               rules={[{ required: true, message: tp('areaRequired', 'Please enter area') }]}
             >
               <InputNumber 
                 min={1} 
                 placeholder="0" 
                 style={{ width: '100%' }} 
                 size="large"
               />
             </Form.Item>
           </Col>
         </Row>

                 <Row gutter={16}>
           <Col xs={24} md={12}>
             <Form.Item
               name="availableFrom"
               label={tp('availableFrom', 'Available From')}
               rules={[{ required: true, message: tp('availableFromRequired', 'Please select available date') }]}
             >
               <DatePicker 
                 placeholder={tp('selectDate', 'Select date')} 
                 style={{ width: '100%' }} 
                 size="large"
               />
             </Form.Item>
           </Col>
           <Col xs={24} md={12}>
             <Form.Item
               name="availableTo"
               label={tp('availableToOptional', 'Available To (Optional)')}
             >
               <DatePicker 
                 placeholder={tp('selectDate', 'Select date')} 
                 style={{ width: '100%' }} 
                 size="large"
               />
             </Form.Item>
           </Col>
         </Row>

                 <Form.Item
           name="address"
           label={tp('propertyAddress', 'Property Address')}
           rules={[{ required: true, message: tp('propertyAddressRequired', 'Please enter property address') }]}
         >
           <Input 
              placeholder={tp('propertyAddressPlaceholder', 'Enter property address')} 
              size="large"
            />
         </Form.Item>

        {/* Postal Code field removed */}

                                   <Form.Item
            name="googleMapsUrl"
            label={tp('googleMapsUrl', 'Google Maps URL')}
            rules={[
              { required: true, message: tp('googleMapsUrlRequired', 'Please enter Google Maps URL') },
              { type: 'url', message: tp('validUrlRequired', 'Please enter a valid URL') }
            ]}
          >
            <div>
              <Input 
                placeholder={tp('googleMapsPlaceholder', 'https://maps.google.com/...')} 
                size="large"
                addonBefore="🗺️"
                onBlur={async (e) => {
                  const url = e.target.value;
                  if (url && (url.includes('maps.google.com') || url.includes('google.com/maps') || url.includes('maps.app.goo.gl') || url.includes('goo.gl/maps'))) {
                    await handleGoogleMapsUrlChange(url);
                  }
                }}
                onPressEnter={async (e) => {
                  const url = (e.target as HTMLInputElement).value;
                  if (url && (url.includes('maps.google.com') || url.includes('google.com/maps') || url.includes('maps.app.goo.gl') || url.includes('goo.gl/maps'))) {
                    await handleGoogleMapsUrlChange(url);
                  }
                }}
              />
              <div style={{ marginTop: 4, fontSize: '12px', color: '#666' }}>
                {tp('googleMapsTip', 'Tip: Paste a Google Maps URL and press Enter or click outside to automatically fill the address field below')}
              </div>
              <div style={{ marginTop: 8 }}>
                <Button 
                  type="dashed" 
                  size="small"
                  onClick={() => setShowManualCoordinateInput(true)}
                  style={{ fontSize: '12px' }}
                >
                  {tp('enterCoordinatesManually', 'Enter Coordinates Manually')}
                </Button>
              </div>
            </div>
          </Form.Item>

        <Form.Item label={tp('nearbyStations', 'Nearby Stations')}>
          <div style={{ marginBottom: 16 }}>
            <Text type="secondary">
              {tp('stationsHint', 'Add up to 4 nearby train stations with walking distance (in minutes)')}
            </Text>
          </div>
          
          {stations.map((station, index) => (
            <Card 
              key={index} 
              size="small" 
              style={{ marginBottom: 12 }}
              extra={
                <Button 
                  type="text" 
                  danger 
                  size="small"
                  onClick={() => handleRemoveStation(index)}
                >{tp('remove', 'Remove')}</Button>
              }
            >
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item
                    label={t('requestPanel.stationName')}
                    style={{ marginBottom: 8 }}
                  >
                    <Input
                      placeholder={t('requestPanel.stationNameExample')}
                      value={station.name}
                      onChange={(e) => handleStationChange(index, 'name', e.target.value)}
                      size="large"
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label={t('requestPanel.trainLineOptional')}
                    style={{ marginBottom: 8 }}
                  >
                    <Input
                      placeholder={t('requestPanel.trainLinePlaceholder')}
                      value={station.line}
                      onChange={(e) => handleStationChange(index, 'line', e.target.value)}
                      size="large"
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item
                    label={t('requestPanel.distanceKm')}
                    style={{ marginBottom: 8 }}
                  >
                    <InputNumber
                      placeholder={t('requestPanel.distancePlaceholder')}
                      min={0}
                      step={0.1}
                      value={station.distance}
                      onChange={(value) => handleStationChange(index, 'distance', value || 0)}
                      style={{ width: '100%' }}
                      size="large"
                      addonAfter={t('requestPanel.km')}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label={t('requestPanel.walkingTimeMinutes')}
                    style={{ marginBottom: 8 }}
                  >
                    <InputNumber
                      placeholder={t('requestPanel.walkingTimePlaceholder')}
                      min={0}
                      max={120}
                      value={station.walkingTime}
                      onChange={(value) => handleStationChange(index, 'walkingTime', value || 0)}
                      style={{ width: '100%' }}
                      size="large"
                      addonAfter={t('requestPanel.min')}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          ))}
          
          {stations.length < 4 && (
            <Button 
              type="dashed" 
              onClick={handleAddStation}
              icon={<PlusOutlined />}
              style={{ width: '100%', marginTop: 8 }}
            >
              {t('requestPanel.addStation')}
            </Button>
          )}
        </Form.Item>

        <Form.Item
          name="amenities"
          label={tp('amenities', 'Amenities')}
        >
          <Checkbox.Group
            options={amenities.map((amenity) => ({
              label: tp(`amenitiesList.${amenity}`, amenity),
              value: amenity,
            }))}
          />
        </Form.Item>

        <Divider orientation="left">{tp('additionalDetailsOptional', 'Additional Details')}</Divider>
        
        <Form.Item
          name="additionalDetails"
          label={tp('additionalDetailsOptional', 'Additional Details (Optional)')}
          tooltip={tp('additionalDetailsTooltip', "Add any additional information about the property that doesn't fit into the above fields")}
        >
          <TextArea
            rows={6}
            placeholder={tp('additionalDetailsPlaceholder', 'Enter any additional details about the property, such as special features, nearby attractions, building rules, etc.')}
            showCount
            maxLength={2000}
            size="large"
          />
        </Form.Item>

        <Form.Item
          name="images"
          label={tp('propertyImages', 'Property Images (Up to 15 images)')}
          rules={[
            {
              validator: (_, value) => {
                if (!imageFileList || imageFileList.length === 0) {
                  return Promise.reject(new Error(tp('imagesRequired', 'Please upload at least one property image')));
                }
                if (imageFileList.length > 15) {
                  return Promise.reject(new Error(tp('imagesMax', 'Maximum 15 images allowed')));
                }
                return Promise.resolve();
              }
            }
          ]}
        >
          <Upload
            listType="picture-card"
            fileList={imageFileList}
            itemRender={(originNode, file, fileList, { remove, download }) => (
              <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                <img
                  src={file.url || file.thumbUrl}
                  alt={file.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    borderRadius: '6px'
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: '4px',
                    right: '4px',
                    background: 'rgba(0,0,0,0.6)',
                    borderRadius: '50%',
                    width: '20px',
                    height: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: 'white',
                    fontSize: '12px'
                  }}
                  onClick={() => remove()}
                >
                  ×
                </div>
              </div>
            )}
            beforeUpload={(file) => {
              const isImage = file.type.startsWith('image/');
              if (!isImage) {
                message.error(tp('onlyImageFiles', 'You can only upload image files!'));
                return false;
              }
              
              // Strict file size check: 4.9MB to account for any encoding overhead
              const maxSizeMB = 4.9;
              const fileSizeMB = file.size / 1024 / 1024;
              if (fileSizeMB > maxSizeMB) {
                message.error(tp('imageTooLargeNamed', 'Image "{{name}}" is too large ({{size}}MB). Maximum size is {{max}}MB per image. Please compress or resize the image.').replace('{{name}}', file.name).replace('{{size}}', fileSizeMB.toFixed(2)).replace('{{max}}', String(maxSizeMB)));
                return false;
              }
              
              if (imageFileList.length >= 15) {
                message.warning(tp('maxImagesWarning', 'Maximum 15 images allowed. Only the first 15 will be saved.'));
                return false;
              }
              
              // Create file object with proper preview
              const newFile = {
                uid: file.uid || `file-${Date.now()}-${Math.random()}`,
                name: file.name,
                status: 'done',
                url: URL.createObjectURL(file),
                originFileObj: file,
                thumbUrl: URL.createObjectURL(file) // Add thumbUrl for preview
              };
              
              setImageFileList(prev => [...prev, newFile]);
              return false; // Prevent auto upload
            }}
            onChange={(info) => {
              const { fileList } = info;
              
              // Process each file to ensure proper preview
              const processedFileList = fileList.map(file => {
                if (file.originFileObj && !file.url) {
                  return {
                    ...file,
                    url: URL.createObjectURL(file.originFileObj),
                    thumbUrl: URL.createObjectURL(file.originFileObj)
                  };
                }
                return file;
              });
              
              // Limit to 15 images
              const limitedFileList = processedFileList.slice(0, 15);
              setImageFileList(limitedFileList);
              
              if (fileList.length > 15) {
                message.warning(tp('maxImagesWarning', 'Maximum 15 images allowed. Only the first 15 will be saved.'));
              }
            }}
            onRemove={(file) => {
              // Clean up object URLs before removing
              if (file.url && file.url.startsWith('blob:')) {
                URL.revokeObjectURL(file.url);
              }
              if (file.thumbUrl && file.thumbUrl.startsWith('blob:')) {
                URL.revokeObjectURL(file.thumbUrl);
              }
              setImageFileList(prev => prev.filter(img => img.uid !== file.uid));
            }}
            multiple
            accept="image/*"
            maxCount={15}
          >
            {imageFileList.length < 15 && (
              <div>
                <PlusOutlined />
                <div style={{ marginTop: 8 }}>{tp('upload', 'Upload')}</div>
                <div style={{ fontSize: '12px', color: '#999', marginTop: 4 }}>
                  {tp('max15Images', 'Max 15 images')}
                </div>
              </div>
            )}
          </Upload>
          <div style={{ marginTop: 8, fontSize: '12px', color: '#666' }}>
            {tp('imagesUploadHint', 'Upload up to 15 high-quality images of your property. Supported formats: JPG, PNG, GIF. Max file size: 4.9MB per image (to ensure successful upload).')}
          </div>
          {imageFileList.length > 0 && (
            <div style={{ marginTop: 8, fontSize: '12px', color: '#52c41a' }}>
              {tp('imagesUploaded', '{{count}} image(s) uploaded successfully').replace('{{count}}', String(imageFileList.length))}
            </div>
          )}
        </Form.Item>

                 <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="contactEmail"
              label={tp('contactEmail', 'Contact Email')}
              rules={[
                { required: true, message: tp('contactEmailRequired', 'Please enter contact email') },
                { type: 'email', message: tp('emailInvalid', 'Please enter a valid email') }
              ]}
            >
              <Input 
                placeholder={companyEmail || user?.email || tp('contactEmailPlaceholder', 'Contact email will be auto-filled')} 
                size="large" 
                disabled 
              />
            </Form.Item>
          </Col>
        </Row>

         {/* Only show agent selection for admin users */}
         {user?.role === 'admin' && (
           <>
             <Form.Item
               name="agentId"
               label={tp('selectAgent', 'Select Agent')}
               rules={[{ required: true, message: tp('selectAgentRequired', 'Please select an agent') }]}
             >
               <Select
                 placeholder={tp('selectAgentPlaceholder', 'Select an agent')}
                 size="large"
                 loading={loadingAgents}
                 onChange={handleAgentChange}
                 showSearch
                 filterOption={(input, option) =>
                   (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                 }
               >
                 {agents.map(agent => (
                   <Option key={agent._id} value={agent._id}>
                     {agent.name} ({agent.email})
                   </Option>
                 ))}
               </Select>
             </Form.Item>

             <Form.Item
               name="agentName"
               label={tp('agentName', 'Agent Name')}
               rules={[{ required: true, message: tp('agentNameRequired', 'Please enter agent name') }]}
             >
               <Input placeholder={tp('agentNamePlaceholder', 'Agent name will be auto-filled')} size="large" disabled />
             </Form.Item>
           </>
         )}
         
         {/* For company users, show a read-only field indicating the company */}
         {user?.role === 'company' && (
           <Form.Item
             label={tp('company', 'Company')}
           >
             <Input 
               value={user?.name || tp('yourCompany', 'Your Company')} 
               size="large" 
               disabled 
               style={{ backgroundColor: '#f5f5f5' }}
             />
           </Form.Item>
         )}

        <Form.Item>
          <Space>
            <Button onClick={() => setCurrentStep(0)} size="large">
              {tp('back', 'Back')}
            </Button>
            <Button type="primary" htmlType="submit" size="large">
              {tp('reviewAndSubmit', 'Review & Submit')}
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
    );
  };

  const renderReviewStep = () => (
    <Card title={tp('propertyDetails', 'Property Details')} style={{ marginBottom: 24 }}>
      <Alert
        message={tp('readyToPublish', 'Ready to Publish')}
        description={tp('readyToPublishDesc', 'Please review all information before submitting. Your property will be published immediately after submission.')}
        type="success"
        showIcon
        style={{ marginBottom: 24 }}
      />

      <Row gutter={24}>
        {!(skipCompanyRegistration || canCreateProperty) && (
          <Col xs={24} md={12}>
            <Card title={tp('companyInformation', 'Company Information')} size="small" style={{ marginBottom: 16 }}>
              <p><strong>{tp('company', 'Company')}:</strong> {companyForm.getFieldValue('companyName')}</p>
              <p><strong>{tp('emailAddress', 'Email')}:</strong> {companyForm.getFieldValue('email')}</p>
              {/* Phone removed from company info */}
              <p><strong>{tp('address', 'Address')}:</strong> {companyForm.getFieldValue('address')}</p>
              <p><strong>{tp('city', 'City')}:</strong> {companyForm.getFieldValue('city')}</p>
              <p><strong>{tp('prefecture', 'Prefecture')}:</strong> {companyForm.getFieldValue('prefecture')}</p>
            </Card>
          </Col>
        )}
        <Col xs={24} md={(skipCompanyRegistration || canCreateProperty) ? 24 : 12}>
          <Card title={tp('propertyInformation', 'Property Information')} size="small" style={{ marginBottom: 16 }}>
              <p><strong>{tp('titleLabel', 'Title')}:</strong> {propertyFormData?.title || propertyForm.getFieldValue('title')}</p>
              <p><strong>{tp('typeLabel', 'Type')}:</strong> {propertyFormData?.propertyType || propertyForm.getFieldValue('propertyType')}</p>
              <div><strong>{tp('visaTypesAccepted', 'Visa Types Accepted')}:</strong> 
                {(propertyFormData?.visaType || propertyForm.getFieldValue('visaType') || []).length > 0 ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                    {(propertyFormData?.visaType || propertyForm.getFieldValue('visaType') || []).map((visa: string, idx: number) => (
                      <Tag key={idx} color="blue">{visa}</Tag>
                    ))}
                  </div>
                ) : (
                  <span style={{ color: '#999' }}>{tp('noneSelected', 'None selected')}</span>
                )}
              </div>
              <p><strong>{tp('layout', 'Layout')}:</strong> {propertyFormData?.layout || propertyForm.getFieldValue('layout')}</p>
                             <p><strong>{tp('initialCostYen', 'Initial Cost')}:</strong> ¥{(propertyFormData?.initialCost || propertyForm.getFieldValue('initialCost'))?.toLocaleString()}</p>
               {(propertyFormData?.initialCostItems || propertyForm.getFieldValue('initialCostItems') || []).length > 0 && (
                 <div>
                   <p><strong>{tp('initialCostDescription', 'Initial Cost Items')}:</strong></p>
                   <div style={{ marginLeft: '16px' }}>
                     {(propertyFormData?.initialCostItems || propertyForm.getFieldValue('initialCostItems') || []).map((item: RentItem, index: number) => (
                       <div key={index} style={{ 
                         display: 'flex', 
                         justifyContent: 'space-between', 
                         alignItems: 'center',
                         padding: '4px 0',
                         borderBottom: index < (propertyFormData?.initialCostItems || propertyForm.getFieldValue('initialCostItems') || []).length - 1 ? '1px solid #f0f0f0' : 'none'
                       }}>
                         <span>{item.information}</span>
                         <span style={{ fontWeight: 'bold', color: '#1890ff' }}>¥{item.price?.toLocaleString()}</span>
                       </div>
                     ))}
                   </div>
                 </div>
               )}
               <p><strong>{tp('rentYen', 'Rent')}:</strong> ¥{(propertyFormData?.rent || propertyForm.getFieldValue('rent'))?.toLocaleString()}</p>
               <p><strong>{tp('maintenanceFeeYen', 'Maintenance Fee')}:</strong> ¥{(propertyFormData?.maintenanceFee || propertyForm.getFieldValue('maintenanceFee') || 0)?.toLocaleString()}</p>
               <p><strong>{tp('keyMoneyYen', 'Key Money')}:</strong> ¥{(propertyFormData?.keyMoney || propertyForm.getFieldValue('keyMoney') || 0)?.toLocaleString()}</p>
              {(propertyFormData?.rentItems || propertyForm.getFieldValue('rentItems') || []).length > 0 && (
                <div>
                  <p><strong>{tp('rentDescription', 'Rent Items')}:</strong></p>
                  <div style={{ marginLeft: '16px' }}>
                    {(propertyFormData?.rentItems || propertyForm.getFieldValue('rentItems') || []).map((item: RentItem, index: number) => (
                      <div key={index} style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        padding: '4px 0',
                        borderBottom: index < (propertyFormData?.rentItems || propertyForm.getFieldValue('rentItems') || []).length - 1 ? '1px solid #f0f0f0' : 'none'
                      }}>
                        <span>{item.information}</span>
                        <span style={{ fontWeight: 'bold', color: '#1890ff' }}>¥{item.price?.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
                             <p><strong>{tp('bedrooms', 'Bedrooms')}:</strong> {propertyFormData?.bedrooms || propertyForm.getFieldValue('bedrooms')}</p>
               <p><strong>{tp('areaSqm', 'Area')}:</strong> {propertyFormData?.area || propertyForm.getFieldValue('area')} sqm</p>
                             <p><strong>{tp('address', 'Address')}:</strong> {propertyFormData?.address || propertyForm.getFieldValue('address')}</p>
                <p><strong>{tp('googleMapsUrl', 'Google Maps')}:</strong> <a href={propertyFormData?.googleMapsUrl || propertyForm.getFieldValue('googleMapsUrl')} target="_blank" rel="noopener noreferrer">{tp('viewOnMap', 'View on Map')}</a></p>
               {(propertyFormData?.roomNumbers || propertyForm.getFieldValue('roomNumbers') || []).length > 0 && (
                 <div>
                   <p><strong>{tp('roomNumbersOptional', 'Room Numbers')}:</strong></p>
                   <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                     {(propertyFormData?.roomNumbers || propertyForm.getFieldValue('roomNumbers') || []).map((room: string, idx: number) => (
                       <Tag key={idx}>{room}</Tag>
                     ))}
                   </div>
                 </div>
               )}
                <p><strong>{tp('contactEmail', 'Contact Email')}:</strong> {propertyFormData?.contactEmail || propertyForm.getFieldValue('contactEmail')}</p>
                <p><strong>{tp('agentName', 'Agent Name')}:</strong> {propertyFormData?.agentName || propertyForm.getFieldValue('agentName')}</p>
              {stations.length > 0 && (
                <div>
                  <p><strong>{tp('nearbyStations', 'Nearby Stations')}:</strong></p>
                  <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
                    {stations.map((station, index) => (
                      <li key={index}>
                        {station.name} - {station.distance} min walk
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {imageFileList.length > 0 && (
                <div>
                  <p><strong>{tp('propertyImagesCount', 'Property Images ({{count}} uploaded)').replace('{{count}}', String(imageFileList.length))}:</strong></p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
                    {imageFileList.map((file, index) => (
                      <div key={file.uid} style={{ width: '80px', height: '80px', position: 'relative' }}>
                        <img 
                          src={file.url} 
                          alt={file.name}
                          style={{ 
                            width: '100%', 
                            height: '100%', 
                            objectFit: 'cover',
                            borderRadius: '4px'
                          }} 
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </Card>
        </Col>
      </Row>

      <Form.Item>
        <Space>
          <Button onClick={() => setCurrentStep((skipCompanyRegistration || canCreateProperty) ? 0 : 1)} size="large">
            Back
          </Button>
          <Button 
            type="primary" 
            size="large" 
            loading={uploading}
            onClick={handleFinalSubmit}
          >
            {uploading ? tp('publishing', 'Publishing...') : tp('publishProperty', 'Publish Property')}
          </Button>
        </Space>
      </Form.Item>
    </Card>
  );

  // Show login prompt if not authenticated
  if (!isAuthenticated) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
        <Content style={{ padding: '24px' }}>
          <div style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center' }}>
            <Card>
              <Title level={2} style={{ color: '#1890ff', marginBottom: 16 }}>
                Authentication Required
              </Title>
              <Paragraph>
                {tp('loginRequiredListing', 'You need to be logged in to create property listings. Please log in with a company or admin account.')}
              </Paragraph>
              <Alert
                message={tp('loginInstructions', 'Login Instructions')}
                description={tp('loginInstructionsDesc', 'Open your browser console (F12) and run the login script to authenticate with test credentials.')}
                type="info"
                showIcon
                style={{ marginBottom: 16 }}
              />
              <Button 
                type="primary" 
                size="large"
                onClick={() => {
                  // Copy login script to clipboard
                  const script = "// Copy and paste this in your browser console:\n" +
"async function testLogin() {\n" +
"  try {\n" +
"    const response = await fetch('" + API_BASE_URL + "/auth/login', {\n" +
"      method: 'POST',\n" +
"      headers: { 'Content-Type': 'application/json' },\n" +
"      body: JSON.stringify({\n" +
"        email: 'company@test.com',\n" +
"        password: 'password123'\n" +
"      })\n" +
"    });\n" +
"    const data = await response.json();\n" +
"    if (data.success && data.token) {\n" +
"      localStorage.setItem('seahome_token', data.token);\n" +
"      localStorage.setItem('seahome_user', JSON.stringify({\n" +
"        id: '688b3cbd0067788a46dfbf20',\n" +
"        name: 'Test Company',\n" +
"        email: 'company@test.com',\n" +
"        role: 'company'\n" +
"      }));\n" +
"      window.location.reload();\n" +
"    }\n" +
"  } catch (error) {\n" +
"    console.error('Login error:', error);\n" +
"  }\n" +
"}\n" +
"testLogin();";
                  navigator.clipboard.writeText(script);
                  message.success(tp('loginInstructionsDesc', 'Open your browser console (F12) and run the login script to authenticate with test credentials.'));
                }}
              >
                Copy Login Script
              </Button>
            </Card>
          </div>
        </Content>
      </Layout>
    );
  }

  return (
    <React.Fragment>
      <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      <Content style={{ padding: '24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }} key={i18n.language}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <Title level={2} style={{ color: '#1890ff', marginBottom: 8 }}>
              {(skipCompanyRegistration || canCreateProperty) ? tp('titleApartment', 'List Your Apartment') : tp('title', 'List Your Property on SeaHome Net')}
            </Title>
            <Text type="secondary">
              {(skipCompanyRegistration || canCreateProperty)
                ? tp('subtitleApartment', 'Add your apartment to our listings and start receiving inquiries')
                : tp('subtitle', 'Join thousands of property owners in Japan and reach millions of potential tenants')
              }
            </Text>
            {isAuthenticated && (
              <Alert
                message={tp('loggedInAs', 'You are logged in as {{role}}').replace('{{role}}', user?.role || 'user')}
                description={user?.role === 'admin' || user?.role === 'company' 
                  ? tp('canProceed', 'You can proceed directly to listing your property.')
                  : tp('onlyAdminCompany', 'Only admin and company users can create property listings.')
                }
                type={user?.role === 'admin' || user?.role === 'company' ? "success" : "warning"}
                showIcon
                style={{ marginTop: 16 }}
              />
            )}
          </div>

          <Steps
            current={currentStep}
            items={steps}
            style={{ marginBottom: 32 }}
          />

          {currentStep === 0 && !(skipCompanyRegistration || canCreateProperty) && (
            <div key="company-form">
              {renderCompanyForm()}
            </div>
          )}
          {currentStep === 1 && !(skipCompanyRegistration || canCreateProperty) && (
            <div key="property-form">
              {renderPropertyForm()}
            </div>
          )}
          {currentStep === 2 && !(skipCompanyRegistration || canCreateProperty) && (
            <div key="review-step">
              {renderReviewStep()}
            </div>
          )}
          {currentStep === 0 && (skipCompanyRegistration || canCreateProperty) && (
            <div key="property-form-skip">
              {renderPropertyForm()}
            </div>
          )}
          {currentStep === 1 && (skipCompanyRegistration || canCreateProperty) && (
            <div key="review-step-skip">
              {renderReviewStep()}
            </div>
          )}

          <Modal
            title={tp('successTitle', 'Success!')}
            open={successModalVisible}
            footer={null}
            closable={false}
            centered
          >
            <div style={{ textAlign: 'center' }}>
              <CheckCircleOutlined style={{ fontSize: 64, color: '#52c41a', marginBottom: 16 }} />
              <Title level={3}>{tp('listedSuccessfully', 'Property Listed Successfully!')}</Title>
              <Paragraph>
                {(skipCompanyRegistration || canCreateProperty)
                  ? tp('publishedOnly', 'Your property has been published on SeaHome Net.')
                  : tp('publishedWithAccount', "Your property has been published on SeaHome Net. We've created a company account for you.")
                }
              </Paragraph>
              <Progress percent={100} status="success" />
              <Paragraph>
                {(skipCompanyRegistration || canCreateProperty)
                  ? tp('redirectingApartments', 'Redirecting to apartments dashboard...')
                  : tp('redirectingCompany', 'Redirecting to your company dashboard...')
                }
              </Paragraph>
            </div>
          </Modal>

          {/* Manual Coordinate Input Modal */}
          <Modal
            title={tp('coordsModalTitle', 'Enter Coordinates Manually')}
            open={showManualCoordinateInput}
            onCancel={() => setShowManualCoordinateInput(false)}
            onOk={() => {
              if (manualCoordinates) {
                setShowManualCoordinateInput(false);
                // Retry the form submission with manual coordinates
                handleFinalSubmit();
              } else {
                message.error(tp('enterValidCoordinates', 'Please enter valid coordinates'));
              }
            }}
            okText={tp('useTheseCoordinates', 'Use These Coordinates')}
            cancelText={tp('cancel', 'Cancel')}
            centered
          >
            <div style={{ padding: '20px 0' }}>
              <Paragraph>
                Could not automatically extract coordinates from the Google Maps URL. 
                Please enter the coordinates manually:
              </Paragraph>
              
              <Row gutter={16}>
                <Col span={12}>
                  <div style={{ marginBottom: '8px' }}>
                    <Text strong>{tp('latitude', 'Latitude')}</Text>
                  </div>
                  <Input
                    placeholder={tp('latitudePlaceholder', 'e.g., 35.6762')}
                    type="number"
                    step="any"
                    value={manualCoordinates?.latitude || ''}
                    onChange={(e) => {
                      const lat = parseFloat(e.target.value);
                      setManualCoordinates(prev => ({
                        latitude: lat,
                        longitude: prev?.longitude || 0
                      }));
                    }}
                  />
                </Col>
                <Col span={12}>
                  <div style={{ marginBottom: '8px' }}>
                    <Text strong>{tp('longitude', 'Longitude')}</Text>
                  </div>
                  <Input
                    placeholder={tp('longitudePlaceholder', 'e.g., 139.6503')}
                    type="number"
                    step="any"
                    value={manualCoordinates?.longitude || ''}
                    onChange={(e) => {
                      const lng = parseFloat(e.target.value);
                      setManualCoordinates(prev => ({
                        latitude: prev?.latitude || 0,
                        longitude: lng
                      }));
                    }}
                  />
                </Col>
              </Row>
              
              <div style={{ marginTop: '16px', padding: '12px', background: '#f5f5f5', borderRadius: '6px' }}>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  💡 <strong>{tp('coordsHowTo', 'How to get coordinates:')}</strong><br/>
                  {tp('coordsStep1', '1. Open Google Maps and search for your property location')}<br/>
                  {tp('coordsStep2', '2. Right-click on the exact location and select "What\'s here?"')}<br/>
                  {tp('coordsStep3', '3. Copy the coordinates that appear in the search box')}
                </Text>
              </div>
            </div>
          </Modal>
        </div>
      </Content>
      </Layout>
      
      <Footer />
    </React.Fragment>
  );
};

export default PropertyListingPage; 