import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import {
  Typography,
  Form,
  Input,
  Button,
  Card,
  message,
  Row,
  Col,
  Space,
  Divider
} from 'antd';
import {
  UserOutlined,
  LockOutlined,
  ShoppingOutlined,
  LoginOutlined
} from '@ant-design/icons';
import { useFurnitureVendorAuth } from '../contexts/FurnitureVendorAuthContext';
import { useAuth } from '../contexts/AuthContext';

const { Title, Text, Paragraph } = Typography;

const FurnitureVendorLogin: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login, isAuthenticated: isFurnitureVendorAuthenticated } = useFurnitureVendorAuth();
  const { isAuthenticated: isAdminAuthenticated, user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  // Redirect if already authenticated
  useEffect(() => {
    if (isFurnitureVendorAuthenticated) {
      navigate('/furniture-vendor/dashboard');
    } else if (isAdminAuthenticated && user?.role === 'admin') {
      navigate('/furniture-vendor/dashboard');
    }
  }, [isFurnitureVendorAuthenticated, isAdminAuthenticated, user, navigate]);

  const handleLogin = async (values: any) => {
    try {
      setLoading(true);
      await login(values.email, values.password);
      message.success(t('furnitureVendorLogin.loginSuccess'));
      navigate('/furniture-vendor/dashboard');
    } catch (error: any) {
      message.error(error.response?.data?.message || t('furnitureVendorLogin.loginFailed'));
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
      <Row gutter={[32, 32]} style={{ width: '100%', maxWidth: '1200px' }}>
        {/* Left Side - Welcome Content */}
        <Col xs={24} lg={12}>
          <div style={{ 
            color: 'white', 
            padding: '40px',
            textAlign: 'center'
          }}>
            <ShoppingOutlined style={{ fontSize: '80px', marginBottom: '24px' }} />
            <Title level={1} style={{ color: 'white', marginBottom: '16px' }}>
              {t('furnitureVendorLogin.title')}
            </Title>
            <Paragraph style={{ 
              color: 'rgba(255, 255, 255, 0.9)', 
              fontSize: '18px',
              marginBottom: '32px',
              lineHeight: 1.6
            }}>
              {t('furnitureVendorLogin.subtitle')}
            </Paragraph>
            
            <div style={{ textAlign: 'left', maxWidth: '400px', margin: '0 auto' }}>
              <Space direction="vertical" size="large" style={{ width: '100%' }}>
                <div>
                  <Title level={4} style={{ color: 'white', margin: 0 }}>
                    📊 {t('furnitureVendorLogin.features.analytics')}
                  </Title>
                  <Text style={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                    {t('furnitureVendorLogin.features.analyticsDesc')}
                  </Text>
                </div>
                <div>
                  <Title level={4} style={{ color: 'white', margin: 0 }}>
                    🛍️ {t('furnitureVendorLogin.features.management')}
                  </Title>
                  <Text style={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                    {t('furnitureVendorLogin.features.managementDesc')}
                  </Text>
                </div>
                <div>
                  <Title level={4} style={{ color: 'white', margin: 0 }}>
                    💰 {t('furnitureVendorLogin.features.orders')}
                  </Title>
                  <Text style={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                    {t('furnitureVendorLogin.features.ordersDesc')}
                  </Text>
                </div>
              </Space>
            </div>
          </div>
        </Col>

        {/* Right Side - Login Form */}
        <Col xs={24} lg={12}>
          <Card
            style={{
              borderRadius: '16px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
              border: 'none'
            }}
            styles={{
          body: {
            padding: '40px'
          }
        }}
          >
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <LoginOutlined style={{ fontSize: '48px', color: '#1890ff', marginBottom: '16px' }} />
              <Title level={2} style={{ margin: 0, color: '#262626' }}>
                {t('furnitureVendorLogin.title')}
              </Title>
              <Text type="secondary" style={{ fontSize: '16px' }}>
                {t('furnitureVendorLogin.subtitle')}
              </Text>
            </div>

            <Form
              form={form}
              name="furniture_vendor_login"
              onFinish={handleLogin}
              layout="vertical"
              requiredMark={false}
            >
              <Form.Item
                name="email"
                label={t('furnitureVendorLogin.email')}
                rules={[
                  { required: true, message: t('furnitureVendorLogin.enterEmail') },
                  { type: 'email', message: t('furnitureVendorLogin.validEmail') }
                ]}
              >
                <Input
                  prefix={<UserOutlined />}
                  placeholder="vendor@example.com"
                  size="large"
                  style={{ borderRadius: '8px' }}
                />
              </Form.Item>

              <Form.Item
                name="password"
                label={t('furnitureVendorLogin.password')}
                rules={[{ required: true, message: t('furnitureVendorLogin.enterPassword') }]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder={t('furnitureVendorLogin.password')}
                  size="large"
                  style={{ borderRadius: '8px' }}
                />
              </Form.Item>

              <Form.Item style={{ marginBottom: '16px' }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  size="large"
                  block
                  style={{
                    borderRadius: '8px',
                    height: '48px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    border: 'none'
                  }}
                  icon={<LoginOutlined />}
                >
                  {t('furnitureVendorLogin.signIn')}
                </Button>
              </Form.Item>
            </Form>

            <Divider style={{ margin: '24px 0' }}>
              <Text type="secondary">{t('furnitureVendorLogin.noAccount')}</Text>
            </Divider>

            <div style={{ textAlign: 'center' }}>
              <Text type="secondary" style={{ marginRight: '8px' }}>
                {t('furnitureVendorLogin.noAccount')}
              </Text>
              <Link to="/furniture-vendor/register" style={{ fontWeight: 'bold' }}>
                {t('furnitureVendorLogin.registerHere')}
              </Link>
            </div>

            <div style={{ textAlign: 'center', marginTop: '16px' }}>
              <Link to="/" style={{ color: '#1890ff' }}>
                ← {t('hero.title', 'Back to Homepage')}
              </Link>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default FurnitureVendorLogin;

