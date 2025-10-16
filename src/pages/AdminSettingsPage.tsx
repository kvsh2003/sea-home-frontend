import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, Typography, Form, Input, Button, Row, Col, Divider, Space, message, Tag, Grid, Alert } from 'antd';
import userService from '../services/userService';
import { useAuth } from '../contexts/AuthContext';

const { Title, Paragraph, Text } = Typography;

const AdminSettingsPage: React.FC = () => {
  const { t } = useTranslation();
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
      const res = await userService.updateUserProfile({ name: values.name, phone: values.phone });
      if (res?.success) {
        message.success(t('adminSettings.profile.updateSuccess'));
      } else {
        message.error(res?.message || t('adminSettings.profile.updateError'));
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
        message.success(t('adminSettings.security.changeSuccess'));
        passwordForm.resetFields();
      } else {
        message.error(res?.message || t('adminSettings.security.changeError'));
      }
    } finally {
      setLoadingPassword(false);
    }
  };

  const handleCreateSeahomeEmail = async (values: any) => {
    if (!user?.id) {
      message.error(t('adminSettings.seahomeEmail.userNotLoaded'));
      return;
    }
    setLoadingSeahomeEmail(true);
    try {
      const localPart = values.localPart.toLowerCase().replace(/[^a-z0-9._-]/g, '');
      const res = await userService.createSeahomeEmail(user.id, localPart);
      if (res?.success) {
        message.success(t('adminSettings.seahomeEmail.createSuccess', { email: res.email }));
      } else {
        message.error(res?.message || t('adminSettings.seahomeEmail.createError'));
      }
    } finally {
      setLoadingSeahomeEmail(false);
    }
  };

  return (
    <div style={{ background: '#f7f9fc', minHeight: '100vh', padding: '24px 0' }}>
      <div className="page-container" style={{ padding: '0 20px' }}>
        <Title level={2} style={{ marginBottom: 8 }}>{t('adminSettings.title')}</Title>
        <Paragraph type="secondary" style={{ marginBottom: 24 }}>
          {t('adminSettings.subtitle')}
        </Paragraph>

        <Row gutter={[isMobile ? 16 : 24, isMobile ? 16 : 24]}> 
          <Col xs={24} lg={12}>
            <Card style={{ borderRadius: 12 }} title={t('adminSettings.profile.title')}>
              <Form layout="vertical" form={profileForm} onFinish={handleUpdateProfile}>
                <Form.Item label={t('adminSettings.profile.fullName')} name="name" rules={[{ required: true, message: t('adminSettings.profile.enterName') }]}>
                  <Input placeholder={t('adminSettings.profile.namePlaceholder')} />
                </Form.Item>
                <Form.Item label={t('adminSettings.profile.phone')} name="phone">
                  <Input placeholder={t('adminSettings.profile.phonePlaceholder')} />
                </Form.Item>
                <Button type="primary" htmlType="submit" loading={loadingProfile}>{t('adminSettings.profile.saveChanges')}</Button>
              </Form>
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card style={{ borderRadius: 12 }} title={t('adminSettings.security.title')}>
              <Form layout="vertical" form={passwordForm} onFinish={handleChangePassword}>
                <Form.Item label={t('adminSettings.security.currentPassword')} name="currentPassword" rules={[{ required: true }]}>
                  <Input.Password placeholder={t('adminSettings.security.currentPasswordPlaceholder')} />
                </Form.Item>
                <Form.Item label={t('adminSettings.security.newPassword')} name="newPassword" rules={[{ required: true, min: 8, pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+/, message: t('adminSettings.security.passwordRequirements') }]}>
                  <Input.Password placeholder={t('adminSettings.security.newPasswordPlaceholder')} />
                </Form.Item>
                <Button type="primary" htmlType="submit" loading={loadingPassword}>{t('adminSettings.security.changePassword')}</Button>
              </Form>
            </Card>
          </Col>
        </Row>

        <Divider />

        <Row gutter={[isMobile ? 16 : 24, isMobile ? 16 : 24]}> 
          <Col xs={24} lg={12}>
            <Card style={{ borderRadius: 12 }} title={t('adminSettings.seahomeEmail.title')}>
              <Alert type="warning" showIcon style={{ marginBottom: 12 }} message={t('adminSettings.seahomeEmail.warning')} />
              <Paragraph>
                {t('adminSettings.seahomeEmail.description')} <Text code>@seahomenet.com</Text>.
              </Paragraph>
              <Form layout="vertical" form={emailForm} onFinish={handleCreateSeahomeEmail}>
                <Form.Item label={t('adminSettings.seahomeEmail.localPart')} name="localPart" rules={[{ required: true, message: t('adminSettings.seahomeEmail.enterLocalPart') }, { pattern: /^[a-z0-9._-]{3,30}$/, message: t('adminSettings.seahomeEmail.localPartPattern') }]}>
                  <Input addonAfter="@seahomenet.com" placeholder={t('adminSettings.seahomeEmail.localPartPlaceholder')} />
                </Form.Item>
                <Space>
                  <Button type="primary" htmlType="submit" loading={loadingSeahomeEmail}>{t('adminSettings.seahomeEmail.createEmail')}</Button>
                  <Tag color="blue">{t('adminSettings.seahomeEmail.info')}</Tag>
                </Space>
              </Form>
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card style={{ borderRadius: 12 }} title={t('adminSettings.accountInfo.title')}>
              <Space direction="vertical">
                <div>
                  <Text type="secondary">{t('adminSettings.accountInfo.adminId')}</Text>
                  <div><Text strong>{user?.id}</Text></div>
                </div>
                <div>
                  <Text type="secondary">{t('adminSettings.accountInfo.email')}</Text>
                  <div><Text strong>{user?.email}</Text></div>
                </div>
                <div>
                  <Text type="secondary">{t('adminSettings.accountInfo.role')}</Text>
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


