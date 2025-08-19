import React, { useEffect, useState } from 'react';
import { Card, Typography, Form, Input, Button, Row, Col, Divider, Space, message, Tag, Grid, Alert } from 'antd';
import userService from '../services/userService';
import { useAuth } from '../contexts/AuthContext';

const { Title, Paragraph, Text } = Typography;

const AdminSettingsPage: React.FC = () => {
  const { user } = useAuth();
  const [profileForm] = Form.useForm();
  const [passwordForm] = Form.useForm();
  const [emailForm] = Form.useForm();
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);
  const [loadingSeahomeEmail, setLoadingSeahomeEmail] = useState(false);
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;

  useEffect(() => {
    if (user) {
      profileForm.setFieldsValue({ name: user.name, phone: user.phone });
    }
  }, [user, profileForm]);

  const handleUpdateProfile = async (values: any) => {
    setLoadingProfile(true);
    try {
      const res = await userService.updateAdminProfile({ name: values.name, phone: values.phone });
      if (res?.success) {
        message.success('Profile updated');
      } else {
        message.error(res?.message || 'Failed to update profile');
      }
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleChangePassword = async (values: any) => {
    setLoadingPassword(true);
    try {
      const res = await userService.changeAdminPassword(values.currentPassword, values.newPassword);
      if (res?.success) {
        message.success('Password changed');
        passwordForm.resetFields();
      } else {
        message.error(res?.message || 'Failed to change password');
      }
    } finally {
      setLoadingPassword(false);
    }
  };

  const handleCreateSeahomeEmail = async (values: any) => {
    if (!user?.id) {
      message.error('User not loaded');
      return;
    }
    setLoadingSeahomeEmail(true);
    try {
      const localPart = values.localPart.toLowerCase().replace(/[^a-z0-9._-]/g, '');
      const res = await userService.createSeahomeEmail(user.id, localPart);
      if (res?.success) {
        message.success(`Seahome email created: ${res.email}`);
      } else {
        message.error(res?.message || 'Failed to create Seahome email');
      }
    } finally {
      setLoadingSeahomeEmail(false);
    }
  };

  return (
    <div style={{ background: '#f7f9fc', minHeight: '100vh', padding: '24px 0' }}>
      <div className="page-container" style={{ padding: '0 20px' }}>
        <Title level={2} style={{ marginBottom: 8 }}>Admin Settings</Title>
        <Paragraph type="secondary" style={{ marginBottom: 24 }}>
          Manage your profile, security, and Seahome email provisioning.
        </Paragraph>

        <Row gutter={[isMobile ? 16 : 24, isMobile ? 16 : 24]}> 
          <Col xs={24} lg={12}>
            <Card style={{ borderRadius: 12 }} title="Profile">
              <Form layout="vertical" form={profileForm} onFinish={handleUpdateProfile}>
                <Form.Item label="Full Name" name="name" rules={[{ required: true, message: 'Enter your name' }]}>
                  <Input placeholder="Your Name" />
                </Form.Item>
                <Form.Item label="Phone" name="phone">
                  <Input placeholder="+81-..." />
                </Form.Item>
                <Button type="primary" htmlType="submit" loading={loadingProfile}>Save Changes</Button>
              </Form>
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card style={{ borderRadius: 12 }} title="Security">
              <Form layout="vertical" form={passwordForm} onFinish={handleChangePassword}>
                <Form.Item label="Current Password" name="currentPassword" rules={[{ required: true }]}>
                  <Input.Password placeholder="Current password" />
                </Form.Item>
                <Form.Item label="New Password" name="newPassword" rules={[{ required: true, min: 8, pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+/, message: '8+ chars, with upper, lower, number' }]}>
                  <Input.Password placeholder="New password" />
                </Form.Item>
                <Button type="primary" htmlType="submit" loading={loadingPassword}>Change Password</Button>
              </Form>
            </Card>
          </Col>
        </Row>

        <Divider />

        <Row gutter={[isMobile ? 16 : 24, isMobile ? 16 : 24]}> 
          <Col xs={24} lg={12}>
            <Card style={{ borderRadius: 12 }} title="Seahome Email Provisioning">
              <Alert type="warning" showIcon style={{ marginBottom: 12 }} message="Admins must use a Seahome email for official communications." />
              <Paragraph>
                Create your official Seahome email. Choose a local part; domain is fixed to <Text code>@seahomenet.com</Text>.
              </Paragraph>
              <Form layout="vertical" form={emailForm} onFinish={handleCreateSeahomeEmail}>
                <Form.Item label="Local Part" name="localPart" rules={[{ required: true, message: 'Enter email local part' }, { pattern: /^[a-z0-9._-]{3,30}$/, message: '3-30 chars: lowercase letters, numbers, dot, underscore, hyphen' }]}>
                  <Input addonAfter="@seahomenet.com" placeholder="first.last" />
                </Form.Item>
                <Space>
                  <Button type="primary" htmlType="submit" loading={loadingSeahomeEmail}>Create Email</Button>
                  <Tag color="blue">Admins & users will have Seahome emails</Tag>
                </Space>
              </Form>
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card style={{ borderRadius: 12 }} title="Account Info">
              <Space direction="vertical">
                <div>
                  <Text type="secondary">Admin ID</Text>
                  <div><Text strong>{user?.id}</Text></div>
                </div>
                <div>
                  <Text type="secondary">Email</Text>
                  <div><Text strong>{user?.email}</Text></div>
                </div>
                <div>
                  <Text type="secondary">Role</Text>
                  <div><Tag color="red">{user?.role?.toUpperCase()}</Tag></div>
                </div>
              </Space>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default AdminSettingsPage;


