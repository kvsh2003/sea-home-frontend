import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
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

  Alert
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
  VideoCameraOutlined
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
import agentService from '../services/agentService';
import { useAuth } from '../contexts/AuthContext';
import { useAgentAuth } from '../contexts/AgentAuthContext';
import { useLocation, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config/api';
import dayjs from 'dayjs';
import PhoneVerificationModal from '../components/PhoneVerificationModal';

const { Title, Text } = Typography;
const { Content, Sider } = Layout;
const { TextArea } = Input;
const { Option } = Select;



const ChatSpotDashboard: React.FC = () => {
  const { user: seahomeUser, isAuthenticated, logout: seahomeLogout, updateUser } = useAuth();
  const { agent, isAgentAuthenticated } = useAgentAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<ChatSpotUser | null>(null);
  const [users, setUsers] = useState<ChatSpotUser[]>([]);
  const [agentClients, setAgentClients] = useState<any[]>([]);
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

  const [downloadedFiles, setDownloadedFiles] = useState<Set<string>>(new Set());
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [selectedApartment, setSelectedApartment] = useState<Apartment | null>(null);
  const [propertyInquiry, setPropertyInquiry] = useState<any>(null);
  const [isApartmentSelectionModalVisible, setIsApartmentSelectionModalVisible] = useState(false);

  const [loadingApartments, setLoadingApartments] = useState(false);
  const [apartmentSearchTerm, setApartmentSearchTerm] = useState<string>('');
  const [phoneVerificationModalVisible, setPhoneVerificationModalVisible] = useState(false);
  const [phoneVerificationChecked, setPhoneVerificationChecked] = useState(false);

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
    }
  }, [token]);

  // Fetch agent clients if coming from agent dashboard
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const fromAgent = searchParams.get('fromAgent') === 'true';
    
    // Check if agent is authenticated via agent context or main auth system
    const isAgent = isAgentAuthenticated || agent || (seahomeUser && seahomeUser.role === 'agent');
    
    if (fromAgent && isAgent && token) {
      fetchAgentClients();
    }
  }, [location.search, isAgentAuthenticated, agent, seahomeUser, token]);

  // Fetch conversations after currentUser is loaded
  useEffect(() => {
    if (token && currentUser) {
      console.log('🔄 Fetching conversations...', { token: !!token, currentUser: !!currentUser });
      fetchConversations();
    }
  }, [token, currentUser]);

  // Periodically refresh conversations to catch new ones
  useEffect(() => {
    if (token && currentUser) {
      const interval = setInterval(() => {
        fetchConversations();
      }, 10000); // Refresh every 10 seconds

      return () => clearInterval(interval);
    }
  }, [token, currentUser]);

  // Socket.IO connection and event listeners
  useEffect(() => {
    if (token && currentUser) {
      console.log('🔌 Attempting Socket.IO connection with token:', token ? 'present' : 'missing');
      console.log('👤 Current user:', currentUser);
      
      // Connect to Socket.IO server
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
        console.log('✅ Connected to Socket.IO server with ID:', newSocket.id);
        console.log('👤 Current user ID:', currentUser._id);
        console.log('👤 Current user type:', typeof currentUser._id);
        
        setSocketConnected(true);
        
        // Join user room with ChatSpotUser ID (primary)
        const chatspotUserId = String(currentUser._id);
        newSocket.emit('join', {
          userId: chatspotUserId,
          role: (currentUser as any).role || 'user'
        });
        console.log('📨 Joined room for ChatSpotUser:', chatspotUserId);
        
        // Also join with main User ID if available (for compatibility)
        const mainUserId = (currentUser as any).mainUserId;
        if (mainUserId && mainUserId !== chatspotUserId) {
          newSocket.emit('join', {
            userId: String(mainUserId),
            role: (currentUser as any).role || 'user'
          });
          console.log('📨 Also joined room for main User:', mainUserId);
        }
        
        // Also join with seahomeUser ID if available
        if (seahomeUser?._id && String(seahomeUser._id) !== chatspotUserId) {
          newSocket.emit('join', {
            userId: String(seahomeUser._id),
            role: seahomeUser.role || 'user'
          });
          console.log('📨 Also joined room for SeaHome User:', seahomeUser._id);
        }
      });

      newSocket.on('connect_error', (error) => {
        console.error('❌ Socket.IO connection error:', error);
      });

      newSocket.on('new_message', (data) => {
        console.log('📨 ===== NEW MESSAGE RECEIVED VIA SOCKET.IO =====');
        console.log('📨 Full Socket.IO data:', JSON.stringify(data, null, 2));
        console.log('📨 Data type:', typeof data);
        console.log('📨 Data keys:', Object.keys(data || {}));
        
        const { message: newMessage, conversationId } = data;
        
        if (!newMessage) {
          console.error('❌ Invalid message data received - no message field');
          console.error('❌ Data received:', data);
          return;
        }
        
        console.log('📨 Message extracted:', newMessage);
        console.log('📨 Message ID:', newMessage._id);
        console.log('📨 Message senderId:', newMessage.senderId);
        console.log('📨 Message receiverId:', newMessage.receiverId);
        
        // Extract sender ID from different possible formats
        const senderId = newMessage.senderId?._id || newMessage.senderId || newMessage.senderId?.toString();
        const receiverId = newMessage.receiverId?._id || newMessage.receiverId || newMessage.receiverId?.toString();
        const currentUserId = currentUser?._id?.toString();
        
        console.log('🔍 Message details:', {
          senderId,
          receiverId,
          currentUserId,
          selectedUserId: selectedUser?._id?.toString()
        });
        
        // Check if this message is for the current user
        const isForCurrentUser = receiverId?.toString() === currentUserId?.toString();
        
        if (!isForCurrentUser) {
          console.log('📨 Message is not for current user, ignoring');
          return;
        }
        
        // Add new message to messages list if we're currently viewing this conversation
        setMessages(prevMessages => {
          console.log('📝 Previous messages count:', prevMessages.length);
          // Check if message already exists
          const messageExists = prevMessages.some(msg => 
            msg._id === newMessage._id || 
            (msg._id?.toString() === newMessage._id?.toString())
          );
          if (messageExists) {
            console.log('⚠️ Message already exists, skipping');
            return prevMessages;
          }
          
          // Check if we're viewing the conversation with the sender
          const isFromSelectedUser = selectedUser && (
            senderId?.toString() === selectedUser._id?.toString() ||
            senderId === selectedUser._id ||
            (newMessage.senderId?._id?.toString() === selectedUser._id?.toString())
          );
          
          if (isFromSelectedUser) {
            console.log('✅ Adding new message to current conversation');
            // Auto-scroll to bottom after adding message
            setTimeout(() => {
              messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
            return [...prevMessages, newMessage];
          } else {
            console.log('📨 Message from different user, not adding to current view');
            return prevMessages;
          }
        });

        // Update conversations list - find or create conversation
        setConversations(prevConversations => {
          // Use the senderId we already extracted above
          const currentUserId = currentUser?._id?.toString();
          
          // Find existing conversation with this sender
          const existingConversation = prevConversations.find(conv => {
            const participants = Array.isArray(conv.participants) ? conv.participants : [];
            return participants.some((p: any) => 
              (p._id === senderId || p === senderId || p._id?.toString() === senderId?.toString()) && 
              participants.some((p2: any) => 
                (p2._id === currentUserId || p2 === currentUserId || p2._id?.toString() === currentUserId?.toString())
              )
            );
          });
          
          if (existingConversation) {
            // Update existing conversation
            return prevConversations.map(conv => {
              if (conv._id === existingConversation._id) {
                return {
                  ...conv,
                  lastMessage: newMessage,
                  updatedAt: new Date(),
                  unreadCount: (conv.unreadCount || 0) + 1 // Increment unread count for received messages
                };
              }
              return conv;
            });
          } else {
            // Create new conversation if it doesn't exist
            const newConversation: ChatSpotConversation = {
              _id: `conv_${Date.now()}`,
              participants: [
                { 
                  _id: senderId, 
                  name: newMessage.senderId.name || 'Unknown User',
                  email: newMessage.senderId.email || 'unknown@example.com',
                  status: 'online' as const
                },
                { 
                  _id: currentUserId, 
                  name: currentUser?.name || 'You',
                  email: currentUser?.email || 'you@example.com',
                  status: 'online' as const
                }
              ],
              lastMessage: newMessage,
              updatedAt: new Date(),
              unreadCount: 1
            };
            // Add new conversation at the beginning (most recent first)
            return [newConversation, ...prevConversations];
          }
        });
        
        // Refetch conversations from backend to ensure they're saved
        setTimeout(() => {
          fetchConversations();
        }, 500);

        // Show notification with sender name (only if not viewing that conversation)
        const senderName = newMessage.senderId?.name || newMessage.senderId?.email || 'Someone';
        const isFromSelectedUser = selectedUser && (
          senderId?.toString() === selectedUser._id?.toString() ||
          senderId === selectedUser._id ||
          (newMessage.senderId?._id?.toString() === selectedUser._id?.toString())
        );
        
        if (!isFromSelectedUser) {
          message.info(`New message from ${senderName}!`);
        }
      });

      newSocket.on('new_message_broadcast', (data) => {
        console.log('📨 Received broadcast message:', data);
        // Handle broadcast messages the same way as direct messages
        const { message: newMessage } = data;
        if (!newMessage) return;
        
        const receiverId = newMessage.receiverId?._id || newMessage.receiverId || newMessage.receiverId?.toString();
        const currentUserId = currentUser?._id?.toString();
        
        // Only process if message is for current user
        if (receiverId?.toString() === currentUserId?.toString()) {
          // Use the same handler as new_message
          const event = { message: newMessage, conversationId: null };
          // Manually trigger the new_message logic
          setMessages(prevMessages => {
            const messageExists = prevMessages.some(msg => 
              msg._id === newMessage._id || 
              (msg._id?.toString() === newMessage._id?.toString())
            );
            if (messageExists) return prevMessages;
            
            const senderId = newMessage.senderId?._id || newMessage.senderId || newMessage.senderId?.toString();
            const isFromSelectedUser = selectedUser && (
              senderId?.toString() === selectedUser._id?.toString() ||
              senderId === selectedUser._id
            );
            
            if (isFromSelectedUser) {
              setTimeout(() => {
                messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
              }, 100);
              return [...prevMessages, newMessage];
            }
            return prevMessages;
          });
        }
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

  // Fetch agent details from backend and auto-select them in ChatSpot
  const fetchAgentAndSelect = async (agentId: string, agentName: string | null) => {
    try {
      console.log('🔍 Fetching agent details from backend:', { agentId, agentName });
      
      // Fetch agent from backend API
      const token = localStorage.getItem('seahome_token') || localStorage.getItem('seahome_agent_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`${API_BASE_URL}/users/agents`, {
        headers,
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch agents: ${response.status}`);
      }

      const data = await response.json();
      if (data.success && data.data && Array.isArray(data.data)) {
        // Find the specific agent by ID
        const agent = data.data.find((a: any) => 
          String(a._id) === String(agentId) || 
          String(a.id) === String(agentId)
        );

        if (agent) {
          console.log('✅ Found agent in backend:', agent);
          
          // Try to find agent in ChatSpot users by email
          const agentEmail = agent.email || '';
          let chatSpotAgent = users.find(user => 
            user.email === agentEmail ||
            user.email?.toLowerCase() === agentEmail?.toLowerCase()
          );

          // If not found, try to find by name
          if (!chatSpotAgent && agentName) {
            chatSpotAgent = users.find(user => 
              user.name.toLowerCase().includes(decodeURIComponent(agentName).toLowerCase())
            );
          }

          if (chatSpotAgent) {
            console.log('✅ Found agent in ChatSpot users:', chatSpotAgent);
            setSelectedUser(chatSpotAgent);
            fetchMessages(chatSpotAgent._id);
            message.success(`Connected to ${agent.name || agentName || 'agent'}`);
          } else {
            console.log('⚠️ Agent not found in ChatSpot users, they may need to register');
            message.info(`${agent.name || agentName || 'Agent'} is not registered in ChatSpot yet. They will appear once they sign up.`);
          }
        } else {
          console.log('❌ Agent not found in backend response');
          message.warning(`Agent ${agentName || agentId} not found.`);
        }
      } else {
        console.log('❌ Invalid response from backend');
        message.warning('Failed to fetch agent information.');
      }
    } catch (error: any) {
      console.error('❌ Error fetching agent:', error);
      message.error('Failed to load agent information. Please try again.');
    }
  };

  // Handle URL parameters for auto-selecting user
  useEffect(() => {
    // Wait for users or agentClients to be loaded
    const hasUsers = users.length > 0 || agentClients.length > 0;
    
    if (hasUsers && !autoSelectUserAttempted && currentUser) {
      const searchParams = new URLSearchParams(location.search);
      const customerId = searchParams.get('customerId');
      const customerEmail = searchParams.get('customerEmail');
      const seahomeEmail = searchParams.get('seahomeEmail');
      const customerName = searchParams.get('customerName');
      const agentId = searchParams.get('agentId');
      const agentName = searchParams.get('agentName');
      
      // Handle agent selection from find-agent page
      if (agentId || agentName) {
        console.log('🔍 Auto-selecting agent from URL params:', { agentId, agentName });
        
        // Try to find the agent in users list by ID or email
        let targetAgent = null;
        
        // First, try to find by ID (if agentId matches a user's _id or mainUserId)
        if (agentId) {
          targetAgent = users.find(user => 
            user._id === agentId || 
            (user as any).mainUserId === agentId ||
            String(user._id) === String(agentId)
          );
        }
        
        // If not found, fetch agent details from backend and search by email
        if (!targetAgent && agentId) {
          fetchAgentAndSelect(agentId, agentName);
          setAutoSelectUserAttempted(true);
          return;
        }
        
        // If agentName is provided but agentId not found, try to find by name
        if (!targetAgent && agentName) {
          targetAgent = users.find(user => 
            user.name.toLowerCase().includes(decodeURIComponent(agentName).toLowerCase())
          );
        }
        
        if (targetAgent) {
          console.log('✅ Found agent for auto-selection:', targetAgent);
          setSelectedUser(targetAgent);
          fetchMessages(targetAgent._id);
          
          if (agentName) {
            message.success(`Connected to ${decodeURIComponent(agentName)}`);
          }
          setAutoSelectUserAttempted(true);
          return;
        } else {
          console.log('❌ Agent not found in ChatSpot users, fetching from backend...');
          if (agentId) {
            fetchAgentAndSelect(agentId, agentName);
            setAutoSelectUserAttempted(true);
            return;
          }
        }
      }
      
      if (customerId || customerEmail || seahomeEmail) {
        console.log('🔍 Auto-selecting user from URL params:', { customerId, customerEmail, seahomeEmail, customerName });
        
        // Try to find the user by customerId first, then by email
        let targetUser = null;
        
        // First check in users list
        if (customerId) {
          targetUser = users.find(user => user._id === customerId);
        }
        
        if (!targetUser && customerEmail) {
          targetUser = users.find(user => user.email === decodeURIComponent(customerEmail));
        }
        
        if (!targetUser && seahomeEmail) {
          targetUser = users.find(user => user.email === decodeURIComponent(seahomeEmail));
        }
        
        // If not found in users, check in agentClients (for agents)
        if (!targetUser && agentClients.length > 0) {
          let client = null;
          if (customerId) {
            client = agentClients.find((c: any) => c._id === customerId);
          }
          if (!client && customerEmail) {
            client = agentClients.find((c: any) => c.email === decodeURIComponent(customerEmail));
          }
          
          if (client) {
            // Create a user object from the client
            targetUser = {
              _id: client._id,
              name: client.name,
              email: client.email,
              status: 'offline' as const
            };
            
            // Add to users list if not already there
            setUsers(prevUsers => {
              const exists = prevUsers.find((u: any) => u._id === client._id || u.email === client.email);
              if (!exists) {
                return [...prevUsers, targetUser!];
              }
              return prevUsers;
            });
          }
        }
        
        if (targetUser) {
          console.log('✅ Found user for auto-selection:', targetUser);
          setSelectedUser(targetUser);
          fetchMessages(targetUser._id);
          
          // Show a welcome message
          const city = searchParams.get('city');
          const status = searchParams.get('status');
          
          if (customerName) {
            message.success(`Connected to ${decodeURIComponent(customerName)}${city ? ` from ${city}` : ''}${status ? ` (${status})` : ''}`);
          }
        } else {
          console.log('❌ User not found for auto-selection, attempting to create user');
          
          // Try to create the user if they don't exist
          if (customerName && (customerEmail || seahomeEmail)) {
            createChatSpotUser(decodeURIComponent(customerName), decodeURIComponent(customerEmail || seahomeEmail || ''));
          } else {
            message.info('Customer not found in ChatSpot. You can search and select them manually.');
          }
        }
        
        setAutoSelectUserAttempted(true);
      }
    }
  }, [users, agentClients, location.search, autoSelectUserAttempted, currentUser]);

  // Handle property inquiry from localStorage
  useEffect(() => {
    if (token && currentUser && users.length > 0) {
      const propertyInquiryData = localStorage.getItem('chatspot_property_inquiry');
      if (propertyInquiryData) {
        try {
          const inquiry = JSON.parse(propertyInquiryData);
          console.log('🏠 Property inquiry detected:', inquiry);
          
          // Find the agent by email
          const agentUser = users.find(user => user.email === inquiry.agentEmail);
          
          if (agentUser) {
            console.log('✅ Found agent for property inquiry:', agentUser);
            setSelectedUser(agentUser);
            fetchMessages(agentUser._id);
            
            // Set property inquiry data for display
            setPropertyInquiry(inquiry);
            
            // Show property inquiry context
            message.success(`Property inquiry: ${inquiry.propertyTitle} - ${inquiry.propertyLocation}`);
            
            // Clear the localStorage data after processing
            localStorage.removeItem('chatspot_property_inquiry');
          } else {
            console.log('❌ Agent not found for property inquiry:', inquiry.agentEmail);
            message.info(`Agent ${inquiry.agentName} not found in ChatSpot. You can search for them manually.`);
            
            // Clear the localStorage data
            localStorage.removeItem('chatspot_property_inquiry');
          }
        } catch (error) {
          console.error('❌ Error parsing property inquiry data:', error);
          localStorage.removeItem('chatspot_property_inquiry');
        }
      }
    }
  }, [token, currentUser, users]);

  // Auto-login with SeaHome credentials if user is authenticated
  useEffect(() => {
    console.log('🔍 Auto-login useEffect triggered');
    
    // Check if coming from agent dashboard
    const searchParams = new URLSearchParams(location.search);
    const fromAgent = searchParams.get('fromAgent') === 'true';
    const agentEmail = searchParams.get('agentEmail');
    const agentName = searchParams.get('agentName');
    
    // Determine which user to use for auto-login
    const userToLogin = fromAgent && agent ? {
      email: agent.email || agentEmail || '',
      name: agent.name || agentName || ''
    } : seahomeUser;
    
    const isUserAuthenticated = fromAgent ? isAgentAuthenticated : isAuthenticated;
    
    console.log('Auth state:', { 
      fromAgent,
      isAuthenticated, 
      isAgentAuthenticated,
      seahomeUser: !!seahomeUser,
      agent: !!agent,
      userToLogin: !!userToLogin,
      userToLoginEmail: userToLogin?.email,
      userToLoginName: userToLogin?.name,
      token: !!token, 
      autoLoginAttempted 
    });
    
    // If coming from agent dashboard, we need to ensure we're logged in as the agent
    if (fromAgent) {
      // Get agent info from multiple sources: URL params, context, localStorage
      let agentEmailToUse = (agent?.email || agentEmail || '').trim();
      let agentNameToUse = (agent?.name || agentName || '').trim();
      
      // Fallback to localStorage if not in URL or context
      if (!agentEmailToUse || !agentNameToUse) {
        try {
          const savedAgent = localStorage.getItem('seahome_agent');
          if (savedAgent) {
            const agentData = JSON.parse(savedAgent);
            agentEmailToUse = agentEmailToUse || agentData?.email || '';
            agentNameToUse = agentNameToUse || agentData?.name || '';
          }
        } catch (e) {
          console.error('Error parsing saved agent:', e);
        }
      }
      
      // Fallback to user context if agent is logged in as user with role='agent'
      if (!agentEmailToUse || !agentNameToUse) {
        // Check seahomeUser from context first
        if (seahomeUser && seahomeUser.role === 'agent') {
          agentEmailToUse = agentEmailToUse || seahomeUser.email || '';
          agentNameToUse = agentNameToUse || seahomeUser.name || '';
        }
        
        // Then check localStorage
        if (!agentEmailToUse || !agentNameToUse) {
          const savedUser = localStorage.getItem('seahome_user');
          if (savedUser) {
            try {
              const userData = JSON.parse(savedUser);
              if (userData?.role === 'agent') {
                agentEmailToUse = agentEmailToUse || userData?.email || '';
                agentNameToUse = agentNameToUse || userData?.name || '';
              }
            } catch (e) {
              console.error('Error parsing saved user:', e);
            }
          }
        }
      }
      
      console.log('🔍 Agent credentials resolved:', { 
        agentEmailToUse, 
        agentNameToUse,
        fromContext: !!agent?.email,
        fromURL: !!agentEmail,
        fromLocalStorage: !!localStorage.getItem('seahome_agent'),
        fromUserContext: seahomeUser?.role === 'agent'
      });
      
      // Check if we have agent credentials - if not, show error
      if (!agentEmailToUse || !agentNameToUse) {
        console.error('❌ Agent credentials not found. Cannot login as agent.');
        message.error('Agent information not found. Please ensure you are logged in as an agent.');
        return;
      }
      
      // Check if we have agent credentials
      if (agentEmailToUse && agentNameToUse) {
        // Check if current user is the agent
        const isCurrentUserAgent = currentUser && (
          currentUser.email === agentEmailToUse || 
          (typeof currentUser === 'object' && (currentUser as any).email === agentEmailToUse)
        );
        
        // If we have a token but it's not for the agent, clear it and login as agent
        if (token && !isCurrentUserAgent) {
          console.log('🔄 Clearing existing session to login as agent');
          ChatSpotSessionService.clearSessionToken();
          setToken(null);
          setCurrentUser(null);
          setAutoLoginAttempted(false);
        }
        
        // Force login as agent if not already logged in as agent
        if ((!token || !isCurrentUserAgent) && !autoLoginAttempted) {
          console.log('🚀 Forcing agent login...');
          console.log('👤 Agent data for login:', { email: agentEmailToUse, name: agentNameToUse });
          setAutoLoginAttempted(true);
          setTimeout(() => {
            handleAutoLoginWithUser(agentEmailToUse, agentNameToUse);
          }, 100);
          return;
        }
      } else {
        console.log('⚠️ Agent credentials missing from URL or context');
      }
    }
    
    // First, validate existing session if token exists (for non-agent users)
    if (token && !fromAgent) {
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
    
    // Then try auto-login if needed (for non-agent users)
    if (!fromAgent && isUserAuthenticated && userToLogin && !token && !autoLoginAttempted) {
      console.log('🚀 Attempting auto-login...');
      console.log('👤 User data for login:', userToLogin);
      // Add a small delay to ensure all state is properly set
      setTimeout(() => {
        handleAutoLoginWithUser(userToLogin.email, userToLogin.name);
      }, 100);
    } else if (!fromAgent) {
      console.log('⏭️ Auto-login conditions not met:');
      console.log('  - isUserAuthenticated:', isUserAuthenticated);
      console.log('  - userToLogin exists:', !!userToLogin);
      console.log('  - no token:', !token);
      console.log('  - not attempted:', !autoLoginAttempted);
    }
  }, [isAuthenticated, isAgentAuthenticated, seahomeUser, agent, token, autoLoginAttempted, location.search, currentUser]);

  // Check phone verification for non-agent users
  useEffect(() => {
    // Skip check for agents
    const searchParams = new URLSearchParams(location.search);
    const fromAgent = searchParams.get('fromAgent') === 'true';
    const isAgent = isAgentAuthenticated || agent || (seahomeUser && seahomeUser.role === 'agent');
    
    if (fromAgent || isAgent) {
      setPhoneVerificationChecked(true);
      return;
    }

    // Check phone verification for regular users
    if (isAuthenticated && seahomeUser && !phoneVerificationChecked) {
      // Check if phone is verified
      const userPhoneVerified = (seahomeUser as any).phoneVerified;
      
      if (!userPhoneVerified) {
        console.log('📱 Phone not verified, showing verification modal');
        setPhoneVerificationModalVisible(true);
      }
      setPhoneVerificationChecked(true);
    }
  }, [isAuthenticated, seahomeUser, phoneVerificationChecked, isAgentAuthenticated, agent, location.search]);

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
    } catch (error: any) {
      console.error('Error fetching current user:', error);
      // Check if it's an authentication error
      if (error.response?.status === 401) {
        console.log('Authentication error in fetchCurrentUser, clearing token');
      }
      ChatSpotSessionService.clearSessionToken();
      setToken(null);
      setCurrentUser(null);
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
    } catch (error: any) {
      console.error('Error fetching users:', error);
      // Check if it's an authentication error
      if (error.response?.status === 401) {
        console.log('Authentication error in fetchUsers, clearing token');
        ChatSpotSessionService.clearSessionToken();
        setToken(null);
        setCurrentUser(null);
      }
      setUsers([]);
    }
  };

  const fetchAgentClients = async () => {
    try {
      console.log('📋 Fetching agent clients...');
      const response = await agentService.getAgentClients();
      if (response.success && response.data) {
        const clientsData = response.data;
        console.log(`✅ Found ${clientsData.length} agent clients`);
        setAgentClients(clientsData || []);
        
        // Add clients to users list if they're not already there
        // This allows agents to see and chat with their clients
        if (clientsData && clientsData.length > 0) {
          setUsers(prevUsers => {
            const merged = [...prevUsers];
            clientsData.forEach((client: any) => {
              // Check if client already exists in users list
              const existingUser = merged.find((u: any) => u._id === client._id || u.email === client.email);
              if (!existingUser) {
                // Create a ChatSpot user object for the client
                merged.push({
                  _id: client._id,
                  name: client.name,
                  email: client.email,
                  status: 'offline' as const
                });
              }
            });
            return merged;
          });
        }
      }
    } catch (error: any) {
      console.error('Error fetching agent clients:', error);
    }
  };

  const fetchConversations = async () => {
    try {
      console.log('📡 Calling getConversations API...');
      const response = await chatspotConversationService.getConversations();
      console.log('📡 Conversations API response:', response);
      
      // Handle the response structure: { success: true, data: [...] }
      const conversationsData = response.data?.data || response.data || [];
      console.log('📋 Conversations data:', conversationsData);
      
      // Ensure we're setting an array
      if (Array.isArray(conversationsData)) {
        // Transform backend format to frontend format
        // Backend returns: { _id: userId, user: {...}, lastMessage: {...}, unreadCount: number }
        // Frontend expects: { _id: conversationId, participants: [...], lastMessage: {...}, unreadCount: number }
        const transformedConversations = conversationsData.map((conv: any) => {
          // Find the user in the users list to get their status
          const userInList = users.find((u: any) => u._id === conv._id || u._id === conv.user?._id);
          
          return {
            _id: `conv_${conv._id}`, // Create a conversation ID
            participants: [
              currentUser ? {
                _id: currentUser._id,
                name: currentUser.name,
                email: currentUser.email,
                status: (currentUser as any).status || 'offline'
              } : null,
              {
                _id: conv._id || conv.user?._id,
                name: conv.user?.name || userInList?.name || 'Unknown',
                email: conv.user?.email || userInList?.email || '',
                status: userInList?.status || 'offline'
              }
            ].filter(Boolean) as any[], // Remove null values
            lastMessage: conv.lastMessage,
            unreadCount: conv.unreadCount || 0,
            updatedAt: conv.lastMessage?.createdAt || new Date()
          };
        });
        
        console.log('✅ Transformed conversations:', transformedConversations.length, transformedConversations);
        setConversations(transformedConversations);
      } else {
        console.error('❌ Expected conversations to be an array, got:', conversationsData);
        setConversations([]);
      }
    } catch (error: any) {
      console.error('❌ Error fetching conversations:', error);
      console.error('❌ Error details:', error.response?.data || error.message);
      // Check if it's an authentication error
      if (error.response?.status === 401) {
        console.log('Authentication error in fetchConversations, clearing token');
        ChatSpotSessionService.clearSessionToken();
        setToken(null);
        setCurrentUser(null);
      }
      setConversations([]);
    }
  };

  const fetchMessages = async (receiverId: string) => {
    try {
      setLoading(true);
      console.log('📥 Fetching messages for receiver:', receiverId);
      const response = await chatspotMessageService.getMessages(receiverId);
      console.log('📥 Messages API response:', response);
      // Handle the response structure: { success: true, data: [...] }
      const messagesData = response.data.data || response.data;
      console.log('📥 Messages data:', messagesData, 'Type:', Array.isArray(messagesData) ? 'Array' : typeof messagesData);
      // Ensure we're setting an array
      if (Array.isArray(messagesData)) {
        console.log(`✅ Loaded ${messagesData.length} messages`);
        setMessages(messagesData);
        // Mark messages as read when they are fetched
        markMessagesAsRead(messagesData);
        // Scroll to bottom after messages are loaded
        setTimeout(() => {
          messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else {
        console.error('Expected messages to be an array, got:', messagesData);
        setMessages([]);
      }
    } catch (error: any) {
      console.error('❌ Error fetching messages:', error);
      console.error('❌ Error details:', error.response?.data || error.message);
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
      
      // Clear input immediately
      setNewMessage('');
      setSelectedFiles([]);
      
      // Refetch messages to ensure they're displayed correctly
      if (selectedUser) {
        setTimeout(() => {
          fetchMessages(selectedUser._id);
        }, 300);
      }
      
      // Add message to local state immediately for instant feedback (while refetching)
      setMessages(prev => {
        // Check if message already exists to avoid duplicates
        const messageExists = prev.some(msg => msg._id === messageData._id);
        if (messageExists) {
          return prev;
        }
        return Array.isArray(prev) ? [...prev, messageData] : [messageData];
      });
      
      // Update conversations list - ensure conversation is saved
      setConversations(prevConversations => {
        const participants = Array.isArray(prevConversations) ? prevConversations : [];
        
        // Find existing conversation
        const existingConversation = participants.find(conv => {
          const convParticipants = Array.isArray(conv.participants) ? conv.participants : [];
          const hasSelectedUser = convParticipants.some((p: any) => 
            p._id === selectedUser._id || p === selectedUser._id || p === selectedUser._id?.toString()
          );
          const hasCurrentUser = convParticipants.some((p: any) => 
            p._id === currentUser?._id || p === currentUser?._id || p === currentUser?._id?.toString()
          );
          return hasSelectedUser && hasCurrentUser;
        });
        
        if (existingConversation) {
          // Update existing conversation
          return prevConversations.map(conv => {
            const convParticipants = Array.isArray(conv.participants) ? conv.participants : [];
            const hasSelectedUser = convParticipants.some((p: any) => 
              p._id === selectedUser._id || p === selectedUser._id || p === selectedUser._id?.toString()
            );
            const hasCurrentUser = convParticipants.some((p: any) => 
              p._id === currentUser?._id || p === currentUser?._id || p === currentUser?._id?.toString()
            );
            
            if (hasSelectedUser && hasCurrentUser) {
              return {
                ...conv,
                lastMessage: messageData,
                updatedAt: new Date(),
                unreadCount: 0 // Reset unread count for sent messages
              };
            }
            return conv;
          });
        } else {
          // Create new conversation if it doesn't exist
          const newConversation: ChatSpotConversation = {
            _id: `conv_${Date.now()}`,
            participants: [
              currentUser ? {
                _id: currentUser._id,
                name: currentUser.name,
                email: currentUser.email,
                status: (currentUser as any).status || 'offline'
              } : null,
              {
                _id: selectedUser._id,
                name: selectedUser.name,
                email: selectedUser.email,
                status: selectedUser.status || 'offline'
              }
            ].filter(Boolean) as any[],
            lastMessage: messageData,
            unreadCount: 0,
            updatedAt: new Date()
          };
          
          // Add new conversation at the beginning (most recent first)
          return [newConversation, ...prevConversations];
        }
      });
      
      // Refetch conversations from backend to ensure they're saved
      setTimeout(() => {
        fetchConversations();
      }, 1000); // Increased delay to ensure message is saved
      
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
      // If user already exists (409 Conflict), try to login instead
      if (error.response?.status === 409) {
        console.log('⚠️ User already exists, attempting to login instead');
        try {
          const loginResponse = await chatspotAuthService.loginWithMainCredentials({
            email,
            name
          });
          const { token: newToken, user: existingUser } = loginResponse.data.data || loginResponse.data;
          ChatSpotSessionService.setSessionToken(newToken);
          setToken(newToken);
          setCurrentUser(existingUser);
          setUsers(prev => {
            const exists = prev.some(u => u._id === existingUser._id);
            return exists ? prev : [...prev, existingUser];
          });
          return existingUser;
        } catch (loginError: any) {
          console.error('❌ Error logging in existing user:', loginError);
          message.error('User exists but login failed. Please try again.');
          return null;
        }
      }
      console.error('❌ Error creating ChatSpot user:', error);
      message.error(error.response?.data?.message || 'Failed to create ChatSpot user');
      return null;
    }
  };

  const handleAutoLoginWithUser = async (email: string, name: string) => {
    if (!email || !name) {
      console.log('❌ Auto-login failed: Missing email or name');
      return;
    }
    
    try {
      console.log('🔄 Starting auto-login with user:', { email, name });
      setAutoLoginAttempted(true);
      
      // First try to login with main credentials
      try {
        const response = await chatspotAuthService.loginWithMainCredentials({
          email,
          name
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
        return;
      } catch (loginError: any) {
        console.log('⚠️ Main credentials login failed, trying to create account:', loginError.response?.data);
        
        // If login fails, try to create a new ChatSpot account
        const newUser = await createChatSpotUser(name, email);
        if (newUser) {
          // Try login again with the newly created account
          const retryResponse = await chatspotAuthService.loginWithMainCredentials({
            email,
            name
          });
          
          const { token: newToken, user } = retryResponse.data.data || retryResponse.data;
          
          ChatSpotSessionService.setSessionToken(newToken);
          setToken(newToken);
          setCurrentUser(user);
          message.success('ChatSpot account created and logged in successfully!');
          
          console.log('✅ Auto-login with account creation completed successfully');
          return;
        }
      }
    } catch (error: any) {
      console.error('❌ Auto-login failed:', error);
      console.error('📄 Error details:', error.response?.data);
      // Reset auto-login attempt so user can try again
      setAutoLoginAttempted(false);
      // Don't show error message for auto-login failure
    }
  };

  const handleAutoLogin = async () => {
    if (!seahomeUser) {
      console.log('❌ Auto-login failed: No SeaHome user');
      return;
    }
    
    await handleAutoLoginWithUser(seahomeUser.email, seahomeUser.name);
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
    // Exclude current user from the list
    user._id !== currentUser?._id &&
    (user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()))
  ) : [];

  // Filter agent clients
  const filteredAgentClients = Array.isArray(agentClients) ? agentClients.filter(client =>
    (client.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email?.toLowerCase().includes(searchTerm.toLowerCase()))
  ) : [];

  // Filter conversations - show all conversations (like WhatsApp)
  const filteredConversations = Array.isArray(conversations) ? conversations
    .filter(conversation => {
      const otherParticipant = conversation.participants.find(
        p => p._id !== currentUser?._id
      );
      
      if (!otherParticipant) {
        return false;
      }
      
      // Apply search filter if search term exists
      if (searchTerm) {
        return (
          otherParticipant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          otherParticipant.email.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }
      
      return true;
    })
    .sort((a, b) => {
      // Sort by last message time (most recent first), or by updatedAt if no lastMessage
      const timeA = a.lastMessage?.createdAt 
        ? new Date(a.lastMessage.createdAt).getTime() 
        : (a.updatedAt ? new Date(a.updatedAt).getTime() : 0);
      const timeB = b.lastMessage?.createdAt 
        ? new Date(b.lastMessage.createdAt).getTime() 
        : (b.updatedAt ? new Date(b.updatedAt).getTime() : 0);
      return timeB - timeA;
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



  // Reset apartment selection
  const handleResetApartmentSelection = () => {
    setSelectedApartment(null);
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
              
              {/* SeaHome Auto-Login Notification */}
              {isAuthenticated && seahomeUser && (
                <Alert
                  message="SeaHome Account Detected"
                  description="You're logged into SeaHome! Click 'Login with SeaHome Account' to automatically connect to ChatSpot."
                  type="info"
                  showIcon
                  style={{ marginTop: 16, textAlign: 'left' }}
                />
              )}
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
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Button 
                      type="primary"
                      size="large"
                      block
                      onClick={async () => {
                        setAutoLoginAttempted(false);
                        await handleAutoLogin();
                      }}
                      style={{ 
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        border: 'none',
                        borderRadius: 8
                      }}
                    >
                      Login with SeaHome Account
                    </Button>
                    <Button 
                      type="link" 
                      onClick={() => setIsLoginModalVisible(true)}
                    >
                      Use different account
                    </Button>
                  </Space>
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
            
            {/* SeaHome Auto-Login Button */}
            {isAuthenticated && seahomeUser && (
              <>
                <Divider>Or</Divider>
                <Form.Item>
                  <Button 
                    type="default" 
                    size="large" 
                    block
                    onClick={async () => {
                      setIsLoginModalVisible(false);
                      setAutoLoginAttempted(false);
                      await handleAutoLogin();
                    }}
                    style={{ 
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      border: 'none',
                      color: 'white'
                    }}
                  >
                    Login with SeaHome Account
                  </Button>
                </Form.Item>
              </>
            )}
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
    <div style={{ 
      display: 'flex', 
      minHeight: '100vh',
      margin: 0,
      padding: 0,
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      width: '100%',
      height: '100%'
    }} data-testid="chatspot-dashboard">
      <style>
        {`
          @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.5; }
            100% { opacity: 1; }
          }
          /* Remove all top spacing for ChatSpot */
          body {
            margin: 0 !important;
            padding: 0 !important;
          }
          html {
            margin: 0 !important;
            padding: 0 !important;
          }
          #root {
            margin: 0 !important;
            padding: 0 !important;
          }
        `}
      </style>
      <Sider 
        width={300} 
        style={{ 
          background: '#fff', 
          borderRight: '1px solid #f0f0f0',
          position: 'fixed',
          top: 0, /* Start from very top */
          left: 0,
          height: '100vh', /* Full viewport height */
          zIndex: 10,
          overflowY: 'auto'
        }}
      >
        <div style={{ padding: '8px 16px', borderBottom: '1px solid #f0f0f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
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
              menu={{
                items: [
                  {
                    key: 'chatspot-logout',
                    label: 'Logout from ChatSpot only',
                    onClick: handleLogout
                  },
                  {
                    key: 'full-logout',
                    label: 'Logout from all services',
                    onClick: handleFullLogout
                  }
                ]
              }}
            >
              <Button type="text" icon={<LogoutOutlined />} />
            </Dropdown>
          </div>
          
          <Input
            placeholder="Search conversations and users..."
            prefix={<SearchOutlined />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ marginBottom: 0 }}
          />
        </div>

        <div style={{ padding: '4px 16px 16px 16px' }}>
          <Title level={5} style={{ marginBottom: 12, marginTop: 0, paddingTop: 0 }}>Recent Conversations</Title>
          {filteredConversations.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
              <Text type="secondary">No conversations yet. Start chatting to see them here.</Text>
            </div>
          ) : (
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
          )}

          {/* My Clients Section - Only visible to agents */}
          {(isAgentAuthenticated || agent) && agentClients.length > 0 && (
            <>
              <Divider />
              <Title level={5} style={{ marginBottom: 16 }}>My Clients</Title>
              <List
                dataSource={filteredAgentClients}
                renderItem={(client) => {
                  // Find the client in users list to get their ChatSpot status
                  const clientUser = users.find((u: any) => u.email === client.email);
                  
                  return (
                    <List.Item
                      style={{ 
                        padding: '8px 0', 
                        cursor: 'pointer',
                        backgroundColor: selectedUser?._id === clientUser?._id || selectedUser?.email === client.email ? '#f5f5f5' : 'transparent',
                        borderRadius: 8
                      }}
                      onClick={() => {
                        if (clientUser) {
                          handleUserSelect(clientUser);
                        } else {
                          // If client is not in ChatSpot yet, try to find by email or create
                          const userByEmail = users.find((u: any) => u.email === client.email);
                          if (userByEmail) {
                            handleUserSelect(userByEmail);
                          } else {
                            message.info(`${client.name} is not registered in ChatSpot yet. They will be added when they first log in.`);
                          }
                        }
                      }}
                    >
                      <List.Item.Meta
                        avatar={
                          <Avatar 
                            style={{ backgroundColor: '#667eea' }}
                            icon={<UserOutlined />}
                          >
                            {client.name?.charAt(0).toUpperCase()}
                          </Avatar>
                        }
                        title={
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text strong>{client.name}</Text>
                            {clientUser && (
                              <Tag color={getStatusColor(clientUser.status)}>
                                {clientUser.status}
                              </Tag>
                            )}
                            {!clientUser && (
                              <Tag color="default">Not in ChatSpot</Tag>
                            )}
                          </div>
                        }
                        description={client.email}
                      />
                    </List.Item>
                  );
                }}
              />
            </>
          )}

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
        marginTop: 0, /* No top margin - start from top */
        width: 'calc(100vw - 300px)', /* Full width minus sidebar */
        height: '100vh' /* Full viewport height */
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
              top: 0, /* Start from very top */
              left: 300, /* After the fixed sidebar */
              right: 0,
              zIndex: 10,
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              height: '64px' /* Fixed header height */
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
                  
                  {/* Property Inquiry Banner */}
                  {propertyInquiry && (
                    <div style={{ marginTop: 8 }}>
                      <Alert
                        message={
                          <div>
                            <Text strong>🏠 Property Inquiry</Text>
                            <br />
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              {propertyInquiry.propertyTitle} - {propertyInquiry.propertyLocation}
                            </Text>
                            <br />
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              Rent: ¥{propertyInquiry.propertyRent?.toLocaleString()}
                            </Text>
                          </div>
                        }
                        type="info"
                        showIcon={false}
                        style={{ 
                          fontSize: 12, 
                          padding: '8px 12px',
                          backgroundColor: '#e6f7ff',
                          border: '1px solid #91d5ff'
                        }}
                      />
                    </div>
                  )}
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
              paddingTop: (isCallActive || isVideoCallActive) ? 80 : 80, /* Space for fixed header (64px) + call status (16px) */
              paddingBottom: 80, /* Space for fixed input */
              overflowY: 'auto',
              background: '#fafafa',
              marginTop: 64, /* Space for fixed header */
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
                                        return isDownloaded;
                                      })()}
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
                       maxHeight: '500px',
                       overflowY: 'auto',
                       minWidth: '300px',
                       maxWidth: '500px'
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
                      maxHeight: '400px',
                      overflowY: 'auto',
                      padding: '8px 0'
                    }}>
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(8, 1fr)', 
                      gap: 10
                    }}>
                      {[
                        // Smileys & People
                        '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥', '😶', '😐', '😑', '😯', '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐', '🥴', '🤢', '🤮', '🤧', '😷', '🤒', '🤕', '🤑', '🤠', '💩', '👻', '💀', '☠️', '👽', '👾', '🤖',
                        // Hand Gestures
                        '👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏',
                        // People & Body
                        '👶', '🧒', '👦', '👧', '🧑', '👱', '👨', '🧔', '👨‍🦰', '👨‍🦱', '👨‍🦳', '👨‍🦲', '👩', '👩‍🦰', '👩‍🦱', '👩‍🦳', '👩‍🦲', '👱‍♀️', '👱‍♂️', '🧓', '👴', '👵', '🙍', '🙍‍♂️', '🙍‍♀️', '🙎', '🙎‍♂️', '🙎‍♀️', '🙅', '🙅‍♂️', '🙅‍♀️', '🙆', '🙆‍♂️', '🙆‍♀️', '💁', '💁‍♂️', '💁‍♀️', '🙋', '🙋‍♂️', '🙋‍♀️', '🧏', '🧏‍♂️', '🧏‍♀️', '🤦', '🤦‍♂️', '🤦‍♀️', '🤷', '🤷‍♂️', '🤷‍♀️', '👮', '👮‍♂️', '👮‍♀️', '🕵️', '🕵️‍♂️', '🕵️‍♀️', '💂', '💂‍♂️', '💂‍♀️', '🥷', '👷', '👷‍♂️', '👷‍♀️', '🤴', '👸', '👳', '👳‍♂️', '👳‍♀️', '👲', '🧕', '🤵', '🤵‍♂️', '🤵‍♀️', '👰', '👰‍♂️', '👰‍♀️', '🤰', '🤱', '👼', '🎅', '🤶', '🦸', '🦸‍♂️', '🦸‍♀️', '🦹', '🦹‍♂️', '🦹‍♀️', '🧙', '🧙‍♂️', '🧙‍♀️', '🧚', '🧚‍♂️', '🧚‍♀️', '🧛', '🧛‍♂️', '🧛‍♀️', '🧜', '🧜‍♂️', '🧜‍♀️', '🧝', '🧝‍♂️', '🧝‍♀️', '🧞', '🧞‍♂️', '🧞‍♀️', '🧟', '🧟‍♂️', '🧟‍♀️', '💆', '💆‍♂️', '💆‍♀️', '💇', '💇‍♂️', '💇‍♀️', '🚶', '🚶‍♂️', '🚶‍♀️', '🧍', '🧍‍♂️', '🧍‍♀️', '🧎', '🧎‍♂️', '🧎‍♀️', '🏃', '🏃‍♂️', '🏃‍♀️', '💃', '🕺', '🕴️', '👯', '👯‍♂️', '👯‍♀️', '🧖', '🧖‍♂️', '🧖‍♀️', '🧗', '🧗‍♂️', '🧗‍♀️', '🤺', '🏇', '⛷️', '🏂', '🏌️', '🏌️‍♂️', '🏌️‍♀️', '🏄', '🏄‍♂️', '🏄‍♀️', '🚣', '🚣‍♂️', '🚣‍♀️', '🏊', '🏊‍♂️', '🏊‍♀️', '⛹️', '⛹️‍♂️', '⛹️‍♀️', '🏋️', '🏋️‍♂️', '🏋️‍♀️', '🚴', '🚴‍♂️', '🚴‍♀️', '🚵', '🚵‍♂️', '🚵‍♀️', '🤸', '🤸‍♂️', '🤸‍♀️', '🤼', '🤼‍♂️', '🤼‍♀️', '🤽', '🤽‍♂️', '🤽‍♀️', '🤾', '🤾‍♂️', '🤾‍♀️', '🤹', '🤹‍♂️', '🤹‍♀️', '🧘', '🧘‍♂️', '🧘‍♀️',
                        // Animals & Nature
                        '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐽', '🐸', '🐵', '🙈', '🙉', '🙊', '🐒', '🐔', '🐧', '🐦', '🐤', '🐣', '🐥', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🐛', '🦋', '🐌', '🐞', '🐜', '🦟', '🦗', '🕷️', '🕸️', '🦂', '🐢', '🐍', '🦎', '🦖', '🦕', '🐙', '🦑', '🦐', '🦞', '🦀', '🐡', '🐠', '🐟', '🐬', '🐳', '🐋', '🦈', '🐊', '🐅', '🐆', '🦓', '🦍', '🦧', '🐘', '🦛', '🦏', '🐪', '🐫', '🦒', '🦘', '🦬', '🐃', '🐂', '🐄', '🐎', '🐖', '🐏', '🐑', '🦙', '🐐', '🦌', '🐕', '🐩', '🦮', '🐕‍🦺', '🐈', '🐓', '🦃', '🦤', '🦚', '🦜', '🦢', '🦩', '🕊️', '🐇', '🦝', '🦨', '🦡', '🦫', '🦦', '🦥', '🐁', '🐀', '🐿️', '🦔', '🌲', '🌳', '🌴', '🌵', '🌶️', '🌷', '🌹', '🌺', '🌻', '🌼', '🌽', '🌾', '🌿', '☘️', '🍀', '🍁', '🍂', '🍃', '🍄', '🌰', '🌱', '🌾', '🌿', '🍃', '🍂', '🍁', '🍄', '🌰', '🌱', '🌲', '🌳', '🌴', '🌵', '🌷', '🌹', '🌺', '🌻', '🌼', '🌽', '🌾', '🌿', '☘️', '🍀', '🍁', '🍂', '🍃',
                        // Food & Drink
                        '🍇', '🍈', '🍉', '🍊', '🍋', '🍌', '🍍', '🥭', '🍎', '🍏', '🍐', '🍑', '🍒', '🍓', '🥝', '🍅', '🥥', '🥑', '🍆', '🥔', '🥕', '🌽', '🌶️', '🥒', '🥬', '🥦', '🧄', '🧅', '🍄', '🥜', '🌰', '🍞', '🥐', '🥖', '🫓', '🥨', '🥯', '🥞', '🧇', '🥓', '🥩', '🍗', '🍖', '🦴', '🌭', '🍔', '🍟', '🍕', '🫓', '🥪', '🥙', '🧆', '🌮', '🌯', '🫔', '🥗', '🥘', '🫕', '🥫', '🍝', '🍜', '🍲', '🍛', '🍣', '🍱', '🥟', '🦪', '🍤', '🍙', '🍚', '🍘', '🍥', '🥠', '🥮', '🍢', '🍡', '🍧', '🍨', '🍦', '🥧', '🧁', '🍰', '🎂', '🍮', '🍭', '🍬', '🍫', '🍿', '🍩', '🍪', '🌰', '🥜', '🍯', '🥛', '🍼', '🫖', '☕️', '🍵', '🧃', '🥤', '🧋', '🍶', '🍺', '🍻', '🥂', '🍷', '🥃', '🍸', '🍹', '🧉', '🍾', '🧊',
                        // Travel & Places
                        '🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🛻', '🚚', '🚛', '🚜', '🏍️', '🛵', '🚲', '🛴', '🛹', '🛼', '🚁', '🛸', '✈️', '🛩️', '🛫', '🛬', '🪂', '💺', '🚢', '⛵', '🚤', '🛥️', '🛳️', '⛴️', '🚢', '⚓', '⛽', '🚧', '🚦', '🚥', '🗺️', '🗿', '🗽', '🗼', '🏰', '🏯', '🏟️', '🎡', '🎢', '🎠', '⛲', '⛱️', '🏖️', '🏝️', '🏜️', '🌋', '⛰️', '🏔️', '🗻', '🏕️', '⛺', '🏠', '🏡', '🏘️', '🏚️', '🏗️', '🏭', '🏢', '🏬', '🏣', '🏤', '🏥', '🏦', '🏨', '🏪', '🏫', '🏩', '💒', '🏛️', '⛪', '🕌', '🕍', '🛕', '🕋', '⛩️', '🛤️', '🛣️', '🗾', '🎑', '🏞️', '🌅', '🌄', '🌠', '🎇', '🎆', '🌇', '🌆', '🏙️', '🌃', '🌌', '🌉', '🌁',
                        // Activities & Sports
                        '⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🏓', '🏸', '🏒', '🏑', '🥍', '🏏', '🥅', '⛳', '🏹', '🎣', '🥊', '🥋', '🎽', '🛹', '🛷', '⛸️', '🥌', '🎿', '⛷️', '🏂', '🏋️', '🤼', '🤸', '🤺', '⛹️', '🤾', '🏌️', '🏇', '🧘', '🏄', '🏊', '🚣', '🧗', '🚵', '🚴', '🏇', '🤹', '🎪', '🎭', '🩰', '🎨', '🎬', '🎤', '🎧', '🎼', '🎹', '🥁', '🎷', '🎺', '🎸', '🪕', '🎻', '🎲', '♟️', '🎯', '🎳', '🎮', '🎰', '🧩',
                        // Objects
                        '⌚', '📱', '📲', '💻', '⌨️', '🖥️', '🖨️', '🖱️', '🖲️', '🕹️', '🗜️', '💾', '💿', '📀', '📼', '📷', '📸', '📹', '🎥', '📽️', '🎞️', '📞', '☎️', '📟', '📠', '📺', '📻', '🎙️', '🎚️', '🎛️', '⏱️', '⏲️', '⏰', '🕰️', '⌛', '⏳', '📡', '🔋', '🔌', '💡', '🔦', '🕯️', '🧯', '🛢️', '💸', '💵', '💴', '💶', '💷', '💰', '💳', '💎', '⚖️', '🧰', '🔧', '🔨', '⚒️', '🛠️', '⛏️', '🔩', '⚙️', '🧱', '⛓️', '🧲', '🔫', '💣', '🧨', '🪓', '🔪', '🗡️', '⚔️', '🛡️', '🚬', '⚰️', '⚱️', '🏺', '🔮', '📿', '🧿', '💈', '⚗️', '🔭', '🔬', '🕳️', '🩹', '🩺', '💊', '💉', '🩸', '🧬', '🦠', '🧫', '🧪', '🌡️', '🧹', '🪠', '🧺', '🧻', '🚽', '🚰', '🚿', '🛁', '🛀', '🧼', '🪒', '🧽', '🪣', '🧴', '🛎️', '🔑', '🗝️', '🚪', '🪑', '🛋️', '🛏️', '🛌', '🧸', '🪆', '🖼️', '🪞', '🪟', '🛍️', '🛒', '🎁', '🎈', '🎏', '🎀', '🪄', '🪅', '🪡', '🧵', '🪢', '👓', '🕶️', '🥽', '🥼', '🦺', '👔', '👕', '👖', '🧣', '🧤', '🧥', '🧦', '👗', '👘', '🥻', '🩱', '🩲', '🩳', '👙', '👚', '👛', '👜', '👝', '🛍️', '🎒', '👞', '👟', '🥾', '🥿', '👠', '👡', '🩰', '👢', '🪖', '⛑️', '👑', '🎩', '🎓', '🧢', '🪶', '💄', '💍', '💼', '🩴',
                        // Symbols & Signs
                        '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉️', '☸️', '✡️', '🔯', '🕎', '☯️', '☦️', '🛐', '⛎', '♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓', '🆔', '⚛️', '🉑', '☢️', '☣️', '📴', '📳', '🈶', '🈚', '🈸', '🈺', '🈷️', '✴️', '🆚', '💮', '🉐', '㊙️', '㊗️', '🈴', '🈵', '🈹', '🈲', '🅰️', '🅱️', '🆎', '🆑', '🅾️', '🆘', '❌', '⭕', '🛑', '⛔', '📛', '🚫', '💯', '💢', '♨️', '🚷', '🚯', '🚳', '🚱', '🔞', '📵', '🚭', '❗', '❓', '❕', '❔', '‼️', '⁉️', '🔅', '🔆', '〽️', '⚠️', '🚸', '🔱', '⚜️', '🔰', '♻️', '✅', '🈯', '💹', '❇️', '✳️', '❎', '🌐', '💠', 'Ⓜ️', '🌀', '💤', '🏧', '🚾', '♿', '🅿️', '🈳', '🈂️', '🛂', '🛃', '🛄', '🛅', '🚹', '🚺', '🚼', '🚻', '🚮', '🎦', '📶', '🈁', '🔣', 'ℹ️', '🔤', '🔡', '🔠', '🆖', '🆗', '🆙', '🆒', '🆕', '🆓', '0️⃣', '1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟', '🔢', '#️⃣', '*️⃣', '▶️', '⏸️', '⏯️', '⏹️', '⏺️', '⏭️', '⏮️', '⏩', '⏪', '⏫', '⏬', '◀️', '🔼', '🔽', '➡️', '⬅️', '⬆️', '⬇️', '↗️', '↘️', '↙️', '↖️', '↕️', '↔️', '↪️', '↩️', '⤴️', '⤵️', '🔀', '🔁', '🔂', '🔄', '🔃', '🎵', '🎶', '➕', '➖', '➗', '✖️', '♾️', '💲', '💱', '™️', '©️', '®️', '〰️', '➰', '➿', '🔚', '🔙', '🔛', '🔜', '🔝', '✔️', '☑️', '🔘', '🔴', '🟠', '🟡', '🟢', '🔵', '🟣', '⚫', '⚪', '🟤', '🔺', '🔻', '🔸', '🔹', '🔶', '🔷', '🔳', '🔲', '▪️', '▫️', '◾', '◽', '◼️', '◻️', '🟥', '🟧', '🟨', '🟩', '🟦', '🟪', '⬛', '⬜', '🟫', '🔈', '🔇', '🔉', '🔊', '🔔', '🔕', '📣', '📢', '👁️‍🗨️', '💬', '💭', '🗯️', '♠️', '♣️', '♥️', '♦️', '🃏', '🎴', '🀄', '🕐', '🕑', '🕒', '🕓', '🕔', '🕕', '🕖', '🕗', '🕘', '🕙', '🕚', '🕛', '🕜', '🕝', '🕞', '🕟', '🕠', '🕡', '🕢', '🕣', '🕤', '🕥', '🕦', '🕧',
                        // Flags
                        '🏳️', '🏴', '🏁', '🚩', '🏳️‍🌈', '🏳️‍⚧️', '🇺🇳', '🇦🇫', '🇦🇽', '🇦🇱', '🇩🇿', '🇦🇸', '🇦🇩', '🇦🇴', '🇦🇮', '🇦🇶', '🇦🇬', '🇦🇷', '🇦🇲', '🇦🇼', '🇦🇺', '🇦🇹', '🇦🇿', '🇧🇸', '🇧🇭', '🇧🇩', '🇧🇧', '🇧🇾', '🇧🇪', '🇧🇿', '🇧🇯', '🇧🇲', '🇧🇹', '🇧🇴', '🇧🇦', '🇧🇼', '🇧🇷', '🇮🇴', '🇻🇬', '🇧🇳', '🇧🇬', '🇧🇫', '🇧🇮', '🇰🇭', '🇨🇲', '🇨🇦', '🇮🇨', '🇨🇻', '🇧🇶', '🇰🇾', '🇨🇫', '🇹🇩', '🇨🇱', '🇨🇳', '🇨🇽', '🇨🇨', '🇨🇴', '🇰🇲', '🇨🇬', '🇨🇩', '🇨🇰', '🇨🇷', '🇨🇮', '🇭🇷', '🇨🇺', '🇨🇼', '🇨🇾', '🇨🇿', '🇩🇰', '🇩🇯', '🇩🇲', '🇩🇴', '🇪🇨', '🇪🇬', '🇸🇻', '🇬🇶', '🇪🇷', '🇪🇪', '🇪🇹', '🇪🇺', '🇫🇰', '🇫🇴', '🇫🇯', '🇫🇮', '🇫🇷', '🇬🇫', '🇵🇫', '🇹🇫', '🇬🇦', '🇬🇲', '🇬🇪', '🇩🇪', '🇬🇭', '🇬🇮', '🇬🇷', '🇬🇱', '🇬🇩', '🇬🇵', '🇬🇺', '🇬🇹', '🇬🇬', '🇬🇳', '🇬🇼', '🇬🇾', '🇭🇹', '🇭🇳', '🇭🇰', '🇭🇺', '🇮🇸', '🇮🇳', '🇮🇩', '🇮🇷', '🇮🇶', '🇮🇪', '🇮🇲', '🇮🇱', '🇮🇹', '🇯🇲', '🇯🇵', '🎌', '🇯🇪', '🇯🇴', '🇰🇿', '🇰🇪', '🇰🇮', '🇽🇰', '🇰🇼', '🇰🇬', '🇱🇦', '🇱🇻', '🇱🇧', '🇱🇸', '🇱🇷', '🇱🇾', '🇱🇮', '🇱🇹', '🇱🇺', '🇲🇴', '🇲🇰', '🇲🇬', '🇲🇼', '🇲🇾', '🇲🇻', '🇲🇱', '🇲🇹', '🇲🇭', '🇲🇶', '🇲🇷', '🇲🇺', '🇾🇹', '🇲🇽', '🇫🇲', '🇲🇩', '🇲🇨', '🇲🇳', '🇲🇪', '🇲🇸', '🇲🇦', '🇲🇿', '🇲🇲', '🇳🇦', '🇳🇷', '🇳🇵', '🇳🇱', '🇳🇨', '🇳🇿', '🇳🇮', '🇳🇪', '🇳🇬', '🇳🇺', '🇳🇫', '🇰🇵', '🇲🇵', '🇳🇴', '🇴🇲', '🇵🇰', '🇵🇼', '🇵🇸', '🇵🇦', '🇵🇬', '🇵🇾', '🇵🇪', '🇵🇭', '🇵🇳', '🇵🇱', '🇵🇹', '🇵🇷', '🇶🇦', '🇷🇪', '🇷🇴', '🇷🇺', '🇷🇼', '🇼🇸', '🇸🇲', '🇸🇹', '🇸🇦', '🇸🇳', '🇷🇸', '🇸🇨', '🇸🇱', '🇸🇬', '🇸🇽', '🇸🇰', '🇸🇮', '🇬🇸', '🇸🇧', '🇸🇴', '🇿🇦', '🇰🇷', '🇸🇸', '🇪🇸', '🇱🇰', '🇧🇱', '🇸🇭', '🇰🇳', '🇱🇨', '🇵🇲', '🇻🇨', '🇸🇩', '🇸🇷', '🇸🇪', '🇨🇭', '🇸🇾', '🇹🇼', '🇹🇯', '🇹🇿', '🇹🇭', '🇹🇱', '🇹🇬', '🇹🇰', '🇹🇴', '🇹🇹', '🇹🇳', '🇹🇷', '🇹🇲', '🇹🇨', '🇹🇻', '🇺🇬', '🇺🇦', '🇦🇪', '🇬🇧', '🇺🇸', '🇻🇮', '🇺🇾', '🇺🇿', '🇻🇺', '🇻🇦', '🇻🇪', '🇻🇳', '🇼🇫', '🇪🇭', '🇾🇪', '🇿🇲', '🇿🇼',
                        // Additional Popular Emojis
                        '🔥', '💯', '⭐', '🌟', '✨', '💫', '⚡', '☄️', '💥', '💢', '💨', '💦', '💤', '💨', '🎉', '🎊', '🎈', '🎁', '🏆', '🥇', '🥈', '🥉', '🎖️', '🏅', '🎗️', '🎫', '🎟️', '🎪', '🎭', '🩰', '🎨', '🎬', '🎤', '🎧', '🎼', '🎹', '🥁', '🎷', '🎺', '🎸', '🪕', '🎻', '🎲', '♟️', '🎯', '🎳', '🎮', '🎰', '🧩', '🪀', '🪁', '🪃', '🪄', '🪅', '🪆', '🪇', '🪈', '🪐', '🌍', '🌎', '🌏', '🌐', '🗺️', '🧭', '🏔️', '⛰️', '🌋', '🗻', '🏕️', '🏖️', '🏜️', '🏝️', '🏞️', '🏟️', '🏛️', '🏗️', '🧱', '🏘️', '🏚️', '🏠', '🏡', '🏢', '🏣', '🏤', '🏥', '🏦', '🏨', '🏩', '🏪', '🏫', '🏬', '🏭', '🏯', '🏰', '💒', '🗼', '🗽', '⛪', '🕌', '🛕', '🕍', '⛩️', '🕋', '⛲', '⛺', '🌁', '🌃', '🏙️', '🌄', '🌅', '🌆', '🌇', '🌉', '♨️', '🎠', '🎡', '🎢', '💈', '🎪', '🚂', '🚃', '🚄', '🚅', '🚆', '🚇', '🚈', '🚉', '🚊', '🚝', '🚞', '🚋', '🚌', '🚍', '🚎', '🚐', '🚑', '🚒', '🚓', '🚔', '🚕', '🚖', '🚗', '🚘', '🚙', '🚚', '🚛', '🚜', '🏎️', '🏍️', '🛵', '🦽', '🦼', '🛴', '🚲', '🛺', '🚁', '🛸', '✈️', '🛫', '🛬', '🪂', '💺', '🚀', '🚁', '🛸', '✈️', '🛫', '🛬', '🪂', '💺', '🚢', '⛵', '🚤', '🛥️', '🛳️', '⛴️', '🚢', '⚓', '⛽', '🚧', '🚦', '🗺️', '🗿', '🗽', '🗼', '🏰', '🏯', '🏟️', '🎡', '🎢', '🎠', '⛲', '⛱️', '🏖️', '🏝️', '🏜️', '🌋', '⛰️', '🏔️', '🗻', '🏕️', '⛺', '🏠', '🏡', '🏘️', '🏚️', '🏗️', '🏭', '🏢', '🏬', '🏣', '🏤', '🏥', '🏦', '🏨', '🏪', '🏫', '🏩', '💒', '🏛️', '⛪', '🕌', '🕍', '🛕', '🕋', '⛩️', '🛤️', '🛣️', '🗾', '🎑', '🏞️', '🌅', '🌄', '🌠', '🎇', '🎆', '🌇', '🌆', '🏙️', '🌃', '🌌', '🌉', '🌁'
                      ].map((emoji, index) => (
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
                  </div>
                )}
             </div>
          </>
        ) : (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            height: '100vh', /* Full viewport height */
            marginTop: 0, /* No extra top margin */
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
           <Text>Please select the apartment document:</Text>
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
                            <Text type="secondary">{apartment.layout} • {apartment.area}㎡</Text>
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

      {/* Phone Verification Modal */}
      <PhoneVerificationModal
        open={phoneVerificationModalVisible}
        onVerified={async () => {
          // Refresh user data after verification
          if (seahomeUser) {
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
                }
              }
            } catch (error) {
              console.error('Error refreshing user data:', error);
            }
          }
          setPhoneVerificationModalVisible(false);
          message.success('Phone verified! You can now use the chat system.');
        }}
        onCancel={() => {
          message.warning('Phone verification is required to use the chat system.');
          navigate('/user-dashboard');
        }}
        currentPhone={(seahomeUser as any)?.phone}
      />

    </div>
  );
};

export default ChatSpotDashboard; 