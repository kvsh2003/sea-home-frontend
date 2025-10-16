import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Form, Input, Button, Card, Typography, message, Divider, Space } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';
import { useAgentAuth } from '../contexts/AgentAuthContext';
import { Link, useNavigate } from 'react-router-dom';
import OtpPanel from '../components/OtpPanel';
import otpService from '../services/otpService';

const { Title, Text } = Typography;

const AgentLoginPage: React.FC = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const { agentLogin } = useAgentAuth();
  const navigate = useNavigate();
  const [otpOpen, setOtpOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');

  const handleLogin = async (values: any) => {
    setLoading(true);
    try {
      console.log('Attempting agent login with:', values.email);
      const result = await agentLogin(values.email, values.password);
      
      console.log('Agent login result:', result);
      
      if (result.success) {
        message.success(t('agentLogin.loginSuccess'));
        console.log('Redirecting to agent dashboard...');
        // Add a small delay to ensure state is properly set
        setTimeout(() => {
          navigate('/agent-dashboard');
        }, 100);
      } else {
        // If backend indicates unverified, route to dedicated verification page
        if ((result as any).code === 'UNVERIFIED' || /verify/i.test(result.message || '')) {
          window.location.href = `/verify-email?email=${encodeURIComponent(values.email)}`;
        } else {
          message.error(result.message || t('agentLogin.loginFailed'));
        }
      }
    } catch (error) {
      console.error('Agent login error:', error);
      message.error(t('agentLogin.loginError'));
    } finally {
      setLoading(false);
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
          maxWidth: '400px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
          borderRadius: '12px',
          border: 'none'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <Title level={2} style={{ color: '#1890ff', marginBottom: '8px' }}>
            {t('agentLogin.title')}
          </Title>
          <Text type="secondary">
            {t('agentLogin.subtitle')}
          </Text>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleLogin}
          size="large"
        >
          <Form.Item
            name="email"
            rules={[
              { required: true, message: t('agentLogin.enterEmail') },
              { type: 'email', message: t('agentLogin.validEmail') }
            ]}
          >
            <Input
              prefix={<MailOutlined style={{ color: '#bfbfbf' }} />}
              placeholder={t('agentLogin.email')}
              style={{ borderRadius: '8px' }}
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: t('agentLogin.enterPassword') },
              { min: 6, message: t('agentLogin.passwordMin') }
            ]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#bfbfbf' }} />}
              placeholder={t('agentLogin.password')}
              style={{ borderRadius: '8px' }}
            />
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
              {t('agentLogin.signIn')}
            </Button>
          </Form.Item>
          {/* OTP handled in dedicated /verify-email page */}
        </Form>

        <Divider>
          <Text type="secondary">{t('agentLogin.or')}</Text>
        </Divider>

        <div style={{ textAlign: 'center' }}>
          <Text type="secondary">
            {t('agentLogin.noAccount')}{' '}
            <Link to="/agent-signup" style={{ color: '#1890ff', fontWeight: '600' }}>
              {t('agentLogin.signUpHere')}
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
            {t('agentLogin.needHelp')}
          </Text>
        </div>
      </Card>
    </div>
  );
};

export default AgentLoginPage; 