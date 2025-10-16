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

// Mock data for agents
const mockAgents: Agent[] = [
  {
    id: 1,
    name: "Sahan Abeysinghe",
    position: "Senior Real Estate Consultant",
    image: "/sahan-abeysinghe.jpeg",
    rating: 5,
    experience: "8+ Years",
    specializations: ["Luxury Apartments", "Foreign Investment", "Student Housing"],
    phone: "+81-3-1234-5678",
    email: "sahan.abeysinghe@seahome.net",
    location: "Tokyo, Japan",
    isTopAgent: true,
    achievements: ["Best Agent 2023", "500+ Happy Clients", "Foreign Expert"],
    bio: "Sahan is a seasoned real estate professional with over 8 years of experience helping international clients find their perfect home in Japan. Specializing in luxury apartments and student housing, he has successfully assisted over 500 clients from around the world.",
    languages: ["English", "Sinhala", "Japanese"],
    certifications: ["Certified Real Estate Professional", "International Property Specialist", "Student Housing Expert"],
    recentProperties: [
      {
        id: "1",
        title: "Luxury Apartment in Shibuya",
        location: "Shibuya, Tokyo",
        price: "¥350,000/month",
        image: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400"
      },
      {
        id: "2",
        title: "Student Housing near University",
        location: "Shinjuku, Tokyo",
        price: "¥120,000/month",
        image: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400"
      }
    ],
    testimonials: [
      {
        id: "1",
        clientName: "Sarah Johnson",
        rating: 5,
        comment: "Sahan helped me find the perfect apartment for my studies in Tokyo. His knowledge of the area and understanding of foreign student needs was invaluable.",
        date: "2024-01-15"
      },
      {
        id: "2",
        clientName: "Michael Chen",
        rating: 5,
        comment: "Excellent service! Sahan went above and beyond to find us a luxury apartment that met all our requirements. Highly recommended!",
        date: "2024-01-10"
      }
    ]
  },
  {
    id: 2,
    name: "Kimura Yasushi",
    position: "Senior Real Estate Consultant",
    image: "/kimura-yasushi.jpg",
    rating: 5,
    experience: "6+ Years",
    specializations: ["Business Relocation", "Corporate Housing", "Short-term Rentals"],
    phone: "+81-6-1234-5678",
    email: "kimura.yasushi@seahome.net",
    location: "Osaka, Japan",
    isTopAgent: true,
    achievements: ["Top Performer 2023", "300+ Corporate Clients", "Multilingual Expert"],
    bio: "Kimura specializes in corporate relocations and business housing solutions. With extensive experience in international business, he provides tailored solutions for companies and executives.",
    languages: ["Japanese", "English", "Chinese"],
    certifications: ["Corporate Relocation Specialist", "Business Housing Expert", "International Property Consultant"],
    recentProperties: [
      {
        id: "3",
        title: "Executive Apartment in Osaka",
        location: "Osaka Business District",
        price: "¥450,000/month",
        image: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400"
      }
    ],
    testimonials: [
      {
        id: "3",
        clientName: "TechCorp Japan",
        rating: 5,
        comment: "Kimura handled our entire corporate relocation smoothly. His expertise in business housing made the transition seamless for our international team.",
        date: "2024-01-12"
      }
    ]
  },
  {
    id: 3,
    name: "Yuuki Nakayama",
    position: "Senior Real Estate Consultant",
    image: "/yuuki-nakayama.jpg",
    rating: 5,
    experience: "5+ Years",
    specializations: ["Student Accommodation", "University Housing", "Budget Options"],
    phone: "+81-75-1234-5678",
    email: "yuuki.nakayama@seahome.net",
    location: "Kyoto, Japan",
    isTopAgent: true,
    achievements: ["Student Choice Award", "2000+ Students Helped", "University Partner"],
    bio: "Yuuki is the go-to expert for student housing in Kyoto. With partnerships with major universities, he ensures students find safe, affordable, and convenient accommodations.",
    languages: ["Japanese", "English", "Korean"],
    certifications: ["Student Housing Specialist", "University Relations Expert", "Budget Housing Consultant"],
    recentProperties: [
      {
        id: "4",
        title: "Student Dormitory near Kyoto University",
        location: "Kyoto University Area",
        price: "¥80,000/month",
        image: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400"
      }
    ],
    testimonials: [
      {
        id: "4",
        clientName: "Kyoto University Student Council",
        rating: 5,
        comment: "Yuuki has been instrumental in helping our international students find suitable housing. His dedication to student welfare is outstanding.",
        date: "2024-01-08"
      }
    ]
  },
  {
    id: 4,
    name: "Kurosawa Shiiho",
    position: "Owner, Founder & CEO — Seahome Real Estate Co., Ltd",
    image: "/shiiho-kurosawa.jpg",
    rating: 5,
    experience: "15+ Years",
    specializations: [
      "Luxury Properties",
      "Foreign Investment",
      "Corporate Housing"
    ],
    phone: "+81-3-0000-0000",
    email: "kurosawa.shiiho@seahome.net",
    location: "Tokyo, Japan",
    isTopAgent: true,
    achievements: [
      "Founder of Seahome Real Estate Co., Ltd",
      "1000+ Successful Transactions",
      "Top Industry Leader"
    ],
    bio: "As Owner, Founder and CEO of Seahome Real Estate Co., Ltd, Kurosawa Shiiho leads with a client-first vision, helping residents and newcomers find the ideal property across Japan—efficiently and transparently.",
    languages: ["Japanese", "English"],
    certifications: [
      "Certified Real Estate Broker",
      "International Property Specialist"
    ],
    recentProperties: [
      {
        id: "sh-1",
        title: "Premium Residence in Minato",
        location: "Minato, Tokyo",
        price: "¥800,000/month",
        image: "https://images.unsplash.com/photo-1523217582562-09d0def993a6?w=400"
      }
    ],
    testimonials: [
      {
        id: "t-sh-1",
        clientName: "Global Client",
        rating: 5,
        comment: "Kurosawa-san made our relocation to Tokyo seamless with expert guidance and outstanding service.",
        date: "2024-02-01"
      }
    ]
  },
  {
    id: 5,
    name: "Kalana Subasinghe",
    position: "Support Agent in Sinhala(Sri Lanka)",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&crop=face",
    rating: 4.9,
    experience: "3+ Years",
    specializations: ["Modern Apartments", "Tech Hub Housing", "Furnished Units"],
    phone: "+81-52-1234-5678",
    email: "kalana.subasinghe@seahome.net",
    location: "Nagoya, Japan",
    isRegional: true,
    region: "Chubu Region",
    bio: "Kalana focuses on modern apartment solutions and tech hub housing. With expertise in furnished units, he helps tech professionals find comfortable and convenient accommodations.",
    languages: ["Sinhala", "English", "Japanese"],
    certifications: ["Modern Housing Specialist", "Tech Hub Expert", "Furnished Unit Consultant"],
    achievements: ["Tech Professional Choice", "150+ Tech Clients", "Modern Housing Expert"]
  },
  {
    id: 6,
    name: "Susila Khanal",
    position: "Support Agent in Nepali(Nepal)",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop&crop=face",
    rating: 4.7,
    experience: "7+ Years",
    specializations: ["Ski Resort Properties", "Seasonal Rentals", "Nature Retreats"],
    phone: "+81-11-1234-5678",
    email: "susila.khanal@seahome.net",
    location: "Sapporo, Japan",
    isRegional: true,
    region: "Hokkaido Region",
    bio: "Susila specializes in ski resort properties and seasonal rentals in Hokkaido. With deep knowledge of the region, she helps clients find perfect accommodations for both seasonal and year-round stays.",
    languages: ["Nepali", "English", "Japanese"],
    certifications: ["Ski Resort Specialist", "Seasonal Rental Expert", "Hokkaido Property Consultant"],
    achievements: ["Ski Resort Expert", "300+ Seasonal Clients", "Hokkaido Specialist"]
  },
  {
    id: 7,
    name: "Khain Kaiz",
    position: "Support Agent in Burmese(Myanmar)",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop&crop=face",
    rating: 4.8,
    experience: "4+ Years",
    specializations: ["Startup Housing", "Co-working Spaces", "International Community"],
    phone: "+81-92-1234-5678",
    email: "khain.kaiz@seahome.net",
    location: "Fukuoka, Japan",
    isRegional: true,
    region: "Kyushu Region",
    bio: "Khain specializes in startup housing and co-working spaces. With expertise in international community building, he helps entrepreneurs and startups find the perfect environment for growth.",
    languages: ["Burmese", "English", "Japanese"],
    certifications: ["Startup Housing Specialist", "Co-working Space Expert", "International Community Consultant"],
    achievements: ["Startup Choice Award", "100+ Startup Clients", "Innovation Hub Expert"]
  }
  ,
  {
    id: 11,
    name: "Tharushi Amarasiri",
    position: "Support Agent in Sinhala (Sri Lanka)",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop&crop=face",
    rating: 4.8,
    experience: "3+ Years",
    specializations: ["Apartments", "Short-term Stays", "Family Rentals"],
    phone: "+81-3-5555-5555",
    email: "tharushi.amarasiri@seahome.net",
    location: "Tokyo, Japan",
    isRegional: true,
    region: "Sri Lanka",
    achievements: ["Top Service Award", "150+ Happy Clients", "Short-stay Specialist"],
    bio: "Tharushi helps clients find comfortable homes and short-stay options in Tokyo, combining attentive service with local market knowledge.",
    languages: ["Sinhala", "English", "Japanese"],
    certifications: ["Certified Rental Specialist", "Hospitality & Short-stay Advisor"],
    recentProperties: [
      { id: "tha-1", title: "Modern 1LDK near Ikebukuro", location: "Toshima, Tokyo", price: "¥150,000/month", image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400" }
    ],
    testimonials: [
      { id: "t-tha-1", clientName: "International Student", rating: 5, comment: "Found a perfect short-stay apartment within a week—excellent support!", date: "2024-01-20" }
    ]
  },
  {
    id: 12,
    name: "Anuka Senarathne",
    position: "Support Agent in Sinhala (Sri Lanka)",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face",
    rating: 4.8,
    experience: "4+ Years",
    specializations: ["Family Homes", "Suburban Properties", "Long-term Rentals"],
    phone: "+81-45-1234-5678",
    email: "anuka.senarathne@seahome.net",
    location: "Yokohama, Japan",
    isRegional: true,
    region: "Kanto Region",
    achievements: ["Family Choice Award", "200+ Family Clients", "Suburban Expert"],
    bio: "Anuka specializes in helping Sri Lankan families find stable, comfortable homes in the Kanto area, focusing on long-term and suburban options.",
    languages: ["Sinhala", "English", "Japanese"],
    certifications: ["Family Housing Specialist", "Long-term Rental Consultant"],
    recentProperties: [
      { id: "anu-1", title: "Spacious 3LDK Family Home", location: "Tsurumi, Yokohama", price: "¥220,000/month", image: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=400" }
    ],
    testimonials: [
      { id: "t-anu-1", clientName: "Family of Four", rating: 5, comment: "Smooth process and a great neighborhood for our kids—thank you!", date: "2024-02-10" }
    ]
  }
];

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