import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Typography, 
  Button, 
  Row, 
  Col, 
  Card, 
  Avatar, 
  Rate, 
  Tag, 
  Divider,
  Space,
  Statistic,
  Timeline,
  List,
  Modal,
  Form,
  Input,
  message
} from 'antd';
import { 
  PhoneOutlined, 
  MailOutlined, 
  EnvironmentOutlined, 
  StarOutlined,
  TrophyOutlined,
  GlobalOutlined,
  UserOutlined,
  MessageOutlined,
  CalendarOutlined,
  TrophyOutlined as TrophyIcon,
  CheckCircleOutlined,
  ArrowLeftOutlined,
  SendOutlined
} from '@ant-design/icons';

const { Title, Paragraph, Text } = Typography;
const { TextArea } = Input;

interface Agent {
  id: number;
  name: string;
  position: string;
  image?: string;
  rating: number;
  experience: string;
  specializations: string[];
  phone: string;
  email: string;
  location: string;
  isTopAgent?: boolean;
  isRegional?: boolean;
  region?: string;
  achievements?: string[];
  bio?: string;
  languages?: string[];
  certifications?: string[];
  recentProperties?: Array<{
    id: string;
    title: string;
    location: string;
    price: string;
    image: string;
  }>;
  testimonials?: Array<{
    id: string;
    clientName: string;
    rating: number;
    comment: string;
    date: string;
  }>;
}

// No mock data - use real API data only
const mockAgents: Agent[] = [];

