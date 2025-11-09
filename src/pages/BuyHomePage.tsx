import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Typography,
  Row,
  Col,
  Card,
  Button,
  Space,
  Tag,
  Form,
  Input,
  Select,
  InputNumber,
  message,
  Steps,
  Statistic,
  Checkbox
} from 'antd';
import {
  HomeOutlined,
  SearchOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  DollarCircleOutlined,
  PhoneOutlined,
  CheckCircleOutlined,
  FileProtectOutlined,
  CustomerServiceOutlined,
  EnvironmentOutlined
} from '@ant-design/icons';
import Footer from '../components/Footer';

const { Title, Paragraph, Text } = Typography;
const { TextArea } = Input;

const BuyHomePage: React.FC = () => {
  const { t } = useTranslation();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (values: any) => {
    setSubmitting(true);
    try {
      // TODO: Integrate backend API for buyer lead capture
      console.log('Buy request:', values);
      message.success('Thank you! We will contact you soon with matching properties.');
    } catch (err) {
      message.error('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <React.Fragment>
      <div style={{ background: '#f8fafc' }}>
      {/* Hero Section */}
      <div
        style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          padding: '80px 0'
        }}
      >
        <div className="page-container">
          <Title style={{ color: 'white', marginBottom: 8, fontSize: '3rem' }}>Find Your Dream Home in Japan</Title>
          <Paragraph style={{ color: 'rgba(255,255,255,0.9)', maxWidth: 900, fontSize: '1.2rem' }}>
            Discover beautiful properties across Japan with our expert guidance and multilingual support. 
            From modern apartments in Tokyo to traditional houses in Kyoto, we help you find the perfect home.
          </Paragraph>
          <Space size={[12, 12]} wrap style={{ marginTop: 24 }}>
            <Tag color="gold" style={{ fontSize: '14px', padding: '4px 12px' }}>Verified Properties</Tag>
            <Tag color="blue" style={{ fontSize: '14px', padding: '4px 12px' }}>Multilingual Support</Tag>
            <Tag color="green" style={{ fontSize: '14px', padding: '4px 12px' }}>Expert Guidance</Tag>
            <Tag color="purple" style={{ fontSize: '14px', padding: '4px 12px' }}>24/7 Assistance</Tag>
          </Space>
        </div>
      </div>

      {/* Value Props */}
      <div className="page-container" style={{ padding: '60px 0' }}>
        <Row gutter={[24, 24]}>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 16, border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.06)', height: '100%' }}>
              <Space align="start" direction="vertical" style={{ width: '100%' }}>
                <SearchOutlined style={{ fontSize: 32, color: '#667eea' }} />
                <div>
                  <Title level={4} style={{ marginBottom: 8 }}>Extensive Property Database</Title>
                  <Paragraph style={{ marginBottom: 0, color: '#475569' }}>
                    Browse thousands of verified properties across Japan. From modern apartments to traditional houses, 
                    find exactly what you're looking for.
                  </Paragraph>
                </div>
              </Space>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 16, border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.06)', height: '100%' }}>
              <Space align="start" direction="vertical" style={{ width: '100%' }}>
                <TeamOutlined style={{ fontSize: 32, color: '#764ba2' }} />
                <div>
                  <Title level={4} style={{ marginBottom: 8 }}>Expert Real Estate Agents</Title>
                  <Paragraph style={{ marginBottom: 0, color: '#475569' }}>
                    Work with experienced agents who understand your needs and speak your language. 
                    Get personalized guidance throughout your home buying journey.
                  </Paragraph>
                </div>
              </Space>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 16, border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.06)', height: '100%' }}>
              <Space align="start" direction="vertical" style={{ width: '100%' }}>
                <SafetyCertificateOutlined style={{ fontSize: 32, color: '#22c55e' }} />
                <div>
                  <Title level={4} style={{ marginBottom: 8 }}>Secure & Transparent Process</Title>
                  <Paragraph style={{ marginBottom: 0, color: '#475569' }}>
                    All properties are verified and legal. We ensure complete transparency in pricing, 
                    contracts, and documentation throughout the process.
                  </Paragraph>
                </div>
              </Space>
            </Card>
          </Col>
        </Row>
      </div>

      {/* Process & Metrics */}
      <div style={{ background: 'white' }}>
        <div className="page-container" style={{ padding: '60px 0' }}>
          <Row gutter={[24, 24]} align="middle">
            <Col xs={24} md={14}>
              <Title level={3} style={{ marginBottom: 24 }}>How We Help You Find Your Home</Title>
              <Steps
                direction="vertical"
                items={[
                  { 
                    title: 'Tell Us What You Need', 
                    description: 'Fill out our form with your preferences, budget, and requirements. Our team will understand exactly what you\'re looking for.' 
                  },
                  { 
                    title: 'Get Matched Properties', 
                    description: 'We\'ll send you a curated list of properties that match your criteria, complete with photos, details, and virtual tours.' 
                  },
                  { 
                    title: 'Schedule Viewings', 
                    description: 'Book property viewings at your convenience. Our agents will accompany you and answer all your questions.' 
                  },
                  { 
                    title: 'Make an Offer', 
                    description: 'When you find the perfect home, we\'ll help you make an offer and negotiate the best terms.' 
                  },
                  { 
                    title: 'Complete the Purchase', 
                    description: 'We guide you through all paperwork, legal requirements, and ensure a smooth closing process.' 
                  }
                ]}
              />
            </Col>
            <Col xs={24} md={10}>
              <Card style={{ borderRadius: 16, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
                <Title level={4} style={{ marginBottom: 24 }}>Why Choose SeaHome Net?</Title>
                <Row gutter={[16, 24]}>
                  <Col span={12}>
                    <Statistic title="Properties Listed" value={5000} suffix="+" />
                  </Col>
                  <Col span={12}>
                    <Statistic title="Happy Customers" value={2500} suffix="+" />
                  </Col>
                  <Col span={12}>
                    <Statistic title="Cities Covered" value={50} suffix="+" />
                  </Col>
                  <Col span={12}>
                    <Statistic title="Success Rate" value={95} suffix="%" />
                  </Col>
                </Row>
              </Card>
            </Col>
          </Row>
        </div>
      </div>

      {/* Contact Form */}
      <div className="page-container" style={{ padding: '60px 0 80px' }}>
        <Row gutter={[24, 24]}>
          <Col xs={24} md={14}>
            <Card style={{ borderRadius: 16, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
              <Title level={3} style={{ marginBottom: 8 }}>Tell Us What You're Looking For</Title>
              <Paragraph style={{ color: '#475569', marginBottom: 24 }}>
                Fill out this form and our team will find the perfect properties that match your requirements.
              </Paragraph>
              <Form layout="vertical" onFinish={handleSubmit} disabled={submitting}>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item name="name" label="Your Name" rules={[{ required: true, message: 'Please enter your name' }]}>
                      <Input size="large" placeholder="John Doe" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email', message: 'Please enter a valid email' }]}>
                      <Input size="large" placeholder="you@example.com" />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item name="phone" label="Phone Number">
                      <Input size="large" placeholder="+81-3-1234-5678" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item name="preferredLocation" label="Preferred Location" rules={[{ required: true, message: 'Please enter preferred location' }]}>
                      <Input size="large" placeholder="Tokyo, Osaka, Yokohama..." />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item name="propertyType" label="Property Type" rules={[{ required: true }]}>
                      <Select size="large" placeholder="Select property type">
                        <Select.Option value="apartment">Apartment</Select.Option>
                        <Select.Option value="house">House</Select.Option>
                        <Select.Option value="condo">Condominium</Select.Option>
                        <Select.Option value="mansion">Mansion</Select.Option>
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item name="budget" label="Budget (¥)">
                      <InputNumber 
                        size="large" 
                        style={{ width: '100%' }} 
                        min={0} 
                        step={1000000} 
                        placeholder="10,000,000" 
                        formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col xs={24} md={8}>
                    <Form.Item name="bedrooms" label="Bedrooms">
                      <Select size="large" placeholder="Any">
                        <Select.Option value="1">1</Select.Option>
                        <Select.Option value="2">2</Select.Option>
                        <Select.Option value="3">3</Select.Option>
                        <Select.Option value="4">4+</Select.Option>
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={8}>
                    <Form.Item name="bathrooms" label="Bathrooms">
                      <Select size="large" placeholder="Any">
                        <Select.Option value="1">1</Select.Option>
                        <Select.Option value="2">2</Select.Option>
                        <Select.Option value="3">3+</Select.Option>
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={8}>
                    <Form.Item name="size" label="Minimum Size (sqm)">
                      <InputNumber size="large" style={{ width: '100%' }} min={0} step={10} placeholder="50" />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item label="Must Have Features">
                  <Checkbox.Group>
                    <Row gutter={[16, 8]}>
                      <Col span={8}>
                        <Checkbox value="parking">Parking</Checkbox>
                      </Col>
                      <Col span={8}>
                        <Checkbox value="furnished">Furnished</Checkbox>
                      </Col>
                      <Col span={8}>
                        <Checkbox value="pet-friendly">Pet Friendly</Checkbox>
                      </Col>
                      <Col span={8}>
                        <Checkbox value="near-station">Near Station</Checkbox>
                      </Col>
                      <Col span={8}>
                        <Checkbox value="balcony">Balcony</Checkbox>
                      </Col>
                      <Col span={8}>
                        <Checkbox value="elevator">Elevator</Checkbox>
                      </Col>
                    </Row>
                  </Checkbox.Group>
                </Form.Item>
                <Form.Item name="notes" label="Additional Requirements">
                  <TextArea rows={4} placeholder="Tell us anything else that's important to you..." />
                </Form.Item>
                <Button type="primary" htmlType="submit" size="large" loading={submitting} style={{ background: '#667eea', borderColor: '#667eea', width: '100%' }}>
                  Find My Dream Home
                </Button>
              </Form>
            </Card>
          </Col>
          <Col xs={24} md={10}>
            <Space direction="vertical" size={16} style={{ width: '100%' }}>
              <Card style={{ borderRadius: 16, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
                <Space align="start">
                  <SafetyCertificateOutlined style={{ fontSize: 28, color: '#22c55e' }} />
                  <div>
                    <Title level={4} style={{ marginBottom: 8 }}>Why Work With Us?</Title>
                    <ul style={{ margin: 0, paddingLeft: 18, color: '#475569' }}>
                      <li>Free property search and consultation</li>
                      <li>Multilingual support in English, Japanese, and more</li>
                      <li>Verified and legal properties only</li>
                      <li>Expert guidance through the entire process</li>
                      <li>No hidden fees or surprises</li>
                    </ul>
                  </div>
                </Space>
              </Card>
              <Card style={{ borderRadius: 16, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
                <Space align="start">
                  <CustomerServiceOutlined style={{ fontSize: 28, color: '#667eea' }} />
                  <div>
                    <Title level={4} style={{ marginBottom: 8 }}>Need Immediate Help?</Title>
                    <Paragraph style={{ marginBottom: 12, color: '#475569' }}>
                      Our team is available 24/7 to answer your questions and help you find your perfect home.
                    </Paragraph>
                    <Button icon={<PhoneOutlined />} href="tel:+81468766363" size="large">
                      +81-4-6876-6363
                    </Button>
                  </div>
                </Space>
              </Card>
              <Card style={{ borderRadius: 16, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
                <Title level={4} style={{ marginBottom: 12 }}>Our Services</Title>
                <Space size={[8, 8]} wrap>
                  <Tag icon={<CheckCircleOutlined />} color="success">Property Search</Tag>
                  <Tag icon={<CheckCircleOutlined />} color="success">Viewing Arrangements</Tag>
                  <Tag icon={<CheckCircleOutlined />} color="success">Price Negotiation</Tag>
                  <Tag icon={<CheckCircleOutlined />} color="success">Legal Support</Tag>
                  <Tag icon={<CheckCircleOutlined />} color="success">Documentation</Tag>
                  <Tag icon={<CheckCircleOutlined />} color="success">Post-Purchase Support</Tag>
                </Space>
              </Card>
            </Space>
          </Col>
        </Row>
      </div>
      </div>
      
      <Footer />
    </React.Fragment>
  );
};

export default BuyHomePage;

