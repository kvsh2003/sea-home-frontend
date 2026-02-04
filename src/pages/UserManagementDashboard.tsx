import React, { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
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
  Avatar,
  Switch,
  Badge,
  Tooltip,
  Popconfirm,
  message,
  DatePicker,
  Drawer,
  Timeline,
  Statistic,
  Tabs,
  Divider,
  List,
  Progress,
  Alert,
  Spin,
} from "antd";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
} from "recharts";
import {
  UserOutlined,
  TeamOutlined,
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  LockOutlined,
  UnlockOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  ClockCircleOutlined,
  SettingOutlined,
  BarChartOutlined,
  MailOutlined,
  PhoneOutlined,
  CalendarOutlined,
  KeyOutlined,
  SafetyCertificateOutlined,
  UserAddOutlined,
  ReloadOutlined,
  FilterOutlined,
  ShopOutlined,
} from "@ant-design/icons";
import userService from "../services/userService";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config/api";
import { getAuthToken } from "../config/environment";

const { Title, Text, Paragraph } = Typography;
const { Header, Content } = Layout;
const { Option } = Select;
const { TextArea } = Input;
const { RangePicker } = DatePicker;

interface User {
  _id: string;
  name: string;
  email: string;
  role: "user" | "company" | "admin" | "agent" | "furniture_vendor";
  visaType?: string;
  phone?: string;
  isVerified?: boolean;
  agentId?: string;
  createdByAgent?: string; // Agent ID who created this user
  createdByUser?: string; // User ID who introduced this user (Introduce & Earn)
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

interface UserPreferences {
  language: string;
  timezone: string;
  notifications: {
    email: boolean;
    sms: boolean;
    push: boolean;
  };
  theme: "light" | "dark";
  currency: string;
}

interface ActivityLog {
  id: string;
  action: string;
  timestamp: string;
  ipAddress: string;
  userAgent: string;
  details: string;
}

const UserManagementDashboard: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  
  // Helper function to get translation with fallback
  const translate = (key: string, fallback: string): string => {
    const result = t(key);
    // If result is null, undefined, empty, or equals the key itself, use fallback
    if (typeof result !== 'string' || !result || result === key) return fallback;
    return result;
  };

