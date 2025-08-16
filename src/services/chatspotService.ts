import axios from 'axios';
import { ChatSpotSessionService } from './chatspotSessionService';
import { API_BASE_URL } from '../config/api';

const CHATSPOT_API_URL = `${API_BASE_URL}/chatspot`;

// Create axios instance with auth header using session service
const createAuthInstance = () => {
  const token = ChatSpotSessionService.getSessionToken();
  return axios.create({
    baseURL: CHATSPOT_API_URL,
    headers: {
      Authorization: token ? `Bearer ${token}` : ''
    }
  });
};

export interface ChatSpotUser {
  _id: string;
  name: string;
  email: string;
  status: 'online' | 'offline' | 'away';
  lastSeen?: Date;
}

export interface ChatSpotMessage {
  _id: string;
  senderId: string | { _id: string; name: string; email: string };
  receiverId: string | { _id: string; name: string; email: string };
  content: string;
  messageType: 'text' | 'image' | 'file' | 'location' | 'voice';
  status: 'sent' | 'delivered' | 'read' | 'failed';
  files?: any[];
  attachments?: Array<{
    gridfsId: string;
    originalName: string;
    type: string;
    size: number;
  }>;
  createdAt: Date;
  updatedAt: Date;
  timestamp?: string;
}

export interface ChatSpotConversation {
  _id: string;
  participants: ChatSpotUser[];
  lastMessage?: ChatSpotMessage;
  unreadCount: number;
  updatedAt: Date;
}

// User service
export const chatspotUserService = {
  getCurrentUser: () => ChatSpotSessionService.getCurrentUser(),
  getUsers: () => ChatSpotSessionService.getUsers(),
  updateProfile: (data: any) => ChatSpotSessionService.updateProfile(data),
  updateStatus: (status: string) => ChatSpotSessionService.updateStatus(status)
};

// Message service
export const chatspotMessageService = {
  sendMessage: (data: {
    receiverId: string;
    content: string;
    messageType?: string;
    files?: any[];
  }) => createAuthInstance().post('/messages', data),
  
  getMessages: (receiverId: string) => createAuthInstance().get(`/messages/${receiverId}`),
  
  markAsRead: (messageId: string) => createAuthInstance().put(`/messages/${messageId}/read`),
  
  updateStatus: (messageId: string, status: string) => 
    createAuthInstance().put(`/messages/${messageId}/status`, { status }),
  
  deleteMessage: (messageId: string) => createAuthInstance().delete(`/messages/${messageId}`)
};

// Conversation service
export const chatspotConversationService = {
  getConversations: () => createAuthInstance().get('/conversations'),
  createConversation: (data: { participants: string[] }) => 
    createAuthInstance().post('/conversations', data)
};

// Auth service
export const chatspotAuthService = {
  login: (credentials: { email: string; password: string }) => 
    ChatSpotSessionService.login(credentials),
  
  loginWithMainCredentials: (credentials: { email: string; name: string }) => 
    ChatSpotSessionService.loginWithMainCredentials(credentials),
  
  register: (userData: { email: string; name: string; password: string }) => 
    ChatSpotSessionService.register(userData),
  
  logout: () => ChatSpotSessionService.logout(),
  
  isAuthenticated: () => ChatSpotSessionService.isAuthenticated()
};

// Utility functions
export const chatspotUtils = {
  getStatusColor: (status: string) => {
    switch (status) {
      case 'online': return 'green';
      case 'away': return 'orange';
      case 'offline': return 'red';
      default: return 'gray';
    }
  },

  formatTime: (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  },

  formatDate: (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString();
  },

  isOwnMessage: (message: ChatSpotMessage, currentUserId: string) => {
    return message.senderId === currentUserId;
  }
}; 