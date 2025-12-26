import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, Typography, Form, Input, Button, Row, Col, Divider, Space, message, Tag, Grid, Alert } from 'antd';
import userService from '../services/userService';
import { useAuth } from '../contexts/AuthContext';

const { Title, Paragraph, Text } = Typography;

const AdminSettingsPage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  
  // Helper function to get translation with fallback
  const translate = (key: string, fallback: string): string => {
    const result = t(key);
    // If result is null, undefined, empty, or equals the key itself, use fallback
    if (!result || result === key) return fallback;
    return result;
  };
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
      const res = await userService.updateUserProfile({ name: values.name, phone: values.phone });
      if (res?.success) {
        message.success(translate('adminSettings.profile.updateSuccess', 'Profile updated successfully'));
      } else {
        message.error(res?.message || translate('adminSettings.profile.updateError', 'Failed to update profile'));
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
        message.success(translate('adminSettings.security.changeSuccess', 'Password changed successfully'));
        passwordForm.resetFields();
      } else {
        message.error(res?.message || translate('adminSettings.security.changeError', 'Failed to change password'));
      }
    } finally {
      setLoadingPassword(false);
    }
  };

  const handleCreateSeahomeEmail = async (values: any) => {
    if (!user?.id) {
      message.error(translate('adminSettings.seahomeEmail.userNotLoaded', 'User information not loaded'));
      return;
    }
    setLoadingSeahomeEmail(true);
    try {
      const localPart = values.localPart.toLowerCase().replace(/[^a-z0-9._-]/g, '');
      const res = await userService.createSeahomeEmail(user.id, localPart);
      if (res?.success) {
        message.success(translate('adminSettings.seahomeEmail.createSuccess', `Seahome email ${res.email} created successfully`));
      } else {
        message.error(res?.message || translate('adminSettings.seahomeEmail.createError', 'Failed to create Seahome email'));
      }
    } finally {
      setLoadingSeahomeEmail(false);
    }
  };

  return (
    <div style={{ background: '#f7f9fc', minHeight: '100vh', padding: '24px 0' }}>
      <div className="page-container" style={{ padding: '0 20px' }}>
        <Title level={2} style={{ marginBottom: 8 }}>{translate('adminSettings.title', 'Settings')}</Title>
        <Paragraph type="secondary" style={{ marginBottom: 24 }}>
          {translate('adminSettings.subtitle', 'Manage your account settings and preferences')}
        </Paragraph>

        <Row gutter={[isMobile ? 16 : 24, isMobile ? 16 : 24]}> 
          <Col xs={24} lg={12}>
            <Card style={{ borderRadius: 12 }} title={translate('adminSettings.profile.title', 'Profile Information')}>
              <Form layout="vertical" form={profileForm} onFinish={handleUpdateProfile}>
                <Form.Item label={translate('adminSettings.profile.fullName', 'Full Name')} name="name" rules={[{ required: true, message: translate('adminSettings.profile.enterName', 'Please enter your full name') }]}>
                  <Input placeholder={translate('adminSettings.profile.namePlaceholder', 'Enter your full name')} />
                </Form.Item>
                <Form.Item label={translate('adminSettings.profile.phone', 'Phone Number')} name="phone">
                  <Input placeholder={translate('adminSettings.profile.phonePlaceholder', 'Enter your phone number')} />
                </Form.Item>
                <Button type="primary" htmlType="submit" loading={loadingProfile}>{translate('adminSettings.profile.saveChanges', 'Save Changes')}</Button>
              </Form>
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card style={{ borderRadius: 12 }} title={translate('adminSettings.security.title', 'Security Settings')}>
              <Form layout="vertical" form={passwordForm} onFinish={handleChangePassword}>
                <Form.Item label={translate('adminSettings.security.currentPassword', 'Current Password')} name="currentPassword" rules={[{ required: true, message: translate('adminSettings.security.currentPasswordRequired', 'Please enter your current password') }]}>
                  <Input.Password placeholder={translate('adminSettings.security.currentPasswordPlaceholder', 'Enter your current password')} />
                </Form.Item>
                <Form.Item label={translate('adminSettings.security.newPassword', 'New Password')} name="newPassword" rules={[{ required: true, min: 8, pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+/, message: translate('adminSettings.security.passwordRequirements', 'Password must be at least 8 characters with uppercase, lowercase, and a number') }]}>
                  <Input.Password placeholder={translate('adminSettings.security.newPasswordPlaceholder', 'Enter your new password')} />
                </Form.Item>
                <Button type="primary" htmlType="submit" loading={loadingPassword}>{translate('adminSettings.security.changePassword', 'Change Password')}</Button>
              </Form>
            </Card>
          </Col>
        </Row>

        <Divider />

        <Row gutter={[isMobile ? 16 : 24, isMobile ? 16 : 24]}> 
          <Col xs={24} lg={12}>
            <Card style={{ borderRadius: 12 }} title={translate('adminSettings.seahomeEmail.title', 'Seahome Email')}>
              <Alert type="warning" showIcon style={{ marginBottom: 12 }} message={translate('adminSettings.seahomeEmail.warning', 'This email will be used for official communications')} />
              <Paragraph>
                {translate('adminSettings.seahomeEmail.description', 'Create your professional email address')} <Text code>@seahomenet.com</Text>.
              </Paragraph>
              <Form layout="vertical" form={emailForm} onFinish={handleCreateSeahomeEmail}>
                <Form.Item label={translate('adminSettings.seahomeEmail.localPart', 'Email Address')} name="localPart" rules={[{ required: true, message: translate('adminSettings.seahomeEmail.enterLocalPart', 'Please enter the email address part') }, { pattern: /^[a-z0-9._-]{3,30}$/, message: translate('adminSettings.seahomeEmail.localPartPattern', 'Email part must be 3-30 characters, lowercase letters, numbers, dots, underscores, or hyphens only') }]}>
                  <Input addonAfter="@seahomenet.com" placeholder={translate('adminSettings.seahomeEmail.localPartPlaceholder', 'username')} />
                </Form.Item>
                <Space>
                  <Button type="primary" htmlType="submit" loading={loadingSeahomeEmail}>{translate('adminSettings.seahomeEmail.createEmail', 'Create Email')}</Button>
                  <Tag color="blue">{translate('adminSettings.seahomeEmail.info', 'Professional email')}</Tag>
                </Space>
              </Form>
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card style={{ borderRadius: 12 }} title={translate('adminSettings.accountInfo.title', 'Account Information')}>
              <Space direction="vertical">
                <div>
                  <Text type="secondary">{translate('adminSettings.accountInfo.adminId', 'Admin ID')}</Text>
                  <div><Text strong>{user?.id}</Text></div>
                </div>
                <div>
                  <Text type="secondary">{translate('adminSettings.accountInfo.email', 'Email')}</Text>
                  <div><Text strong>{user?.email}</Text></div>
                </div>
                <div>
                  <Text type="secondary">{translate('adminSettings.accountInfo.role', 'Role')}</Text>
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


