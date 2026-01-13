import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, Row, Col, Input, Select, Button, Rate, Tag, Avatar, Space, Typography, Divider, Badge, Grid, Spin, message } from 'antd';
import { SearchOutlined, StarOutlined, PhoneOutlined, MailOutlined, EnvironmentOutlined, TrophyOutlined, MessageOutlined, UserOutlined, CalendarOutlined, CheckCircleOutlined, GlobalOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import { API_BASE_URL } from '../config/api';

const { useBreakpoint } = Grid;

const { Search } = Input;
const { Option } = Select;
const { Title, Text } = Typography;

interface Agent {
  id: number | string;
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
  profileId?: number | string;
  isRegional?: boolean;
  region?: string;
  achievements?: string[];
  company?: any;
  companyName?: string;
}

// Sample agent data for demonstration
const mockAgents: Agent[] = [];

const FindAgentPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const screens = useBreakpoint();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [allAgents, setAllAgents] = useState<Agent[]>([]);
  const [filteredAgents, setFilteredAgents] = useState<Agent[]>([]);
  const [companies, setCompanies] = useState<Array<{ 
    _id: string; 
    name: string; 
    status: string;
    description?: string;
    logo?: string;
    address?: string;
    prefecture?: string;
    city?: string;
    numberOfProperties?: string;
    businessType?: string;
    propertyCount?: number;
    serviceAreas?: string[];
    supportedLanguages?: string[];
    motivation?: string;
  }>>([]);
  const [filteredCompanies, setFilteredCompanies] = useState<typeof companies>([]);
  const [loading, setLoading] = useState(true);
  const [loadingCompanies, setLoadingCompanies] = useState(false);

  // Responsive helpers
  const isMobile = !screens.md; // < 768px
  const isTablet = screens.md && !screens.lg; // >= 768px && < 992px
  const isTabletLarge = screens.lg && !screens.xl; // >= 992px && < 1200px (iPad Pro)
  const isSmallMobile = screens.xs; // < 576px

  // Load real agents from API
  useEffect(() => {
    loadAgents();
    loadCompanies();
  }, []);

  const loadAgents = async () => {
    setLoading(true);
    try {
      // Try to get token, but don't require it for public access
      const token = localStorage.getItem('seahome_token') || localStorage.getItem('seahome_agent_token');
      
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`${API_BASE_URL}/users/agents`, {
        headers,
      });

      if (!response.ok) {
        // If 401, try without auth token (public access)
        if (response.status === 401 && token) {
          const publicResponse = await fetch(`${API_BASE_URL}/users/agents`, {
            headers: {
              'Content-Type': 'application/json',
            },
          });
          
          if (publicResponse.ok) {
            const publicData = await publicResponse.json();
            if (publicData.success && publicData.data) {
              transformAndSetAgents(publicData.data);
              return;
            }
          }
        }
        throw new Error(`Failed to fetch agents: ${response.status}`);
      }

      const data = await response.json();
      if (data.success && data.data) {
        transformAndSetAgents(data.data);
      } else {
        setAllAgents([]);
        setFilteredAgents([]);
      }
    } catch (error) {
      console.error('Error loading agents:', error);
      message.error(t('home.findAgent.failedToLoadAgents', 'Failed to load agents. Please try again later.'));
      setAllAgents([]);
      setFilteredAgents([]);
    } finally {
      setLoading(false);
    }
  };

  const transformAndSetAgents = (agentsData: any[]) => {
    // Transform API data to match Agent interface
    const transformedAgents: Agent[] = agentsData.map((agent: any, index: number) => ({
      id: agent._id || agent.id || index + 1,
      name: agent.name || 'Unknown Agent',
      position: agent.position || agent.role === 'agent' ? 'Real Estate Agent' : 'Company Representative',
      image: agent.avatar || agent.image || `/agent-${index + 1}.jpg`,
      rating: agent.rating || 4.5 + Math.random() * 0.4, // Default rating between 4.5-4.9
      experience: agent.experience || `${Math.floor(Math.random() * 10) + 3}+ years`,
      specializations: agent.specializations || agent.specialties || [
        'Luxury Apartments',
        'International Relocation',
        'Property Management'
      ],
      phone: agent.phone || 'N/A',
      email: agent.email || '',
      location: agent.location || agent.city || 'Tokyo',
      isTopAgent: agent.isTopAgent || agent.isVerified || false,
      profileId: agent._id || agent.id || index + 1,
      isRegional: agent.isRegional || true,
      region: agent.region || 'Kanto',
      achievements: agent.achievements || [],
      // Add company information for filtering
      company: agent.company,
      companyName: agent.company?.name || agent.companyName || ''
    }));

    setAllAgents(transformedAgents);
    setFilteredAgents(transformedAgents);
  };

  const topAgents = filteredAgents.filter(agent => agent.isTopAgent);
  const regionalAgents = filteredAgents.filter(agent => agent.isRegional);
  const internationalAgents = filteredAgents.filter(agent => agent.isRegional && 
    ['Asia-Pacific', 'International'].includes(agent.region || ''));

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    filterAgents(value, selectedSpecialization, selectedLocation, selectedCompany);
  };

  const handleSpecializationChange = (value: string) => {
    setSelectedSpecialization(value);
    filterAgents(searchTerm, value, selectedLocation, selectedCompany);
  };

  const filterCompanies = (location: string, specialty: string, language: string) => {
    let filtered = companies;

    if (location) {
      filtered = filtered.filter(company => {
        const serviceAreas = company.serviceAreas || [];
        const address = company.address || '';
        const prefecture = company.prefecture || '';
        const city = company.city || '';
        return serviceAreas.some(area => 
          area.toLowerCase().includes(location.toLowerCase())
        ) || 
        address.toLowerCase().includes(location.toLowerCase()) ||
        prefecture.toLowerCase().includes(location.toLowerCase()) ||
        city.toLowerCase().includes(location.toLowerCase());
      });
    }

    if (specialty) {
      filtered = filtered.filter(company => {
        const businessType = company.businessType || '';
        const description = company.description || '';
        return businessType.toLowerCase().includes(specialty.toLowerCase()) ||
               description.toLowerCase().includes(specialty.toLowerCase());
      });
    }

    if (language) {
      filtered = filtered.filter(company => {
        const languages = company.supportedLanguages || [];
        return languages.some(lang => 
          lang.toLowerCase().includes(language.toLowerCase())
        );
      });
    }

    setFilteredCompanies(filtered);
  };

  const loadCompanies = async () => {
    setLoadingCompanies(true);
    try {
      console.log('🔄 Loading companies from public endpoint...');
      // Use public endpoint to fetch approved companies (no auth required)
      const response = await fetch(`${API_BASE_URL}/companies/public`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('📡 Response status:', response.status, response.statusText);

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Companies data received:', {
          success: data.success,
          count: data.data?.length || 0,
          companies: data.data
        });
        
        if (data.success && data.data) {
          // All companies from public endpoint are already approved
          const approvedCompanies = data.data;
          console.log(`✅ Found ${approvedCompanies.length} approved companies`);
          
          // Fetch property count for each company
          const companiesWithStats = await Promise.all(
            approvedCompanies.map(async (company: any) => {
              try {
                // Get property count for this company using the company user ID
                const companyUserId = company.user?._id || company.user;
                if (!companyUserId) {
                  console.warn(`⚠️ No user ID found for company ${company.name}`);
                  return {
                    ...company,
                    propertyCount: 0,
                    serviceAreas: company.prefecture ? [company.prefecture] : ['Tokyo'],
                    supportedLanguages: ['English', '日本語'],
                  };
                }
                
                const propertiesResponse = await fetch(`${API_BASE_URL}/apartments?company=${companyUserId}`, {
                  headers: {
                    'Content-Type': 'application/json',
                  },
                });
                
                let propertyCount = 0;
                if (propertiesResponse.ok) {
                  const propsData = await propertiesResponse.json();
                  if (propsData.success && propsData.data) {
                    // Count only active properties (not sold or deleted)
                    propertyCount = propsData.data.filter((apt: any) => 
                      apt.status !== 'sold' && !apt.deletedAt
                    ).length;
                  } else {
                    propertyCount = propsData?.data?.length || propsData?.length || 0;
                  }
                } else {
                  console.warn(`⚠️ Failed to fetch properties for company ${company.name}:`, propertiesResponse.status);
                }
                
                // Use service areas from database, or extract from address/prefecture/city
                let serviceAreas: string[] = [];
                if (company.serviceAreas && Array.isArray(company.serviceAreas) && company.serviceAreas.length > 0) {
                  // Use service areas from database
                  serviceAreas = company.serviceAreas;
                } else {
                  // Fallback: Extract from address/prefecture/city
                  if (company.prefecture) serviceAreas.push(company.prefecture);
                  if (company.city) serviceAreas.push(company.city);
                  if (company.address) {
                    // Try to extract prefecture from address
                    const prefectureMatch = company.address.match(/(東京|大阪|京都|神奈川|埼玉|千葉|愛知|福岡|兵庫|北海道)/);
                    if (prefectureMatch && !serviceAreas.includes(prefectureMatch[1])) {
                      serviceAreas.push(prefectureMatch[1]);
                    }
                  }
                  // Default if still empty
                  if (serviceAreas.length === 0) {
                    serviceAreas = ['Tokyo', 'Osaka'];
                  }
                }
                
                // Use supported languages from database, or use default
                let supportedLanguages: string[] = [];
                if (company.supportedLanguages && Array.isArray(company.supportedLanguages) && company.supportedLanguages.length > 0) {
                  // Use supported languages from database
                  supportedLanguages = company.supportedLanguages;
                } else {
                  // Default supported languages
                  supportedLanguages = ['English', '日本語', '한국어', '中文'];
                }
                
                return {
                  ...company,
                  propertyCount,
                  serviceAreas,
                  supportedLanguages,
                };
              } catch (error) {
                console.error(`Error fetching stats for company ${company.name}:`, error);
                return {
                  ...company,
                  propertyCount: 0,
                  serviceAreas: company.prefecture ? [company.prefecture] : ['Tokyo'],
                  supportedLanguages: ['English', '日本語'],
                };
              }
            })
          );
          
          console.log(`✅ Processed ${companiesWithStats.length} companies with stats`);
          
          // Filter out companies without required data
          const validCompanies = companiesWithStats.filter(company => {
            const hasName = company.name && company.name.trim() !== '';
            if (!hasName) {
              console.warn(`⚠️ Skipping company without name:`, company);
            }
            return hasName;
          });
          
          console.log(`✅ ${validCompanies.length} valid companies after filtering`);
          setCompanies(validCompanies);
          setFilteredCompanies(validCompanies);
        } else {
          // No companies found
          console.warn('⚠️ No companies found in response:', data);
          setCompanies([]);
          setFilteredCompanies([]);
        }
      } else {
        // API request failed
        const errorText = await response.text().catch(() => 'Unknown error');
        console.error('❌ Failed to fetch companies:', {
          status: response.status,
          statusText: response.statusText,
          error: errorText,
          url: `${API_BASE_URL}/companies/public`
        });
        message.error(t('home.findAgent.failedToLoadCompanies', 'Failed to load companies. Please refresh the page.'));
        setCompanies([]);
        setFilteredCompanies([]);
      }
    } catch (error) {
      console.error('❌ Error loading companies:', error);
      setCompanies([]);
      setFilteredCompanies([]);
    } finally {
      setLoadingCompanies(false);
    }
  };

  const filterAgents = (search: string, specialization: string, location: string, company: string) => {
    let filtered = allAgents;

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

    if (company) {
      // Filter by company name (exact match or includes)
      filtered = filtered.filter(agent => {
        const agentCompany = (agent as any).company?.name || (agent as any).companyName || '';
        const selectedCompanyLower = company.toLowerCase().trim();
        const agentCompanyLower = agentCompany.toLowerCase().trim();
        return agentCompanyLower === selectedCompanyLower || agentCompanyLower.includes(selectedCompanyLower);
      });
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
            color: '#1f2937', 
            marginBottom: isSmallMobile ? '12px' : isMobile ? '16px' : '20px',
            fontSize: isSmallMobile ? '20px' 
              : isMobile ? '24px' 
              : isTabletLarge ? '28px' 
              : '32px',
            lineHeight: isMobile ? '1.3' : '1.2',
            fontWeight: 'bold'
          }}
        >
          {t('home.findAgent.mainTitle', 'Real Estate Agents & Companies in Japan')}
        </Title>
      </div>

      {/* Search and Filters */}
      <Card style={{ 
        marginBottom: isMobile ? '24px' : '32px', 
        borderRadius: '12px',
        width: '100%',
        boxSizing: 'border-box'
      }}>
        <Row gutter={isSmallMobile ? [12, 12] : isMobile ? [16, 16] : [16, 16]} align="middle">
          <Col xs={24} sm={12} md={isSmallMobile ? 24 : isMobile ? 12 : 6}>
            <Select
              placeholder={t('home.findAgent.agentLocation', 'Agent Location')}
              size={isSmallMobile ? 'small' : isMobile ? 'middle' : 'large'}
              style={{ width: '100%' }}
              onChange={(value) => {
                setSelectedLocation(value);
                filterCompanies(value, selectedSpecialty, selectedLanguage);
              }}
              allowClear
            >
              {locations.map(location => (
                <Option key={location} value={location}>{location}</Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={isSmallMobile ? 24 : isMobile ? 12 : 6}>
            <Select
              placeholder={t('home.findAgent.specialties', 'Specialties')}
              size={isSmallMobile ? 'small' : isMobile ? 'middle' : 'large'}
              style={{ width: '100%' }}
              onChange={(value) => {
                setSelectedSpecialty(value);
                filterCompanies(selectedLocation, value, selectedLanguage);
              }}
              allowClear
            >
              {specializations.map(spec => (
                <Option key={spec} value={spec}>{spec}</Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={isSmallMobile ? 24 : isMobile ? 12 : 6}>
            <Select
              placeholder={t('home.findAgent.supportedLanguages', 'Supported Languages')}
              size={isSmallMobile ? 'small' : isMobile ? 'middle' : 'large'}
              style={{ width: '100%' }}
              onChange={(value) => {
                setSelectedLanguage(value);
                filterCompanies(selectedLocation, selectedSpecialty, value);
              }}
              allowClear
            >
              <Option value="English">English</Option>
              <Option value="日本語">日本語</Option>
              <Option value="한국어">한국어</Option>
              <Option value="中文">中文</Option>
              <Option value="Français">Français</Option>
            </Select>
          </Col>
          <Col xs={24} sm={12} md={isSmallMobile ? 24 : isMobile ? 12 : 6}>
            <Button 
              type="primary" 
              size={isSmallMobile ? 'small' : isMobile ? 'middle' : 'large'}
              style={{ width: '100%' }}
              onClick={() => filterCompanies(selectedLocation, selectedSpecialty, selectedLanguage)}
            >
              {t('home.findAgent.search', 'Search')}
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Loading State for Companies */}
      {loadingCompanies && (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <Spin size="large" />
          <div style={{ marginTop: '16px' }}>
            <Text type="secondary">{t('home.findAgent.loadingCompanies', 'Loading companies...')}</Text>
          </div>
        </div>
      )}

      {/* Companies Section with Sidebar */}
      {!loadingCompanies && (filteredCompanies.length > 0 || companies.length > 0) && (
        <Row gutter={[24, 24]}>
          {/* Left Column - Companies */}
          <Col xs={24} lg={16} xl={17}>
            <div style={{ marginBottom: isMobile ? '40px' : '60px' }}>
              <Row gutter={[16, 16]}>
                {(filteredCompanies.length > 0 ? filteredCompanies : companies).map((company) => (
                  <Col xs={24} key={company._id}>
                <Card
                  hoverable
                  style={{
                    borderRadius: '12px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    border: '1px solid #f0f0f0',
                    transition: 'all 0.3s ease',
                    marginBottom: '16px'
                  }}
                  bodyStyle={{ padding: '24px' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.15)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <Row gutter={[24, 16]}>
                    {/* Company Logo */}
                    <Col xs={24} sm={6} md={5}>
                      <div style={{
                        width: '100%',
                        maxWidth: '180px',
                        height: '120px',
                        borderRadius: '12px',
                        background: '#f5f5f5',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                        border: '1px solid #e8e8e8'
                      }}>
                        {company.logo ? (
                          <img
                            src={company.logo}
                            alt={company.name}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'contain',
                              padding: '8px'
                            }}
                          />
                        ) : (
                          <div style={{
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '32px',
                            fontWeight: 'bold',
                            background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
                            color: 'white'
                          }}>
                            {company.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                    </Col>

                    {/* Company Details */}
                    <Col xs={24} sm={18} md={19}>
                      <div style={{ marginBottom: '12px' }}>
                        <Title
                          level={4}
                          style={{
                            margin: 0,
                            marginBottom: '8px',
                            fontSize: isSmallMobile ? '18px' : isMobile ? '20px' : '24px',
                            fontWeight: 'bold',
                            color: '#1f2937'
                          }}
                        >
                          {company.name}
                        </Title>
                        <Text
                          type="secondary"
                          style={{
                            fontSize: isSmallMobile ? '13px' : isMobile ? '14px' : '15px',
                            lineHeight: '1.6',
                            display: 'block',
                            marginBottom: '16px'
                          }}
                        >
                          {company.description || company.motivation || t('home.findAgent.realEstateServicesProvider', 'Real estate services provider in Japan.')}
                        </Text>
                      </div>

                      {/* Company Stats */}
                      <Row gutter={[16, 8]}>
                        <Col xs={24} sm={12} md={8}>
                          <div style={{ marginBottom: '8px' }}>
                            <Text strong style={{ fontSize: isSmallMobile ? '13px' : '14px', color: '#1f2937' }}>
                              {t('home.findAgent.numberOfUnits', 'Number of Units:')}{' '}
                            </Text>
                            <Text style={{ fontSize: isSmallMobile ? '13px' : '14px' }}>
                              {company.propertyCount || 0} {t('home.findAgent.properties', 'Properties')}
                            </Text>
                          </div>
                        </Col>
                        <Col xs={24} sm={12} md={8}>
                          <div style={{ marginBottom: '8px' }}>
                            <Text strong style={{ fontSize: isSmallMobile ? '13px' : '14px', color: '#1f2937' }}>
                              {t('home.findAgent.serviceAreas', 'Service Areas:')}{' '}
                            </Text>
                            <Text style={{ fontSize: isSmallMobile ? '13px' : '14px' }}>
                              {company.serviceAreas && company.serviceAreas.length > 0
                                ? company.serviceAreas.join(', ')
                                : company.prefecture || company.city || 'Tokyo, Osaka'}
                            </Text>
                          </div>
                        </Col>
                        <Col xs={24} sm={24} md={8}>
                          <div style={{ marginBottom: '8px' }}>
                            <Text strong style={{ fontSize: isSmallMobile ? '13px' : '14px', color: '#1f2937' }}>
                              {t('home.findAgent.supportedLanguagesLabel', 'Supported Languages:')}{' '}
                            </Text>
                            <div style={{ display: 'inline-flex', flexWrap: 'wrap', gap: '4px' }}>
                              {(company.supportedLanguages || ['English', '日本語']).map((lang, idx) => (
                                <Tag key={idx} color="blue" style={{ margin: 0 }}>
                                  {lang}
                                </Tag>
                              ))}
                            </div>
                          </div>
                        </Col>
                      </Row>
                    </Col>
                  </Row>
                </Card>
              </Col>
                ))}
              </Row>
            </div>
          </Col>

          {/* Right Column - Advertisements */}
          <Col xs={24} lg={8} xl={7}>
            <div style={{ 
              position: isMobile ? 'relative' : 'sticky',
              top: isMobile ? 0 : '20px',
              marginBottom: isMobile ? '40px' : 0
            }}>
              {/* Advertisement 1 - New Year Promotion */}
              <Card
                style={{
                  marginBottom: '24px',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)',
                  border: '2px solid #3b82f6',
                  boxShadow: '0 4px 12px rgba(30, 58, 138, 0.3)'
                }}
                bodyStyle={{ padding: 0 }}
              >
                <div style={{
                  position: 'relative',
                  background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)',
                  padding: '20px',
                  minHeight: '300px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}>
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
                    opacity: 0.3
                  }} />
                  <div style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{
                      fontSize: '28px',
                      fontWeight: 'bold',
                      color: '#fbbf24',
                      marginBottom: '12px',
                      textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
                    }}>
                      {t('home.findAgent.newYear2026', 'New Year, 2026')}
                    </div>
                    <div style={{
                      fontSize: '32px',
                      fontWeight: 'bold',
                      color: '#ffffff',
                      marginBottom: '16px',
                      textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
                    }}>
                      {t('home.findAgent.newHome', 'New Home!')}
                    </div>
                    <div style={{
                      fontSize: '14px',
                      color: '#e0e7ff',
                      marginBottom: '20px',
                      lineHeight: '1.6'
                    }}>
                      {t('home.findAgent.newYearMessage', 'Start your new year in your dream home in Japan. Find the perfect property for you.')}
                    </div>
                  </div>
                  <div style={{ position: 'relative', zIndex: 1 }}>
                    <Button
                      type="primary"
                      size="large"
                      block
                      style={{
                        background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
                        border: 'none',
                        height: '48px',
                        fontSize: '16px',
                        fontWeight: 'bold',
                        boxShadow: '0 4px 12px rgba(251, 191, 36, 0.4)'
                      }}
                      icon={<span style={{ marginRight: '8px' }}>▶</span>}
                    >
                      {t('home.findAgent.askUsAnything', 'Ask Us Anything')}
                    </Button>
                  </div>
                </div>
              </Card>

              {/* Advertisement 2 - Japan Property Banner */}
              <Card
                style={{
                  borderRadius: '12px',
                  overflow: 'hidden',
                  background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)',
                  border: '2px solid #3b82f6',
                  boxShadow: '0 4px 12px rgba(30, 58, 138, 0.3)'
                }}
                bodyStyle={{ padding: 0 }}
              >
                <div style={{
                  position: 'relative',
                  background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)',
                  padding: '24px',
                  minHeight: '200px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <div style={{
                    fontSize: '24px',
                    fontWeight: 'bold',
                    color: '#ffffff',
                    marginBottom: '12px',
                    textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
                  }}>
                    {t('home.findAgent.japanProperty', 'Japan-Property')}
                  </div>
                  <div style={{
                    fontSize: '14px',
                    color: '#e0e7ff',
                    textAlign: 'center',
                    lineHeight: '1.6'
                  }}>
                    {t('home.findAgent.trustedPartner', 'Your trusted partner for finding properties in Japan')}
                  </div>
                </div>
              </Card>
            </div>
          </Col>
        </Row>
      )}

      {/* No Companies Found */}
      {!loadingCompanies && filteredCompanies.length === 0 && companies.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <Text type="secondary" style={{ fontSize: '16px' }}>
            {t('home.findAgent.noCompaniesFound', 'No companies found.')}
          </Text>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <Spin size="large" />
          <div style={{ marginTop: '16px' }}>
            <Text type="secondary">{t('home.findAgent.loadingAgents', 'Loading agents...')}</Text>
          </div>
        </div>
      )}

      {/* Top Agents Section */}
      {!loading && topAgents.length > 0 && (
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
            {t('home.findAgent.topAgents', 'Top Agents')}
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
                      {t('home.findAgent.top', 'Top')}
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
                      {t('home.findAgent.viewProfile', 'View Profile')}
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
                      {t('home.findAgent.messageAgent', 'Message Agent')}
                    </Button>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      )}

      {/* All Agents Section */}
      {!loading && (
        <div>
          <Title 
            level={2} 
            style={{ 
              marginBottom: isMobile ? '16px' : '24px',
              fontSize: isSmallMobile ? '20px' : isMobile ? '22px' : isTabletLarge ? '24px' : '28px'
            }}
          >
            {t('home.findAgent.allAgents', `All Agents (${filteredAgents.length})`).replace('{{count}}', String(filteredAgents.length))}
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
              {t('home.findAgent.noAgentsFound', 'No agents found matching your criteria')}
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
                      {t('home.findAgent.top', 'Top')}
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
                      {t('home.findAgent.viewProfile', 'View Profile')}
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
                      {t('home.findAgent.messageAgent', 'Message Agent')}
                    </Button>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
          )}
        </div>
      )}
      </div>
      
      <Footer />
    </React.Fragment>
  );
};

export default FindAgentPage; 
