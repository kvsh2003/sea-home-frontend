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
  MailOutlined,
  PhoneOutlined,
  HomeOutlined,
  TeamOutlined,
  GlobalOutlined,
  UserAddOutlined
} from '@ant-design/icons';
import { useFurnitureVendorAuth } from '../contexts/FurnitureVendorAuthContext';
import { useAuth } from '../contexts/AuthContext';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

const FurnitureVendorRegister: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { register, isAuthenticated: isFurnitureVendorAuthenticated } = useFurnitureVendorAuth();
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

  const handleRegister = async (values: any) => {
    try {
      setLoading(true);
      await register(values);
      message.success(t(
        'furnitureVendorRegister.pendingApproval',
        'Registration submitted. Sign in after administrator approval.'
      ));
      navigate('/furniture-vendor/login');
    } catch (error: any) {
      message.error(error.response?.data?.message || t('furnitureVendorRegister.registerFailed'));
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
      <Row gutter={[32, 32]} style={{ width: '100%', maxWidth: '1400px' }}>
        {/* Left Side - Welcome Content */}
        <Col xs={24} lg={10}>
          <div style={{ 
            color: 'white', 
            padding: '40px',
            textAlign: 'center'
          }}>
            <ShoppingOutlined style={{ fontSize: '80px', marginBottom: '24px' }} />
            <Title level={1} style={{ color: 'white', marginBottom: '16px' }}>
              {t('furnitureVendorRegister.title')}
            </Title>
            <Paragraph style={{ 
              color: 'rgba(255, 255, 255, 0.9)', 
              fontSize: '18px',
              marginBottom: '32px',
              lineHeight: 1.6
            }}>
              {t('furnitureVendorRegister.subtitle')}
            </Paragraph>
            
            <div style={{ textAlign: 'left', maxWidth: '400px', margin: '0 auto' }}>
              <Space direction="vertical" size="large" style={{ width: '100%' }}>
                <div>
                  <Title level={4} style={{ color: 'white', margin: 0 }}>
                    🏪 Easy Setup
                  </Title>
                  <Text style={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                    Quick registration process with dashboard access after administrator approval
                  </Text>
                </div>
                <div>
                  <Title level={4} style={{ color: 'white', margin: 0 }}>
                    📈 Grow Your Business
                  </Title>
                  <Text style={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                    Reach new customers and increase your sales volume
                  </Text>
                </div>
                <div>
                  <Title level={4} style={{ color: 'white', margin: 0 }}>
                    🤝 Full Support
                  </Title>
                  <Text style={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                    Dedicated support team to help you succeed
                  </Text>
                </div>
              </Space>
            </div>
          </div>
        </Col>

        {/* Right Side - Registration Form */}
        <Col xs={24} lg={14}>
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
              <UserAddOutlined style={{ fontSize: '48px', color: '#1890ff', marginBottom: '16px' }} />
              <Title level={2} style={{ margin: 0, color: '#262626' }}>
                Vendor Registration
              </Title>
              <Text type="secondary" style={{ fontSize: '16px' }}>
                Create your furniture vendor account
              </Text>
            </div>

            <Form
              form={form}
              name="furniture_vendor_register"
              onFinish={handleRegister}
              layout="vertical"
              requiredMark={false}
            >
              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="companyName"
                    label="Company Name"
                    rules={[
                      { required: true, message: 'Please enter your company name' },
                      { min: 2, message: 'Company name must be at least 2 characters' }
                    ]}
                  >
                    <Input
                      prefix={<ShoppingOutlined />}
                      placeholder="Your Company Name"
                      size="large"
                      style={{ borderRadius: '8px' }}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="contactPerson"
                    label="Contact Person"
                    rules={[
                      { required: true, message: 'Please enter contact person name' },
                      { min: 2, message: 'Name must be at least 2 characters' }
                    ]}
                  >
                    <Input
                      prefix={<TeamOutlined />}
                      placeholder="Contact Person Name"
                      size="large"
                      style={{ borderRadius: '8px' }}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col xs={24} sm={12}>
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
                      placeholder="vendor@example.com"
                      size="large"
                      style={{ borderRadius: '8px' }}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="phone"
                    label="Phone Number"
                    rules={[
                      { required: true, message: 'Please enter your phone number' },
                      { min: 10, message: 'Phone number must be at least 10 characters' }
                    ]}
                  >
                    <Input
                      prefix={<PhoneOutlined />}
                      placeholder="+1234567890"
                      size="large"
                      style={{ borderRadius: '8px' }}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                name="businessLicense"
                label="Business License"
                rules={[{ required: true, message: 'Please enter your business license' }]}
              >
                <Input
                  prefix={<ShoppingOutlined />}
                  placeholder="Business license number"
                  size="large"
                  style={{ borderRadius: '8px' }}
                />
              </Form.Item>

              <Form.Item
                name={['address', 'street']}
                label="Street Address"
                rules={[{ required: true, message: 'Please enter your street address' }]}
              >
                <Input
                  prefix={<HomeOutlined />}
                  placeholder="Street address"
                  size="large"
                  style={{ borderRadius: '8px' }}
                />
              </Form.Item>

              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name={['address', 'city']}
                    label="City"
                    rules={[{ required: true, message: 'Please enter your city' }]}
                  >
                    <Input placeholder="City" size="large" style={{ borderRadius: '8px' }} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name={['address', 'state']}
                    label="State / Province / Region"
                    rules={[{ required: true, message: 'Please enter your state or prefecture' }]}
                  >
                    <Input placeholder="State / Province / Region" size="large" style={{ borderRadius: '8px' }} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name={['address', 'zipCode']}
                    label="Postal Code"
                    rules={[{ required: true, message: 'Please enter your postal code' }]}
                  >
                    <Input placeholder="Postal code" size="large" style={{ borderRadius: '8px' }} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name={['address', 'country']}
                    label="Country"
                    rules={[{ required: true, message: 'Please enter your country' }]}
                  >
                    <Input placeholder="Country" size="large" style={{ borderRadius: '8px' }} />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                name="website"
                label="Website (Optional)"
              >
                <Input
                  prefix={<GlobalOutlined />}
                  placeholder="https://yourwebsite.com"
                  size="large"
                  style={{ borderRadius: '8px' }}
                />
              </Form.Item>

              <Form.Item
                name="description"
                label="Company Description (Optional)"
              >
                <TextArea
                  placeholder="Tell us about your company and the furniture you specialize in"
                  rows={4}
                  style={{ borderRadius: '8px' }}
                />
              </Form.Item>

              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="password"
                    label="Password"
                    rules={[
                      { required: true, message: 'Please enter your password' },
                      { min: 6, message: 'Password must be at least 6 characters' }
                    ]}
                  >
                    <Input.Password
                      prefix={<LockOutlined />}
                      placeholder="Enter your password"
                      size="large"
                      style={{ borderRadius: '8px' }}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="confirmPassword"
                    label="Confirm Password"
                    rules={[
                      { required: true, message: 'Please confirm your password' },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (!value || getFieldValue('password') === value) {
                            return Promise.resolve();
                          }
                          return Promise.reject(new Error('Passwords do not match'));
                        },
                      }),
                    ]}
                  >
                    <Input.Password
                      prefix={<LockOutlined />}
                      placeholder="Confirm your password"
                      size="large"
                      style={{ borderRadius: '8px' }}
                    />
                  </Form.Item>
                </Col>
              </Row>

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
                  icon={<UserAddOutlined />}
                >
                  Create Vendor Account
                </Button>
              </Form.Item>
            </Form>

            <Divider style={{ margin: '24px 0' }}>
              <Text type="secondary">Already have an account?</Text>
            </Divider>

            <div style={{ textAlign: 'center' }}>
              <Text type="secondary" style={{ marginRight: '8px' }}>
                Already registered?
              </Text>
              <Link to="/furniture-vendor/login" style={{ fontWeight: 'bold' }}>
                Sign In Here
              </Link>
            </div>

            <div style={{ textAlign: 'center', marginTop: '16px' }}>
              <Link to="/" style={{ color: '#1890ff' }}>
                ← Back to Homepage
              </Link>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default FurnitureVendorRegister;

