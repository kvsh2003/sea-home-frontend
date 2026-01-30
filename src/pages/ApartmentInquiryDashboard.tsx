import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Layout, 
  Row, 
  Col, 
  Card, 
  Table, 
  Button, 
  Space, 
  Typography, 
  Tag, 
  Input, 
  Select, 
  Modal, 
  Form, 
  Upload, 
  Progress, 
  Badge, 
  Avatar, 
  List, 
  Divider,
  Tabs,
  Tooltip,
  Popconfirm,
  message,
  DatePicker,
  Rate,
  Drawer,
  Timeline,
  Statistic,
  Dropdown,
  Menu,
  Alert
} from 'antd';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { 
  HomeOutlined, 
  UserOutlined, 
  MessageOutlined, 
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  ImportOutlined,
  ExportOutlined,
  MailOutlined,
  PhoneOutlined,
  CalendarOutlined,
  StarOutlined,
  CheckCircleOutlined,
  CheckOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  FilterOutlined,
  ReloadOutlined,
  DownloadOutlined,
  UploadOutlined,
  SendOutlined,
  HistoryOutlined,
  BarChartOutlined,
  DollarOutlined,
  EnvironmentOutlined,
  UserAddOutlined,
  FlagOutlined,
  MergeCellsOutlined,
  FileTextOutlined,
  PlayCircleOutlined,
  QuestionCircleOutlined,
  SafetyOutlined,
  GlobalOutlined
} from '@ant-design/icons';
import apartmentService from '../services/apartmentService';
import propertyRequestService from '../services/propertyRequestService';
import appointmentService, { Appointment } from '../services/appointmentService';
import visitRequestService, { VisitRequest } from '../services/visitRequestService';
import housingRequestService from '../services/housingRequestService';

import { useAuth } from '../contexts/AuthContext';
import { API_BASE_URL } from '../config/api';
import { getApiUrl, getAuthToken, getUserData } from '../config/environment';

const { Title, Text, Paragraph } = Typography;
const { Header, Content, Sider } = Layout;
const { Option } = Select;
const { TextArea } = Input;
const { RangePicker } = DatePicker;

interface PropertyRequest {
  _id: string;
  customerId?: string;
  customerName: string;
  customerEmail: string;
  customerUserId?: string; // Customer User ID (for agent-submitted requests)
  seahomeEmail?: string; // SeaHome Net email address
  requestDate: string;
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled' | 'assigned';
  rentBudget: string | number;
  initialCost: string | number;
  residents: string;
  moveInDate: string;
  layout: string;
  japaneseLevel: string;
  visaType: string;
  city: string;
  stationName?: string;
  station?: string;
  numberOfPersons?: string;
  hasChildrenUnder10?: string;
  additionalNotes?: string;
  countryCode?: string;
  phoneNumber?: string;
  whatsappAvailable?: boolean;
  assignedAgent?: string | { _id: string; name: string; email?: string };
  assignedAgentName?: string;
  assignedCompany?: string;
  createdByAgent?: string | { _id: string; name: string; email?: string };
  createdBy?: string;
  createdByEmail?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  notes?: string;
  source?: 'homepage' | 'phone' | 'email' | 'chat' | 'referral';
  responseMessage?: string;
  createdAt: string;
  updatedAt: string;
}

interface Communication {
  id: string;
  type: 'email' | 'sms' | 'phone' | 'note';
  content: string;
  timestamp: string;
  agent: string;
  status: 'sent' | 'delivered' | 'read' | 'failed';
}

