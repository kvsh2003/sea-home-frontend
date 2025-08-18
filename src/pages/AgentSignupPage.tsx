import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, message, Divider, Space, Checkbox } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined, IdcardOutlined } from '@ant-design/icons';
import { useAgentAuth } from '../contexts/AgentAuthContext';
import { Link, useNavigate } from 'react-router-dom';
import AgentOtpModal from '../components/AgentOtpModal';
import OtpPanel from '../components/OtpPanel';
import otpService from '../services/otpService';

const { Title, Text } = Typography;

const AgentSignupPage: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [otpOpen, setOtpOpen] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string>('');
  const [pendingPassword, setPendingPassword] = useState<string>('');
  const { agentSignup, agentLogin } = useAgentAuth();
  const navigate = useNavigate();

  const handleSignup = async (values: any) => {
    setLoading(true);
    try {
      const agentData = {
        name: values.name,
        email: values.email,
        password: values.password,
        phone: values.phone,
        role: 'agent' as const,
      };

      const result = await agentSignup(agentData);
      if (result.success || /verify|otp|code/i.test(result.message || '')) {
        // Redirect to verification page with email
        window.location.href = `/verify-email?email=${encodeURIComponent(values.email)}`;
      } else {
        message.error(result.message || 'Registration failed');
      }
    } catch (error) {
      message.error('An error occurred during registration');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerified = async () => {
    setOtpOpen(false);
    const loginResult = await agentLogin(pendingEmail, pendingPassword);
    if (loginResult.success) {
      message.success('Email verified. Welcome!');
      navigate('/agent-dashboard');
    } else {
      message.success('Email verified. Please log in.');
      navigate('/agent-login');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <Card
        style={{
          width: '100%',
          maxWidth: '450px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
          borderRadius: '12px',
          border: 'none'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <Title level={2} style={{ color: '#1890ff', marginBottom: '8px' }}>
            Agent Registration
          </Title>
          <Text type="secondary">
            Create your agent account to access the dashboard
          </Text>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSignup}
          size="large"
        >
          <Form.Item
            name="name"
            rules={[
              { required: true, message: 'Please enter your full name' },
              { min: 2, message: 'Name must be at least 2 characters' }
            ]}
          >
            <Input
              prefix={<UserOutlined style={{ color: '#bfbfbf' }} />}
              placeholder="Full Name"
              style={{ borderRadius: '8px' }}
            />
          </Form.Item>

          <Form.Item
            name="email"
            rules={[
              { required: true, message: 'Please enter your email' },
              { type: 'email', message: 'Please enter a valid email' }
            ]}
          >
            <Input
              prefix={<MailOutlined style={{ color: '#bfbfbf' }} />}
              placeholder="Email Address"
              style={{ borderRadius: '8px' }}
            />
          </Form.Item>

          <Form.Item
            name="phone"
            rules={[
              { required: true, message: 'Please enter your phone number' },
              { pattern: /^[\+]?[1-9][\d]{0,15}$/, message: 'Please enter a valid phone number' }
            ]}
          >
            <Input
              prefix={<PhoneOutlined style={{ color: '#bfbfbf' }} />}
              placeholder="Phone Number"
              style={{ borderRadius: '8px' }}
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: 'Please enter your password' },
              { min: 8, message: 'Password must be at least 8 characters' },
              { 
                pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
              }
            ]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#bfbfbf' }} />}
              placeholder="Password"
              style={{ borderRadius: '8px' }}
            />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            dependencies={['password']}
            rules={[
              { required: true, message: 'Please confirm your password' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('The two passwords do not match'));
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#bfbfbf' }} />}
              placeholder="Confirm Password"
              style={{ borderRadius: '8px' }}
            />
          </Form.Item>

          <Form.Item
            name="agreement"
            valuePropName="checked"
            rules={[
              {
                validator: (_, value) =>
                  value ? Promise.resolve() : Promise.reject(new Error('You must accept the terms and conditions')),
              },
            ]}
          >
            <Checkbox>
              I agree to the{' '}
              <a href="/terms" target="_blank" rel="noopener noreferrer">
                Terms and Conditions
              </a>{' '}
              and{' '}
              <a href="/privacy" target="_blank" rel="noopener noreferrer">
                Privacy Policy
              </a>
            </Checkbox>
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              style={{
                width: '100%',
                height: '48px',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600'
              }}
            >
              Create Agent Account
            </Button>
          </Form.Item>
          <OtpPanel
            open={otpOpen}
            email={pendingEmail}
            onVerified={handleOtpVerified}
            onCancel={() => setOtpOpen(false)}
          />
        </Form>

        <Divider>
          <Text type="secondary">or</Text>
        </Divider>

        <div style={{ textAlign: 'center' }}>
          <Text type="secondary">
            Already have an agent account?{' '}
            <Link to="/agent-login" style={{ color: '#1890ff', fontWeight: '600' }}>
              Sign in here
            </Link>
          </Text>
        </div>

        <div style={{ 
          marginTop: '24px', 
          padding: '16px', 
          backgroundColor: '#f6f8fa', 
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            By registering, you agree to become a SeaHome Net agent and follow our guidelines.
            Your account will be reviewed and approved by our administration team.
          </Text>
        </div>
      </Card>
    </div>
  );
};

export default AgentSignupPage; 