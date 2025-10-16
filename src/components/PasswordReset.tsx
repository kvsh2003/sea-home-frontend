import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Form, Input, Button, message, Steps, Alert } from 'antd';
import { MailOutlined, LockOutlined, CheckCircleOutlined, KeyOutlined } from '@ant-design/icons';
import { authService } from '../services/authService';

interface PasswordResetProps {
  visible: boolean;
  onClose: () => void;
}

const PasswordReset: React.FC<PasswordResetProps> = ({ visible, onClose }) => {
  const { t } = useTranslation();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [forgotForm] = Form.useForm();
  const [resetForm] = Form.useForm();

  const steps = [
    {
      title: t('passwordReset.steps.requestReset'),
      icon: <MailOutlined />,
    },
    {
      title: t('passwordReset.steps.enterToken'),
      icon: <KeyOutlined />,
    },
    {
      title: t('passwordReset.steps.newPassword'),
      icon: <LockOutlined />,
    },
    {
      title: t('passwordReset.steps.complete'),
      icon: <CheckCircleOutlined />,
    }
  ];

  const handleForgotPassword = async (values: any) => {
    setLoading(true);
    try {
      const response = await authService.forgotPassword(values.email);
      setEmail(values.email);
      
      // In development, show the token in console and alert
      if (response.token) {
        console.log('Development token:', response.token);
        message.success(t('passwordReset.tokenSentConsole', { token: response.token }));
      } else {
        message.success(t('passwordReset.tokenSentEmail'));
      }
      
      setCurrentStep(1);
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyToken = async (values: any) => {
    setLoading(true);
    try {
      // For now, we'll just validate the token format
      // In a real implementation, you might want to verify the token with the backend
      if (values.token && values.token.length >= 10) {
        setToken(values.token);
        setCurrentStep(2);
      } else {
        message.error(t('passwordReset.invalidToken'));
      }
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (values: any) => {
    setLoading(true);
    try {
      await authService.resetPassword(token, values.newPassword);
      message.success(t('passwordReset.passwordResetSuccess'));
      setCurrentStep(3);
      
      // Close modal after a delay
      setTimeout(() => {
        handleClose();
      }, 2000);
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setCurrentStep(0);
    setEmail('');
    setToken('');
    setLoading(false);
    forgotForm.resetFields();
    resetForm.resetFields();
    onClose();
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div>
            <Alert
              message={t('passwordReset.requestAlert.title')}
              description={t('passwordReset.requestAlert.description')}
              type="info"
              showIcon
              style={{ marginBottom: 24 }}
            />
            <Form
              form={forgotForm}
              layout="vertical"
              onFinish={handleForgotPassword}
            >
              <Form.Item
                name="email"
                label={t('passwordReset.emailLabel')}
                rules={[
                  { required: true, message: t('passwordReset.emailRequired') },
                  { type: 'email', message: t('passwordReset.validEmail') }
                ]}
              >
                <Input
                  prefix={<MailOutlined />}
                  placeholder={t('passwordReset.emailPlaceholder')}
                  size="large"
                />
              </Form.Item>
              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  size="large"
                  block
                >
                  {t('passwordReset.sendResetToken')}
                </Button>
              </Form.Item>
            </Form>
          </div>
        );

      case 1:
        return (
          <div>
            <Alert
              message={t('passwordReset.tokenSentAlert.title')}
              description={t('passwordReset.tokenSentAlert.description', { email })}
              type="success"
              showIcon
              style={{ marginBottom: 24 }}
            />
            <Form
              form={resetForm}
              layout="vertical"
              onFinish={handleVerifyToken}
            >
              <Form.Item
                name="token"
                label={t('passwordReset.tokenLabel')}
                rules={[
                  { required: true, message: t('passwordReset.tokenRequired') },
                  { min: 10, message: t('passwordReset.tokenMinLength') }
                ]}
              >
                <Input
                  prefix={<KeyOutlined />}
                  placeholder={t('passwordReset.tokenPlaceholder')}
                  size="large"
                />
              </Form.Item>
              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  size="large"
                  block
                >
                  {t('passwordReset.verifyToken')}
                </Button>
              </Form.Item>
            </Form>
          </div>
        );

      case 2:
        return (
          <div>
            <Alert
              message={t('passwordReset.setPasswordAlert.title')}
              description={t('passwordReset.setPasswordAlert.description')}
              type="info"
              showIcon
              style={{ marginBottom: 24 }}
            />
            <Form
              form={resetForm}
              layout="vertical"
              onFinish={handleResetPassword}
            >
              <Form.Item
                name="newPassword"
                label={t('passwordReset.newPasswordLabel')}
                rules={[
                  { required: true, message: t('passwordReset.newPasswordRequired') },
                  { min: 6, message: t('passwordReset.passwordMinLength') }
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder={t('passwordReset.newPasswordPlaceholder')}
                  size="large"
                />
              </Form.Item>
              <Form.Item
                name="confirmPassword"
                label={t('passwordReset.confirmPasswordLabel')}
                dependencies={['newPassword']}
                rules={[
                  { required: true, message: t('passwordReset.confirmPasswordRequired') },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('newPassword') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error(t('passwordReset.passwordsNotMatch')));
                    },
                  }),
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder={t('passwordReset.confirmPasswordPlaceholder')}
                  size="large"
                />
              </Form.Item>
              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  size="large"
                  block
                >
                  {t('passwordReset.resetPasswordButton')}
                </Button>
              </Form.Item>
            </Form>
          </div>
        );

      case 3:
        return (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <CheckCircleOutlined style={{ fontSize: 64, color: '#52c41a', marginBottom: 24 }} />
            <h2 style={{ color: '#52c41a', marginBottom: 16 }}>{t('passwordReset.successTitle')}</h2>
            <p style={{ color: '#666', fontSize: 16 }}>
              {t('passwordReset.successDescription')}
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Modal
      title={
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ margin: 0, color: '#1890ff' }}>{t('passwordReset.title')}</h2>
        </div>
      }
      open={visible}
      onCancel={handleClose}
      footer={null}
      width={500}
      centered
      destroyOnClose
    >
      <Steps
        current={currentStep}
        items={steps.map((step, index) => ({
          title: step.title,
          icon: step.icon,
        }))}
        style={{ marginBottom: 32 }}
      />
      
      {renderStepContent()}
    </Modal>
  );
};

export default PasswordReset; 