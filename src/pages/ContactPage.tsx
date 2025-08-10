import React from 'react';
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

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const ContactPage: React.FC = () => {
  const [form] = Form.useForm();

  const handleSubmit = (values: any) => {
    console.log('Contact form submitted:', values);
    message.success('Thank you for your message! We will get back to you within 24 hours.');
    form.resetFields();
  };

  const contactInfo = [
    {
      icon: <PhoneOutlined />,
      title: 'Phone',
      content: '+81 46-876-6363',
      description: 'Available Monday to Friday, 9:00 AM - 6:00 PM JST'
    },
    {
      icon: <MailOutlined />,
      title: 'Email',
      content: 'info@seahomenet.com',
      description: 'We respond within 24 hours'
    },
    {
      icon: <EnvironmentOutlined />,
      title: 'Office',
      content: '2 Chome-6 Oppamacho, Yokosuka, Kanagawa 237-0064',
      description: 'Main office in Yokosuka, Kanagawa'
    },
    {
      icon: <ClockCircleOutlined />,
      title: 'Business Hours',
      content: 'Mon-Fri: 9:00 AM - 6:00 PM',
      description: 'Saturday: 10:00 AM - 4:00 PM (JST)'
    }
  ];

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="page-container">
        {/* Hero Section */}
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <Title level={1} className="section-title">
            Contact Us
          </Title>
          <Paragraph className="section-subtitle">
            Get in touch with our team. We're here to help you find your perfect accommodation worldwide.
          </Paragraph>
        </div>

        <Row gutter={[32, 32]}>
          {/* Contact Form */}
          <Col xs={24} lg={14}>
            <Card title={<><MessageOutlined /> Send us a Message</>}>
              <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
              >
                <Row gutter={[16, 16]}>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      name="firstName"
                      label="First Name"
                      rules={[{ required: true, message: 'Please enter your first name' }]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      name="lastName"
                      label="Last Name"
                      rules={[{ required: true, message: 'Please enter your last name' }]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                </Row>

                <Row gutter={[16, 16]}>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      name="email"
                      label="Email"
                      rules={[
                        { required: true, message: 'Please enter your email' },
                        { type: 'email', message: 'Please enter a valid email' }
                      ]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      name="phone"
                      label="Phone Number"
                      rules={[{ required: true, message: 'Please enter your phone number' }]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                </Row>

                <Form.Item
                  name="inquiryType"
                  label="Type of Inquiry"
                  rules={[{ required: true, message: 'Please select inquiry type' }]}
                >
                  <Select placeholder="Select inquiry type">
                    <Option value="property-search">Property Search</Option>
                    <Option value="property-listing">List Your Property</Option>
                    <Option value="student-housing">Student Housing</Option>
                    <Option value="short-term">Short-term Rental</Option>
                    <Option value="general">General Inquiry</Option>
                    <Option value="support">Customer Support</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="preferredLocation"
                  label="Preferred Location (Optional)"
                >
                  <Select
                    mode="multiple"
                    placeholder="Select preferred locations"
                    allowClear
                  >
                    <Option value="tokyo">Tokyo</Option>
                    <Option value="osaka">Osaka</Option>
                    <Option value="kyoto">Kyoto</Option>
                    <Option value="yokohama">Yokohama</Option>
                    <Option value="nagoya">Nagoya</Option>
                    <Option value="sapporo">Sapporo</Option>
                    <Option value="fukuoka">Fukuoka</Option>
                    <Option value="kobe">Kobe</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="budget"
                  label="Budget Range (Optional)"
                >
                  <Select placeholder="Select budget range">
                    <Option value="under-100k">Under ¥100,000/month</Option>
                    <Option value="100k-150k">¥100,000 - ¥150,000/month</Option>
                    <Option value="150k-200k">¥150,000 - ¥200,000/month</Option>
                    <Option value="200k-300k">¥200,000 - ¥300,000/month</Option>
                    <Option value="over-300k">Over ¥300,000/month</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="message"
                  label="Message"
                  rules={[{ required: true, message: 'Please enter your message' }]}
                >
                  <TextArea rows={6} placeholder="Tell us about your requirements, questions, or any specific needs you have..." />
                </Form.Item>

                <Form.Item>
                  <Button type="primary" htmlType="submit" size="large" block>
                    Send Message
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
                        {info.title}
                      </Text>
                      <Text style={{ display: 'block', fontSize: '1.1rem' }}>
                        {info.content}
                      </Text>
                      <Text type="secondary" style={{ fontSize: '0.9rem' }}>
                        {info.description}
                      </Text>
                    </div>
                  </Space>
                </Card>
              ))}
            </Space>

            <Divider />

                         <Card title="Office Location">
               <Paragraph>
                 <strong>SeaHome Net Headquarters</strong><br />
                 2 Chome-6 Oppamacho<br />
                 Yokosuka, Kanagawa 237-0064, Japan
               </Paragraph>
               <Paragraph>
                 <strong>Nearest Station:</strong> Oppama Station (JR Yokohama Line)
               </Paragraph>
             </Card>

            <Card title="Languages Supported">
              <Space wrap>
                <Text>🇯🇵 Japanese</Text>
                <Text>🇺🇸 English</Text>
                <Text>🇨🇳 Chinese</Text>
                <Text>🇰🇷 Korean</Text>
                <Text>🇪🇸 Spanish</Text>
                <Text>🇫🇷 French</Text>
              </Space>
            </Card>
          </Col>
        </Row>

        {/* FAQ Section */}
        <div style={{ marginTop: 60 }}>
          <Title level={2} className="section-title">
            Frequently Asked Questions
          </Title>
          
          <Row gutter={[32, 32]}>
            <Col xs={24} md={12}>
              <Card title="How long does it take to find a property?">
                <Paragraph>
                  Typically, we can help you find a suitable property within 1-2 weeks, 
                  depending on your requirements and the current market availability.
                </Paragraph>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card title="Do you help with visa requirements?">
                <Paragraph>
                  While we don't provide visa services directly, we can recommend 
                  trusted immigration consultants and help with accommodation-related documentation.
                </Paragraph>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card title="What documents do I need to rent?">
                <Paragraph>
                  Generally, you'll need a valid passport, residence card (if applicable), 
                  proof of income, and guarantor information. We'll guide you through the process.
                </Paragraph>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card title="Do you offer short-term rentals?">
                <Paragraph>
                  Yes! We offer various short-term accommodation options, from daily to 
                  monthly rentals, perfect for tourists and business travelers.
                </Paragraph>
              </Card>
            </Col>
          </Row>
        </div>
      </div>
    </div>
  );
};

export default ContactPage; 