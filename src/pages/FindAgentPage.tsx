import React from 'react';
import { useTranslation } from 'react-i18next';
import { Typography, Button, Row, Col, Card, Avatar, Rate, Tag } from 'antd';
import { useNavigate } from 'react-router-dom';
import { 
  PhoneOutlined, 
  MailOutlined, 
  EnvironmentOutlined, 
  StarOutlined,
  TrophyOutlined,
  GlobalOutlined,
  UserOutlined,
  MessageOutlined
} from '@ant-design/icons';
import Footer from '../components/Footer';

const { Title, Paragraph, Text } = Typography;

interface Agent {
  id: number;
  profileId?: number;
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
}

const mockAgents: Agent[] = [
  // Top 3 Agents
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
    achievements: ["Best Agent 2023", "500+ Happy Clients", "Foreign Expert"]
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
    achievements: ["Top Performer 2023", "300+ Corporate Clients", "Multilingual Expert"]
  },
  {
    id: 3,
    name: "Nakayama Yuuki",
    position: "Senior Real Estate Consultant",
    image: "/yuuki-nakayama.jpg",
    rating: 5,
    experience: "5+ Years",
    specializations: ["Student Accommodation", "University Housing", "Budget Options"],
    phone: "+81-75-1234-5678",
    email: "yuuki.nakayama@seahome.net",
    location: "Kyoto, Japan",
    isTopAgent: true,
    achievements: ["Student Choice Award", "2000+ Students Helped", "University Partner"]
  },
  // International Regional Agents
  {
    id: 4,
    profileId: 12,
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
    region: "Sri Lanka"
  },
  {
    id: 5,
    name: "Kalana Subasinghe",
    position: "Support Agent in Sinhala (Sri Lanka)",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&crop=face",
    rating: 4.9,
    experience: "3+ Years",
    specializations: ["Modern Apartments", "Tech Hub Housing", "Furnished Units"],
    phone: "+81-52-1234-5678",
    email: "kalana.subasinghe@seahome.net",
    location: "Nagoya, Japan",
    isRegional: true,
    region: "Sri Lanka"
  },
  {
    id: 6,
    name: "Susila Khanal",
    position: "Support Agent in Nepali (Nepal)",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop&crop=face",
    rating: 4.7,
    experience: "7+ Years",
    specializations: ["Ski Resort Properties", "Seasonal Rentals", "Nature Retreats"],
    phone: "+81-11-1234-5678",
    email: "susila.khanal@seahome.net",
    location: "Sapporo, Japan",
    isRegional: true,
    region: "Nepal"
  },
  {
    id: 7,
    name: "Khain Kaiz",
    position: "Support Agent in Burmese (Myanmar)",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop&crop=face",
    rating: 4.8,
    experience: "4+ Years",
    specializations: ["Startup Housing", "Co-working Spaces", "International Community"],
    phone: "+81-92-1234-5678",
    email: "khain.kaiz@seahome.net",
    location: "Fukuoka, Japan",
    isRegional: true,
    region: "Myanmar"
  },

  // Added per request: Chinthaka Wijerathana under Local Experts Across the Japan
  {
    id: 12,
    name: "Chinthaka Wijerathana",
    position: "Support Agent in Sinhala (Sri Lanka)",
    image: "https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=400&h=400&fit=crop&crop=face",
    rating: 4.8,
    experience: "4+ Years",
    specializations: ["Relocations", "Family Rentals", "Apartments"],
    phone: "+81-3-9876-5432",
    email: "chinthaka.wijerathana@seahome.net",
    location: "Tokyo, Japan",
    isRegional: true,
    region: "Sri Lanka"
  },

  // Added per request: Tharushi Amarasiri under Local Experts Across the Japan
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
    region: "Sri Lanka"
  },

  // Local Japanese Agents
  {
    id: 8,
    name: "Dananjaya Fernando",
    position: "Sri Lankan Expert (Sinhala Language)",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face",
    rating: 4.9,
    experience: "+2 Years",
    specializations: ["Sri Lankan Properties", "Sinhala Language Support", "Cultural Guidance"],
    phone: "+81-3-1234-5681",
    email: "dananjaya.fernando@seahome.net",
    location: "Tokyo, Japan",
    isRegional: true,
    region: "Sri Lanka"
  },
  {
    id: 9,
    name: "Hiroshi Yamamoto",
    position: "Local Expert (Kansai Region)",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face",
    rating: 4.8,
    experience: "6+ Years",
    specializations: ["Osaka Properties", "Cultural Districts", "Student Housing"],
    phone: "+81-6-1234-5682",
    email: "hiroshi.yamamoto@seahome.net",
    location: "Osaka, Japan",
    isRegional: true,
    region: "Kansai Region"
  },
  {
    id: 10,
    name: "Aiko Sato",
    position: "Local Expert (Chubu Region)",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face",
    rating: 4.7,
    experience: "5+ Years",
    specializations: ["Nagoya Properties", "Industrial Areas", "Family Communities"],
    phone: "+81-52-1234-5683",
    email: "aiko.sato@seahome.net",
    location: "Nagoya, Japan",
    isRegional: true,
    region: "Chubu Region"
  }
];

const FindAgentPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const topAgents = mockAgents.filter(agent => agent.isTopAgent);
  const regionalAgents = mockAgents.filter(agent => agent.isRegional);
  const internationalAgents = mockAgents.filter(agent => agent.isRegional && 
    agent.region && ['Sri Lanka', 'Nepal', 'Myanmar'].includes(agent.region) && agent.name !== "Dananjaya Fernando");
  const localAgents = mockAgents.filter(agent => agent.isRegional && 
    agent.region && !['Sri Lanka', 'Nepal', 'Myanmar', 'Kanto Region', 'Kansai Region', 'Chubu Region'].includes(agent.region));
  
  // Special filter for Dananjaya Fernando to add him to the Worldwide Japan Real Estate Specialists section
  const worldwideAgents = mockAgents.filter(agent => agent.name === "Dananjaya Fernando");

  return (
    <div>
      {/* Hero Section - Split Background */}
      <div style={{ 
        background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)', 
        padding: '80px 0 60px 0',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div className="page-container">
          <Row gutter={[48, 48]} align="middle">
            {/* Left Content */}
            <Col xs={24} lg={12}>
              <div style={{ position: 'relative', zIndex: 2 }}>
                <Text style={{ 
                  fontSize: '1rem', 
                  color: '#ff6b35', 
                  fontWeight: '600',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  marginBottom: 16,
                  display: 'block'
                }}>
                  Expert Real Estate Agents
                </Text>
                
                <Title level={1} style={{ 
                  fontSize: '3.5rem', 
                  fontWeight: 'bold', 
                  color: '#2c3e50', 
                  marginBottom: 24,
                  lineHeight: 1.2
                }}>
                  Find Your Perfect
                  <br />
                  <span style={{ color: '#ff6b35' }}>Agent Match</span>
                </Title>
                
                <Paragraph style={{ 
                  fontSize: '1.2rem', 
                  color: '#5a6c7d', 
                  lineHeight: 1.6,
                  marginBottom: 32
                }}>
                  Connect with our certified real estate professionals who specialize in helping foreigners find their perfect home in Japan. Our agents speak multiple languages and understand the unique needs of international clients.
                </Paragraph>
                
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                  <Button 
                    type="primary" 
                    size="large"
                    style={{ 
                      backgroundColor: '#ff6b35',
                      borderColor: '#ff6b35',
                      borderRadius: 8,
                      padding: '12px 32px',
                      height: 'auto',
                      fontSize: '1rem',
                      fontWeight: '600'
                    }}
                  >
                    Find My Agent
                  </Button>
                  <Button 
                    size="large"
                    style={{ 
                      backgroundColor: 'white',
                      borderColor: '#2c3e50',
                      color: '#2c3e50',
                      borderRadius: 8,
                      padding: '12px 32px',
                      height: 'auto',
                      fontSize: '1rem',
                      fontWeight: '600'
                    }}
                  >
                    Free Consultation
                  </Button>
                </div>
              </div>
            </Col>

            {/* Right Content - Contact Card */}
            <Col xs={24} lg={12}>
              <div style={{ position: 'relative' }}>
                <img
                  src="https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=600"
                  alt="Professional real estate agent"
                  style={{ 
                    width: '100%', 
                    height: 500, 
                    objectFit: 'cover',
                    borderRadius: 16,
                    boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
                  }}
                />
                
                {/* Contact Card Overlay */}
                <Card style={{ 
                  position: 'absolute',
                  bottom: 30,
                  right: 30,
                  borderRadius: 16,
                  boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
                  border: 'none',
                  maxWidth: 300,
                  background: 'white'
                }}>
                  <Title level={4} style={{ marginBottom: 12, color: '#2c3e50' }}>
                    How Can We Help You?
                  </Title>
                  <Paragraph style={{ color: '#5a6c7d', marginBottom: 20 }}>
                    Get personalized assistance from our expert team
                  </Paragraph>
                  
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
                    <div style={{
                      width: 40,
                      height: 40,
                      backgroundColor: '#ff6b35',
                      borderRadius: 8,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: 12
                    }}>
                      <PhoneOutlined style={{ color: 'white', fontSize: '18px' }} />
                    </div>
                    <div>
                      <Text style={{ fontSize: '0.8rem', color: '#5a6c7d', display: 'block' }}>
                        Dial Now
                      </Text>
                      <Text style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#2c3e50' }}>
                        +81-4 6876-6363
                      </Text>
                    </div>
                  </div>
                </Card>
              </div>
            </Col>
          </Row>
        </div>
      </div>

      {/* Chairman's Message Section */}
      <div style={{ 
        background: 'white', 
        padding: '80px 0'
      }}>
        <div className="page-container">
          <Row gutter={[48, 48]} align="middle">
            <Col xs={24} lg={12}>
                             <img
                 src="/shiiho-kurosawa.jpg"
                 alt="Shiiho Kurosawa - Chairman"
                 style={{ 
                   width: '100%', 
                   height: 500, 
                   objectFit: 'cover',
                   borderRadius: 16,
                   boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
                 }}
               />
            </Col>
            <Col xs={24} lg={12}>
              <Text style={{ 
                fontSize: '1rem', 
                color: '#ff6b35', 
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                marginBottom: 16,
                display: 'block'
              }}>
                Chairman's Message
              </Text>
              
              <Title level={2} style={{ 
                fontSize: '2.5rem', 
                fontWeight: 'bold', 
                color: '#2c3e50', 
                marginBottom: 24,
                lineHeight: 1.2
              }}>
                Welcome to SeaHome Net
              </Title>
              
              <Paragraph style={{ 
                fontSize: '1.1rem', 
                color: '#5a6c7d', 
                lineHeight: 1.7,
                marginBottom: 24
              }}>
                "At SeaHome Net, we understand that finding the right home in a foreign country can be both exciting and challenging. Our mission is to make your journey to finding the perfect accommodation in Japan as smooth and enjoyable as possible.
              </Paragraph>
              
              <Paragraph style={{ 
                fontSize: '1.1rem', 
                color: '#5a6c7d', 
                lineHeight: 1.7,
                marginBottom: 32
              }}>
                Our team of certified agents is not just experts in real estate; they are cultural ambassadors who bridge the gap between international expectations and Japanese housing realities. Each agent is carefully selected for their language skills, cultural sensitivity, and deep understanding of both local and international housing needs."
              </Paragraph>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <Avatar 
                  size={64} 
                  src="/shiiho-kurosawa.jpg"
                  style={{ border: '3px solid #ff6b35' }}
                />
                <div>
                  <Text style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#2c3e50', display: 'block' }}>
                    Shiiho Kurosawa
                  </Text>
                  <Text style={{ fontSize: '0.9rem', color: '#5a6c7d' }}>
                    Chairman & CEO, SeaHome Net
                  </Text>
                </div>
              </div>
            </Col>
          </Row>
        </div>
      </div>

      {/* Statistics Section */}
      <div style={{ 
        background: '#f8f9fa', 
        padding: '60px 0'
      }}>
        <div className="page-container">
          <Row gutter={[32, 32]} justify="center">
            <Col xs={12} sm={8}>
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  width: 80,
                  height: 80,
                  backgroundColor: '#ff6b35',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px auto'
                }}>
                  <TrophyOutlined style={{ color: 'white', fontSize: '32px' }} />
                </div>
                <Title level={3} style={{ color: '#2c3e50', marginBottom: 8 }}>
                  98%
                </Title>
                <Text style={{ color: '#5a6c7d', fontSize: '1rem' }}>
                  Client Satisfaction Rate
                </Text>
              </div>
            </Col>
            <Col xs={12} sm={8}>
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  width: 80,
                  height: 80,
                  backgroundColor: '#ff6b35',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px auto'
                }}>
                  <UserOutlined style={{ color: 'white', fontSize: '32px' }} />
                </div>
                <Title level={3} style={{ color: '#2c3e50', marginBottom: 8 }}>
                  750+
                </Title>
                <Text style={{ color: '#5a6c7d', fontSize: '1rem' }}>
                  Happy Clients Served
                </Text>
              </div>
            </Col>
            <Col xs={12} sm={8}>
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  width: 80,
                  height: 80,
                  backgroundColor: '#ff6b35',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px auto'
                }}>
                  <GlobalOutlined style={{ color: 'white', fontSize: '32px' }} />
                </div>
                <Title level={3} style={{ color: '#2c3e50', marginBottom: 8 }}>
                  20+
                </Title>
                <Text style={{ color: '#5a6c7d', fontSize: '1rem' }}>
                  Expert Agents Available
                </Text>
              </div>
            </Col>
          </Row>
        </div>
      </div>

      {/* Top 3 Agents Section */}
      <div style={{ 
        background: 'white', 
        padding: '80px 0'
      }}>
        <div className="page-container">
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <Text style={{ 
              fontSize: '1rem', 
              color: '#ff6b35', 
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              marginBottom: 16,
              display: 'block'
            }}>
              Our Top Performers
            </Text>
            <Title level={2} style={{ 
              fontSize: '2.5rem', 
              fontWeight: 'bold', 
              color: '#2c3e50', 
              marginBottom: 16
            }}>
              Meet Our Elite Agents
            </Title>
            <Paragraph style={{ 
              fontSize: '1.1rem', 
              color: '#5a6c7d', 
              maxWidth: 600,
              margin: '0 auto',
              lineHeight: 1.6
            }}>
              Our top-rated agents have helped hundreds of foreigners find their perfect home in Japan. Each brings unique expertise and cultural understanding to serve your needs.
            </Paragraph>
          </div>

          <Row gutter={[32, 32]}>
            {topAgents.map((agent) => (
              <Col xs={24} lg={8} key={agent.id}>
                <Card 
                  hoverable
                  style={{ 
                    borderRadius: 16,
                    border: 'none',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                    height: '100%',
                    overflow: 'hidden'
                  }}
                  styles={{ body: { padding: 0 } }}
                >
                                     <div style={{ position: 'relative' }}>
                     <img
                       src={agent.image}
                       alt={agent.name}
                       style={{ 
                         width: '100%', 
                         height: 280, 
                         objectFit: 'cover'
                       }}
                     />
                     <div style={{
                       position: 'absolute',
                       top: 16,
                       right: 16,
                       backgroundColor: '#ff6b35',
                       color: 'white',
                       padding: '4px 12px',
                       borderRadius: 20,
                       fontSize: '0.8rem',
                       fontWeight: '600'
                     }}>
                       Top Agent
                     </div>
                   </div>
                  
                  <div style={{ padding: 24 }}>
                    <Title level={3} style={{ 
                      marginBottom: 8,
                      color: '#2c3e50'
                    }}>
                      {agent.name}
                    </Title>
                    
                    <Text style={{ 
                      color: '#ff6b35', 
                      fontWeight: '600',
                      marginBottom: 12,
                      display: 'block'
                    }}>
                      {agent.position}
                    </Text>
                    
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
                      <Rate disabled defaultValue={agent.rating} style={{ color: '#ff6b35' }} />
                      <Text style={{ marginLeft: 8, color: '#5a6c7d' }}>
                        {agent.rating} ({agent.experience})
                      </Text>
                    </div>
                    
                    <div style={{ marginBottom: 16 }}>
                      {agent.specializations.map((spec, index) => (
                        <Tag 
                          key={index}
                          style={{ 
                            backgroundColor: '#f8f9fa',
                            color: '#5a6c7d',
                            border: 'none',
                            marginBottom: 4
                          }}
                        >
                          {spec}
                        </Tag>
                      ))}
                    </div>
                    
                    <div style={{ marginBottom: 16 }}>
                      {agent.achievements?.map((achievement, index) => (
                        <div key={index} style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          marginBottom: 4,
                          fontSize: '0.9rem',
                          color: '#5a6c7d'
                        }}>
                          <StarOutlined style={{ color: '#ff6b35', marginRight: 8 }} />
                          {achievement}
                        </div>
                      ))}
                    </div>
                    
                    <div style={{ 
                      display: 'flex', 
                      gap: 12, 
                      marginBottom: 16,
                      flexWrap: 'wrap'
                    }}>
                      <Button 
                        type="text" 
                        icon={<PhoneOutlined />}
                        style={{ color: '#ff6b35' }}
                      >
                        {agent.phone}
                      </Button>
                      <Button 
                        type="text" 
                        icon={<MailOutlined />}
                        style={{ color: '#ff6b35' }}
                      >
                        Email
                      </Button>
                    </div>
                    
                    <Button 
                      type="primary" 
                      block
                      style={{ 
                        backgroundColor: '#ff6b35',
                        borderColor: '#ff6b35',
                        borderRadius: 8
                      }}
                      onClick={() => navigate(`/agent/${agent.id}`)}
                    >
                      <MessageOutlined /> Contact Agent
                    </Button>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </div>

      {/* International Agents Section */}
      <div style={{ 
        background: '#f8f9fa', 
        padding: '80px 0'
      }}>
        <div className="page-container">
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <Text style={{ 
              fontSize: '1rem', 
              color: '#ff6b35', 
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              marginBottom: 16,
              display: 'block'
            }}>
              Local Regional Coverage
            </Text>
            <Title level={2} style={{ 
              fontSize: '2.5rem', 
              fontWeight: 'bold', 
              color: '#2c3e50', 
              marginBottom: 16
            }}>
              Local Experts Across the Japan
            </Title>
            <Paragraph style={{ 
              fontSize: '1.1rem', 
              color: '#5a6c7d', 
              maxWidth: 600,
              margin: '0 auto',
              lineHeight: 1.6
            }}>
              Our international regional agents provide localized expertise and deep understanding of their respective countries and cultures, ensuring you get the best guidance for your specific location and language needs.
            </Paragraph>
          </div>

          <Row gutter={[32, 32]}>
            {internationalAgents.map((agent) => (
              <Col xs={24} sm={12} lg={6} key={agent.id}>
                <Card 
                  hoverable
                  style={{ 
                    borderRadius: 16,
                    border: 'none',
                    boxShadow: '0 8px 25px rgba(0,0,0,0.1)',
                    height: '100%',
                    textAlign: 'center'
                  }}
                  styles={{ body: { padding: 24 } }}
                >
                                     {agent.image ? (
                                       <img
                                         src={agent.image}
                                         alt={agent.name}
                                         style={{
                                           width: 80,
                                           height: 80,
                                           borderRadius: '50%',
                                           border: '3px solid #ff6b35',
                                           objectFit: 'cover',
                                           marginBottom: 16
                                         }}
                                       />
                                     ) : (
                                       <Avatar 
                                         size={80} 
                                         style={{ 
                                           marginBottom: 16,
                                           border: '3px solid #ff6b35',
                                           backgroundColor: '#ff6b35',
                                           fontSize: '24px',
                                           fontWeight: 'bold'
                                         }}
                                       >
                                         {agent.name.split(' ').map(n => n[0]).join('')}
                                       </Avatar>
                                     )}
                  
                  <Title level={4} style={{ 
                    marginBottom: 8,
                    color: '#2c3e50'
                  }}>
                    {agent.name}
                  </Title>
                  
                  <Text style={{ 
                    color: '#ff6b35', 
                    fontWeight: '600',
                    marginBottom: 12,
                    display: 'block'
                  }}>
                    {agent.position}
                  </Text>
                  
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                    <Rate disabled defaultValue={agent.rating} style={{ color: '#ff6b35', fontSize: '14px' }} />
                    <Text style={{ marginLeft: 8, color: '#5a6c7d', fontSize: '0.9rem' }}>
                      {agent.rating}
                    </Text>
                  </div>
                  
                  <div style={{ marginBottom: 16 }}>
                    <Tag style={{ 
                      backgroundColor: '#e3f2fd',
                      color: '#1976d2',
                      border: 'none'
                    }}>
                      {agent.region}
                    </Tag>
                  </div>
                  
                  <div style={{ marginBottom: 16 }}>
                    <Text style={{ fontSize: '0.9rem', color: '#5a6c7d' }}>
                      {agent.experience} Experience
                    </Text>
                  </div>
                  
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'center', 
                    gap: 8,
                    marginBottom: 16
                  }}>
                    <Button 
                      type="text" 
                      icon={<PhoneOutlined />}
                      size="small"
                      style={{ color: '#ff6b35' }}
                    />
                    <Button 
                      type="text" 
                      icon={<MailOutlined />}
                      size="small"
                      style={{ color: '#ff6b35' }}
                    />
                  </div>
                  
                  <Button 
                    type="primary" 
                    size="small"
                    block
                    style={{ 
                      backgroundColor: '#ff6b35',
                      borderColor: '#ff6b35',
                      borderRadius: 6
                    }}
                    onClick={() => navigate(`/agent/${agent.profileId ?? agent.id}`)}
                  >
                    Contact
                  </Button>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </div>

      {/* Local Experts Section */}
      <div style={{ 
        background: 'white', 
        padding: '80px 0'
      }}>
        <div className="page-container">
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <Text style={{ 
              fontSize: '1rem', 
              color: '#ff6b35', 
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              marginBottom: 16,
              display: 'block'
            }}>
              International Japan Real Estate Experts
            </Text>
            <Title level={2} style={{ 
              fontSize: '2.5rem', 
              fontWeight: 'bold', 
              color: '#2c3e50', 
              marginBottom: 16
            }}>
              Our Worldwide Japan Real Estate Specialists
            </Title>
            <Paragraph style={{ 
              fontSize: '1.1rem', 
              color: '#5a6c7d', 
              maxWidth: 600,
              margin: '0 auto',
              lineHeight: 1.6
            }}>
              Our worldwide Japan real estate experts provide deep knowledge of regional markets, cultural nuances, and local regulations, ensuring you get authentic Japanese real estate guidance.
            </Paragraph>
          </div>

          <Row gutter={[32, 32]}>
            {worldwideAgents.map((agent) => (
              <Col xs={24} sm={12} lg={6} key={agent.id}>
                <Card 
                  hoverable
                  style={{ 
                    borderRadius: 16,
                    border: 'none',
                    boxShadow: '0 8px 25px rgba(0,0,0,0.1)',
                    height: '100%',
                    textAlign: 'center'
                  }}
                  styles={{ body: { padding: 24 } }}
                >
                  {agent.image ? (
                    <img
                      src={agent.image}
                      alt={agent.name}
                      style={{
                        width: 80,
                        height: 80,
                        borderRadius: '50%',
                        border: '3px solid #ff6b35',
                        objectFit: 'cover',
                        marginBottom: 16
                      }}
                    />
                  ) : (
                    <Avatar 
                      size={80} 
                      style={{ 
                        marginBottom: 16,
                        border: '3px solid #ff6b35',
                        backgroundColor: '#ff6b35',
                        fontSize: '24px',
                        fontWeight: 'bold'
                      }}
                    >
                      {agent.name.split(' ').map(n => n[0]).join('')}
                    </Avatar>
                  )}
                  
                  <Title level={4} style={{ 
                    marginBottom: 8,
                    color: '#2c3e50'
                  }}>
                    {agent.name}
                  </Title>
                  
                  <Text style={{ 
                    color: '#ff6b35', 
                    fontWeight: '600',
                    marginBottom: 12,
                    display: 'block'
                  }}>
                    {agent.position}
                  </Text>
                  
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                    <Rate disabled defaultValue={agent.rating} style={{ color: '#ff6b35', fontSize: '14px' }} />
                    <Text style={{ marginLeft: 8, color: '#5a6c7d', fontSize: '0.9rem' }}>
                      {agent.rating}
                    </Text>
                  </div>
                  
                  <div style={{ marginBottom: 16 }}>
                    <Tag style={{ 
                      backgroundColor: '#e8f5e8',
                      color: '#2e7d32',
                      border: 'none'
                    }}>
                      {agent.region}
                    </Tag>
                  </div>
                  
                  <div style={{ marginBottom: 16 }}>
                    <Text style={{ fontSize: '0.9rem', color: '#5a6c7d' }}>
                      {agent.experience} Experience
                    </Text>
                  </div>
                  
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'center', 
                    gap: 8,
                    marginBottom: 16
                  }}>
                    <Button 
                      type="text" 
                      icon={<PhoneOutlined />}
                      size="small"
                      style={{ color: '#ff6b35' }}
                    />
                    <Button 
                      type="text" 
                      icon={<MailOutlined />}
                      size="small"
                      style={{ color: '#ff6b35' }}
                    />
                  </div>
                  
                  <Button 
                    type="primary" 
                    size="small"
                    block
                    style={{ 
                      backgroundColor: '#ff6b35',
                      borderColor: '#ff6b35',
                      borderRadius: 6
                    }}
                    onClick={() => navigate(`/agent/${agent.id}`)}
                  >
                    Contact
                  </Button>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </div>



      {/* CTA Section */}
      <div style={{ 
        background: 'linear-gradient(135deg, #2c3e50 0%, #34495e 100%)', 
        padding: '80px 0',
        textAlign: 'center'
      }}>
        <div className="page-container">
          <Title level={2} style={{ 
            fontSize: '2.5rem', 
            fontWeight: 'bold', 
            color: 'white', 
            marginBottom: 24
          }}>
            Ready to Find Your Perfect Home?
          </Title>
          <Paragraph style={{ 
            fontSize: '1.2rem', 
            color: 'rgba(255,255,255,0.9)', 
            maxWidth: 600,
            margin: '0 auto 40px auto',
            lineHeight: 1.6
          }}>
            Connect with our expert agents today and start your journey to finding the perfect accommodation in Japan.
          </Paragraph>
          <Button 
            type="primary" 
            size="large"
            style={{ 
              backgroundColor: '#ff6b35',
              borderColor: '#ff6b35',
              borderRadius: 8,
              padding: '16px 40px',
              height: 'auto',
              fontSize: '1.1rem',
              fontWeight: '600'
            }}
          >
            Get Started Today
          </Button>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default FindAgentPage; 