import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, Row, Col, Input, Select, Button, Rate, Tag, Avatar, Space, Typography, Divider, Badge } from 'antd';
import { SearchOutlined, StarOutlined, PhoneOutlined, MailOutlined, EnvironmentOutlined, TrophyOutlined, MessageOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';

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
    achievements: ['Top Performer 2023', 'Client Satisfaction Award']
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
    location: 'Osaka',
    isTopAgent: true,
    isRegional: true,
    region: 'Kansai',
    achievements: ['Rising Star 2023', 'Best Customer Service']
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
    location: 'Yokohama',
    isTopAgent: true,
    isRegional: true,
    region: 'Kanto',
    achievements: ['International Expert', 'Corporate Partner']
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
    location: 'Nagoya',
    isTopAgent: true,
    isRegional: true,
    region: 'Chubu',
    achievements: ['Investment Expert', 'Long-term Partner']
  }
];

const FindAgentPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [filteredAgents, setFilteredAgents] = useState<Agent[]>([]);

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
    navigate(`/agent/${agent.id}`);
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
      <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <Title level={1} style={{ color: '#1890ff', marginBottom: '16px' }}>
          Find Your Perfect Agent
                </Title>
        <Text type="secondary" style={{ fontSize: '18px' }}>
          Connect with experienced real estate professionals who understand your needs
                </Text>
              </div>

      {/* Search and Filters */}
      <Card style={{ marginBottom: '32px', borderRadius: '12px' }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={8}>
            <Search
              placeholder="Search agents by name, specialization..."
              allowClear
              size="large"
              onSearch={handleSearch}
              onChange={(e) => setSearchTerm(e.target.value)}
              prefix={<SearchOutlined />}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              placeholder="Specialization"
              size="large"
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
              size="large"
              style={{ width: '100%' }}
              onChange={handleLocationChange}
              allowClear
            >
              {locations.map(location => (
                <Option key={location} value={location}>{location}</Option>
              ))}
            </Select>
            </Col>
          <Col xs={24} sm={12} md={4}>
            <Button 
              type="primary" 
              size="large" 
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
        <div style={{ marginBottom: '40px' }}>
          <Title level={2} style={{ marginBottom: '24px', display: 'flex', alignItems: 'center' }}>
            <TrophyOutlined style={{ marginRight: '8px', color: '#faad14' }} />
            Top Agents
            </Title>
          <Row gutter={[24, 24]}>
            {topAgents.map(agent => (
              <Col xs={24} sm={12} lg={8} key={agent.id}>
                <Card 
                  hoverable
                  style={{ borderRadius: '12px', height: '100%' }}
                  onClick={() => handleAgentClick(agent)}
                >
                  <div style={{ textAlign: 'center' }}>
                    <Avatar size={80} src={agent.image} style={{ marginBottom: '16px' }} />
                    <Title level={4} style={{ marginBottom: '8px' }}>{agent.name}</Title>
                    <Text type="secondary" style={{ display: 'block', marginBottom: '8px' }}>
                      {agent.position}
                    </Text>
                    <Rate disabled value={agent.rating} style={{ marginBottom: '12px' }} />
                    <div style={{ marginBottom: '12px' }}>
                      <Tag color="blue">{agent.experience}</Tag>
                      <Tag color="green">{agent.location}</Tag>
                    </div>
                    <div style={{ marginBottom: '12px' }}>
                      {agent.specializations.slice(0, 2).map(spec => (
                        <Tag key={spec} style={{ margin: '2px' }}>{spec}</Tag>
                      ))}
                    </div>
                    <Space>
                      <Button type="primary" icon={<MessageOutlined />} size="small">
                        Chat with Agent
                      </Button>
                      <Button type="link" icon={<MailOutlined />} size="small">
                        {agent.email}
                      </Button>
                    </Space>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      )}

      {/* All Agents Section */}
      <div>
        <Title level={2} style={{ marginBottom: '24px' }}>
          All Agents ({filteredAgents.length})
                  </Title>
        {filteredAgents.length === 0 ? (
          <Card style={{ textAlign: 'center', padding: '40px' }}>
            <Text type="secondary" style={{ fontSize: '16px' }}>
              No agents found matching your criteria
                    </Text>
                </Card>
        ) : (
          <Row gutter={[24, 24]}>
            {filteredAgents.map(agent => (
              <Col xs={24} sm={12} lg={8} key={agent.id}>
                <Card 
                  hoverable
                  style={{ borderRadius: '12px', height: '100%' }}
                  onClick={() => handleAgentClick(agent)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                    <Avatar size={50} src={agent.image} style={{ marginRight: '12px' }} />
                    <div style={{ flex: 1 }}>
                      <Title level={5} style={{ margin: 0 }}>{agent.name}</Title>
                      <Text type="secondary" style={{ fontSize: '12px' }}>{agent.position}</Text>
                    </div>
                    {agent.isTopAgent && <Badge count="Top" style={{ backgroundColor: '#faad14' }} />}
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <Rate disabled value={agent.rating} />
                    <Text type="secondary" style={{ marginLeft: '8px' }}>({agent.rating})</Text>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <Tag color="blue" style={{ margin: '2px' }}>{agent.experience}</Tag>
                    <Tag color="green" style={{ margin: '2px' }}>{agent.location}</Tag>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    {agent.specializations.slice(0, 3).map(spec => (
                      <Tag key={spec} style={{ margin: '2px', fontSize: '11px' }}>{spec}</Tag>
                    ))}
                  </div>
                  <Space>
                    <Button type="primary" icon={<MessageOutlined />} size="small">
                      Chat with Agent
                    </Button>
                    <Button type="link" icon={<MailOutlined />} size="small">
                      Email
                    </Button>
                    <Button type="link" icon={<EnvironmentOutlined />} size="small">
                      Location
                  </Button>
                  </Space>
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