const ApartmentInquiryDashboard: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [propertyRequests, setPropertyRequests] = useState<PropertyRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [directMonthFilter, setDirectMonthFilter] = useState<string>('all'); // 1-12 or 'all'
  const [directYearFilter, setDirectYearFilter] = useState<string>('all'); // YYYY or 'all'
  const [selectedRequest, setSelectedRequest] = useState<PropertyRequest | null>(null);
  const [requestDrawerVisible, setRequestDrawerVisible] = useState(false);
  
  // Update active tab when URL query parameter changes
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab === 'agent-property-requests') {
      setActiveTab('agent-property-requests');
    } else if (tab && tab !== activeTab) {
      setActiveTab(tab);
    }
  }, [location.search]);

  // Load data on component mount
  useEffect(() => {
    console.log('🔄 Loading Apartment Inquiry Dashboard data...');
    console.log('🔐 Auth state:', { isAuthenticated, user, authLoading });
    
    // Only load auth-required data if user is authenticated
    if (isAuthenticated && user && !authLoading) {
      console.log('✅ User authenticated, loading all data...');
      loadPropertyRequests();
      loadAppointments();
    } else {
      console.log('⚠️ User not authenticated, loading only public data...');
    }
  }, [isAuthenticated, user, authLoading]);

  // Handle authentication errors
  const handleAuthError = (error: any) => {
    console.error('🔐 Authentication error:', error);
    if (error?.response?.status === 401 || error?.message?.includes('Invalid or expired token')) {
      message.error('Your session has expired. Please log in again.');
      // Don't reload, let AdminRoute handle the redirect
    }
  };

  const loadPropertyRequests = async () => {
    setLoading(true);
    try {
      console.log('🔄 Loading property requests...');
      console.log('🔑 Token check:', getAuthToken() ? 'Present' : 'Missing');
      
      // Fetch both regular property requests and homepage property requests
      const [propertyRequestsResponse, homepageRequestsResponse] = await Promise.allSettled([
        propertyRequestService.getAllPropertyRequests(),
        // Request a large limit so Admin can see all agent requests (backend clamps to a safe max).
        fetch(`${getApiUrl('/homepage-property-requests?limit=5000&page=1')}`, {
          headers: {
            'Authorization': `Bearer ${getAuthToken()}`,
            'Content-Type': 'application/json'
          }
        }).then(res => res.json())
      ]);
      
      let allPropertyRequests: any[] = [];
      
      // Add regular property requests
      if (propertyRequestsResponse.status === 'fulfilled' && propertyRequestsResponse.value.success) {
        allPropertyRequests = [...allPropertyRequests, ...(propertyRequestsResponse.value.data || [])];
      }
      
      // Add homepage property requests
      if (homepageRequestsResponse.status === 'fulfilled' && homepageRequestsResponse.value.success) {
        allPropertyRequests = [...allPropertyRequests, ...(homepageRequestsResponse.value.data || [])];
      }
      
      console.log('📊 Combined property requests response:', allPropertyRequests);
      
      // Debug: Check how many have customerUserId
      const agentRequests = allPropertyRequests.filter((r: any) => r?.customerUserId && r.customerUserId.trim() !== '');
      const regularRequests = allPropertyRequests.filter((r: any) => !r?.customerUserId || r.customerUserId.trim() === '');
      console.log('🔍 Agent requests (with customerUserId):', agentRequests.length);
      console.log('🔍 Regular requests (without customerUserId):', regularRequests.length);
      console.log('🔍 Sample agent request:', agentRequests[0]);
      console.log('🔍 Sample regular request:', regularRequests[0]);
      
      if (allPropertyRequests.length > 0) {
        setPropertyRequests(allPropertyRequests);
        console.log('✅ Property requests loaded successfully:', allPropertyRequests.length, 'requests');
      } else {
        console.log('⚠️ No property requests found');
        setPropertyRequests([]);
      }
      
      // Handle errors for regular property requests
      if (propertyRequestsResponse.status === 'rejected') {
        console.error('❌ Failed to load regular property requests:', propertyRequestsResponse.reason);
      }
      
      // Handle errors for homepage property requests
      if (homepageRequestsResponse.status === 'rejected') {
        console.error('❌ Failed to load homepage property requests:', homepageRequestsResponse.reason);
      }
      
    } catch (error: any) {
      console.error('❌ Error loading property requests:', error);
      // Don't show error message for auth issues, just log it
      if (error?.response?.status === 401) {
        console.log('⚠️ Property requests require authentication');
      } else {
        handleAuthError(error);
        message.error(t('apartmentInquiries.failedToLoadRequests', 'Failed to load property requests. Please check your connection and try again.'));
      }
    } finally {
      setLoading(false);
    }
  };

  const loadAppointments = async () => {
    setLoadingAppointments(true);
    try {
      const response = await appointmentService.getAllAppointments();
      if (response.success) {
        setAppointments(response.data || []);
        console.log('✅ Loaded appointments:', response.data);
      } else {
        console.error('❌ Failed to load appointments:', response.message);
        
        // Check if re-authentication is required
        if (response.requiresReauth) {
          message.error(t('apartmentInquiries.sessionExpired', 'Your session has expired. Please log in again.'));
          // Don't reload, let AdminRoute handle the redirect
          return;
        }
        
        // Don't show error message for auth issues, just log it
        if (response.message?.includes('401') || response.message?.includes('Unauthorized')) {
          console.log('⚠️ Appointments require authentication');
        } else {
          message.error(t('apartmentInquiries.failedToLoadAppointments', 'Failed to load appointments: {{message}}', { message: response.message }));
        }
      }
    } catch (error: any) {
      console.error('Error loading appointments:', error);
      // Don't show error message for auth issues, just log it
      if (error?.response?.status === 401) {
        console.log('⚠️ Appointments require authentication');
      } else {
        handleAuthError(error);
      }
    } finally {
      setLoadingAppointments(false);
    }
  };

  const handleViewRequest = (request: PropertyRequest) => {
    setSelectedRequest(request);
    setRequestDrawerVisible(true);
  };

  const [emailModalVisible, setEmailModalVisible] = useState(false);
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  
  const [selectedRequestForAction, setSelectedRequestForAction] = useState<PropertyRequest | null>(null);
  const [emailForm] = Form.useForm();
  const [assignForm] = Form.useForm();
  const [attachments, setAttachments] = useState<Array<{ file: File; name: string; size: number }>>([]);
  const [isMergingPdf, setIsMergingPdf] = useState(false);
  const [mergePdfModalVisible, setMergePdfModalVisible] = useState(false);
  const [mergePdfFiles, setMergePdfFiles] = useState<Array<{ file: File; name: string; size: number }>>([]);
  const [isMergingStandalonePdf, setIsMergingStandalonePdf] = useState(false);
  
  // Delete functionality states
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [selectedVisitRowKeys, setSelectedVisitRowKeys] = useState<React.Key[]>([]);

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteConfirmLoading, setDeleteConfirmLoading] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<PropertyRequest | null>(null);
  const [processingRequests, setProcessingRequests] = useState<Set<string>>(new Set());
  
  // Visit requests (appointments) states
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [visitRequests, setVisitRequests] = useState<VisitRequest[]>([]);
  const [allVisitRows, setAllVisitRows] = useState<Array<any>>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(false);
  const [activeTab, setActiveTab] = useState(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    return tab === 'agent-property-requests' ? 'agent-property-requests' : 'property-requests';
  });
  const [agentSearchTerm, setAgentSearchTerm] = useState('');
  const [agentStatusFilter, setAgentStatusFilter] = useState<string>('all');
  const [agentMonthFilter, setAgentMonthFilter] = useState<string>('all'); // 1-12 or 'all'
  const [agentYearFilter, setAgentYearFilter] = useState<string>('all'); // YYYY or 'all'

  const handleSendEmail = (request: PropertyRequest) => {
    setSelectedRequestForAction(request);
    setEmailModalVisible(true);
    setAttachments([]); // Reset attachments when opening modal
    
    // Prefer SeaHome email if available, otherwise use regular email
    const recipientEmail = request.seahomeEmail || request.customerEmail;
    
    console.log('🔍 Property request data for email:', {
      customerId: request.customerId,
      customerName: request.customerName,
      customerEmail: request.customerEmail,
      seahomeEmail: request.seahomeEmail,
      requestId: request._id
    });
    
    emailForm.setFieldsValue({
      to: recipientEmail,
      subject: t('apartmentInquiries.emailSubject', 'Property Request Update - {{name}}', { name: request.customerName }),
      message: t('apartmentInquiries.emailMessage', 'Dear {{name}},\n\nThank you for your property request. We are currently processing your application.\n\nBest regards,\nSeaHome Net Team', { name: request.customerName }),
      customerId: request.customerId,
      customerName: request.customerName,
      requestId: request._id
    });
  };

  const handleAssignAgent = (request: PropertyRequest) => {
    setSelectedRequestForAction(request);
    setAssignModalVisible(true);
    assignForm.setFieldsValue({
      requestId: request._id,
      customerName: request.customerName,
      agentName: request.assignedAgent || ''
    });
  };

  const handleEmailSubmit = async (values: any) => {
    try {
      const token = getAuthToken();
      if (!token) {
        message.error('Authentication required. Please log in again.');
        return;
      }

      console.log('📧 Sending email with data:', {
        recipientId: values.customerId,
        recipientType: 'user',
        subject: values.subject,
        message: values.message,
        messageType: 'email',
        category: 'property_request',
        priority: 'medium',
        relatedRequestId: values.requestId,
        attachments: attachments.length
      });

      // Prepare form data for file upload
      const formData = new FormData();
      formData.append('recipientId', values.customerId);
      formData.append('recipientType', 'user');
      formData.append('subject', values.subject);
      formData.append('message', values.message);
      formData.append('messageType', 'email');
      formData.append('category', 'property_request');
      formData.append('priority', 'medium');
      formData.append('relatedRequestId', values.requestId);

      // Add attachments
      console.log('🔍 Adding attachments to FormData:', attachments);
      console.log('🔍 Attachments length:', attachments.length);
      
      attachments.forEach((attachment, index) => {
        console.log('🔍 Adding attachment', index, ':', {
          name: attachment.name,
          size: attachment.size,
          type: attachment.file?.type || 'unknown',
          lastModified: attachment.file?.lastModified || 'unknown'
        });
        
        // Check if file is valid
        if (!attachment.file || attachment.file.size === 0) {
          console.error('❌ Invalid file:', attachment);
          message.error(t('apartmentInquiries.invalidFile', 'File {{name}} is invalid or empty', { name: attachment.name }));
          return;
        }
        
        formData.append(`attachments`, attachment.file);
      });
      
      // Log FormData contents
      console.log('🔍 FormData entries:');
      const entries = Array.from(formData.entries());
      entries.forEach(([key, value]) => {
        if (value instanceof File) {
          console.log('  ', key, ':', {
            name: value.name,
            size: value.size,
            type: value.type
          });
        } else {
          console.log('  ', key, ':', value);
        }
      });

      // Send communication using the communication system
      console.log('🔍 Sending request to:', `${getApiUrl('/communications/send')}`);
      console.log('🔍 Request method: POST');
      console.log('🔍 Authorization header present:', !!token);
      
      const response = await fetch(`${getApiUrl('/communications/send')}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          // Don't set Content-Type for FormData, let browser set it with boundary
        },
        body: formData,
      });
      
      console.log('🔍 Response status:', response.status);
      console.log('🔍 Response status text:', response.statusText);

      if (response.ok) {
        const responseData = await response.json();
        console.log('✅ Email sent successfully:', responseData);
        message.success(t('apartmentInquiries.emailSentSuccess', 'Email sent successfully to {{email}}{{attachments}}', { 
          email: values.to, 
          attachments: attachments.length > 0 ? ` ${t('apartmentInquiries.withAttachments', 'with {{count}} attachment(s)', { count: attachments.length })}` : '' 
        }));
        setEmailModalVisible(false);
        emailForm.resetFields();
        setAttachments([]);
      } else {
        const errorData = await response.json();
        console.error('❌ Server error response:', errorData);
        console.error('❌ Response status:', response.status);
        console.error('❌ Response status text:', response.statusText);
        message.error(errorData.message || t('apartmentInquiries.failedToSendEmail', 'Failed to send email ({{status}})', { status: response.status }));
      }
    } catch (error) {
      console.error('❌ Error sending email:', error);
      console.error('❌ Error type:', typeof error);
      console.error('❌ Error message:', error instanceof Error ? error.message : 'Unknown error');
      console.error('❌ Error stack:', error instanceof Error ? error.stack : 'No stack trace');
      
      if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
        message.error(t('apartmentInquiries.cannotConnect', 'Cannot connect to server. Please check if the backend is running.'));
      } else {
        message.error(t('apartmentInquiries.failedToSendEmailRetry', 'Failed to send email. Please try again.'));
      }
    }
  };

  const handleAssignSubmit = async (values: any) => {
    try {
      // Here you would update the property request with the assigned agent
      console.log('Assigning agent:', values);
      message.success(t('apartmentInquiries.agentAssigned', 'Agent {{agentName}} assigned to {{customerName}}', { agentName: values.agentName, customerName: values.customerName }));
      setAssignModalVisible(false);
      assignForm.resetFields();
      
      // Update the local state to reflect the change
      setPropertyRequests(prev => prev.map(req => 
        req._id === values.requestId 
          ? { ...req, assignedAgent: values.agentName }
          : req
      ));
    } catch (error) {
      message.error(t('apartmentInquiries.failedToAssignAgent', 'Failed to assign agent'));
    }
  };

  const handleUpdateStatus = async (requestId: string, newStatus: string) => {
    try {
      console.log('🔍 Updating status for request:', requestId, 'to:', newStatus);

      const response = await propertyRequestService.updatePropertyRequestStatus(requestId, newStatus);

      if (response.success) {
        console.log('✅ Request status updated successfully');
        message.success(t('apartmentInquiries.statusUpdated', 'Status updated to {{status}}', { status: newStatus.replace('-', ' ') }));
        
        // Update the local state immediately
        setPropertyRequests(prev => 
          prev.map(req => 
            req._id === requestId 
              ? { ...req, status: newStatus as 'pending' | 'in-progress' | 'completed' | 'cancelled' }
              : req
          )
        );
      } else {
        console.error('❌ Error updating request status:', response);
        message.error(response.message || 'Failed to update status');
      }
    } catch (error) {
      console.error('❌ Error updating status:', error);
      message.error('Failed to update status. Please try again.');
    }
  };

  const handleRefresh = () => {
    loadPropertyRequests();
  };

  const handleMergePdf = async () => {
    if (attachments.length < 2) {
      message.warning('Please select at least 2 PDF files to merge');
      return;
    }

    setIsMergingPdf(true);
    try {
      // Create FormData for merging
      const formData = new FormData();
      attachments.forEach((attachment, index) => {
        formData.append('files', attachment.file);
      });

      const token = getAuthToken();
      if (!token) {
        message.error('Authentication required. Please log in again.');
        return;
      }

      console.log('🔍 Merging PDF files:', attachments.length);

      const response = await fetch(`${getApiUrl('/communications/merge-pdf')}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        console.log('✅ PDF merged successfully:', result);
        
        // Create a new merged file
        const mergedFile = new File([result.data], 'merged-document.pdf', {
          type: 'application/pdf'
        });

        // Replace attachments with the merged file
        setAttachments([{
          file: mergedFile,
          name: 'merged-document.pdf',
          size: mergedFile.size
        }]);

        message.success(t('apartmentInquiries.pdfsMerged', 'PDF files merged successfully!'));
      } else {
        const errorData = await response.json();
        console.error('❌ Merge PDF error:', errorData);
        message.error(errorData.message || 'Failed to merge PDF files');
      }
    } catch (error) {
      console.error('❌ Error merging PDF:', error);
      message.error('Failed to merge PDF files. Please try again.');
    } finally {
      setIsMergingPdf(false);
    }
  };

  const handleStandaloneMergePdf = async () => {
    if (mergePdfFiles.length < 2) {
      message.warning('Please select at least 2 PDF files to merge');
      return;
    }

    setIsMergingStandalonePdf(true);
    try {
      // Create FormData for merging
      const formData = new FormData();
      mergePdfFiles.forEach((file, index) => {
        formData.append('files', file.file);
      });

      const token = getAuthToken();
      if (!token) {
        message.error('Authentication required. Please log in again.');
        return;
      }

      console.log('🔍 Merging standalone PDF files:', mergePdfFiles.length);

      const response = await fetch(`${getApiUrl('/communications/merge-pdf')}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        console.log('✅ Standalone PDF merged successfully:', result);
        
        // Create a download link for the merged file
        const mergedFile = new File([result.data], 'merged-document.pdf', {
          type: 'application/pdf'
        });

        // Create download link
        const url = URL.createObjectURL(mergedFile);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'merged-document.pdf';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        message.success(t('apartmentInquiries.pdfsMergedDownload', 'PDF files merged successfully! Download started.'));
        setMergePdfModalVisible(false);
        setMergePdfFiles([]);
      } else {
        const errorData = await response.json();
        console.error('❌ Standalone merge PDF error:', errorData);
        message.error(errorData.message || 'Failed to merge PDF files');
      }
    } catch (error) {
      console.error('❌ Error merging standalone PDF:', error);
      message.error('Failed to merge PDF files. Please try again.');
    } finally {
      setIsMergingStandalonePdf(false);
    }
  };

  const handleStartProcessing = async (request: PropertyRequest) => {
    if (request.status !== 'pending' && request.status !== 'in-progress') {
      message.warning(t('apartmentInquiries.onlyPendingInProgress', 'Only pending or in-progress requests can be processed'));
      return;
    }

    setProcessingRequests(prev => new Set(prev).add(request._id));

    try {
      const token = getAuthToken();
      if (!token) {
        message.error('Authentication required. Please log in again.');
        return;
      }

      console.log('🔍 Processing request:', request._id, 'Current status:', request.status);

      // Only update status if it's pending
      if (request.status === 'pending') {
        const response = await propertyRequestService.updatePropertyRequestStatus(request._id, 'in-progress');

        if (response.success) {
          console.log('✅ Request status updated to in-progress');
          message.success(t('apartmentInquiries.statusUpdatedRedirecting', 'Request status updated to in-progress! Redirecting to ChatSpot...'));
          
          // Update the local state immediately
          setPropertyRequests(prev => 
            prev.map(req => 
              req._id === request._id 
                ? { ...req, status: 'in-progress' as const }
                : req
            )
          );
          
          // Refresh the property requests to get updated data
          await loadPropertyRequests();
        } else {
          console.error('❌ Error updating request status:', response);
          message.error(response.message || 'Failed to update status');
          return;
        }
      } else {
        // If already in-progress, just show success message
        message.success(t('apartmentInquiries.redirectingToChatSpot', 'Redirecting to ChatSpot...'));
      }
      
      // Navigate to ChatSpot after a short delay
      setTimeout(() => {
        // Ensure user is properly authenticated before navigating
        const token = getAuthToken();
        const user = getUserData();
        
        if (!token || !user) {
          message.error(t('apartmentInquiries.authRequired', 'Authentication required. Please log in again.'));
          return;
        }
        
        console.log('🔍 Navigating to ChatSpot with user data:', JSON.parse(user));
        
        // Pass customer information as URL parameters
        const customerInfo: Record<string, string> = {
          customerId: request.customerId || '',
          customerName: request.customerName,
          customerEmail: request.customerEmail,
          requestId: request._id,
          city: request.city,
          status: request.status
        };
        
        // Add seahomeEmail only if it exists
        if (request.seahomeEmail) {
          customerInfo.seahomeEmail = request.seahomeEmail;
        }
        
        const queryParams = new URLSearchParams(customerInfo).toString();
        navigate(`/ChatSpot?${queryParams}`);
      }, 1500);
      
    } catch (error) {
      console.error('❌ Error processing request:', error);
      message.error(t('apartmentInquiries.failedToProcessRequest', 'Failed to process request. Please try again.'));
    } finally {
      setProcessingRequests(prev => {
        const newSet = new Set(prev);
        newSet.delete(request._id);
        return newSet;
      });
    }
  };

  // Delete functionality
  const handleDeleteRequest = (request: PropertyRequest) => {
    setItemToDelete(request);
    setDeleteModalVisible(true);
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;

    setDeleteConfirmLoading(true);
    try {
      let deleted = false;
      
      // Try to delete from regular property requests endpoint first
      try {
        const result = await propertyRequestService.deletePropertyRequest(itemToDelete._id);
        if (result?.success !== false) {
          deleted = true;
          console.log('✅ Deleted from regular property requests endpoint');
        }
      } catch (error1: any) {
        console.log('⚠️ Regular endpoint failed, trying homepage endpoint:', error1);
        
        // If that fails, try homepage property request endpoint (admin endpoint)
        try {
          const result = await housingRequestService.deleteHousingRequest(itemToDelete._id);
          if (result?.success !== false) {
            deleted = true;
            console.log('✅ Deleted from homepage property requests endpoint');
          }
        } catch (error2: any) {
          console.error('❌ Both endpoints failed:', error2);
          throw error2;
        }
      }
      
      if (deleted) {
        message.success(t('apartmentInquiries.requestDeleted', 'Request deleted successfully'));
        setDeleteModalVisible(false);
        setItemToDelete(null);
        loadPropertyRequests(); // Refresh the list
      } else {
        throw new Error('Failed to delete request from both endpoints');
      }
    } catch (error: any) {
      console.error('Error deleting request:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to delete request';
      message.error(errorMessage);
    } finally {
      setDeleteConfirmLoading(false);
    }
  };

  const handleDeleteMultiple = async () => {
    if (selectedRowKeys.length === 0) {
      message.warning(t('apartmentInquiries.selectRequestToDelete', 'Please select at least one request to delete'));
      return;
    }

    setDeleteConfirmLoading(true);
    try {
      const result = await propertyRequestService.deleteMultiplePropertyRequests(
        selectedRowKeys.map(key => key.toString())
      );
      
      if (result.successful > 0) {
        message.success(t('apartmentInquiries.deletedSuccessfully', 'Successfully deleted {{count}} request(s)', { count: result.successful }));
        if (result.failed > 0) {
          message.warning(t('apartmentInquiries.failedToDelete', '{{count}} request(s) failed to delete', { count: result.failed }));
        }
      } else {
        message.error(t('apartmentInquiries.failedToDeleteAny', 'Failed to delete any requests'));
      }
      
      setSelectedRowKeys([]);
      loadPropertyRequests(); // Refresh the list
    } catch (error) {
      console.error('Error deleting multiple requests:', error);
      message.error(t('apartmentInquiries.failedToDeleteRequests', 'Failed to delete requests'));
    } finally {
      setDeleteConfirmLoading(false);
    }
  };

  // Delete single visit request
  const handleDeleteSingleVisit = async (id: string) => {
    setDeleteConfirmLoading(true);
    try {
      console.log('🗑️ Attempting to delete visit request:', id);
      
      let deleted = false;
      let lastError: any = null;

      // Try visit request endpoint first
      try {
        console.log(`🔄 Trying to delete as visit request: ${id}`);
        const result = await visitRequestService.deleteVisitRequest(id);
        if (result?.success !== false) {
          deleted = true;
          console.log(`✅ Deleted visit request: ${id}`);
        } else {
          lastError = { message: result?.message || 'Delete failed' };
        }
      } catch (vrError: any) {
        console.log(`⚠️ Visit request delete failed for ${id}:`, vrError?.response?.status, vrError?.response?.data?.message);
        lastError = vrError;
        
        // If visit request delete fails (404 or any error), try appointment delete
        if (vrError?.response?.status === 404 || vrError?.response?.data?.message?.includes('not found')) {
          try {
            console.log(`🔄 Trying to delete as appointment: ${id}`);
            const result = await appointmentService.cancelAppointment(id);
            if (result?.success !== false) {
              deleted = true;
              console.log(`✅ Deleted appointment: ${id}`);
            } else {
              lastError = { message: result?.message || 'Delete failed' };
            }
          } catch (apptError: any) {
            console.log(`⚠️ Appointment delete also failed for ${id}:`, apptError?.response?.status, apptError?.response?.data?.message);
            lastError = apptError;
          }
        }
      }

      if (deleted) {
        message.success(t('apartmentInquiries.visitRequestDeleted', 'Visit request deleted successfully'));
        await loadVisitRequests(); // Refresh the list
      } else {
        const errorMsg = lastError?.response?.data?.message || lastError?.message || 'Failed to delete visit request';
        message.error(errorMsg);
      }
    } catch (error: any) {
      console.error('Error deleting visit request:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to delete visit request';
      message.error(errorMessage);
    } finally {
      setDeleteConfirmLoading(false);
    }
  };

  const handleDeleteMultipleVisits = async () => {
    if (selectedVisitRowKeys.length === 0) {
      message.warning(t('apartmentInquiries.selectVisitRequestToDelete', 'Please select at least one visit request to delete'));
      return;
    }

    setDeleteConfirmLoading(true);
    try {
      const idsToDelete = selectedVisitRowKeys.map(key => key.toString());
      let successful = 0;
      let failed = 0;
      const errors: string[] = [];

      console.log('🗑️ Attempting to delete visit requests:', idsToDelete);
      console.log('📊 Visit requests loaded:', visitRequests.length);
      console.log('📊 Appointments loaded:', appointments.length);
      console.log('📊 All visit rows:', allVisitRows.length);

      // Delete each item individually, trying both endpoints
      for (const id of idsToDelete) {
        let deleted = false;
        let lastError: any = null;

        // Try visit request endpoint first
        try {
          console.log(`🔄 Trying to delete as visit request: ${id}`);
          const result = await visitRequestService.deleteVisitRequest(id);
          if (result?.success !== false) {
            successful++;
            deleted = true;
            console.log(`✅ Deleted visit request: ${id}`);
          } else {
            lastError = { message: result?.message || 'Delete failed' };
          }
        } catch (vrError: any) {
          console.log(`⚠️ Visit request delete failed for ${id}:`, vrError?.response?.status, vrError?.response?.data?.message);
          lastError = vrError;
          
          // If visit request delete fails (404 or any error), try appointment delete
          if (vrError?.response?.status === 404 || vrError?.response?.data?.message?.includes('not found')) {
            try {
              console.log(`🔄 Trying to delete as appointment: ${id}`);
              const result = await appointmentService.cancelAppointment(id);
              if (result?.success !== false) {
                successful++;
                deleted = true;
                console.log(`✅ Deleted appointment: ${id}`);
              } else {
                lastError = { message: result?.message || 'Delete failed' };
              }
            } catch (apptError: any) {
              console.log(`⚠️ Appointment delete also failed for ${id}:`, apptError?.response?.status, apptError?.response?.data?.message);
              lastError = apptError;
            }
          }
        }

        if (!deleted) {
          failed++;
          const errorMsg = lastError?.response?.data?.message || lastError?.message || 'Not found in either service';
          errors.push(`${id}: ${errorMsg}`);
          console.error(`❌ Failed to delete ${id}:`, errorMsg);
        }
      }

      if (successful > 0) {
        message.success(`Successfully deleted ${successful} item(s)`);
        if (failed > 0) {
          const errorPreview = errors.slice(0, 3).join('; ');
          message.warning(`${failed} item(s) failed to delete. ${errorPreview}`);
        }
        // Refresh the list after successful deletions
        await loadVisitRequests();
      } else {
        const errorPreview = errors.slice(0, 3).join('; ');
        message.error(`Failed to delete any items. ${errorPreview}`);
      }
      
      setSelectedVisitRowKeys([]);
    } catch (error: any) {
      console.error('Error deleting multiple visit requests:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to delete visit requests';
      message.error(errorMessage);
    } finally {
      setDeleteConfirmLoading(false);
    }
  };

  const handleCustomerNameClick = (record: any) => {
    // Redirect to application form with the exact data
    const applicationData = {
      apartmentId: record.id,
      personalInfo: record.personalInfo || {},
      employmentInfo: record.employmentInfo || {},
      emergencyContactJapan: record.emergencyContactJapan || {},
      emergencyContactHomeCountry: record.emergencyContactHomeCountry || {},
      documents: record.documents || {}
    };
    
    // Store the application data in localStorage for the form to use
    localStorage.setItem('applicationFormData', JSON.stringify(applicationData));
    
    // Navigate to the application form
    navigate(`/application-form?apartmentId=${record.id}&mode=view`);
  };

  const handleSendToCompany = (record: any) => {
    console.log('🔍 Original record data:', record);
    
    // Store the application data for the company view
    const applicationData = {
      id: record.id,
      customerName: record?.customerName || 'Unknown Customer',
      customerEmail: record?.customerEmail || '',
      apartmentTitle: record?.apartmentTitle || 'Unknown Apartment',
      apartmentLocation: record?.apartmentLocation || '',
      applicationDate: record?.applicationDate || '',
      status: record?.status || 'pending',
      rentAmount: record?.rentAmount || 0,
      moveInDate: record?.moveInDate || '',
      documents: record?.documents || [],
      assignedAgent: record?.assignedAgent || '',
      propertyRequestId: record?.propertyRequestId || '',
      customerId: record?.customerId || '',
      personalInfo: record.personalInfo || {},
      employmentInfo: record.employmentInfo || {},
      emergencyContactJapan: record.emergencyContactJapan || {},
      emergencyContactHomeCountry: record.emergencyContactHomeCountry || {}
    };
    
    console.log('🔍 Application data being stored:', applicationData);
    localStorage.setItem('applicationFormData', JSON.stringify(applicationData));
    
    // Navigate to company application view
    navigate(`/company-application/${record.id}`);
  };

  const handleSelectChange = (selectedRowKeys: React.Key[]) => {
    setSelectedRowKeys(selectedRowKeys);
  };

  const handleVisitSelectChange = (selectedRowKeys: React.Key[]) => {
    setSelectedVisitRowKeys(selectedRowKeys);
  };

  const rowSelection = {
    selectedRowKeys,
    onChange: handleSelectChange,
  };

  const visitRowSelection = {
    selectedRowKeys: selectedVisitRowKeys,
    onChange: handleVisitSelectChange,
  };

  // Filter agent property requests (those with customerUserId) - MUST have customerUserId
  const agentPropertyRequests = propertyRequests.filter(request => {
    const hasCustomerUserId = request?.customerUserId && String(request.customerUserId).trim() !== '';
    if (hasCustomerUserId) {
      console.log('✅ Found agent request:', { 
        id: request._id, 
        customerUserId: request.customerUserId,
        customerName: request.customerName 
      });
    }
    return hasCustomerUserId;
  });
  
  console.log('📊 Total property requests:', propertyRequests.length);
  console.log('📊 Agent property requests:', agentPropertyRequests.length);
  console.log('📊 Regular property requests:', propertyRequests.length - agentPropertyRequests.length);

  // Filter regular property requests - EXCLUDE any requests with customerUserId
  const filteredRequests = propertyRequests.filter(request => {
    // Exclude agent-submitted requests (those with customerUserId)
    const isAgentRequest = request?.customerUserId && request.customerUserId.trim() !== '';
    if (isAgentRequest) {
      return false; // Don't show agent requests in regular property requests
    }
    
    const matchesSearch = (request?.customerName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (request?.customerEmail?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (request?.seahomeEmail && request.seahomeEmail.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (request?.city?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || request?.status === statusFilter;
    const createdAt = new Date(request?.createdAt || '');
    const createdMonth = createdAt instanceof Date && !Number.isNaN(createdAt.getTime()) ? createdAt.getMonth() + 1 : null;
    const createdYear = createdAt instanceof Date && !Number.isNaN(createdAt.getTime()) ? createdAt.getFullYear() : null;
    const matchesMonth = directMonthFilter === 'all' || createdMonth === Number(directMonthFilter);
    const matchesYear = directYearFilter === 'all' || createdYear === Number(directYearFilter);
    return matchesSearch && matchesStatus && matchesMonth && matchesYear;
  });
  
  const filteredAgentRequests = agentPropertyRequests.filter(request => {
    const matchesSearch = (request?.customerName?.toLowerCase() || '').includes(agentSearchTerm.toLowerCase()) ||
      (request?.customerEmail?.toLowerCase() || '').includes(agentSearchTerm.toLowerCase()) ||
      (request?.customerUserId?.toLowerCase() || '').includes(agentSearchTerm.toLowerCase()) ||
      (request?.city?.toLowerCase() || '').includes(agentSearchTerm.toLowerCase());
    const matchesStatus = agentStatusFilter === 'all' || request?.status === agentStatusFilter;
    const createdAt = new Date(request?.createdAt || '');
    const createdMonth = createdAt instanceof Date && !Number.isNaN(createdAt.getTime()) ? createdAt.getMonth() + 1 : null;
    const createdYear = createdAt instanceof Date && !Number.isNaN(createdAt.getTime()) ? createdAt.getFullYear() : null;
    const matchesMonth = agentMonthFilter === 'all' || createdMonth === Number(agentMonthFilter);
    const matchesYear = agentYearFilter === 'all' || createdYear === Number(agentYearFilter);
    return matchesSearch && matchesStatus && matchesMonth && matchesYear;
  });

  // Dedicated loader for visit requests (admin)
  const loadVisitRequests = async () => {
    try {
      console.log('🔍 Admin: loading visit requests... token present:', !!getAuthToken());
      setLoadingAppointments(true);
      
      // Load new visit requests
      const visits = await visitRequestService.getAllVisitRequests();
      console.log('✅ Admin: visit requests response:', visits);
      
      // Check for errors in response
      if (!visits.success) {
        console.error('❌ Visit requests API returned error:', visits.message);
        message.error(visits.message || 'Failed to load visit requests');
      }
      
      // Load legacy appointments
      let appts: any = { success: false, data: [] };
      try {
        appts = await appointmentService.getAllAppointments();
        console.log('✅ Admin: legacy appointments response:', appts);
      } catch (apptError: any) {
        console.warn('⚠️ Failed to load legacy appointments:', apptError);
        // Don't fail completely if legacy appointments fail
      }

      const legacyRows = (appts.success && appts.data ? appts.data : []).map((a: any) => ({
        _id: a._id,
        userName: a.userName || (a.user && typeof a.user === 'object' ? a.user.name : 'Unknown User'),
        userEmail: a.userEmail || (a.user && typeof a.user === 'object' ? a.user.email : 'Unknown Email'),
        apartmentTitle: a.apartmentTitle || (a.apartment && typeof a.apartment === 'object' ? a.apartment.title : 'Unknown Apartment'),
        apartmentLocation: (a.apartment && typeof a.apartment === 'object' ? a.apartment.location : 'Unknown Location'),
        preferredDate: a.date,
        preferredTime: a.time,
        status: a.status,
        createdAt: a.createdAt
      }));

      const newRows: any[] = (visits.success && Array.isArray(visits.data)) ? visits.data : [];
      
      console.log(`📊 Loaded ${newRows.length} new visit requests and ${legacyRows.length} legacy appointments`);

      setAppointments(appts.success ? appts.data : []);
      setVisitRequests(newRows);
      setAllVisitRows([...(newRows || []), ...legacyRows]);
      
      if (newRows.length === 0 && legacyRows.length === 0) {
        console.log('ℹ️ No visit requests found');
      }
    } catch (err: any) {
      console.error('❌ Admin: error loading visit requests:', err);
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to load visit requests';
      message.error(errorMessage);
      setVisitRequests([]);
      setAllVisitRows([]);
    } finally {
      setLoadingAppointments(false);
    }
  };

  // When authentication becomes ready, load visit requests
  useEffect(() => {
    if (!isAuthenticated) return;
    loadVisitRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  // Reload visit requests when the visit-requests tab is active
  useEffect(() => {
    if (activeTab === 'visit-requests' && isAuthenticated) {
      console.log('🔄 Visit requests tab active, reloading data...');
      loadVisitRequests();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, isAuthenticated]);

  // Show loading while authentication is being checked
  if (authLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '16px',
        color: '#666'
      }}>
        {t('apartmentInquiries.loading', 'Loading...')}
      </div>
    );
  }

  return (
    <Layout className="apartment-inquiry-dashboard" style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Header style={{ background: '#fff', padding: '0 24px', borderBottom: '1px solid #f0f0f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={3} style={{ margin: 0 }}>{t('apartmentInquiries.title', 'Apartment Inquiries Dashboard')}</Title>
          <Space>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={handleRefresh}
              loading={loading || loadingAppointments}
            >
              {t('apartmentInquiries.refresh', 'Refresh')}
            </Button>
            <Button 
              type="primary"
              onClick={() => {
                message.info(t('apartmentInquiries.refreshingAuth', 'Refreshing authentication...'));
                loadPropertyRequests();
                loadAppointments();
              }}
            >
              {t('apartmentInquiries.retryDataLoad', 'Retry Data Load')}
            </Button>
          </Space>
        </div>
      </Header>

      <Content style={{ margin: '24px', padding: 0 }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'property-requests',
              label: (
                <span>
                  <FileTextOutlined />
                  {t('apartmentInquiries.directPropertyRequests', 'Direct Property Requests')} ({filteredRequests.length}) {!isAuthenticated && <Tag color="orange">{t('apartmentInquiries.loginRequired', 'Login Required')}</Tag>}
                </span>
              ),
              children: (
                <div>
                  {!isAuthenticated && (
                    <Alert
                      message={t('apartmentInquiries.authRequiredTitle', 'Authentication Required')}
                      description={t('apartmentInquiries.authRequiredDescription', 'Please log in as an admin user to view property requests.')}
                      type="warning"
                      showIcon
                      style={{ marginBottom: 16 }}
                    />
                  )}
                  <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                    <Col span={6}>
                      <Input
                        placeholder={t('apartmentInquiries.searchRequests', 'Search requests...')}
                        prefix={<SearchOutlined />}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </Col>
                    <Col span={6}>
                      <Select
                        placeholder={t('apartmentInquiries.filterByStatus', 'Filter by status')}
                        value={statusFilter}
                        onChange={setStatusFilter}
                        style={{ width: '100%' }}
                      >
                        <Option value="all">All Status</Option>
                        <Option value="pending">Pending</Option>
                        <Option value="in-progress">In Progress</Option>
                        <Option value="completed">Completed</Option>
                        <Option value="cancelled">Cancelled</Option>
                      </Select>
                    </Col>
                    <Col span={6}>
                      <Space.Compact style={{ width: '100%' }}>
                        <Select
                          value={directMonthFilter}
                          onChange={setDirectMonthFilter}
                          style={{ width: '50%' }}
                          placeholder="Month"
                        >
                          <Option value="all">All Months</Option>
                          <Option value="1">January</Option>
                          <Option value="2">February</Option>
                          <Option value="3">March</Option>
                          <Option value="4">April</Option>
                          <Option value="5">May</Option>
                          <Option value="6">June</Option>
                          <Option value="7">July</Option>
                          <Option value="8">August</Option>
                          <Option value="9">September</Option>
                          <Option value="10">October</Option>
                          <Option value="11">November</Option>
                          <Option value="12">December</Option>
                        </Select>
                        <Select
                          value={directYearFilter}
                          onChange={setDirectYearFilter}
                          style={{ width: '50%' }}
                          placeholder="Year"
                        >
                          <Option value="all">All Years</Option>
                          {Array.from(
                            new Set(
                              propertyRequests
                                .map(r => new Date(r?.createdAt || '').getFullYear())
                                .filter(y => Number.isFinite(y) && y > 1970)
                            )
                          )
                            .sort((a, b) => b - a)
                            .map(y => (
                              <Option key={String(y)} value={String(y)}>
                                {y}
                              </Option>
                            ))}
                        </Select>
                      </Space.Compact>
                    </Col>
                    <Col span={6}>
                      <Space>
                        <Button icon={<MailOutlined />}>{t('apartmentInquiries.sendEmail', 'Send Email')}</Button>
                        <Button icon={<UserAddOutlined />}>{t('apartmentInquiries.assignAgent', 'Assign Agent')}</Button>
                        <Button icon={<ExportOutlined />}>{t('apartmentInquiries.export', 'Export')}</Button>
                      </Space>
                    </Col>
                  </Row>

                  <Table
                    dataSource={filteredRequests}
                    loading={loading}
                    rowSelection={rowSelection}
                    scroll={{ x: 1500 }}
                    columns={[
                      {
                        title: 'Customer',
                        key: 'customer',
                        render: (_, record: PropertyRequest) => (
                          <div>
                            <div style={{ fontWeight: 'bold' }}>{record?.customerName || 'N/A'}</div>
                            <div style={{ fontSize: '12px', color: '#666' }}>{record?.customerEmail || 'N/A'}</div>
                            {record?.seahomeEmail && (
                              <div style={{ fontSize: '12px', color: '#1890ff', fontWeight: '500' }}>
                                <MailOutlined style={{ marginRight: '4px' }} />
                                {record.seahomeEmail}
                              </div>
                            )}
                            <div style={{ fontSize: '12px', color: '#666' }}>{t('apartmentInquiries.id', 'ID')}: {record?.customerId || t('apartmentInquiries.notAvailable', 'N/A')}</div>
                          </div>
                        )
                      },
                      {
                        title: 'Contact',
                        key: 'contact',
                        render: (_, record: PropertyRequest) => (
                          <div>
                            {(record?.countryCode || record?.phoneNumber) && (
                              <div style={{ marginBottom: '4px' }}>
                                <PhoneOutlined style={{ marginRight: '4px', color: '#1890ff' }} />
                                <span style={{ fontSize: '12px' }}>
                                  {record.countryCode && record.phoneNumber 
                                    ? `${record.countryCode} ${record.phoneNumber}`
                                    : record.countryCode || record.phoneNumber
                                  }
                                </span>
                              </div>
                            )}
                            {record?.whatsappAvailable !== undefined && (
                              <div>
                                {record.whatsappAvailable ? (
                                  <Tag color="green" style={{ fontSize: '10px' }}>
                                    <MessageOutlined style={{ marginRight: '2px' }} />
                                    WhatsApp Available
                                  </Tag>
                                ) : (
                                  <Tag color="default" style={{ fontSize: '10px' }}>
                                    No WhatsApp
                                  </Tag>
                                )}
                              </div>
                            )}
                          </div>
                        )
                      },
                      {
                        title: 'Requirements',
                        key: 'requirements',
                        render: (_, record: PropertyRequest) => (
                          <div style={{ fontSize: '12px', lineHeight: '1.6' }}>
                            <div><EnvironmentOutlined /> <strong>Area/City:</strong> {record?.city || 'N/A'}</div>
                            {record?.stationName && (
                              <div><EnvironmentOutlined /> <strong>Stations:</strong> {record.stationName}</div>
                            )}
                            <div><DollarOutlined /> <strong>Rent Budget:</strong> ¥{record?.rentBudget ? (typeof record.rentBudget === 'string' ? record.rentBudget : record.rentBudget.toLocaleString()) : '0'}</div>
                            {record?.initialCost && (
                              <div><DollarOutlined /> <strong>Initial Cost:</strong> ¥{typeof record.initialCost === 'string' ? record.initialCost : record.initialCost.toLocaleString()}</div>
                            )}
                            <div><strong>Residents:</strong> {record?.residents || 'N/A'}</div>
                            {record?.residents === 'alone' ? (
                              <div><strong>Persons:</strong> 1</div>
                            ) : (record?.residents === 'family' || record?.residents === 'friends') && record?.numberOfPersons ? (
                              <div><strong>Persons:</strong> {record.numberOfPersons}</div>
                            ) : record?.residents === 'couple' ? (
                              <div><strong>Persons:</strong> 2</div>
                            ) : null}
                            {record?.moveInDate && (
                              <div><CalendarOutlined /> <strong>Move-in Date:</strong> {new Date(record.moveInDate).toLocaleDateString()}</div>
                            )}
                            {record?.layout && (
                              <div><strong>Layout:</strong> {record.layout}</div>
                            )}
                            {record?.japaneseLevel && (
                              <div><strong>Japanese Level:</strong> {record.japaneseLevel}</div>
                            )}
                            {record?.visaType && (
                              <div><strong>Visa Type:</strong> {record.visaType}</div>
                            )}
                            {record?.hasChildrenUnder10 && (
                              <div><strong>Children:</strong> {record.hasChildrenUnder10 === 'yes' ? 'Yes' : 'No'}</div>
                            )}
                            {record?.source && (
                              <div><Tag color="blue" style={{ fontSize: '11px', marginTop: 4 }}>{record.source}</Tag></div>
                            )}
                          </div>
                        )
                      },
                      {
                        title: 'Move-in Date',
                        dataIndex: 'moveInDate',
                        key: 'moveInDate',
                        render: (date: string) => date ? new Date(date).toLocaleDateString() : t('apartmentInquiries.notAvailable', 'N/A')
                      },
                      {
                        title: t('apartmentInquiries.status', 'Status'),
                        dataIndex: 'status',
                        key: 'status',
                        render: (status: string, record: PropertyRequest) => (
                          <Space>
                            <Tag color={
                              status === 'pending' ? 'blue' : 
                              status === 'in-progress' ? 'orange' : 
                              status === 'assigned' ? 'purple' :
                              status === 'completed' ? 'green' : 'red'
                            }>
                              {status ? status.replace('-', ' ').charAt(0).toUpperCase() + status.slice(1) : t('apartmentInquiries.pending', 'Pending')}
                            </Tag>
                            <Dropdown
                              menu={{
                                items: [
                                  {
                                    key: 'pending',
                                    label: t('apartmentInquiries.pending', 'Pending'),
                                    onClick: () => handleUpdateStatus(record._id, 'pending'),
                                    disabled: status === 'pending'
                                  },
                                  {
                                    key: 'in-progress',
                                    label: t('apartmentInquiries.inProgress', 'In Progress'),
                                    onClick: () => handleUpdateStatus(record._id, 'in-progress'),
                                    disabled: status === 'in-progress'
                                  },
                                  {
                                    key: 'assigned',
                                    label: t('apartmentInquiries.assigned', 'Assigned'),
                                    onClick: () => handleUpdateStatus(record._id, 'assigned'),
                                    disabled: status === 'assigned'
                                  },
                                  {
                                    key: 'completed',
                                    label: t('apartmentInquiries.completed', 'Completed'),
                                    onClick: () => handleUpdateStatus(record._id, 'completed'),
                                    disabled: status === 'completed'
                                  },
                                  {
                                    key: 'cancelled',
                                    label: t('apartmentInquiries.cancelled', 'Cancelled'),
                                    onClick: () => handleUpdateStatus(record._id, 'cancelled'),
                                    disabled: status === 'cancelled',
                                    danger: true
                                  }
                                ]
                              }}
                              trigger={['click']}
                              placement="bottomLeft"
                            >
                              <Button 
                                type="text" 
                                size="small" 
                                icon={<EditOutlined />}
                                style={{ padding: '2px 4px' }}
                              />
                            </Dropdown>
                          </Space>
                        )
                      },
                      {
                        title: t('apartmentInquiries.requestDate', 'Request Date'),
                        dataIndex: 'createdAt',
                        key: 'createdAt',
                        width: 130,
                        render: (date: string) => date ? new Date(date).toLocaleDateString() : t('apartmentInquiries.notAvailable', 'N/A')
                      },
                      {
                        title: t('apartmentInquiries.actions', 'Actions'),
                        key: 'actions',
                        width: 350,
                        fixed: 'right' as const,
                        render: (_, record: PropertyRequest) => (
                          <Space>
                            <Button type="link" icon={<EyeOutlined />} onClick={() => handleViewRequest(record)}>
                              {t('apartmentInquiries.view', 'View')}
                            </Button>
                            <Button type="link" icon={<MailOutlined />} onClick={() => handleSendEmail(record)}>
                              {t('apartmentInquiries.email', 'Email')}
                            </Button>
                            <Button type="link" icon={<UserAddOutlined />} onClick={() => handleAssignAgent(record)}>
                              {t('apartmentInquiries.assign', 'Assign')}
                            </Button>
                            <Button 
                              type="primary" 
                              size="small"
                              loading={processingRequests.has(record._id)}
                              onClick={() => handleStartProcessing(record)}
                              icon={<MessageOutlined />}
                            >
                              {t('apartmentInquiries.goToChatSpot', 'Go to ChatSpot')}
                            </Button>
                            <Popconfirm
                              title={t('apartmentInquiries.deleteRequestTitle', 'Delete this request?')}
                              description={t('apartmentInquiries.deleteRequestDescription', 'Are you sure you want to delete this request? This action cannot be undone.')}
                              onConfirm={() => handleDeleteRequest(record)}
                              okText={t('apartmentInquiries.yes', 'Yes')}
                              cancelText={t('apartmentInquiries.no', 'No')}
                              okType="danger"
                            >
                              <Button 
                                type="link" 
                                danger 
                                icon={<DeleteOutlined />}
                                style={{ color: '#ff4d4f', fontWeight: 500 }}
                              >
                                {t('apartmentInquiries.delete', 'Delete')}
                              </Button>
                            </Popconfirm>
                          </Space>
                        )
                      }
                    ]}
                    rowKey="_id"
                    pagination={{
                      pageSize: 10,
                      showSizeChanger: true,
                      showQuickJumper: true,
                      showTotal: (total, range) => t('apartmentInquiries.paginationRequests', '{{range0}}-{{range1}} of {{total}} requests', { range0: range[0], range1: range[1], total }),
                    }}
                  />
                </div>
              )
            },
            {
              key: 'agent-property-requests',
              label: (
                <span>
                  <UserOutlined />
                  {t('apartmentInquiries.agentPropertyRequests', 'Agent Property Requests')} ({filteredAgentRequests.length}) {!isAuthenticated && <Tag color="orange">{t('apartmentInquiries.loginRequired', 'Login Required')}</Tag>}
                </span>
              ),
              children: (
                <div>
                  {!isAuthenticated && (
                    <Alert
                      message={t('apartmentInquiries.authRequiredTitle', 'Authentication Required')}
                      description={t('apartmentInquiries.authRequiredDescriptionAgent', 'Please log in as an admin user to view agent property requests.')}
                      type="warning"
                      showIcon
                      style={{ marginBottom: 16 }}
                    />
                  )}
                  <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                    <Col span={6}>
                      <Input
                        placeholder={t('apartmentInquiries.searchAgentRequests', 'Search agent requests...')}
                        prefix={<SearchOutlined />}
                        value={agentSearchTerm}
                        onChange={(e) => setAgentSearchTerm(e.target.value)}
                      />
                    </Col>
                    <Col span={6}>
                      <Select
                        placeholder={t('apartmentInquiries.filterByStatus', 'Filter by status')}
                        value={agentStatusFilter}
                        onChange={setAgentStatusFilter}
                        style={{ width: '100%' }}
                      >
                        <Option value="all">All Status</Option>
                        <Option value="pending">Pending</Option>
                        <Option value="in-progress">In Progress</Option>
                        <Option value="completed">Completed</Option>
                        <Option value="cancelled">Cancelled</Option>
                      </Select>
                    </Col>
                    <Col span={6}>
                      <Space.Compact style={{ width: '100%' }}>
                        <Select
                          value={agentMonthFilter}
                          onChange={setAgentMonthFilter}
                          style={{ width: '50%' }}
                          placeholder="Month"
                        >
                          <Option value="all">All Months</Option>
                          <Option value="1">January</Option>
                          <Option value="2">February</Option>
                          <Option value="3">March</Option>
                          <Option value="4">April</Option>
                          <Option value="5">May</Option>
                          <Option value="6">June</Option>
                          <Option value="7">July</Option>
                          <Option value="8">August</Option>
                          <Option value="9">September</Option>
                          <Option value="10">October</Option>
                          <Option value="11">November</Option>
                          <Option value="12">December</Option>
                        </Select>
                        <Select
                          value={agentYearFilter}
                          onChange={setAgentYearFilter}
                          style={{ width: '50%' }}
                          placeholder="Year"
                        >
                          <Option value="all">All Years</Option>
                          {Array.from(
                            new Set(
                              agentPropertyRequests
                                .map(r => new Date(r?.createdAt || '').getFullYear())
                                .filter(y => Number.isFinite(y) && y > 1970)
                            )
                          )
                            .sort((a, b) => b - a)
                            .map(y => (
                              <Option key={String(y)} value={String(y)}>
                                {y}
                              </Option>
                            ))}
                        </Select>
                      </Space.Compact>
                    </Col>
                    <Col span={6}>
                      <Space>
                        <Button icon={<MailOutlined />}>Send Email</Button>
                        <Button icon={<ExportOutlined />}>Export</Button>
                      </Space>
                    </Col>
                  </Row>

                  <Table
                    dataSource={filteredAgentRequests}
                    loading={loading}
                    scroll={{ x: 1500 }}
                    columns={[
                      {
                        title: 'Customer',
                        key: 'customer',
                        render: (_, record: PropertyRequest) => (
                          <div>
                            <div style={{ fontWeight: 'bold' }}>{record?.customerName || 'N/A'}</div>
                            <div style={{ fontSize: '12px', color: '#666' }}>{record?.customerEmail || 'N/A'}</div>
                            {record?.customerUserId && (
                              <div style={{ fontSize: '12px', color: '#1890ff', fontWeight: '500' }}>
                                <UserOutlined style={{ marginRight: '4px' }} />
                                {t('apartmentInquiries.customerId', 'Customer ID')}: {record.customerUserId}
                              </div>
                            )}
                            {record?.seahomeEmail && (
                              <div style={{ fontSize: '12px', color: '#52c41a', fontWeight: '500' }}>
                                <MailOutlined style={{ marginRight: '4px' }} />
                                {record.seahomeEmail}
                              </div>
                            )}
                          </div>
                        )
                      },
                      {
                        title: 'Agent',
                        key: 'agent',
                        render: (_, record: PropertyRequest) => {
                          // Get agent name from various possible sources
                          let agentName = 'N/A';
                          
                          if (record?.assignedAgentName) {
                            agentName = record.assignedAgentName;
                          } else if (record?.assignedAgent && typeof record.assignedAgent === 'object' && record.assignedAgent.name) {
                            agentName = record.assignedAgent.name;
                          } else if (record?.createdByAgent && typeof record.createdByAgent === 'object' && record.createdByAgent.name) {
                            agentName = record.createdByAgent.name;
                          } else if (record?.createdByEmail) {
                            agentName = record.createdByEmail;
                          } else if (record?.assignedAgent && typeof record.assignedAgent === 'string') {
                            agentName = t('apartmentInquiries.agentId', 'Agent ID') + ': ' + record.assignedAgent.substring(0, 8) + '...';
                          } else if (record?.createdByAgent && typeof record.createdByAgent === 'string') {
                            agentName = t('apartmentInquiries.agentId', 'Agent ID') + ': ' + record.createdByAgent.substring(0, 8) + '...';
                          }
                          
                          // Get agent email from various sources (only show once)
                          let agentEmail: string | null = null;
                          if (record?.assignedAgent && typeof record.assignedAgent === 'object' && record.assignedAgent.email) {
                            agentEmail = record.assignedAgent.email;
                          } else if (record?.createdByAgent && typeof record.createdByAgent === 'object' && record.createdByAgent.email) {
                            agentEmail = record.createdByAgent.email;
                          } else if (record?.createdByEmail) {
                            agentEmail = record.createdByEmail;
                          }
                          
                          return (
                            <div>
                              <div style={{ fontWeight: '500' }}>
                                <UserOutlined style={{ marginRight: '4px', color: '#1890ff' }} />
                                {agentName}
                              </div>
                              {agentEmail && (
                                <div style={{ fontSize: '12px', color: '#666' }}>
                                  {agentEmail}
                                </div>
                              )}
                            </div>
                          );
                        }
                      },
                      {
                        title: 'Contact',
                        key: 'contact',
                        render: (_, record: PropertyRequest) => (
                          <div>
                            {(record?.countryCode || record?.phoneNumber) && (
                              <div style={{ marginBottom: '4px' }}>
                                <PhoneOutlined style={{ marginRight: '4px', color: '#1890ff' }} />
                                <span style={{ fontSize: '12px' }}>
                                  {record.countryCode && record.phoneNumber 
                                    ? `${record.countryCode} ${record.phoneNumber}`
                                    : record.countryCode || record.phoneNumber
                                  }
                                </span>
                              </div>
                            )}
                            {record?.whatsappAvailable !== undefined && (
                              <div>
                                {record.whatsappAvailable ? (
                                  <Tag color="green" style={{ fontSize: '10px' }}>
                                    <MessageOutlined style={{ marginRight: '2px' }} />
                                    WhatsApp Available
                                  </Tag>
                                ) : (
                                  <Tag color="default" style={{ fontSize: '10px' }}>
                                    No WhatsApp
                                  </Tag>
                                )}
                              </div>
                            )}
                          </div>
                        )
                      },
                      {
                        title: 'Requirements',
                        key: 'requirements',
                        render: (_, record: PropertyRequest) => (
                          <div style={{ fontSize: '12px', lineHeight: '1.6' }}>
                            <div><EnvironmentOutlined /> <strong>Area/City:</strong> {record?.city || 'N/A'}</div>
                            {record?.stationName && (
                              <div><EnvironmentOutlined /> <strong>Stations:</strong> {record.stationName}</div>
                            )}
                            <div><DollarOutlined /> <strong>Rent Budget:</strong> ¥{record?.rentBudget ? (typeof record.rentBudget === 'string' ? record.rentBudget : record.rentBudget.toLocaleString()) : '0'}</div>
                            {record?.initialCost && (
                              <div><DollarOutlined /> <strong>Initial Cost:</strong> ¥{typeof record.initialCost === 'string' ? record.initialCost : record.initialCost.toLocaleString()}</div>
                            )}
                            <div><strong>Residents:</strong> {record?.residents || 'N/A'}</div>
                            {record?.residents === 'alone' ? (
                              <div><strong>Persons:</strong> 1</div>
                            ) : (record?.residents === 'family' || record?.residents === 'friends') && record?.numberOfPersons ? (
                              <div><strong>Persons:</strong> {record.numberOfPersons}</div>
                            ) : record?.residents === 'couple' ? (
                              <div><strong>Persons:</strong> 2</div>
                            ) : null}
                            {record?.moveInDate && (
                              <div><CalendarOutlined /> <strong>Move-in Date:</strong> {new Date(record.moveInDate).toLocaleDateString()}</div>
                            )}
                            {record?.layout && (
                              <div><strong>Layout:</strong> {record.layout}</div>
                            )}
                            {record?.japaneseLevel && (
                              <div><strong>Japanese Level:</strong> {record.japaneseLevel}</div>
                            )}
                            {record?.visaType && (
                              <div><strong>Visa Type:</strong> {record.visaType}</div>
                            )}
                            {record?.hasChildrenUnder10 && (
                              <div><strong>Children:</strong> {record.hasChildrenUnder10 === 'yes' ? 'Yes' : 'No'}</div>
                            )}
                            {record?.source && (
                              <div><Tag color="blue" style={{ fontSize: '11px', marginTop: 4 }}>{record.source}</Tag></div>
                            )}
                          </div>
                        )
                      },
                      {
                        title: 'Move-in Date',
                        dataIndex: 'moveInDate',
                        key: 'moveInDate',
                        render: (date: string) => date ? new Date(date).toLocaleDateString() : t('apartmentInquiries.notAvailable', 'N/A')
                      },
                      {
                        title: t('apartmentInquiries.status', 'Status'),
                        dataIndex: 'status',
                        key: 'status',
                        render: (status: string, record: PropertyRequest) => (
                          <Space>
                            <Tag color={
                              status === 'pending' ? 'blue' : 
                              status === 'in-progress' ? 'orange' : 
                              status === 'assigned' ? 'purple' :
                              status === 'completed' ? 'green' : 'red'
                            }>
                              {status ? status.replace('-', ' ').charAt(0).toUpperCase() + status.slice(1) : t('apartmentInquiries.pending', 'Pending')}
                            </Tag>
                            <Dropdown
                              menu={{
                                items: [
                                  {
                                    key: 'pending',
                                    label: t('apartmentInquiries.pending', 'Pending'),
                                    onClick: () => handleUpdateStatus(record._id, 'pending'),
                                    disabled: status === 'pending'
                                  },
                                  {
                                    key: 'in-progress',
                                    label: t('apartmentInquiries.inProgress', 'In Progress'),
                                    onClick: () => handleUpdateStatus(record._id, 'in-progress'),
                                    disabled: status === 'in-progress'
                                  },
                                  {
                                    key: 'assigned',
                                    label: t('apartmentInquiries.assigned', 'Assigned'),
                                    onClick: () => handleUpdateStatus(record._id, 'assigned'),
                                    disabled: status === 'assigned'
                                  },
                                  {
                                    key: 'completed',
                                    label: t('apartmentInquiries.completed', 'Completed'),
                                    onClick: () => handleUpdateStatus(record._id, 'completed'),
                                    disabled: status === 'completed'
                                  },
                                  {
                                    key: 'cancelled',
                                    label: t('apartmentInquiries.cancelled', 'Cancelled'),
                                    onClick: () => handleUpdateStatus(record._id, 'cancelled'),
                                    disabled: status === 'cancelled',
                                    danger: true
                                  }
                                ]
                              }}
                              trigger={['click']}
                              placement="bottomLeft"
                            >
                              <Button 
                                type="text" 
                                size="small" 
                                icon={<EditOutlined />}
                                style={{ padding: '2px 4px' }}
                              />
                            </Dropdown>
                          </Space>
                        )
                      },
                      {
                        title: t('apartmentInquiries.requestDate', 'Request Date'),
                        dataIndex: 'createdAt',
                        key: 'createdAt',
                        width: 130,
                        render: (date: string) => date ? new Date(date).toLocaleDateString() : t('apartmentInquiries.notAvailable', 'N/A')
                      },
                      {
                        title: t('apartmentInquiries.actions', 'Actions'),
                        key: 'actions',
                        width: 350,
                        fixed: 'right' as const,
                        render: (_, record: PropertyRequest) => (
                          <Space>
                            <Button type="link" icon={<EyeOutlined />} onClick={() => handleViewRequest(record)}>
                              View
                            </Button>
                            <Button type="link" icon={<MailOutlined />} onClick={() => handleSendEmail(record)}>
                              Email
                            </Button>
                            <Button 
                              type="primary" 
                              size="small"
                              loading={processingRequests.has(record._id)}
                              onClick={() => handleStartProcessing(record)}
                              icon={<MessageOutlined />}
                            >
                              Go to ChatSpot
                            </Button>
                            <Popconfirm
                              title={t('apartmentInquiries.deleteRequestTitle', 'Delete this request?')}
                              description={t('apartmentInquiries.deleteRequestDescription', 'Are you sure you want to delete this request? This action cannot be undone.')}
                              onConfirm={() => handleDeleteRequest(record)}
                              okText={t('apartmentInquiries.yes', 'Yes')}
                              cancelText={t('apartmentInquiries.no', 'No')}
                              okType="danger"
                            >
                              <Button 
                                type="link" 
                                danger 
                                icon={<DeleteOutlined />}
                                style={{ color: '#ff4d4f', fontWeight: 500 }}
                              >
                                Delete
                              </Button>
                            </Popconfirm>
                          </Space>
                        )
                      }
                    ]}
                    rowKey="_id"
                    // Show ALL agent property requests (no 10-row pagination limit)
                    pagination={false}
                  />
                </div>
              )
            },
            {
              key: 'visit-requests',
              label: (
                <span>
                  <CalendarOutlined />
                  {t('apartmentInquiries.visitRequests', 'Visit Requests')} ({allVisitRows.length}) {!isAuthenticated && <Tag color="orange">{t('apartmentInquiries.loginRequired', 'Login Required')}</Tag>}
                </span>
              ),
              children: (
                <div>
                  {!isAuthenticated && (
                    <Alert
                      message={t('apartmentInquiries.authRequiredTitle', 'Authentication Required')}
                      description={t('apartmentInquiries.authRequiredDescriptionVisit', 'Please log in as an admin user to view visit requests.')}
                      type="warning"
                      showIcon
                      style={{ marginBottom: 16 }}
                    />
                  )}
                  <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                    <Col span={8}>
                      <Input
                        placeholder={t('apartmentInquiries.searchVisitRequests', 'Search visit requests...')}
                        prefix={<SearchOutlined />}
                      />
                    </Col>
                    <Col span={8}>
                      <Select
                        placeholder={t('apartmentInquiries.filterByStatus', 'Filter by status')}
                        style={{ width: '100%' }}
                      >
                        <Option value="all">All Status</Option>
                        <Option value="pending">Pending</Option>
                        <Option value="confirmed">Confirmed</Option>
                        <Option value="cancelled">Cancelled</Option>
                      </Select>
                    </Col>
                    <Col span={8}>
                      <Space>
                        <Button 
                          icon={<DeleteOutlined />} 
                          danger
                          disabled={selectedVisitRowKeys.length === 0}
                          loading={deleteConfirmLoading}
                          onClick={handleDeleteMultipleVisits}
                        >
                          {t('apartmentInquiries.deleteSelected', 'Delete Selected')} ({selectedVisitRowKeys.length})
                        </Button>
                        <Button onClick={loadVisitRequests}>{t('apartmentInquiries.refresh', 'Refresh')}</Button>
                      </Space>
                    </Col>
                  </Row>

                  <Table
                    dataSource={allVisitRows}
                    loading={loadingAppointments}
                    rowSelection={visitRowSelection}
                    columns={[
                      {
                        title: 'Customer',
                        key: 'customer',
                        render: (_, record: any) => (
                          <div>
                            <div style={{ fontWeight: 'bold' }}>
                              {record.userName || 'Unknown User'}
                            </div>
                            <div style={{ fontSize: '12px', color: '#666' }}>
                              {record.userEmail || 'Unknown Email'}
                            </div>
                          </div>
                        )
                      },
                      {
                        title: 'Apartment',
                        key: 'apartment',
                        render: (_, record: any) => (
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
                        render: (_, record: any) => (
                          <div>
                            <div style={{ fontWeight: 'bold' }}>
                              {record.preferredDate ? new Date(record.preferredDate).toLocaleDateString() : 'N/A'}
                            </div>
                            <div style={{ fontSize: '12px', color: '#666' }}>
                              {record.preferredTime || 'N/A'}
                            </div>
                          </div>
                        )
                      },
                      {
                        title: t('apartmentInquiries.status', 'Status'),
                        dataIndex: 'status',
                        key: 'status',
                        render: (status: string) => (
                          <Tag color={
                            status === 'pending' ? 'blue' : 
                            status === 'confirmed' ? 'green' : status === 'completed' ? 'purple' : 'red'
                          }>
                            {status?.charAt(0).toUpperCase() + status?.slice(1)}
                          </Tag>
                        )
                      },
                      {
                        title: 'Created Date',
                        dataIndex: 'createdAt',
                        key: 'createdAt',
                        render: (date: string) => date ? new Date(date).toLocaleDateString() : t('apartmentInquiries.notAvailable', 'N/A')
                      },
                      {
                        title: t('apartmentInquiries.actions', 'Actions'),
                        key: 'actions',
                        width: 120,
                        fixed: 'right' as const,
                        render: (_, record: any) => (
                          <Popconfirm
                            title="Delete this visit request?"
                            description="Are you sure you want to delete this visit request? This action cannot be undone."
                            onConfirm={() => handleDeleteSingleVisit(record._id)}
                            okText="Yes"
                            cancelText="No"
                            okType="danger"
                          >
                            <Button 
                              type="link" 
                              danger 
                              icon={<DeleteOutlined />}
                              size="small"
                              loading={deleteConfirmLoading}
                            >
                              Delete
                            </Button>
                          </Popconfirm>
                        )
                      }
                    ]}
                    rowKey="_id"
                    pagination={{
                      pageSize: 10,
                      showSizeChanger: true,
                      showQuickJumper: true,
                      showTotal: (total, range) => t('apartmentInquiries.paginationVisitRequests', '{{range0}}-{{range1}} of {{total}} visit requests', { range0: range[0], range1: range[1], total }),
                    }}
                  />
                </div>
              )
            }
          ]}
        />
      </Content>

      {/* Property Request Detail Drawer */}
      <Drawer
        title={t('apartmentInquiries.propertyRequestDetails', 'Property Request Details')}
        placement="right"
        onClose={() => setRequestDrawerVisible(false)}
        open={requestDrawerVisible}
        width={600}
      >
        {selectedRequest && (
          <div>
            <Title level={4}>{selectedRequest?.customerName || t('apartmentInquiries.unknownCustomer', 'Unknown Customer')}</Title>
            <Text type="secondary">{selectedRequest?.customerEmail || t('apartmentInquiries.notAvailable', 'N/A')}</Text>
            {selectedRequest?.seahomeEmail && (
              <>
                <br />
                <Text type="secondary" style={{ color: '#1890ff', fontWeight: '500' }}>
                  <MailOutlined style={{ marginRight: '4px' }} />
                  {t('apartmentInquiries.seahomeEmail', 'SeaHome Email')}: {selectedRequest.seahomeEmail}
                </Text>
              </>
            )}
            <br />
            <Text type="secondary">{t('apartmentInquiries.customerId', 'Customer ID')}: {selectedRequest.customerId}</Text>
            <br />
            <br />
            <Title level={5}>{t('apartmentInquiries.requirements', 'Requirements')}</Title>
            <Row gutter={[16, 8]}>
              <Col span={12}>
                <Text strong>{t('apartmentInquiries.areaCity', 'Area / City')}:</Text> {selectedRequest.city || t('apartmentInquiries.notAvailable', 'N/A')}
              </Col>
              <Col span={12}>
                <Text strong>{t('apartmentInquiries.stations', 'Stations')}:</Text> {selectedRequest.stationName || selectedRequest.station || t('apartmentInquiries.notSpecified', 'Not specified')}
              </Col>
              <Col span={12}>
                <Text strong>{t('apartmentInquiries.rentBudgetJpy', 'Rent Budget (Japanese Yen)')}:</Text> ¥{selectedRequest.rentBudget ? (typeof selectedRequest.rentBudget === 'string' ? selectedRequest.rentBudget : selectedRequest.rentBudget.toLocaleString()) : '0'}
              </Col>
              <Col span={12}>
                <Text strong>{t('apartmentInquiries.initialCostJpy', 'Initial Cost Budget Maximum (Japanese Yen)')}:</Text> ¥{selectedRequest.initialCost ? (typeof selectedRequest.initialCost === 'string' ? selectedRequest.initialCost : selectedRequest.initialCost.toLocaleString()) : '0'}
              </Col>
              <Col span={12}>
                <Text strong>{t('apartmentInquiries.numberOfResidents', 'Number of Residents')}:</Text> {selectedRequest.residents || t('apartmentInquiries.notAvailable', 'N/A')}
              </Col>
              {selectedRequest.residents === 'alone' ? (
                <Col span={12}>
                  <Text strong>{t('apartmentInquiries.numberOfPersons', 'Number of Persons')}:</Text> 1
                </Col>
              ) : (selectedRequest.residents === 'family' || selectedRequest.residents === 'friends') && selectedRequest.numberOfPersons ? (
                <Col span={12}>
                  <Text strong>{t('apartmentInquiries.numberOfPersons', 'Number of Persons')}:</Text> {selectedRequest.numberOfPersons}
                </Col>
              ) : selectedRequest.residents === 'couple' ? (
                <Col span={12}>
                  <Text strong>{t('apartmentInquiries.numberOfPersons', 'Number of Persons')}:</Text> 2
                </Col>
              ) : null}
              <Col span={12}>
                <Text strong>{t('apartmentInquiries.moveInDate', 'Move-in Date')}:</Text> {selectedRequest.moveInDate ? new Date(selectedRequest.moveInDate).toLocaleDateString() : t('apartmentInquiries.notAvailable', 'N/A')}
              </Col>
              <Col span={12}>
                <Text strong>{t('apartmentInquiries.layoutRooms', 'Layout (Number of Rooms)')}:</Text> {selectedRequest.layout || t('apartmentInquiries.notAvailable', 'N/A')}
              </Col>
              {selectedRequest.japaneseLevel && (
                <Col span={12}>
                  <Text strong>{t('apartmentInquiries.japaneseLanguageAbility', 'Japanese Language Ability')}:</Text> {selectedRequest.japaneseLevel}
                </Col>
              )}
              {selectedRequest.visaType && (
                <Col span={12}>
                  <Text strong>{t('apartmentInquiries.visaType', 'Visa Type')}:</Text> {selectedRequest.visaType}
                </Col>
              )}
              {selectedRequest.hasChildrenUnder10 && (
                <Col span={12}>
                  <Text strong>{t('apartmentInquiries.childrenUnder10', 'Children Under 10')}:</Text> {selectedRequest.hasChildrenUnder10 === 'yes' ? t('apartmentInquiries.yes', 'Yes') : t('apartmentInquiries.no', 'No')}
                </Col>
              )}
            </Row>
            <br />
            {selectedRequest.additionalNotes && (
              <>
                <Title level={5}>{t('apartmentInquiries.additionalNotes', 'Additional Notes')}</Title>
                <Text>{selectedRequest.additionalNotes}</Text>
                <br />
                <br />
              </>
            )}
            <Title level={5}>{t('apartmentInquiries.status', 'Status')}</Title>
            <Tag color={
              selectedRequest.status === 'pending' ? 'blue' : 
              selectedRequest.status === 'in-progress' ? 'orange' : 
              selectedRequest.status === 'completed' ? 'green' : 'red'
            }>
              {selectedRequest.status?.replace('-', ' ').charAt(0).toUpperCase() + selectedRequest.status?.slice(1) || t('apartmentInquiries.pending', 'Pending')}
            </Tag>
            <br />
            <br />
            <Title level={5}>{t('apartmentInquiries.requestInformation', 'Request Information')}</Title>
            <Text>{t('apartmentInquiries.requestDate', 'Request Date')}: {new Date(selectedRequest.createdAt).toLocaleString()}</Text>
            <br />
            <Text>{t('apartmentInquiries.lastUpdated', 'Last Updated')}: {new Date(selectedRequest.updatedAt).toLocaleString()}</Text>
            {selectedRequest.assignedAgent && (
              <>
                <br />
                <Text>{t('apartmentInquiries.assignedAgent', 'Assigned Agent')}: {
                  typeof selectedRequest.assignedAgent === 'object' && selectedRequest.assignedAgent.name
                    ? selectedRequest.assignedAgent.name
                    : typeof selectedRequest.assignedAgent === 'string'
                    ? selectedRequest.assignedAgent
                    : t('apartmentInquiries.notAvailable', 'N/A')
                }</Text>
                {typeof selectedRequest.assignedAgent === 'object' && selectedRequest.assignedAgent.email && (
                  <Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
                    {selectedRequest.assignedAgent.email}
                  </Text>
                )}
              </>
            )}
            {selectedRequest.responseMessage && (
              <>
                <br />
                <br />
                <Title level={5}>{t('apartmentInquiries.responseMessage', 'Response Message')}</Title>
                <Text>{selectedRequest.responseMessage}</Text>
              </>
            )}
          </div>
        )}
      </Drawer>

      {/* Email Modal */}
      <Modal
        title={t('apartmentInquiries.sendEmail', 'Send Email')}
        open={emailModalVisible}
        onCancel={() => {
          setEmailModalVisible(false);
          emailForm.resetFields();
          setAttachments([]);
        }}
        footer={null}
        width={600}
      >
        <Form
          form={emailForm}
          layout="vertical"
          onFinish={handleEmailSubmit}
        >
          <Form.Item name="customerId" hidden>
            <Input />
          </Form.Item>
          <Form.Item name="customerName" hidden>
            <Input />
          </Form.Item>
          <Form.Item name="requestId" hidden>
            <Input />
          </Form.Item>
          <Form.Item
            label={t('apartmentInquiries.to', 'To')}
            name="to"
            rules={[{ required: true, message: t('apartmentInquiries.enterRecipientEmail', 'Please enter recipient email') }]}
          >
            <Input placeholder={t('apartmentInquiries.recipientEmail', 'Recipient email')} />
          </Form.Item>
          <Form.Item
            label={t('apartmentInquiries.subject', 'Subject')}
            name="subject"
            rules={[{ required: true, message: t('apartmentInquiries.enterEmailSubject', 'Please enter email subject') }]}
          >
            <Input placeholder={t('apartmentInquiries.emailSubjectPlaceholder', 'Email subject')} />
          </Form.Item>
          <Form.Item
            label={t('apartmentInquiries.message', 'Message')}
            name="message"
            rules={[{ required: true, message: t('apartmentInquiries.enterEmailMessage', 'Please enter email message') }]}
          >
            <TextArea rows={8} placeholder={t('apartmentInquiries.emailMessagePlaceholder', 'Email message')} />
          </Form.Item>
          
          <Form.Item
            label={t('apartmentInquiries.pdfAttachments', 'PDF Attachments')}
            name="attachments"
          >
            <div>
              <Upload
                accept=".pdf"
                beforeUpload={(file) => {
                  // Prevent automatic upload
                  return false;
                }}
                onChange={(info) => {
                  console.log('🔍 Upload onChange triggered:', info);
                  console.log('🔍 File list:', info.fileList);
                  console.log('🔍 File status:', info.file.status);
                  console.log('🔍 Current attachments length:', attachments.length);
                  
                  const newAttachments = info.fileList
                    .filter(file => file.originFileObj) // Only include files with originFileObj
                    .map(file => ({
                      file: file.originFileObj as File,
                      name: file.name,
                      size: file.size || 0
                    }));
                  console.log('🔍 New attachments:', newAttachments);
                  console.log('🔍 New attachments length:', newAttachments.length);
                  setAttachments(newAttachments);
                }}
                fileList={attachments.map((att, index) => {
                  console.log('🔍 Creating fileList item:', att);
                  return {
                    uid: index.toString(),
                    name: att.name,
                    size: att.size,
                    status: 'done'
                  };
                })}
                maxCount={5}
              >
                <Button icon={<UploadOutlined />} type="dashed">
                  {t('apartmentInquiries.addPdfAttachment', 'Add PDF Attachment')}
                </Button>
              </Upload>
              <Text type="secondary" style={{ fontSize: '12px', display: 'block', marginTop: '8px' }}>
                {t('apartmentInquiries.maxPdfFiles', 'Maximum 5 PDF files, 10MB each')}
              </Text>
              {attachments.length >= 2 && (
                <div style={{ marginTop: '12px' }}>
                  <Button 
                    type="dashed" 
                    icon={<MergeCellsOutlined />}
                    onClick={handleMergePdf}
                    loading={isMergingPdf}
                    style={{ marginRight: '8px' }}
                  >
                    {t('apartmentInquiries.mergePdfFiles', 'Merge PDF Files')} ({attachments.length} {t('apartmentInquiries.files', 'files')})
                  </Button>
                  <Text type="secondary" style={{ fontSize: '11px' }}>
                    {t('apartmentInquiries.combinePdfs', 'Combine multiple PDFs into one file')}
                  </Text>
                </div>
              )}
              {/* Debug info */}
              <div style={{ marginTop: '8px', fontSize: '10px', color: '#999' }}>
                {t('apartmentInquiries.debug', 'Debug')}: {attachments.length} {t('apartmentInquiries.filesSelected', 'files selected')}
              </div>
            </div>
          </Form.Item>
          
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" icon={<SendOutlined />}>
                {t('apartmentInquiries.sendEmail', 'Send Email')}
              </Button>
              <Button onClick={() => {
                setEmailModalVisible(false);
                emailForm.resetFields();
                setAttachments([]);
              }}>
                {t('apartmentInquiries.cancel', 'Cancel')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Assign Agent Modal */}
      <Modal
        title={t('apartmentInquiries.assignAgent', 'Assign Agent')}
        open={assignModalVisible}
        onCancel={() => {
          setAssignModalVisible(false);
          assignForm.resetFields();
        }}
        footer={null}
        width={500}
      >
        <Form
          form={assignForm}
          layout="vertical"
          onFinish={handleAssignSubmit}
        >
          <Form.Item
            label={t('apartmentInquiries.requestId', 'Request ID')}
            name="requestId"
            hidden
          >
            <Input />
          </Form.Item>
          <Form.Item
            label={t('apartmentInquiries.customerName', 'Customer Name')}
            name="customerName"
          >
            <Input disabled />
          </Form.Item>
          <Form.Item
            label={t('apartmentInquiries.agentName', 'Agent Name')}
            name="agentName"
            rules={[{ required: true, message: t('apartmentInquiries.selectAgent', 'Please select an agent') }]}
          >
            <Select placeholder={t('apartmentInquiries.selectAgentPlaceholder', 'Select an agent')}>
              <Option value="Agent Tanaka">Agent Tanaka</Option>
              <Option value="Agent Suzuki">Agent Suzuki</Option>
              <Option value="Agent Yamamoto">Agent Yamamoto</Option>
              <Option value="Sachintha Abeysinghe">Sachintha Abeysinghe</Option>
              <Option value="Agent Kimura">Agent Kimura</Option>
              <Option value="Agent Sato">Agent Sato</Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" icon={<UserAddOutlined />}>
                {t('apartmentInquiries.assignAgent', 'Assign Agent')}
              </Button>
              <Button onClick={() => {
                setAssignModalVisible(false);
                assignForm.resetFields();
              }}>
                {t('apartmentInquiries.cancel', 'Cancel')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Standalone Merge PDF Modal */}
      <Modal
        title={t('apartmentInquiries.mergePdfFiles', 'Merge PDF Files')}
        open={mergePdfModalVisible}
        onCancel={() => {
          setMergePdfModalVisible(false);
          setMergePdfFiles([]);
        }}
        footer={null}
        width={600}
      >
        <div>
          <Text style={{ display: 'block', marginBottom: '16px' }}>
            {t('apartmentInquiries.selectMultiplePdfs', 'Select multiple PDF files to merge them into a single document.')}
          </Text>
          
          <Upload
            accept=".pdf"
            beforeUpload={(file) => {
              // Prevent automatic upload
              return false;
            }}
            onChange={(info) => {
              console.log('🔍 Standalone merge upload onChange:', info);
              
              const newFiles = info.fileList
                .filter(file => file.originFileObj)
                .map(file => ({
                  file: file.originFileObj as File,
                  name: file.name,
                  size: file.size || 0
                }));
              
              console.log('🔍 New merge files:', newFiles);
              setMergePdfFiles(newFiles);
            }}
            fileList={mergePdfFiles.map((file, index) => ({
              uid: index.toString(),
              name: file.name,
              size: file.size,
              status: 'done'
            }))}
            maxCount={10}
          >
            <Button icon={<UploadOutlined />} type="dashed" style={{ width: '100%' }}>
              {t('apartmentInquiries.selectPdfFiles', 'Select PDF Files')}
            </Button>
          </Upload>
          
          <Text type="secondary" style={{ fontSize: '12px', display: 'block', marginTop: '8px' }}>
            {t('apartmentInquiries.maxPdfFilesMerge', 'Maximum 10 PDF files, 10MB each. At least 2 files required.')}
          </Text>
          
          {mergePdfFiles.length > 0 && (
            <div style={{ marginTop: '16px' }}>
              <Text strong>{t('apartmentInquiries.selectedFiles', 'Selected Files')} ({mergePdfFiles.length}):</Text>
              <List
                size="small"
                dataSource={mergePdfFiles}
                renderItem={(file, index) => (
                  <List.Item>
                    <Space>
                      <FileTextOutlined />
                      <Text>{file.name}</Text>
                      <Text type="secondary">({(file.size / 1024 / 1024).toFixed(2)} MB)</Text>
                    </Space>
                  </List.Item>
                )}
              />
            </div>
          )}
          
          <div style={{ marginTop: '24px', textAlign: 'right' }}>
            <Space>
              <Button 
                type="primary" 
                icon={<MergeCellsOutlined />}
                onClick={handleStandaloneMergePdf}
                loading={isMergingStandalonePdf}
                disabled={mergePdfFiles.length < 2}
              >
                {t('apartmentInquiries.mergePdfFiles', 'Merge PDF Files')}
              </Button>
              <Button onClick={() => {
                setMergePdfModalVisible(false);
                setMergePdfFiles([]);
              }}>
                {t('apartmentInquiries.cancel', 'Cancel')}
              </Button>
            </Space>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        title={t('apartmentInquiries.deleteRequest', 'Delete Request')}
        open={deleteModalVisible}
        onCancel={() => {
          setDeleteModalVisible(false);
          setItemToDelete(null);
        }}
        onOk={handleDeleteConfirm}
        confirmLoading={deleteConfirmLoading}
        okText={t('apartmentInquiries.delete', 'Delete')}
        cancelText={t('apartmentInquiries.cancel', 'Cancel')}
        okType="danger"
      >
        <p>{t('apartmentInquiries.deleteRequestConfirm', 'Are you sure you want to delete this request?')}</p>
        {itemToDelete && (
          <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
            <Text strong>{t('apartmentInquiries.customer', 'Customer')}:</Text> {itemToDelete?.customerName || t('apartmentInquiries.unknownCustomer', 'Unknown Customer')}<br />
            <Text strong>{t('apartmentInquiries.email', 'Email')}:</Text> {itemToDelete?.customerEmail || t('apartmentInquiries.notAvailable', 'N/A')}<br />
            <Text strong>{t('apartmentInquiries.city', 'City')}:</Text> {itemToDelete?.city || t('apartmentInquiries.notAvailable', 'N/A')}<br />
            <Text strong>{t('apartmentInquiries.status', 'Status')}:</Text> {itemToDelete?.status || t('apartmentInquiries.notAvailable', 'N/A')}
          </div>
        )}
        <p style={{ color: '#ff4d4f', marginTop: '8px' }}>
          <ExclamationCircleOutlined /> {t('apartmentInquiries.cannotUndo', 'This action cannot be undone.')}
        </p>
      </Modal>
    </Layout>
  );
};

export default ApartmentInquiryDashboard;