  // Helper function for translations with interpolation and fallback
  const translateWithOptions = (key: string, options: Record<string, any>, fallback: string): string => {
    const result = t(key, options);
    // Ensure result is a string
    if (typeof result !== 'string' || !result || result === key) return fallback;
    return result;
  };
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [agentMap, setAgentMap] = useState<Map<string, { name: string; email: string }>>(new Map());
  const [introducerMap, setIntroducerMap] = useState<Map<string, { name: string; email: string }>>(new Map());
  const [agentClients, setAgentClients] = useState<User[]>([]);
  const [loadingAgentClients, setLoadingAgentClients] = useState(false);
  const [userModalVisible, setUserModalVisible] = useState(false);
  const [userDrawerVisible, setUserDrawerVisible] = useState(false);
  const [bulkSelected, setBulkSelected] = useState<string[]>([]);
  const [searchText, setSearchText] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [agentFilter, setAgentFilter] = useState<string>("all");
  const [activeTab, setActiveTab] = useState("users");
  const [editForm] = Form.useForm();
  const [createForm] = Form.useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsWindowMonths, setAnalyticsWindowMonths] = useState<number>(6);
  const [analyticsAutoRefresh, setAnalyticsAutoRefresh] = useState<boolean>(false);
  const [analyticsLastUpdated, setAnalyticsLastUpdated] = useState<Date | null>(null);
  const [analyticsData, setAnalyticsData] = useState({
    monthlyGrowth: [] as Array<{
      month: string;
      users: number;
      isCurrentMonth: boolean;
    }>,
    userActivity: {} as {
      totalUsers: number;
      newUsersThisMonth: number;
      newUsersLastMonth: number;
      momGrowthPercent: number; // month-over-month growth %
      activeUsers: number;
      verifiedUsers: number;
      verificationRate: number;
      avgUsersPerMonth: number;
    },
    topUsers: [] as Array<User & { daysSinceCreated: number }>,
    recentActivity: [] as User[],
  });

  // Handle window resize for responsive design
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    // Check on mount
    checkIsMobile();

    // Add event listener
    window.addEventListener("resize", checkIsMobile);

    // Cleanup
    return () => window.removeEventListener("resize", checkIsMobile);
  }, []);

  // No mock data - use real API data only

  // Load agent information for users created by agents
  const loadAgentInfo = (allUsers: User[]) => {
    try {
      // Extract unique agent IDs from users who have createdByAgent
      const agentIds = new Set<string>();
      allUsers.forEach(user => {
        if (user.createdByAgent) {
          agentIds.add(user.createdByAgent);
        }
      });

      if (agentIds.size === 0) {
        setAgentMap(new Map());
        return; // No agents to find
      }

      // Find agents from the already loaded users array
      const agentInfoMap = new Map<string, { name: string; email: string }>();
      
      allUsers.forEach((user: User) => {
        if (user.role === 'agent' && agentIds.has(user._id)) {
          agentInfoMap.set(user._id, {
            name: user.name,
            email: user.email
          });
        }
      });

      setAgentMap(agentInfoMap);
      console.log(`✅ Loaded agent info for ${agentInfoMap.size} agents`);
    } catch (error) {
      console.error('Error loading agent info:', error);
    }
  };

  // Load introducer (user referral) information for users created by other users
  const loadIntroducerInfo = (allUsers: User[]) => {
    try {
      const introducerIds = new Set<string>();
      allUsers.forEach((u) => {
        if (u.createdByUser) introducerIds.add(u.createdByUser);
      });

      if (introducerIds.size === 0) {
        setIntroducerMap(new Map());
        return;
      }

      const map = new Map<string, { name: string; email: string }>();
      allUsers.forEach((u) => {
        if (introducerIds.has(u._id)) {
          map.set(u._id, { name: u.name, email: u.email });
        }
      });
      setIntroducerMap(map);
    } catch (error) {
      console.error("Error loading introducer info:", error);
    }
  };

  // Load users function
  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await userService.getAllUsers();
      if (response.success && response.data) {
        console.log(`Loaded ${response.data.length} users from API`);
        // Keep newest users at the top (by createdAt)
        const sorted = [...response.data].sort((a: any, b: any) => {
          const bt = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
          const at = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
          return bt - at;
        });
        setUsers(sorted);
        
        // Load agent information for users created by agents (use already loaded users)
        loadAgentInfo(sorted);
        loadIntroducerInfo(sorted);
      } else {
        console.log("No users found in response");
        setUsers([]);
      }
    } catch (error: any) {
      console.error("Error loading users:", error);
      
      // Check if it's an authentication error
      const errorMessage = error?.message || "";
      if (errorMessage.includes("Authentication") || errorMessage.includes("401") || errorMessage.includes("Unauthorized")) {
        message.error(
          translate(
            "userManagement.messages.authError", 
            "Authentication failed. Your session may have expired. Please log out and log in again."
          ),
          5 // Show for 5 seconds
        );
      } else if (errorMessage.includes("permission") || errorMessage.includes("403") || errorMessage.includes("Forbidden")) {
        message.error(
          translate(
            "userManagement.messages.permissionError",
            "You do not have permission to view users. Admin access is required."
          ),
          5
        );
      } else {
        message.error(
          translate("userManagement.messages.loadError", `Failed to load users: ${errorMessage || "Please try again."}`),
          5
        );
      }
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const refreshAnalytics = async () => {
    try {
      setAnalyticsLoading(true);
      const response = await userService.getAllUsers();
      const allUsers: User[] = response?.success && response?.data ? response.data : [];
      const sorted = [...allUsers].sort((a: any, b: any) => {
        const bt = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
        const at = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
        return bt - at;
      });
      setUsers(sorted);
      loadAgentInfo(sorted);
      loadIntroducerInfo(sorted);
      calculateAnalytics(sorted);
      setAnalyticsLastUpdated(new Date());
    } catch (error: any) {
      console.error("Error refreshing analytics:", error);
      message.error(
        translate("userManagement.messages.loadError", `Failed to refresh analytics: ${error?.message || "Please try again."}`),
        5
      );
    } finally {
      setAnalyticsLoading(false);
    }
  };

  useEffect(() => {
    // Load real users from API on component mount
    loadUsers();
  }, []);

  useEffect(() => {
    // Auto-refresh analytics when enabled and analytics tab is active
    if (activeTab !== "analytics" || !analyticsAutoRefresh) return;
    const intervalId = window.setInterval(() => {
      refreshAnalytics().catch(() => {});
    }, 30000); // 30s
    return () => window.clearInterval(intervalId);
  }, [activeTab, analyticsAutoRefresh]);

  // User table columns
  const userColumns = [
    {
      title: translate("userManagement.table.user", "User"),
      key: "user",
      width: isMobile ? 180 : undefined,
      render: (record: User) => (
        <Space>
          <Avatar size={isMobile ? 32 : 40} icon={<UserOutlined />} />
          <div>
            <Text strong style={{ fontSize: isMobile ? "12px" : "14px" }}>
              {record?.name || translate("userManagement.unknown", "Unknown")}
            </Text>
            <br />
            <Text
              type="secondary"
              style={{ fontSize: isMobile ? "10px" : "12px" }}
            >
              {record?.email || translate("userManagement.noEmail", "No email")}
            </Text>
            {record?.phone && (
              <>
                <br />
                <Text
                  type="secondary"
                  style={{ fontSize: isMobile ? "10px" : "12px" }}
                >
                  {record.phone}
                </Text>
              </>
            )}
          </div>
        </Space>
      ),
    },
    {
      title: translate("userManagement.table.agent", "Agent"),
      key: "agent",
      responsive: ["md" as const],
      render: (_: any, record: User) => {
        if (record.createdByAgent) {
          const agentInfo = agentMap.get(record.createdByAgent);
          if (agentInfo) {
            return (
              <Tooltip title={`Click to view agent: ${agentInfo.email}`}>
                <Tag 
                  color="purple" 
                  icon={<SafetyCertificateOutlined />} 
                  style={{ 
                    fontSize: isMobile ? "10px" : "12px",
                    cursor: "pointer"
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    // Find and view the agent user
                    const agentUser = users.find(u => u._id === record.createdByAgent);
                    if (agentUser) {
                      handleViewUser(agentUser);
                    }
                  }}
                >
                  {agentInfo.name}
                </Tag>
              </Tooltip>
            );
          } else {
            // Agent info not loaded yet or agent not found
            return (
              <Text type="secondary" style={{ fontSize: isMobile ? "10px" : "12px" }}>
                Loading...
              </Text>
            );
          }
        }
        if (record.createdByUser) {
          const intro = introducerMap.get(record.createdByUser);
          if (intro) {
            return (
              <Tooltip title={`Introduced by user: ${intro.email}`}>
                <Tag
                  color="green"
                  icon={<UserAddOutlined />}
                  style={{
                    fontSize: isMobile ? "10px" : "12px",
                    cursor: "pointer",
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    const introducerUser = users.find((u) => u._id === record.createdByUser);
                    if (introducerUser) {
                      handleViewUser(introducerUser);
                    }
                  }}
                >
                  {intro.name}
                </Tag>
              </Tooltip>
            );
          }
          return (
            <Text type="secondary" style={{ fontSize: isMobile ? "10px" : "12px" }}>
              Loading...
            </Text>
          );
        }
        return (
          <Text type="secondary" style={{ fontSize: isMobile ? "10px" : "12px" }}>
            -
          </Text>
        );
      },
    },
    {
      title: translate("userManagement.table.role", "Role"),
      dataIndex: "role",
      key: "role",
      responsive: ["md" as const],
      render: (role: string, record: User) => {
        const roleConfig = {
          admin: {
            color: "red",
            text: translate("userManagement.roles.admin", "Admin"),
            icon: <KeyOutlined />,
          },
          marketing: {
            color: "cyan",
            text: translate("userManagement.roles.marketing", "Marketing"),
            icon: <BarChartOutlined />,
          },
          company: {
            color: "blue",
            text: translate("userManagement.roles.company", "Company"),
            icon: <TeamOutlined />,
          },
          user: {
            color: "green",
            text: translate("userManagement.roles.user", "User"),
            icon: <UserOutlined />,
          },
          agent: {
            color: "purple",
            text: translate("userManagement.roles.agent", "Agent"),
            icon: <SafetyCertificateOutlined />,
          },
          furniture_vendor: {
            color: "orange",
            text: translate("userManagement.roles.furnitureVendor", "Furniture Vendor"),
            icon: <ShopOutlined />,
          },
        };
        const config = roleConfig[role as keyof typeof roleConfig] || {
          color: "default",
          text: role || translate("userManagement.unknown", "Unknown"),
          icon: <UserOutlined />,
        };
        
        return (
          <Select
            value={role}
            onChange={async (newRole) => {
              await handleRoleChange(record._id, role, newRole);
            }}
            style={{ minWidth: 140 }}
            size="small"
            dropdownMatchSelectWidth={false}
          >
            <Option value="user">
              <Space>
                <UserOutlined style={{ color: '#52c41a' }} />
                {translate("userManagement.roles.user", "User")}
              </Space>
            </Option>
            <Option value="agent">
              <Space>
                <SafetyCertificateOutlined style={{ color: '#722ed1' }} />
                {translate("userManagement.roles.agent", "Agent")}
              </Space>
            </Option>
            <Option value="marketing">
              <Space>
                <BarChartOutlined style={{ color: '#13c2c2' }} />
                {translate("userManagement.roles.marketing", "Marketing")}
              </Space>
            </Option>
            <Option value="company">
              <Space>
                <TeamOutlined style={{ color: '#1890ff' }} />
                {translate("userManagement.roles.company", "Company")}
              </Space>
            </Option>
            <Option value="furniture_vendor">
              <Space>
                <ShopOutlined style={{ color: '#fa8c16' }} />
                {translate("userManagement.roles.furnitureVendor", "Furniture Vendor")}
              </Space>
            </Option>
            <Option value="admin">
              <Space>
                <KeyOutlined style={{ color: '#ff4d4f' }} />
                {translate("userManagement.roles.admin", "Admin")}
              </Space>
            </Option>
          </Select>
        );
      },
      filters: [
        { text: translate("userManagement.roles.admin", "Admin"), value: "admin" },
        { text: translate("userManagement.roles.marketing", "Marketing"), value: "marketing" },
        { text: translate("userManagement.roles.company", "Company"), value: "company" },
        { text: translate("userManagement.roles.user", "User"), value: "user" },
        { text: translate("userManagement.roles.agent", "Agent"), value: "agent" },
        {
          text: translate("userManagement.roles.furnitureVendor", "Furniture Vendor"),
          value: "furniture_vendor",
        },
      ],
    },
    {
      title: translate("userManagement.table.verification", "Verification"),
      dataIndex: "isVerified",
      key: "isVerified",
      responsive: ["md" as const],
      render: (isVerified: boolean, record: User) => {
        const statusConfig = {
          true: {
            color: "green",
            text: translate("userManagement.verified", "Verified"),
            icon: <SafetyCertificateOutlined />,
          },
          false: {
            color: "red",
            text: translate("userManagement.unverified", "Unverified"),
            icon: <ExclamationCircleOutlined />,
          },
        };
        const config = statusConfig[
          String(isVerified) as keyof typeof statusConfig
        ] || {
          color: "default",
          text: translate("userManagement.unknown", "Unknown"),
          icon: <ExclamationCircleOutlined />,
        };
        
        return (
          <Space>
            <Tag
              color={config.color}
              icon={config.icon}
              style={{ fontSize: isMobile ? "10px" : "12px" }}
            >
              {config.text}
            </Tag>
            {!isVerified && (
              <Tooltip title={translate("userManagement.actions.verifyUser", "Verify User")}>
                <Button
                  type="link"
                  icon={<CheckCircleOutlined />}
                  onClick={() => handleVerifyUser(record._id)}
                  size="small"
                  style={{ 
                    color: "#52c41a",
                    padding: 0,
                    height: "auto"
                  }}
                >
                  {translate("userManagement.verify", "Verify")}
                </Button>
              </Tooltip>
            )}
          </Space>
        );
      },
    },
    {
      title: translate("userManagement.table.visaType", "Visa Type"),
      dataIndex: "visaType",
      key: "visaType",
      responsive: ["lg" as const],
      render: (visaType: string) => (
        <Text style={{ fontSize: isMobile ? "10px" : "12px" }}>
          {visaType || translate("userManagement.notSpecified", "Not Specified")}
        </Text>
      ),
    },
    {
      title: translate("userManagement.table.created", "Created"),
      key: "created",
      responsive: ["lg" as const],
      render: (record: User) => (
        <Space direction="vertical" size={0}>
          <Text style={{ fontSize: isMobile ? "10px" : "12px" }}>
            {translate("userManagement.created", "Created")}:{" "}
            {record?.createdAt
              ? new Date(record.createdAt).toLocaleDateString()
              : translate("userManagement.unknown", "Unknown")}
          </Text>
          <Text style={{ fontSize: isMobile ? "10px" : "12px" }}>
            {translate("userManagement.updated", "Updated")}:{" "}
            {record?.updatedAt
              ? new Date(record.updatedAt).toLocaleDateString()
              : translate("userManagement.unknown", "Unknown")}
          </Text>
        </Space>
      ),
    },
    {
      title: translate("userManagement.table.actions", "Actions"),
      key: "actions",
      width: isMobile ? 120 : undefined,
      ...(isMobile ? { fixed: 'right' as const } : {}),
      render: (record: User) => (
        <Space size={isMobile ? "small" : "middle"}>
          <Tooltip title={translate("userManagement.actions.viewDetails", "View Details")}>
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => handleViewUser(record)}
              size={isMobile ? "small" : "middle"}
            />
          </Tooltip>
          <Tooltip title={translate("userManagement.actions.editUser", "Edit User")}>
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEditUser(record)}
              size={isMobile ? "small" : "middle"}
            />
          </Tooltip>
          {!record.isVerified && (
            <Tooltip title={translate("userManagement.actions.verifyUser", "Verify User")}>
              <Button
                type="text"
                icon={<SafetyCertificateOutlined />}
                onClick={() => handleVerifyUser(record._id)}
                size={isMobile ? "small" : "middle"}
                style={{ color: "#52c41a" }}
              />
            </Tooltip>
          )}
          <Tooltip title={translate("userManagement.actions.deleteUser", "Delete User")}>
            <Popconfirm
              title={translate("userManagement.deleteConfirm", "Are you sure you want to delete this user?")}
              description={translate("userManagement.deleteDescription", "This action cannot be undone.")}
              okText={translate("userManagement.deleteConfirmButton", "Delete")}
              cancelText={translate("userManagement.cancel", "Cancel")}
              okType="danger"
              onConfirm={() => handleDeleteUser(record._id)}
            >
              <Button
                type="text"
                icon={<DeleteOutlined />}
                danger
                size={isMobile ? "small" : "middle"}
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ];

  // Handler functions
  const handleViewUser = async (user: User) => {
    setSelectedUser(user);
    setUserDrawerVisible(true);
    
    // If viewing an agent, load their clients
    if (user.role === 'agent') {
      await loadAgentClients(user._id);
    } else {
      setAgentClients([]);
    }
  };

  // Load clients created by a specific agent (for admin view)
  const loadAgentClients = async (agentId: string) => {
    try {
      setLoadingAgentClients(true);
      const token = getAuthToken();
      if (!token) {
        console.error('No auth token found');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/agent/admin/clients/${agentId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          // Convert client data to User format for display
          const clientsAsUsers: User[] = data.data.map((client: any) => ({
            _id: client._id,
            name: client.name,
            email: client.email,
            phone: client.phone,
            role: 'user' as const,
            visaType: client.visaType,
            isVerified: true,
            createdAt: client.createdAt,
            updatedAt: client.updatedAt,
            createdByAgent: agentId,
          }));
          setAgentClients(clientsAsUsers);
          console.log(`✅ Loaded ${clientsAsUsers.length} clients for agent ${agentId}`);
        } else {
          setAgentClients([]);
        }
      } else {
        console.error('Failed to load agent clients:', response.statusText);
        setAgentClients([]);
      }
    } catch (error) {
      console.error('Error loading agent clients:', error);
      setAgentClients([]);
    } finally {
      setLoadingAgentClients(false);
    }
  };

  const handleAddNewUser = () => {
    setSelectedUser(null);
    setIsCreating(true);
    createForm.resetFields();
    createForm.setFieldsValue({
      role: "user",
      isVerified: false,
    });
    setUserModalVisible(true);
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setIsCreating(false);
    editForm.setFieldsValue({
      name: user?.name || "",
      email: user?.email || "",
      role: user?.role || "user",
      phone: user?.phone || "",
      visaType: user?.visaType || "",
    });
    setUserModalVisible(true);
  };

  const handleCreateUser = async (values: any) => {
    setIsSubmitting(true);
    try {
      const response = await userService.createUser({
        name: values.name,
        email: values.email,
        password: values.password,
        role: values.role || "user",
        phone: values.phone,
        visaType: values.visaType,
        isVerified: values.isVerified || false,
      });

      if (response.success) {
        message.success(translate("userManagement.messages.createSuccess", "User created successfully"));
        setUserModalVisible(false);
        createForm.resetFields();
        setIsCreating(false);
        // Reload users list
        loadUsers();
      } else {
        message.error(response.message || translate("userManagement.messages.createError", "Failed to create user"));
      }
    } catch (error: any) {
      console.error("Error creating user:", error);
      message.error(error.message || translate("userManagement.messages.createError", "Failed to create user"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRoleChange = async (userId: string, oldRole: string, newRole: string) => {
    if (oldRole === newRole) return;

    try {
      const response = await userService.updateUserRole(userId, newRole);
      if (response.success) {
        // Update the user in the local state with the new role
        setUsers(
          users.map((user) =>
            user._id === userId
              ? {
                  ...user,
                  role: newRole as User["role"],
                  isVerified: true, // Role change preserves verification
                }
              : user
          )
        );
        message.success(
          translateWithOptions(
            "userManagement.messages.roleUpdateSuccess",
            { oldRole, newRole },
            `User role updated from ${oldRole} to ${newRole}. User remains verified.`
          )
        );
      } else {
        message.error(
          response.message ||
            translate("userManagement.messages.roleUpdateError", "Failed to update user role")
        );
      }
    } catch (error: any) {
      console.error("Error updating user role:", error);
      message.error(
        error.message ||
          translate("userManagement.messages.roleUpdateError", "Failed to update user role")
      );
    }
  };

  const handleUpdateUser = async (values: any) => {
    if (!selectedUser) return;

    setIsSubmitting(true);
    try {
      // Check if role is being changed
      const roleChanged = selectedUser.role !== values.role;
      
      // Prepare update data (exclude role if it's changing, we'll handle it separately)
      const updateData: any = {
        name: values.name,
        email: values.email,
        phone: values.phone || '',
        visaType: values.visaType || '',
      };

      let roleUpdateResponse = null;
      let userUpdateResponse = null;

      // If role is changing, update role first
      if (roleChanged) {
        roleUpdateResponse = await userService.updateUserRole(
          selectedUser._id,
          values.role
        );
        if (!roleUpdateResponse.success) {
          throw new Error(roleUpdateResponse.message || 'Failed to update user role');
        }
      }

      // Update other user fields (always update other fields, even if role changed)
      // Only update fields that have changed or are provided
      const hasOtherChanges = 
        selectedUser.name !== values.name ||
        selectedUser.email !== values.email ||
        selectedUser.phone !== (values.phone || '') ||
        selectedUser.visaType !== (values.visaType || '');

      if (hasOtherChanges) {
        userUpdateResponse = await userService.updateUser(selectedUser._id, updateData);
        if (!userUpdateResponse.success) {
          throw new Error(userUpdateResponse.message || 'Failed to update user details');
        }
      }

      // Check if at least one update succeeded
      const roleUpdateSucceeded = roleChanged && roleUpdateResponse?.success;
      const userUpdateSucceeded = hasOtherChanges && userUpdateResponse?.success;
      const noChanges = !roleChanged && !hasOtherChanges;

      // If updates succeeded or no changes were made, reload and close modal
      if (roleUpdateSucceeded || userUpdateSucceeded || noChanges) {
        // Reload users list to ensure we have the latest data
        if (roleUpdateSucceeded || userUpdateSucceeded) {
          await loadUsers();
        }
        
        // Show success message
        if (roleChanged && hasOtherChanges) {
          message.success(translate("userManagement.messages.updateSuccess", "User updated successfully"));
        } else if (roleChanged) {
          message.success(
            translateWithOptions(
              "userManagement.messages.roleUpdateTo",
              { role: values.role },
              `User role updated to ${values.role}. User remains verified.`
            )
          );
        } else if (hasOtherChanges) {
          message.success(translate("userManagement.messages.updateSuccess", "User updated successfully"));
        }
        
        // Close modal and reset form
        setUserModalVisible(false);
        editForm.resetFields();
        setSelectedUser(null);
      }
    } catch (error: any) {
      console.error("Error updating user:", error);
      message.error(error.message || translate("userManagement.messages.updateError", "Failed to update user"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async (id: string) => {
    try {
      const response = await userService.permanentlyDeleteUser(id);
      if (response.success) {
        setUsers(users.filter((user) => user._id !== id));
        message.success(translate("userManagement.messages.deleteSuccess", "User deleted successfully"));
      }
    } catch (error) {
      console.error("Error deleting user:", error);
      message.error(translate("userManagement.messages.deleteError", "Failed to delete user"));
    }
  };

  const handleVerifyUser = async (userId: string) => {
    try {
      // Find the user to get their current role
      const userToVerify = users.find((u) => u._id === userId);
      if (!userToVerify) {
        message.error(translate("userManagement.messages.userNotFound", "User not found"));
        return;
      }

      const response = await userService.verifyUser(userId, userToVerify.role);
      if (response.success) {
        // Update the user in the local state
        setUsers(
          users.map((user) =>
            user._id === userId ? { ...user, isVerified: true } : user
          )
        );
        message.success(translate("userManagement.messages.verifySuccess", "User verified successfully"));
      }
    } catch (error: any) {
      console.error("Error verifying user:", error);
      message.error(error.message || translate("userManagement.messages.verifyError", "Failed to verify user"));
    }
  };

  const handleBulkDelete = () => {
    setUsers(users.filter((user) => !bulkSelected.includes(user._id)));
    setBulkSelected([]);
    message.success(translate("userManagement.messages.bulkDeleteSuccess", `${bulkSelected.length} users deleted successfully`));
  };

  const handleBulkVerify = async () => {
    try {
      const unverifiedUsers = users.filter(
        (user) => bulkSelected.includes(user._id) && !user.isVerified
      );

      if (unverifiedUsers.length === 0) {
        message.warning(translate("userManagement.messages.noUnverifiedSelected", "No unverified users selected"));
        return;
      }

      // Verify each unverified user
      for (const user of unverifiedUsers) {
        await userService.verifyUser(user._id);
      }

      // Update local state
      setUsers(
        users.map((user) =>
          bulkSelected.includes(user._id) && !user.isVerified
            ? { ...user, isVerified: true }
            : user
        )
      );

      setBulkSelected([]);
      message.success(translate("userManagement.messages.bulkVerifySuccess", `${unverifiedUsers.length} users verified successfully`));
    } catch (error) {
      console.error("Error bulk verifying users:", error);
      message.error(translate("userManagement.messages.bulkVerifyError", "Failed to verify some users. Please try again."));
    }
  };


  const filteredUsers = useMemo(() => {
    // Always keep newest at the top in the admin users table
    const sortedUsers = [...users].sort((a: any, b: any) => {
      const bt = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
      const at = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
      return bt - at;
    });

    return sortedUsers.filter((user) => {
      // If search text is empty, show all users (match search)
      const matchesSearch = !searchText.trim() || 
        user.name?.toLowerCase().includes(searchText.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchText.toLowerCase());
      
      // If role filter is "all", show all users (match role)
      const matchesRole = roleFilter === "all" || user.role === roleFilter;
      
      // If agent filter is "all", show all users (match agent)
      const matchesAgent = agentFilter === "all" || user.createdByAgent === agentFilter;
      
      return matchesSearch && matchesRole && matchesAgent;
    });
  }, [users, searchText, roleFilter, agentFilter]);

  const getRoleStats = () => {
    const stats = {
      admin: users?.filter((u) => u.role === "admin")?.length || 0,
      company: users?.filter((u) => u.role === "company")?.length || 0,
      user: users?.filter((u) => u.role === "user")?.length || 0,
      agent: users?.filter((u) => u.role === "agent")?.length || 0,
      total: users?.length || 0,
    };
    return stats;
  };

  const getVerificationStats = () => {
    const stats = {
      verified: users?.filter((u) => u.isVerified === true)?.length || 0,
      unverified: users?.filter((u) => u.isVerified === false)?.length || 0,
      total: users?.length || 0,
    };
    return stats;
  };

  // Calculate real analytics data
  const calculateAnalytics = (sourceUsers: User[] = users) => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // Exclude soft-deleted users from analytics
    const liveUsers = (sourceUsers || []).filter((u) => !u.deletedAt);

    // Calculate monthly growth for the last N real months (no projections)
    const monthlyGrowth: Array<{ month: string; users: number; isCurrentMonth: boolean }> = [];
    const windowMonths = Math.max(3, Math.min(24, analyticsWindowMonths || 6));
    for (let i = windowMonths - 1; i >= 0; i--) {
      const monthDate = new Date(currentYear, currentMonth - i, 1);
      const monthUsers = liveUsers.filter((user) => {
        const userDate = new Date(user.createdAt);
        return (
          userDate.getMonth() === monthDate.getMonth() &&
          userDate.getFullYear() === monthDate.getFullYear()
        );
      }).length;

      monthlyGrowth.push({
        month: monthDate.toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        }),
        users: monthUsers,
        isCurrentMonth: i === 0,
      });
    }

    // Calculate user activity
    const newUsersThisMonth = liveUsers.filter((user) => {
      const userDate = new Date(user.createdAt);
      return (
        userDate.getMonth() === currentMonth &&
        userDate.getFullYear() === currentYear
      );
    }).length;

    const prevMonthDate = new Date(currentYear, currentMonth - 1, 1);
    const newUsersLastMonth = liveUsers.filter((user) => {
      const userDate = new Date(user.createdAt);
      return (
        userDate.getMonth() === prevMonthDate.getMonth() &&
        userDate.getFullYear() === prevMonthDate.getFullYear()
      );
    }).length;

    const momGrowthPercent =
      newUsersLastMonth > 0
        ? Math.round(((newUsersThisMonth - newUsersLastMonth) / newUsersLastMonth) * 100)
        : newUsersThisMonth > 0
        ? 100
        : 0;

    const verifiedUsers = liveUsers.filter((u) => u.isVerified).length;
    const verificationRate =
      liveUsers.length > 0 ? Math.round((verifiedUsers / liveUsers.length) * 100) : 0;

    // Average users per month (real, based on data span)
    const earliestCreatedAt = liveUsers.reduce<Date | null>((min, u) => {
      const d = u.createdAt ? new Date(u.createdAt) : null;
      if (!d || isNaN(d.getTime())) return min;
      if (!min) return d;
      return d.getTime() < min.getTime() ? d : min;
    }, null);
    const monthsSpan =
      earliestCreatedAt
        ? Math.max(
            1,
            (now.getFullYear() - earliestCreatedAt.getFullYear()) * 12 +
              (now.getMonth() - earliestCreatedAt.getMonth()) +
              1
          )
        : 1;
    const avgUsersPerMonth = liveUsers.length > 0 ? Math.round(liveUsers.length / monthsSpan) : 0;

    // Calculate user activity
    const userActivity = {
      totalUsers: liveUsers.length,
      newUsersThisMonth,
      newUsersLastMonth,
      momGrowthPercent,
      activeUsers: liveUsers.filter((user) => {
        const lastActive = new Date(user.updatedAt);
        const daysSinceActive =
          (now.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24);
        return daysSinceActive <= 30;
      }).length,
      verifiedUsers,
      verificationRate,
      avgUsersPerMonth,
    };

    // Get top users by creation date (most recent)
    const topUsers = [...liveUsers]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 5)
      .map((user) => ({
        ...user,
        daysSinceCreated: Math.floor(
          (now.getTime() - new Date(user.createdAt).getTime()) /
            (1000 * 60 * 60 * 24)
        ),
      }));

    // Recent activity (last 10 users)
    const recentActivity = [...liveUsers]
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      )
      .slice(0, 10);

    setAnalyticsData({
      monthlyGrowth,
      userActivity,
      topUsers,
      recentActivity,
    });

    // Keep the existing UX: analytics calculations are local and fast
    setAnalyticsLastUpdated((prev) => prev || new Date());
  };

  // Recalculate analytics when switching to analytics tab or changing time window
  useEffect(() => {
    if (activeTab !== "analytics") return;
    calculateAnalytics();
  }, [activeTab, analyticsWindowMonths, users]);

  /*
   * NOTE: The original calculateAnalytics implementation lived below and used
   * hardcoded "website launch" assumptions. It has been replaced by the
   * real-data implementation above.
   */

  /*
    const userActivity = {
      newUsersThisMonth: users.filter((user) => {
        const userDate = new Date(user.createdAt);
        return (
          userDate.getMonth() === currentMonth &&
          userDate.getFullYear() === currentYear
        );
      }).length,
    };
  */

  const roleStats = getRoleStats();
  const verificationStats = getVerificationStats();

  // Simple error boundary to prevent blank page
  if (!users) {
    return (
      <Layout style={{ minHeight: "100vh", background: "#f0f2f5" }}>
        <Content style={{ padding: "24px", textAlign: "center" }}>
          <Card>
          <Title level={3}>{translate("userManagement.loading", "Loading User Management Dashboard...")}</Title>
          <Text>{translate("userManagement.loadingMessage", "Please wait while we load the user data.")}</Text>
          </Card>
        </Content>
      </Layout>
    );
  }

  return (
    <Layout
      className="user-management-dashboard"
      style={{ minHeight: "100vh", background: "#f0f2f5" }}
    >
      <Header
        style={{
          background: "#fff",
          padding: isMobile ? "0 16px" : "0 24px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: isMobile ? "56px" : "64px",
        }}
      >
        <Title level={isMobile ? 4 : 3} style={{ margin: 0, color: "#1890ff" }}>
          {translate("userManagement.title", "User Management")}
        </Title>
        <Space size={isMobile ? "small" : "middle"}>
          <Button
            icon={<ReloadOutlined />}
            size={isMobile ? "small" : "middle"}
            onClick={loadUsers}
            loading={loading}
          >
            {translate("userManagement.refresh", "Refresh")}
          </Button>
          <Button
            type="primary"
            icon={<UserAddOutlined />}
            size={isMobile ? "small" : "middle"}
            onClick={handleAddNewUser}
          >
            {isMobile
              ? translate("userManagement.addUser", "Add User")
              : translate("userManagement.addNewUser", "Add New User")}
          </Button>
        </Space>
      </Header>

      <Content style={{ margin: isMobile ? "16px" : "24px", padding: 0 }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          size={isMobile ? "small" : "large"}
          items={[
            {
              key: "users",
              label: (
                <span>
                  <TeamOutlined />
                  {translate("userManagement.tabs.users", "Users")}
                </span>
              ),
              children: (
                <Card>
                  {/* Filters and Actions */}
                  <Row
                    gutter={[16, 16]}
                    style={{ marginBottom: isMobile ? 16 : 24 }}
                  >
                    <Col xs={24} sm={12} md={8}>
                      <Input
                        placeholder={translate("userManagement.searchUsers", "Search users...")}
                        prefix={<SearchOutlined />}
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        size={isMobile ? "middle" : "large"}
                      />
                    </Col>
                    <Col xs={24} sm={12} md={4}>
                      <Select
                        placeholder={translate("userManagement.filterByRole", "Filter by role")}
                        value={roleFilter}
                        onChange={setRoleFilter}
                        style={{ width: "100%" }}
                        size={isMobile ? "middle" : "large"}
                      >
                        <Option value="all">
                          {translate("userManagement.allRoles", "All Roles")}
                        </Option>
                        <Option value="admin">
                          {translate("userManagement.roles.admin", "Admin")}
                        </Option>
                        <Option value="marketing">
                          {translate("userManagement.roles.marketing", "Marketing")}
                        </Option>
                        <Option value="company">
                          {translate("userManagement.roles.company", "Company")}
                        </Option>
                        <Option value="user">
                          {translate("userManagement.roles.user", "User")}
                        </Option>
                        <Option value="agent">
                          {translate("userManagement.roles.agent", "Agent")}
                        </Option>
                        <Option value="furniture_vendor">
                          {translate("userManagement.roles.furnitureVendor", "Furniture Vendor")}
                        </Option>
                      </Select>
                    </Col>
                    <Col xs={24} sm={12} md={4}>
                      <Select
                        placeholder={translate("userManagement.filterByAgent", "Filter by agent")}
                        value={agentFilter}
                        onChange={setAgentFilter}
                        style={{ width: "100%" }}
                        size={isMobile ? "middle" : "large"}
                        allowClear
                      >
                        <Option value="all">
                          {translate("userManagement.allAgents", "All Agents")}
                        </Option>
                        {users
                          .filter((user) => user.role === "agent")
                          .map((agent) => (
                            <Option key={agent._id} value={agent._id}>
                              {agent.name || agent.email}
                            </Option>
                          ))}
                      </Select>
                    </Col>

                    <Col xs={24} sm={12} md={8}>
                      <Space
                        direction={isMobile ? "vertical" : "horizontal"}
                        style={{ width: "100%" }}
                      >
                        {bulkSelected.length > 0 && (
                          <>
                            <Button
                              icon={<SafetyCertificateOutlined />}
                              onClick={handleBulkVerify}
                              size={isMobile ? "middle" : "large"}
                              style={isMobile ? { width: "100%" } : {}}
                              type="primary"
                            >
                              {translate("userManagement.verifySelected", "Verify Selected")}
                            </Button>
                            <Popconfirm
                              title={translate("userManagement.deleteSelectedConfirm", `Are you sure you want to delete ${bulkSelected.length} selected user(s)?`)}
                              onConfirm={handleBulkDelete}
                            >
                              <Button
                                danger
                                icon={<DeleteOutlined />}
                                size={isMobile ? "middle" : "large"}
                                style={isMobile ? { width: "100%" } : {}}
                              >
                                {translate("userManagement.deleteSelected", "Delete Selected")}
                              </Button>
                            </Popconfirm>
                          </>
                        )}
                      </Space>
                    </Col>
                  </Row>

                  {/* User Statistics */}
                  <Row
                    gutter={[16, 16]}
                    style={{ marginBottom: isMobile ? 16 : 24 }}
                  >
                    <Col xs={12} sm={6}>
                      <Card size="small">
                        <Statistic
                          title={
                            isMobile
                              ? translate("userManagement.stats.total", "Total")
                              : translate("userManagement.stats.totalUsers", "Total Users")
                          }
                          value={roleStats.total}
                          prefix={<TeamOutlined />}
                          valueStyle={{ fontSize: isMobile ? "16px" : "24px" }}
                        />
                      </Card>
                    </Col>
                    <Col xs={12} sm={6}>
                      <Card size="small">
                        <Statistic
                          title={
                            isMobile
                              ? translate("userManagement.stats.verified", "Verified")
                              : translate("userManagement.stats.verifiedUsers", "Verified Users")
                          }
                          value={verificationStats.verified}
                          valueStyle={{
                            color: "#52c41a",
                            fontSize: isMobile ? "16px" : "24px",
                          }}
                        />
                      </Card>
                    </Col>
                    <Col xs={12} sm={6}>
                      <Card size="small">
                        <Statistic
                          title={
                            isMobile
                              ? translate("userManagement.stats.unverified", "Unverified")
                              : translate("userManagement.stats.unverifiedUsers", "Unverified Users")
                          }
                          value={verificationStats.unverified}
                          valueStyle={{
                            color: "#faad14",
                            fontSize: isMobile ? "16px" : "24px",
                          }}
                        />
                      </Card>
                    </Col>
                  </Row>

                  {/* Role Distribution */}
                  <Row
                    gutter={[16, 16]}
                    style={{ marginBottom: isMobile ? 16 : 24 }}
                  >
                    <Col xs={6} sm={6}>
                      <Card size="small">
                        <Statistic
                          title={translate("userManagement.stats.admins", "Admins")}
                          value={roleStats.admin}
                          valueStyle={{
                            color: "#ff4d4f",
                            fontSize: isMobile ? "16px" : "24px",
                          }}
                        />
                        <Progress
                          percent={
                            roleStats.total > 0
                              ? Math.round(
                                  (roleStats.admin / roleStats.total) * 100
                                )
                              : 0
                          }
                          strokeColor="#ff4d4f"
                          showInfo={false}
                          size="small"
                        />
                      </Card>
                    </Col>
                    <Col xs={6} sm={6}>
                      <Card size="small">
                        <Statistic
                          title={translate("userManagement.stats.companies", "Companies")}
                          value={roleStats.company}
                          valueStyle={{
                            color: "#1890ff",
                            fontSize: isMobile ? "16px" : "24px",
                          }}
                        />
                        <Progress
                          percent={
                            roleStats.total > 0
                              ? Math.round(
                                  (roleStats.company / roleStats.total) * 100
                                )
                              : 0
                          }
                          strokeColor="#1890ff"
                          showInfo={false}
                          size="small"
                        />
                      </Card>
                    </Col>
                    <Col xs={6} sm={6}>
                      <Card size="small">
                        <Statistic
                          title={translate("userManagement.stats.users", "Users")}
                          value={roleStats.user}
                          valueStyle={{
                            color: "#52c41a",
                            fontSize: isMobile ? "16px" : "24px",
                          }}
                        />
                        <Progress
                          percent={
                            roleStats.total > 0
                              ? Math.round(
                                  (roleStats.user / roleStats.total) * 100
                                )
                              : 0
                          }
                          strokeColor="#52c41a"
                          showInfo={false}
                          size="small"
                        />
                      </Card>
                    </Col>
                    <Col xs={6} sm={6}>
                      <Card size="small">
                        <Statistic
                          title={translate("userManagement.stats.agents", "Agents")}
                          value={roleStats.agent}
                          valueStyle={{
                            color: "#722ed1",
                            fontSize: isMobile ? "16px" : "24px",
                          }}
                        />
                        <Progress
                          percent={
                            roleStats.total > 0
                              ? Math.round(
                                  (roleStats.agent / roleStats.total) * 100
                                )
                              : 0
                          }
                          strokeColor="#722ed1"
                          showInfo={false}
                          size="small"
                        />
                      </Card>
                    </Col>
                  </Row>

                  {/* Users Table */}
                  <Table
                    columns={userColumns}
                    dataSource={filteredUsers}
                    rowKey="_id"
                    loading={loading}
                    locale={{
                      emptyText: translate("userManagement.table.noData", "No data")
                    }}
                    rowSelection={{
                      selectedRowKeys: bulkSelected,
                      onChange: (selectedRowKeys) =>
                        setBulkSelected(selectedRowKeys as string[]),
                    }}
                    pagination={{
                      pageSize: isMobile ? 5 : 10,
                      showSizeChanger: !isMobile,
                      showQuickJumper: !isMobile,
                      showTotal: (total, range) =>
                        t("userManagement.table.usersTotal", { range0: range[0], range1: range[1], total }) || `${range[0]}-${range[1]} of ${total} users`,
                      size: isMobile ? "small" : "default",
                      simple: isMobile,
                    }}
                    scroll={{ x: 'max-content' }}
                    size={isMobile ? "small" : "middle"}
                  />
                </Card>
              ),
            },
            {
              key: "agent-approvals",
              label: (
                <span>
                  <SafetyCertificateOutlined />
                  {translate("userManagement.tabs.agentApprovals", "Agent Approvals")}
                </span>
              ),
              children: (
                <Card>
                  <Alert
                    message={translate("userManagement.agentApprovalManagement", "Agent Approval Management")}
                    description={translate("userManagement.agentApprovalDescription", "Review and approve pending agent registrations. Agents must be approved before they can access the dashboard.")}
                    type="info"
                    showIcon
                    style={{ marginBottom: 24 }}
                  />

                  {/* Agent Approval Statistics */}
                  <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                    <Col xs={12} sm={6}>
                      <Card size="small">
                        <Statistic
                          title={translate("userManagement.stats.pendingAgents", "Pending Agents")}
                          value={
                            users?.filter(
                              (u) => u.role === "agent" && !u.isVerified
                            )?.length || 0
                          }
                          valueStyle={{
                            color: "#faad14",
                            fontSize: isMobile ? "16px" : "24px",
                          }}
                          prefix={<ClockCircleOutlined />}
                        />
                      </Card>
                    </Col>
                    <Col xs={12} sm={6}>
                      <Card size="small">
                        <Statistic
                          title={translate("userManagement.stats.approvedAgents", "Approved Agents")}
                          value={
                            users?.filter(
                              (u) => u.role === "agent" && u.isVerified
                            )?.length || 0
                          }
                          valueStyle={{
                            color: "#52c41a",
                            fontSize: isMobile ? "16px" : "24px",
                          }}
                          prefix={<CheckCircleOutlined />}
                        />
                      </Card>
                    </Col>
                    <Col xs={12} sm={6}>
                      <Card size="small">
                        <Statistic
                          title={translate("userManagement.stats.totalAgents", "Total Agents")}
                          value={
                            users?.filter((u) => u.role === "agent")?.length ||
                            0
                          }
                          valueStyle={{
                            color: "#1890ff",
                            fontSize: isMobile ? "16px" : "24px",
                          }}
                          prefix={<TeamOutlined />}
                        />
                      </Card>
                    </Col>
                    <Col xs={12} sm={6}>
                      <Card size="small">
                        <Statistic
                          title={translate("userManagement.stats.approvalRate", "Approval Rate")}
                          value={
                            users?.filter((u) => u.role === "agent")?.length > 0
                              ? Math.round(
                                  ((users?.filter(
                                    (u) => u.role === "agent" && u.isVerified
                                  )?.length || 0) /
                                    (users?.filter((u) => u.role === "agent")
                                      ?.length || 1)) *
                                    100
                                )
                              : 0
                          }
                          suffix="%"
                          valueStyle={{
                            color: "#722ed1",
                            fontSize: isMobile ? "16px" : "24px",
                          }}
                          prefix={<BarChartOutlined />}
                        />
                      </Card>
                    </Col>
                  </Row>

                  {/* Pending Agents Table */}
                  <Card
                    title={translate("userManagement.pendingAgentApprovals", "Pending Agent Approvals")}
                    extra={
                      <Space>
                        <Button
                          icon={<SafetyCertificateOutlined />}
                          type="primary"
                          onClick={() => {
                            const pendingAgents =
                              users?.filter(
                                (u) => u.role === "agent" && !u.isVerified
                              ) || [];
                            if (pendingAgents.length > 0) {
                              handleBulkVerify();
                            } else {
                              message.info(translate("userManagement.messages.noPendingAgents", "No pending agents to approve"));
                            }
                          }}
                          disabled={
                            users?.filter(
                              (u) => u.role === "agent" && !u.isVerified
                            )?.length === 0
                          }
                        >
                          {translate("userManagement.approveAllPending", "Approve All Pending")}
                        </Button>
                      </Space>
                    }
                  >
                    <Table
                      dataSource={
                        users?.filter(
                          (u) => u.role === "agent" && !u.isVerified
                        ) || []
                      }
                      columns={[
                        {
                          title: translate("userManagement.table.agent", "Agent"),
                          key: "agent",
                          render: (_, record) => (
                            <Space>
                              <Avatar icon={<UserOutlined />} />
                              <div>
                                <div>
                                  <Text strong>{record.name}</Text>
                                </div>
                                <div>
                                  <Text type="secondary">{record.email}</Text>
                                </div>
                                {record.agentId && (
                                  <div>
                                    <Text type="secondary">
                                      ID: {record.agentId}
                                    </Text>
                                  </div>
                                )}
                              </div>
                            </Space>
                          ),
                        },
                        {
                          title: translate("userManagement.table.phone", "Phone"),
                          dataIndex: "phone",
                          key: "phone",
                          render: (phone) =>
                            phone || <Text type="secondary">{translate("userManagement.notProvided", "Not provided")}</Text>,
                        },
                        {
                          title: translate("userManagement.table.registrationDate", "Registration Date"),
                          dataIndex: "createdAt",
                          key: "createdAt",
                          render: (date) => new Date(date).toLocaleDateString(),
                        },
                        {
                          title: translate("userManagement.status", "Status"),
                          key: "status",
                          render: (_, record) => (
                            <Tag color="orange" icon={<ClockCircleOutlined />}>
                              {translate("userManagement.pendingApproval", "Pending Approval")}
                            </Tag>
                          ),
                        },
                        {
                          title: translate("userManagement.table.actions", "Actions"),
                          key: "actions",
                          render: (_, record) => (
                            <Space>
                              <Button
                                type="primary"
                                size="small"
                                icon={<CheckCircleOutlined />}
                                onClick={() => handleVerifyUser(record._id)}
                              >
                                {translate("userManagement.approve", "Approve")}
                              </Button>
                              <Button
                                size="small"
                                icon={<EyeOutlined />}
                                onClick={() => handleViewUser(record)}
                              >
                                {translate("userManagement.actions.view", "View")}
                              </Button>
                            </Space>
                          ),
                        },
                      ]}
                      pagination={{
                        pageSize: isMobile ? 5 : 10,
                        showSizeChanger: !isMobile,
                        showQuickJumper: !isMobile,
                        showTotal: (total, range) =>
                          t("userManagement.table.pendingAgentsTotal", { range0: range[0], range1: range[1], total }) || `${range[0]}-${range[1]} of ${total} pending agents`,
                      size: isMobile ? "small" : "default",
                      simple: isMobile,
                    }}
                    scroll={{ x: 'max-content' }}
                    size={isMobile ? "small" : "middle"}
                  />
                  </Card>

                  {/* Approved Agents Table */}
                  <Card title={translate("userManagement.approvedAgents", "Approved Agents")} style={{ marginTop: 24 }}>
                    <Table
                      dataSource={
                        users?.filter(
                          (u) => u.role === "agent" && u.isVerified
                        ) || []
                      }
                      columns={[
                        {
                          title: translate("userManagement.table.agent", "Agent"),
                          key: "agent",
                          render: (_, record) => (
                            <Space>
                              <Avatar icon={<UserOutlined />} />
                              <div>
                                <div>
                                  <Text strong>{record.name}</Text>
                                </div>
                                <div>
                                  <Text type="secondary">{record.email}</Text>
                                </div>
                                {record.agentId && (
                                  <div>
                                    <Text type="secondary">
                                      ID: {record.agentId}
                                    </Text>
                                  </div>
                                )}
                              </div>
                            </Space>
                          ),
                        },
                        {
                          title: translate("userManagement.table.phone", "Phone"),
                          dataIndex: "phone",
                          key: "phone",
                          render: (phone) =>
                            phone || <Text type="secondary">{translate("userManagement.notProvided", "Not provided")}</Text>,
                        },
                        {
                          title: translate("userManagement.table.approvalDate", "Approval Date"),
                          dataIndex: "updatedAt",
                          key: "updatedAt",
                          render: (date) => new Date(date).toLocaleDateString(),
                        },
                        {
                          title: "Status",
                          key: "status",
                          render: (_, record) => (
                            <Tag color="green" icon={<CheckCircleOutlined />}>
                              {translate("userManagement.approved", "Approved")}
                            </Tag>
                          ),
                        },
                        {
                          title: translate("userManagement.table.actions", "Actions"),
                          key: "actions",
                          render: (_, record) => (
                            <Space>
                              <Button
                                size="small"
                                icon={<EyeOutlined />}
                                onClick={() => handleViewUser(record)}
                              >
                                {translate("userManagement.actions.view", "View")}
                              </Button>
                            </Space>
                          ),
                        },
                      ]}
                      pagination={{
                        pageSize: isMobile ? 5 : 10,
                        showSizeChanger: !isMobile,
                        showQuickJumper: !isMobile,
                        showTotal: (total, range) =>
                          t("userManagement.table.approvedAgentsTotal", { range0: range[0], range1: range[1], total }) || `${range[0]}-${range[1]} of ${total} approved agents`,
                        size: isMobile ? "small" : "default",
                      }}
                    />
                  </Card>
                </Card>
              ),
            },
            {
              key: "analytics",
              label: (
                <span>
                  <BarChartOutlined />
                  {translate("userManagement.tabs.analytics", "Analytics")}
                </span>
              ),
              children: (
                <Spin spinning={analyticsLoading}>
                  <Row gutter={[24, 24]}>
                    {/* Real-time Statistics */}
                    <Col xs={24} lg={16}>
                      <Card
                        title={translate("userManagement.analytics.realTime", "📊 Real-time User Analytics")}
                        extra={
                          <Space size="small" wrap>
                            <Select
                              size="small"
                              value={analyticsWindowMonths}
                              onChange={(value) => setAnalyticsWindowMonths(Number(value))}
                              style={{ width: isMobile ? 130 : 160 }}
                            >
                              <Option value={3}>{translate("userManagement.last3Months", "Last 3 months")}</Option>
                              <Option value={6}>{translate("userManagement.last6Months", "Last 6 months")}</Option>
                              <Option value={12}>{translate("userManagement.last12Months", "Last 12 months")}</Option>
                            </Select>
                            <Tooltip title={translate("userManagement.autoRefreshHint", "Auto refresh every 30s while this tab is open")}>
                              <Space size={6}>
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                  {translate("userManagement.live", "Live")}
                                </Text>
                                <Switch
                                  size="small"
                                  checked={analyticsAutoRefresh}
                                  onChange={(checked) => setAnalyticsAutoRefresh(checked)}
                                />
                              </Space>
                            </Tooltip>
                            <Button
                              icon={<ReloadOutlined />}
                              size="small"
                              onClick={refreshAnalytics}
                            >
                              {translate("userManagement.refresh", "Refresh")}
                            </Button>
                            {analyticsLastUpdated && (
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                {translate("userManagement.updatedAt", "Updated")}: {analyticsLastUpdated.toLocaleTimeString()}
                              </Text>
                            )}
                          </Space>
                        }
                      >
                        <Row gutter={[16, 16]}>
                          <Col xs={12} sm={6}>
                            <Card
                              size="small"
                              style={{
                                background:
                                  "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                color: "white",
                              }}
                            >
                              <Statistic
                                title={
                                  <span style={{ color: "white" }}>
                                    {translate("userManagement.analytics.totalUsers", "Total Users")}
                                  </span>
                                }
                                value={
                                  analyticsData.userActivity.totalUsers
                                }
                                valueStyle={{
                                  color: "white",
                                  fontSize: isMobile ? "18px" : "24px",
                                }}
                                prefix={<TeamOutlined />}
                              />
                            </Card>
                          </Col>
                          <Col xs={12} sm={6}>
                            <Card
                              size="small"
                              style={{
                                background:
                                  "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                                color: "white",
                              }}
                            >
                              <Statistic
                                title={
                                  <div style={{ color: "white" }}>
                                    <div>{translate("userManagement.analytics.newUsersThisMonth", "New Users (This Month)")}</div>
                                    <div style={{ fontSize: 11, opacity: 0.9 }}>
                                      {translate("userManagement.analytics.momGrowth", "MoM")}:{" "}
                                      {analyticsData.userActivity.momGrowthPercent >= 0 ? "+" : ""}
                                      {analyticsData.userActivity.momGrowthPercent}%
                                    </div>
                                  </div>
                                }
                                value={analyticsData.userActivity.newUsersThisMonth}
                                valueStyle={{
                                  color: "white",
                                  fontSize: isMobile ? "18px" : "24px",
                                }}
                                prefix={<UserAddOutlined />}
                              />
                            </Card>
                          </Col>
                          <Col xs={12} sm={6}>
                            <Card
                              size="small"
                              style={{
                                background:
                                  "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
                                color: "white",
                              }}
                            >
                              <Statistic
                                title={
                                  <span style={{ color: "white" }}>
                                    {translate("userManagement.analytics.activeUsers30d", "Active Users (30d)")}
                                  </span>
                                }
                                value={analyticsData.userActivity.activeUsers}
                                valueStyle={{
                                  color: "white",
                                  fontSize: isMobile ? "18px" : "24px",
                                }}
                                prefix={<BarChartOutlined />}
                              />
                            </Card>
                          </Col>
                          <Col xs={12} sm={6}>
                            <Card
                              size="small"
                              style={{
                                background:
                                  "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
                                color: "white",
                              }}
                            >
                              <Statistic
                                title={
                                  <span style={{ color: "white" }}>
                                    {translate("userManagement.analytics.verifiedUsers", "Verified Users")}
                                  </span>
                                }
                                value={
                                  analyticsData.userActivity.verifiedUsers
                                }
                                suffix={`(${analyticsData.userActivity.verificationRate}%)`}
                                valueStyle={{
                                  color: "white",
                                  fontSize: isMobile ? "18px" : "24px",
                                }}
                                prefix={<SafetyCertificateOutlined />}
                              />
                            </Card>
                          </Col>
                        </Row>
                        <Divider style={{ margin: "12px 0" }} />
                        <Row gutter={[16, 8]}>
                          <Col xs={24} md={12}>
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              {translate("userManagement.analytics.avgPerMonth", "Avg/Month")}:{" "}
                              <Text strong>{analyticsData.userActivity.avgUsersPerMonth}</Text>
                            </Text>
                          </Col>
                          <Col xs={24} md={12} style={{ textAlign: isMobile ? "left" : "right" }}>
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              {translate("userManagement.analytics.excludesDeleted", "Analytics excludes deleted users")}
                            </Text>
                          </Col>
                        </Row>
                      </Card>
                    </Col>

                    {/* User Growth Chart */}
                    <Col xs={24} lg={8}>
                      <Card
                        title={translate("userManagement.analytics.userGrowth", `📈 User Growth (Last ${analyticsWindowMonths} Months)`)}
                        extra={
                          <Tag color="blue" style={{ borderRadius: 999, padding: "2px 10px" }}>
                            {translate("userManagement.analytics.window", "Window")}: {analyticsWindowMonths}m
                          </Tag>
                        }
                      >
                        <div style={{ height: 240 }}>
                          {analyticsData.monthlyGrowth.length > 0 ? (
                            <>
                              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                                <Text type="secondary">{translate("userManagement.current", "Current")}: <Text strong>
                                  {analyticsData.userActivity.newUsersThisMonth}
                                </Text></Text>
                                <Text type="secondary">{translate("userManagement.users", "users")}</Text>
                              </div>
                              <ResponsiveContainer width="100%" height="85%">
                                <AreaChart data={analyticsData.monthlyGrowth} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                  <defs>
                                    <linearGradient id="userGrowthFill" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.45} />
                                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0.05} />
                                    </linearGradient>
                                  </defs>
                                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                                  <RechartsTooltip
                                    formatter={(value: any) => [value, translate("userManagement.users", "users")]}
                                  />
                                  <Area
                                    type="monotone"
                                    dataKey="users"
                                    stroke="#22c55e"
                                    strokeWidth={2}
                                    fill="url(#userGrowthFill)"
                                    activeDot={{ r: 5 }}
                                  />
                                </AreaChart>
                              </ResponsiveContainer>
                              <div style={{ marginTop: 8 }}>
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                  {translate("userManagement.analytics.range", "Range")}: {analyticsData.monthlyGrowth[0]?.month} → {analyticsData.monthlyGrowth[analyticsData.monthlyGrowth.length - 1]?.month}
                                </Text>
                              </div>
                            </>
                          ) : (
                            <div
                              style={{
                                height: "100%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <Text type="secondary">{translate("userManagement.table.noData", "No data")}</Text>
                            </div>
                          )}
                        </div>
                      </Card>
                    </Col>

                    {/* Recent Users */}
                    <Col xs={24} lg={12}>
                      <Card
                        title={translate("userManagement.analytics.recentUsers", "🆕 Recent Users")}
                        extra={
                          <Button type="link" size="small">
                            {translate("userManagement.viewAll", "View All")}
                          </Button>
                        }
                      >
                        <List
                          dataSource={analyticsData.topUsers}
                          renderItem={(user) => (
                            <List.Item>
                              <List.Item.Meta
                                avatar={
                                  <Avatar
                                    icon={<UserOutlined />}
                                    style={{
                                      backgroundColor: user.isVerified
                                        ? "#52c41a"
                                        : "#faad14",
                                    }}
                                  />
                                }
                                title={
                                  <div
                                    style={{
                                      display: "flex",
                                      justifyContent: "space-between",
                                      alignItems: "center",
                                    }}
                                  >
                                    <span>{user.name}</span>
                                    <Tag
                                      color={
                                        user.role === "admin"
                                          ? "red"
                                          : user.role === "company"
                                          ? "blue"
                                          : "green"
                                      }
                                    >
                                      {user.role?.toUpperCase() || "USER"}
                                    </Tag>
                                  </div>
                                }
                                description={
                                  <div>
                                    <div>{user.email}</div>
                                    <Text
                                      type="secondary"
                                      style={{ fontSize: "12px" }}
                                    >
                                      {translate("userManagement.joinedDaysAgo", `Joined ${user.daysSinceCreated} days ago`)}
                                    </Text>
                                  </div>
                                }
                              />
                            </List.Item>
                          )}
                        />
                      </Card>
                    </Col>

                    {/* User Activity Timeline */}
                    <Col xs={24} lg={12}>
                      <Card
                        title={translate("userManagement.analytics.recentActivity", "⏰ Recent Activity")}
                        extra={
                          <Button type="link" size="small">
                            {translate("userManagement.viewAll", "View All")}
                          </Button>
                        }
                      >
                        <Timeline>
                          {analyticsData.recentActivity
                            .slice(0, 5)
                            .map((user, index) => (
                              <Timeline.Item
                                key={user._id}
                                color={user.isVerified ? "green" : "orange"}
                                dot={
                                  user.role === "admin" ? (
                                    <UserOutlined
                                      style={{ color: "#ff4d4f" }}
                                    />
                                  ) : (
                                    <UserOutlined />
                                  )
                                }
                              >
                                <div>
                                  <Text strong>{user.name}</Text>
                                  <br />
                                  <Text
                                    type="secondary"
                                    style={{ fontSize: "12px" }}
                                  >
                                    {user.role} •{" "}
                                    {new Date(
                                      user.updatedAt
                                    ).toLocaleDateString()}
                                  </Text>
                                </div>
                              </Timeline.Item>
                            ))}
                        </Timeline>
                      </Card>
                    </Col>

                    {/* Role Distribution */}
                    <Col xs={24}>
                      <Card
                        title={translate("userManagement.analytics.roleDistribution", "👥 Role Distribution")}
                        extra={
                          <Space>
                            <Tag color="red">{translate("userManagement.roles.admin", "Admin")}: {roleStats.admin}</Tag>
                            <Tag color="blue">{translate("userManagement.roles.company", "Company")}: {roleStats.company}</Tag>
                            <Tag color="green">{translate("userManagement.roles.user", "User")}: {roleStats.user}</Tag>
                          </Space>
                        }
                      >
                        <Row gutter={[16, 16]}>
                          <Col xs={8}>
                            <Card size="small" style={{ textAlign: "center" }}>
                              <Progress
                                type="circle"
                                percent={
                                  roleStats.total > 0
                                    ? Math.round(
                                        (roleStats.admin / roleStats.total) *
                                          100
                                      )
                                    : 0
                                }
                                strokeColor="#ff4d4f"
                                format={() => roleStats.admin}
                              />
                              <div style={{ marginTop: 8 }}>
                                <Text strong>{translate("userManagement.stats.admins", "Admins")}</Text>
                              </div>
                            </Card>
                          </Col>
                          <Col xs={8}>
                            <Card size="small" style={{ textAlign: "center" }}>
                              <Progress
                                type="circle"
                                percent={
                                  roleStats.total > 0
                                    ? Math.round(
                                        (roleStats.company / roleStats.total) *
                                          100
                                      )
                                    : 0
                                }
                                strokeColor="#1890ff"
                                format={() => roleStats.company}
                              />
                              <div style={{ marginTop: 8 }}>
                                <Text strong>{translate("userManagement.stats.companies", "Companies")}</Text>
                              </div>
                            </Card>
                          </Col>
                          <Col xs={8}>
                            <Card size="small" style={{ textAlign: "center" }}>
                              <Progress
                                type="circle"
                                percent={
                                  roleStats.total > 0
                                    ? Math.round(
                                        (roleStats.user / roleStats.total) * 100
                                      )
                                    : 0
                                }
                                strokeColor="#52c41a"
                                format={() => roleStats.user}
                              />
                              <div style={{ marginTop: 8 }}>
                                <Text strong>{translate("userManagement.stats.users", "Users")}</Text>
                              </div>
                            </Card>
                          </Col>
                        </Row>
                      </Card>
                    </Col>
                  </Row>
                </Spin>
              ),
            },
          ]}
        />

        {/* User Detail Modal */}
        <Modal
          title={isCreating ? translate("userManagement.createUser", "Create New User") : translate("userManagement.editUser", "Edit User")}
          open={userModalVisible}
          onCancel={() => {
            setUserModalVisible(false);
            setIsCreating(false);
            editForm.resetFields();
            createForm.resetFields();
            setSelectedUser(null);
          }}
          footer={null}
          width={isMobile ? '95vw' : 800}
          styles={{
            body: {
              padding: isMobile ? '16px' : '24px'
            }
          }}
        >
          {isCreating ? (
            <Form form={createForm} layout="vertical" onFinish={handleCreateUser}>
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label={translate("userManagement.form.name", "Name")}
                    name="name"
                    rules={[
                      { required: true, message: translate("userManagement.form.nameRequired", "Please enter user name") },
                    ]}
                  >
                    <Input placeholder={translate("userManagement.form.namePlaceholder", "Enter user name")} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label={translate("userManagement.form.email", "Email")}
                    name="email"
                    rules={[
                      { required: true, message: translate("userManagement.form.emailRequired", "Please enter email") },
                      { type: "email", message: translate("userManagement.form.emailInvalid", "Please enter a valid email") },
                    ]}
                  >
                    <Input placeholder={translate("userManagement.form.emailPlaceholder", "Enter email address")} size={isMobile ? "middle" : "large"} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label={translate("userManagement.form.password", "Password")}
                    name="password"
                    rules={[
                      { required: true, message: translate("userManagement.form.passwordRequired", "Please enter password") },
                      { min: 6, message: translate("userManagement.form.passwordMinLength", "Password must be at least 6 characters") },
                    ]}
                  >
                    <Input.Password placeholder={translate("userManagement.form.passwordPlaceholder", "Enter password")} size={isMobile ? "middle" : "large"} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label={translate("userManagement.form.role", "Role")}
                    name="role"
                    rules={[
                      { required: true, message: translate("userManagement.form.roleRequired", "Please select a role") },
                    ]}
                  >
                    <Select placeholder={translate("userManagement.form.selectRole", "Select role")} size={isMobile ? "middle" : "large"}>
                      <Option value="admin">{translate("userManagement.roles.admin", "Admin")}</Option>
                      <Option value="marketing">{translate("userManagement.roles.marketing", "Marketing")}</Option>
                      <Option value="company">{translate("userManagement.roles.company", "Company")}</Option>
                      <Option value="user">{translate("userManagement.roles.user", "User")}</Option>
                      <Option value="agent">{translate("userManagement.roles.agent", "Agent")}</Option>
                      <Option value="furniture_vendor">{translate("userManagement.roles.furnitureVendor", "Furniture Vendor")}</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label={translate("userManagement.form.phone", "Phone Number")}
                    name="phone"
                  >
                    <Input placeholder={translate("userManagement.form.phonePlaceholder", "Optional")} size={isMobile ? "middle" : "large"} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label={translate("userManagement.form.visaType", "Visa Type")}
                    name="visaType"
                  >
                    <Input placeholder={translate("userManagement.form.visaTypePlaceholder", "Optional")} size={isMobile ? "middle" : "large"} />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item
                    name="isVerified"
                    valuePropName="checked"
                  >
                    <Switch checkedChildren={translate("userManagement.form.verified", "Verified")} unCheckedChildren={translate("userManagement.form.unverified", "Unverified")} />
                    <Text type="secondary" style={{ marginLeft: 8 }}>
                      {translate("userManagement.form.autoVerify", "Auto-verify user account")}
                    </Text>
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item>
                <Space direction={isMobile ? "vertical" : "horizontal"} style={{ width: "100%" }}>
                  <Button type="primary" htmlType="submit" loading={isSubmitting} block={isMobile} size={isMobile ? "middle" : "large"}>
                    {translate("userManagement.createUser", "Create User")}
                  </Button>
                  <Button onClick={() => {
                    setUserModalVisible(false);
                    setIsCreating(false);
                    createForm.resetFields();
                  }} block={isMobile} size={isMobile ? "middle" : "large"}>
                    {translate("userManagement.cancel", "Cancel")}
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          ) : selectedUser ? (
            <Form form={editForm} layout="vertical" onFinish={handleUpdateUser}>
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label={translate("userManagement.form.name", "Name")}
                    name="name"
                    rules={[
                      { required: true, message: translate("userManagement.form.nameRequired", "Please enter user name") },
                    ]}
                  >
                    <Input size={isMobile ? "middle" : "large"} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label={translate("userManagement.form.email", "Email")}
                    name="email"
                    rules={[
                      { required: true, message: translate("userManagement.form.emailRequired", "Please enter email") },
                      { type: "email", message: translate("userManagement.form.emailInvalid", "Please enter a valid email") },
                    ]}
                  >
                    <Input size={isMobile ? "middle" : "large"} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label={translate("userManagement.form.role", "Role")}
                    name="role"
                    rules={[
                      { required: true, message: translate("userManagement.form.roleRequired", "Please select a role") },
                    ]}
                  >
                    <Select size={isMobile ? "middle" : "large"}>
                      <Option value="admin">{translate("userManagement.roles.admin", "Admin")}</Option>
                      <Option value="marketing">{translate("userManagement.roles.marketing", "Marketing")}</Option>
                      <Option value="company">{translate("userManagement.roles.company", "Company")}</Option>
                      <Option value="user">{translate("userManagement.roles.user", "User")}</Option>
                      <Option value="agent">{translate("userManagement.roles.agent", "Agent")}</Option>
                      <Option value="furniture_vendor">{translate("userManagement.roles.furnitureVendor", "Furniture Vendor")}</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item label={translate("userManagement.form.visaType", "Visa Type")} name="visaType">
                    <Input placeholder={translate("userManagement.form.visaTypePlaceholder", "Optional")} size={isMobile ? "middle" : "large"} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item label={translate("userManagement.form.phone", "Phone Number")} name="phone">
                    <Input placeholder={translate("userManagement.form.phonePlaceholder", "Optional")} size={isMobile ? "middle" : "large"} />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item>
                <Space direction={isMobile ? "vertical" : "horizontal"} style={{ width: "100%" }}>
                  <Button type="primary" htmlType="submit" loading={isSubmitting} block={isMobile} size={isMobile ? "middle" : "large"}>
                    {translate("userManagement.saveChanges", "Save Changes")}
                  </Button>
                  <Button onClick={() => {
                    setUserModalVisible(false);
                    setIsCreating(false);
                    editForm.resetFields();
                    setSelectedUser(null);
                  }} block={isMobile} size={isMobile ? "middle" : "large"}>
                    {translate("userManagement.cancel", "Cancel")}
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          ) : null}
        </Modal>

        {/* User Detail Drawer */}
        <Drawer
          title={translate("userManagement.userDetails", "User Details")}
          placement="right"
          width={600}
          open={userDrawerVisible}
          onClose={() => setUserDrawerVisible(false)}
        >
          {selectedUser && (
            <div>
              <Card size="small" style={{ marginBottom: 16 }}>
                <Row gutter={[16, 16]}>
                  <Col xs={24} sm={8}>
                    <div style={{ textAlign: isMobile ? 'center' : 'left' }}>
                      <Avatar size={isMobile ? 64 : 80} icon={<UserOutlined />} />
                    </div>
                  </Col>
                  <Col xs={24} sm={16}>
                    <Title level={4} style={{ fontSize: isMobile ? '18px' : '20px', textAlign: isMobile ? 'center' : 'left' }}>
                      {selectedUser?.name || translate("userManagement.unknown", "Unknown")}
                    </Title>
                    <Text type="secondary" style={{ fontSize: isMobile ? '12px' : '14px', display: 'block', textAlign: isMobile ? 'center' : 'left' }}>
                      {selectedUser?.email || translate("userManagement.noEmail", "No email")}
                    </Text>
                    <br />
                    <Space style={{ marginTop: 8, justifyContent: isMobile ? 'center' : 'flex-start', width: '100%' }} wrap>
                      <Tag
                        color={
                          selectedUser?.role === "admin"
                            ? "red"
                            : selectedUser?.role === "company"
                            ? "blue"
                            : selectedUser?.role === "agent"
                            ? "purple"
                            : "green"
                        }
                        style={{ fontSize: isMobile ? '11px' : '12px' }}
                      >
                        {translate(`userManagement.roles.${selectedUser?.role}`, selectedUser?.role?.toUpperCase() || "USER")}
                      </Tag>
                      <Tag color={selectedUser?.isVerified ? "green" : "red"} style={{ fontSize: isMobile ? '11px' : '12px' }}>
                        {selectedUser?.isVerified ? translate("userManagement.verified", "Verified") : translate("userManagement.unverified", "Unverified")}
                      </Tag>
                    </Space>
                  </Col>
                </Row>
              </Card>

              <Card size="small" style={{ marginBottom: 16 }}>
                <Title level={5} style={{ fontSize: isMobile ? '14px' : '16px' }}>{translate("userManagement.contactInformation", "Contact Information")}</Title>
                <Space direction="vertical" style={{ width: "100%" }} size={isMobile ? "small" : "middle"}>
                  <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>
                    <MailOutlined /> {selectedUser?.email || translate("userManagement.noEmail", "No email")}
                  </Text>
                  {selectedUser?.phone && (
                    <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>
                      <PhoneOutlined /> {selectedUser.phone}
                    </Text>
                  )}
                  <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>
                    <CalendarOutlined /> {translate("userManagement.memberSince", "Member since")}{" "}
                    {selectedUser?.createdAt
                      ? new Date(selectedUser.createdAt).toLocaleDateString()
                      : translate("userManagement.unknown", "Unknown")}
                  </Text>
                </Space>
              </Card>

              <Card size="small" style={{ marginBottom: 16 }}>
                <Title level={5} style={{ fontSize: isMobile ? '14px' : '16px' }}>{translate("userManagement.accountInformation", "Account Information")}</Title>
                <Row gutter={[16, 16]}>
                  <Col xs={24} sm={12}>
                    <Statistic
                      title={translate("userManagement.accountCreated", "Account Created")}
                      value={
                        selectedUser?.createdAt
                          ? new Date(
                              selectedUser.createdAt
                            ).toLocaleDateString()
                          : translate("userManagement.unknown", "Unknown")
                      }
                      prefix={<CalendarOutlined />}
                      valueStyle={{ fontSize: isMobile ? '14px' : '16px' }}
                    />
                  </Col>
                  <Col xs={24} sm={12}>
                    <Statistic
                      title={translate("userManagement.lastUpdated", "Last Updated")}
                      value={
                        selectedUser?.updatedAt
                          ? new Date(
                              selectedUser.updatedAt
                            ).toLocaleDateString()
                          : translate("userManagement.unknown", "Unknown")
                      }
                      prefix={<CalendarOutlined />}
                      valueStyle={{ fontSize: isMobile ? '14px' : '16px' }}
                    />
                  </Col>
                </Row>
              </Card>

              <Card size="small" style={{ marginBottom: 16 }}>
                <Title level={5} style={{ fontSize: isMobile ? '14px' : '16px' }}>{translate("userManagement.userDetails", "User Details")}</Title>
                <Space direction="vertical" style={{ width: "100%" }} size={isMobile ? "small" : "middle"}>
                  <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>
                    {translate("userManagement.role", "Role")}: {translate(`userManagement.roles.${selectedUser?.role}`, selectedUser?.role?.toUpperCase() || "USER")}
                  </Text>
                  <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>{translate("userManagement.email", "Email")}: {selectedUser?.email || translate("userManagement.noEmail", "No email")}</Text>
                  {selectedUser?.phone && (
                    <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>{translate("userManagement.phone", "Phone")}: {selectedUser.phone}</Text>
                  )}
                  {selectedUser?.visaType && (
                    <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>{translate("userManagement.visaType", "Visa Type")}: {selectedUser.visaType}</Text>
                  )}
                  <Text style={{ fontSize: isMobile ? '12px' : '14px' }}>
                    {translate("userManagement.verification", "Verification")}:{" "}
                    {selectedUser?.isVerified ? translate("userManagement.verified", "Verified") : translate("userManagement.unverified", "Unverified")}
                  </Text>
                </Space>
              </Card>

              {/* Agent Clients Section - Only show if viewing an agent */}
              {selectedUser?.role === 'agent' && (
                <Card 
                  size="small" 
                  style={{ marginBottom: 16 }}
                  title={
                    <Space>
                      <TeamOutlined />
                      <span>{translate("userManagement.clientsCreatedByAgent", "Clients Created by Agent")}</span>
                      <Badge count={agentClients.length} showZero />
                    </Space>
                  }
                  extra={
                    <Button
                      type="link"
                      size="small"
                      onClick={() => {
                        // Navigate to agent dashboard view (if route exists)
                        // Or open agent dashboard in new tab
                        const agentDashboardUrl = `/agent-dashboard?agentId=${selectedUser._id}`;
                        window.open(agentDashboardUrl, '_blank');
                      }}
                    >
                      {translate("userManagement.viewAgentDashboard", "View Agent Dashboard")}
                    </Button>
                  }
                >
                  {loadingAgentClients ? (
                    <Spin tip={translate("userManagement.loadingClients", "Loading clients...")} />
                  ) : agentClients.length > 0 ? (
                    <List
                      size="small"
                      dataSource={agentClients}
                      renderItem={(client) => (
                        <List.Item>
                          <List.Item.Meta
                            avatar={<Avatar icon={<UserOutlined />} />}
                            title={
                              <Space>
                                <Text strong>{client.name}</Text>
                                {client.isVerified && (
                                  <Tag color="green" icon={<CheckCircleOutlined />}>
                                    {translate("userManagement.verified", "Verified")}
                                  </Tag>
                                )}
                              </Space>
                            }
                            description={
                              <Space direction="vertical" size={0}>
                                <Text type="secondary" style={{ fontSize: '12px' }}>
                                  {client.email}
                                </Text>
                                {client.phone && (
                                  <Text type="secondary" style={{ fontSize: '12px' }}>
                                    {client.phone}
                                  </Text>
                                )}
                                {client.visaType && (
                                  <Tag>{client.visaType}</Tag>
                                )}
                              </Space>
                            }
                          />
                          <Button
                            type="link"
                            size="small"
                            icon={<EyeOutlined />}
                            onClick={() => {
                              // Find and view this client user
                              const clientUser = users.find(u => u._id === client._id);
                              if (clientUser) {
                                handleViewUser(clientUser);
                              }
                            }}
                          >
                            {translate("userManagement.actions.view", "View")}
                          </Button>
                        </List.Item>
                      )}
                    />
                  ) : (
                    <Text type="secondary">{translate("userManagement.noClientsCreated", "No clients created by this agent yet.")}</Text>
                  )}
                </Card>
              )}

              <Card size="small">
                <Title level={5} style={{ fontSize: isMobile ? '14px' : '16px' }}>{translate("userManagement.quickActions", "Quick Actions")}</Title>
                <Space direction="vertical" style={{ width: "100%" }} size={isMobile ? "small" : "middle"}>
                  <Button icon={<MailOutlined />} block size={isMobile ? "small" : "middle"}>
                    {translate("userManagement.sendEmail", "Send Email")}
                  </Button>
                  <Button icon={<SettingOutlined />} block size={isMobile ? "small" : "middle"}>
                    {translate("userManagement.resetPassword", "Reset Password")}
                  </Button>
                  <Button icon={<KeyOutlined />} block size={isMobile ? "small" : "middle"}>
                    {translate("userManagement.managePermissions", "Manage Permissions")}
                  </Button>
                  {selectedUser?.role === 'agent' && (
                    <Button
                      icon={<TeamOutlined />}
                      block
                      size={isMobile ? "small" : "middle"}
                      onClick={() => {
                        // Navigate to agent dashboard
                        navigate(`/agent-dashboard`);
                      }}
                    >
                      {translate("userManagement.viewAgentDashboard", "View Agent Dashboard")}
                    </Button>
                  )}
                  {!selectedUser?.isVerified && (
                    <Button
                      icon={<SafetyCertificateOutlined />}
                      block
                      type="primary"
                      size={isMobile ? "small" : "middle"}
                      onClick={() => {
                        handleVerifyUser(selectedUser?._id || "");
                        setUserDrawerVisible(false);
                      }}
                    >
                      {translate("userManagement.verifyAccount", "Verify Account")}
                    </Button>
                  )}
                </Space>
              </Card>
            </div>
          )}
        </Drawer>
      </Content>
    </Layout>
  );
};

export default UserManagementDashboard;
