import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, Row, Col, Input, Select, Button, Rate, Tag, Avatar, Space, Typography, Divider, Badge, Grid } from 'antd';
import { SearchOutlined, StarOutlined, PhoneOutlined, MailOutlined, EnvironmentOutlined, TrophyOutlined, MessageOutlined, UserOutlined, CalendarOutlined, CheckCircleOutlined, GlobalOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';

const { useBreakpoint } = Grid;

const { Search } = Input;
const { Option } = Select;
const { Title, Text } = Typography;

interface Agent {
  id: number;
  name: string;
  position: string;
  image: string;
  rating: number;
  experience: string;
  specializations: string[];
  phone: string;
  email: string;
  location: string;
  isTopAgent?: boolean;
  profileId?: number;
  isRegional?: boolean;
  region?: string;
  achievements?: string[];
}

// Sample agent data for demonstration
const mockAgents: Agent[] = [
  {
    id: 1,
    name: 'Sahan Abeysinghe',
    position: 'Senior Real Estate Agent',
    image: '/sahan-abeysinghe.png',
    rating: 4.9,
    experience: '8+ years',
    specializations: ['Luxury Apartments', 'International Relocation', 'Investment Properties'],
    phone: '+81-90-1234-5678',
    email: 'sahan@seahomenet.com',
    location: 'Tokyo',
    isTopAgent: true,
    isRegional: true,
    region: 'Kanto',
    achievements: ['Top Performer 2023', 'Client Satisfaction Award'],
    profileId: 1
  },
  {
    id: 2,
    name: 'Shiiho Kurosawa',
    position: 'Real Estate Specialist',
    image: '/shiiho-kurosawa.jpg',
    rating: 4.8,
    experience: '6+ years',
    specializations: ['Student Housing', 'Budget Options', 'Traditional Properties'],
    phone: '+81-90-2345-6789',
    email: 'shiiho@seahomenet.com',
    location: 'Yokosuka',
    isTopAgent: true,
    isRegional: true,
    region: 'Kansai',
    achievements: ['Rising Star 2023', 'Best Customer Service'],
    profileId: 2
  },
  {
    id: 3,
    name: 'Yuuki Nakayama',
    position: 'International Relocation Expert',
    image: '/yuuki-nakayama.jpg',
    rating: 4.7,
    experience: '5+ years',
    specializations: ['International Relocation', 'Corporate Housing', 'Luxury Apartments'],
    phone: '+81-90-3456-7890',
    email: 'yuuki@seahomenet.com',
    location: 'Yokosuka',
    isTopAgent: true,
    isRegional: true,
    region: 'Kanto',
    achievements: ['International Expert', 'Corporate Partner'],
    profileId: 3
  },
  {
    id: 4,
    name: 'Kimura Yasushi',
    position: 'Investment Specialist',
    image: '/kimura-yasushi.jpg',
    rating: 4.6,
    experience: '10+ years',
    specializations: ['Investment Properties', 'Luxury Apartments', 'Corporate Housing'],
    phone: '+81-90-4567-8901',
    email: 'kimura@seahomenet.com',
    location: 'Yokosuka',
    isTopAgent: true,
    isRegional: true,
    region: 'Chubu',
    achievements: ['Investment Expert', 'Long-term Partner'],
    profileId: 4
  }
];

const FindAgentPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const screens = useBreakpoint();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [filteredAgents, setFilteredAgents] = useState<Agent[]>([]);

  // Responsive helpers
  const isMobile = !screens.md; // < 768px
  const isTablet = screens.md && !screens.lg; // >= 768px && < 992px
  const isTabletLarge = screens.lg && !screens.xl; // >= 992px && < 1200px (iPad Pro)
  const isSmallMobile = screens.xs; // < 576px

  // Load real agents from API
  useEffect(() => {
    // TODO: Load real agents from API
    setFilteredAgents(mockAgents);
  }, []);

  const topAgents = filteredAgents.filter(agent => agent.isTopAgent);
  const regionalAgents = filteredAgents.filter(agent => agent.isRegional);
  const internationalAgents = filteredAgents.filter(agent => agent.isRegional && 
    ['Asia-Pacific', 'International'].includes(agent.region || ''));

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    filterAgents(value, selectedSpecialization, selectedLocation);
  };

  const handleSpecializationChange = (value: string) => {
    setSelectedSpecialization(value);
    filterAgents(searchTerm, value, selectedLocation);
  };

  const handleLocationChange = (value: string) => {
    setSelectedLocation(value);
    filterAgents(searchTerm, selectedSpecialization, value);
  };

  const filterAgents = (search: string, specialization: string, location: string) => {
    let filtered = mockAgents;

    if (search) {
      filtered = filtered.filter(agent => 
        agent.name.toLowerCase().includes(search.toLowerCase()) ||
        agent.position.toLowerCase().includes(search.toLowerCase()) ||
        agent.specializations.some(spec => spec.toLowerCase().includes(search.toLowerCase()))
      );
    }

    if (specialization) {
      filtered = filtered.filter(agent => 
        agent.specializations.includes(specialization)
      );
    }

    if (location) {
      filtered = filtered.filter(agent => 
        agent.location.toLowerCase().includes(location.toLowerCase()) ||
        agent.region?.toLowerCase().includes(location.toLowerCase())
      );
    }

    setFilteredAgents(filtered);
  };

  const handleAgentClick = (agent: Agent) => {
    navigate(`/agent/${agent.profileId || agent.id}`);
  };

  const specializations = [
    'Luxury Apartments',
    'Student Housing',
    'Corporate Housing',
    'International Relocation',
    'Budget Options',
    'Investment Properties',
    'Traditional Properties'
  ];

  const locations = [
    'Tokyo',
    'Osaka',
    'Kyoto',
    'Nagoya',
    'Yokohama',
    'Kansai',
    'Kanto',
    'Chubu'
  ];

  return (
    <React.Fragment>
      <div style={{ 
        padding: isSmallMobile ? '16px 12px' : isMobile ? '20px 16px' : '24px', 
        maxWidth: '1200px', 
        margin: '0 auto',
        width: '100%',
        boxSizing: 'border-box',
        overflowX: 'hidden'
      }}>
      {/* Header */}
      <div style={{ 
        textAlign: 'center', 
        marginBottom: isSmallMobile ? '24px' : isMobile ? '32px' : '40px' 
      }}>
        <Title 
          level={1} 
          style={{ 
            color: '#dc2626', 
            marginBottom: isSmallMobile ? '8px' : isMobile ? '12px' : '16px',
            fontSize: isSmallMobile ? '24px' 
              : isMobile ? '28px' 
              : isTabletLarge ? '32px' 
              : '36px',
            lineHeight: isMobile ? '1.3' : '1.2'
          }}
        >
          Find Your Perfect Agent
        </Title>
        <Text 
          type="secondary" 
          style={{ 
            fontSize: isSmallMobile ? '14px' 
              : isMobile ? '16px' 
              : isTabletLarge ? '17px' 
              : '18px',
            padding: isMobile ? '0 8px' : '0',
            display: 'block'
          }}
        >
          Connect with experienced real estate professionals who understand your needs
        </Text>
      </div>

      {/* Search and Filters */}
      <Card style={{ 
        marginBottom: isMobile ? '24px' : '32px', 
        borderRadius: '12px',
        width: '100%',
        boxSizing: 'border-box'
      }}>
        <Row gutter={isSmallMobile ? [12, 12] : isMobile ? [16, 16] : [16, 16]} align="middle">
          <Col xs={24} sm={24} md={8}>
            <Search
              placeholder={isSmallMobile ? "Search agents..." : "Search agents by name, specialization..."}
              allowClear
              size={isSmallMobile ? 'small' : isMobile ? 'middle' : 'large'}
              onSearch={handleSearch}
              onChange={(e) => setSearchTerm(e.target.value)}
              prefix={<SearchOutlined />}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              placeholder="Specialization"
              size={isSmallMobile ? 'small' : isMobile ? 'middle' : 'large'}
              style={{ width: '100%' }}
              onChange={handleSpecializationChange}
              allowClear
            >
              {specializations.map(spec => (
                <Option key={spec} value={spec}>{spec}</Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              placeholder="Location"
              size={isSmallMobile ? 'small' : isMobile ? 'middle' : 'large'}
              style={{ width: '100%' }}
              onChange={handleLocationChange}
              allowClear
            >
              {locations.map(location => (
                <Option key={location} value={location}>{location}</Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={24} md={4}>
            <Button 
              type="primary" 
              size={isSmallMobile ? 'small' : isMobile ? 'middle' : 'large'}
              style={{ width: '100%' }}
              onClick={() => filterAgents(searchTerm, selectedSpecialization, selectedLocation)}
            >
              Filter
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Top Agents Section */}
      {topAgents.length > 0 && (
        <div style={{ marginBottom: isMobile ? '32px' : '40px' }}>
          <Title 
            level={2} 
            style={{ 
              marginBottom: isMobile ? '16px' : '24px', 
              display: 'flex', 
              alignItems: 'center',
              fontSize: isSmallMobile ? '20px' : isMobile ? '22px' : isTabletLarge ? '24px' : '28px',
              flexWrap: 'wrap',
              justifyContent: isMobile ? 'center' : 'flex-start'
            }}
          >
            <TrophyOutlined style={{ 
              marginRight: isMobile ? '6px' : '8px', 
              color: '#faad14',
              fontSize: isSmallMobile ? '18px' : isMobile ? '20px' : '24px'
            }} />
            Top Agents
          </Title>
          <Row gutter={isSmallMobile ? [12, 12] : isMobile ? [16, 16] : [16, 16]}>
            {topAgents.map(agent => (
              <Col xs={24} sm={12} md={8} lg={6} key={agent.id}>
                <Card 
                  hoverable
                  style={{ 
                    borderRadius: '12px', 
                    height: '100%',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    border: 'none',
                    overflow: 'hidden',
                    position: 'relative',
                    transition: 'all 0.3s ease'
                  }}
                  onClick={() => handleAgentClick(agent)}
                  bodyStyle={{ padding: '16px' }}
                >
                  {/* Top Agent Badge */}
                  {agent.isTopAgent && (
                    <div style={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      background: '#faad14',
                      color: 'white',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      zIndex: 10
                    }}>
                      <TrophyOutlined style={{ marginRight: 2 }} />
                      Top
                    </div>
                  )}

                  {/* Compact Header */}
                  <div style={{ textAlign: 'center', marginBottom: '12px' }}>
                    <Avatar 
                      size={isSmallMobile ? 60 : 70} 
                      src={agent.image}
                      icon={<UserOutlined />}
                      style={{ 
                        border: '3px solid #dc2626',
                        marginBottom: '8px'
                      }} 
                    />
                    <Title 
                      level={5} 
                      style={{ 
                        margin: '0 0 4px 0',
                        fontSize: isSmallMobile ? '14px' : '16px',
                        fontWeight: 'bold'
                      }}
                    >
                      {agent.name}
                    </Title>
                    <Text 
                      type="secondary" 
                      style={{ 
                        display: 'block', 
                        marginBottom: '8px',
                        fontSize: isSmallMobile ? '11px' : '12px'
                      }}
                    >
                      {agent.position}
                    </Text>
                    
                    {/* Rating */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', marginBottom: '8px' }}>
                      <Rate 
                        disabled 
                        value={agent.rating}
                        style={{ fontSize: isSmallMobile ? '12px' : '14px' }}
                      />
                      <Text strong style={{ fontSize: isSmallMobile ? '12px' : '13px', color: '#dc2626' }}>
                        {agent.rating}
                      </Text>
                    </div>
                  </div>

                  <Divider style={{ margin: '8px 0' }} />

                  {/* Compact Details */}
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: isSmallMobile ? '11px' : '12px' }}>
                      <Text type="secondary">
                        <CalendarOutlined style={{ marginRight: 4 }} />
                        {agent.experience}
                      </Text>
                      <Text type="secondary">
                        <EnvironmentOutlined style={{ marginRight: 4 }} />
                        {agent.location}
                      </Text>
                    </div>
                    
                    {/* Specializations - Show only first 2 */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {agent.specializations.slice(0, 2).map(spec => (
                        <Tag 
                          key={spec}
                          color="blue"
                          style={{ 
                            margin: 0,
                            fontSize: isSmallMobile ? '9px' : '10px',
                            padding: '1px 6px'
                          }}
                        >
                          {spec}
                        </Tag>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                    <Button 
                      type="primary" 
                      size="small"
                      style={{ 
                        flex: 1,
                        borderRadius: '6px',
                        background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
                        border: 'none',
                        fontSize: isSmallMobile ? '12px' : '13px'
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAgentClick(agent);
                      }}
                    >
                      View Profile
                    </Button>
                    <Button 
                      type="default" 
                      size="small"
                      icon={<MessageOutlined />}
                      style={{ 
                        flex: 1,
                        borderRadius: '6px',
                        background: '#ffffff',
                        color: '#000000',
                        border: '1px solid #dc2626',
                        fontSize: isSmallMobile ? '12px' : '13px',
                        boxShadow: '0 0 10px rgba(220, 38, 38, 0.5), 0 0 20px rgba(220, 38, 38, 0.3)'
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/ChatSpot?agentId=${agent.id}&agentName=${encodeURIComponent(agent.name)}`);
                      }}
                    >
                      Message Agent
                    </Button>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      )}

      {/* All Agents Section */}
      <div>
        <Title 
          level={2} 
          style={{ 
            marginBottom: isMobile ? '16px' : '24px',
            fontSize: isSmallMobile ? '20px' : isMobile ? '22px' : isTabletLarge ? '24px' : '28px'
          }}
        >
          All Agents ({filteredAgents.length})
        </Title>
        {filteredAgents.length === 0 ? (
          <Card style={{ 
            textAlign: 'center', 
            padding: isMobile ? '30px 20px' : '40px' 
          }}>
            <Text 
              type="secondary" 
              style={{ 
                fontSize: isSmallMobile ? '14px' : isMobile ? '15px' : '16px' 
              }}
            >
              No agents found matching your criteria
            </Text>
          </Card>
        ) : (
          <Row gutter={isSmallMobile ? [12, 12] : isMobile ? [16, 16] : [16, 16]}>
            {filteredAgents.map(agent => (
              <Col xs={24} sm={12} md={8} lg={6} key={agent.id}>
                <Card 
                  hoverable
                  style={{ 
                    borderRadius: '12px', 
                    height: '100%',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    border: 'none',
                    overflow: 'hidden',
                    position: 'relative',
                    transition: 'all 0.3s ease'
                  }}
                  onClick={() => handleAgentClick(agent)}
                  bodyStyle={{ padding: '16px' }}
                >
                  {/* Top Agent Badge */}
                  {agent.isTopAgent && (
                    <div style={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      background: '#faad14',
                      color: 'white',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      zIndex: 10
                    }}>
                      <TrophyOutlined style={{ marginRight: 2 }} />
                      Top
                    </div>
                  )}

                  {/* Compact Header */}
                  <div style={{ textAlign: 'center', marginBottom: '12px' }}>
                    <Avatar 
                      size={isSmallMobile ? 60 : 70} 
                      src={agent.image}
                      icon={<UserOutlined />}
                      style={{ 
                        border: '3px solid #dc2626',
                        marginBottom: '8px'
                      }} 
                    />
                    <Title 
                      level={5} 
                      style={{ 
                        margin: '0 0 4px 0',
                        fontSize: isSmallMobile ? '14px' : '16px',
                        fontWeight: 'bold'
                      }}
                    >
                      {agent.name}
                    </Title>
                    <Text 
                      type="secondary" 
                      style={{ 
                        display: 'block', 
                        marginBottom: '8px',
                        fontSize: isSmallMobile ? '11px' : '12px'
                      }}
                    >
                      {agent.position}
                    </Text>
                    
                    {/* Rating */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', marginBottom: '8px' }}>
                      <Rate 
                        disabled 
                        value={agent.rating}
                        style={{ fontSize: isSmallMobile ? '12px' : '14px' }}
                      />
                      <Text strong style={{ fontSize: isSmallMobile ? '12px' : '13px', color: '#dc2626' }}>
                        {agent.rating}
                      </Text>
                    </div>
                  </div>

                  <Divider style={{ margin: '8px 0' }} />

                  {/* Compact Details */}
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: isSmallMobile ? '11px' : '12px' }}>
                      <Text type="secondary">
                        <CalendarOutlined style={{ marginRight: 4 }} />
                        {agent.experience}
                      </Text>
                      <Text type="secondary">
                        <EnvironmentOutlined style={{ marginRight: 4 }} />
                        {agent.location}
                      </Text>
                    </div>
                    
                    {/* Specializations - Show only first 2 */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {agent.specializations.slice(0, 2).map(spec => (
                        <Tag 
                          key={spec}
                          color="blue"
                          style={{ 
                            margin: 0,
                            fontSize: isSmallMobile ? '9px' : '10px',
                            padding: '1px 6px'
                          }}
                        >
                          {spec}
                        </Tag>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                    <Button 
                      type="primary" 
                      size="small"
                      style={{ 
                        flex: 1,
                        borderRadius: '6px',
                        background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
                        border: 'none',
                        fontSize: isSmallMobile ? '12px' : '13px'
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAgentClick(agent);
                      }}
                    >
                      View Profile
                    </Button>
                    <Button 
                      type="default" 
                      size="small"
                      icon={<MessageOutlined />}
                      style={{ 
                        flex: 1,
                        borderRadius: '6px',
                        background: '#ffffff',
                        color: '#000000',
                        border: '1px solid #dc2626',
                        fontSize: isSmallMobile ? '12px' : '13px',
                        boxShadow: '0 0 10px rgba(220, 38, 38, 0.5), 0 0 20px rgba(220, 38, 38, 0.3)'
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/ChatSpot?agentId=${agent.id}&agentName=${encodeURIComponent(agent.name)}`);
                      }}
                    >
                      Message Agent
                    </Button>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </div>
      </div>
      
      <Footer />
    </React.Fragment>
  );
};

export default FindAgentPage; 
