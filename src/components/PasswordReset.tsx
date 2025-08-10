import React, { useState } from 'react';
import { Modal, Form, Input, Button, message, Steps, Alert } from 'antd';
import { MailOutlined, LockOutlined, CheckCircleOutlined, KeyOutlined } from '@ant-design/icons';
import { authService } from '../services/authService';

interface PasswordResetProps {
  visible: boolean;
  onClose: () => void;
}

const PasswordReset: React.FC<PasswordResetProps> = ({ visible, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [forgotForm] = Form.useForm();
  const [resetForm] = Form.useForm();

  const steps = [
    {
      title: 'Request Reset',
      icon: <MailOutlined />,
      content: 'Enter your email to receive a reset token'
    },
    {
      title: 'Enter Token',
      icon: <KeyOutlined />,
      content: 'Enter the token sent to your email'
    },
    {
      title: 'New Password',
      icon: <LockOutlined />,
      content: 'Enter your new password'
    },
    {
      title: 'Complete',
      icon: <CheckCircleOutlined />,
      content: 'Password reset successful'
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
        message.success(`Reset token sent! Check console for token: ${response.token}`);
      } else {
        message.success('Reset token sent to your email!');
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
        message.error('Please enter a valid token');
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
      message.success('Password reset successfully!');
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
              message="Password Reset"
              description="Enter your email address and we'll send you a reset token."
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
                label="Email Address"
                rules={[
                  { required: true, message: 'Please enter your email' },
                  { type: 'email', message: 'Please enter a valid email' }
                ]}
              >
                <Input
                  prefix={<MailOutlined />}
                  placeholder="Enter your email address"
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
                  Send Reset Token
                </Button>
              </Form.Item>
            </Form>
          </div>
        );

      case 1:
        return (
          <div>
            <Alert
              message="Token Sent"
              description={`A reset token has been sent to ${email}. Please check your email and enter the token below.`}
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
                label="Reset Token"
                rules={[
                  { required: true, message: 'Please enter the reset token' },
                  { min: 10, message: 'Token must be at least 10 characters' }
                ]}
              >
                <Input
                  prefix={<KeyOutlined />}
                  placeholder="Enter the token from your email"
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
                  Verify Token
                </Button>
              </Form.Item>
            </Form>
          </div>
        );

      case 2:
        return (
          <div>
            <Alert
              message="Set New Password"
              description="Enter your new password below."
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
                label="New Password"
                rules={[
                  { required: true, message: 'Please enter your new password' },
                  { min: 6, message: 'Password must be at least 6 characters' }
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="Enter your new password"
                  size="large"
                />
              </Form.Item>
              <Form.Item
                name="confirmPassword"
                label="Confirm Password"
                dependencies={['newPassword']}
                rules={[
                  { required: true, message: 'Please confirm your password' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('newPassword') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('Passwords do not match'));
                    },
                  }),
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="Confirm your new password"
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
                  Reset Password
                </Button>
              </Form.Item>
            </Form>
          </div>
        );

      case 3:
        return (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <CheckCircleOutlined style={{ fontSize: 64, color: '#52c41a', marginBottom: 24 }} />
            <h2 style={{ color: '#52c41a', marginBottom: 16 }}>Password Reset Successful!</h2>
            <p style={{ color: '#666', fontSize: 16 }}>
              Your password has been successfully reset. You can now log in with your new password.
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
          <h2 style={{ margin: 0, color: '#1890ff' }}>Password Reset</h2>
        </div>
      }
      open={visible}
      onCancel={handleClose}
      footer={null}
      width={500}
      centered
      destroyOnHidden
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