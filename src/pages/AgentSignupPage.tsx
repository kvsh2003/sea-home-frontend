import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Form, Input, Button, Card, Typography, message, Divider, Space, Checkbox } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined, IdcardOutlined } from '@ant-design/icons';
import { useAgentAuth } from '../contexts/AgentAuthContext';
import { Link, useNavigate } from 'react-router-dom';
import AgentOtpModal from '../components/AgentOtpModal';
import OtpPanel from '../components/OtpPanel';
import otpService from '../services/otpService';

const { Title, Text } = Typography;

const AgentSignupPage: React.FC = () => {
  const { t } = useTranslation();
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
        message.error(result.message || t('agentSignup.signupFailed'));
      }
    } catch (error) {
      message.error(t('agentSignup.signupError'));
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
      message.success('Email verified. Please sign up again.');
      navigate('/agent-signup');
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
            {t('agentSignup.title')}
          </Title>
          <Text type="secondary">
            {t('agentSignup.subtitle')}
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
              { required: true, message: t('agentSignup.enterName') },
              { min: 2, message: t('agentSignup.nameMin') }
            ]}
          >
            <Input
              prefix={<UserOutlined style={{ color: '#bfbfbf' }} />}
              placeholder={t('agentSignup.fullName')}
              style={{ borderRadius: '8px' }}
            />
          </Form.Item>

          <Form.Item
            name="email"
            rules={[
              { required: true, message: t('agentSignup.enterEmail') },
              { type: 'email', message: t('agentSignup.validEmail') }
            ]}
          >
            <Input
              prefix={<MailOutlined style={{ color: '#bfbfbf' }} />}
              placeholder={t('agentSignup.email')}
              style={{ borderRadius: '8px' }}
            />
          </Form.Item>

          <Form.Item
            name="phone"
            rules={[
              { required: true, message: t('agentSignup.enterPhone') },
              { pattern: /^[\+]?[1-9][\d]{0,15}$/, message: t('agentSignup.validPhone') }
            ]}
          >
            <Input
              prefix={<PhoneOutlined style={{ color: '#bfbfbf' }} />}
              placeholder={t('agentSignup.phone')}
              style={{ borderRadius: '8px' }}
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: t('agentSignup.enterPassword') },
              { min: 8, message: t('agentSignup.passwordMin') },
              { 
                pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                message: t('agentSignup.passwordPattern')
              }
            ]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#bfbfbf' }} />}
              placeholder={t('agentSignup.password')}
              style={{ borderRadius: '8px' }}
            />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            dependencies={['password']}
            rules={[
              { required: true, message: t('agentSignup.confirmPasswordRequired') },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error(t('agentSignup.passwordMatch')));
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#bfbfbf' }} />}
              placeholder={t('agentSignup.confirmPassword')}
              style={{ borderRadius: '8px' }}
            />
          </Form.Item>

          <Form.Item
            name="agreement"
            valuePropName="checked"
            rules={[
              {
                validator: (_, value) =>
                  value ? Promise.resolve() : Promise.reject(new Error(t('agentSignup.acceptTerms'))),
              },
            ]}
          >
            <Checkbox>
              {t('agentSignup.agreement', {
                terms: <a href="/terms" target="_blank" rel="noopener noreferrer">{t('agentSignup.terms')}</a>,
                privacy: <a href="/privacy" target="_blank" rel="noopener noreferrer">{t('agentSignup.privacy')}</a>
              })}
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
              {t('agentSignup.signUp')}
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
          <Text type="secondary">{t('agentSignup.or')}</Text>
        </Divider>

        <div style={{ textAlign: 'center' }}>
          <Text type="secondary">
            {t('agentSignup.haveAccount')}{' '}
            <Text style={{ color: '#1890ff', fontWeight: '600' }}>
              Please contact support to access your account.
            </Text>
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
            {t('agentSignup.disclaimer')}
          </Text>
        </div>
      </Card>
    </div>
  );
};

export default AgentSignupPage; 