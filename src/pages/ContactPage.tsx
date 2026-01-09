import React, { useEffect } from 'react';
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
import { updateSEO } from '../utils/seo';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const ContactPage: React.FC = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();

  // Update SEO meta tags
  useEffect(() => {
    const contactTitle = t('contact.title', 'Contact Us');
    const contactSubtitle = t('contact.subtitle', 'Get in touch with our team. We\'re here to help you find your dream home in Japan.');
    
    updateSEO({
      title: `${contactTitle} | SeaHome Net`,
      description: contactSubtitle,
      url: window.location.href,
      type: 'website'
    });

    // Update document title
    document.title = `${contactTitle} | SeaHome Net`;
  }, [t]);

  const handleSubmit = async (values: any) => {
    try {
      // TODO: Implement contact form submission to backend API
      // This should send the contact form data to an appropriate endpoint
      message.success(t('contact.form.successMessage', 'Your message has been sent successfully! We will get back to you soon.'));
      form.resetFields();
    } catch (error) {
      console.error('Error submitting contact form:', error);
      message.error(t('contact.form.errorMessage', 'Failed to send message. Please try again.'));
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
            {t('contact.title', 'Contact Us')}
          </Title>
          <Paragraph className="section-subtitle">
            {t('contact.subtitle', 'Get in touch with our team. We\'re here to help you find your dream home in Japan.')}
          </Paragraph>
        </div>

        <Row gutter={[32, 32]}>
          {/* Contact Form */}
          <Col xs={24} lg={14}>
            <Card title={<><MessageOutlined /> {t('contact.form.title', 'Send us a Message')}</>}>
              <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
              >
                <Row gutter={[16, 16]}>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      name="firstName"
                      label={t('contact.form.firstName', 'First Name')}
                      rules={[{ required: true, message: t('contact.form.enterFirstName', 'Please enter your first name') }]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      name="lastName"
                      label={t('contact.form.lastName', 'Last Name')}
                      rules={[{ required: true, message: t('contact.form.enterLastName', 'Please enter your last name') }]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                </Row>

                <Row gutter={[16, 16]}>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      name="email"
                      label={t('contact.form.email', 'Email')}
                      rules={[
                        { required: true, message: t('contact.form.enterEmail', 'Please enter your email') },
                        { type: 'email', message: t('contact.form.validEmail', 'Please enter a valid email address') }
                      ]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      name="phone"
                      label={t('contact.form.phone', 'Phone')}
                      rules={[{ required: true, message: t('contact.form.enterPhone', 'Please enter your phone number') }]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                </Row>

                <Form.Item
                  name="inquiryType"
                  label={t('contact.form.inquiryType', 'Inquiry Type')}
                  rules={[{ required: true, message: t('contact.form.selectInquiry', 'Please select an inquiry type') }]}
                >
                  <Select placeholder={t('contact.form.selectInquiryType', 'Select inquiry type')}>
                    <Option value="property-search">{t('contact.inquiryTypes.propertySearch', 'Property Search')}</Option>
                    <Option value="property-listing">{t('contact.inquiryTypes.propertyListing', 'Property Listing')}</Option>
                    <Option value="student-housing">{t('contact.inquiryTypes.studentHousing', 'Student Housing')}</Option>
                    <Option value="short-term">{t('contact.inquiryTypes.shortTerm', 'Short Term')}</Option>
                    <Option value="general">{t('contact.inquiryTypes.general', 'General')}</Option>
                    <Option value="support">{t('contact.inquiryTypes.support', 'Support')}</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="preferredLocation"
                  label={t('contact.form.preferredLocation', 'Preferred Location')}
                >
                  <Select
                    mode="multiple"
                    placeholder={t('contact.form.selectLocations', 'Select locations')}
                    allowClear
                  >
                    <Option value="tokyo">{t('contact.locations.tokyo', 'Tokyo')}</Option>
                    <Option value="osaka">{t('contact.locations.osaka', 'Osaka')}</Option>
                    <Option value="kyoto">{t('contact.locations.kyoto', 'Kyoto')}</Option>
                    <Option value="yokohama">{t('contact.locations.yokohama', 'Yokohama')}</Option>
                    <Option value="nagoya">{t('contact.locations.nagoya', 'Nagoya')}</Option>
                    <Option value="sapporo">{t('contact.locations.sapporo', 'Sapporo')}</Option>
                    <Option value="fukuoka">{t('contact.locations.fukuoka', 'Fukuoka')}</Option>
                    <Option value="kobe">{t('contact.locations.kobe', 'Kobe')}</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="budget"
                  label={t('contact.form.budget', 'Budget')}
                >
                  <Select placeholder={t('contact.form.selectBudget', 'Select budget range')}>
                    <Option value="under-100k">{t('contact.budgetRanges.under100k', 'Under ¥100,000')}</Option>
                    <Option value="100k-150k">{t('contact.budgetRanges.100k150k', '¥100,000 - ¥150,000')}</Option>
                    <Option value="150k-200k">{t('contact.budgetRanges.150k200k', '¥150,000 - ¥200,000')}</Option>
                    <Option value="200k-300k">{t('contact.budgetRanges.200k300k', '¥200,000 - ¥300,000')}</Option>
                    <Option value="over-300k">{t('contact.budgetRanges.over300k', 'Over ¥300,000')}</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="message"
                  label={t('contact.form.message', 'Message')}
                  rules={[{ required: true, message: t('contact.form.enterMessage', 'Please enter your message') }]}
                >
                  <TextArea rows={6} placeholder={t('contact.form.messagePlaceholder', 'Enter your message here...')} />
                </Form.Item>

                <Form.Item>
                  <Button type="primary" htmlType="submit" size="large" block>
                    {t('contact.form.sendMessage', 'Send Message')}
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
                        {t(`contact.info.${info.key}.title`, info.key === 'phone' ? 'Phone' : info.key === 'email' ? 'Email' : info.key === 'office' ? 'Office' : 'Business Hours')}
                      </Text>
                      <Text style={{ display: 'block', fontSize: '1.1rem' }}>
                        {t(`contact.info.${info.key}.content`, '')}
                      </Text>
                      <Text type="secondary" style={{ fontSize: '0.9rem' }}>
                        {t(`contact.info.${info.key}.description`, '')}
                      </Text>
                    </div>
                  </Space>
                </Card>
              ))}
            </Space>

            <Divider />

                         <Card title={t('contact.officeLocation.title', 'Office Location')}>
               <Paragraph>
                 <strong>{t('contact.officeLocation.headquarters', 'Headquarters')}</strong><br />
                 {t('contact.officeLocation.address1', '〒237-0064')}<br />
                 {t('contact.officeLocation.address2', '神奈川県横須賀市追浜町2-6 1F')}
               </Paragraph>
               <Paragraph>
                 <strong>{t('contact.officeLocation.nearestStation', 'Nearest Station')}</strong> {t('contact.officeLocation.station', '')}
               </Paragraph>
             </Card>

            <Card title={t('contact.languages.title', 'Languages')}>
              <Space wrap>
                <Text>{t('contact.languages.japanese', 'Japanese')}</Text>
                <Text>{t('contact.languages.english', 'English')}</Text>
                <Text>{t('contact.languages.chinese', 'Chinese')}</Text>
                <Text>{t('contact.languages.korean', 'Korean')}</Text>
                <Text>{t('contact.languages.spanish', 'Spanish')}</Text>
                <Text>{t('contact.languages.french', 'French')}</Text>
              </Space>
            </Card>
          </Col>
        </Row>

        {/* FAQ Section */}
        <div style={{ marginTop: 60 }}>
          <Title level={2} className="section-title">
            {t('contact.faq.title', 'Frequently Asked Questions')}
          </Title>
          
          <Row gutter={[32, 32]}>
            <Col xs={24} md={12}>
              <Card title={t('contact.faq.q1.question', 'How can I contact you?')}>
                <Paragraph>
                  {t('contact.faq.q1.answer', 'You can contact us through this form, by phone, email, or by visiting our office.')}
                </Paragraph>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card title={t('contact.faq.q2.question', 'What are your business hours?')}>
                <Paragraph>
                  {t('contact.faq.q2.answer', 'Our business hours are Monday to Friday, 9:00 AM to 6:00 PM JST.')}
                </Paragraph>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card title={t('contact.faq.q3.question', 'Do you provide services in multiple languages?')}>
                <Paragraph>
                  {t('contact.faq.q3.answer', 'Yes, we provide services in Japanese, English, Chinese, Korean, Spanish, and French.')}
                </Paragraph>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card title={t('contact.faq.q4.question', 'How quickly will you respond?')}>
                <Paragraph>
                  {t('contact.faq.q4.answer', 'We typically respond within 24 hours during business days.')}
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