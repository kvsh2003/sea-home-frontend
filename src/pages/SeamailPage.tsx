import React, { useState, useEffect, useRef } from 'react';
import './SeamailPage.css';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import { io, Socket } from 'socket.io-client';
import { getSocketUrl } from '../config/api';
import {
  Layout,
  Menu,
  Card,
  Button,
  Space,
  Typography,
  Input,
  Badge,
  Divider,
  List,
  Avatar,
  Tag,
  Tabs,
  Row,
  Col,
  Drawer,
  Tooltip,
  Dropdown,
  Modal,
  Descriptions,
  Form,
  message,
  Upload,
  Spin,
  Empty,
  AutoComplete,
  Image
} from 'antd';
import {
  InboxOutlined,
  EditOutlined,
  SendOutlined,
  FileTextOutlined,
  DeleteOutlined,
  MailOutlined,
  SearchOutlined,
  SettingOutlined,
  MessageOutlined,
  VideoCameraOutlined,
  TeamOutlined,
  StarOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  FolderOutlined,
  MenuOutlined,
  ReloadOutlined,
  FilterOutlined,
  MoreOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  DownloadOutlined,
  PaperClipOutlined,
  LinkOutlined,
  SmileOutlined,
  CloudOutlined,
  PictureOutlined,
  LockOutlined,
  MinusOutlined,
  BorderOutlined,
  CloseOutlined,
  DownOutlined
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import communicationService from '../services/communicationService';
import { API_BASE_URL } from '../config/api';

const { Header, Sider, Content } = Layout;
const { Text, Title } = Typography;
const { Search } = Input;
const { TextArea } = Input;
const { TabPane } = Tabs;

type MailSection = 'inbox' | 'compose' | 'sent' | 'drafts' | 'spam' | 'trash';
type InboxCategory = 'social' | 'promotions' | 'updates' | 'forums';
type OrganizationTool = 'labels' | 'starred' | 'snoozed' | 'important' | 'all-mail';

interface Email {
  id: string;
  from: string;
  fromEmail: string;
  to?: string;
  toEmail?: string;
  subject: string;
  preview: string;
  body: string;
  date: string;
  read: boolean;
  starred: boolean;
  important: boolean;
  category?: InboxCategory;
  labels?: string[];
  attachments?: Array<{
    name: string;
    size: number;
    type: string;
  }>;
}

const SeamailPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  
  // Check if we're on the admin seamail page
  const isAdminPage = location.pathname.startsWith('/admin/seamail');
  const [selectedSection, setSelectedSection] = useState<MailSection>('inbox');
  const [selectedCategory, setSelectedCategory] = useState<InboxCategory | null>(null);
  const [selectedOrganization, setSelectedOrganization] = useState<OrganizationTool | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuVisible, setMobileMenuVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [composeDrawerVisible, setComposeDrawerVisible] = useState(false);
  const [composeForm] = Form.useForm();
  const [composeMinimized, setComposeMinimized] = useState(false);
  const [composeMaximized, setComposeMaximized] = useState(false);
  const [attachments, setAttachments] = useState<any[]>([]);
  const [loadingEmails, setLoadingEmails] = useState(false);
  const [emailOptions, setEmailOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [searchingEmails, setSearchingEmails] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);
  const socketInitialized = useRef(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewFile, setPreviewFile] = useState<{ url: string; name: string; type: string } | null>(null);
  const [companyEmails, setCompanyEmails] = useState<any[]>([]);
  const [loadingCompanyEmails, setLoadingCompanyEmails] = useState(false);

  // Check for message from navigation state
  React.useEffect(() => {
    if (location.state?.message) {
      // Pre-fill the compose form with the message
      setComposeDrawerVisible(true);
      composeForm.setFieldsValue({
        to: 'info@seahomenet.com', // SeaHome Info email
        subject: 'Required Documents for Application',
        message: location.state.message
      });
      // Clear the state to prevent showing again on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location.state, composeForm]);

  // Real email data from API
  const [emails, setEmails] = useState<Email[]>([]);

  // Fetch emails from API
  const fetchEmails = async () => {
    if (!user?._id && !user?.id) return;
    
    try {
      setLoadingEmails(true);
      const response = await communicationService.getMyCommunications({
        page: 1,
        limit: 100
      });
      
      if (response.success && response.data) {
        // Map communication data to Email interface
        const mappedEmails: Email[] = response.data.map((comm: any) => {
          const userId = user._id || user.id;
          const isInbox = comm.recipientId === userId || comm.recipientId?.toString() === userId?.toString();
          const senderName = comm.senderName || comm.senderId?.name || 'Unknown';
          const senderEmail = comm.senderEmail || comm.senderId?.email || comm.senderId?.seahomeEmail || 'unknown@seahomenet.com';
          const recipientName = comm.recipientName || comm.recipientId?.name || user?.name || 'User';
          const recipientEmail = comm.recipientEmail || comm.recipientId?.email || comm.recipientId?.seahomeEmail || user?.email || 'user@seahomenet.com';
          
          return {
            id: comm._id || comm.id,
            from: senderName,
            fromEmail: senderEmail,
            to: recipientName,
            toEmail: recipientEmail,
            subject: comm.subject || 'No Subject',
            preview: comm.message ? (comm.message.length > 100 ? comm.message.substring(0, 100) + '...' : comm.message) : '',
            body: comm.message || '',
            date: comm.createdAt ? new Date(comm.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
            read: comm.read || comm.status === 'read' || false,
            starred: comm.starred || false,
            important: comm.priority === 'high' || comm.priority === 'urgent' || false,
            category: comm.category === 'property_request' ? 'updates' : 
                     comm.category === 'user_support' ? 'updates' :
                     comm.category === 'team_coordination' ? 'social' :
                     comm.category === 'company_collaboration' ? 'promotions' : 'updates',
            attachments: comm.attachments || []
          };
        });
        
        setEmails(mappedEmails);
      } else {
        setEmails([]);
      }
    } catch (error) {
      console.error('Error fetching emails:', error);
      message.error('Failed to load emails');
      setEmails([]);
    } finally {
      setLoadingEmails(false);
    }
  };

  // Fetch company emails if user is a company
  const fetchCompanyEmails = async () => {
    if (user?.role !== 'company') return;
    
    try {
      setLoadingCompanyEmails(true);
      const token = localStorage.getItem('seahome_token');
      const response = await fetch(`${API_BASE_URL}/companies/my-company/emails`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setCompanyEmails(data.data || []);
        }
      }
    } catch (error) {
      console.error('Error loading company emails:', error);
    } finally {
      setLoadingCompanyEmails(false);
    }
  };

  // Fetch emails on component mount and when user changes
  React.useEffect(() => {
    if (user?._id || user?.id) {
      fetchEmails();
      if (user?.role === 'company') {
        fetchCompanyEmails();
      }
    }
  }, [user?._id, user?.id, user?.role]);

  // Initialize Socket.IO for real-time email updates
  useEffect(() => {
    if (socketInitialized.current) return;
    socketInitialized.current = true;

    const token = localStorage.getItem('seahome_token');
    const userId = user?._id || user?.id;
    if (!token || !userId) {
      console.log('⚠️ Socket.IO connection skipped - missing token or user');
      return;
    }

    const initializeSocket = () => {
      try {
        console.log('🔌 Initializing Socket.IO connection for Seamail...');
        const socketServerUrl = getSocketUrl();
        
        const newSocket = io(socketServerUrl, {
          auth: { token },
          transports: ['websocket', 'polling'],
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionAttempts: 5
        });

        newSocket.on('connect', () => {
          console.log('✅ Socket.IO connected for Seamail with ID:', newSocket.id);
          
          // Join user-specific room for email updates (backend uses user_${userId} format)
          // Backend expects { userId, role } format
          const userId = user._id || user.id;
          newSocket.emit('join', { 
            userId: userId,
            role: user.role || 'user'
          });
          
          // Also join the room directly using socket.join (if available)
          const userRoom = `user_${userId}`;
          // Note: socket.join is server-side only, so we rely on the 'join' event
          console.log('✅ Requested to join Seamail room:', userRoom);
        });

        newSocket.on('connect_error', (error) => {
          console.error('❌ Socket.IO connection error:', error);
        });

        newSocket.on('disconnect', () => {
          console.log('❌ Socket.IO disconnected');
        });

        // Listen for new communication/email notifications
        newSocket.on('notification', (data: any) => {
          console.log('🔔 Real-time notification received:', data);
          
          if (data.type === 'communication_received') {
            console.log('📧 New email received via socket:', data);
            // Refresh emails to show the new one
            fetchEmails();
            message.info(`New email: ${data.message || 'You have a new message'}`);
          }
        });

        // Listen for new communications directly
        newSocket.on('communication_received', (data: any) => {
          console.log('📧 New communication received via socket:', data);
          // Refresh emails to show the new one
          fetchEmails();
          message.info('You have a new email!');
        });

        // Listen for communication updates
        newSocket.on('communication_updated', (data: any) => {
          console.log('🔄 Communication updated via socket:', data);
          // Refresh emails to show updates
          fetchEmails();
        });

        setSocket(newSocket);

        return () => {
          console.log('🔌 Cleaning up Socket.IO connection');
          newSocket.disconnect();
        };
      } catch (error) {
        console.error('❌ Error initializing Socket.IO:', error);
      }
    };

    initializeSocket();

    // Cleanup on unmount
    return () => {
      if (socket) {
        console.log('🔌 Disconnecting Socket.IO on unmount');
        socket.disconnect();
      }
    };
  }, [user?._id, user?.id]);

  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const mainMenuItems = [
    {
      key: 'inbox',
      icon: <InboxOutlined />,
      label: 'Inbox',
      badge: emails.filter(e => !e.read).length
    },
    {
      key: 'sent',
      icon: <SendOutlined />,
      label: 'Sent'
    },
    {
      key: 'drafts',
      icon: <FileTextOutlined />,
      label: 'Drafts'
    },
    {
      key: 'spam',
      icon: <DeleteOutlined />,
      label: 'Spam (Junk)'
    },
    {
      key: 'trash',
      icon: <DeleteOutlined />,
      label: 'Trash (Bin)'
    }
  ];

  const categoryMenuItems = [
    {
      key: 'social',
      icon: <TeamOutlined />,
      label: 'Social'
    },
    {
      key: 'promotions',
      icon: <Tag />,
      label: 'Promotions'
    },
    {
      key: 'updates',
      icon: <ExclamationCircleOutlined />,
      label: 'Updates'
    },
    {
      key: 'forums',
      icon: <MessageOutlined />,
      label: 'Forums'
    }
  ];

  const organizationMenuItems = [
    {
      key: 'starred',
      icon: <StarOutlined />,
      label: 'Starred'
    },
    {
      key: 'snoozed',
      icon: <ClockCircleOutlined />,
      label: 'Snoozed'
    },
    {
      key: 'important',
      icon: <ExclamationCircleOutlined />,
      label: 'Important'
    },
    {
      key: 'all-mail',
      icon: <FolderOutlined />,
      label: 'All Mail'
    }
  ];

  const otherMenuItems = [
    {
      key: 'search',
      icon: <SearchOutlined />,
      label: 'Search Mail'
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Settings'
    },
    {
      key: 'chat',
      icon: <MessageOutlined />,
      label: 'Chat / Google Chat'
    },
    {
      key: 'meet',
      icon: <VideoCameraOutlined />,
      label: 'Meet'
    },
    {
      key: 'spaces',
      icon: <TeamOutlined />,
      label: 'Spaces'
    }
  ];

  const handleMenuClick = (key: string) => {
    if (['inbox', 'sent', 'drafts', 'spam', 'trash'].includes(key)) {
      setSelectedSection(key as MailSection);
      setSelectedCategory(null);
      setSelectedOrganization(null);
    } else if (['social', 'promotions', 'updates', 'forums'].includes(key)) {
      setSelectedCategory(key as InboxCategory);
      setSelectedSection('inbox');
      setSelectedOrganization(null);
    } else if (['starred', 'snoozed', 'important', 'all-mail'].includes(key)) {
      setSelectedOrganization(key as OrganizationTool);
      setSelectedSection('inbox');
      setSelectedCategory(null);
    } else if (key === 'search') {
      message.info('Search functionality coming soon');
    } else if (key === 'settings') {
      message.info('Settings page coming soon');
    } else if (key === 'chat') {
      navigate('/ChatSpot');
    } else if (key === 'meet') {
      message.info('Google Meet integration coming soon');
    } else if (key === 'spaces') {
      message.info('Spaces feature coming soon');
    }
    if (isMobile) {
      setMobileMenuVisible(false);
    }
  };

  const filteredEmails = emails.filter(email => {
    // Filter by section (inbox vs sent)
    if (selectedSection === 'inbox') {
      // Inbox: emails where user is recipient
      const isRecipient = email.toEmail === user?.seahomeEmail || email.toEmail === user?.email;
      if (!isRecipient) return false;
    } else if (selectedSection === 'sent') {
      // Sent: emails where user is sender
      const isSender = email.fromEmail === user?.seahomeEmail || email.fromEmail === user?.email;
      if (!isSender) return false;
    } else if (selectedSection === 'drafts') {
      // Drafts: not implemented yet
      return false;
    } else if (selectedSection === 'spam') {
      // Spam: not implemented yet
      return false;
    } else if (selectedSection === 'trash') {
      // Trash: not implemented yet
      return false;
    }

    // Filter by category
    if (selectedSection === 'inbox' && selectedCategory) {
      return email.category === selectedCategory;
    }
    
    // Filter by organization
    if (selectedOrganization === 'starred') {
      return email.starred;
    }
    if (selectedOrganization === 'important') {
      return email.important;
    }
    
    // Filter by search query
    if (searchQuery) {
      return email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
             email.preview.toLowerCase().includes(searchQuery.toLowerCase()) ||
             email.from.toLowerCase().includes(searchQuery.toLowerCase());
    }
    
    return true;
  });

  const handleComposeSubmit = async (values: any) => {
    const userId = user?._id || user?.id;
    if (!userId) {
      message.error('User not authenticated');
      return;
    }

    try {
      // Find recipient user by seahomeEmail
      const recipientEmail = values.to.trim();
      
      // Validate that it's a seahomenet.com email
      if (!recipientEmail.includes('@seahomenet.com')) {
        message.error('You can only send emails to @seahomenet.com addresses');
        return;
      }

      let recipientId = null;
      let recipientType: 'user' | 'admin' | 'company' = 'user';
      
      // Find recipient by seahomeEmail
      try {
        const token = localStorage.getItem('seahome_token');
        if (!token) {
          message.error('Authentication required. Please log in again.');
          return;
        }

        const apiUrl = `${API_BASE_URL}/users/find-by-email?email=${encodeURIComponent(recipientEmail)}`;
        console.log('🔍 Searching for recipient:', apiUrl);
        
        const response = await fetch(apiUrl, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            // Ensure we get the ID as a string
            recipientId = data.data._id ? String(data.data._id) : (data.data.id ? String(data.data.id) : null);
            console.log('✅ Found recipient:', {
              recipientId,
              email: data.data.seahomeEmail || data.data.email,
              role: data.data.role
            });
            // Determine recipient type based on role
            if (data.data.role === 'admin' || data.data.role === 'agent') {
              recipientType = 'admin';
            } else if (data.data.role === 'company') {
              recipientType = 'company';
            } else {
              recipientType = 'user';
            }
          } else {
            console.error('❌ No recipient data in response:', data);
            message.error('Recipient not found. Please check the email address.');
            return;
          }
        } else if (response.status === 404) {
          const errorData = await response.json().catch(() => ({}));
          message.error(errorData.message || 'Recipient not found. Please check the email address.');
          return;
        } else {
          const errorData = await response.json().catch(() => ({}));
          console.error('❌ Error response:', response.status, errorData);
          message.error(errorData.message || `Failed to find recipient (${response.status}). Please try again.`);
          return;
        }
      } catch (err: any) {
        console.error('❌ Error finding recipient:', err);
        
        // Check if it's a connection error
        if (err.message?.includes('Failed to fetch') || err.message?.includes('NetworkError') || err.code === 'ERR_CONNECTION_REFUSED') {
          message.error('Cannot connect to server. Please check if the backend server is running.');
        } else {
          message.error(err.message || 'Failed to find recipient. Please check the email address and try again.');
        }
        return;
      }

      if (!recipientId) {
        message.error('Recipient not found. Please check the email address.');
        return;
      }

      // Ensure recipientId is a string
      const recipientIdStr = String(recipientId);
      console.log('📧 Sending email to recipient:', {
        recipientId: recipientIdStr,
        recipientType,
        recipientEmail
      });

      // Determine sender type based on role
      const senderType = user.role === 'admin' || user.role === 'agent' ? 'admin' : 
                        user.role === 'company' ? 'company' : 'user';

      // Validate message is not empty
      if (!values.message || values.message.trim() === '') {
        message.error('Message is required');
        return;
      }

      // Upload attachments first if any exist
      let attachmentData: any[] = [];
      if (attachments.length > 0) {
        try {
          const token = localStorage.getItem('seahome_token');
          const formData = new FormData();
          
          // Add all files to FormData
          attachments.forEach((file: any) => {
            if (file.originFileObj) {
              formData.append('files', file.originFileObj);
            } else if (file instanceof File) {
              formData.append('files', file);
            }
          });

          console.log('📎 Uploading', attachments.length, 'attachments...');
          const uploadResponse = await fetch(`${API_BASE_URL}/communications/upload-attachments`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`
            },
            body: formData
          });

          if (uploadResponse.ok) {
            const uploadResult = await uploadResponse.json();
            if (uploadResult.success && uploadResult.data) {
              attachmentData = uploadResult.data;
              console.log('✅ Attachments uploaded:', attachmentData);
            } else {
              console.warn('⚠️ Upload response missing data:', uploadResult);
            }
          } else {
            const errorData = await uploadResponse.json().catch(() => ({}));
            console.error('❌ Failed to upload attachments:', errorData);
            message.warning('Failed to upload some attachments. Continuing without them...');
          }
        } catch (uploadError: any) {
          console.error('❌ Error uploading attachments:', uploadError);
          message.warning('Failed to upload attachments. Continuing without them...');
        }
      }

      // Send communication
      const communicationData: any = {
        senderId: String(user._id || user.id),
        senderType: senderType as 'user' | 'admin' | 'company',
        recipientId: recipientIdStr,
        recipientType: recipientType,
        subject: values.subject || 'No Subject',
        message: values.message.trim(),
        messageType: 'email',
        category: 'user_support'
      };

      // Add attachments only if they exist
      if (attachmentData.length > 0) {
        communicationData.attachments = attachmentData;
      }

      console.log('📧 Sending communication:', {
        senderId: communicationData.senderId,
        recipientId: communicationData.recipientId,
        subject: communicationData.subject,
        messageLength: communicationData.message.length
      });

      await communicationService.sendCommunication(communicationData);

      message.success('Email sent successfully!');
      composeForm.resetFields();
      setAttachments([]);
      setComposeDrawerVisible(false);
      
      // Refresh emails
      fetchEmails();
    } catch (error: any) {
      console.error('Error sending email:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      
      // Provide more specific error messages
      if (error.response?.status === 404) {
        message.error('Recipient not found. Please check the email address.');
      } else if (error.response?.status === 400) {
        message.error(error.response?.data?.message || 'Invalid request. Please check your input.');
      } else if (error.response?.status === 500) {
        message.error(error.response?.data?.message || 'Server error. Please try again later.');
      } else {
        message.error(error.response?.data?.message || error.message || 'Failed to send email. Please try again.');
      }
    }
  };

  const handleAttachmentChange = (info: any) => {
    let fileList = [...info.fileList];
    
    // Limit the number of files
    fileList = fileList.slice(-10);
    
    // Read from response and show file link
    fileList = fileList.map((file) => {
      if (file.response) {
        // Component will show file.url as link
        file.url = file.response.url;
      }
      return file;
    });
    
    setAttachments(fileList);
  };

  const beforeUpload = (file: any) => {
    const isValidType = file.type.startsWith('image/') || 
                       file.type === 'application/pdf' || 
                       file.type === 'application/msword' || 
                       file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
                       file.type.includes('text/') ||
                       file.type.includes('application/');
    
    if (!isValidType) {
      message.error('You can only upload images, PDFs, Word documents, or text files!');
      return Upload.LIST_IGNORE;
    }
    
    const isLt10M = file.size / 1024 / 1024 < 10;
    if (!isLt10M) {
      message.error('File must be smaller than 10MB!');
      return Upload.LIST_IGNORE;
    }
    
    return true;
  };

  const renderEmailList = () => {
    if (filteredEmails.length === 0) {
      return (
        <Card>
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <MailOutlined style={{ fontSize: '64px', color: '#d9d9d9', marginBottom: '16px' }} />
            <Title level={3} style={{ color: '#666', marginBottom: '8px' }}>
              No Emails
            </Title>
            <Text type="secondary" style={{ fontSize: '16px' }}>
              {searchQuery ? 'No emails match your search' : 'No emails in this section'}
            </Text>
          </div>
        </Card>
      );
    }

    return (
      <Card>
        <List
          dataSource={filteredEmails}
          renderItem={(email: Email) => (
            <List.Item
              style={{
                padding: '16px',
                borderBottom: '1px solid #f0f0f0',
                cursor: 'pointer',
                backgroundColor: email.read ? '#fff' : '#f6f8fa'
              }}
              onClick={async () => {
                // Mark as read via API
                if (!email.read) {
                  try {
                    await communicationService.markAsRead(email.id);
                    setEmails(emails.map(e => e.id === email.id ? { ...e, read: true } : e));
                  } catch (error) {
                    console.error('Error marking email as read:', error);
                  }
                }
                // Show email detail in same section
                setSelectedEmail(email);
              }}
            >
              <List.Item.Meta
                avatar={
                  <Avatar style={{ backgroundColor: '#1890ff' }}>
                    {email.from.charAt(0).toUpperCase()}
                  </Avatar>
                }
                title={
                  <Space>
                    <Text strong={!email.read} style={{ fontSize: '14px' }}>
                      {email.from}
                    </Text>
                    {email.starred && <StarOutlined style={{ color: '#faad14' }} />}
                    {email.important && <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />}
                    {email.category && (
                      <Tag color="blue" style={{ fontSize: '11px' }}>
                        {email.category}
                      </Tag>
                    )}
                  </Space>
                }
                description={
                  <div>
                    <Text strong={!email.read} style={{ fontSize: '13px', display: 'block', marginBottom: '4px' }}>
                      {email.subject}
                    </Text>
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      {email.preview}
                    </Text>
                    <div style={{ marginTop: '4px' }}>
                      <Text type="secondary" style={{ fontSize: '11px' }}>
                        {email.date}
                      </Text>
                    </div>
                  </div>
                }
              />
              <Space>
                {!email.read && <Badge status="processing" />}
                <Tooltip title="Star">
                  <Button
                    type="text"
                    icon={<StarOutlined style={{ color: email.starred ? '#faad14' : '#d9d9d9' }} />}
                    onClick={(e) => {
                      e.stopPropagation();
                      setEmails(emails.map(e => e.id === email.id ? { ...e, starred: !e.starred } : e));
                    }}
                  />
                </Tooltip>
                <Tooltip title="Delete">
                  <Button
                    type="text"
                    icon={<DeleteOutlined />}
                    onClick={(e) => {
                      e.stopPropagation();
                      setEmails(emails.filter(e => e.id !== email.id));
                      message.success('Email moved to trash');
                    }}
                  />
                </Tooltip>
              </Space>
            </List.Item>
          )}
        />
      </Card>
    );
  };

  const sidebarContent = (
    <div>
      <div style={{ padding: '16px', borderBottom: '1px solid #f0f0f0' }}>
        <Button
          type="primary"
          icon={<EditOutlined />}
          block
          onClick={() => {
            setComposeDrawerVisible(true);
            composeForm.resetFields();
          }}
          style={{ marginBottom: '8px' }}
        >
          Compose
        </Button>
        <Search
          placeholder="Search mail"
          allowClear
          onSearch={setSearchQuery}
          style={{ marginTop: '8px' }}
        />
      </div>

      <Menu
        mode="inline"
        selectedKeys={[selectedSection]}
        onClick={({ key }) => handleMenuClick(key)}
        style={{ borderRight: 0 }}
      >
        {mainMenuItems.map(item => (
          <Menu.Item key={item.key} icon={item.icon}>
            <Space>
              <span>{item.label}</span>
              {item.badge && item.badge > 0 && (
                <Badge count={item.badge} style={{ backgroundColor: '#1890ff' }} />
              )}
            </Space>
          </Menu.Item>
        ))}
      </Menu>

      <Divider style={{ margin: '8px 0' }} />

      <div style={{ padding: '0 16px', marginBottom: '8px' }}>
        <Text type="secondary" style={{ fontSize: '12px', fontWeight: 600 }}>
          INBOX CATEGORIES
        </Text>
      </div>
      <Menu
        mode="inline"
        selectedKeys={selectedCategory ? [selectedCategory] : []}
        onClick={({ key }) => handleMenuClick(key)}
        style={{ borderRight: 0 }}
      >
        {categoryMenuItems.map(item => (
          <Menu.Item key={item.key} icon={item.icon}>
            {item.label}
          </Menu.Item>
        ))}
      </Menu>

      <Divider style={{ margin: '8px 0' }} />

      <div style={{ padding: '0 16px', marginBottom: '8px' }}>
        <Text type="secondary" style={{ fontSize: '12px', fontWeight: 600 }}>
          ORGANIZATION TOOLS
        </Text>
      </div>
      <Menu
        mode="inline"
        selectedKeys={selectedOrganization ? [selectedOrganization] : []}
        onClick={({ key }) => handleMenuClick(key)}
        style={{ borderRight: 0 }}
      >
        {organizationMenuItems.map(item => (
          <Menu.Item key={item.key} icon={item.icon}>
            {item.label}
          </Menu.Item>
        ))}
      </Menu>

      <Divider style={{ margin: '8px 0' }} />

      <div style={{ padding: '0 16px', marginBottom: '8px' }}>
        <Text type="secondary" style={{ fontSize: '12px', fontWeight: 600 }}>
          OTHER SECTIONS
        </Text>
      </div>
      <Menu
        mode="inline"
        onClick={({ key }) => handleMenuClick(key)}
        style={{ borderRight: 0 }}
      >
        {otherMenuItems.map(item => (
          <Menu.Item key={item.key} icon={item.icon}>
            {item.label}
          </Menu.Item>
        ))}
      </Menu>

      {/* Company Email Addresses Section */}
      {user?.role === 'company' && (
        <>
          <Divider style={{ margin: '8px 0' }} />
          <div style={{ padding: '0 16px', marginBottom: '8px' }}>
            <Text type="secondary" style={{ fontSize: '12px', fontWeight: 600 }}>
              COMPANY EMAILS
            </Text>
          </div>
          <div style={{ padding: '0 16px', maxHeight: '300px', overflowY: 'auto' }}>
            {loadingCompanyEmails ? (
              <div style={{ textAlign: 'center', padding: '16px' }}>
                <Spin size="small" />
              </div>
            ) : companyEmails.length > 0 ? (
              <List
                size="small"
                dataSource={companyEmails}
                renderItem={(item: any) => (
                  <List.Item
                    style={{ padding: '8px 0', cursor: 'pointer' }}
                    onClick={() => {
                      navigator.clipboard.writeText(item.email);
                      message.success(`Email ${item.email} copied to clipboard!`);
                    }}
                  >
                    <List.Item.Meta
                      avatar={<Avatar icon={<MailOutlined />} size="small" style={{ backgroundColor: '#1890ff' }} />}
                      title={
                        <Text 
                          strong 
                          style={{ fontSize: '12px' }}
                          ellipsis={{ tooltip: item.email }}
                        >
                          {item.email}
                        </Text>
                      }
                    />
                  </List.Item>
                )}
              />
            ) : (
              <div style={{ textAlign: 'center', padding: '16px' }}>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  No company emails created yet
                </Text>
                <div style={{ marginTop: '8px' }}>
                  <Button
                    type="link"
                    size="small"
                    onClick={async () => {
                      // Navigate to company dashboard seamail section
                      const pathParts = location.pathname.split('/');
                      const companyName = pathParts[1];
                      if (companyName && companyName !== 'admin' && companyName !== 'seamail') {
                        const { getCompanyDashboardUrl: toDash } = await import('../utils/companyUtils');
                        navigate(toDash(companyName, user?.id || user?._id, 'seamail'));
                      } else {
                        // Try to get company name from user or API
                        if (user?.name && user.name.trim() && user.name !== 'company') {
                          const { getCompanyDashboardUrl } = await import('../utils/companyUtils');
                          navigate(getCompanyDashboardUrl(user.name, user.id || user._id, 'seamail'));
                        } else {
                          // Fallback to user dashboard
                          navigate('/user-dashboard');
                        }
                      }
                    }}
                  >
                    Create Email
                  </Button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          background: '#fff',
          padding: isMobile ? '0 12px' : '0 24px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <Space>
          {isMobile && (
            <Button
              type="text"
              icon={<MenuOutlined />}
              onClick={() => setMobileMenuVisible(true)}
            />
          )}
          <MailOutlined style={{ fontSize: '24px', color: '#1890ff' }} />
          <Title level={4} style={{ margin: 0 }}>
            Seamail
          </Title>
          {(user?.seahomeEmail || user?.email) && (
            <Tag color="blue" style={{ fontSize: '13px', padding: '4px 12px', borderRadius: '4px' }}>
              {user?.seahomeEmail || user?.email}
            </Tag>
          )}
        </Space>
        <Space>
          <Button
            type="text"
            icon={<ReloadOutlined />}
            onClick={() => {
              fetchEmails();
              message.info('Refreshing emails...');
            }}
            loading={loadingEmails}
          />
          <Button
            type="text"
            icon={<SettingOutlined />}
            onClick={() => message.info('Settings coming soon')}
          />
          <Button
            type="text"
            onClick={() => navigate(isAdminPage ? '/admin' : '/user-dashboard')}
          >
            Back to Dashboard
          </Button>
        </Space>
      </Header>

      <Layout>
        {!isMobile ? (
          <Sider
            width={250}
            className="seamail-sidebar"
            style={{
              background: '#fff',
              borderRight: '1px solid #f0f0f0',
              overflow: 'auto',
              height: 'calc(100vh - 64px)',
              position: 'fixed',
              left: 0,
              top: 64,
              scrollbarWidth: 'none', /* Firefox */
              msOverflowStyle: 'none' /* IE and Edge */
            }}
          >
            {sidebarContent}
          </Sider>
        ) : (
          <Drawer
            title="Seamail Menu"
            placement="left"
            onClose={() => setMobileMenuVisible(false)}
            open={mobileMenuVisible}
            width={280}
          >
            {sidebarContent}
          </Drawer>
        )}

        <Content
          style={{
            marginLeft: isMobile ? 0 : 250,
            padding: isMobile ? '12px' : '24px',
            background: '#f5f5f5',
            minHeight: 'calc(100vh - 64px)'
          }}
        >
          {loadingEmails ? (
            <div style={{ textAlign: 'center', padding: '50px' }}>
              <Spin size="large" />
              <div style={{ marginTop: 16 }}>
                <Text type="secondary">Loading emails...</Text>
              </div>
            </div>
          ) : selectedEmail ? (
            // Email Detail View
            <Card>
              <div style={{ marginBottom: 16 }}>
                <Space>
                  <Text strong style={{ fontSize: '20px' }}>
                    {selectedEmail.subject}
                  </Text>
                  {selectedEmail.starred && <StarOutlined style={{ color: '#faad14' }} />}
                  {selectedEmail.important && <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />}
                </Space>
              </div>

              <Divider />

              {/* Email Header */}
              <div style={{ marginBottom: 24 }}>
                <Space direction="vertical" style={{ width: '100%' }} size="small">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Space>
                      <Avatar style={{ backgroundColor: '#1890ff' }}>
                        {selectedEmail.from.charAt(0).toUpperCase()}
                      </Avatar>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '4px' }}>
                          {selectedEmail.from}
                        </div>
                        <div style={{ fontSize: '13px', color: '#666' }}>
                          {selectedEmail.fromEmail}
                        </div>
                      </div>
                    </Space>
                    <Space>
                      <Button
                        type="text"
                        icon={<StarOutlined style={{ color: selectedEmail.starred ? '#faad14' : '#d9d9d9' }} />}
                        onClick={() => {
                          setEmails(emails.map(e => e.id === selectedEmail.id ? { ...e, starred: !e.starred } : e));
                          setSelectedEmail({ ...selectedEmail, starred: !selectedEmail.starred });
                        }}
                      >
                        {selectedEmail.starred ? 'Unstar' : 'Star'}
                      </Button>
                      <Button
                        type="text"
                        icon={<EditOutlined />}
                      >
                        Reply
                      </Button>
                      <Button
                        type="text"
                        icon={<SendOutlined />}
                      >
                        Forward
                      </Button>
                      <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => {
                          setEmails(emails.filter(e => e.id !== selectedEmail.id));
                          message.success('Email moved to trash');
                          setSelectedEmail(null);
                        }}
                      >
                        Delete
                      </Button>
                    </Space>
                  </div>
                  
                  {selectedEmail.to && (
                    <div style={{ marginLeft: 40, fontSize: '13px', color: '#666' }}>
                      <Text type="secondary">To: </Text>
                      <Text>{selectedEmail.to}</Text>
                      {selectedEmail.toEmail && (
                        <Text type="secondary"> &lt;{selectedEmail.toEmail}&gt;</Text>
                      )}
                    </div>
                  )}

                  <div style={{ marginLeft: 40, marginTop: 8 }}>
                    <Space>
                      {selectedEmail.category && (
                        <Tag color="blue">{selectedEmail.category}</Tag>
                      )}
                      {selectedEmail.important && (
                        <Tag color="red" icon={<ExclamationCircleOutlined />}>Important</Tag>
                      )}
                      {selectedEmail.labels && selectedEmail.labels.map((label, index) => (
                        <Tag key={index}>{label}</Tag>
                      ))}
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        {new Date(selectedEmail.date).toLocaleString()}
                      </Text>
                    </Space>
                  </div>
                </Space>
              </div>

              <Divider />

              {/* Email Body */}
              <div style={{ 
                padding: '20px',
                backgroundColor: '#fafafa',
                borderRadius: '8px',
                minHeight: '200px',
                whiteSpace: 'pre-wrap',
                lineHeight: '1.6',
                fontSize: '14px',
                color: '#333',
                marginBottom: 24
              }}>
                {selectedEmail.body}
              </div>

              {/* Attachments */}
              {selectedEmail.attachments && selectedEmail.attachments.length > 0 && (
                <>
                  <Divider />
                  <div>
                    <Text strong style={{ display: 'block', marginBottom: 12 }}>
                      Attachments ({selectedEmail.attachments.length})
                    </Text>
                    <List
                      dataSource={selectedEmail.attachments}
                      renderItem={(attachment: any) => {
                        // Force download function that works even with CORS issues
                        const forceDownload = async (url: string, filename: string) => {
                          try {
                            // Try multiple download methods
                            const link = document.createElement('a');
                            link.href = url;
                            link.download = filename;
                            link.style.display = 'none';
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                            
                            // If that doesn't work, show preview modal with download button
                            setTimeout(() => {
                              setPreviewFile({ url, name: filename, type: attachment.type || 'application/octet-stream' });
                              setPreviewVisible(true);
                            }, 500);
                          } catch (error) {
                            console.error('Force download failed:', error);
                            setPreviewFile({ url, name: filename, type: attachment.type || 'application/octet-stream' });
                            setPreviewVisible(true);
                          }
                        };

                        const handleDownload = async () => {
                          try {
                            // Get the file URL from various possible fields
                            const fileUrl = attachment.path || attachment.url || attachment.fileUrl;
                            const fileName = attachment.filename || attachment.name || 'attachment';
                            
                            if (!fileUrl) {
                              message.error('File URL not available');
                              return;
                            }

                            console.log('📥 Downloading attachment:', { fileUrl, fileName });

                            // Use backend proxy to avoid CORS issues
                            try {
                              const token = localStorage.getItem('seahome_token');
                              const proxyUrl = `${API_BASE_URL}/communications/download-attachment?url=${encodeURIComponent(fileUrl)}`;
                              
                              const response = await fetch(proxyUrl, {
                                method: 'GET',
                                headers: token ? {
                                  'Authorization': `Bearer ${token}`
                                } : {}
                              });

                              if (response.ok) {
                                const blob = await response.blob();
                                const blobUrl = window.URL.createObjectURL(blob);
                                const link = document.createElement('a');
                                link.href = blobUrl;
                                link.download = fileName;
                                link.style.display = 'none';
                                document.body.appendChild(link);
                                link.click();
                                document.body.removeChild(link);
                                // Clean up the blob URL after a delay
                                setTimeout(() => {
                                  window.URL.revokeObjectURL(blobUrl);
                                }, 100);
                                message.success(`Downloading ${fileName}...`);
                              } else {
                                const errorData = await response.json().catch(() => ({}));
                                console.error('Proxy download failed:', errorData);
                                // Fallback: show preview modal
                                setPreviewFile({ url: fileUrl, name: fileName, type: attachment.type || 'application/octet-stream' });
                                setPreviewVisible(true);
                              }
                            } catch (fetchError: any) {
                              // If proxy fails, show preview modal with download button
                              console.warn('Proxy download failed, showing preview:', fetchError);
                              setPreviewFile({ url: fileUrl, name: fileName, type: attachment.type || 'application/octet-stream' });
                              setPreviewVisible(true);
                            }
                          } catch (error: any) {
                            console.error('Error downloading attachment:', error);
                            message.error('Failed to download attachment. Please try again.');
                          }
                        };

                        return (
                          <List.Item
                            style={{
                              border: '1px solid #d9d9d9',
                              borderRadius: '4px',
                              marginBottom: '8px',
                              padding: '12px'
                            }}
                          >
                            <Space>
                              <FileTextOutlined style={{ fontSize: '20px', color: '#1890ff' }} />
                              <div>
                                <div style={{ fontWeight: 500 }}>{attachment.filename || attachment.name || 'Attachment'}</div>
                                <div style={{ fontSize: '12px', color: '#666' }}>
                                  {attachment.size ? `${(attachment.size / 1024).toFixed(2)} KB` : 'Unknown size'} • {attachment.type || 'application/octet-stream'}
                                </div>
                              </div>
                            </Space>
                            <Button
                              type="link"
                              icon={<DownloadOutlined />}
                              onClick={handleDownload}
                            >
                              Download
                            </Button>
                          </List.Item>
                        );
                      }}
                    />
                  </div>
                </>
              )}
            </Card>
          ) : (
            // Email List View
            <>
              <div style={{ marginBottom: '16px' }}>
                <Space>
                  <Text strong style={{ fontSize: '18px' }}>
                    {selectedSection === 'inbox' && selectedCategory
                      ? categoryMenuItems.find(c => c.key === selectedCategory)?.label
                      : selectedOrganization
                      ? organizationMenuItems.find(o => o.key === selectedOrganization)?.label
                      : mainMenuItems.find(m => m.key === selectedSection)?.label}
                  </Text>
                  {filteredEmails.length > 0 && (
                    <Badge count={filteredEmails.length} style={{ backgroundColor: '#1890ff' }} />
                  )}
                </Space>
              </div>

              {renderEmailList()}
            </>
          )}
        </Content>
      </Layout>

      {/* Compose Email Drawer */}
      <Drawer
        className="compose-drawer"
        title={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <span style={{ fontWeight: 500, fontSize: '14px' }}>New Message</span>
            <Space>
              <Button
                type="text"
                size="small"
                icon={<MinusOutlined />}
                onClick={() => setComposeMinimized(!composeMinimized)}
                style={{ border: 'none' }}
              />
              <Button
                type="text"
                size="small"
                icon={<BorderOutlined />}
                onClick={() => setComposeMaximized(!composeMaximized)}
                style={{ border: 'none' }}
              />
            </Space>
          </div>
        }
        placement="bottom"
        onClose={() => {
          setComposeDrawerVisible(false);
          composeForm.resetFields();
          setComposeMinimized(false);
          setComposeMaximized(false);
        }}
        open={composeDrawerVisible}
        height={composeMinimized ? '60px' : composeMaximized ? '90vh' : '500px'}
        width={composeMaximized ? '90%' : 600}
        style={{ 
          position: 'fixed',
          right: composeMaximized ? '5%' : 20,
          bottom: composeMinimized ? 0 : 0,
          left: composeMaximized ? '5%' : 'auto',
          maxWidth: composeMaximized ? '90%' : 600,
          borderRadius: '8px 8px 0 0'
        }}
        bodyStyle={{
          padding: 0,
          overflow: 'auto',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
        mask={!composeMinimized}
        maskClosable={!composeMinimized}
        closable={true}
      >
        {!composeMinimized && (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Form Content */}
            <div style={{ flex: 1, overflow: 'auto', padding: '16px' }}>
              <Form
                form={composeForm}
                layout="vertical"
                onFinish={handleComposeSubmit}
              >
                <Form.Item
                  label="Recipients"
                  name="to"
                  rules={[
                    { required: true, message: 'Please enter recipient email' },
                    { 
                      pattern: /^[^@]+@seahomenet\.com$/i, 
                      message: 'Only @seahomenet.com email addresses are allowed' 
                    }
                  ]}
                  help="Enter a @seahomenet.com email address (e.g., user.name@seahomenet.com)"
                  style={{ marginBottom: 16 }}
                >
                  <AutoComplete
                    options={emailOptions}
                    onSearch={async (searchText) => {
                      if (!searchText || searchText.trim().length < 1) {
                        setEmailOptions([]);
                        return;
                      }

                      const trimmedText = searchText.trim();
                      
                      // If user types just a name (no @), search for that name
                      // If user types with @, search for full email
                      let queryText = trimmedText;
                      if (!trimmedText.includes('@')) {
                        // User is typing just the email name part
                        queryText = trimmedText;
                      }

                      setSearchingEmails(true);
                      try {
                        const token = localStorage.getItem('seahome_token');
                        // API_BASE_URL already includes /api, so just append the endpoint
                        const response = await fetch(`${API_BASE_URL}/users/search-email?query=${encodeURIComponent(queryText)}`, {
                          headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                          }
                        });

                        if (response.ok) {
                          const data = await response.json();
                          if (data.success && Array.isArray(data.data) && data.data.length > 0) {
                            setEmailOptions(
                              data.data
                                .filter((item: any) => !!item?.email)
                                .map((item: any) => ({
                                  value: String(item.email),
                                  label: String(item.label || item.email),
                                }))
                            );
                          } else {
                            setEmailOptions([]);
                          }
                        } else {
                          setEmailOptions([]);
                        }
                      } catch (error) {
                        console.error('Error searching emails:', error);
                        setEmailOptions([]);
                      } finally {
                        setSearchingEmails(false);
                      }
                    }}
                    onSelect={(value) => {
                      composeForm.setFieldsValue({ to: value });
                    }}
                    placeholder="Type to search emails (e.g., user.name or user.name@seahomenet.com)"
                    notFoundContent={searchingEmails ? <Spin size="small" /> : 'No matching emails found'}
                    filterOption={false}
                    allowClear
                    style={{ width: '100%' }}
                  />
                </Form.Item>

                <Form.Item
                  label="Subject"
                  name="subject"
                  style={{ marginBottom: 16 }}
                >
                  <Input placeholder="Email subject" />
                </Form.Item>

                <Form.Item
                  name="message"
                  rules={[{ required: true, message: 'Please enter message' }]}
                  style={{ marginBottom: 16 }}
                >
                  <TextArea
                    rows={composeMaximized ? 20 : 12}
                    placeholder="Write your message here..."
                    style={{ resize: 'none', border: 'none', fontSize: '14px' }}
                    autoSize={{ minRows: composeMaximized ? 20 : 12 }}
                  />
                </Form.Item>

                {/* Attachments Display */}
                {attachments.length > 0 && (
                  <Form.Item label="Attachments" style={{ marginBottom: 0 }}>
                    <List
                      size="small"
                      dataSource={attachments}
                      renderItem={(file: any) => (
                        <List.Item
                          style={{
                            border: '1px solid #d9d9d9',
                            borderRadius: '4px',
                            marginBottom: '8px',
                            padding: '8px 12px'
                          }}
                        >
                          <Space>
                            <PaperClipOutlined />
                            <div>
                              <div style={{ fontWeight: 500 }}>{file.name}</div>
                              <div style={{ fontSize: '12px', color: '#666' }}>
                                {file.size ? `${(file.size / 1024).toFixed(2)} KB` : ''} • {file.type || 'Unknown type'}
                              </div>
                            </div>
                          </Space>
                          <Button
                            type="link"
                            danger
                            size="small"
                            onClick={() => {
                              const newAttachments = attachments.filter((item) => item.uid !== file.uid);
                              setAttachments(newAttachments);
                            }}
                          >
                            Remove
                          </Button>
                        </List.Item>
                      )}
                    />
                  </Form.Item>
                )}
              </Form>
            </div>

            {/* Bottom Toolbar */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '8px 16px',
                borderTop: '1px solid #f0f0f0',
                background: '#fff'
              }}
            >
              <Space>
                <Button
                  type="primary"
                  icon={<SendOutlined />}
                  onClick={() => composeForm.submit()}
                  style={{ borderRadius: '4px' }}
                >
                  Send
                  <DownOutlined style={{ fontSize: '10px', marginLeft: '4px' }} />
                </Button>
                <Button
                  type="text"
                  icon={<EditOutlined />}
                  onClick={() => message.info('Formatting options coming soon')}
                  style={{ color: '#666' }}
                />
                <Upload
                  fileList={attachments}
                  onChange={handleAttachmentChange}
                  beforeUpload={beforeUpload}
                  multiple
                  showUploadList={false}
                >
                  <Button
                    type="text"
                    icon={<PaperClipOutlined />}
                    style={{ color: '#666' }}
                  >
                    Attach
                  </Button>
                </Upload>
                <Button
                  type="text"
                  icon={<LinkOutlined />}
                  onClick={() => message.info('Insert link coming soon')}
                  style={{ color: '#666' }}
                />
                <Button
                  type="text"
                  icon={<SmileOutlined />}
                  onClick={() => message.info('Emoji picker coming soon')}
                  style={{ color: '#666' }}
                />
                <Button
                  type="text"
                  icon={<CloudOutlined />}
                  onClick={() => message.info('Insert from Drive coming soon')}
                  style={{ color: '#666' }}
                />
                <Button
                  type="text"
                  icon={<PictureOutlined />}
                  onClick={() => message.info('Insert image coming soon')}
                  style={{ color: '#666' }}
                />
                <Button
                  type="text"
                  icon={<LockOutlined />}
                  onClick={() => message.info('Confidential mode coming soon')}
                  style={{ color: '#666' }}
                />
                <Button
                  type="text"
                  icon={<EditOutlined />}
                  onClick={() => message.info('Signature coming soon')}
                  style={{ color: '#666' }}
                />
                <Button
                  type="text"
                  icon={<MoreOutlined />}
                  onClick={() => message.info('More options coming soon')}
                  style={{ color: '#666' }}
                />
                <Button
                  type="text"
                  icon={<DeleteOutlined />}
                  onClick={() => {
                    composeForm.resetFields();
                    setComposeDrawerVisible(false);
                    setComposeMinimized(false);
                    setComposeMaximized(false);
                  }}
                  style={{ color: '#666' }}
                />
              </Space>
            </div>
          </div>
        )}
      </Drawer>

      {/* File Preview Modal with Download Button */}
      <Modal
        title={
          <Space>
            <FileTextOutlined />
            <span>{previewFile?.name || 'Attachment Preview'}</span>
          </Space>
        }
        open={previewVisible}
        onCancel={() => {
          setPreviewVisible(false);
          setPreviewFile(null);
        }}
        footer={[
          <Button key="close" onClick={() => {
            setPreviewVisible(false);
            setPreviewFile(null);
          }}>
            Close
          </Button>,
          <Button
            key="download"
            type="primary"
            icon={<DownloadOutlined />}
            onClick={async () => {
              if (!previewFile) return;
              
              try {
                // Use backend proxy to avoid CORS issues
                const token = localStorage.getItem('seahome_token');
                const proxyUrl = `${API_BASE_URL}/communications/download-attachment?url=${encodeURIComponent(previewFile.url)}`;
                
                const response = await fetch(proxyUrl, {
                  method: 'GET',
                  headers: token ? {
                    'Authorization': `Bearer ${token}`
                  } : {}
                });

                if (response.ok) {
                  const blob = await response.blob();
                  const blobUrl = window.URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = blobUrl;
                  link.download = previewFile.name;
                  link.style.display = 'none';
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  setTimeout(() => {
                    window.URL.revokeObjectURL(blobUrl);
                  }, 100);
                  message.success(`Downloading ${previewFile.name}...`);
                } else {
                  const errorData = await response.json().catch(() => ({}));
                  console.error('Proxy download failed:', errorData);
                  message.error('Failed to download file. Please try again.');
                }
              } catch (error: any) {
                console.error('Download error:', error);
                message.error('Failed to download file. Please try again.');
              }
            }}
          >
            Download
          </Button>
        ]}
        width={800}
        centered
      >
        {previewFile && (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            {previewFile.type.startsWith('image/') ? (
              <Image
                src={previewFile.url}
                alt={previewFile.name}
                style={{ maxWidth: '100%', maxHeight: '70vh', objectFit: 'contain' }}
                preview={false}
              />
            ) : previewFile.type === 'application/pdf' ? (
              <iframe
                src={previewFile.url}
                style={{ width: '100%', height: '70vh', border: 'none' }}
                title={previewFile.name}
              />
            ) : (
              <div style={{ padding: '40px' }}>
                <FileTextOutlined style={{ fontSize: '64px', color: '#1890ff', marginBottom: '16px' }} />
                <div style={{ marginBottom: '16px' }}>
                  <Text strong style={{ fontSize: '16px', display: 'block', marginBottom: '8px' }}>
                    {previewFile.name}
                  </Text>
                  <Text type="secondary" style={{ fontSize: '14px' }}>
                    {previewFile.type}
                  </Text>
                </div>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  Click the Download button above to save this file to your device.
                </Text>
              </div>
            )}
          </div>
        )}
      </Modal>
    </Layout>
  );
};

export default SeamailPage;

