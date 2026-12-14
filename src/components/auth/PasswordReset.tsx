import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Form, Input, Button, message, Steps, Alert } from 'antd';
import { MailOutlined, LockOutlined, CheckCircleOutlined, KeyOutlined } from '@ant-design/icons';
import { authService } from '../../services/authService';
import frontendMailService from '../../services/frontendMailService';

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
  const [tokenRequestCount, setTokenRequestCount] = useState(0); // Track token requests to force fresh input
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
      // Clear old token and reset forms before requesting new token
      setToken('');
      forgotForm.resetFields();
      resetForm.resetFields();
      
      // Increment token request counter to force fresh input
      setTokenRequestCount(prev => prev + 1);
      
      console.log('🔄 Requesting NEW password reset token for:', values.email, `(Request #${tokenRequestCount + 1})`);
      console.log('🔄 Previous token cleared. Requesting fresh token from backend...');
      
      const response: any = await authService.forgotPassword(values.email);
      setEmail(values.email);

      if (response?.emailPayload?.token) {
        await frontendMailService.sendPasswordResetEmail({
          to: response.emailPayload.to || values.email,
          userName: response.emailPayload.userName,
          token: response.emailPayload.token,
        });
      }
      
      // In development, show the token in console and alert
      if (response.token) {
        console.log('✅ NEW development token received:', response.token);
        console.log('📝 Token Request #', tokenRequestCount + 1, '- Token:', response.token);
        message.success(t('passwordReset.tokenSentConsole', { token: response.token }));
      } else {
        console.log('✅ Reset token request #', tokenRequestCount + 1, 'successful. Backend should generate NEW token.');
        message.success(t('passwordReset.tokenSentEmail'));
      }
      
      // Reset to step 1 (enter token) and ensure token field is cleared
      setCurrentStep(1);
      
      // Clear token field in the form
      resetForm.setFieldsValue({ token: '' });
      
      console.log('✅ Token input field cleared. Ready for new token entry.');
      
    } catch (error: any) {
      console.error('❌ Error requesting password reset:', error);
      message.error(error.message || t('passwordReset.failedToRequestReset'));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyToken = async (values: any) => {
    setLoading(true);
    try {
      // Validate token format
      const enteredToken = values.token?.trim();
      
      if (!enteredToken || enteredToken.length < 10) {
        message.error(t('passwordReset.invalidToken'));
        return;
      }

      // Store the token (it will be validated with the backend when resetting password)
      setToken(enteredToken);
      setCurrentStep(2);
      
      console.log('✅ Token entered and saved for password reset');
    } catch (error: any) {
      message.error(error.message || t('passwordReset.failedToVerifyToken'));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (values: any) => {
    // Validate token exists
    if (!token || token.trim().length === 0) {
      message.error(t('passwordReset.invalidToken'));
      setCurrentStep(1); // Go back to token entry step
      return;
    }

    setLoading(true);
    try {
      console.log('🔑 Attempting password reset with token:', token.substring(0, 10) + '...');
      
      await authService.resetPassword(token, values.newPassword);
      console.log('✅ Password reset successful!');
      
      message.success(t('passwordReset.passwordResetSuccess'));
      setCurrentStep(3);
      
      // Close modal after a delay
      setTimeout(() => {
        handleClose();
      }, 2000);
    } catch (error: any) {
      // Check if error is due to invalid/expired token
      const errorMessage = error.response?.data?.message || error.message || t('passwordReset.failedToResetPassword');
      
      console.error('❌ Password reset error:', errorMessage);
      console.error('❌ Error status:', error.response?.status);
      console.error('❌ Token used:', token.substring(0, 10) + '...');
      
      if (error.response?.status === 400 && (
        errorMessage.toLowerCase().includes('invalid') || 
        errorMessage.toLowerCase().includes('expired') ||
        errorMessage.toLowerCase().includes('token')
      )) {
        message.error(t('passwordReset.invalidOrExpiredToken'));
        
        // Clear token and reset to step 0 (request new token) so user can request a fresh one
        setToken('');
        setCurrentStep(0); // Go back to email entry step to request new token
        resetForm.resetFields();
        forgotForm.resetFields();
        
        console.log('🔄 Token invalid/expired. Cleared token. User can request new token.');
      } else {
        message.error(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setCurrentStep(0);
    setEmail('');
    setToken('');
    setTokenRequestCount(0); // Reset token request counter
    setLoading(false);
    forgotForm.resetFields();
    resetForm.resetFields();
    console.log('🔄 Password reset modal closed - all state cleared');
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
                  key={`token-input-${tokenRequestCount}`} // Force re-render with fresh input when new token is requested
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
              <Form.Item>
                <Button
                  type="link"
                  onClick={async () => {
                    // Request new token - clear everything and request fresh token
                    setToken('');
                    setTokenRequestCount(prev => prev + 1); // Increment to force fresh input
                    resetForm.resetFields();
                    
                    console.log('🔄 User clicked "Request new token" - clearing old token and requesting NEW token');
                    console.log('📧 Requesting NEW token for:', email, `(Request #${tokenRequestCount + 1})`);
                    
                    try {
                      setLoading(true);
                      // Request new token with same email
                      const response = await authService.forgotPassword(email);
                      
                      if (response.token) {
                        console.log('✅ NEW token received:', response.token);
                        console.log('📝 This is a DIFFERENT token from the previous one');
                        message.success(t('passwordReset.tokenSentConsole', { token: response.token }));
                      } else {
                        console.log('✅ NEW token request successful. Backend generated fresh token.');
                        message.success(t('passwordReset.tokenSentEmail'));
                      }
                      
                      // Clear token field
                      resetForm.setFieldsValue({ token: '' });
                      console.log('✅ Token input cleared. Ready for NEW token.');
                    } catch (error: any) {
                      console.error('❌ Error requesting new token:', error);
                      message.error(error.message || t('passwordReset.failedToRequestNewToken'));
                    } finally {
                      setLoading(false);
                    }
                  }}
                  style={{ width: '100%', textAlign: 'center' }}
                  loading={loading}
                >
                  {t('passwordReset.requestNewToken')}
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
      wrapClassName="sol-modal"
      title={
        <div style={{ textAlign: 'left', paddingRight: 32 }}>
          <div className="sol-eyebrow" style={{ marginBottom: 8 }}>
            <span className="sol-eyebrow-dot" />
            <span>SEAHOME SECURITY</span>
          </div>
          <h2 style={{ margin: 0, color: '#0b0b0b', fontWeight: 600, letterSpacing: '-0.03em' }}>
            {t('passwordReset.title')}
          </h2>
        </div>
      }
      open={visible}
      onCancel={handleClose}
      footer={null}
      width={600}
      centered
      destroyOnHidden
    >
      {/* Clean 4-Step Monochrome Progress Bar (No Truncation) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 10,
          marginBottom: 24,
        }}
      >
        {[
          { num: '01', label: 'Request' },
          { num: '02', label: 'Token' },
          { num: '03', label: 'Password' },
          { num: '04', label: 'Complete' },
        ].map((step, index) => {
          const isActive = index === currentStep;
          const isDone = index < currentStep;
          return (
            <div key={step.num} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    background: isActive || isDone ? '#0b0b0b' : '#f1f1f3',
                    color: isActive || isDone ? '#ffffff' : '#8f8f95',
                    fontSize: 10.5,
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {isDone ? '✓' : step.num}
                </span>
                <span
                  style={{
                    fontSize: 12.5,
                    fontWeight: isActive ? 600 : 500,
                    color: isActive || isDone ? '#0b0b0b' : '#8f8f95',
                  }}
                >
                  {step.label}
                </span>
              </div>
              <div style={{ height: 3, borderRadius: 9999, background: '#ececee', overflow: 'hidden' }}>
                <div
                  style={{
                    width: isDone || isActive ? '100%' : '0%',
                    height: '100%',
                    background: '#0b0b0b',
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
      
      {renderStepContent()}
    </Modal>
  );
};

export default PasswordReset; 