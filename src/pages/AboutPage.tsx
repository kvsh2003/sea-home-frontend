import React from 'react';
import { 
  Typography, 
  Row, 
  Col, 
  Card, 
  Avatar,
  Statistic
} from 'antd';
import { 
  TeamOutlined, 
  TrophyOutlined, 
  SafetyOutlined,
  GlobalOutlined,
  HeartOutlined,
  StarOutlined,
  HomeOutlined
} from '@ant-design/icons';

const { Title, Paragraph, Text } = Typography;

const AboutPage: React.FC = () => {
  const teamMembers = [
    {
      name: 'Yuki Tanaka',
      position: 'Founder & CEO',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150',
      description: '10+ years experience in Japanese real estate market'
    },
    {
      name: 'Hiroshi Yamamoto',
      position: 'Head of Operations',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
      description: 'Expert in property management and client relations'
    },
    {
      name: 'Akiko Sato',
      position: 'Senior Property Consultant',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
      description: 'Specialized in luxury properties and international clients'
    },
    {
      name: 'Student Housing Manager',
      position: 'Student Services Director',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      description: 'Dedicated to providing affordable student housing solutions'
    }
  ];

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="page-container">
        {/* Hero Section */}
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <Title level={1} className="section-title">
            About SeaHome Net
          </Title>
          <Paragraph className="section-subtitle">
            Your trusted partner for finding the perfect accommodation in Japan
          </Paragraph>
        </div>

        {/* Mission & Vision */}
        <Row gutter={[32, 32]} style={{ marginBottom: 60 }}>
          <Col xs={24} md={12}>
            <Card>
              <Title level={3}>Our Mission</Title>
              <Paragraph>
                To provide exceptional real estate services to foreigners seeking accommodation in Japan. 
                We understand the unique challenges that international residents face and are committed 
                to making the process of finding a home in Japan as smooth and transparent as possible.
              </Paragraph>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card>
              <Title level={3}>Our Vision</Title>
              <Paragraph>
                To become the leading real estate platform for foreigners in Japan, known for our 
                reliability, transparency, and commitment to customer satisfaction. We aim to bridge 
                the gap between international residents and the Japanese housing market.
              </Paragraph>
            </Card>
          </Col>
        </Row>

        {/* Stats */}
        <div style={{ background: '#f5f5f5', padding: '40px 0', marginBottom: 60, borderRadius: 12 }}>
          <Row gutter={[32, 32]} justify="center">
            <Col xs={12} sm={6}>
              <Statistic
                title="Properties Listed"
                value={1500}
                prefix={<HomeOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Col>
            <Col xs={12} sm={6}>
              <Statistic
                title="Happy Clients"
                value={2500}
                prefix={<HeartOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Col>
            <Col xs={12} sm={6}>
              <Statistic
                title="Cities Covered"
                value={15}
                prefix={<GlobalOutlined />}
                valueStyle={{ color: '#722ed1' }}
              />
            </Col>
            <Col xs={12} sm={6}>
              <Statistic
                title="Years Experience"
                value={8}
                prefix={<TrophyOutlined />}
                valueStyle={{ color: '#fa8c16' }}
              />
            </Col>
          </Row>
        </div>

        {/* Why Choose Us */}
        <div style={{ marginBottom: 60 }}>
          <Title level={2} className="section-title">
            Why Choose SeaHome Net?
          </Title>
          
          <Row gutter={[32, 32]}>
            <Col xs={24} sm={12} md={8}>
              <Card hoverable style={{ textAlign: 'center', height: '100%' }}>
                <GlobalOutlined style={{ fontSize: '48px', color: '#1890ff', marginBottom: 16 }} />
                <Title level={4}>Foreigner-Friendly</Title>
                <Paragraph>
                  Our team speaks multiple languages and understands the unique needs of international 
                  residents. We provide comprehensive support throughout the entire rental process.
                </Paragraph>
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Card hoverable style={{ textAlign: 'center', height: '100%' }}>
                <SafetyOutlined style={{ fontSize: '48px', color: '#52c41a', marginBottom: 16 }} />
                <Title level={4}>Verified Properties</Title>
                <Paragraph>
                  All properties are personally verified by our team to ensure quality and accurate 
                  information. We visit each property to confirm details and take photos.
                </Paragraph>
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Card hoverable style={{ textAlign: 'center', height: '100%' }}>
                <TeamOutlined style={{ fontSize: '48px', color: '#722ed1', marginBottom: 16 }} />
                <Title level={4}>Professional Support</Title>
                <Paragraph>
                  Dedicated support team to help with contracts, utilities setup, and any issues 
                  during your stay. We're here for you every step of the way.
                </Paragraph>
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Card hoverable style={{ textAlign: 'center', height: '100%' }}>
                <StarOutlined style={{ fontSize: '48px', color: '#fa8c16', marginBottom: 16 }} />
                <Title level={4}>Transparent Pricing</Title>
                <Paragraph>
                  No hidden fees. Clear pricing with all costs explained upfront in your preferred 
                  language. We believe in complete transparency.
                </Paragraph>
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Card hoverable style={{ textAlign: 'center', height: '100%' }}>
                <TrophyOutlined style={{ fontSize: '48px', color: '#eb2f96', marginBottom: 16 }} />
                <Title level={4}>Award-Winning Service</Title>
                <Paragraph>
                  Recognized for excellence in customer service and property management. 
                  Multiple industry awards and certifications.
                </Paragraph>
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Card hoverable style={{ textAlign: 'center', height: '100%' }}>
                <HeartOutlined style={{ fontSize: '48px', color: '#13c2c2', marginBottom: 16 }} />
                <Title level={4}>Community Focus</Title>
                <Paragraph>
                  We're not just about properties - we help you integrate into Japanese society 
                  and connect with local communities.
                </Paragraph>
              </Card>
            </Col>
          </Row>
        </div>

        {/* Our Story */}
        <div style={{ marginBottom: 60 }}>
          <Title level={2} className="section-title">
            Our Story
          </Title>
          <Row gutter={[32, 32]} align="middle">
            <Col xs={24} md={12}>
              <Paragraph style={{ fontSize: '1.1rem', lineHeight: 1.8 }}>
                SeaHome Net was founded in 2016 by Yuki Tanaka, who experienced firsthand the 
                challenges that foreigners face when trying to find accommodation in Japan. After 
                struggling to find a suitable apartment due to language barriers and cultural 
                differences, Yuki decided to create a service that would bridge this gap.
              </Paragraph>
              <Paragraph style={{ fontSize: '1.1rem', lineHeight: 1.8 }}>
                What started as a small operation in Tokyo has grown into a comprehensive real 
                estate service covering major cities across Japan. Our team now includes experts 
                in property management, international relations, and cultural integration.
              </Paragraph>
              <Paragraph style={{ fontSize: '1.1rem', lineHeight: 1.8 }}>
                Today, we're proud to have helped thousands of foreigners find their perfect home 
                in Japan, from students and young professionals to families and expatriates. 
                Our commitment to excellence and customer satisfaction remains at the heart of 
                everything we do.
              </Paragraph>
            </Col>
            <Col xs={24} md={12}>
              <img
                src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600"
                alt="Japanese apartment building"
                style={{ width: '100%', borderRadius: 12 }}
              />
            </Col>
          </Row>
        </div>

        {/* Team */}
        <div>
          <Title level={2} className="section-title">
            Meet Our Team
          </Title>
          <Paragraph className="section-subtitle">
            Dedicated professionals committed to helping you find your perfect home in Japan
          </Paragraph>
          
          <Row gutter={[32, 32]}>
            {teamMembers.map((member, index) => (
              <Col xs={24} sm={12} md={6} key={index}>
                <Card hoverable style={{ textAlign: 'center' }}>
                  <Avatar 
                    size={80} 
                    src={member.avatar}
                    style={{ marginBottom: 16 }}
                  />
                  <Title level={4} style={{ margin: '8px 0' }}>
                    {member.name}
                  </Title>
                  <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>
                    {member.position}
                  </Text>
                  <Paragraph style={{ fontSize: '0.9rem' }}>
                    {member.description}
                  </Paragraph>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </div>
    </div>
  );
};

export default AboutPage; 