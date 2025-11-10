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
import Footer from '../components/Footer';

const { Title, Paragraph, Text } = Typography;
const { TextArea } = Input;
const { Panel } = Collapse;

const SellPropertyPage: React.FC = () => {
  const { t } = useTranslation();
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
      message.success(t('sellProperty.form.submitSuccess'));
    } catch (err) {
      message.error(t('sellProperty.form.submitError'));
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
          background: 'linear-gradient(135deg, #0ea5e9 0%, #22c55e 100%)',
          color: 'white',
          padding: '80px 0'
        }}
      >
        <div className="page-container">
          <Title style={{ color: 'white', marginBottom: 8 }}>{t('sellProperty.title')}</Title>
          <Paragraph style={{ color: 'rgba(255,255,255,0.9)', maxWidth: 900 }}>
            {t('sellProperty.subtitle')}
          </Paragraph>
          <Space size={[12, 12]} wrap>
            <Tag color="gold">{t('sellProperty.tags.management')}</Tag>
            <Tag color="blue">{t('sellProperty.tags.screening')}</Tag>
            <Tag color="green">{t('sellProperty.tags.guarantee')}</Tag>
            <Tag color="purple">{t('sellProperty.tags.repairs')}</Tag>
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
                  <Title level={4} style={{ marginBottom: 8 }}>{t('sellProperty.valueProp1.title')}</Title>
                  <Paragraph style={{ marginBottom: 0, color: '#475569' }}>
                    {t('sellProperty.valueProp1.description')}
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
                  <Title level={4} style={{ marginBottom: 8 }}>{t('sellProperty.valueProp2.title')}</Title>
                  <Paragraph style={{ marginBottom: 0, color: '#475569' }}>
                    {t('sellProperty.valueProp2.description')}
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
                  <Title level={4} style={{ marginBottom: 8 }}>{t('sellProperty.valueProp3.title')}</Title>
                  <Paragraph style={{ marginBottom: 0, color: '#475569' }}>
                    {t('sellProperty.valueProp3.description')}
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
              <Title level={3} style={{ marginBottom: 16 }}>{t('sellProperty.howItWorks.title')}</Title>
              <Steps
                direction="vertical"
                items={[
                  { title: t('sellProperty.howItWorks.step1.title'), description: t('sellProperty.howItWorks.step1.description') },
                  { title: t('sellProperty.howItWorks.step2.title'), description: t('sellProperty.howItWorks.step2.description') },
                  { title: t('sellProperty.howItWorks.step3.title'), description: t('sellProperty.howItWorks.step3.description') },
                  { title: t('sellProperty.howItWorks.step4.title'), description: t('sellProperty.howItWorks.step4.description') },
                  { title: t('sellProperty.howItWorks.step5.title'), description: t('sellProperty.howItWorks.step5.description') }
                ]}
              />
            </Col>
            <Col xs={24} md={10}>
              <Card style={{ borderRadius: 16, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
                <Title level={4} style={{ marginBottom: 16 }}>{t('sellProperty.performance.title')}</Title>
                <Row gutter={[16, 16]}>
                  <Col span={12}>
                    <Statistic title={t('sellProperty.performance.avgDays')} value={14} suffix={t('sellProperty.performance.days')} />
                  </Col>
                  <Col span={12}>
                    <Statistic title={t('sellProperty.performance.occupancy')} value={97} suffix="%" />
                  </Col>
                  <Col span={12}>
                    <Statistic title={t('sellProperty.performance.satisfaction')} value={98} suffix="%" />
                  </Col>
                  <Col span={12}>
                    <Statistic title={t('sellProperty.performance.cities')} value={20} />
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
              <Title level={3} style={{ marginBottom: 8 }}>{t('sellProperty.form.title')}</Title>
              <Paragraph style={{ color: '#475569', marginBottom: 24 }}>
                {t('sellProperty.form.subtitle')}
              </Paragraph>
              <Form layout="vertical" onFinish={handleSubmit} disabled={submitting}>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item name="name" label={t('sellProperty.form.yourName')} rules={[{ required: true, message: t('sellProperty.form.enterName') }]}>
                      <Input size="large" placeholder="John Doe" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item name="email" label={t('sellProperty.form.email')} rules={[{ required: true, type: 'email', message: t('sellProperty.form.enterEmail') }]}>
                      <Input size="large" placeholder="you@example.com" />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item name="phone" label={t('sellProperty.form.phone')}>
                      <Input size="large" placeholder="+81-3-1234-5678" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item name="city" label={t('sellProperty.form.cityArea')} rules={[{ required: true, message: t('sellProperty.form.enterCity') }]}>
                      <Input size="large" placeholder="Tokyo, Osaka, Yokohama..." />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item name="propertyType" label={t('sellProperty.form.propertyType')} rules={[{ required: true }]}>
                      <Select size="large" placeholder={t('sellProperty.form.selectPropertyType')}>
                        <Select.Option value="apartment">{t('contact.inquiryTypes.propertySearch', 'Apartment')}</Select.Option>
                        <Select.Option value="house">House</Select.Option>
                        <Select.Option value="condo">Condominium</Select.Option>
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item name="expectedRent" label={t('sellProperty.form.expectedRent')}>
                      <InputNumber size="large" style={{ width: '100%' }} min={0} step={10000} placeholder="150,000" />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item name="address" label={t('sellProperty.form.address')} rules={[{ required: true, message: t('sellProperty.form.enterAddress') }]}>
                  <Input size="large" placeholder="Street, Ward/City, Prefecture" />
                </Form.Item>
                <Form.Item 
                  name="photos"
                  label={t('sellProperty.form.photos')}
                  valuePropName="fileList"
                  getValueFromEvent={normFile}
                  extra={t('sellProperty.form.photosExtra')}
                >
                  <Upload.Dragger
                    name="photos"
                    multiple
                    accept="image/*"
                    listType="picture-card"
                    maxCount={15}
                    beforeUpload={() => false}
                    fileList={photoFiles}
                    onChange={({ fileList }) => setPhotoFiles(fileList.slice(0, 15))}
                  >
                    <p className="ant-upload-drag-icon">
                      <InboxOutlined />
                    </p>
                    <p className="ant-upload-text">{t('sellProperty.form.uploadText')}</p>
                    <p className="ant-upload-hint">{t('sellProperty.form.uploadHint')}</p>
                  </Upload.Dragger>
                </Form.Item>
                <Form.Item name="notes" label={t('sellProperty.form.notes')}>
                  <TextArea rows={5} placeholder={t('sellProperty.form.notesPlaceholder')} />
                </Form.Item>
                <Button type="primary" htmlType="submit" size="large" loading={submitting} style={{ background: '#0ea5e9', borderColor: '#0ea5e9' }}>
                  {t('sellProperty.form.submit')}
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
                    <Title level={4} style={{ marginBottom: 8 }}>{t('sellProperty.why.title')}</Title>
                    <ul style={{ margin: 0, paddingLeft: 18, color: '#475569' }}>
                      <li>{t('sellProperty.why.reason1')}</li>
                      <li>{t('sellProperty.why.reason2')}</li>
                      <li>{t('sellProperty.why.reason3')}</li>
                      <li>{t('sellProperty.why.reason4')}</li>
                    </ul>
                  </div>
                </Space>
              </Card>
              <Card style={{ borderRadius: 16, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
                <Space align="start">
                  <CustomerServiceOutlined style={{ fontSize: 28, color: '#0ea5e9' }} />
                  <div>
                    <Title level={4} style={{ marginBottom: 8 }}>{t('sellProperty.talkToUs.title')}</Title>
                    <Paragraph style={{ marginBottom: 12, color: '#475569' }}>
                      {t('sellProperty.talkToUs.description')}
                    </Paragraph>
                    <Button icon={<PhoneOutlined />} href="tel:+81468766363">
                      +81-4-6876-6363
                    </Button>
                  </div>image.png
                </Space>
              </Card>
              <Card style={{ borderRadius: 16, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
                <Title level={4} style={{ marginBottom: 8 }}>{t('sellProperty.services.title')}</Title>
                <Space size={[8, 8]} wrap>
                  <Tag icon={<CheckCircleOutlined />} color="success">{t('sellProperty.services.marketing')}</Tag>
                  <Tag icon={<CheckCircleOutlined />} color="success">{t('sellProperty.services.viewings')}</Tag>
                  <Tag icon={<CheckCircleOutlined />} color="success">{t('sellProperty.services.contracts')}</Tag>
                  <Tag icon={<CheckCircleOutlined />} color="success">{t('sellProperty.services.rent')}</Tag>
                  <Tag icon={<CheckCircleOutlined />} color="success">{t('sellProperty.services.inspections')}</Tag>
                  <Tag icon={<CheckCircleOutlined />} color="success">{t('sellProperty.services.repairs')}</Tag>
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

export default SellPropertyPage;