const AgentProfilePage: React.FC = () => {
  const { t } = useTranslation();
  const { agentId } = useParams<{ agentId: string }>();
  const navigate = useNavigate();
  const [agent, setAgent] = useState<Agent | null>(null);
  const [contactModalVisible, setContactModalVisible] = useState(false);
  const [contactForm] = Form.useForm();

  useEffect(() => {
    if (agentId) {
      const foundAgent = mockAgents.find(a => a.id === parseInt(agentId));
      setAgent(foundAgent || null);
    }
  }, [agentId]);

  const handleContactSubmit = async (values: any) => {
    try {
      // Here you would typically send the contact form data to your backend
      console.log('Contact form submitted:', values);
      message.success(t('agentProfile.contactModal.successMessage'));
      setContactModalVisible(false);
      contactForm.resetFields();
    } catch (error) {
      message.error(t('agentProfile.contactModal.errorMessage'));
    }
  };

  if (!agent) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        flexDirection: 'column'
      }}>
        <Title level={2}>{t('agentProfile.notFound')}</Title>
        <Button type="primary" onClick={() => navigate('/find-agent')}>
          {t('agentProfile.backToFind')}
        </Button>
      </div>
    );
  }

  return (
    <div style={{ background: '#f8f9fa', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '40px 0',
        color: 'white'
      }}>
        <div className="page-container">
          <Button 
            type="text" 
            icon={<ArrowLeftOutlined />}
            style={{ color: 'white', marginBottom: 20 }}
            onClick={() => navigate('/find-agent')}
          >
            {t('agentProfile.backToFind')}
          </Button>
          
          <Row gutter={[48, 24]} align="middle">
            <Col xs={24} lg={8}>
              <div style={{ textAlign: 'center' }}>
                                 {agent.image ? (
                   <img
                     src={agent.image}
                     alt={agent.name}
                     style={{
                       width: 120,
                       height: 120,
                       borderRadius: '50%',
                       border: '4px solid white',
                       objectFit: 'cover',
                       marginBottom: 20
                     }}
                   />
                 ) : (
                   <Avatar 
                     size={120} 
                     style={{ 
                       border: '4px solid white',
                       backgroundColor: '#ff6b35',
                       fontSize: '36px',
                       fontWeight: 'bold',
                       marginBottom: 20
                     }}
                   >
                     {agent.name.split(' ').map(n => n[0]).join('')}
                   </Avatar>
                 )}
                <Title level={2} style={{ color: 'white', marginBottom: 8 }}>
                  {agent.name}
                </Title>
                <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: '1.1rem' }}>
                  {agent.position}
                </Text>
              </div>
            </Col>
            
            <Col xs={24} lg={16}>
              <Row gutter={[24, 16]}>
                <Col xs={24} sm={8}>
                  <Statistic 
                    title={t('agentProfile.experience')} 
                    value={agent.experience}
                    valueStyle={{ color: 'white', fontSize: '1.5rem' }}
                  />
                </Col>
                <Col xs={24} sm={8}>
                  <Statistic 
                    title={t('agentProfile.rating')} 
                    value={agent.rating}
                    suffix={<StarOutlined style={{ color: '#ffd700' }} />}
                    valueStyle={{ color: 'white', fontSize: '1.5rem' }}
                  />
                </Col>
                <Col xs={24} sm={8}>
                  <Statistic 
                    title={t('agentProfile.location')} 
                    value={agent.location}
                    valueStyle={{ color: 'white', fontSize: '1.5rem' }}
                  />
                </Col>
              </Row>
              
              <div style={{ marginTop: 24 }}>
                <Space>
                  <Button 
                    type="primary" 
                    size="large"
                    icon={<MessageOutlined />}
                    onClick={() => setContactModalVisible(true)}
                    style={{ 
                      backgroundColor: '#ff6b35',
                      borderColor: '#ff6b35'
                    }}
                  >
                    {t('agentProfile.contactAgent')}
                  </Button>
                  <Button 
                    size="large"
                    icon={<PhoneOutlined />}
                    style={{ 
                      backgroundColor: 'white',
                      color: '#ff6b35',
                      borderColor: 'white'
                    }}
                  >
                    {agent.phone}
                  </Button>
                </Space>
              </div>
            </Col>
          </Row>
        </div>
      </div>

      {/* Main Content */}
      <div className="page-container" style={{ padding: '60px 0' }}>
        <Row gutter={[48, 48]}>
          {/* Left Column */}
          <Col xs={24} lg={16}>
            {/* Bio Section */}
            <Card style={{ marginBottom: 32, borderRadius: 16 }}>
              <Title level={3} style={{ marginBottom: 24 }}>
                {t('agentProfile.about', { name: agent.name })}
              </Title>
              <Paragraph style={{ fontSize: '1.1rem', lineHeight: 1.8 }}>
                {agent.bio}
              </Paragraph>
            </Card>

            {/* Specializations */}
            <Card style={{ marginBottom: 32, borderRadius: 16 }}>
              <Title level={3} style={{ marginBottom: 24 }}>
                {t('agentProfile.specializations')}
              </Title>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                {agent.specializations.map((spec, index) => (
                  <Tag 
                    key={index} 
                    color="blue" 
                    style={{ 
                      padding: '8px 16px', 
                      fontSize: '1rem',
                      borderRadius: 20
                    }}
                  >
                    {spec}
                  </Tag>
                ))}
              </div>
            </Card>

            {/* Recent Properties */}
            {agent.recentProperties && agent.recentProperties.length > 0 && (
              <Card style={{ marginBottom: 32, borderRadius: 16 }}>
                <Title level={3} style={{ marginBottom: 24 }}>
                  {t('agentProfile.recentProperties')}
                </Title>
                <Row gutter={[16, 16]}>
                  {agent.recentProperties.map((property) => (
                    <Col xs={24} sm={12} key={property.id}>
                      <Card 
                        hoverable
                        cover={
                          <img 
                            alt={property.title || 'Property'} 
                            src={property.image}
                            style={{ height: 200, objectFit: 'cover' }}
                          />
                        }
                        style={{ borderRadius: 12 }}
                      >
                        <Title level={5}>{property.title || 'Untitled Property'}</Title>
                        <Text type="secondary">{property.location}</Text>
                        <div style={{ marginTop: 8 }}>
                          <Text strong style={{ color: '#ff6b35' }}>
                            {property.price}
                          </Text>
                        </div>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </Card>
            )}

            {/* Testimonials */}
            {agent.testimonials && agent.testimonials.length > 0 && (
              <Card style={{ borderRadius: 16 }}>
                <Title level={3} style={{ marginBottom: 24 }}>
                  {t('agentProfile.clientTestimonials')}
                </Title>
                <List
                  dataSource={agent.testimonials}
                  renderItem={(testimonial) => (
                    <List.Item>
                      <Card style={{ width: '100%', borderRadius: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                          <Rate disabled defaultValue={testimonial.rating} />
                          <Text style={{ marginLeft: 8, color: '#666' }}>
                            {testimonial.clientName}
                          </Text>
                        </div>
                        <Paragraph>{testimonial.comment}</Paragraph>
                        <Text type="secondary" style={{ fontSize: '0.9rem' }}>
                          {new Date(testimonial.date).toLocaleDateString()}
                        </Text>
                      </Card>
                    </List.Item>
                  )}
                />
              </Card>
            )}
          </Col>

          {/* Right Column */}
          <Col xs={24} lg={8}>
            {/* Contact Information */}
            <Card style={{ marginBottom: 32, borderRadius: 16 }}>
              <Title level={4} style={{ marginBottom: 24 }}>
                {t('agentProfile.contactInfo')}
              </Title>
              <Space direction="vertical" size="large" style={{ width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <PhoneOutlined style={{ fontSize: '1.2rem', color: '#ff6b35', marginRight: 12 }} />
                  <div>
                    <Text strong>{t('agentProfile.phone')}</Text>
                    <br />
                    <Text>{agent.phone}</Text>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <MailOutlined style={{ fontSize: '1.2rem', color: '#ff6b35', marginRight: 12 }} />
                  <div>
                    <Text strong>{t('agentProfile.email')}</Text>
                    <br />
                    <Text>{agent.email}</Text>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <EnvironmentOutlined style={{ fontSize: '1.2rem', color: '#ff6b35', marginRight: 12 }} />
                  <div>
                    <Text strong>{t('agentProfile.location')}</Text>
                    <br />
                    <Text>{agent.location}</Text>
                  </div>
                </div>
              </Space>
            </Card>

            {/* Achievements */}
            {agent.achievements && agent.achievements.length > 0 && (
              <Card style={{ marginBottom: 32, borderRadius: 16 }}>
                <Title level={4} style={{ marginBottom: 24 }}>
                  <TrophyIcon style={{ marginRight: 8, color: '#ff6b35' }} />
                  {t('agentProfile.achievements')}
                </Title>
                <Timeline>
                  {agent.achievements.map((achievement, index) => (
                    <Timeline.Item 
                      key={index}
                      dot={<CheckCircleOutlined style={{ color: '#ff6b35' }} />}
                    >
                      <Text>{achievement}</Text>
                    </Timeline.Item>
                  ))}
                </Timeline>
              </Card>
            )}

            {/* Languages */}
            {agent.languages && agent.languages.length > 0 && (
              <Card style={{ marginBottom: 32, borderRadius: 16 }}>
                <Title level={4} style={{ marginBottom: 24 }}>
                  <GlobalOutlined style={{ marginRight: 8, color: '#ff6b35' }} />
                  {t('agentProfile.languages')}
                </Title>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {agent.languages.map((language, index) => (
                    <Tag key={index} color="green" style={{ padding: '6px 12px' }}>
                      {language}
                    </Tag>
                  ))}
                </div>
              </Card>
            )}

            {/* Certifications */}
            {agent.certifications && agent.certifications.length > 0 && (
              <Card style={{ borderRadius: 16 }}>
                <Title level={4} style={{ marginBottom: 24 }}>
                  <TrophyIcon style={{ marginRight: 8, color: '#ff6b35' }} />
                  {t('agentProfile.certifications')}
                </Title>
                <List
                  dataSource={agent.certifications}
                  renderItem={(cert) => (
                    <List.Item>
                      <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8 }} />
                      <Text>{cert}</Text>
                    </List.Item>
                  )}
                />
              </Card>
            )}
          </Col>
        </Row>
      </div>

      {/* Contact Modal */}
      <Modal
        title={t('agentProfile.contactModal.title', { name: agent.name })}
        open={contactModalVisible}
        onCancel={() => setContactModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form
          form={contactForm}
          layout="vertical"
          onFinish={handleContactSubmit}
        >
          <Form.Item
            name="name"
            label={t('agentProfile.contactModal.name')}
            rules={[{ required: true, message: t('agentProfile.contactModal.enterName') }]}
          >
            <Input size="large" />
          </Form.Item>
          
          <Form.Item
            name="email"
            label={t('agentProfile.contactModal.email')}
            rules={[
              { required: true, message: t('agentProfile.contactModal.enterEmail') },
              { type: 'email', message: t('agentProfile.contactModal.validEmail') }
            ]}
          >
            <Input size="large" />
          </Form.Item>
          
          <Form.Item
            name="phone"
            label={t('agentProfile.contactModal.phone')}
          >
            <Input size="large" />
          </Form.Item>
          
          <Form.Item
            name="subject"
            label={t('agentProfile.contactModal.subject')}
            rules={[{ required: true, message: t('agentProfile.contactModal.enterSubject') }]}
          >
            <Input size="large" />
          </Form.Item>
          
          <Form.Item
            name="message"
            label={t('agentProfile.contactModal.message')}
            rules={[{ required: true, message: t('agentProfile.contactModal.enterMessage') }]}
          >
            <TextArea rows={6} />
          </Form.Item>
          
          <Form.Item>
            <Button 
              type="primary" 
              htmlType="submit" 
              size="large"
              icon={<SendOutlined />}
              style={{ 
                backgroundColor: '#ff6b35',
                borderColor: '#ff6b35',
                width: '100%'
              }}
            >
              {t('agentProfile.contactModal.sendMessage')}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AgentProfilePage; 
