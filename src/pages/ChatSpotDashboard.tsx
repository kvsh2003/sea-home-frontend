import React, { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { 
  Layout, 
  Typography, 
  Input, 
  Button, 
  List, 
  Avatar, 
  Card, 
  Space, 
  Divider, 
  Badge, 
  Modal, 
  Form, 
  message, 
  Spin,
  Tag,
  Dropdown,
  Menu,
  Select,
  DatePicker,
  TimePicker
} from 'antd';
import { 
  SendOutlined, 
  UserOutlined, 
  MessageOutlined, 
  LogoutOutlined,
  SearchOutlined,
  CheckOutlined,
  ClockCircleOutlined,
  CopyOutlined,
  DeleteOutlined,
  SmileOutlined,
  PaperClipOutlined,
  FileImageOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  PhoneOutlined,
  VideoCameraOutlined,
  CalendarOutlined,
  FileTextOutlined,
  HomeOutlined
} from '@ant-design/icons';
import { 
  chatspotAuthService, 
  chatspotUserService, 
  chatspotMessageService, 
  chatspotConversationService,
  ChatSpotUser,
  ChatSpotMessage,
  ChatSpotConversation
} from '../services/chatspotService';
import { ChatSpotSessionService } from '../services/chatspotSessionService';
import apartmentService, { Apartment } from '../services/apartmentService';
import appointmentService from '../services/appointmentService';
import { useAuth } from '../contexts/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Content, Sider } = Layout;
const { TextArea } = Input;
const { Option } = Select;



const ChatSpotDashboard: React.FC = () => {
  const { user: seahomeUser, isAuthenticated, logout: seahomeLogout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<ChatSpotUser | null>(null);
  const [users, setUsers] = useState<ChatSpotUser[]>([]);
  const [messages, setMessages] = useState<ChatSpotMessage[]>([]);
  const [selectedUser, setSelectedUser] = useState<ChatSpotUser | null>(null);
  const [selectedConversation, setSelectedConversation] = useState<ChatSpotConversation | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [isLoginModalVisible, setIsLoginModalVisible] = useState(false);
  const [isRegisterModalVisible, setIsRegisterModalVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [token, setToken] = useState<string | null>(ChatSpotSessionService.getSessionToken());
  const [conversations, setConversations] = useState<ChatSpotConversation[]>([]);
  const [autoLoginAttempted, setAutoLoginAttempted] = useState(false);
  const [autoSelectUserAttempted, setAutoSelectUserAttempted] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ visible: boolean; x: number; y: number; messageId: string | null }>({
    visible: false,
    x: 0,
    y: 0,
    messageId: null
  });
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [isCallActive, setIsCallActive] = useState(false);
  const [isVideoCallActive, setIsVideoCallActive] = useState(false);
  const [documentAction, setDocumentAction] = useState<'ask-for-visit' | 'apply-now' | null>(null);
  const [showDocumentActionButtons, setShowDocumentActionButtons] = useState(false);
  const [downloadedFiles, setDownloadedFiles] = useState<Set<string>>(new Set());
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [selectedApartment, setSelectedApartment] = useState<Apartment | null>(null);
  const [isApartmentSelectionModalVisible, setIsApartmentSelectionModalVisible] = useState(false);
  const [isActionModalVisible, setIsActionModalVisible] = useState(false);
  const [pendingAction, setPendingAction] = useState<'ask-for-visit' | 'apply-now' | null>(null);
  const [visitDate, setVisitDate] = useState<Date | null>(null);
  const [visitTime, setVisitTime] = useState<string>('11:00');
  const [loadingApartments, setLoadingApartments] = useState(false);
  const [apartmentSearchTerm, setApartmentSearchTerm] = useState<string>('');

  // Debug: Log downloadedFiles whenever it changes
  useEffect(() => {
    console.log('📊 downloadedFiles state updated:', Array.from(downloadedFiles));
  }, [downloadedFiles]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (token) {
      fetchCurrentUser();
      fetchUsers();
      fetchConversations();
    }
  }, [token]);

  // Socket.IO connection and event listeners
  useEffect(() => {
    if (token && currentUser) {
      console.log('🔌 Attempting Socket.IO connection with token:', token ? 'present' : 'missing');
      console.log('👤 Current user:', currentUser);
      
      // Connect to Socket.IO server
      const newSocket = io('http://localhost:5000', {
        auth: {
          token: token
        },
        transports: ['websocket', 'polling']
      });

      newSocket.on('connect', () => {
        console.log('✅ Connected to Socket.IO server with ID:', newSocket.id);
        console.log('👤 Current user ID:', currentUser._id);
        console.log('👤 Current user type:', typeof currentUser._id);
        
        setSocketConnected(true);
        
        // Join user room
        newSocket.emit('join', {
          userId: currentUser._id,
          role: (currentUser as any).role || 'user'
        });
        console.log('📨 Joined room for user:', currentUser._id);
        
        // Also join a general room for testing
        newSocket.emit('join', {
          userId: 'general',
          role: 'user'
        });
        console.log('📨 Joined general room for testing');
      });

      newSocket.on('connect_error', (error) => {
        console.error('❌ Socket.IO connection error:', error);
      });

      newSocket.on('new_message', (data) => {
        console.log('📨 Received new message:', data);
        const { message: newMessage, conversationId } = data;
        
        // Add new message to messages list
        setMessages(prevMessages => {
          console.log('📝 Previous messages count:', prevMessages.length);
          // Check if message already exists
          const messageExists = prevMessages.some(msg => msg._id === newMessage._id);
          if (messageExists) {
            console.log('⚠️ Message already exists, skipping');
            return prevMessages;
          }
          console.log('✅ Adding new message to state');
          return [...prevMessages, newMessage];
        });

        // Update conversations list
        setConversations(prevConversations => {
          return prevConversations.map(conv => {
            if (conv._id === conversationId) {
              return {
                ...conv,
                lastMessage: newMessage,
                updatedAt: new Date()
              };
            }
            return conv;
          });
        });

        // Show notification
        message.success('New message received!');
      });

      newSocket.on('message_sent', (data) => {
        console.log('✅ Message sent confirmation:', data);
        const { message: sentMessage } = data;
        
        // Update message status to sent
        setMessages(prevMessages => {
          return prevMessages.map(msg => {
            if (msg._id === sentMessage._id) {
              return { ...msg, status: 'sent' };
            }
            return msg;
          });
        });
      });

      // Listen for message status updates (delivered, read)
      newSocket.on('message_status_update', (data) => {
        console.log('📊 Message status update received:', data);
        const { messageId, status } = data;
        
        // Update message status in local state
        setMessages(prevMessages => {
          return prevMessages.map(msg => {
            if (msg._id === messageId) {
              return { ...msg, status };
            }
            return msg;
          });
        });
      });

      // Test event listener
      newSocket.on('test_event', (data) => {
        console.log('🧪 Test event received:', data);
        message.success('Socket.IO test event received!');
      });

      newSocket.on('disconnect', () => {
        console.log('❌ Disconnected from Socket.IO server');
        setSocketConnected(false);
      });

      setSocket(newSocket);

      // Cleanup on unmount
      return () => {
        console.log('🧹 Cleaning up Socket.IO connection');
        newSocket.disconnect();
      };
    } else {
      console.log('⚠️ Socket.IO connection skipped - missing token or currentUser');
      console.log('Token:', token ? 'present' : 'missing');
      console.log('CurrentUser:', currentUser ? 'present' : 'missing');
    }
  }, [token, currentUser]);

  // Handle URL parameters for auto-selecting user
  useEffect(() => {
    if (users.length > 0 && !autoSelectUserAttempted) {
      const searchParams = new URLSearchParams(location.search);
      const customerId = searchParams.get('customerId');
      const customerEmail = searchParams.get('customerEmail');
      const seahomeEmail = searchParams.get('seahomeEmail');
      const customerName = searchParams.get('customerName');
      
      if (customerId || customerEmail || seahomeEmail) {
        console.log('🔍 Auto-selecting user from URL params:', { customerId, customerEmail, seahomeEmail, customerName });
        
        // Try to find the user by customerId first, then by email
        let targetUser = null;
        
        if (customerId) {
          targetUser = users.find(user => user._id === customerId);
        }
        
        if (!targetUser && customerEmail) {
          targetUser = users.find(user => user.email === customerEmail);
        }
        
        if (!targetUser && seahomeEmail) {
          targetUser = users.find(user => user.email === seahomeEmail);
        }
        
        if (targetUser) {
          console.log('✅ Found user for auto-selection:', targetUser);
          setSelectedUser(targetUser);
          fetchMessages(targetUser._id);
          
          // Show a welcome message
          const city = searchParams.get('city');
          const status = searchParams.get('status');
          
          if (customerName) {
            message.success(`Connected to ${customerName}${city ? ` from ${city}` : ''}${status ? ` (${status})` : ''}`);
          }
        } else {
          console.log('❌ User not found for auto-selection, attempting to create user');
          
          // Try to create the user if they don't exist
          if (customerName && (customerEmail || seahomeEmail)) {
            createChatSpotUser(customerName, customerEmail || seahomeEmail || '');
          } else {
            message.info('Customer not found in ChatSpot. You can search and select them manually.');
          }
        }
        
        setAutoSelectUserAttempted(true);
      }
    }
  }, [users, location.search, autoSelectUserAttempted]);

  // Auto-login with SeaHome credentials if user is authenticated
  useEffect(() => {
    console.log('🔍 Auto-login useEffect triggered');
    console.log('Auth state:', { 
      isAuthenticated, 
      seahomeUser: !!seahomeUser, 
      seahomeUserEmail: seahomeUser?.email,
      seahomeUserName: seahomeUser?.name,
      token: !!token, 
      autoLoginAttempted 
    });
    
    // First, validate existing session if token exists
    if (token) {
      console.log('🔍 Validating existing session...');
      ChatSpotSessionService.validateSession().then(isValid => {
        if (!isValid) {
          console.log('❌ Session validation failed, clearing token');
          ChatSpotSessionService.clearSessionToken();
          setToken(null);
          setCurrentUser(null);
        } else {
          console.log('✅ Session validation successful');
        }
      });
    }
    
    // Then try auto-login if needed
    if (isAuthenticated && seahomeUser && !token && !autoLoginAttempted) {
      console.log('🚀 Attempting auto-login...');
      console.log('👤 SeaHome user data:', seahomeUser);
      handleAutoLogin();
    } else {
      console.log('⏭️ Auto-login conditions not met:');
      console.log('  - isAuthenticated:', isAuthenticated);
      console.log('  - seahomeUser exists:', !!seahomeUser);
      console.log('  - no token:', !token);
      console.log('  - not attempted:', !autoLoginAttempted);
    }
  }, [isAuthenticated, seahomeUser, token, autoLoginAttempted]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      
      // Check if click is outside emoji picker and emoji button
      if (showEmojiPicker && !target.closest('.emoji-picker-container') && !target.closest('.emoji-button')) {
        setShowEmojiPicker(false);
      }
      
      // Check if click is outside attachment menu and attachment button
      if (showAttachmentMenu && !target.closest('.attachment-menu-container') && !target.closest('.attachment-button')) {
        setShowAttachmentMenu(false);
      }
      
      // Close context menu
      if (contextMenu.visible) {
        closeContextMenu();
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [contextMenu.visible, showEmojiPicker, showAttachmentMenu]);

  const fetchCurrentUser = async () => {
    try {
      const response = await chatspotUserService.getCurrentUser();
      // Handle the response structure: { success: true, data: {...} }
      const userData = response.data.data || response.data;
      setCurrentUser(userData);
    } catch (error) {
      ChatSpotSessionService.clearSessionToken();
      setToken(null);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await chatspotUserService.getUsers();
      // Handle the response structure: { success: true, data: [...] }
      const usersData = response.data.data || response.data;
      // Ensure we're setting an array
      if (Array.isArray(usersData)) {
        setUsers(usersData);
      } else {
        console.error('Expected users to be an array, got:', usersData);
        setUsers([]);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      setUsers([]);
    }
  };

  const fetchConversations = async () => {
    try {
      const response = await chatspotConversationService.getConversations();
      // Handle the response structure: { success: true, data: [...] }
      const conversationsData = response.data.data || response.data;
      // Ensure we're setting an array
      if (Array.isArray(conversationsData)) {
        setConversations(conversationsData);
      } else {
        console.error('Expected conversations to be an array, got:', conversationsData);
        setConversations([]);
      }
    } catch (error) {
      console.error('Error fetching conversations:', error);
      setConversations([]);
    }
  };

  const fetchMessages = async (receiverId: string) => {
    try {
      setLoading(true);
      const response = await chatspotMessageService.getMessages(receiverId);
      // Handle the response structure: { success: true, data: [...] }
      const messagesData = response.data.data || response.data;
      // Ensure we're setting an array
      if (Array.isArray(messagesData)) {
        setMessages(messagesData);
        // Mark messages as read when they are fetched
        markMessagesAsRead(messagesData);
      } else {
        console.error('Expected messages to be an array, got:', messagesData);
        setMessages([]);
      }
    } catch (error) {
      message.error('Failed to load messages');
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  // Mark messages as read
  const markMessagesAsRead = async (messagesToMark: ChatSpotMessage[]) => {
    if (!currentUser) return;
    
    try {
      // Filter messages that are sent to current user and not yet read
      const unreadMessages = messagesToMark.filter(
        message => 
          message.receiverId === currentUser._id && 
          message.status !== 'read'
      );
      
      if (unreadMessages.length > 0) {
        console.log('👁️ Marking messages as read:', unreadMessages.length);
        
        // Mark each unread message as read
        for (const message of unreadMessages) {
          try {
            await chatspotMessageService.markAsRead(message._id);
            console.log('✅ Marked message as read:', message._id);
          } catch (error) {
            console.error('❌ Error marking message as read:', error);
          }
        }
        
        // Update local message status
        setMessages(prev => 
          prev.map(msg => 
            unreadMessages.some(unread => unread._id === msg._id)
              ? { ...msg, status: 'read' as const }
              : msg
          )
        );
      }
    } catch (error) {
      console.error('❌ Error in markMessagesAsRead:', error);
    }
  };

  const sendMessage = async () => {
    if ((!newMessage.trim() && selectedFiles.length === 0) || !selectedUser) return;

    console.log('📤 Sending message...');
    console.log('👤 Selected user:', selectedUser);
    console.log('👤 Selected user ID:', selectedUser._id);
    console.log('👤 Current user:', currentUser);
    console.log('👤 Current user ID:', currentUser?._id);
    console.log('📝 Message content:', newMessage);
    console.log('📎 Files:', selectedFiles.length);

    try {
      // If there are files, upload them first
      let uploadedFiles: any[] = [];
      if (selectedFiles.length > 0) {
        const formData = new FormData();
        selectedFiles.forEach(file => {
          formData.append('files', file);
        });
        
        // Get ChatSpot token from session service and validate it
        const chatspotToken = ChatSpotSessionService.getSessionToken();
        console.log('ChatSpot token:', chatspotToken);
        
        if (!chatspotToken) {
          throw new Error('ChatSpot token not found. Please log in to ChatSpot first.');
        }
        
        // Validate the session before uploading
        const isSessionValid = await ChatSpotSessionService.validateSession();
        if (!isSessionValid) {
          throw new Error('Session has expired. Please log in again.');
        }
        
        // Upload files to backend
        const uploadResponse = await fetch('http://localhost:5000/api/chatspot/upload', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${chatspotToken}`
          },
          body: formData
        });
        
        if (!uploadResponse.ok) {
          const errorText = await uploadResponse.text();
          console.error('Upload error response:', errorText);
          
          // Try to parse error as JSON for better error messages
          try {
            const errorJson = JSON.parse(errorText);
            throw new Error(errorJson.message || `Upload failed: ${uploadResponse.status}`);
          } catch (parseError) {
            throw new Error(`Failed to upload files: ${uploadResponse.status} - ${errorText}`);
          }
        }
        
        const uploadResult = await uploadResponse.json();
        uploadedFiles = uploadResult.data;
      }

      // Send message with files
      const response = await chatspotMessageService.sendMessage({
        receiverId: selectedUser._id,
        content: newMessage.trim() || '',
        messageType: selectedFiles.length > 0 ? 'file' : 'text',
        files: uploadedFiles
      });

      // Handle the response structure: { success: true, data: { ... } }
      const messageData = response.data.data || response.data;
      console.log('✅ Message sent successfully:', messageData);
      
      // Add message to local state immediately for instant feedback
      setMessages(prev => Array.isArray(prev) ? [...prev, messageData] : [messageData]);
      setNewMessage('');
      setSelectedFiles([]);
      
      // Update conversations list
      setConversations(prevConversations => {
        return prevConversations.map(conv => {
          const participants = Array.isArray(conv.participants) ? conv.participants : [];
          const hasSelectedUser = participants.some((p: any) => 
            p._id === selectedUser._id || p === selectedUser._id
          );
          const hasCurrentUser = participants.some((p: any) => 
            p._id === currentUser?._id || p === currentUser?._id
          );
          
          if (hasSelectedUser && hasCurrentUser) {
            return {
              ...conv,
              lastMessage: messageData,
              updatedAt: new Date()
            };
          }
          return conv;
        });
      });
      
      // Scroll to bottom
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
      console.error('Error sending message:', error);
      message.error(`Failed to send message: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleLogin = async (values: any) => {
    try {
      const response = await chatspotAuthService.login(values);
      // Handle the response structure: { success: true, data: { token, user } }
      const { token: newToken, user } = response.data.data || response.data;
      
      ChatSpotSessionService.setSessionToken(newToken);
      setToken(newToken);
      setCurrentUser(user);
      setIsLoginModalVisible(false);
      message.success('Login successful!');
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Login failed');
    }
  };

  const handleRegister = async (values: any) => {
    try {
      const response = await chatspotAuthService.register(values);
      // Handle the response structure: { success: true, data: { token, user } }
      const { token: newToken, user } = response.data.data || response.data;
      
      ChatSpotSessionService.setSessionToken(newToken);
      setToken(newToken);
      setCurrentUser(user);
      setIsRegisterModalVisible(false);
      message.success('Registration successful!');
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Registration failed');
    }
  };

  const createChatSpotUser = async (name: string, email: string) => {
    try {
      console.log('🔍 Creating ChatSpot user:', { name, email });
      
      const response = await chatspotAuthService.register({
        name,
        email,
        password: Math.random().toString(36).slice(-8) // Generate random password
      });
      
      console.log('✅ ChatSpot user created:', response);
      // Handle the response structure: { success: true, data: { token, user } }
      const { token: newToken, user } = response.data.data || response.data;
      
      // Add the new user to the users list
      setUsers(prev => [...prev, user]);
      
      // Select the newly created user
      setSelectedUser(user);
      fetchMessages(user._id);
      
      message.success(`Created ChatSpot account for ${name}`);
      
      return user;
    } catch (error: any) {
      console.error('❌ Error creating ChatSpot user:', error);
      message.error(error.response?.data?.message || 'Failed to create ChatSpot user');
      return null;
    }
  };

  const handleAutoLogin = async () => {
    if (!seahomeUser) {
      console.log('❌ Auto-login failed: No SeaHome user');
      return;
    }
    
    try {
      console.log('🔄 Starting auto-login with SeaHome user:', seahomeUser);
      setAutoLoginAttempted(true);
      
      const response = await chatspotAuthService.loginWithMainCredentials({
        email: seahomeUser.email,
        name: seahomeUser.name
      });
      
      console.log('📡 Auto-login API response:', response);
      
      // Handle the response structure: { success: true, data: { token, user } }
      const { token: newToken, user } = response.data.data || response.data;
      
      console.log('🔑 New token received:', newToken ? 'Yes' : 'No');
      console.log('👤 ChatSpot user data:', user);
      
      ChatSpotSessionService.setSessionToken(newToken);
      setToken(newToken);
      setCurrentUser(user);
      message.success('Welcome to ChatSpot!');
      
      console.log('✅ Auto-login completed successfully');
    } catch (error: any) {
      console.error('❌ Auto-login failed:', error);
      console.error('📄 Error details:', error.response?.data);
      // Don't show error message for auto-login failure
    }
  };

  const handleLogout = async () => {
    try {
      await ChatSpotSessionService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
    setToken(null);
    setCurrentUser(null);
    setSelectedUser(null);
    setSelectedConversation(null);
    setMessages([]);
    setAutoLoginAttempted(false);
    message.success('Logged out from ChatSpot');
    
    // Redirect to homepage after ChatSpot logout
    window.location.href = '/';
  };

  const handleFullLogout = () => {
    handleLogout();
    seahomeLogout();
    message.success('Logged out from all services');
    
    // Redirect to homepage after full logout
    window.location.href = '/';
  };

  const handleContextMenu = (e: React.MouseEvent, messageId: string) => {
    console.log('🖱️ Context menu triggered for message:', messageId);
    console.log('🖱️ Mouse position:', { x: e.clientX, y: e.clientY });
    e.preventDefault();
    setContextMenu({
      visible: true,
      x: e.clientX,
      y: e.clientY,
      messageId
    });
    console.log('📋 Context menu state set to visible');
  };

  const handleCopyMessage = async (messageId: string) => {
    const messageToCopy = Array.isArray(messages) ? messages.find(msg => msg._id === messageId) : null;
    if (messageToCopy) {
      try {
        await navigator.clipboard.writeText(messageToCopy.content);
        message.success('Message copied to clipboard!');
      } catch (error) {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = messageToCopy.content;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        message.success('Message copied to clipboard!');
      }
    }
    setContextMenu({ visible: false, x: 0, y: 0, messageId: null });
  };

  const handleDeleteMessage = async (messageId: string) => {
    try {
      console.log('🗑️ Attempting to delete message:', messageId);
      
      const response = await chatspotMessageService.deleteMessage(messageId);
      console.log('✅ Delete response:', response);
      
      setMessages(prev => {
        const filtered = Array.isArray(prev) ? prev.filter(msg => msg._id !== messageId) : [];
        console.log('📝 Updated messages count:', filtered.length);
        return filtered;
      });
      
      message.success('Message deleted successfully!');
    } catch (error: any) {
      console.error('❌ Failed to delete message:', error);
      console.error('❌ Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      message.error(`Failed to delete message: ${error.response?.data?.message || error.message}`);
    }
    setContextMenu({ visible: false, x: 0, y: 0, messageId: null });
  };

  const closeContextMenu = () => {
    setContextMenu({ visible: false, x: 0, y: 0, messageId: null });
  };

  const handleEmojiClick = (emoji: string) => {
    setNewMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  const toggleEmojiPicker = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowEmojiPicker(!showEmojiPicker);
    // Close attachment menu if open
    if (showAttachmentMenu) {
      setShowAttachmentMenu(false);
    }
  };

  const toggleAttachmentMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowAttachmentMenu(!showAttachmentMenu);
    // Close emoji picker if open
    if (showEmojiPicker) {
      setShowEmojiPicker(false);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    console.log('📁 Files selected in handleFileSelect:', files.map(f => ({ name: f.name, type: f.type, size: f.size })));
    console.log('📁 Event target:', event.target);
    console.log('📁 Event target files:', event.target.files);
    
    const validFiles = files.filter(file => {
      const maxSize = 10 * 1024 * 1024; // 10MB limit
      
      // More flexible file type validation - check both MIME type and file extension
      const allowedMimeTypes = [
        'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
        'image/bmp', 'image/tiff', 'image/svg+xml',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'text/plain',
        'text/csv',
        'video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/flv',
        'audio/mp3', 'audio/wav', 'audio/m4a'
      ];
      
      const allowedExtensions = [
        '.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.tiff', '.svg',
        '.pdf',
        '.doc', '.docx',
        '.xls', '.xlsx',
        '.ppt', '.pptx',
        '.txt', '.csv',
        '.mp4', '.avi', '.mov', '.wmv', '.flv',
        '.mp3', '.wav', '.m4a'
      ];
      
      console.log(`Checking file: ${file.name}, type: ${file.type}, size: ${file.size}`);
      
      if (file.size > maxSize) {
        message.error(`${file.name} is too large. Maximum size is 10MB.`);
        return false;
      }
      
      // Check MIME type
      const isValidMimeType = allowedMimeTypes.includes(file.type);
      
      // Check file extension
      const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
      const isValidExtension = allowedExtensions.includes(fileExtension);
      
      if (!isValidMimeType && !isValidExtension) {
        console.log(`File ${file.name} rejected - MIME type: ${file.type}, Extension: ${fileExtension}`);
        message.error(`${file.name} is not a supported file type. Supported: Images, PDF, Office documents, Videos, Audio.`);
        return false;
      }
      
      return true;
    });
    
    console.log('✅ Valid files in handleFileSelect:', validFiles.map(f => ({ name: f.name, type: f.type, size: f.size })));
    
    setSelectedFiles(prev => {
      const newFiles = [...prev, ...validFiles];
      console.log('📁 Updated selectedFiles state in handleFileSelect:', newFiles.map(f => ({ name: f.name, type: f.type, size: f.size })));
      return newFiles;
    });
    setShowAttachmentMenu(false);
    // Check if any of the selected files are documents
    const hasDocuments = validFiles.some(file => 
      file.type === 'application/pdf' ||
      file.type === 'application/msword' ||
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      file.type === 'application/vnd.ms-excel' ||
      file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    console.log('Has documents:', hasDocuments);
    if (hasDocuments) {
      setShowDocumentActionButtons(true);
    }
    // Reset the input value to allow selecting the same file again
    event.target.value = '';
  };

  const handleCameraCapture = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const validFiles = files.filter(file => {
      const maxSize = 10 * 1024 * 1024; // 10MB limit
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
      
      if (file.size > maxSize) {
        message.error(`${file.name} is too large. Maximum size is 10MB.`);
        return false;
      }
      
      if (!allowedTypes.includes(file.type)) {
        message.error(`${file.name} is not a supported image type.`);
        return false;
      }
      
      return true;
    });
    
    setSelectedFiles(prev => [...prev, ...validFiles]);
    setShowAttachmentMenu(false);
    // Reset the input value to allow selecting the same file again
    event.target.value = '';
  };

  const handleDocumentSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    console.log('📄 Document files selected in handleDocumentSelect:', files.map(f => ({ name: f.name, type: f.type, size: f.size })));
    console.log('📄 Event target:', event.target);
    console.log('📄 Event target files:', event.target.files);
    
    const validFiles = files.filter(file => {
      const maxSize = 10 * 1024 * 1024; // 10MB limit
      
      // Document-specific allowed types
      const allowedMimeTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'text/plain',
        'text/csv'
      ];
      
      const allowedExtensions = [
        '.pdf',
        '.doc', '.docx',
        '.xls', '.xlsx',
        '.ppt', '.pptx',
        '.txt', '.csv'
      ];
      
      console.log(`Checking file: ${file.name}, type: ${file.type}, size: ${file.size}`);
      
      if (file.size > maxSize) {
        message.error(`${file.name} is too large. Maximum size is 10MB.`);
        return false;
      }
      
      // Check MIME type
      const isValidMimeType = allowedMimeTypes.includes(file.type);
      
      // Check file extension
      const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
      const isValidExtension = allowedExtensions.includes(fileExtension);
      
      if (!isValidMimeType && !isValidExtension) {
        console.log(`Document ${file.name} rejected - MIME type: ${file.type}, Extension: ${fileExtension}`);
        message.error(`${file.name} is not a supported document type. Supported: PDF, Word, Excel, PowerPoint, Text files.`);
        return false;
      }
      
      return true;
    });
    
    console.log('✅ Valid files in handleDocumentSelect:', validFiles.map(f => ({ name: f.name, type: f.type, size: f.size })));
    
    setSelectedFiles(prev => {
      const newFiles = [...prev, ...validFiles];
      console.log('📁 Updated selectedFiles state in handleDocumentSelect:', newFiles.map(f => ({ name: f.name, type: f.type, size: f.size })));
      return newFiles;
    });
    setShowAttachmentMenu(false);
    setShowDocumentActionButtons(true);
    // Reset the input value to allow selecting the same file again
    event.target.value = '';
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => {
      const newFiles = prev.filter((_, i) => i !== index);
      // Check if any remaining files are documents
      const hasDocuments = newFiles.some(file => 
        file.type === 'application/pdf' ||
        file.type === 'application/msword' ||
        file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        file.type === 'application/vnd.ms-excel' ||
        file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      if (!hasDocuments) {
        setShowDocumentActionButtons(false);
        setDocumentAction(null);
      }
      return newFiles;
    });
  };

  const handleCall = () => {
    if (!selectedUser) {
      message.warning('Please select a user to call');
      return;
    }
    
    setIsCallActive(!isCallActive);
    setIsVideoCallActive(false);
    
    if (!isCallActive) {
      message.success(`Initiating call with ${selectedUser.name}...`);
      // Here you would integrate with your actual calling service
      // For now, we'll just show a success message
    } else {
      message.info('Call ended');
    }
  };

  const handleVideoCall = () => {
    if (!selectedUser) {
      message.warning('Please select a user to video call');
      return;
    }
    
    setIsVideoCallActive(!isVideoCallActive);
    setIsCallActive(false);
    
    if (!isVideoCallActive) {
      message.success(`Initiating video call with ${selectedUser.name}...`);
      // Here you would integrate with your actual video calling service
      // For now, we'll just show a success message
    } else {
      message.info('Video call ended');
    }
  };

  const handleAskForVisit = () => {
    if (!selectedUser) {
      message.warning('Please select a user first');
      return;
    }
    
    // For regular users, implement the new apartment selection flow
    if (currentUser && (currentUser as any).role === 'user') {
      if (!selectedApartment) {
        // First click: Show apartment selection modal
        setPendingAction('ask-for-visit');
        setApartmentSearchTerm('');
        setIsApartmentSelectionModalVisible(true);
        fetchApartments();
      } else {
        // Second click: Show action modal
        setPendingAction('ask-for-visit');
        setIsActionModalVisible(true);
      }
    } else {
      // For document actions (existing functionality)
      if (selectedFiles.length === 0) {
        message.warning('Please select documents first');
        return;
      }
      setDocumentAction('ask-for-visit');
      message.success('Documents will be sent with "Ask For Visit" request');
    }
  };

  const handleApplyNow = () => {
    if (!selectedUser) {
      message.warning('Please select a user first');
      return;
    }
    
    // For regular users, implement the new apartment selection flow
    if (currentUser && (currentUser as any).role === 'user') {
      if (!selectedApartment) {
        // First click: Show apartment selection modal
        setPendingAction('apply-now');
        setApartmentSearchTerm('');
        setIsApartmentSelectionModalVisible(true);
        fetchApartments();
      } else {
        // Second click: Show action modal
        setPendingAction('apply-now');
        setIsActionModalVisible(true);
      }
    } else {
      // For document actions (existing functionality)
      if (selectedFiles.length === 0) {
        message.warning('Please select documents first');
        return;
      }
      setDocumentAction('apply-now');
      message.success('Documents will be sent with "Apply Now" request');
    }
  };

  const handleSendWithAction = async () => {
    if (!documentAction || !selectedUser || selectedFiles.length === 0) {
      message.warning('Please select documents and an action first');
      return;
    }

    // Check authentication
    if (!token) {
      message.error('You are not authenticated. Please log in first.');
      return;
    }

    if (!currentUser) {
      message.error('User session not found. Please log in again.');
      return;
    }

    try {
      // Upload files first
      const formData = new FormData();
      selectedFiles.forEach(file => {
        formData.append('files', file);
      });
      
      console.log('Uploading files:', selectedFiles.map(f => f.name));
      console.log('Token:', token);
      console.log('Current user:', currentUser);
      console.log('Selected user:', selectedUser);
      
      // Get ChatSpot token from session service and validate it
      const chatspotToken = ChatSpotSessionService.getSessionToken();
      console.log('ChatSpot token:', chatspotToken);
      
      if (!chatspotToken) {
        throw new Error('ChatSpot token not found. Please log in to ChatSpot first.');
      }
      
      // Validate the session before uploading
      const isSessionValid = await ChatSpotSessionService.validateSession();
      if (!isSessionValid) {
        throw new Error('Session has expired. Please log in again.');
      }
      
      const uploadResponse = await fetch('http://localhost:5000/api/chatspot/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${chatspotToken}`
        },
        body: formData
      });
      
      console.log('Upload response status:', uploadResponse.status);
      console.log('Upload response headers:', uploadResponse.headers);
      
      if (!uploadResponse.ok) {
        const errorText = await uploadResponse.text();
        console.error('Upload error response:', errorText);
        
        // Try to parse error as JSON for better error messages
        try {
          const errorJson = JSON.parse(errorText);
          throw new Error(errorJson.message || `Upload failed: ${uploadResponse.status}`);
        } catch (parseError) {
          throw new Error(`Failed to upload files: ${uploadResponse.status} - ${errorText}`);
        }
      }
      
      const uploadResult = await uploadResponse.json();
      console.log('Upload result:', uploadResult);
      const uploadedFiles = uploadResult.data;

      // Create message content based on action
      let messageContent = '';
      if (documentAction === 'ask-for-visit') {
        messageContent = `📋 **Ask For Visit Request**\n\nI would like to schedule a visit to view the property. Please find the attached documents for your review.`;
      } else if (documentAction === 'apply-now') {
        messageContent = `📝 **Application Documents**\n\nI am submitting my application for the property. Please find the attached documents for your review.`;
      }

      console.log('Sending message with content:', messageContent);
      console.log('Uploaded files:', uploadedFiles);

      // Send message with files and action
      const response = await chatspotMessageService.sendMessage({
        receiverId: selectedUser._id,
        content: messageContent,
        messageType: 'file',
        files: uploadedFiles
      });

      console.log('Message sent successfully:', response);

      // Handle the response structure: { success: true, data: { ... } }
      const messageData = response.data.data || response.data;
      
      // Add message to local state immediately for instant feedback
      setMessages(prev => Array.isArray(prev) ? [...prev, messageData] : [messageData]);
      setSelectedFiles([]);
      setDocumentAction(null);
      setShowDocumentActionButtons(false);
      
      // Update conversations list
      setConversations(prevConversations => {
        return prevConversations.map(conv => {
          const participants = Array.isArray(conv.participants) ? conv.participants : [];
          const hasSelectedUser = participants.some((p: any) => 
            p._id === selectedUser._id || p === selectedUser._id
          );
          const hasCurrentUser = participants.some((p: any) => 
            p._id === currentUser?._id || p === currentUser?._id
          );
          
          if (hasSelectedUser && hasCurrentUser) {
            return {
              ...conv,
              lastMessage: messageData,
              updatedAt: new Date()
            };
          }
          return conv;
        });
      });
      
      // Scroll to bottom
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      
      message.success(`Documents sent successfully with ${documentAction === 'ask-for-visit' ? 'Visit Request' : 'Application'} action!`);
    } catch (error) {
      console.error('Error in handleSendWithAction:', error);
      message.error(`Failed to send documents: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleCancelDocumentAction = () => {
    setDocumentAction(null);
    setShowDocumentActionButtons(false);
    setSelectedFiles([]);
  };

  const handleFileDownload = (fileId: string, fileName: string) => {
    console.log('📥 Downloading file:', fileId, fileName);
    // Open file in new tab
    window.open(`http://localhost:5000/api/chatspot/files/${fileId}`, '_blank');
    
    // Mark file as downloaded
    setDownloadedFiles(prev => {
      const newSet = new Set(Array.from(prev).concat(fileId));
      console.log('📥 Updated downloadedFiles:', Array.from(newSet));
      return newSet;
    });
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) return <FileImageOutlined />;
    if (fileType === 'application/pdf') return <FilePdfOutlined />;
    if (fileType.includes('word') || fileType.includes('document')) return <FileWordOutlined />;
    return <PaperClipOutlined />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleUserSelect = (user: ChatSpotUser) => {
    console.log('👤 User selected:', user);
    console.log('👤 User ID:', user._id);
    console.log('👤 User ID type:', typeof user._id);
    setSelectedUser(user);
    setSelectedConversation(null);
    fetchMessages(user._id);
    
    // Show customer information if available from URL params
    const searchParams = new URLSearchParams(location.search);
    const customerName = searchParams.get('customerName');
    const city = searchParams.get('city');
    const status = searchParams.get('status');
    
    if (customerName && user.name === customerName) {
      message.success(`Connected to ${customerName}${city ? ` from ${city}` : ''}${status ? ` (${status})` : ''}`);
    }
  };

  const handleConversationSelect = (conversation: ChatSpotConversation) => {
    setSelectedConversation(conversation);
    const otherParticipant = conversation.participants.find(
      p => p._id !== currentUser?._id
    );
    if (otherParticipant) {
      setSelectedUser(otherParticipant);
      fetchMessages(otherParticipant._id);
    }
  };

  const filteredUsers = Array.isArray(users) ? users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

  const filteredConversations = Array.isArray(conversations) ? conversations.filter(conversation => {
    const otherParticipant = conversation.participants.find(
      p => p._id !== currentUser?._id
    );
    return otherParticipant && (
      otherParticipant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      otherParticipant.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }) : [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'green';
      case 'offline': return 'red';
      case 'away': return 'orange';
      default: return 'default';
    }
  };
  
  const formatTime = (date: Date | string) => {
    const d = new Date(date);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Helper function to safely format timestamps
  const formatTimestamp = (timestamp: string | Date) => {
    try {
      const date = new Date(timestamp);
      if (isNaN(date.getTime())) {
        console.warn('Invalid timestamp:', timestamp);
        return { time: 'Invalid time', date: 'Invalid date' };
      }
      
      return {
        time: date.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        }),
        date: date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric'
        })
      };
    } catch (error) {
      console.error('Error formatting timestamp:', error);
      return { time: 'Invalid time', date: 'Invalid date' };
    }
  };

  // Fetch apartments for selection
  const fetchApartments = async () => {
    try {
      setLoadingApartments(true);
      const response = await apartmentService.getPublicApartments();
      setApartments(response.data || response || []);
    } catch (error) {
      console.error('Error fetching apartments:', error);
      message.error('Failed to fetch apartments');
    } finally {
      setLoadingApartments(false);
    }
  };

  // Handle apartment selection
  const handleApartmentSelect = (apartmentId: string) => {
    const apartment = apartments.find(apt => apt._id === apartmentId);
    if (apartment) {
      setSelectedApartment(apartment);
      setIsApartmentSelectionModalVisible(false);
      message.success(`Selected apartment: ${apartment?.title || 'Unknown Property'}`);
    }
  };

  // Handle action modal submit
  const handleActionSubmit = async () => {
    if (!selectedApartment) {
      message.error('Please select an apartment first');
      return;
    }

    if (pendingAction === 'ask-for-visit') {
      if (!visitDate) {
        message.error('Please select a visit date');
        return;
      }
      if (!visitTime) {
        message.error('Please select a visit time');
        return;
      }

      try {
        // Create appointment for visit request
        const appointmentData = {
          apartmentId: selectedApartment._id,
          date: visitDate.toISOString(),
          time: visitTime,
          notes: `Visit request from ChatSpot for ${selectedApartment?.title || 'Unknown Property'}`
        };

        const response = await appointmentService.createAppointment(appointmentData);
        
        if (response.success) {
          message.success(`Visit request submitted for ${selectedApartment?.title || 'Unknown Property'} on ${visitDate.toLocaleDateString()} at ${visitTime}`);
          console.log('✅ Visit request saved as appointment:', response.data);
        } else {
          message.error(response.message || 'Failed to submit visit request');
          console.error('❌ Failed to create appointment:', response.message);
        }
      } catch (error) {
        console.error('❌ Error creating appointment:', error);
        message.error('Failed to submit visit request. Please try again.');
      }
    } else if (pendingAction === 'apply-now') {
      message.success(`Application initiated for ${selectedApartment?.title || 'Unknown Property'}`);
      // Redirect to application form with apartment ID
      navigate(`/application-form?apartmentId=${selectedApartment._id}`);
    }

    setIsActionModalVisible(false);
    setPendingAction(null);
    setVisitDate(null);
    setVisitTime('11:00');
  };

  // Reset apartment selection
  const handleResetApartmentSelection = () => {
    setSelectedApartment(null);
    setPendingAction(null);
    setVisitDate(null);
    setVisitTime('11:00');
    setApartmentSearchTerm('');
    message.info('Apartment selection reset');
  };

  // Filter apartments based on search term
  const filteredApartments = apartments.filter(apartment => {
    if (!apartmentSearchTerm.trim()) return true;
    
    const searchLower = apartmentSearchTerm.toLowerCase();
    return (
      (apartment?.title || '').toLowerCase().includes(searchLower) ||
      (apartment?.location || '').toLowerCase().includes(searchLower) ||
      (apartment?.layout || '').toLowerCase().includes(searchLower) ||
      (apartment?.rent || 0).toString().includes(searchLower)
    );
  });

  if (!token) {
    return (
      <Layout style={{ height: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
        <Content style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Card style={{ width: 400, textAlign: 'center', borderRadius: 12, boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
            <div style={{ marginBottom: 24 }}>
              <MessageOutlined style={{ fontSize: 48, color: '#667eea', marginBottom: 16 }} />
              <Title level={2} style={{ margin: 0, color: '#333' }}>Welcome to ChatSpot</Title>
              <Text type="secondary">
                {isAuthenticated 
                  ? 'Connecting you to ChatSpot...' 
                  : 'Connect with your team in real-time'
                }
              </Text>
            </div>
            
            {!isAuthenticated && (
              <Space direction="vertical" style={{ width: '100%' }} size="large">
                <Button 
                  type="primary" 
                  size="large" 
                  block 
                  onClick={() => setIsLoginModalVisible(true)}
                  style={{ height: 48, borderRadius: 8 }}
                >
                  Sign In
                </Button>
                <Button 
                  size="large" 
                  block 
                  onClick={() => setIsRegisterModalVisible(true)}
                  style={{ height: 48, borderRadius: 8 }}
                >
                  Create Account
                </Button>
              </Space>
            )}
            
            {isAuthenticated && (
              <div style={{ textAlign: 'center' }}>
                <Spin size="large" />
                <div style={{ marginTop: 16 }}>
                  <Text type="secondary">Auto-connecting with your SeaHome account...</Text>
                </div>
                <div style={{ marginTop: 24 }}>
                  <Button 
                    type="link" 
                    onClick={() => setIsLoginModalVisible(true)}
                  >
                    Use different account
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </Content>

        <Modal
          title="Sign In to ChatSpot"
          open={isLoginModalVisible}
          onCancel={() => setIsLoginModalVisible(false)}
          footer={null}
          centered
        >
          <Form onFinish={handleLogin} layout="vertical">
            <Form.Item
              name="email"
              label="Email"
              rules={[{ required: true, message: 'Please enter your email!' }]}
            >
              <Input size="large" />
            </Form.Item>
            <Form.Item
              name="password"
              label="Password"
              rules={[{ required: true, message: 'Please enter your password!' }]}
            >
              <Input.Password size="large" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" size="large" block>
                Sign In
              </Button>
            </Form.Item>
          </Form>
        </Modal>

        <Modal
          title="Create ChatSpot Account"
          open={isRegisterModalVisible}
          onCancel={() => setIsRegisterModalVisible(false)}
          footer={null}
          centered
        >
          <Form onFinish={handleRegister} layout="vertical">
            <Form.Item
              name="name"
              label="Full Name"
              rules={[{ required: true, message: 'Please enter your name!' }]}
            >
              <Input size="large" />
            </Form.Item>
            <Form.Item
              name="email"
              label="Email"
              rules={[{ required: true, message: 'Please enter your email!' }]}
            >
              <Input size="large" />
            </Form.Item>
            <Form.Item
              name="password"
              label="Password"
              rules={[{ required: true, message: 'Please enter your password!' }]}
            >
              <Input.Password size="large" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" size="large" block>
                Create Account
              </Button>
            </Form.Item>
          </Form>
        </Modal>
      </Layout>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }} data-testid="chatspot-dashboard">
      <style>
        {`
          @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.5; }
            100% { opacity: 1; }
          }
        `}
      </style>
      <Sider 
        width={300} 
        style={{ 
          background: '#fff', 
          borderRight: '1px solid #f0f0f0',
          position: 'fixed',
          top: 56, /* Below the main navigation bar */
          left: 0,
          height: 'calc(100vh - 56px)', /* Full height minus main nav */
          zIndex: 10,
          overflowY: 'auto'
        }}
      >
        <div style={{ padding: 16, borderBottom: '1px solid #f0f0f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Avatar 
                style={{ backgroundColor: '#667eea', marginRight: 8 }}
                icon={<UserOutlined />}
              />
              <div>
                <Text strong>{currentUser?.name}</Text>
                <br />
                <Tag color={getStatusColor(currentUser?.status || 'offline')}>
                  {currentUser?.status}
                </Tag>
                <div style={{ marginTop: 4 }}>
                  <Tag color={socketConnected ? 'green' : 'red'}>
                    {socketConnected ? '🟢 Real-time Connected' : '🔴 Real-time Disconnected'}
                  </Tag>
                </div>
                {seahomeUser && (
                  <div style={{ marginTop: 4 }}>
                    <Text type="secondary" style={{ fontSize: 10 }}>
                      Connected via SeaHome
                    </Text>
                  </div>
                )}
              </div>
            </div>
            <Dropdown
              overlay={
                <Menu>
                  <Menu.Item key="chatspot-logout" onClick={handleLogout}>
                    Logout from ChatSpot only
                  </Menu.Item>
                  <Menu.Item key="full-logout" onClick={handleFullLogout}>
                    Logout from all services
                  </Menu.Item>
                </Menu>
              }
            >
              <Button type="text" icon={<LogoutOutlined />} />
            </Dropdown>
          </div>
          
          <Input
            placeholder="Search conversations and users..."
            prefix={<SearchOutlined />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ marginBottom: 16 }}
          />
        </div>

        <div style={{ padding: 16 }}>
          <Title level={5} style={{ marginBottom: 16 }}>Recent Conversations</Title>
          <List
            dataSource={filteredConversations}
            renderItem={(conversation) => {
              const otherParticipant = conversation.participants.find(
                p => p._id !== currentUser?._id
              );
              return otherParticipant ? (
                <List.Item
                  style={{ 
                    padding: '8px 0', 
                    cursor: 'pointer',
                    backgroundColor: selectedConversation?._id === conversation._id ? '#f5f5f5' : 'transparent',
                    borderRadius: 8
                  }}
                  onClick={() => handleConversationSelect(conversation)}
                >
                  <List.Item.Meta
                    avatar={
                      <Badge 
                        count={conversation.unreadCount} 
                        size="small"
                        offset={[-5, 5]}
                      >
                        <Avatar 
                          style={{ backgroundColor: '#667eea' }}
                          icon={<UserOutlined />}
                        />
                      </Badge>
                    }
                    title={
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text strong>{otherParticipant.name}</Text>
                        <Tag color={getStatusColor(otherParticipant.status)}>
                          {otherParticipant.status}
                        </Tag>
                      </div>
                    }
                    description={
                      <div>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {conversation.lastMessage?.content || 'No messages yet'}
                        </Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: 10 }}>
                          {conversation.lastMessage ? formatTime(conversation.lastMessage.createdAt) : ''}
                        </Text>
                      </div>
                    }
                  />
                </List.Item>
              ) : null;
            }}
          />

          {/* All Users Section - Only visible to admins */}
          {seahomeUser?.role === 'admin' && (
            <>
              <Divider />
              <Title level={5} style={{ marginBottom: 16 }}>All Users</Title>
              <List
                dataSource={filteredUsers}
                renderItem={(user) => (
                  <List.Item
                    style={{ 
                      padding: '8px 0', 
                      cursor: 'pointer',
                      backgroundColor: selectedUser?._id === user._id ? '#f5f5f5' : 'transparent',
                      borderRadius: 8
                    }}
                    onClick={() => handleUserSelect(user)}
                  >
                    <List.Item.Meta
                      avatar={
                        <Avatar 
                          style={{ backgroundColor: '#667eea' }}
                          icon={<UserOutlined />}
                        />
                      }
                      title={
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Text strong>{user.name}</Text>
                          <Tag color={getStatusColor(user.status)}>
                            {user.status}
                          </Tag>
                        </div>
                      }
                      description={user.email}
                    />
                  </List.Item>
                )}
              />
            </>
          )}
        </div>
      </Sider>

      <div style={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        position: 'relative',
        marginLeft: 300, /* Account for fixed sidebar width */
        width: 'calc(100vw - 300px)' /* Full width minus sidebar */
      }}>
        {selectedUser ? (
          <>
            {/* Fixed Header */}
            <div style={{
              padding: 16,
              borderBottom: '1px solid #f0f0f0',
              background: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              position: 'fixed',
              top: 56, /* Below the main navigation bar */
              left: 300, /* After the fixed sidebar */
              right: 0,
              zIndex: 10,
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Avatar 
                  style={{ backgroundColor: '#667eea', marginRight: 12 }}
                  icon={<UserOutlined />}
                />
                <div>
                  <Text strong style={{ fontSize: 16 }}>{selectedUser.name}</Text>
                  <br />
                  <Tag color={getStatusColor(selectedUser.status)}>
                    {selectedUser.status}
                  </Tag>
                  {/* Show customer information if available from URL params */}
                  {(() => {
                    const searchParams = new URLSearchParams(location.search);
                    const customerName = searchParams.get('customerName');
                    const city = searchParams.get('city');
                    const status = searchParams.get('status');
                    
                    if (customerName && selectedUser.name === customerName) {
                      return (
                        <div style={{ marginTop: 4 }}>
                          <Tag color="blue" style={{ fontSize: 10 }}>
                            Property Request Customer
                          </Tag>
                          {city && (
                            <Tag color="green" style={{ fontSize: 10, marginLeft: 4 }}>
                              {city}
                            </Tag>
                          )}
                          {status && (
                            <Tag color="orange" style={{ fontSize: 10, marginLeft: 4 }}>
                              {status}
                            </Tag>
                          )}
                        </div>
                      );
                    }
                    return null;
                  })()}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Text type="secondary" style={{ marginRight: 16 }}>{selectedUser.email}</Text>
                
                {/* Ask for Visit and Apply Now buttons - Only for regular users */}
                {currentUser && (currentUser as any).role === 'user' && (
                  <>
                                               <Button
                type="primary"
                size="small"
                icon={<CalendarOutlined />}
                onClick={handleAskForVisit}
                style={{
                  background: selectedApartment ? '#52c41a' : '#1890ff',
                  borderColor: selectedApartment ? '#52c41a' : '#1890ff',
                  borderRadius: '6px',
                  fontWeight: 'bold'
                }}
              >
                                 {selectedApartment ? 'Select Time' : 'Ask for Visit'}
               </Button>
               <Button
                 type="primary"
                 size="small"
                 icon={<FileTextOutlined />}
                 onClick={handleApplyNow}
                 style={{
                   background: selectedApartment ? '#1890ff' : '#1890ff',
                   borderColor: selectedApartment ? '#1890ff' : '#1890ff',
                   borderRadius: '6px',
                   fontWeight: 'bold'
                 }}
               >
                 {selectedApartment ? 'Fill Application' : 'Apply Now'}
              </Button>
                    {selectedApartment && (
                      <Button
                        type="text"
                        size="small"
                        icon={<HomeOutlined />}
                        onClick={handleResetApartmentSelection}
                        style={{ 
                          color: '#ff4d4f',
                          borderRadius: '6px'
                        }}
                      >
                        Reset
                      </Button>
                    )}
                  </>
                )}
                
                {/* Call Button */}
                <Button
                  type="text"
                  icon={<PhoneOutlined />}
                  onClick={handleCall}
                  style={{ 
                    height: 36, 
                    width: 36,
                    background: isCallActive ? '#52c41a' : 'transparent',
                    color: isCallActive ? '#fff' : '#666',
                    border: isCallActive ? '1px solid #52c41a' : '1px solid #d9d9d9',
                    borderRadius: '6px',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    if (!isCallActive) {
                      e.currentTarget.style.background = '#f6ffed';
                      e.currentTarget.style.borderColor = '#52c41a';
                      e.currentTarget.style.color = '#52c41a';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isCallActive) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.borderColor = '#d9d9d9';
                      e.currentTarget.style.color = '#666';
                    }
                  }}
                />
                
                {/* Video Call Button */}
                <Button
                  type="text"
                  icon={<VideoCameraOutlined />}
                  onClick={handleVideoCall}
                  style={{ 
                    height: 36, 
                    width: 36,
                    background: isVideoCallActive ? '#1890ff' : 'transparent',
                    color: isVideoCallActive ? '#fff' : '#666',
                    border: isVideoCallActive ? '1px solid #1890ff' : '1px solid #d9d9d9',
                    borderRadius: '6px',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    if (!isVideoCallActive) {
                      e.currentTarget.style.background = '#f0f8ff';
                      e.currentTarget.style.borderColor = '#1890ff';
                      e.currentTarget.style.color = '#1890ff';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isVideoCallActive) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.borderColor = '#d9d9d9';
                      e.currentTarget.style.color = '#666';
                    }
                  }}
                />
              </div>
            </div>

                         {/* Call Status Indicator */}
                           {(isCallActive || isVideoCallActive) && (
                <div style={{
                  padding: '8px 16px',
                  background: isCallActive ? '#f6ffed' : '#f0f8ff',
                  borderBottom: `1px solid ${isCallActive ? '#b7eb8f' : '#91d5ff'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  position: 'fixed',
                  top: 120, /* Below the fixed header (56px) + header height (64px) */
                  left: 300, /* After the fixed sidebar */
                  right: 0,
                  zIndex: 9
                }}>
                 <div style={{
                   width: 8,
                   height: 8,
                   borderRadius: '50%',
                   background: isCallActive ? '#52c41a' : '#1890ff',
                   animation: 'pulse 1.5s infinite'
                 }} />
                 <Text style={{ 
                   color: isCallActive ? '#52c41a' : '#1890ff',
                   fontWeight: 'bold'
                 }}>
                   {isCallActive ? 'Voice Call Active' : 'Video Call Active'} with {selectedUser.name}
                 </Text>
                 <Button
                   type="text"
                   size="small"
                   danger
                   onClick={isCallActive ? handleCall : handleVideoCall}
                   style={{ marginLeft: 'auto' }}
                 >
                   End Call
                 </Button>
               </div>
             )}

             {/* Scrollable Messages Area */}
                                             <div style={{
                flex: 1,
                padding: 16,
                paddingTop: (isCallActive || isVideoCallActive) ? 176 : 136, /* Space for main nav (56px) + fixed header (80px) + call status (40px) */
                paddingBottom: 80, /* Space for fixed input */
                overflowY: 'auto',
                background: '#fafafa',
                marginTop: 0,
                marginLeft: 0 /* No left margin since main container already accounts for sidebar */
              }}>
              {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                  <Spin size="large" />
                </div>
              ) : (
                <div>
                                       {Array.isArray(messages) ? messages.map((msg) => {
                       const senderId = typeof msg.senderId === 'object' ? msg.senderId._id : msg.senderId;
                       const isOwnMessage = senderId === currentUser?._id;
                       
                       // Debug logging for status indicators
                       console.log('🔍 Message status debug:', {
                         messageId: msg._id,
                         content: msg.content,
                         senderId: senderId,
                         currentUserId: currentUser?._id,
                         isOwnMessage: isOwnMessage,
                         status: msg.status,
                         hasStatus: !!msg.status,
                         statusType: typeof msg.status
                       });
                       
                       return (
                         <div
                           key={msg._id}
                           style={{
                             display: 'flex',
                             justifyContent: isOwnMessage ? 'flex-end' : 'flex-start',
                             marginBottom: 16
                           }}
                         >
                           <div
                             style={{
                               maxWidth: '70%',
                               padding: '12px 16px',
                               borderRadius: 18,
                               background: isOwnMessage ? '#667eea' : '#fff',
                               color: isOwnMessage ? '#fff' : '#333',
                               boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                               cursor: 'pointer',
                               userSelect: 'text'
                             }}
                             onContextMenu={(e) => handleContextMenu(e, msg._id)}
                             onClick={() => closeContextMenu()}
                           >
                                                           <div>{msg.content}</div>
                              {msg.files && msg.files.length > 0 && (
                                <div style={{ marginTop: 8 }}>
                                  {msg.files.map((file, index) => {
                                    console.log('📁 Rendering file:', file);
                                    console.log('📁 File structure:', {
                                      hasGridfsId: !!file.gridfsId,
                                      gridfsId: file.gridfsId,
                                      originalName: file.originalName,
                                      fileType: file.fileType,
                                      fileSize: file.fileSize
                                    });
                                    return (
                                    <div key={index}>
                                      <div style={{ 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        gap: 8, 
                                        padding: 8, 
                                        background: isOwnMessage ? 'rgba(255,255,255,0.1)' : '#f5f5f5',
                                        borderRadius: 6,
                                        marginBottom: 4
                                      }}>
                                        {getFileIcon(file.fileType)}
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                          <div style={{ 
                                            fontSize: 12, 
                                            fontWeight: 'bold',
                                            color: isOwnMessage ? '#fff' : '#333',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap'
                                          }}>
                                            {file.originalName}
                                          </div>
                                          <div style={{ 
                                            fontSize: 10, 
                                            opacity: 0.7,
                                            color: isOwnMessage ? '#fff' : '#666'
                                          }}>
                                            {formatFileSize(file.fileSize)}
                                          </div>
                                        </div>
                                        <Button 
                                          type="text" 
                                          size="small"
                                          onClick={() => handleFileDownload(file.gridfsId, file.originalName)}
                                          style={{ 
                                            color: isOwnMessage ? '#fff' : '#1890ff',
                                            padding: 0,
                                            minWidth: 'auto'
                                          }}
                                        >
                                          Download
                                        </Button>
                                      </div>
                                      {(() => {
                                        const isDownloaded = downloadedFiles.has(file.gridfsId);
                                        console.log('🔍 File download check:', {
                                          fileId: file.gridfsId,
                                          fileName: file.originalName,
                                          isDownloaded,
                                          downloadedFiles: Array.from(downloadedFiles),
                                          fileObject: file,
                                          hasGridfsId: !!file.gridfsId,
                                          gridfsIdType: typeof file.gridfsId
                                        });
                                        return isDownloaded;
                                      })() && (
                                        <div style={{ 
                                          display: 'flex', 
                                          gap: 4, 
                                          marginTop: 4,
                                          marginBottom: 8
                                        }}>
                                          <Button 
                                            type="primary" 
                                            size="small"
                                            onClick={() => handleAskForVisit()}
                                            style={{ 
                                              fontSize: 10,
                                              height: 24,
                                              padding: '0 8px'
                                            }}
                                          >
                                            Ask For Visit
                                          </Button>
                                          <Button 
                                            type="default" 
                                            size="small"
                                            onClick={() => handleApplyNow()}
                                            style={{ 
                                              fontSize: 10,
                                              height: 24,
                                              padding: '0 8px'
                                            }}
                                          >
                                            Apply Now
                                          </Button>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                                </div>
                              )}
                                                           <div style={{ 
                                fontSize: 10, 
                                opacity: 0.7, 
                                marginTop: 4,
                                textAlign: 'right',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'flex-end',
                                gap: 4
                              }}>
                                <span>
                                  {formatTimestamp(msg.timestamp || msg.createdAt).time}
                                </span>
                                <span style={{ fontSize: 9 }}>
                                  {formatTimestamp(msg.timestamp || msg.createdAt).date}
                                </span>
                                {isOwnMessage && (
                                  <span style={{ marginLeft: 4 }}>
                                    {/* Debug logging for status indicators */}
                                    {(() => {
                                      console.log('🎯 Rendering status indicator:', {
                                        messageId: msg._id,
                                        status: msg.status,
                                        isOwnMessage: isOwnMessage,
                                        willShowRead: msg.status === 'read',
                                        willShowDelivered: msg.status === 'delivered',
                                        willShowSent: !msg.status || msg.status === 'sent'
                                      });
                                      return null;
                                    })()}
                                    {msg.status === 'read' ? (
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <CheckOutlined style={{ color: '#52c41a' }} />
                                        <span style={{ fontSize: 10, color: '#52c41a' }}>Seen</span>
                                      </div>
                                    ) : msg.status === 'delivered' ? (
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <CheckOutlined style={{ color: '#1890ff' }} />
                                        <span style={{ fontSize: 10, color: '#1890ff' }}>Delivered</span>
                                      </div>
                                    ) : (
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <ClockCircleOutlined style={{ color: '#fff' }} />
                                        <span style={{ fontSize: 10, color: '#fff' }}>Sent</span>
                                      </div>
                                    )}
                                  </span>
                                )}
                              </div>
                           </div>
                         </div>
                       );
                     }) : null}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

                                       {/* Fixed Message Input */}
              <div style={{ 
                padding: 4, 
                borderTop: '1px solid #f0f0f0',
                background: '#fff',
                flexShrink: 0,
                position: 'fixed',
                bottom: 0,
                left: 300,
                right: 0,
                zIndex: 10,
                boxShadow: '0 -2px 8px rgba(0,0,0,0.1)'
              }}>
               {/* Selected Files Display */}
               {selectedFiles.length > 0 && (
                 <div style={{ 
                   marginBottom: 2, 
                   padding: 2, 
                   background: '#f8f9fa', 
                   borderRadius: 8,
                   border: '1px solid #e9ecef'
                 }}>
                   <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                     <Text strong>Selected Files ({selectedFiles.length})</Text>
                     <Button 
                       type="text" 
                       size="small" 
                       onClick={() => setSelectedFiles([])}
                       style={{ padding: 0 }}
                     >
                       Clear All
                     </Button>
                   </div>
                   <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                     {selectedFiles.map((file, index) => (
                       <div key={index} style={{
                         display: 'flex',
                         alignItems: 'center',
                         gap: 8,
                         padding: 8,
                         background: '#fff',
                         borderRadius: 6,
                         border: '1px solid #d9d9d9',
                         maxWidth: '200px'
                       }}>
                         {getFileIcon(file.type)}
                         <div style={{ flex: 1, minWidth: 0 }}>
                           <div style={{ 
                             fontSize: 12, 
                             fontWeight: 'bold',
                             overflow: 'hidden',
                             textOverflow: 'ellipsis',
                             whiteSpace: 'nowrap'
                           }}>
                             {file.name}
                           </div>
                           <div style={{ fontSize: 10, color: '#666' }}>
                             {formatFileSize(file.size)}
                           </div>
                         </div>
                         <Button 
                           type="text" 
                           size="small"
                           onClick={() => removeFile(index)}
                           style={{ padding: 0, minWidth: 'auto' }}
                         >
                           ×
                         </Button>
                       </div>
                     ))}
                   </div>
                 </div>
               )}

               {/* Document Action Buttons */}
               {showDocumentActionButtons && selectedFiles.length > 0 && (
                 <div style={{ 
                   marginBottom: 2, 
                   padding: 2, 
                   background: '#f0f8ff', 
                   borderRadius: 8,
                   border: '1px solid #91d5ff'
                 }}>
                   <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                     <Text strong style={{ color: '#1890ff' }}>Document Actions</Text>
                     <Button 
                       type="text" 
                       size="small" 
                       onClick={handleCancelDocumentAction}
                       style={{ padding: 0, color: '#ff4d4f' }}
                     >
                       Cancel
                     </Button>
                   </div>
                   <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                     <Button
                       type="primary"
                       icon={<span>🏠</span>}
                       onClick={handleAskForVisit}
                       style={{
                         background: documentAction === 'ask-for-visit' ? '#52c41a' : '#1890ff',
                         borderColor: documentAction === 'ask-for-visit' ? '#52c41a' : '#1890ff',
                         borderRadius: '6px',
                         height: '36px'
                       }}
                     >
                       Ask For Visit
                     </Button>
                     <Button
                       type="primary"
                       icon={<span>📝</span>}
                       onClick={handleApplyNow}
                       style={{
                         background: documentAction === 'apply-now' ? '#52c41a' : '#1890ff',
                         borderColor: documentAction === 'apply-now' ? '#52c41a' : '#1890ff',
                         borderRadius: '6px',
                         height: '36px'
                       }}
                     >
                       Apply Now
                     </Button>
                     {documentAction && (
                       <Button
                         type="primary"
                         onClick={handleSendWithAction}
                         style={{
                           background: '#52c41a',
                           borderColor: '#52c41a',
                           borderRadius: '6px',
                           height: '36px'
                         }}
                       >
                         Send with {documentAction === 'ask-for-visit' ? 'Visit Request' : 'Application'}
                       </Button>
                     )}
                   </div>
                 </div>
               )}

               <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
                                   {/* Emoji Picker Button */}
                  <Button
                    type="text"
                    icon={<SmileOutlined />}
                    onClick={toggleEmojiPicker}
                    className="emoji-button"
                    style={{ 
                      height: 40, 
                      width: 40,
                      background: showEmojiPicker ? '#1890ff' : 'transparent',
                      color: showEmojiPicker ? '#fff' : '#666',
                      border: showEmojiPicker ? '1px solid #1890ff' : '1px solid #d9d9d9',
                      borderRadius: '6px',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                      if (!showEmojiPicker) {
                        e.currentTarget.style.background = '#f5f5f5';
                        e.currentTarget.style.borderColor = '#1890ff';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!showEmojiPicker) {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.borderColor = '#d9d9d9';
                      }
                    }}
                  />
                 
                                   {/* File Upload Button */}
                  <div style={{ position: 'relative' }}>
                                         <Button
                       type="text"
                       icon={<PaperClipOutlined />}
                       onClick={toggleAttachmentMenu}
                       className="attachment-button"
                      style={{ 
                        height: 40, 
                        width: 40,
                        background: showAttachmentMenu ? '#1890ff' : 'transparent',
                        color: showAttachmentMenu ? '#fff' : '#666',
                        border: showAttachmentMenu ? '1px solid #1890ff' : '1px solid #d9d9d9',
                        borderRadius: '6px',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        if (!showAttachmentMenu) {
                          e.currentTarget.style.background = '#f5f5f5';
                          e.currentTarget.style.borderColor = '#1890ff';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!showAttachmentMenu) {
                          e.currentTarget.style.background = 'transparent';
                          e.currentTarget.style.borderColor = '#d9d9d9';
                        }
                      }}
                    />
                    
                                         {/* Attachment Menu */}
                     {showAttachmentMenu && (
                                            <div 
                       className="attachment-menu-container"
                       style={{
                         position: 'absolute',
                         bottom: 60,
                         left: 0,
                         background: '#fff',
                         border: '1px solid #d9d9d9',
                         borderRadius: 8,
                         boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                         padding: 16,
                         zIndex: 9999,
                         minWidth: '250px',
                         maxWidth: '300px'
                       }}
                         onClick={(e) => e.stopPropagation()}
                       >
                         <div style={{ 
                           textAlign: 'center', 
                           fontSize: 12, 
                           color: '#666',
                           marginBottom: 8,
                           borderBottom: '1px solid #f0f0f0',
                           paddingBottom: 4
                         }}>
                           Choose attachment type
                         </div>
                        <div
                          style={{
                            padding: '8px 12px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            borderRadius: 4,
                            transition: 'background-color 0.2s'
                          }}
                          onClick={() => fileInputRef.current?.click()}
                          onMouseEnter={(e) => e.currentTarget.style.background = '#f5f5f5'}
                          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                          <FileImageOutlined style={{ color: '#1890ff' }} />
                          <span>Photos & Videos</span>
                        </div>
                        <div
                          style={{
                            padding: '8px 12px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            borderRadius: 4,
                            transition: 'background-color 0.2s'
                          }}
                          onClick={() => cameraInputRef.current?.click()}
                          onMouseEnter={(e) => e.currentTarget.style.background = '#f5f5f5'}
                          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                          <UserOutlined style={{ color: '#52c41a' }} />
                          <span>Camera</span>
                        </div>
                        <div
                          style={{
                            padding: '8px 12px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            borderRadius: 4,
                            transition: 'background-color 0.2s'
                          }}
                          onClick={() => documentInputRef.current?.click()}
                          onMouseEnter={(e) => e.currentTarget.style.background = '#f5f5f5'}
                          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                          <FilePdfOutlined style={{ color: '#fa8c16' }} />
                          <span>Documents</span>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {/* Hidden File Inputs */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv"
                    onChange={handleFileSelect}
                    style={{ display: 'none' }}
                  />
                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleCameraCapture}
                    style={{ display: 'none' }}
                  />
                  <input
                    ref={documentInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv"
                    onChange={handleDocumentSelect}
                    style={{ display: 'none' }}
                  />

                 <TextArea
                   value={newMessage}
                   onChange={(e) => setNewMessage(e.target.value)}
                   placeholder="Type your message..."
                   autoSize={{ minRows: 1, maxRows: 4 }}
                   onPressEnter={(e) => {
                     if (!e.shiftKey) {
                       e.preventDefault();
                       sendMessage();
                     }
                   }}
                   style={{ flex: 1 }}
                 />
                 <Button
                   type="primary"
                   icon={<SendOutlined />}
                   onClick={sendMessage}
                   disabled={!newMessage.trim() && selectedFiles.length === 0}
                   style={{ height: 40 }}
                 >
                   Send
                 </Button>
               </div>

                                                                {/* Emoji Picker */}
                 {showEmojiPicker && (
                   <div 
                     className="emoji-picker-container"
                     style={{
                       position: 'absolute',
                       bottom: 70,
                       left: 16,
                       background: '#fff',
                       border: '1px solid #d9d9d9',
                       borderRadius: 8,
                       boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                       padding: 16,
                       zIndex: 9999,
                       maxHeight: 200,
                       overflowY: 'auto',
                       minWidth: '300px',
                       maxWidth: '400px'
                     }}
                     onClick={(e) => e.stopPropagation()}
                   >
                     <div style={{ 
                       textAlign: 'center', 
                       fontSize: 14, 
                       color: '#666',
                       marginBottom: 12,
                       borderBottom: '1px solid #f0f0f0',
                       paddingBottom: 8
                     }}>
                       Click an emoji to add it to your message
                     </div>
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(8, 1fr)', 
                      gap: 10
                    }}>
                                             {['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥', '😶', '😐', '😑', '😯', '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐', '🥴', '🤢', '🤮', '🤧', '😷', '🤒', '🤕', '🤑', '🤠', '💩', '👻', '💀', '☠️', '👽', '👾', '🤖', '😺', '😸', '😹', '😻', '😼', '😽', '🙀', '😿', '😾'].map((emoji, index) => (
                         <Button
                           key={index}
                           type="text"
                           style={{ 
                             fontSize: 20, 
                             padding: 4, 
                             minWidth: 'auto',
                             height: 'auto',
                             border: '1px solid transparent',
                             borderRadius: 4,
                             background: 'transparent',
                             transition: 'all 0.2s'
                           }}
                           onClick={() => handleEmojiClick(emoji)}
                           onMouseEnter={(e) => {
                             e.currentTarget.style.border = '1px solid #1890ff';
                             e.currentTarget.style.background = '#f0f8ff';
                           }}
                           onMouseLeave={(e) => {
                             e.currentTarget.style.border = '1px solid transparent';
                             e.currentTarget.style.background = 'transparent';
                           }}
                         >
                           {emoji}
                         </Button>
                       ))}
                    </div>
                  </div>
                )}
             </div>
          </>
        ) : (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            height: '100%',
            background: '#fafafa'
          }}>
            <div style={{ textAlign: 'center' }}>
              <MessageOutlined style={{ fontSize: 64, color: '#d9d9d9', marginBottom: 16 }} />
              <Title level={3} style={{ color: '#999' }}>Select a user</Title>
              <Text type="secondary">Choose a user from the sidebar to start chatting</Text>
            </div>
          </div>
                 )}
       </div>

       {/* Context Menu */}
       {(() => {
         console.log('🔍 Context menu render check:', {
           visible: contextMenu.visible,
           x: contextMenu.x,
           y: contextMenu.y,
           messageId: contextMenu.messageId
         });
         return contextMenu.visible;
       })() && (
         <div
           style={{
             position: 'fixed',
             top: contextMenu.y,
             left: contextMenu.x,
             background: '#fff',
             border: '1px solid #d9d9d9',
             borderRadius: '6px',
             boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
             zIndex: 1000,
             minWidth: '120px'
           }}
           onClick={(e) => e.stopPropagation()}
         >
           <div
             style={{
               padding: '8px 12px',
               cursor: 'pointer',
               display: 'flex',
               alignItems: 'center',
               gap: '8px',
               borderBottom: '1px solid #f0f0f0'
             }}
             onClick={() => handleCopyMessage(contextMenu.messageId!)}
             onMouseEnter={(e) => e.currentTarget.style.background = '#f5f5f5'}
             onMouseLeave={(e) => e.currentTarget.style.background = '#fff'}
           >
             <CopyOutlined style={{ fontSize: '14px' }} />
             <span>Copy</span>
           </div>
           <div
             style={{
               padding: '8px 12px',
               cursor: 'pointer',
               display: 'flex',
               alignItems: 'center',
               gap: '8px',
               color: '#ff4d4f'
             }}
             onClick={() => handleDeleteMessage(contextMenu.messageId!)}
             onMouseEnter={(e) => e.currentTarget.style.background = '#fff2f0'}
             onMouseLeave={(e) => e.currentTarget.style.background = '#fff'}
           >
             <DeleteOutlined style={{ fontSize: '14px' }} />
             <span>Delete</span>
           </div>
         </div>
       )}

       {/* Apartment Selection Modal */}
       <Modal
         title="Select Apartment Document"
         open={isApartmentSelectionModalVisible}
         onCancel={() => {
           setIsApartmentSelectionModalVisible(false);
           setApartmentSearchTerm('');
         }}
         footer={null}
         width={600}
       >
         <div style={{ marginBottom: 16 }}>
           <Text>Please select the apartment document you want to {pendingAction === 'ask-for-visit' ? 'visit' : 'apply for'}:</Text>
         </div>
         
         {/* Search Bar */}
         <div style={{ marginBottom: 16 }}>
           <Input
             placeholder="Search apartments by title, location, layout, or rent..."
             prefix={<SearchOutlined />}
             value={apartmentSearchTerm}
             onChange={(e) => setApartmentSearchTerm(e.target.value)}
             allowClear
             size="large"
           />
         </div>
         
         {loadingApartments ? (
           <div style={{ textAlign: 'center', padding: '40px' }}>
             <Spin size="large" />
             <div style={{ marginTop: 16 }}>
               <Text>Loading apartments...</Text>
             </div>
           </div>
         ) : (
           <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
             {filteredApartments.length === 0 ? (
               <div style={{ textAlign: 'center', padding: '40px' }}>
                 <Text type="secondary">
                   {apartments.length === 0 ? 'No apartments available' : 'No apartments match your search'}
                 </Text>
               </div>
             ) : (
               <List
                 dataSource={filteredApartments}
                 renderItem={(apartment) => (
                   <List.Item
                     style={{
                       padding: '12px',
                       border: '1px solid #d9d9d9',
                       borderRadius: '6px',
                       marginBottom: '8px',
                       cursor: 'pointer',
                       transition: 'all 0.2s'
                     }}
                     onClick={() => handleApartmentSelect(apartment._id)}
                     onMouseEnter={(e) => {
                       e.currentTarget.style.borderColor = '#1890ff';
                       e.currentTarget.style.background = '#f0f8ff';
                     }}
                     onMouseLeave={(e) => {
                       e.currentTarget.style.borderColor = '#d9d9d9';
                       e.currentTarget.style.background = '#fff';
                     }}
                   >
                     <div style={{ width: '100%' }}>
                       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                         <div>
                           <Text strong>{apartment.title}</Text>
                           <br />
                           <Text type="secondary">{apartment.location}</Text>
                         </div>
                         <div style={{ textAlign: 'right' }}>
                           <Text strong style={{ color: '#1890ff' }}>
                             ¥{apartment.rent.toLocaleString()}/month
                           </Text>
                           <br />
                           <Text type="secondary">{apartment.layout} • {apartment.size}㎡</Text>
                         </div>
                       </div>
                     </div>
                   </List.Item>
                 )}
               />
             )}
           </div>
         )}
       </Modal>

       {/* Action Modal */}
       <Modal
         title={pendingAction === 'ask-for-visit' ? 'Schedule Visit Request' : 'Application Request'}
         open={isActionModalVisible}
         onCancel={() => setIsActionModalVisible(false)}
         footer={[
           <Button key="cancel" onClick={() => setIsActionModalVisible(false)}>
             Cancel
           </Button>,
           <Button 
             key="submit" 
             type="primary" 
             onClick={handleActionSubmit}
             disabled={pendingAction === 'ask-for-visit' && (!visitDate || !visitTime)}
           >
             {pendingAction === 'ask-for-visit' ? 'Submit Visit Request' : 'Fill Application'}
           </Button>
         ]}
         width={500}
       >
         {selectedApartment && (
           <div>
             <div style={{ marginBottom: 16 }}>
               <Text strong>Selected Apartment:</Text>
               <br />
               <Text>{selectedApartment?.title || 'Unknown Property'}</Text>
               <br />
                               <Text type="secondary">{selectedApartment?.location || 'Location TBD'}</Text>
             </div>
             
             {pendingAction === 'ask-for-visit' && (
               <div style={{ marginBottom: 16 }}>
                 <div style={{ marginBottom: 12 }}>
                   <Text strong>Visit Date:</Text>
                   <br />
                   <DatePicker
                     style={{ width: '100%', marginTop: 8 }}
                     placeholder="Select visit date"
                     onChange={(date) => setVisitDate(date?.toDate() || null)}
                     disabledDate={(current) => {
                       return current && current.isBefore(new Date(), 'day');
                     }}
                   />
                 </div>
                              <div style={{ marginBottom: 12 }}>
               <Text strong>Visit Time:</Text>
               <br />
               <TimePicker
                 style={{ width: '100%', marginTop: 8 }}
                 placeholder="Select visit time"
                 format="HH:mm"
                 minuteStep={15}
                 defaultValue={dayjs('11:00', 'HH:mm')}
                 onChange={(time) => setVisitTime(time ? time.format('HH:mm') : '11:00')}
                 disabledHours={() => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 18, 19, 20, 21, 22, 23]}
                 hideDisabledOptions={true}
               />
             </div>
               </div>
             )}
             
             {pendingAction === 'apply-now' && (
               <div style={{ marginBottom: 16 }}>
                 <Text>Click "Fill Application" to proceed with the application process for this apartment.</Text>
               </div>
             )}
           </div>
         )}
       </Modal>
     </div>
   );
 };

export default ChatSpotDashboard; 