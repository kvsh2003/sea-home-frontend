import React, { useState } from 'react';
import './SeamailPage.css';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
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
  message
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
  DownloadOutlined
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';

const { Header, Sider, Content } = Layout;
const { Text, Title } = Typography;
const { Search } = Input;
const { TextArea } = Input;
const { TabPane } = Tabs;

type MailSection = 'inbox' | 'compose' | 'sent' | 'drafts' | 'spam' | 'trash';
type InboxCategory = 'primary' | 'social' | 'promotions' | 'updates' | 'forums';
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
  const { user } = useAuth();
  const [selectedSection, setSelectedSection] = useState<MailSection>('inbox');
  const [selectedCategory, setSelectedCategory] = useState<InboxCategory | null>('primary');
  const [selectedOrganization, setSelectedOrganization] = useState<OrganizationTool | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuVisible, setMobileMenuVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [composeDrawerVisible, setComposeDrawerVisible] = useState(false);
  const [composeForm] = Form.useForm();

  // Mock email data - replace with actual API calls
  const [emails, setEmails] = useState<Email[]>([
    {
      id: '1',
      from: 'SeaHome Admin',
      fromEmail: 'admin@seahomenet.com',
      to: user?.name || 'User',
      toEmail: user?.seahomeEmail || user?.email || 'user@seahomenet.com',
      subject: 'Welcome to Seamail',
      preview: 'Thank you for using Seamail. This is your email management system...',
      body: `Dear ${user?.name || 'User'},

Welcome to Seamail! We're excited to have you on board.

Seamail is your comprehensive email management system that allows you to:
- Send and receive emails securely
- Organize your emails with categories and labels
- Manage your inbox efficiently
- Access your emails from anywhere

This email system is fully integrated with your SeaHome account, making it easy to communicate with agents, companies, and other users.

If you have any questions or need assistance, please don't hesitate to reach out to our support team.

Best regards,
SeaHome Team`,
      date: '2024-01-15',
      read: false,
      starred: false,
      important: true,
      category: 'primary',
      attachments: [
        { name: 'Welcome_Guide.pdf', size: 1024000, type: 'application/pdf' }
      ]
    },
    {
      id: '2',
      from: 'Property Updates',
      fromEmail: 'updates@seahomenet.com',
      to: user?.name || 'User',
      toEmail: user?.seahomeEmail || user?.email || 'user@seahomenet.com',
      subject: 'New Property Available',
      preview: 'A new property matching your criteria has been added...',
      body: `Hello ${user?.name || 'User'},

We have great news! A new property that matches your search criteria has just been added to our database.

Property Details:
- Location: Tokyo, Shibuya
- Type: Apartment
- Size: 50㎡
- Rent: ¥150,000/month
- Available: Immediately

You can view the full details and schedule a viewing by logging into your account.

Don't miss out on this opportunity!

Best regards,
Property Updates Team`,
      date: '2024-01-14',
      read: true,
      starred: true,
      important: false,
      category: 'updates'
    }
  ]);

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
      key: 'compose',
      icon: <EditOutlined />,
      label: 'Compose'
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
      key: 'primary',
      icon: <MailOutlined />,
      label: 'Primary'
    },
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
    if (key === 'compose') {
      setComposeDrawerVisible(true);
      composeForm.resetFields();
      return;
    }
    if (['inbox', 'sent', 'drafts', 'spam', 'trash'].includes(key)) {
      setSelectedSection(key as MailSection);
      setSelectedCategory(null);
      setSelectedOrganization(null);
    } else if (['primary', 'social', 'promotions', 'updates', 'forums'].includes(key)) {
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
    if (selectedSection === 'inbox' && selectedCategory) {
      return email.category === selectedCategory;
    }
    if (selectedOrganization === 'starred') {
      return email.starred;
    }
    if (selectedOrganization === 'important') {
      return email.important;
    }
    if (searchQuery) {
      return email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
             email.preview.toLowerCase().includes(searchQuery.toLowerCase()) ||
             email.from.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });

  const handleComposeSubmit = async (values: any) => {
    try {
      // TODO: Implement actual email sending API call
      console.log('Composing email:', values);
      message.success('Email sent successfully!');
      composeForm.resetFields();
      setComposeDrawerVisible(false);
    } catch (error) {
      message.error('Failed to send email. Please try again.');
    }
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
          renderItem={(email) => (
            <List.Item
              style={{
                padding: '16px',
                borderBottom: '1px solid #f0f0f0',
                cursor: 'pointer',
                backgroundColor: email.read ? '#fff' : '#f6f8fa'
              }}
              onClick={() => {
                // Mark as read
                setEmails(emails.map(e => e.id === email.id ? { ...e, read: true } : e));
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
          {user?.seahomeEmail && (
            <Tag color="blue">{user.seahomeEmail}</Tag>
          )}
        </Space>
        <Space>
          <Button
            type="text"
            icon={<ReloadOutlined />}
            onClick={() => message.info('Refreshing emails...')}
          />
          <Button
            type="text"
            icon={<SettingOutlined />}
            onClick={() => message.info('Settings coming soon')}
          />
          <Button
            type="text"
            onClick={() => navigate('/user-dashboard')}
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
          {selectedEmail ? (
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
                      renderItem={(attachment) => (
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
                              <div style={{ fontWeight: 500 }}>{attachment.name}</div>
                              <div style={{ fontSize: '12px', color: '#666' }}>
                                {(attachment.size / 1024).toFixed(2)} KB • {attachment.type}
                              </div>
                            </div>
                          </Space>
                          <Button
                            type="link"
                            icon={<DownloadOutlined />}
                            onClick={() => message.info('Download functionality coming soon')}
                          >
                            Download
                          </Button>
                        </List.Item>
                      )}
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
          <Space>
            <EditOutlined />
            <span>Compose Email</span>
          </Space>
        }
        placement="bottom"
        onClose={() => {
          setComposeDrawerVisible(false);
          composeForm.resetFields();
        }}
        open={composeDrawerVisible}
        height={isMobile ? '400px' : '500px'}
        width={isMobile ? '100%' : 600}
        style={{ 
          position: 'fixed',
          right: isMobile ? 0 : 20,
          bottom: 0,
          left: isMobile ? 0 : 'auto',
          maxWidth: isMobile ? '100%' : '600px'
        }}
        bodyStyle={{
          overflow: 'auto',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
        extra={
          <Space>
            <Button onClick={() => {
              setComposeDrawerVisible(false);
              composeForm.resetFields();
            }}>
              Cancel
            </Button>
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={() => composeForm.submit()}
            >
              Send
            </Button>
          </Space>
        }
      >
        <Form
          form={composeForm}
          layout="vertical"
          onFinish={handleComposeSubmit}
        >
          <Form.Item
            label="To"
            name="to"
            rules={[{ required: true, message: 'Please enter recipient email' }]}
          >
            <Input placeholder="Recipient email address" />
          </Form.Item>

          <Form.Item
            label="Cc"
            name="cc"
          >
            <Input placeholder="Cc email addresses (optional)" />
          </Form.Item>

          <Form.Item
            label="Bcc"
            name="bcc"
          >
            <Input placeholder="Bcc email addresses (optional)" />
          </Form.Item>

          <Form.Item
            label="Subject"
            name="subject"
            rules={[{ required: true, message: 'Please enter subject' }]}
          >
            <Input placeholder="Email subject" />
          </Form.Item>

          <Form.Item
            label="Message"
            name="message"
            rules={[{ required: true, message: 'Please enter message' }]}
          >
            <TextArea
              rows={15}
              placeholder="Write your message here..."
              style={{ resize: 'none' }}
            />
          </Form.Item>

          <Form.Item label="Attachments">
            <Button icon={<FileTextOutlined />} onClick={() => message.info('Attachment feature coming soon')}>
              Add Attachment
            </Button>
          </Form.Item>
        </Form>
      </Drawer>
    </Layout>
  );
};

export default SeamailPage;

