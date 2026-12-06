import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, Typography, Form, Input, Button, Row, Col, Divider, Space, message, Tag, Grid, Alert, Modal } from 'antd';
import userService from '../services/userService';
import { useAuth } from '../contexts/AuthContext';
import { API_BASE_URL } from '../config/api';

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
  const [changeEmailForm] = Form.useForm();
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);
  const [loadingSeahomeEmail, setLoadingSeahomeEmail] = useState(false);
  const [changingEmail, setChangingEmail] = useState(false);
  const [changeEmailModalVisible, setChangeEmailModalVisible] = useState(false);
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

  // Handle change SeaHome email
  const handleChangeSeaHomeEmail = () => {
    // Check if email has already been changed
    if (user?.seahomeEmailChanged) {
      message.warning('You can only change your SeaHome email once. Your current email is permanent and cannot be changed again.');
      return;
    }
    if (!user?.seahomeEmail) {
      message.warning('You must create a SeaHome email first before changing it.');
      return;
    }
    setChangeEmailModalVisible(true);
    changeEmailForm.resetFields();
  };

  // Check if email is available
  const checkEmailAvailability = async (emailName: string): Promise<boolean> => {
    if (!emailName || emailName.length < 3) {
      return true; // Don't check if too short
    }
    
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) return true;

      const response = await fetch(`${API_BASE_URL}/users/check-seahome-email-availability`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ emailName }),
      });

      if (response.ok) {
        const data = await response.json();
        return data.available === true;
      }
      return false;
    } catch (error) {
      console.error('Error checking email availability:', error);
      return true; // Allow on error to not block user
    }
  };

  const handleChangeEmailSubmit = async (values: any) => {
    const userId = user?._id || user?.id;
    if (!userId) {
      message.error('User information not loaded');
      return;
    }

    setChangingEmail(true);
    try {
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        message.error('Authentication required. Please log in again.');
        return;
      }

      const userId = user._id || user.id;
      const response = await fetch(`${API_BASE_URL}/users/${userId}/change-seahome-email`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          newEmailName: values.emailName
        }),
      });

      if (response.ok) {
        const data = await response.json();
        message.success(`SeaHome email changed successfully! Your new email is: ${data.data.seahomeEmail}`);
        message.warning('This is your one-time email change. Your email is now permanent and cannot be changed again.');
        setChangeEmailModalVisible(false);
        // Refresh the page to update user data
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        const errorData = await response.json();
        if (response.status === 400) {
          const errorMessage = errorData.message || 'Email name is already in use or you have already changed your email once';
          
          // If the error is about email already in use, set it on the form field
          if (errorMessage.includes('already in use')) {
            changeEmailForm.setFields([
              {
                name: 'emailName',
                errors: ['This email is already in use by another user. Please choose a different email name.']
              }
            ]);
          } else {
            message.error(errorMessage);
          }
        } else if (response.status === 401) {
          message.error('Authentication required. Please log in again.');
        } else {
          message.error('Failed to change SeaHome email. Please try again.');
        }
      }
    } catch (error) {
      console.error('Error changing SeaHome email:', error);
      message.error('Failed to change SeaHome email. Please try again.');
    } finally {
      setChangingEmail(false);
    }
  };

  const handleCreateSeahomeEmail = async (values: any) => {
    const userId = user?._id || user?.id;
    if (!userId) {
      message.error(translate('adminSettings.seahomeEmail.userNotLoaded', 'User information not loaded'));
      return;
    }
    
    // Check if user already has a seahome email
    if (user?.seahomeEmail) {
      message.info(translate('adminSettings.seahomeEmail.alreadyExists', `You already have a SeaHome email: ${user.seahomeEmail}`));
      return;
    }
    
    setLoadingSeahomeEmail(true);
    try {
      const userId = user._id || user.id;
      if (!userId) {
        message.error(translate('adminSettings.seahomeEmail.userNotLoaded', 'User information not loaded'));
        setLoadingSeahomeEmail(false);
        return;
      }
      // userId is now guaranteed to be a string
      const userIdString: string = userId;
      console.log('Creating SeaHome email for user:', userIdString);
      // Backend auto-generates the email, so localPart is optional
      const localPart = values?.localPart ? values.localPart.toLowerCase().replace(/[^a-z0-9._-]/g, '') : undefined;
      console.log('Calling userService.createSeahomeEmail with:', { userId: userIdString, localPart });
      const res = await userService.createSeahomeEmail(userIdString, localPart);
      console.log('Response from createSeahomeEmail:', res);
      
      if (res?.success) {
        const email = res.data?.seahomeEmail || res.seahomeEmail;
        message.success(translate('adminSettings.seahomeEmail.createSuccess', `Seahome email ${email} created successfully`));
        // Refresh user data instead of reloading the page
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        message.error(res?.message || translate('adminSettings.seahomeEmail.createError', 'Failed to create Seahome email'));
      }
    } catch (error: any) {
      console.error('Error creating Seahome email:', error);
      const errorMessage = error?.message || error?.response?.data?.message || translate('adminSettings.seahomeEmail.createError', 'Failed to create Seahome email');
      message.error(errorMessage);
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
              {user?.seahomeEmail ? (
                <div>
                  <Alert 
                    type="success" 
                    showIcon 
                    style={{ marginBottom: 12 }} 
                    message={translate('adminSettings.seahomeEmail.hasEmail', 'Your SeaHome email is already created')} 
                  />
                  <Paragraph>
                    <Text strong>{translate('adminSettings.seahomeEmail.yourEmail', 'Your SeaHome Email')}: </Text>
                    <Text code style={{ fontSize: '16px' }}>{user.seahomeEmail}</Text>
                    {user.seahomeEmailChanged && (
                      <Tag color="red" style={{ marginLeft: 8 }}>Permanent Email (Cannot be changed)</Tag>
                    )}
                  </Paragraph>
                  {!user.seahomeEmailChanged && (
                    <Space style={{ marginTop: 12 }}>
                      <Button 
                        type="default" 
                        onClick={handleChangeSeaHomeEmail}
                      >
                        {translate('adminSettings.seahomeEmail.changeEmail', 'Change Email')}
                      </Button>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        {translate('adminSettings.seahomeEmail.oneTimeChange', 'You can only change your email once')}
                      </Text>
                    </Space>
                  )}
                </div>
              ) : (
                <>
                  <Alert type="warning" showIcon style={{ marginBottom: 12 }} message={translate('adminSettings.seahomeEmail.warning', 'This email will be used for official communications')} />
                  <Paragraph>
                    {translate('adminSettings.seahomeEmail.description', 'Create your professional email address. The email will be auto-generated based on your name')} <Text code>@seahomenet.com</Text>.
                  </Paragraph>
                  <Form layout="vertical" form={emailForm} onFinish={handleCreateSeahomeEmail}>
                    <Form.Item 
                      label={translate('adminSettings.seahomeEmail.localPart', 'Email Address (Optional)')} 
                      name="localPart" 
                      rules={[
                        { 
                          validator: (_, value) => {
                            if (!value || value.trim() === '') {
                              return Promise.resolve();
                            }
                            if (!/^[a-z0-9._-]{3,30}$/.test(value)) {
                              return Promise.reject(new Error(translate('adminSettings.seahomeEmail.localPartPattern', 'Email part must be 3-30 characters, lowercase letters, numbers, dots, underscores, or hyphens only')));
                            }
                            return Promise.resolve();
                          }
                        }
                      ]}
                      help={translate('adminSettings.seahomeEmail.optionalHelp', 'Leave empty to auto-generate based on your name')}
                    >
                      <Input addonAfter="@seahomenet.com" placeholder={translate('adminSettings.seahomeEmail.localPartPlaceholder', 'username (optional)')} />
                    </Form.Item>
                    <Space>
                      <Button 
                        type="primary" 
                        loading={loadingSeahomeEmail}
                        onClick={async () => {
                          try {
                            const values = await emailForm.validateFields().catch(() => ({}));
                            await handleCreateSeahomeEmail(values);
                          } catch (error) {
                            // If validation fails, still try to submit with empty values
                            await handleCreateSeahomeEmail({});
                          }
                        }}
                      >
                        {translate('adminSettings.seahomeEmail.createEmail', 'Create Email')}
                      </Button>
                      <Tag color="blue">{translate('adminSettings.seahomeEmail.info', 'Professional email')}</Tag>
                    </Space>
                  </Form>
                </>
              )}
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card style={{ borderRadius: 12 }} title={translate('adminSettings.accountInfo.title', 'Account Information')}>
              <Space direction="vertical">
                <div>
                  <Text type="secondary">{translate('adminSettings.accountInfo.adminId', 'Admin ID')}</Text>
                  <div><Text strong>{user?._id || user?.id || 'N/A'}</Text></div>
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

      {/* Change Email Modal */}
      <Modal
        title={translate('adminSettings.seahomeEmail.changeEmailTitle', 'Change SeaHome Email')}
        open={changeEmailModalVisible}
        onCancel={() => {
          setChangeEmailModalVisible(false);
          changeEmailForm.resetFields();
        }}
        footer={null}
        width={500}
      >
        <Alert
          type="warning"
          showIcon
          message={translate('adminSettings.seahomeEmail.changeWarning', 'One-Time Change')}
          description={translate('adminSettings.seahomeEmail.changeWarningDesc', 'You can only change your SeaHome email once. After this change, your email will be permanent and cannot be changed again.')}
          style={{ marginBottom: 20 }}
        />
        <Form
          form={changeEmailForm}
          layout="vertical"
          onFinish={handleChangeEmailSubmit}
        >
          <Form.Item
            label={translate('adminSettings.seahomeEmail.newEmailName', 'New Email Name')}
            name="emailName"
            rules={[
              { required: true, message: translate('adminSettings.seahomeEmail.enterEmailName', 'Please enter the email name') },
              { pattern: /^[a-z0-9.]{3,20}$/, message: translate('adminSettings.seahomeEmail.emailNamePattern', 'Email name must be 3-20 characters, lowercase letters, numbers, and dots only') },
              {
                validator: async (_, value) => {
                  if (!value || value.length < 3) {
                    return Promise.resolve();
                  }
                  const available = await checkEmailAvailability(value);
                  if (!available) {
                    return Promise.reject(new Error('This email is already in use by another user. Please choose a different email name.'));
                  }
                  return Promise.resolve();
                }
              }
            ]}
            help={translate('adminSettings.seahomeEmail.emailNameHelp', 'Enter the part before @seahomenet.com (e.g., "john.doe" for john.doe@seahomenet.com)')}
          >
            <Input
              addonAfter="@seahomenet.com"
              placeholder={translate('adminSettings.seahomeEmail.emailNamePlaceholder', 'Enter email name')}
              onChange={(e) => {
                // Convert to lowercase and remove invalid characters
                const value = e.target.value.toLowerCase().replace(/[^a-z0-9.]/g, '');
                changeEmailForm.setFieldsValue({ emailName: value });
              }}
            />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={changingEmail}>
                {translate('adminSettings.seahomeEmail.changeButton', 'Change Email')}
              </Button>
              <Button onClick={() => {
                setChangeEmailModalVisible(false);
                changeEmailForm.resetFields();
              }}>
                {translate('adminSettings.seahomeEmail.cancel', 'Cancel')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminSettingsPage;


