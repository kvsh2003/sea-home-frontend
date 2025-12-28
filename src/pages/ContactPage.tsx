import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Typography, 
  Row, 
  Col, 
  Card, 
  Form, 
  Input, 
  Button, 
  Select,
  Space,
  Divider,
  message
} from 'antd';
import { 
  PhoneOutlined, 
  MailOutlined, 
  EnvironmentOutlined,
  ClockCircleOutlined,
  MessageOutlined
} from '@ant-design/icons';
import Footer from '../components/Footer';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const ContactPage: React.FC = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();

  const handleSubmit = async (values: any) => {
    try {
      // TODO: Implement contact form submission to backend API
      // This should send the contact form data to an appropriate endpoint
      message.success(t('contact.form.successMessage'));
      form.resetFields();
    } catch (error) {
      console.error('Error submitting contact form:', error);
      message.error(t('contact.form.errorMessage'));
    }
  };

  const contactInfo = [
    {
      icon: <PhoneOutlined />,
      key: 'phone'
    },
    {
      icon: <MailOutlined />,
      key: 'email'
    },
    {
      icon: <EnvironmentOutlined />,
      key: 'office'
    },
    {
      icon: <ClockCircleOutlined />,
      key: 'hours'
    }
  ];

  return (
    <React.Fragment>
      <div style={{ padding: '40px 0' }}>
      <div className="page-container">
        {/* Hero Section */}
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <Title level={1} className="section-title">
            {t('contact.title')}
          </Title>
          <Paragraph className="section-subtitle">
            {t('contact.subtitle')}
          </Paragraph>
        </div>

        <Row gutter={[32, 32]}>
          {/* Contact Form */}
          <Col xs={24} lg={14}>
            <Card title={<><MessageOutlined /> {t('contact.form.title')}</>}>
              <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
              >
                <Row gutter={[16, 16]}>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      name="firstName"
                      label={t('contact.form.firstName')}
                      rules={[{ required: true, message: t('contact.form.enterFirstName') }]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      name="lastName"
                      label={t('contact.form.lastName')}
                      rules={[{ required: true, message: t('contact.form.enterLastName') }]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                </Row>

                <Row gutter={[16, 16]}>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      name="email"
                      label={t('contact.form.email')}
                      rules={[
                        { required: true, message: t('contact.form.enterEmail') },
                        { type: 'email', message: t('contact.form.validEmail') }
                      ]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      name="phone"
                      label={t('contact.form.phone')}
                      rules={[{ required: true, message: t('contact.form.enterPhone') }]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                </Row>

                <Form.Item
                  name="inquiryType"
                  label={t('contact.form.inquiryType')}
                  rules={[{ required: true, message: t('contact.form.selectInquiry') }]}
                >
                  <Select placeholder={t('contact.form.selectInquiryType')}>
                    <Option value="property-search">{t('contact.inquiryTypes.propertySearch')}</Option>
                    <Option value="property-listing">{t('contact.inquiryTypes.propertyListing')}</Option>
                    <Option value="student-housing">{t('contact.inquiryTypes.studentHousing')}</Option>
                    <Option value="short-term">{t('contact.inquiryTypes.shortTerm')}</Option>
                    <Option value="general">{t('contact.inquiryTypes.general')}</Option>
                    <Option value="support">{t('contact.inquiryTypes.support')}</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="preferredLocation"
                  label={t('contact.form.preferredLocation')}
                >
                  <Select
                    mode="multiple"
                    placeholder={t('contact.form.selectLocations')}
                    allowClear
                  >
                    <Option value="tokyo">{t('contact.locations.tokyo')}</Option>
                    <Option value="osaka">{t('contact.locations.osaka')}</Option>
                    <Option value="kyoto">{t('contact.locations.kyoto')}</Option>
                    <Option value="yokohama">{t('contact.locations.yokohama')}</Option>
                    <Option value="nagoya">{t('contact.locations.nagoya')}</Option>
                    <Option value="sapporo">{t('contact.locations.sapporo')}</Option>
                    <Option value="fukuoka">{t('contact.locations.fukuoka')}</Option>
                    <Option value="kobe">{t('contact.locations.kobe')}</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="budget"
                  label={t('contact.form.budget')}
                >
                  <Select placeholder={t('contact.form.selectBudget')}>
                    <Option value="under-100k">{t('contact.budgetRanges.under100k')}</Option>
                    <Option value="100k-150k">{t('contact.budgetRanges.100k150k')}</Option>
                    <Option value="150k-200k">{t('contact.budgetRanges.150k200k')}</Option>
                    <Option value="200k-300k">{t('contact.budgetRanges.200k300k')}</Option>
                    <Option value="over-300k">{t('contact.budgetRanges.over300k')}</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="message"
                  label={t('contact.form.message')}
                  rules={[{ required: true, message: t('contact.form.enterMessage') }]}
                >
                  <TextArea rows={6} placeholder={t('contact.form.messagePlaceholder')} />
                </Form.Item>

                <Form.Item>
                  <Button type="primary" htmlType="submit" size="large" block>
                    {t('contact.form.sendMessage')}
                  </Button>
                </Form.Item>
              </Form>
            </Card>
          </Col>

          {/* Contact Information */}
          <Col xs={24} lg={10}>
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              {contactInfo.map((info, index) => (
                <Card key={index} size="small">
                  <Space>
                    <div style={{ fontSize: '24px', color: '#1890ff' }}>
                      {info.icon}
                    </div>
                    <div>
                      <Text strong style={{ display: 'block' }}>
                        {t(`contact.info.${info.key}.title`)}
                      </Text>
                      <Text style={{ display: 'block', fontSize: '1.1rem' }}>
                        {t(`contact.info.${info.key}.content`)}
                      </Text>
                      <Text type="secondary" style={{ fontSize: '0.9rem' }}>
                        {t(`contact.info.${info.key}.description`)}
                      </Text>
                    </div>
                  </Space>
                </Card>
              ))}
            </Space>

            <Divider />

                         <Card title={t('contact.officeLocation.title')}>
               <Paragraph>
                 <strong>{t('contact.officeLocation.headquarters')}</strong><br />
                 {t('contact.officeLocation.address1')}<br />
                 {t('contact.officeLocation.address2')}
               </Paragraph>
               <Paragraph>
                 <strong>{t('contact.officeLocation.nearestStation')}</strong> {t('contact.officeLocation.station')}
               </Paragraph>
             </Card>

            <Card title={t('contact.languages.title')}>
              <Space wrap>
                <Text>{t('contact.languages.japanese')}</Text>
                <Text>{t('contact.languages.english')}</Text>
                <Text>{t('contact.languages.chinese')}</Text>
                <Text>{t('contact.languages.korean')}</Text>
                <Text>{t('contact.languages.spanish')}</Text>
                <Text>{t('contact.languages.french')}</Text>
              </Space>
            </Card>
          </Col>
        </Row>

        {/* FAQ Section */}
        <div style={{ marginTop: 60 }}>
          <Title level={2} className="section-title">
            {t('contact.faq.title')}
          </Title>
          
          <Row gutter={[32, 32]}>
            <Col xs={24} md={12}>
              <Card title={t('contact.faq.q1.question')}>
                <Paragraph>
                  {t('contact.faq.q1.answer')}
                </Paragraph>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card title={t('contact.faq.q2.question')}>
                <Paragraph>
                  {t('contact.faq.q2.answer')}
                </Paragraph>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card title={t('contact.faq.q3.question')}>
                <Paragraph>
                  {t('contact.faq.q3.answer')}
                </Paragraph>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card title={t('contact.faq.q4.question')}>
                <Paragraph>
                  {t('contact.faq.q4.answer')}
                </Paragraph>
              </Card>
            </Col>
          </Row>
        </div>
      </div>
      </div>
      
      <Footer />
    </React.Fragment>
  );
};

export default ContactPage; 