import React, { useState } from 'react';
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
  Collapse,
  Steps,
  Statistic,
  Upload
} from 'antd';
import {
  HomeOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  DollarCircleOutlined,
  PhoneOutlined,
  CheckCircleOutlined,
  FileProtectOutlined,
  CustomerServiceOutlined,
  InboxOutlined
} from '@ant-design/icons';
import type { UploadFile } from 'antd/es/upload/interface';

const { Title, Paragraph, Text } = Typography;
const { TextArea } = Input;
const { Panel } = Collapse;

const SellPropertyPage: React.FC = () => {
  const [submitting, setSubmitting] = useState(false);
  const [photoFiles, setPhotoFiles] = useState<UploadFile[]>([]);

  const normFile = (e: any) => {
    if (Array.isArray(e)) return e;
    return e?.fileList;
  };

  const handleSubmit = async (values: any) => {
    setSubmitting(true);
    try {
      // TODO: Integrate backend API for lead capture
      console.log('Sell request:', values);
      message.success('Thank you! Our team will contact you shortly.');
    } catch (err) {
      message.error('Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ background: '#f8fafc' }}>
      {/* Hero Section */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0ea5e9 0%, #22c55e 100%)',
          color: 'white',
          padding: '80px 0'
        }}
      >
        <div className="page-container">
          <Title style={{ color: 'white', marginBottom: 8 }}>Sell Your Property with Us</Title>
          <Paragraph style={{ color: 'rgba(255,255,255,0.9)', maxWidth: 900 }}>
            We become your dedicated management and real estate company. We market your apartment, manage
            tenants and operations, and coordinate a trusted third‑party guarantee company on your behalf.
            Our goal is simple: secure the best customer, protect your asset, and maximize returns—hassle free.
          </Paragraph>
          <Space size={[12, 12]} wrap>
            <Tag color="gold">Full-Service Management</Tag>
            <Tag color="blue">Tenant Screening</Tag>
            <Tag color="green">Guarantee Company Arranged</Tag>
            <Tag color="purple">Trusted Repairs & Maintenance</Tag>
          </Space>
        </div>
      </div>

      {/* Value Props */}
      <div className="page-container" style={{ padding: '40px 0' }}>
        <Row gutter={[24, 24]}>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 16, border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.06)' }}>
              <Space align="start">
                <HomeOutlined style={{ fontSize: 28, color: '#0ea5e9' }} />
                <div>
                  <Title level={4} style={{ marginBottom: 8 }}>End‑to‑End Management</Title>
                  <Paragraph style={{ marginBottom: 0, color: '#475569' }}>
                    Marketing, viewings, contract, key handover, rent collection, inspections, and more.
                  </Paragraph>
                </div>
              </Space>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 16, border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.06)' }}>
              <Space align="start">
                <FileProtectOutlined style={{ fontSize: 28, color: '#22c55e' }} />
                <div>
                  <Title level={4} style={{ marginBottom: 8 }}>Guarantee Company Setup</Title>
                  <Paragraph style={{ marginBottom: 0, color: '#475569' }}>
                    We coordinate a reliable third‑party guarantor to safeguard rent and obligations.
                  </Paragraph>
                </div>
              </Space>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 16, border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.06)' }}>
              <Space align="start">
                <TeamOutlined style={{ fontSize: 28, color: '#8b5cf6' }} />
                <div>
                  <Title level={4} style={{ marginBottom: 8 }}>Top‑Quality Tenants</Title>
                  <Paragraph style={{ marginBottom: 0, color: '#475569' }}>
                    Multilingual screening, corporate clients, and relocation partners for the best fit.
                  </Paragraph>
                </div>
              </Space>
            </Card>
          </Col>
        </Row>
      </div>

      {/* Process & Metrics */}
      <div style={{ background: 'white' }}>
        <div className="page-container" style={{ padding: '40px 0' }}>
          <Row gutter={[24, 24]} align="middle">
            <Col xs={24} md={14}>
              <Title level={3} style={{ marginBottom: 16 }}>How It Works</Title>
              <Steps
                direction="vertical"
                items={[
                  { title: 'Consultation', description: 'We assess your property and goals' },
                  { title: 'Management & Guarantee', description: 'We sign management, arrange guarantor' },
                  { title: 'Marketing & Viewings', description: 'Listings, campaigns, and in‑person tours' },
                  { title: 'Tenant Selection', description: 'Screening, contract, and move‑in logistics' },
                  { title: 'Ongoing Care', description: 'Rent collection, maintenance, and reporting' }
                ]}
              />
            </Col>
            <Col xs={24} md={10}>
              <Card style={{ borderRadius: 16, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
                <Title level={4} style={{ marginBottom: 16 }}>Performance at a Glance</Title>
                <Row gutter={[16, 16]}>
                  <Col span={12}>
                    <Statistic title="Avg. Days to Let" value={14} suffix="days" />
                  </Col>
                  <Col span={12}>
                    <Statistic title="Occupancy" value={97} suffix="%" />
                  </Col>
                  <Col span={12}>
                    <Statistic title="Owner Satisfaction" value={98} suffix="%" />
                  </Col>
                  <Col span={12}>
                    <Statistic title="Cities Covered" value={20} />
                  </Col>
                </Row>
              </Card>
            </Col>
          </Row>
        </div>
      </div>

      {/* Contact Form */}
      <div className="page-container" style={{ padding: '40px 0 80px' }}>
        <Row gutter={[24, 24]}>
          <Col xs={24} md={14}>
            <Card style={{ borderRadius: 16, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
              <Title level={3} style={{ marginBottom: 8 }}>Get Your Free Management Proposal</Title>
              <Paragraph style={{ color: '#475569', marginBottom: 24 }}>
                Share a few details and our team will prepare a tailored plan to manage and market your property.
              </Paragraph>
              <Form layout="vertical" onFinish={handleSubmit} disabled={submitting}>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item name="name" label="Your Name" rules={[{ required: true, message: 'Please enter your name' }]}>
                      <Input size="large" placeholder="John Doe" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email', message: 'Enter a valid email' }]}>
                      <Input size="large" placeholder="you@example.com" />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item name="phone" label="Phone">
                      <Input size="large" placeholder="+81-3-1234-5678" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item name="city" label="City/Area" rules={[{ required: true, message: 'Enter a city or area' }]}>
                      <Input size="large" placeholder="Tokyo, Osaka, Yokohama..." />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item name="propertyType" label="Property Type" rules={[{ required: true }]}>
                      <Select size="large" placeholder="Select">
                        <Select.Option value="apartment">Apartment</Select.Option>
                        <Select.Option value="house">House</Select.Option>
                        <Select.Option value="condo">Condominium</Select.Option>
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item name="expectedRent" label="Target Monthly Rent (¥)">
                      <InputNumber size="large" style={{ width: '100%' }} min={0} step={10000} placeholder="150,000" />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item name="address" label="Property Address" rules={[{ required: true, message: 'Enter the property address' }]}>
                  <Input size="large" placeholder="Street, Ward/City, Prefecture" />
                </Form.Item>
                <Form.Item 
                  name="photos"
                  label="Property Photos (up to 6)"
                  valuePropName="fileList"
                  getValueFromEvent={normFile}
                  extra="Upload clear images of the exterior, living areas, kitchen, bathroom, and any highlights."
                >
                  <Upload.Dragger
                    name="photos"
                    multiple
                    accept="image/*"
                    listType="picture-card"
                    maxCount={6}
                    beforeUpload={() => false}
                    fileList={photoFiles}
                    onChange={({ fileList }) => setPhotoFiles(fileList.slice(0, 6))}
                  >
                    <p className="ant-upload-drag-icon">
                      <InboxOutlined />
                    </p>
                    <p className="ant-upload-text">Click or drag images to this area to upload</p>
                    <p className="ant-upload-hint">Maximum 6 images. JPG/PNG preferred.</p>
                  </Upload.Dragger>
                </Form.Item>
                <Form.Item name="notes" label="Notes">
                  <TextArea rows={5} placeholder="Tell us more about your property, preferences, timing, etc." />
                </Form.Item>
                <Button type="primary" htmlType="submit" size="large" loading={submitting} style={{ background: '#0ea5e9', borderColor: '#0ea5e9' }}>
                  Request Proposal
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
                    <Title level={4} style={{ marginBottom: 8 }}>Why Owners Choose Us</Title>
                    <ul style={{ margin: 0, paddingLeft: 18, color: '#475569' }}>
                      <li>Dedicated management company for your unit</li>
                      <li>Third‑party guarantee company arranged by us</li>
                      <li>Corporate & international tenant channels</li>
                      <li>Transparent fees and monthly reporting</li>
                    </ul>
                  </div>
                </Space>
              </Card>
              <Card style={{ borderRadius: 16, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
                <Space align="start">
                  <CustomerServiceOutlined style={{ fontSize: 28, color: '#0ea5e9' }} />
                  <div>
                    <Title level={4} style={{ marginBottom: 8 }}>Talk to Us</Title>
                    <Paragraph style={{ marginBottom: 12, color: '#475569' }}>
                      Prefer a quick call? Our specialists are happy to help in English or Japanese.
                    </Paragraph>
                    <Button icon={<PhoneOutlined />} href="tel:+81468766363">
                      +81-4-6876-6363
                    </Button>
                  </div>
                </Space>
              </Card>
              <Card style={{ borderRadius: 16, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
                <Title level={4} style={{ marginBottom: 8 }}>Included Services</Title>
                <Space size={[8, 8]} wrap>
                  <Tag icon={<CheckCircleOutlined />} color="success">Marketing</Tag>
                  <Tag icon={<CheckCircleOutlined />} color="success">Viewings</Tag>
                  <Tag icon={<CheckCircleOutlined />} color="success">Contracts</Tag>
                  <Tag icon={<CheckCircleOutlined />} color="success">Rent Collection</Tag>
                  <Tag icon={<CheckCircleOutlined />} color="success">Inspections</Tag>
                  <Tag icon={<CheckCircleOutlined />} color="success">Repairs</Tag>
                </Space>
              </Card>
            </Space>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default SellPropertyPage;


