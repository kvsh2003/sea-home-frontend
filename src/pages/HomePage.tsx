import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import FooterComponent from '../components/Footer';
import { 
  Typography, 
  Row, 
  Col, 
  Card, 
  Button, 
  Input, 
  Select, 
  Space,
  Divider, 
  Tag,
  Carousel,
  Statistic,
  List,
  Avatar,
  Rate,
  message,
  Layout,
  Menu,
  Badge,
  Dropdown,
  Drawer,
  Form,
  Modal,
  Spin,
  DatePicker,
  Checkbox,
  Collapse
} from 'antd';
import { 
  SearchOutlined, 
  HomeOutlined, 
  UserOutlined,
  StarOutlined,
  EyeOutlined,
  HeartOutlined,
  PhoneOutlined,
  MailOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  DollarOutlined,
  GlobalOutlined,
  MessageOutlined,
  BuildOutlined,
  MenuOutlined,
  BellOutlined,
  SettingOutlined,
  LogoutOutlined,
  PlusOutlined,
  FilterOutlined,
  FacebookOutlined,
  TwitterOutlined,
  InstagramOutlined,
  LinkedinOutlined,
  RightOutlined,
  FlagOutlined,
  BankOutlined,
  TeamOutlined,
  IdcardOutlined,
  LockOutlined
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard';
import { Property, SearchFilters } from '../types/Property';
import apartmentService from '../services/apartmentService';
import housingRequestService from '../services/housingRequestService';
import { furnitureService, Furniture } from '../services/furnitureService';
import stationService from '../services/stationService';
import { useAuth } from '../contexts/AuthContext';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { Header, Content, Footer } = Layout;

const HomePage: React.FC = () => {
  const { t } = useTranslation();
  
  // Add custom CSS for FAQ collapse
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .faq-collapse .ant-collapse-item {
        margin-bottom: 16px !important;
        background: white !important;
        border: none !important;
        border-radius: 12px !important;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1) !important;
        overflow: hidden !important;
      }
      .faq-collapse .ant-collapse-header {
        padding: 20px 24px !important;
        background: white !important;
        border: none !important;
        border-radius: 12px !important;
      }
      .faq-collapse .ant-collapse-content-box {
        padding: 0 24px 20px !important;
      }
      .faq-collapse .ant-collapse-content {
        background: white !important;
        border: none !important;
      }
      @media (max-width: 768px) {
        .faq-collapse .ant-collapse-header {
          padding: 16px 20px !important;
        }
        .faq-collapse .ant-collapse-content-box {
          padding: 0 20px 16px !important;
        }
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({});
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(false);
  const [furniture, setFurniture] = useState<Furniture[]>([]);
  const [furnitureLoading, setFurnitureLoading] = useState(false);
  const [mobileMenuVisible, setMobileMenuVisible] = useState(false);
  const [contactModalVisible, setContactModalVisible] = useState(false);
  const [contactForm] = Form.useForm();
  const [isMobile, setIsMobile] = useState(false);
  const [loginModalVisible, setLoginModalVisible] = useState(false);
  const [showStationSelect, setShowStationSelect] = useState(false);
  const [showCustomStationInput, setShowCustomStationInput] = useState(false);
  const [featuredPrefecture, setFeaturedPrefecture] = useState<string | undefined>(undefined);
  const [featuredCity, setFeaturedCity] = useState<string | undefined>(undefined);
  const [stationsLoading, setStationsLoading] = useState(false);
  const [cityStations, setCityStations] = useState<string[]>([]);
  const [featuredStationQuery, setFeaturedStationQuery] = useState('');
  const [stationSearchQuery, setStationSearchQuery] = useState('');
  const [stationSearchLoading, setStationSearchLoading] = useState(false);
  const [stationSearchResults, setStationSearchResults] = useState<any[]>([]);

  // Hero search bar state
  interface HeroSearchResult {
    _id: string;
    title: string;
    location: string;
    rent: number;
    layout: string;
    images: string[];
  }

  const [heroSearchValue, setHeroSearchValue] = useState('');
  const [heroSearchOptions, setHeroSearchOptions] = useState<HeroSearchResult[]>([]);
  const [heroLoadingSearch, setHeroLoadingSearch] = useState(false);
  const [heroSearchVisible, setHeroSearchVisible] = useState(false);

  const handleHeroSearch = async (value: string) => {
    setHeroSearchValue(value);
    if (!value.trim()) {
      setHeroSearchOptions([]);
      setHeroSearchVisible(false);
      return;
    }
    try {
      setHeroLoadingSearch(true);
      setHeroSearchVisible(true);
      const response = await apartmentService.searchApartments({ search: value, limit: 10 });
      if ((response as any).success && (response as any).data) {
        setHeroSearchOptions((response as any).data as HeroSearchResult[]);
      } else {
        setHeroSearchOptions([]);
      }
    } catch (error) {
      console.error('Error searching properties from hero search:', error);
      setHeroSearchOptions([]);
    } finally {
      setHeroLoadingSearch(false);
    }
  };

  const handleHeroPropertySelect = (propertyId: string) => {
    navigate(`/property/${propertyId}`);
    setHeroSearchValue('');
    setHeroSearchOptions([]);
    setHeroSearchVisible(false);
  };

  const handleHeroSearchBlur = () => {
    setTimeout(() => setHeroSearchVisible(false), 200);
  };

  // (Removed) Home search bar state


  // Agent data
  const agentsData = [
    {
      id: 1,
      profileId: 4,
      name: t('agents.kurosawaShiiho.name'),
      title: t('agents.kurosawaShiiho.title'),
      company: t('agents.kurosawaShiiho.company'),
      image: "/shiiho-kurosawa.jpg",
      description: t('agents.kurosawaShiiho.description'),
      fullBio: "Kurosawa Shiiho is a seasoned real estate professional with over 15 years of experience in residential and commercial property sales. As the Founder & CEO of Modern House Real Estate, he has helped thousands of families find their dream homes. Kurosawa specializes in luxury properties and has been recognized as a top performer in the industry multiple times.",
      email: "kurosawa.shiiho@modernhouse.com",
      phone: "+1 (555) 123-4567",
      experience: "15+ Years",
      properties: "500+ Properties Sold",
      rating: 4.9,
      specialties: t('agents.kurosawaShiiho.specialties', { returnObjects: true }),
      languages: t('agents.kurosawaShiiho.languages', { returnObjects: true })
    },
    {
      id: 2,
      profileId: 1,
      name: t('agents.sahanAbeysinghe.name'),
      title: t('agents.sahanAbeysinghe.title'),
      company: t('agents.sahanAbeysinghe.company'),
      image: "/sahan-abeysinghe.png",
      description: t('agents.sahanAbeysinghe.description'),
      fullBio: "Sahan Abeysinghe brings a fresh perspective to real estate with his innovative approach and deep understanding of market trends. He specializes in helping first-time homebuyers navigate the complex process of purchasing their first property. Sahan's dedication to his clients and attention to detail has earned him a reputation as one of the most reliable agents in the area.",
      email: "sahan.abeysinghe@countryhouse.com",
      phone: "+1 (555) 234-5678",
      experience: "8+ Years",
      properties: "300+ Properties Sold",
      rating: 4.8,
      specialties: t('agents.sahanAbeysinghe.specialties', { returnObjects: true }),
      languages: t('agents.sahanAbeysinghe.languages', { returnObjects: true })
    },
    {
      id: 3,
      profileId: 2,
      name: t('agents.kimuraYasushi.name'),
      title: t('agents.kimuraYasushi.title'),
      company: t('agents.kimuraYasushi.company'),
      image: "/kimura-yasushi.jpg",
      description: t('agents.kimuraYasushi.description'),
      fullBio: "Kimura Yasushi is a highly accomplished senior agent with a passion for matching families with their perfect homes. His expertise in market analysis and negotiation has saved his clients millions of dollars over his career. Kimura is known for his personalized service and ability to handle even the most complex transactions with ease.",
      email: "kimura.yasushi@allamerican.com",
      phone: "+1 (555) 345-6789",
      experience: "12+ Years",
      properties: "450+ Properties Sold",
      rating: 4.9,
      specialties: t('agents.kimuraYasushi.specialties', { returnObjects: true }),
      languages: t('agents.kimuraYasushi.languages', { returnObjects: true })
    },
    {
      id: 4,
      profileId: 3,
      name: t('agents.nakayamaYuuki.name'),
      title: t('agents.nakayamaYuuki.title'),
      company: t('agents.nakayamaYuuki.company'),
      image: "/yuuki-nakayama.jpg",
      description: t('agents.nakayamaYuuki.description'),
      fullBio: "Yuuki Nakayama is a dynamic and results-driven agent who specializes in urban properties and downtown living. Her deep knowledge of city neighborhoods and market dynamics makes her the go-to agent for clients looking to buy or sell in metropolitan areas. Yuuki's bilingual capabilities and cultural awareness make her particularly effective with diverse clientele.",
      email: "yuuki.nakayama@modernhouse.com",
      phone: "+1 (555) 456-7890",
      experience: "10+ Years",
      properties: "380+ Properties Sold",
      rating: 4.7,
      specialties: t('agents.nakayamaYuuki.specialties', { returnObjects: true }),
      languages: t('agents.nakayamaYuuki.languages', { returnObjects: true })
    }
  ];



  // Responsive hook
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  useEffect(() => {
    const loadProperties = async () => {
      setLoading(true);
      try {
        const response = await apartmentService.getPublicApartments();
        console.log('API Response:', response); // Debug log
        
        if (response.success && response.data) {
          // Map backend apartment data to frontend Property format
          const mappedProperties: Property[] = response.data.map((apartment: any) => {
            console.log('Processing apartment:', apartment); // Debug log
            
            // Extract bedrooms from layout (e.g., "1R" -> 1, "2LDK" -> 2)
            const bedroomMatch = apartment.layout.match(/\d+/);
            const bedrooms = bedroomMatch ? parseInt(bedroomMatch[0]) : 1;
            
            // Clean location data to prevent undefined values
            const locationParts = apartment.location ? apartment.location.split(',').map((part: string) => part.trim()).filter((part: string) => part && part !== 'undefined') : [];
            const cleanLocation = locationParts[0] || 'Location TBD';
            const cleanCity = locationParts[1] || '';
            
            return {
              id: apartment._id,
              title: apartment.title || 'Untitled Property',
              description: apartment.description || 'No description available',
              price: apartment.rent || 0,
              currency: 'JPY',
              location: cleanLocation,
              city: cleanCity,
              propertyType: 'apartment',
              apartmentType: apartment.layout as any,
              bedrooms: bedrooms,
              bathrooms: 0, // Backend doesn't have bathrooms field
              size: apartment.size || 0,
              sizeUnit: 'sqm',
              images: apartment.images || [],
              amenities: [], // Backend doesn't have amenities array
              availableFrom: apartment.createdAt || new Date().toISOString(),
              isAvailable: apartment.status === 'active',
              isFurnished: apartment.furnished || false,
              hasParking: false, // Default value
              hasGarden: false, // Default value
              hasBalcony: false, // Default value
              isPetFriendly: apartment.petFriendly || false,
              isStudentFriendly: apartment.visaFriendly || false,
              distanceToStation: undefined,
              stationName: undefined,
              visaTypes: apartment.visaFriendly ? ['student', 'work'] : [],
              contactInfo: {
                name: apartment.company?.name || 'SeaHome Net',
                email: apartment.company?.email || 'info@seahome.com',
                phone: '+81 46 876 6363'
              },
              createdAt: apartment.createdAt || new Date().toISOString(),
              updatedAt: apartment.updatedAt || new Date().toISOString()
            };
          });
          
          console.log('Mapped properties:', mappedProperties); // Debug log
          setProperties(mappedProperties);
        } else {
          console.log('No data in response:', response); // Debug log
          setProperties([]);
        }
      } catch (error) {
        console.error('Error loading properties:', error);
        message.error('Failed to load properties');
        setProperties([]);
      } finally {
        setLoading(false);
      }
    };

    loadProperties();
  }, []);

  // Fetch furniture for homepage
  useEffect(() => {
    const loadFurniture = async () => {
      setFurnitureLoading(true);
      try {
        console.log('🪑 Fetching furniture for homepage...');
        const response = await furnitureService.getAllFurniture({
          limit: 6,
          sort: 'createdAt',
          order: 'desc'
        });
        console.log('🪑 Furniture API response:', response);
        const furnitureData = response.furniture || response.data || response || [];
        console.log('🪑 Furniture data:', furnitureData);
        setFurniture(furnitureData);
      } catch (error) {
        console.error('Error loading furniture:', error);
        // Don't show error message for furniture as it's optional
      } finally {
        setFurnitureLoading(false);
      }
    };

    loadFurniture();
  }, []);



  const handleSearch = async () => {
    try {
      // For anonymous users, we'll collect basic info in the form
      // No need to force login

      // Validate all required fields are filled
      const requiredFields = [
        'rentBudget',
        'initialCost', 
        'residents',
        'moveInDate'
      ];

      // Add user info fields for anonymous users
      if (!isAuthenticated) {
        requiredFields.push('customerName', 'customerEmail');
      }

      // Add conditional required fields
      if (searchFilters.residents === 'family' || searchFilters.residents === 'friends') {
        requiredFields.push('numberOfPersons');
      }
      
      if (searchFilters.residents === 'family') {
        requiredFields.push('hasChildrenUnder10');
      }

      const missingFields = requiredFields.filter(field => 
        !searchFilters[field as keyof SearchFilters] || 
        searchFilters[field as keyof SearchFilters] === ''
      );

      if (missingFields.length > 0) {
        const fieldLabels: { [key: string]: string } = {
          'rentBudget': 'Rent Budget',
          'initialCost': 'Initial Cost',
          'residents': 'Residents',
          'moveInDate': 'Move-in Date',
          'numberOfPersons': 'Number of Persons',
          'hasChildrenUnder10': 'Children Under 10',
          'customerName': 'Your Name',
          'customerEmail': 'Your Email'
        };
        
        const missingFieldLabels = missingFields.map(field => fieldLabels[field] || field);
        message.error(`Please fill in the required fields: ${missingFieldLabels.join(', ')}`);
        return;
      }

      // Validate station selection if location is selected
      if (searchFilters.city && !searchFilters.stationName) {
        message.warning('Please select a nearest station for better property matching');
      }

      console.log('📝 Sending property request to company dashboard:', searchFilters);
      
      // Show loading state
      message.loading('Sending your request to our team...', 0);
      
      // Prepare request data for company dashboard
      const requestData = {
        customerId: user?.id || 'anonymous',
        customerName: user?.name || searchFilters.customerName || 'Anonymous User',
        customerEmail: user?.email || searchFilters.customerEmail || 'anonymous@seahome.net',
        requestDate: new Date().toISOString(),
        status: 'pending' as const,
        rentBudget: searchFilters.rentBudget || '',
        initialCost: searchFilters.initialCost || '',
        residents: searchFilters.residents || '',
        moveInDate: searchFilters.moveInDate || '',
        layout: searchFilters.layout || '',
        japaneseLevel: searchFilters.japaneseLevel || '',
        visaType: searchFilters.visaType || '',
        city: searchFilters.city || '',
        stationName: searchFilters.stationName || '',
        numberOfPersons: searchFilters.numberOfPersons || '',
        hasChildrenUnder10: searchFilters.hasChildrenUnder10 || '',
        additionalNotes: searchFilters.additionalNotes || '',
        countryCode: searchFilters.countryCode || '',
        phoneNumber: searchFilters.phoneNumber || '',
        whatsappAvailable: searchFilters.whatsappAvailable || false
      };
      
      console.log('📋 Request data for company dashboard:', requestData);
      
      // Make API request to send housing request
      const response = await housingRequestService.submitHousingRequest(requestData);
      
      // Hide loading message
      message.destroy();
      
      if (response.success) {
        console.log('✅ Request sent successfully to company dashboard');
        message.success('Your property request has been sent to our team! We will contact you within 24 hours with matching properties.');
        
        // Reset form
        setSearchFilters({});
        
        // Optionally redirect to user dashboard to see their requests
        navigate('/user-dashboard');
      } else {
        console.error('❌ Request failed:', response.message);
        message.error('Request failed. Please try again or contact support.');
      }
    } catch (error) {
      console.error('❌ Request error:', error);
      message.destroy();
      message.error('Request failed. Please check your connection and try again.');
    }
  };

  const handleContactSubmit = (values: any) => {
    console.log('Contact form submitted:', values);
    message.success('Your message has been sent! We will contact you soon.');
    setContactModalVisible(false);
    contactForm.resetFields();
  };

  const handleGoogleSignIn = () => {
    message.info('Google Sign In functionality will be implemented');
  };

  const menuItems = [
    { key: 'buy', label: 'Buy' },
    { key: 'rent', label: 'Rent' },
    { key: 'members', label: 'Members' },
    { key: 'contact', label: 'Contact' },
    { key: 'support', label: 'Support' }
  ];

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Profile'
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Settings'
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout'
    }
  ];

  // Show featured properties or limit to 6 for homepage
  const featuredProperties = properties
    .filter(property => property.isAvailable) // Only show available properties
    .slice(0, 6); // Limit to 6 properties for homepage

  const filteredProperties = properties.filter(property => {
    if (searchFilters.city && !property.city.toLowerCase().includes(searchFilters.city.toLowerCase())) {
      return false;
    }
    if (searchFilters.minPrice && property.price < searchFilters.minPrice) {
      return false;
    }
    if (searchFilters.maxPrice && property.price > searchFilters.maxPrice) {
      return false;
    }
    if (searchFilters.propertyType && !searchFilters.propertyType.includes(property.propertyType)) {
      return false;
    }
    return true;
  });

  // Japanese cities and their major stations
  const japaneseCities = {
    tokyo: {
      name: 'Tokyo',
      stations: [
        'Shibuya Station',
        'Shinjuku Station', 
        'Tokyo Station',
        'Ikebukuro Station',
        'Shibuya Station',
        'Harajuku Station',
        'Roppongi Station',
        'Ginza Station',
        'Akihabara Station',
        'Ueno Station',
        'Asakusa Station',
        'Odaiba Station',
        'Yokohama Station',
        'Kawasaki Station',
        'Chiba Station'
      ]
    },
    osaka: {
      name: 'Osaka',
      stations: [
        'Osaka Station',
        'Umeda Station',
        'Namba Station',
        'Shinsaibashi Station',
        'Dotonbori Station',
        'Tennoji Station',
        'Kyobashi Station',
        'Nipponbashi Station',
        'Sakurajima Station',
        'Universal City Station',
        'Kansai Airport Station'
      ]
    },
    kyoto: {
      name: 'Kyoto',
      stations: [
        'Kyoto Station',
        'Gion-Shijo Station',
        'Kawaramachi Station',
        'Sanjo Station',
        'Gojo Station',
        'Shijo Station',
        'Karasuma Station',
        'Marutamachi Station',
        'Imadegawa Station',
        'Kitayama Station'
      ]
    },
    yokohama: {
      name: 'Yokohama',
      stations: [
        'Yokohama Station',
        'Sakuragicho Station',
        'Kannai Station',
        'Ishikawacho Station',
        'Yamate Station',
        'Negishi Station',
        'Sakuragicho Station',
        'Bashamichi Station',
        'Nihon-Odori Station',
        'Motomachi-Chukagai Station'
      ]
    },
    nagoya: {
      name: 'Nagoya',
      stations: [
        'Nagoya Station',
        'Sakae Station',
        'Osu Kannon Station',
        'Kamimaezu Station',
        'Fushimi Station',
        'Hisaya-Odori Station',
        'Nagoya Castle Station',
        'Atsuta Station',
        'Kanayama Station',
        'Chikusa Station'
      ]
    },
    sapporo: {
      name: 'Sapporo',
      stations: [
        'Sapporo Station',
        'Odori Station',
        'Susukino Station',
        'Nakajima-Koen Station',
        'Maruyama-Koen Station',
        'Gakuen-Mae Station',
        'Asabu Station',
        'Kita-Sanjo Station',
        'Miyanosawa Station',
        'Makomanai Station'
      ]
    },
    fukuoka: {
      name: 'Fukuoka',
      stations: [
        'Hakata Station',
        'Tenjin Station',
        'Nakasu-Kawabata Station',
        'Gion Station',
        'Ohashi Station',
        'Chiyo-Kenchoguchi Station',
        'Akasaka Station',
        'Ropponmatsu Station',
        'Yakuin Station',
        'Nishijin Station'
      ]
    },
    kobe: {
      name: 'Kobe',
      stations: [
        'Sannomiya Station',
        'Kobe Station',
        'Motomachi Station',
        'Shin-Kobe Station',
        'Rokkomichi Station',
        'Ashiya Station',
        'Sumiyoshi Station',
        'Tarumi Station',
        'Maiko Station',
        'Akashi Station'
      ]
    },
    sendai: {
      name: 'Sendai',
      stations: [
        'Sendai Station',
        'Kotodai-Koen Station',
        'Aoba-Dori Station',
        'Kokusai-Center Station',
        'Izumi-Chuo Station',
        'Kita-Sendai Station',
        'Minami-Sendai Station',
        'Nagamachi Station',
        'Yagiyama Station',
        'Rikuzen-Ochiai Station'
      ]
    },
    hiroshima: {
      name: 'Hiroshima',
      stations: [
        'Hiroshima Station',
        'Kamiyacho Station',
        'Hondori Station',
        'Fukuromachi Station',
        'Chuden-Mae Station',
        'Kencho-Mae Station',
        'Hatchobori Station',
        'Dobashi Station',
        'Kamiyacho-Nishi Station',
        'Hakushima Station'
      ]
    },
    niigata: {
      name: 'Niigata',
      stations: [
        'Niigata Station',
        'Bandai Station',
        'Sakura-Dori Station',
        'Higashi-Bandai Station',
        'Nuttari Station',
        'Sekiya Station',
        'Tsubame-Sanjo Station',
        'Yahiko Station',
        'Kashiwazaki Station',
        'Joetsu-Myoko Station'
      ]
    },
    kumamoto: {
      name: 'Kumamoto',
      stations: [
        'Kumamoto Station',
        'Kumamoto Castle Station',
        'Kumamoto City Hall Station',
        'Kumamoto University Station',
        'Kumamoto Airport Station',
        'Kumamoto Kotsu Center Station',
        'Kumamoto Bus Terminal Station',
        'Kumamoto Castle Tram Station',
        'Kumamoto Suizenji Station',
        'Kumamoto Kengun Station'
      ]
    },
    okinawa: {
      name: 'Okinawa',
      stations: [
        'Naha Airport Station',
        'Naha Station',
        'Shuri Station',
        'Okinawa City Station',
        'Urasoe Station',
        'Ginowan Station',
        'Chatan Station',
        'Yomitan Station',
        'Onna Station',
        'Nago Station'
      ]
    }
  };

  // Prefecture to City/Ward mapping for dependent selection
  const prefectureToCities: Record<string, string[]> = {
    tokyo: [
      'Chiyoda', 'Chuo', 'Minato', 'Shinjuku', 'Bunkyo', 'Taito', 'Sumida', 'Koto', 'Shinagawa', 'Meguro',
      'Ota', 'Setagaya', 'Shibuya', 'Nakano', 'Suginami', 'Toshima', 'Kita', 'Arakawa', 'Itabashi', 'Nerima',
      'Adachi', 'Katsushika', 'Edogawa'
    ],
    kanagawa: ['Yokohama', 'Kawasaki', 'Sagamihara', 'Yokosuka', 'Fujisawa'],
    osaka: ['Osaka', 'Sakai', 'Higashiosaka', 'Moriguchi'],
    kyoto: ['Kyoto', 'Uji'],
    hokkaido: ['Sapporo', 'Hakodate', 'Asahikawa'],
    aichi: ['Nagoya', 'Toyota', 'Okazaki'],
    fukuoka: ['Fukuoka', 'Kitakyushu'],
    okinawa: ['Naha', 'Okinawa City'],
    chiba: ['Chiba', 'Funabashi', 'Matsudo', 'Kashiwa'],
    saitama: ['Saitama', 'Kawaguchi', 'Koshigaya'],
    hyogo: ['Kobe', 'Himeji', 'Amagasaki']
    // Add more as needed
  };

  // Debug furniture section
  

  return (
    <Layout className="home-page">
      {/* Header */}
      <Header style={{ 
        background: '#fff', 
        padding: '0', 
        height: '0',
        boxShadow: 'none',
        position: 'sticky',
        top: 0,
        zIndex: 1000
      }}>
      </Header>



      <Content style={{ padding: 0, margin: 0 }}>
        {/* (Removed) Standalone Search Section (below nav, above hero) */}

        {/* Hero Section */}
        <div className="hero-section" style={{
          background: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url('https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1200')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          color: 'white',
          padding: isMobile ? '40px 12px' : '120px 0',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          marginTop: 0,
          minHeight: isMobile ? '400px' : '700px',
          display: 'flex',
          alignItems: 'center'
        }}>
          {/* Hero Top Search */}
          <div style={{
            position: 'absolute',
            top: isMobile ? 24 : 96,
            left: isMobile ? 12 : 32,
            transform: 'none',
            width: isMobile ? 'calc(100vw - 144px)' : 'min(520px, calc(100vw - 400px))',
            padding: 0,
            zIndex: 3
          }}>
            <div style={{ position: 'relative' }}>
              <Input
                prefix={<SearchOutlined style={{ color: '#999' }} />}
                placeholder={t('hero.searchPlaceholder')}
                value={heroSearchValue}
                onChange={(e) => handleHeroSearch(e.target.value)}
                onBlur={handleHeroSearchBlur}
                size={isMobile ? 'middle' : 'middle'}
                allowClear
                style={{
                  borderRadius: 999,
                  height: isMobile ? 40 : 38,
                  backgroundColor: 'rgba(255,255,255,0.96)',
                  border: '1px solid #f0f0f0',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.08)',
                  width: '100%'
                }}
              />
              {heroSearchVisible && (heroSearchValue.trim() !== '' || heroLoadingSearch) && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  backgroundColor: '#fff',
                  border: '1px solid #d9d9d9',
                  borderRadius: 12,
                  boxShadow: '0 6px 20px rgba(0,0,0,0.12)',
                  zIndex: 4,
                  maxHeight: 320,
                  overflow: 'auto'
                }}>
                  {heroLoadingSearch ? (
                    <div style={{ padding: '12px', textAlign: 'center', color: '#999' }}>Searching...</div>
                  ) : heroSearchOptions.length > 0 ? (
                    heroSearchOptions.map((property) => property && (
                      <div
                        key={property._id}
                        style={{ padding: '12px', cursor: 'pointer', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', backgroundColor: '#fff' }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.backgroundColor = '#f5f5f5'; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.backgroundColor = '#fff'; }}
                        onClick={() => handleHeroPropertySelect(property._id)}
                      >
                        {property.images && property.images.length > 0 && (
                          <img
                            src={property.images[0]}
                            alt={property.title || 'Property'}
                            style={{ width: 48, height: 36, objectFit: 'cover', borderRadius: 6, marginRight: 12 }}
                          />
                        )}
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: '14px', color: '#000', marginBottom: 2 }}>
                            {property.title || 'Untitled Property'}
                          </div>
                          <div style={{ fontSize: '12px', color: '#666', marginBottom: 2 }}>
                            {(property.location || 'Location TBD')} • {(property.layout || 'Layout TBD')}
                          </div>
                          <div style={{ fontSize: '12px', color: '#1890ff', fontWeight: 600 }}>
                            ¥{(property.rent || 0).toLocaleString()}/month
                          </div>
                        </div>
                      </div>
                    ))
                  ) : heroSearchValue.trim() ? (
                    <div style={{ padding: '12px', textAlign: 'center', color: '#999' }}>No properties found</div>
                  ) : null}
                </div>
              )}
            </div>
          </div>
          <div className="container" style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            padding: isMobile ? '0 4px' : '0 16px',
            width: '100%'
          }}>
            <Row gutter={isMobile ? [12, 12] : [24, 24]} align="middle">
              {/* Left Side - Content */}
              <Col xs={24} lg={24}>
                <div style={{ 
                  textAlign: 'center',
                  padding: isMobile ? '8px 0' : '0'
                }}>
                  <Title level={isMobile ? 3 : 1} style={{ 
                    color: 'white', 
                    marginBottom: isMobile ? 8 : 16,
                    fontSize: isMobile ? '1.8rem' : '3.5rem',
                    fontWeight: 'bold',
                    lineHeight: 1.2,
                    textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
                    padding: isMobile ? '0 8px' : '0'
                  }}>
                    {t('hero.title')}{' '}
                    <span style={{ color: '#ffd700' }}>{t('hero.titleHighlight')}</span>{' '}
                    {t('hero.titleEnd')}
                  </Title>
                  <Paragraph style={{ 
                    color: 'white', 
                    fontSize: isMobile ? '14px' : '20px', 
                    marginBottom: isMobile ? 20 : 32,
                    opacity: 0.95,
                    lineHeight: 1.6,
                    textShadow: '1px 1px 2px rgba(0,0,0,0.5)',
                    padding: isMobile ? '0 12px' : '0'
                  }}>
                    {t('hero.subtitle')}
                  </Paragraph>
                  
                  {/* Feature Tags */}
                  <Space wrap style={{ 
                    marginBottom: isMobile ? 20 : 32,
                    justifyContent: 'center',
                    gap: isMobile ? '8px' : '12px'
                  }}>
                    <Tag 
                      color="white" 
                      style={{ 
                        color: '#667eea', 
                        fontSize: isMobile ? '11px' : '14px',
                        padding: isMobile ? '4px 8px' : '8px 16px',
                        borderRadius: '20px',
                        border: 'none',
                        backgroundColor: 'rgba(255,255,255,0.9)',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                      }}
                    >
                      <GlobalOutlined /> {t('hero.forForeigners')}
                    </Tag>
                    <Tag 
                      color="white" 
                      style={{ 
                        color: '#667eea', 
                        fontSize: isMobile ? '11px' : '14px',
                        padding: isMobile ? '4px 8px' : '8px 16px',
                        borderRadius: '20px',
                        border: 'none',
                        backgroundColor: 'rgba(255,255,255,0.9)',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                      }}
                    >
                      <MessageOutlined /> {t('hero.multilingual')}
                    </Tag>
                    

                    <Tag 
                      color="white" 
                      style={{ 
                        color: '#667eea', 
                        fontSize: isMobile ? '11px' : '14px',
                        padding: isMobile ? '4px 8px' : '8px 16px',
                        borderRadius: '20px',
                        border: 'none',
                        backgroundColor: 'rgba(255,255,255,0.9)',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                      }}
                    >
                      <BuildOutlined /> {t('hero.topPartners')}
                    </Tag>
                  </Space>
                  

                </div>
              </Col>


            </Row>
          </div>
        </div>

        {/* Submit Request Panel */}
        <div className="submit-request-panel" style={{ 
          marginTop: isMobile ? '-20px' : '-40px',
          position: 'relative',
          zIndex: 10
        }}>
          <div style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            padding: isMobile ? '0 12px' : '0 32px'
          }}>
            <div style={{ 
              background: 'white',
              borderRadius: isMobile ? '8px' : '12px',
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
              padding: isMobile ? '12px 8px' : '24px 20px'
            }}>
              {/* Topic Heading */}
              <div style={{ 
                textAlign: 'center', 
                marginBottom: isMobile ? '16px' : '32px'
              }}>
                <Title level={isMobile ? 4 : 2} style={{ 
                  color: '#1890ff',
                  margin: 0,
                  fontSize: isMobile ? '1.2rem' : '2.2rem',
                  fontWeight: 'bold'
                }}>
                  {t('requestPanel.title')}
                </Title>
                <Paragraph style={{ 
                  color: '#666',
                  fontSize: isMobile ? '12px' : '16px',
                  margin: '4px 0 0 0',
                  opacity: 0.8
                }}>
                  {t('requestPanel.subtitle')}
                </Paragraph>
              </div>
                
                <Row gutter={isMobile ? [8, 8] : [24, 24]}>
                      {/* Row 1 */}
                      <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                          <Text style={{ 
                      fontSize: isMobile ? '10px' : '12px', 
                            color: '#666', 
                            fontWeight: 500 
                          }}>{t('requestPanel.rentBudget')}</Text>
                        </div>
                        <Select
                          placeholder={t('requestPanel.rentBudget')}
                          style={{ 
                            width: '100%',
                      height: isMobile ? '40px' : '48px',
                      borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.rentBudget}
                          onChange={(value) => setSearchFilters({ ...searchFilters, rentBudget: value })}
                          suffixIcon={<DollarOutlined style={{ color: '#1890ff' }} />}
                        >
                          <Option value="0-30000">{t('formOptions.rentBudget.below30000')}</Option>
                          <Option value="30000-40000">{t('formOptions.rentBudget.30000to40000')}</Option>
                          <Option value="40000-50000">{t('formOptions.rentBudget.40000to50000')}</Option>
                          <Option value="50000-60000">{t('formOptions.rentBudget.50000to60000')}</Option>
                          <Option value="60000-70000">{t('formOptions.rentBudget.60000to70000')}</Option>
                          <Option value="70000-80000">{t('formOptions.rentBudget.70000to80000')}</Option>
                          <Option value="80000-100000">{t('formOptions.rentBudget.80000to100000')}</Option>
                          <Option value="100000-120000">{t('formOptions.rentBudget.100000to120000')}</Option>
                          <Option value="120000-150000">{t('formOptions.rentBudget.120000to150000')}</Option>
                          <Option value="150000+">{t('formOptions.rentBudget.above150000')}</Option>
                        </Select>
                      </Col>
                      <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                    <Text style={{ 
                      fontSize: isMobile ? '10px' : '12px', 
                      color: '#666', 
                      fontWeight: 500 
                    }}>{t('requestPanel.initialCost')}</Text>
                        </div>
                        <Select
                          placeholder={t('requestPanel.initialCost')}
                          style={{ 
                            width: '100%',
                      height: isMobile ? '40px' : '48px',
                      borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.initialCost}
                          onChange={(value) => setSearchFilters({ ...searchFilters, initialCost: value })}
                          suffixIcon={<BankOutlined style={{ color: '#52c41a' }} />}
                        >
                          <Option value="0-100000">{t('formOptions.initialCost.below100000')}</Option>
                          <Option value="100000-150000">{t('formOptions.initialCost.100000to150000')}</Option>
                          <Option value="150000-200000">{t('formOptions.initialCost.150000to200000')}</Option>
                          <Option value="200000-250000">{t('formOptions.initialCost.200000to250000')}</Option>
                          <Option value="250000-300000">{t('formOptions.initialCost.250000to300000')}</Option>
                          <Option value="300000-350000">{t('formOptions.initialCost.300000to400000')}</Option>
                          <Option value="350000-400000">{t('formOptions.initialCost.400000to500000')}</Option>
                          <Option value="400000+">{t('formOptions.initialCost.above500000')}</Option>
                        </Select>
                      </Col>
                      <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                    <Text style={{ 
                      fontSize: isMobile ? '10px' : '12px', 
                      color: '#666', 
                      fontWeight: 500 
                    }}>{t('requestPanel.residents')}</Text>
                        </div>
                        <Select
                          placeholder={t('requestPanel.residents')}
                          style={{ 
                            width: '100%',
                      height: isMobile ? '40px' : '48px',
                      borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.residents}
                          onChange={(value) => {
                            // Clear conditional fields when residents selection changes
                            const newFilters = { ...searchFilters, residents: value };
                            if (value !== 'family' && value !== 'friends') {
                              delete newFilters.numberOfPersons;
                            }
                            if (value !== 'family') {
                              delete newFilters.hasChildrenUnder10;
                            }
                            setSearchFilters(newFilters);
                          }}
                          suffixIcon={<TeamOutlined style={{ color: '#722ed1' }} />}
                        >
                          <Option value="alone">{t('requestPanel.residentsOptions.alone')}</Option>
                          <Option value="family">{t('requestPanel.residentsOptions.family')}</Option>
                          <Option value="friends">{t('requestPanel.residentsOptions.friends')}</Option>
                          <Option value="couple">{t('requestPanel.residentsOptions.couple')}</Option>
                        </Select>
                      </Col>
                      
                      {/* Conditional Questions for Family/Friends */}
                      {(searchFilters.residents === 'family' || searchFilters.residents === 'friends') && (
                        <Col xs={24} sm={12} md={8}>
                          <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                            <Text style={{ 
                              fontSize: isMobile ? '10px' : '12px', 
                              color: '#666', 
                              fontWeight: 500 
                            }}>{t('requestPanel.numberOfPersons')}</Text>
                          </div>
                          <Select
                            placeholder={t('placeholders.selectNumberOfPersons')}
                            style={{ 
                              width: '100%',
                              height: isMobile ? '40px' : '48px',
                              borderRadius: isMobile ? '6px' : '12px',
                              border: '1px solid #e8e8e8',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                              fontSize: isMobile ? '12px' : '16px'
                            }}
                            value={searchFilters.numberOfPersons}
                            onChange={(value) => setSearchFilters({ ...searchFilters, numberOfPersons: value })}
                            suffixIcon={<TeamOutlined style={{ color: '#722ed1' }} />}
                          >
                            <Option value="2">2{t('requestPanel.numberOfPersons')}</Option>
                            <Option value="3">3{t('requestPanel.numberOfPersons')}</Option>
                            <Option value="4">4{t('requestPanel.numberOfPersons')}</Option>
                            <Option value="5">5{t('requestPanel.numberOfPersons')}</Option>
                            <Option value="6+">6+{t('requestPanel.numberOfPersons')}</Option>
                          </Select>
                        </Col>
                      )}
                      
                      {/* Conditional Question for Family Only */}
                      {searchFilters.residents === 'family' && (
                        <Col xs={24} sm={12} md={8}>
                          <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                            <Text style={{ 
                              fontSize: isMobile ? '10px' : '12px', 
                              color: '#666', 
                              fontWeight: 500 
                            }}>{t('requestPanel.childrenUnder10')}</Text>
                          </div>
                          <Select
                            placeholder={t('placeholders.doYouHaveChildrenUnder10')}
                            style={{ 
                              width: '100%',
                              height: isMobile ? '40px' : '48px',
                              borderRadius: isMobile ? '6px' : '12px',
                              border: '1px solid #e8e8e8',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                              fontSize: isMobile ? '12px' : '16px'
                            }}
                            value={searchFilters.hasChildrenUnder10}
                            onChange={(value) => setSearchFilters({ ...searchFilters, hasChildrenUnder10: value })}
                            suffixIcon={<TeamOutlined style={{ color: '#722ed1' }} />}
                          >
                            <Option value="yes">{t('requestPanel.childrenOptions.yes')}</Option>
                            <Option value="no">{t('requestPanel.childrenOptions.no')}</Option>
                          </Select>
                        </Col>
                      )}
                      
                      {/* Row 2 */}
                      <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                    <Text style={{ 
                      fontSize: isMobile ? '10px' : '12px', 
                      color: '#666', 
                      fontWeight: 500 
                    }}>{t('requestPanel.moveInDate')}</Text>
                        </div>
                        <DatePicker
                          placeholder={t('placeholders.selectMoveInDate')}
                          style={{ 
                            width: '100%',
                      height: isMobile ? '40px' : '48px',
                      borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.moveInDate ? dayjs(searchFilters.moveInDate) : null}
                          onChange={(date, dateString) => {
                            const moveInDate = typeof dateString === 'string' ? dateString : undefined;
                            setSearchFilters({ 
                              ...searchFilters, 
                              moveInDate 
                            });
                          }}
                          format="YYYY-MM-DD"
                          allowClear={true}
                        />
                      </Col>
                      <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                    <Text style={{ 
                      fontSize: isMobile ? '10px' : '12px', 
                      color: '#666', 
                      fontWeight: 500 
                    }}>{t('requestPanel.layout')}</Text>
                        </div>
                        <Select
                          placeholder={t('placeholders.selectLayout')}
                          style={{ 
                            width: '100%',
                      height: isMobile ? '40px' : '48px',
                      borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.layout}
                          onChange={(value) => setSearchFilters({ ...searchFilters, layout: value })}
                          suffixIcon={<HomeOutlined style={{ color: '#13c2c2' }} />}
                        >
                          <Option value="1R">1R (1 Room)</Option>
                          <Option value="1K">1K (1 Room)</Option>
                          <Option value="1DK">1DK (1 Room + Kitchen)</Option>
                          <Option value="1LDK">1LDK (1 Room + Living + Kitchen)</Option>
                          <Option value="2K">2K (2 Rooms)</Option>
                          <Option value="2DK">2DK (2 Rooms + Kitchen)</Option>
                          <Option value="2LDK">2LDK (2 Rooms + Living + Kitchen)</Option>
                          <Option value="3K">3K (3 Rooms)</Option>
                          <Option value="3LDK">3LDK (3 Rooms + Living + Kitchen)</Option>
                        </Select>
                      </Col>
                      <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                    <Text style={{ 
                      fontSize: isMobile ? '10px' : '12px', 
                      color: '#666', 
                      fontWeight: 500 
                    }}>{t('requestPanel.japaneseLevel')}</Text>
                        </div>
                        <Select
                          placeholder={t('placeholders.selectJapaneseLevel')}
                          style={{ 
                            width: '100%',
                      height: isMobile ? '40px' : '48px',
                      borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.japaneseLevel}
                          onChange={(value) => setSearchFilters({ ...searchFilters, japaneseLevel: value })}
                          suffixIcon={<GlobalOutlined style={{ color: '#eb2f96' }} />}
                        >
                          <Option value="none">{t('requestPanel.japaneseLevelOptions.none')}</Option>
                          <Option value="basic">{t('requestPanel.japaneseLevelOptions.basic')}</Option>
                          <Option value="conversational">{t('requestPanel.japaneseLevelOptions.conversational')}</Option>
                          <Option value="fluent">{t('requestPanel.japaneseLevelOptions.fluent')}</Option>
                          <Option value="native">{t('requestPanel.japaneseLevelOptions.native')}</Option>
                        </Select>
                      </Col>
                      
                      {/* Row 3 */}
                      <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                    <Text style={{ 
                      fontSize: isMobile ? '10px' : '12px', 
                      color: '#666', 
                      fontWeight: 500 
                    }}>{t('requestPanel.visaType')}</Text>
                        </div>
                        <Select
                          placeholder={t('placeholders.selectVisaType')}
                          style={{ 
                            width: '100%',
                      height: isMobile ? '40px' : '48px',
                      borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.visaType}
                          onChange={(value) => setSearchFilters({ ...searchFilters, visaType: value })}
                          suffixIcon={<IdcardOutlined style={{ color: '#f5222d' }} />}
                        >
                          <Option value="student">Student Visa</Option>
                          <Option value="work">Work Visa</Option>
                          <Option value="tourist">Tourist Visa</Option>
                          <Option value="spouse">Spouse Visa</Option>
                          <Option value="permanent">Permanent Resident</Option>
                          <Option value="japanese">Japanese Citizen</Option>
                        </Select>
                      </Col>
                      <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                    <Text style={{ 
                      fontSize: isMobile ? '10px' : '12px', 
                      color: '#666', 
                      fontWeight: 500 
                    }}>{t('requestPanel.prefecture')}</Text>
                        </div>
                        <Select
                          placeholder={t('placeholders.selectPrefecture')}
                          style={{ 
                            width: '100%',
                            height: '48px',
                            borderRadius: '12px',
                            border: '1px solid #e8e8e8',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                          }}
                          value={searchFilters.prefecture}
                          onChange={(value) => {
                            setSearchFilters({ ...searchFilters, prefecture: value, city: undefined, stationName: undefined });
                            setShowStationSelect(true);
                            setShowCustomStationInput(false);
                          }}
                          suffixIcon={<EnvironmentOutlined style={{ color: '#52c41a' }} />}
                        >
                          <Select.OptGroup label={t('regions.hokkaido')}>
                            <Option value="hokkaido">Hokkaidō (北海道)</Option>
                          </Select.OptGroup>
                          <Select.OptGroup label="Tōhoku Region (東北地方)">
                            <Option value="aomori">Aomori (青森県)</Option>
                            <Option value="iwate">Iwate (岩手県)</Option>
                            <Option value="miyagi">Miyagi (宮城県)</Option>
                            <Option value="akita">Akita (秋田県)</Option>
                            <Option value="yamagata">Yamagata (山形県)</Option>
                            <Option value="fukushima">Fukushima (福島県)</Option>
                          </Select.OptGroup>
                          <Select.OptGroup label={t('regions.kanto')}>
                            <Option value="ibaraki">Ibaraki (茨城県)</Option>
                            <Option value="tochigi">Tochigi (栃木県)</Option>
                            <Option value="gunma">Gunma (群馬県)</Option>
                            <Option value="saitama">Saitama (埼玉県)</Option>
                            <Option value="chiba">Chiba (千葉県)</Option>
                            <Option value="tokyo">Tokyo (東京都)</Option>
                            <Option value="kanagawa">Kanagawa (神奈川県)</Option>
                          </Select.OptGroup>
                          <Select.OptGroup label={t('regions.chubu')}>
                            <Option value="niigata">Niigata (新潟県)</Option>
                            <Option value="toyama">Toyama (富山県)</Option>
                            <Option value="ishikawa">Ishikawa (石川県)</Option>
                            <Option value="fukui">Fukui (福井県)</Option>
                            <Option value="yamanashi">Yamanashi (山梨県)</Option>
                            <Option value="nagano">Nagano (長野県)</Option>
                            <Option value="gifu">Gifu (岐阜県)</Option>
                            <Option value="shizuoka">Shizuoka (静岡県)</Option>
                            <Option value="aichi">Aichi (愛知県)</Option>
                          </Select.OptGroup>
                          <Select.OptGroup label={t('regions.kinki')}>
                            <Option value="mie">Mie (三重県)</Option>
                            <Option value="shiga">Shiga (滋賀県)</Option>
                            <Option value="kyoto">Kyoto (京都府)</Option>
                            <Option value="osaka">Osaka (大阪府)</Option>
                            <Option value="hyogo">Hyōgo (兵庫県)</Option>
                            <Option value="nara">Nara (奈良県)</Option>
                            <Option value="wakayama">Wakayama (和歌山県)</Option>
                          </Select.OptGroup>
                          <Select.OptGroup label={t('regions.chugoku')}>
                            <Option value="tottori">Tottori (鳥取県)</Option>
                            <Option value="shimane">Shimane (島根県)</Option>
                            <Option value="okayama">Okayama (岡山県)</Option>
                            <Option value="hiroshima">Hiroshima (広島県)</Option>
                            <Option value="yamaguchi">Yamaguchi (山口県)</Option>
                          </Select.OptGroup>
                          <Select.OptGroup label={t('regions.shikoku')}>
                            <Option value="tokushima">Tokushima (徳島県)</Option>
                            <Option value="kagawa">Kagawa (香川県)</Option>
                            <Option value="ehime">Ehime (愛媛県)</Option>
                            <Option value="kochi">Kōchi (高知県)</Option>
                          </Select.OptGroup>
                          <Select.OptGroup label={t('regions.kyushu')}>
                            <Option value="fukuoka">Fukuoka (福岡県)</Option>
                            <Option value="saga">Saga (佐賀県)</Option>
                            <Option value="nagasaki">Nagasaki (長崎県)</Option>
                            <Option value="kumamoto">Kumamoto (熊本県)</Option>
                            <Option value="oita">Ōita (大分県)</Option>
                            <Option value="miyazaki">Miyazaki (宮崎県)</Option>
                            <Option value="kagoshima">Kagoshima (鹿児島県)</Option>
                            <Option value="okinawa">Okinawa (沖縄県)</Option>
                          </Select.OptGroup>
                        </Select>
                      </Col>

                      {/* City / Ward - depends on prefecture */}
                      {searchFilters.prefecture && (
                        <Col xs={24} sm={12} md={8}>
                          <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                            <Text style={{ 
                              fontSize: isMobile ? '10px' : '12px', 
                              color: '#666', 
                              fontWeight: 500 
                            }}>City / Ward</Text>
                          </div>
                          <Select
                            placeholder={t('placeholders.selectCityOrWard')}
                            style={{ 
                              width: '100%',
                              height: '48px',
                              borderRadius: '12px',
                              border: '1px solid #e8e8e8',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                            }}
                            value={searchFilters.city}
                            onChange={async (value) => {
                              setSearchFilters({ ...searchFilters, city: value, stationName: undefined });
                              setShowStationSelect(true);
                              setShowCustomStationInput(false);
                              setStationsLoading(true);
                              const stations = await stationService.fetchStationsForCity(searchFilters.prefecture || '', value);
                              setCityStations(stations);
                              setStationsLoading(false);
                            }}
                            suffixIcon={<EnvironmentOutlined style={{ color: '#13c2c2' }} />}
                          >
                            {(prefectureToCities[searchFilters.prefecture as string] || []).map((c) => (
                              <Option key={c.toLowerCase()} value={c.toLowerCase()}>{c}</Option>
                            ))}
                          </Select>
                        </Col>
                      )}

                      
                      {/* Station Selection - Only show after location is selected */}
                      {showStationSelect && searchFilters.city && (
                        <Col xs={24} sm={12} md={8}>
                          <div style={{ marginBottom: '8px' }}>
                            <Text style={{ fontSize: '12px', color: '#666', fontWeight: 500 }}>Nearest Station</Text>
                          </div>
                          <Select
                            placeholder={`Select station in ${searchFilters.city || 'selected city'}`}
                            style={{ 
                              width: '100%',
                              height: '48px',
                              borderRadius: '12px',
                              border: '1px solid #e8e8e8',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                            }}
                            value={searchFilters.stationName}
                            loading={stationsLoading}
                            onChange={(value) => {
                              if (value === 'other') {
                                setSearchFilters({ ...searchFilters, stationName: undefined });
                                setShowCustomStationInput(true);
                              } else {
                                setSearchFilters({ ...searchFilters, stationName: value });
                                setShowCustomStationInput(false);
                              }
                            }}
                            suffixIcon={<EnvironmentOutlined style={{ color: '#1890ff' }} />}
                            allowClear={true}
                          >
                            <Option value="other">Other</Option>
                            {cityStations.map((station) => (
                              <Option key={station} value={station}>{station}</Option>
                            ))}
                          </Select>
                        </Col>
                      )}
                      
                      {/* Custom Station Input - Only show when "Other" is selected */}
                      {showCustomStationInput && searchFilters.city && (
                        <Col xs={24} sm={12} md={8}>
                          <div style={{ marginBottom: '8px' }}>
                            <Text style={{ fontSize: '12px', color: '#666', fontWeight: 500 }}>Station Name</Text>
                          </div>
                          <Input
                            placeholder={t('placeholders.typeNearestStation')}
                            style={{ 
                              width: '100%',
                              height: '48px',
                              borderRadius: '12px',
                              border: '1px solid #e8e8e8',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                            }}
                            value={searchFilters.stationName}
                            onChange={(e) => setSearchFilters({ ...searchFilters, stationName: e.target.value })}
                            suffix={<EnvironmentOutlined style={{ color: '#fa8c16' }} />}
                          />
                        </Col>
                      )}
                      
                      {/* User Information Fields for Anonymous Users */}
                      {!isAuthenticated && (
                        <>
                          <Col xs={24} sm={12} md={12}>
                            <div style={{ marginBottom: '8px' }}>
                              <Text style={{ fontSize: '12px', color: '#666', fontWeight: 500 }}>Your Name</Text>
                            </div>
                            <Input
                              placeholder={t('placeholders.enterYourName')}
                              style={{ 
                                width: '100%',
                                height: isMobile ? '40px' : '48px',
                                borderRadius: isMobile ? '6px' : '12px',
                                border: '1px solid #e8e8e8',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                                fontSize: isMobile ? '12px' : '16px'
                              }}
                              value={searchFilters.customerName}
                              onChange={(e) => setSearchFilters({ ...searchFilters, customerName: e.target.value })}
                              suffix={<UserOutlined style={{ color: '#1890ff' }} />}
                            />
                          </Col>
                          <Col xs={24} sm={12} md={12}>
                            <div style={{ marginBottom: '8px' }}>
                              <Text style={{ fontSize: '12px', color: '#666', fontWeight: 500 }}>Your Email</Text>
                            </div>
                            <Input
                              placeholder={t('placeholders.enterYourEmail')}
                              style={{ 
                                width: '100%',
                                height: isMobile ? '40px' : '48px',
                                borderRadius: isMobile ? '6px' : '12px',
                                border: '1px solid #e8e8e8',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                                fontSize: isMobile ? '12px' : '16px'
                              }}
                              value={searchFilters.customerEmail}
                              onChange={(e) => setSearchFilters({ ...searchFilters, customerEmail: e.target.value })}
                              suffix={<MailOutlined style={{ color: '#1890ff' }} />}
                            />
                          </Col>
                        </>
                      )}

                      {/* Additional Notes Field */}
                      <Col xs={24}>
                        <div style={{ marginBottom: '8px' }}>
                          <Text style={{ fontSize: '12px', color: '#666', fontWeight: 500 }}>{t('requestPanel.additionalNotes')}</Text>
                        </div>
                        <Input.TextArea
                          placeholder={t('placeholders.additionalRequirements')}
                          style={{ 
                            width: '100%',
                            borderRadius: '12px',
                            border: '1px solid #e8e8e8',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                            resize: 'none'
                          }}
                          rows={3}
                          value={searchFilters.additionalNotes}
                          onChange={(e) => setSearchFilters({ ...searchFilters, additionalNotes: e.target.value })}
                        />
                      </Col>

                      {/* Country Code Field */}
                      <Col xs={24} sm={6} md={6}>
                        <div style={{ marginBottom: '8px' }}>
                          <Text style={{ fontSize: '12px', color: '#666', fontWeight: 500 }}>{t('requestPanel.countryCode')}</Text>
                        </div>
                        <Input
                          placeholder="+81"
                          style={{ 
                            width: '100%',
                            height: isMobile ? '40px' : '48px',
                            borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                            fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.countryCode}
                          onChange={(e) => {
                            let value = e.target.value;
                            // Remove any non-numeric characters except +
                            value = value.replace(/[^0-9+]/g, '');
                            // Ensure it starts with + if it has any content
                            if (value && !value.startsWith('+')) {
                              value = '+' + value;
                            }
                            // Limit to reasonable length (max 4 digits after +)
                            if (value.length > 5) {
                              value = value.substring(0, 5);
                            }
                            setSearchFilters({ ...searchFilters, countryCode: value });
                          }}
                          onKeyPress={(e) => {
                            // Only allow numbers and + key
                            if (!/[0-9+]/.test(e.key) && e.key !== 'Backspace' && e.key !== 'Delete' && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') {
                              e.preventDefault();
                            }
                          }}
                          prefix={<GlobalOutlined style={{ color: '#1890ff' }} />}
                        />
                      </Col>

                      {/* Phone Number Field */}
                      <Col xs={24} sm={18} md={18}>
                        <div style={{ marginBottom: '8px' }}>
                          <Text style={{ fontSize: '12px', color: '#666', fontWeight: 500 }}>{t('requestPanel.phoneNumber')}</Text>
                        </div>
                        <Input
                          placeholder={t('placeholders.enterYourPhoneNumber')}
                          style={{ 
                            width: '100%',
                            height: isMobile ? '40px' : '48px',
                            borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                            fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.phoneNumber}
                          onChange={(e) => {
                            let value = e.target.value;
                            // Remove any non-numeric characters
                            value = value.replace(/[^0-9]/g, '');
                            // Limit to reasonable length (max 15 digits)
                            if (value.length > 15) {
                              value = value.substring(0, 15);
                            }
                            setSearchFilters({ ...searchFilters, phoneNumber: value });
                          }}
                          onKeyPress={(e) => {
                            // Only allow numbers
                            if (!/[0-9]/.test(e.key) && e.key !== 'Backspace' && e.key !== 'Delete' && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') {
                              e.preventDefault();
                            }
                          }}
                          suffix={<PhoneOutlined style={{ color: '#1890ff' }} />}
                        />
                      </Col>

                      {/* WhatsApp Availability Field */}
                      <Col xs={24} sm={12} md={12}>
                        <div style={{ marginBottom: '8px' }}>
                          <Text style={{ fontSize: '12px', color: '#666', fontWeight: 500 }}>{t('requestPanel.whatsAppAvailable')}</Text>
                        </div>
                        <Select
                          placeholder={t('placeholders.isWhatsAppAvailable')}
                          style={{ 
                            width: '100%',
                            height: isMobile ? '40px' : '48px',
                            borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                            fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.whatsappAvailable}
                          onChange={(value) => setSearchFilters({ ...searchFilters, whatsappAvailable: value })}
                          suffixIcon={<MessageOutlined style={{ color: '#25d366' }} />}
                        >
                          <Option value={true}>{t('requestPanel.whatsAppOptions.yes')}</Option>
                          <Option value={false}>{t('requestPanel.whatsAppOptions.no')}</Option>
                        </Select>
                      </Col>

                      
                      {/* Submit Request Button - Full Width */}
                      <Col xs={24}>
                        <div style={{ 
                    marginTop: isMobile ? '16px' : '24px',
                          display: 'flex',
                          justifyContent: 'center'
                        }}>
                          <Button 
                            type="primary" 
                            onClick={handleSearch}
                            style={{ 
                              width: isMobile ? '100%' : '200px',
                        height: isMobile ? '44px' : '52px',
                              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                              border: 'none',
                        borderRadius: isMobile ? '8px' : '12px',
                        fontSize: isMobile ? '13px' : '16px',
                              fontWeight: 600,
                              boxShadow: '0 8px 24px rgba(102, 126, 234, 0.3)',
                              transition: 'all 0.3s ease',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                        padding: isMobile ? '0 16px' : '0 24px',
                              lineHeight: '1.4',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                        gap: isMobile ? '6px' : '8px'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform = 'translateY(-2px)';
                              e.currentTarget.style.boxShadow = '0 12px 32px rgba(102, 126, 234, 0.4)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = 'translateY(0)';
                              e.currentTarget.style.boxShadow = '0 8px 24px rgba(102, 126, 234, 0.3)';
                            }}
                          >
                      <span style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '6px' : '8px' }}>
                              {isAuthenticated ? (
                                <>
                            <SearchOutlined style={{ fontSize: isMobile ? '14px' : '16px' }} />
                                  <span>Submit Request</span>
                                </>
                              ) : (
                                <>
                            <LockOutlined style={{ fontSize: isMobile ? '14px' : '16px' }} />
                                  <span>Login to Request</span>
                                </>
                              )}
                            </span>
                          </Button>
                        </div>
                        {!isAuthenticated && (
                          <div style={{ 
                      marginTop: '6px', 
                            textAlign: 'center',
                      fontSize: isMobile ? '11px' : '12px',
                            color: '#666'
                          }}>
                            <LockOutlined style={{ marginRight: '4px' }} />
                            Login required to submit request
                          </div>
                        )}
                      </Col>
                    </Row>
                    </div>
                </div>
                  </div>
                  


        {/* Featured Properties */}
        <div className="featured-properties-advanced" style={{ 
          padding: isMobile ? '24px 0' : '60px 0', 
          background: '#f8f9fa' 
        }}>
          <div className="container" style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            padding: isMobile ? '0 8px' : '0 16px' 
          }}>
            <Title level={isMobile ? 4 : 2} style={{ 
              textAlign: 'center', 
              marginBottom: '6px',
              fontSize: isMobile ? '1.2rem' : '2rem',
              padding: isMobile ? '0 4px' : '0',
              fontWeight: 'bold',
              color: '#333'
            }}>
              {t('featuredProperties.title')}
            </Title>
            <Paragraph style={{ 
              textAlign: 'center', 
              marginBottom: isMobile ? 16 : 40,
              color: '#666',
              fontSize: isMobile ? '12px' : '16px'
            }}>
              {t('featuredProperties.subtitle')}
            </Paragraph>

            {/* Advanced Apartment Filter */}
            <div style={{ 
              marginBottom: isMobile ? 24 : 32
            }}>

              {/* Station Search for Featured Properties */}
              <Row gutter={[12, 12]} style={{ marginBottom: '16px' }}>
                <Col xs={24}>
                  <Input.Search
                    placeholder={t('placeholders.searchStationNearbyApartments')}
                    value={featuredStationQuery}
                    onChange={(e) => setFeaturedStationQuery(e.target.value)}
                    enterButton
                    onSearch={async (q) => {
                      if (!q || q.trim().length < 2) return;
                      try {
                        const results = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q + ' station, Japan')}&limit=1&addressdetails=1`, { headers: { 'Accept': 'application/json' } });
                        const json = await results.json();
                        if (Array.isArray(json) && json.length > 0) {
                          const item = json[0];
                          const name = item?.namedetails?.['name:en'] || item?.namedetails?.name || item?.name || item?.display_name || q;
                          // Set the station name filter; if backend supports, you could trigger fetch here
                          setSearchFilters({ ...searchFilters, stationName: name });
                          // Optionally filter existing loaded properties by station proximity if available
                        }
                      } catch (e) {
                        // no-op
                      }
                    }}
                    allowClear
                  />
                </Col>
              </Row>

              {/* First Row - Basic Filters */}
              <Row gutter={[12, 12]} style={{ marginBottom: '20px' }}>
                <Col xs={24} sm={12} md={6}>
                  <Input
                    placeholder={t('placeholders.searchByKeyword')}
                    prefix={<SearchOutlined style={{ color: '#999' }} />}
                    style={{ width: '100%' }}
                  />
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Select
                    placeholder={t('placeholders.propertyType')}
                    style={{ width: '100%' }}
                    allowClear
                  >
                    <Option value="apartment">{t('formOptions.propertyTypes.apartment')}</Option>
                    <Option value="house">{t('formOptions.propertyTypes.house')}</Option>
                    <Option value="condo">{t('formOptions.propertyTypes.condo')}</Option>
                    <Option value="villa">{t('formOptions.propertyTypes.villa')}</Option>
                    <Option value="studio">{t('formOptions.propertyTypes.studio')}</Option>
                    <Option value="penthouse">{t('formOptions.propertyTypes.penthouse')}</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Select
                    placeholder={t('placeholders.prefecture')}
                    style={{ width: '100%' }}
                    allowClear
                    value={featuredPrefecture}
                    onChange={(value) => { setFeaturedPrefecture(value); setFeaturedCity(undefined); }}
                  >
                    <Select.OptGroup label={t('regions.hokkaido')}>
                      <Option value="hokkaido">{t('formOptions.prefectures.hokkaido')}</Option>
                    </Select.OptGroup>
                    <Select.OptGroup label={t('regions.tohoku')}>
                      <Option value="aomori">{t('formOptions.prefectures.aomori')}</Option>
                      <Option value="iwate">{t('formOptions.prefectures.iwate')}</Option>
                      <Option value="miyagi">{t('formOptions.prefectures.miyagi')}</Option>
                      <Option value="akita">{t('formOptions.prefectures.akita')}</Option>
                      <Option value="yamagata">{t('formOptions.prefectures.yamagata')}</Option>
                      <Option value="fukushima">{t('formOptions.prefectures.fukushima')}</Option>
                    </Select.OptGroup>
                    <Select.OptGroup label={t('regions.kanto')}>
                      <Option value="ibaraki">{t('formOptions.prefectures.ibaraki')}</Option>
                      <Option value="tochigi">{t('formOptions.prefectures.tochigi')}</Option>
                      <Option value="gunma">{t('formOptions.prefectures.gunma')}</Option>
                      <Option value="saitama">{t('formOptions.prefectures.saitama')}</Option>
                      <Option value="chiba">{t('formOptions.prefectures.chiba')}</Option>
                      <Option value="tokyo">{t('formOptions.prefectures.tokyo')}</Option>
                      <Option value="kanagawa">{t('formOptions.prefectures.kanagawa')}</Option>
                    </Select.OptGroup>
                    <Select.OptGroup label={t('regions.chubu')}>
                      <Option value="niigata">{t('formOptions.prefectures.niigata')}</Option>
                      <Option value="toyama">{t('formOptions.prefectures.toyama')}</Option>
                      <Option value="ishikawa">{t('formOptions.prefectures.ishikawa')}</Option>
                      <Option value="fukui">{t('formOptions.prefectures.fukui')}</Option>
                      <Option value="yamanashi">{t('formOptions.prefectures.yamanashi')}</Option>
                      <Option value="nagano">{t('formOptions.prefectures.nagano')}</Option>
                      <Option value="gifu">{t('formOptions.prefectures.gifu')}</Option>
                      <Option value="shizuoka">{t('formOptions.prefectures.shizuoka')}</Option>
                      <Option value="aichi">{t('formOptions.prefectures.aichi')}</Option>
                    </Select.OptGroup>
                    <Select.OptGroup label={t('regions.kinki')}>
                      <Option value="mie">{t('formOptions.prefectures.mie')}</Option>
                      <Option value="shiga">{t('formOptions.prefectures.shiga')}</Option>
                      <Option value="kyoto">{t('formOptions.prefectures.kyoto')}</Option>
                      <Option value="osaka">{t('formOptions.prefectures.osaka')}</Option>
                      <Option value="hyogo">{t('formOptions.prefectures.hyogo')}</Option>
                      <Option value="nara">{t('formOptions.prefectures.nara')}</Option>
                      <Option value="wakayama">{t('formOptions.prefectures.wakayama')}</Option>
                    </Select.OptGroup>
                    <Select.OptGroup label={t('regions.chugoku')}>
                      <Option value="tottori">{t('formOptions.prefectures.tottori')}</Option>
                      <Option value="shimane">{t('formOptions.prefectures.shimane')}</Option>
                      <Option value="okayama">{t('formOptions.prefectures.okayama')}</Option>
                      <Option value="hiroshima">{t('formOptions.prefectures.hiroshima')}</Option>
                      <Option value="yamaguchi">{t('formOptions.prefectures.yamaguchi')}</Option>
                    </Select.OptGroup>
                    <Select.OptGroup label={t('regions.shikoku')}>
                      <Option value="tokushima">{t('formOptions.prefectures.tokushima')}</Option>
                      <Option value="kagawa">{t('formOptions.prefectures.kagawa')}</Option>
                      <Option value="ehime">{t('formOptions.prefectures.ehime')}</Option>
                      <Option value="kochi">{t('formOptions.prefectures.kochi')}</Option>
                    </Select.OptGroup>
                    <Select.OptGroup label={t('regions.kyushu')}>
                      <Option value="fukuoka">{t('formOptions.prefectures.fukuoka')}</Option>
                      <Option value="saga">{t('formOptions.prefectures.saga')}</Option>
                      <Option value="nagasaki">{t('formOptions.prefectures.nagasaki')}</Option>
                      <Option value="kumamoto">{t('formOptions.prefectures.kumamoto')}</Option>
                      <Option value="oita">{t('formOptions.prefectures.oita')}</Option>
                      <Option value="miyazaki">{t('formOptions.prefectures.miyazaki')}</Option>
                      <Option value="kagoshima">{t('formOptions.prefectures.kagoshima')}</Option>
                      <Option value="okinawa">{t('formOptions.prefectures.okinawa')}</Option>
                    </Select.OptGroup>
                  </Select>
                </Col>
                {featuredPrefecture && (
                <Col xs={24} sm={12} md={6}>
                  <Select
                      placeholder={t('placeholders.cityWard')}
                    style={{ width: '100%' }}
                    allowClear
                      value={featuredCity}
                      onChange={(value) => setFeaturedCity(value)}
                    >
                      {(prefectureToCities[featuredPrefecture as string] || []).map((c) => (
                        <Option key={c.toLowerCase()} value={c.toLowerCase()}>{c}</Option>
                      ))}
                  </Select>
                </Col>
                )}
              </Row>

              {/* Second Row - Price & Area */}
              <Row gutter={[12, 12]} style={{ marginBottom: '20px' }}>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder={t('placeholders.minPrice')}
                    style={{ width: '100%' }}
                    allowClear
                  >
                    <Option value="0">¥0</Option>
                    <Option value="50000">¥50,000</Option>
                    <Option value="100000">¥100,000</Option>
                    <Option value="150000">¥150,000</Option>
                    <Option value="200000">¥200,000</Option>
                    <Option value="300000">¥300,000</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder={t('placeholders.maxPrice')}
                    style={{ width: '100%' }}
                    allowClear
                  >
                    <Option value="100000">¥100,000</Option>
                    <Option value="200000">¥200,000</Option>
                    <Option value="300000">¥300,000</Option>
                    <Option value="500000">¥500,000</Option>
                    <Option value="1000000">¥1,000,000</Option>
                    <Option value="2000000">¥2,000,000+</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Input
                    placeholder={t('placeholders.minArea')}
                    suffix="sq m"
                    style={{ width: '100%' }}
                  />
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Input
                    placeholder={t('placeholders.maxArea')}
                    suffix="sq m"
                    style={{ width: '100%' }}
                  />
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder={t('placeholders.bedrooms')}
                    style={{ width: '100%' }}
                    allowClear
                  >
                    <Option value="1">{t('formOptions.bedrooms.1')}</Option>
                    <Option value="2">{t('formOptions.bedrooms.2')}</Option>
                    <Option value="3">{t('formOptions.bedrooms.3')}</Option>
                    <Option value="4">{t('formOptions.bedrooms.4')}</Option>
                    <Option value="5">{t('formOptions.bedrooms.5')}</Option>
                  </Select>
                </Col>
              </Row>

              {/* Third Row - Advanced Features */}
              <Row gutter={[12, 12]} style={{ marginBottom: '24px' }}>
                <Col xs={24} sm={12} md={6}>
                  <Select
                    placeholder={t('placeholders.floorLevel')}
                    style={{ width: '100%' }}
                    allowClear
                  >
                    <Option value="ground">{t('formOptions.floorLevels.ground')}</Option>
                    <Option value="low">{t('formOptions.floorLevels.low')}</Option>
                    <Option value="mid">{t('formOptions.floorLevels.mid')}</Option>
                    <Option value="high">{t('formOptions.floorLevels.high')}</Option>
                    <Option value="penthouse">{t('formOptions.floorLevels.penthouse')}</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Select
                    placeholder={t('placeholders.parking')}
                    style={{ width: '100%' }}
                    allowClear
                  >
                    <Option value="available">{t('formOptions.parking.available')}</Option>
                    <Option value="not-available">{t('formOptions.parking.notAvailable')}</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Select
                    placeholder={t('placeholders.furnishing')}
                    style={{ width: '100%' }}
                    allowClear
                  >
                    <Option value="furnished">{t('formOptions.furnishing.furnished')}</Option>
                    <Option value="semi-furnished">{t('formOptions.furnishing.semiFurnished')}</Option>
                    <Option value="unfurnished">{t('formOptions.furnishing.unfurnished')}</Option>
                    <Option value="partially">{t('formOptions.furnishing.semiFurnished')}</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Select
                    placeholder={t('placeholders.petPolicy')}
                    style={{ width: '100%' }}
                    allowClear
                  >
                    <Option value="allowed">{t('formOptions.petPolicy.allowed')}</Option>
                    <Option value="cats-only">{t('formOptions.petPolicy.catsOnly')}</Option>
                    <Option value="dogs-only">{t('formOptions.petPolicy.dogsOnly')}</Option>
                    <Option value="not-allowed">{t('formOptions.petPolicy.notAllowed')}</Option>
                  </Select>
                </Col>
              </Row>

              {/* Fourth Row - Amenities */}
              <Row gutter={[12, 12]} style={{ marginBottom: '24px' }}>
                <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: '12px' }}>
                    <Text strong style={{ fontSize: '14px', color: '#333' }}>{t('formOptions.amenities.essential')}</Text>
            </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    <Checkbox>{t('formOptions.amenities.airConditioning')}</Checkbox>
                    <Checkbox>{t('formOptions.amenities.heating')}</Checkbox>
                    <Checkbox>{t('formOptions.amenities.wifi')}</Checkbox>
                    <Checkbox>{t('formOptions.amenities.balcony')}</Checkbox>
                    <Checkbox>{t('formOptions.amenities.elevator')}</Checkbox>
                    <Checkbox>{t('formOptions.amenities.securitySystem')}</Checkbox>
                  </div>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: '12px' }}>
                    <Text strong style={{ fontSize: '14px', color: '#333' }}>{t('formOptions.amenities.kitchenAppliances')}</Text>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    <Checkbox>{t('formOptions.amenities.refrigerator')}</Checkbox>
                    <Checkbox>{t('formOptions.amenities.microwave')}</Checkbox>
                    <Checkbox>{t('formOptions.amenities.dishwasher')}</Checkbox>
                    <Checkbox>{t('formOptions.amenities.oven')}</Checkbox>
                    <Checkbox>{t('formOptions.amenities.washingMachine')}</Checkbox>
                    <Checkbox>{t('formOptions.amenities.dryer')}</Checkbox>
                  </div>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: '12px' }}>
                    <Text strong style={{ fontSize: '14px', color: '#333' }}>{t('formOptions.amenities.luxuryFeatures')}</Text>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    <Checkbox>{t('formOptions.amenities.pool')}</Checkbox>
                    <Checkbox>{t('formOptions.amenities.gym')}</Checkbox>
                    <Checkbox>{t('formOptions.amenities.sauna')}</Checkbox>
                    <Checkbox>{t('formOptions.amenities.garden')}</Checkbox>
                    <Checkbox>{t('formOptions.amenities.concierge')}</Checkbox>
                    <Checkbox>{t('formOptions.amenities.doorman')}</Checkbox>
                  </div>
                </Col>
              </Row>

              {/* Fifth Row - Additional Filters */}
              <Row gutter={[12, 12]} style={{ marginBottom: '24px' }}>
                <Col xs={24} sm={12} md={6}>
                  <Select
                    placeholder={t('placeholders.visaTypes')}
                    style={{ width: '100%' }}
                    allowClear
                    mode="multiple"
                  >
                    <Option value="all">{t('formOptions.visaTypes.all')}</Option>
                    <Option value="student">{t('formOptions.visaTypes.student')}</Option>
                    <Option value="work">{t('formOptions.visaTypes.work')}</Option>
                    <Option value="tourist">{t('formOptions.visaTypes.tourist')}</Option>
                    <Option value="permanent">{t('formOptions.visaTypes.permanent')}</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Select
                    placeholder={t('placeholders.distanceToStation')}
                    style={{ width: '100%' }}
                    allowClear
                  >
                    <Option value="0-5">{t('formOptions.distanceToStation.0to5')}</Option>
                    <Option value="5-10">{t('formOptions.distanceToStation.5to10')}</Option>
                    <Option value="10-15">{t('formOptions.distanceToStation.10to15')}</Option>
                    <Option value="15-20">{t('formOptions.distanceToStation.15to20')}</Option>
                    <Option value="20+">{t('formOptions.distanceToStation.20plus')}</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Select
                    placeholder={t('placeholders.buildingAge')}
                    style={{ width: '100%' }}
                    allowClear
                  >
                    <Option value="0-5">{t('formOptions.buildingAge.0to5')}</Option>
                    <Option value="5-10">{t('formOptions.buildingAge.5to10')}</Option>
                    <Option value="10-20">{t('formOptions.buildingAge.10to20')}</Option>
                    <Option value="20-30">{t('formOptions.buildingAge.20to30')}</Option>
                    <Option value="30+">{t('formOptions.buildingAge.30plus')}</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Select
                    placeholder={t('placeholders.viewType')}
                    style={{ width: '100%' }}
                    allowClear
                  >
                    <Option value="city">{t('formOptions.viewType.city')}</Option>
                    <Option value="ocean">{t('formOptions.viewType.ocean')}</Option>
                    <Option value="mountain">{t('formOptions.viewType.mountain')}</Option>
                    <Option value="garden">{t('formOptions.viewType.garden')}</Option>
                    <Option value="street">{t('formOptions.viewType.park')}</Option>
                  </Select>
                </Col>
              </Row>

              {/* Search Button */}
              <div style={{ textAlign: 'center' }}>
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  size="large"
                  style={{ 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '0 32px',
                    height: '48px',
                    fontSize: '16px',
                    fontWeight: 'bold'
                  }}
                >
                  Search Properties
                </Button>
              </div>
            </div>

            
            {loading ? (
              <div style={{ textAlign: 'center', padding: isMobile ? '32px' : '60px' }}>
                <Spin size={isMobile ? 'default' : 'large'} />
                <div style={{ marginTop: isMobile ? 12 : 16 }}>
                  <Text type="secondary" style={{ fontSize: isMobile ? '14px' : '16px' }}>
                    {t('featuredProperties.loading')}
                  </Text>
                </div>
              </div>
            ) : featuredProperties.length > 0 ? (
              <Row gutter={isMobile ? [12, 12] : [24, 24]}>
                {featuredProperties.map(property => (
                  <Col xs={24} sm={12} md={8} lg={8} xl={8} key={property.id}>
                    <PropertyCard property={property} />
                  </Col>
                ))}
              </Row>
            ) : (
              <div style={{ textAlign: 'center', padding: isMobile ? '20px' : '40px' }}>
                <Text type="secondary" style={{ fontSize: isMobile ? '14px' : '16px' }}>
                  {t('featuredProperties.noProperties')}
                </Text>
                <div style={{ marginTop: isMobile ? 12 : 16 }}>
                  <Button 
                    type="primary" 
                    onClick={() => navigate('/properties')}
                    style={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      border: 'none',
                      borderRadius: isMobile ? '6px' : '8px',
                      fontSize: isMobile ? '14px' : '16px',
                      height: isMobile ? '36px' : '40px'
                    }}
                  >
                    {t('featuredProperties.browseAll')}
                  </Button>
                </div>
              </div>
            )}
            
            {featuredProperties.length > 0 && (
              <div style={{ textAlign: 'center', marginTop: isMobile ? 20 : 40 }}>
                <Button 
                  type="primary" 
                  size={isMobile ? 'middle' : 'large'} 
                  onClick={() => navigate('/properties')}
                  style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    border: 'none',
                    borderRadius: isMobile ? '8px' : '8px',
                    padding: isMobile ? '8px 20px' : '12px 32px',
                    fontSize: isMobile ? '14px' : '16px',
                    height: isMobile ? '40px' : '48px'
                  }}
                >
                  {t('featuredProperties.viewAll')}
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Featured Furniture Section */}
        {furniture.length > 0 && (
          <div className="featured-furniture-section" style={{ 
            padding: isMobile ? '60px 0' : '100px 0', 
            background: '#ffffff' 
          }}>
            <div className="container" style={{ 
              maxWidth: '1200px', 
              margin: '0 auto', 
              padding: isMobile ? '0 12px' : '0 16px' 
            }}>
              <Title level={2} style={{ 
                textAlign: 'center', 
                marginBottom: '8px',
                fontSize: isMobile ? '1.8rem' : '2.5rem',
                fontWeight: 'bold',
                color: '#1f2937'
              }}>
                {t('furniture.title')}
              </Title>
              <Paragraph style={{ 
                textAlign: 'center', 
                color: '#6b7280',
                fontSize: isMobile ? '16px' : '18px',
                maxWidth: '800px',
                margin: '0 auto 60px auto'
              }}>
                {t('furniture.subtitle')}
              </Paragraph>

              {furnitureLoading ? (
                <div style={{ textAlign: 'center', padding: '60px 0' }}>
                  <Spin size="large" />
                  <div style={{ marginTop: '16px' }}>
                    <Text type="secondary">Loading furniture...</Text>
                  </div>
                </div>
              ) : (
                <>
                  <Row gutter={isMobile ? [16, 24] : [24, 24]}>
                    {furniture.slice(0, 6).map((product) => (
                      <Col xs={24} sm={12} md={8} key={product._id}>
                        <Card
                          hoverable
                          style={{ 
                            borderRadius: '12px',
                            overflow: 'hidden',
                            height: '100%',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                            border: 'none'
                          }}
                          cover={
                            <div style={{ position: 'relative', height: '200px', overflow: 'hidden' }}>
                              <img
                                alt={product.name}
                                src={product.thumbnail}
                                style={{
                                  width: '100%',
                                  height: '100%',
                                  objectFit: 'cover'
                                }}
                              />
                              {/* Status badges */}
                              <div style={{ position: 'absolute', top: '8px', left: '8px' }}>
                                {product.isNewProduct && (
                                  <Tag color="green" style={{ margin: '0 0 4px 0', display: 'block' }}>
                                    NEW
                                  </Tag>
                                )}
                                {product.isFeatured && (
                                  <Tag color="gold" style={{ margin: '0 0 4px 0', display: 'block' }}>
                                    FEATURED
                                  </Tag>
                                )}
                                {product.isBestSeller && (
                                  <Tag color="red" style={{ margin: 0, display: 'block' }}>
                                    BEST SELLER
                                  </Tag>
                                )}
                              </div>
                            </div>
                          }
                          styles={{
                            body: {
                              padding: '16px'
                            }
                          }}
                        >
                          <div style={{ marginBottom: '8px' }}>
                            <Tag color="blue" style={{ fontSize: '10px' }}>
                              {product.category.toUpperCase()}
                            </Tag>
                          </div>
                          
                          <Title level={5} style={{ 
                            margin: '0 0 8px 0', 
                            fontSize: '16px',
                            height: '44px',
                            overflow: 'hidden',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical'
                          }}>
                            {product.name}
                          </Title>
                          
                          <div style={{ marginBottom: '12px' }}>
                            <Space align="center">
                              <Rate disabled value={product.rating} style={{ fontSize: '14px' }} />
                              <Text type="secondary" style={{ fontSize: '12px' }}>
                                ({product.reviewCount})
                              </Text>
                            </Space>
                          </div>
                          
                          <div style={{ marginBottom: '12px' }}>
                            <Space align="baseline">
                              <Text strong style={{ fontSize: '18px', color: '#ff6b35' }}>
                                ¥{product.price.toLocaleString()}
                              </Text>
                            </Space>
                          </div>

                          <div style={{ marginBottom: '12px' }}>
                            <Space>
                              <Avatar size="small" icon={<UserOutlined />} />
                              <Text type="secondary" style={{ fontSize: '12px' }}>
                                {product.vendor?.companyName}
                              </Text>
                            </Space>
                          </div>
                          
                          <Button
                            type="primary"
                            size="small"
                            block
                            onClick={() => navigate('/furniture')}
                            style={{ 
                              borderRadius: '6px',
                              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                              border: 'none'
                            }}
                          >
                            View Details
                          </Button>
                        </Card>
                      </Col>
                    ))}
                  </Row>

                  <div style={{ textAlign: 'center', marginTop: '40px' }}>
                    <Button
                      type="primary"
                      size="large"
                      onClick={() => navigate('/furniture')}
                      style={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '0 32px',
                        height: '48px',
                        fontSize: '16px',
                        fontWeight: 'bold'
                      }}
                    >
                      View All Furniture
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Buy, Rent, Sell Section */}
        <div className="buy-rent-sell-section" style={{ 
          padding: isMobile ? '60px 0' : '100px 0', 
          background: '#f8f9fa' 
        }}>
          <div className="container" style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            padding: isMobile ? '0 12px' : '0 16px' 
          }}>
            <Title level={2} style={{ 
              textAlign: 'center', 
              marginBottom: '8px',
              fontSize: isMobile ? '1.8rem' : '2.5rem',
              fontWeight: 'bold',
              color: '#1f2937'
            }}>
              We help people buy, rent and manage homes
            </Title>
            <Paragraph style={{ 
                  textAlign: 'center', 
              color: '#6b7280',
              fontSize: isMobile ? '16px' : '18px',
              maxWidth: '800px',
              margin: '0 auto 60px auto'
            }}>
              Search for homes online, get insights about your neighborhood no matter where you live, and find the best mortgage options.
            </Paragraph>

            <Row gutter={isMobile ? [16, 24] : [32, 32]}>
              {/* Buy a home */}
              <Col xs={24} md={8}>
                <Card 
                  hoverable
                  style={{ 
                  borderRadius: '16px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    border: 'none',
                    height: '100%',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                  cover={
                    <div style={{ 
                      height: 200, 
                      background: 'linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url("https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80")',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative'
                    }}>
                      <div style={{
                        position: 'absolute',
                        top: 16,
                        left: 16,
                        background: '#ef4444',
                        color: 'white',
                        padding: '8px 16px',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: 'bold'
                      }}>
                        FOR SALE
                      </div>
                    </div>
                  }
                  styles={{
                    body: {
                      padding: '24px',
                      display: 'flex',
                      flexDirection: 'column',
                      flex: 1
                    }
                  }}
                >
                  <Title level={3} style={{ 
                    marginBottom: '12px',
                    fontSize: isMobile ? '1.2rem' : '1.5rem',
                    color: '#1f2937'
                  }}>
                    Buy a home
                  </Title>
                  <Paragraph style={{ 
                    color: '#6b7280',
                    marginBottom: '24px',
                    lineHeight: 1.6,
                    flex: 1
                  }}>
                    Find your new home with neighborhood info. Search for one-of-a-kind homes for sale including neighborhood features and you can find anywhere else.
                  </Paragraph>
                  <Button 
                    type="primary" 
                    size="large"
                    onClick={() => navigate('/buy-new-house')}
                    style={{
                      background: '#1890ff',
                      borderColor: '#1890ff',
                      borderRadius: '8px',
                      fontWeight: 600,
                      marginTop: 'auto'
                    }}
                  >
                    Browse Homes
                  </Button>
                </Card>
              </Col>

              {/* Rent a home */}
              <Col xs={24} md={8}>
                <Card 
                  hoverable
                  style={{ 
                  borderRadius: '16px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    border: 'none',
                    height: '100%',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                  cover={
                    <div style={{ 
                      height: 200, 
                      background: 'linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url("https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80")',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative'
                    }}>
                      <div style={{
                        position: 'absolute',
                        top: 16,
                        left: 16,
                        background: '#10b981',
                        color: 'white',
                        padding: '8px 16px',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: 'bold'
                      }}>
                        FOR RENT
                      </div>
                    </div>
                  }
                  styles={{
                    body: {
                      padding: '24px',
                      display: 'flex',
                      flexDirection: 'column',
                      flex: 1
                    }
                  }}
                >
                  <Title level={3} style={{ 
                    marginBottom: '12px',
                    fontSize: isMobile ? '1.2rem' : '1.5rem',
                    color: '#1f2937'
                  }}>
                    Rent or Lend an Apartment
                  </Title>
                  <Paragraph style={{ 
                    color: '#6b7280',
                    marginBottom: '24px',
                    lineHeight: 1.6,
                    flex: 1
                  }}>
                    Renting in our network has never been easier. We have a variety of different rental and comfortable places that suits your needs easily on our site.
                  </Paragraph>
                  <Button 
                    type="primary" 
                    size="large"
                    onClick={() => navigate('/properties?type=rent')}
                    style={{
                      background: '#10b981',
                      borderColor: '#10b981',
                      borderRadius: '8px',
                      fontWeight: 600,
                      marginTop: 'auto'
                    }}
                  >
                    Find Rentals
                  </Button>
                </Card>
              </Col>

              {/* Sell a home */}
              <Col xs={24} md={8}>
                <Card 
                  hoverable
                  style={{ 
                  borderRadius: '16px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    border: 'none',
                    height: '100%',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                  cover={
                    <div style={{ 
                      height: 200, 
                      background: 'linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url("https://images.unsplash.com/photo-1582407947304-fd86f028f716?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80")',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative'
                    }}>
                      <div style={{
                        position: 'absolute',
                        top: 16,
                        left: 16,
                        background: '#f59e0b',
                        color: 'white',
                        padding: '8px 16px',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: 'bold'
                      }}>
                        FOR SALE
                      </div>
                    </div>
                  }
                  styles={{
                    body: {
                      padding: '24px',
                      display: 'flex',
                      flexDirection: 'column',
                      flex: 1
                    }
                  }}
                >
                  <Title level={3} style={{ 
                    marginBottom: '12px',
                    fontSize: isMobile ? '1.2rem' : '1.5rem',
                    color: '#1f2937'
                  }}>
                    Ask for Seahome Manage
                  </Title>
                  <Paragraph style={{ 
                    color: '#6b7280',
                    marginBottom: '24px',
                    lineHeight: 1.6,
                    flex: 1
                  }}>
                    Our team will handle listings, marketing, inquiries, and viewings end‑to‑end. Get expert strategy and transparent reporting while we manage your property for the best outcome.
                  </Paragraph>
                  <Button 
                    type="primary" 
                    size="large"
                    onClick={() => navigate('/contact')}
                    style={{
                      background: '#f59e0b',
                      borderColor: '#f59e0b',
                      borderRadius: '8px',
                      fontWeight: 600,
                      marginTop: 'auto'
                    }}
                  >
                    Request Management
                  </Button>
                </Card>
              </Col>
            </Row>
          </div>
        </div>

        {/* Meet Our Real Estate Agents Section */}
        <div className="agents-section" style={{ 
          padding: isMobile ? '60px 0' : '100px 0', 
          background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)',
          color: 'white' 
        }}>
          <div className="container" style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            padding: isMobile ? '0 12px' : '0 16px' 
          }}>
            <Title level={2} style={{ 
              textAlign: 'center', 
              marginBottom: '8px',
              fontSize: isMobile ? '1.8rem' : '2.5rem',
              fontWeight: 'bold',
              color: 'white'
            }}>
              Meet Our Real Estate Agents
            </Title>
            <Paragraph style={{ 
              textAlign: 'center', 
              marginBottom: isMobile ? 40 : 60,
              color: 'rgba(255,255,255,0.9)',
              fontSize: isMobile ? '16px' : '18px',
              maxWidth: '800px',
              margin: '0 auto 40px auto'
            }}>
              Provide your sales agents with attractive profile pages where they can display their contact info and listings.
            </Paragraph>

            {/* Agents Cards Container */}
            <Card style={{ 
              background: 'white',
              borderRadius: '16px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
              padding: isMobile ? '24px' : '40px'
            }}>
              <Row gutter={isMobile ? [16, 24] : [24, 24]}>
                {agentsData.map((agent) => (
                  <Col xs={24} sm={12} lg={6} key={agent.id} style={{ display: 'flex' }}>
                    <Card
                      hoverable
                      style={{ 
                        textAlign: 'center',
                        borderRadius: '12px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        border: 'none',
                        transition: 'all 0.3s ease',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column'
                      }}
                      styles={{
                        body: {
                          padding: '20px',
                          display: 'flex',
                          flexDirection: 'column',
                          height: '100%'
                        }
                      }}
                    >
                      <Avatar 
                        size={isMobile ? 80 : 100}
                        src={agent.image}
                        style={{ margin: '0 auto 16px', display: 'block' }}
                      />
                      <Title level={4} style={{ 
                        color: '#1890ff', 
                        margin: '0 0 8px 0',
                        fontSize: isMobile ? '16px' : '18px',
                        fontWeight: 'bold'
                      }}>
                        {agent.name}
                  </Title>
                      <Text style={{ 
                        color: '#666', 
                        fontSize: isMobile ? '12px' : '14px',
                        display: 'block',
                        marginBottom: '12px'
                      }}>
                        {agent.title}, {agent.company}
                      </Text>
                  <Paragraph style={{ 
                        color: '#999', 
                        fontSize: isMobile ? '12px' : '14px',
                        textAlign: 'center',
                        margin: '0 0 16px 0',
                        lineHeight: 1.5,
                        flex: 1
                      }}>
                        {agent.description}
                  </Paragraph>
                      <Link to={`/agent/${agent.profileId}`} style={{ alignSelf: 'center' }}>
                        <Button 
                          type="link" 
                          style={{ 
                            color: '#1890ff', 
                            padding: 0,
                            fontSize: isMobile ? '12px' : '14px'
                          }}
                        >
                          View Profile
                        </Button>
                      </Link>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Card>
          </div>
        </div>

        {/* News From Our Blog Section */}
        <div className="blog-section" style={{ 
          padding: isMobile ? '60px 0' : '100px 0', 
          background: '#f8f9fa'
        }}>
          <div className="container" style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            padding: isMobile ? '0 12px' : '0 16px' 
          }}>
            <Title level={2} style={{ 
              textAlign: 'center', 
              marginBottom: '8px',
              fontSize: isMobile ? '1.8rem' : '2.5rem',
              fontWeight: 'bold',
              color: '#333'
            }}>
              News From Our Blog
            </Title>
            <Paragraph style={{ 
              textAlign: 'center', 
              marginBottom: isMobile ? 40 : 60,
              color: '#666',
              fontSize: isMobile ? '16px' : '18px',
              maxWidth: '600px',
              margin: '0 auto 40px auto'
            }}>
              Keep always update on latest topics
            </Paragraph>

            <Row gutter={isMobile ? [16, 24] : [24, 24]}>
              {/* Blog Post 1 */}
              <Col xs={24} sm={12} lg={6}>
                <Card 
                  style={{ 
                    height: '100%',
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                    overflow: 'hidden'
                  }}
                  cover={
                    <img 
                      alt="Blog Post 1"
                      src="https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400"
                      style={{ height: 200, objectFit: 'cover' }}
                    />
                  }
                >
                  <div style={{ padding: '16px' }}>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '16px',
                      marginBottom: '12px',
                      fontSize: '12px',
                      color: '#999'
                    }}>
                      <Space>
                        <CalendarOutlined />
                        <span>January 12, 2025</span>
                      </Space>
                      <Space>
                        <span>📅</span>
                        <span>Business</span>
                    </Space>
                  </div>
                    <Title level={4} style={{ 
                      margin: '0 0 12px 0',
                      fontSize: isMobile ? '14px' : '16px',
                      fontWeight: 'bold',
                      lineHeight: 1.4
                    }}>
                      Skills That You Can Learn In The Real Estate Market
                    </Title>
                    <Paragraph style={{ 
                      color: '#666',
                      fontSize: isMobile ? '12px' : '14px',
                      lineHeight: 1.5,
                      margin: '0 0 16px 0'
                    }}>
                      Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis mollis et sem sed sollicitudin. Donec...
                    </Paragraph>
                    <Button 
                      type="link" 
                      style={{ 
                        color: '#1890ff', 
                        padding: 0,
                        fontSize: isMobile ? '12px' : '14px',
                        marginBottom: '12px'
                      }}
                      onClick={() => navigate('/blog/1')}
                    >
                      Continue reading
                    </Button>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '6px',
                      fontSize: '12px',
                      color: '#999'
                    }}>
                      <UserOutlined />
                      <span>by Mike Moore</span>
                </div>
                  </div>
                </Card>
              </Col>
              
              {/* Blog Post 2 */}
              <Col xs={24} sm={12} lg={6}>
                <Card 
                  style={{ 
                    height: '100%',
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                    overflow: 'hidden'
                  }}
                  cover={
                    <img 
                      alt="Blog Post 2"
                      src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400"
                      style={{ height: 200, objectFit: 'cover' }}
                    />
                  }
                >
                  <div style={{ padding: '16px' }}>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '16px',
                      marginBottom: '12px',
                      fontSize: '12px',
                      color: '#999'
                    }}>
                      <Space>
                        <CalendarOutlined />
                        <span>February 18, 2025</span>
                      </Space>
                      <Space>
                        <span>🏗️</span>
                        <span>Construction</span>
                      </Space>
                    </div>
                    <Title level={4} style={{ 
                      margin: '0 0 12px 0',
                      fontSize: isMobile ? '14px' : '16px',
                      fontWeight: 'bold',
                      lineHeight: 1.4
                    }}>
                      Learn The Truth About Real Estate Industry
                  </Title>
                    <Paragraph style={{ 
                      color: '#666',
                      fontSize: isMobile ? '12px' : '14px',
                      lineHeight: 1.5,
                      margin: '0 0 16px 0'
                    }}>
                      Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis mollis et sem sed sollicitudin. Donec...
                  </Paragraph>
                    <Button 
                      type="link" 
                      style={{ 
                        color: '#1890ff', 
                        padding: 0,
                        fontSize: isMobile ? '12px' : '14px',
                        marginBottom: '12px'
                      }}
                      onClick={() => navigate('/blog/2')}
                    >
                      Continue reading
                    </Button>
                      <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '6px',
                      fontSize: '12px',
                      color: '#999'
                    }}>
                      <UserOutlined />
                      <span>by Mike Moore</span>
                    </div>
                  </div>
                </Card>
              </Col>

              {/* Blog Post 3 */}
              <Col xs={24} sm={12} lg={6}>
                <Card 
                  style={{ 
                    height: '100%',
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                        overflow: 'hidden'
                  }}
                  cover={
                    <img 
                      alt="Blog Post 3"
                      src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400"
                      style={{ height: 200, objectFit: 'cover' }}
                    />
                  }
                >
                  <div style={{ padding: '16px' }}>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '16px',
                      marginBottom: '12px',
                      fontSize: '12px',
                      color: '#999'
                    }}>
                      <Space>
                        <CalendarOutlined />
                        <span>March 5, 2025</span>
                      </Space>
                      <Space>
                        <span>🏠</span>
                        <span>Real Estate</span>
                      </Space>
                    </div>
                    <Title level={4} style={{ 
                      margin: '0 0 12px 0',
                      fontSize: isMobile ? '14px' : '16px',
                      fontWeight: 'bold',
                      lineHeight: 1.4
                    }}>
                      10 Quick Tips About Business Development
                    </Title>
                    <Paragraph style={{ 
                      color: '#666',
                      fontSize: isMobile ? '12px' : '14px',
                      lineHeight: 1.5,
                      margin: '0 0 16px 0'
                    }}>
                      Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis mollis et sem sed sollicitudin. Donec...
                    </Paragraph>
                    <Button 
                      type="link" 
                      style={{ 
                        color: '#1890ff', 
                        padding: 0,
                        fontSize: isMobile ? '12px' : '14px',
                        marginBottom: '12px'
                      }}
                      onClick={() => navigate('/blog/3')}
                    >
                      Continue reading
                    </Button>
                        <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '6px',
                      fontSize: '12px',
                      color: '#999'
                    }}>
                      <UserOutlined />
                      <span>by Mike Moore</span>
                      </div>
                  </div>
                </Card>
              </Col>

              {/* Blog Post 4 */}
              <Col xs={24} sm={12} lg={6}>
                <Card 
                  style={{ 
                    height: '100%',
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                    overflow: 'hidden'
                  }}
                  cover={
                    <img 
                      alt="Blog Post 4"
                      src="https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=400"
                      style={{ height: 200, objectFit: 'cover' }}
                    />
                  }
                >
                  <div style={{ padding: '16px' }}>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '16px',
                      marginBottom: '12px',
                      fontSize: '12px',
                      color: '#999'
                    }}>
                      <Space>
                        <CalendarOutlined />
                        <span>April 22, 2025</span>
                      </Space>
                      <Space>
                        <span>🏠</span>
                        <span>Real Estate</span>
                    </Space>
                  </div>
                    <Title level={4} style={{ 
                      margin: '0 0 12px 0',
                      fontSize: isMobile ? '14px' : '16px',
                      fontWeight: 'bold',
                      lineHeight: 1.4
                    }}>
                      14 Common Misconceptions About Business Development
                    </Title>
                    <Paragraph style={{ 
                      color: '#666',
                      fontSize: isMobile ? '12px' : '14px',
                      lineHeight: 1.5,
                      margin: '0 0 16px 0'
                    }}>
                      Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis mollis et sem sed sollicitudin. Donec...
                    </Paragraph>
                    <Button 
                      type="link" 
                      style={{ 
                        color: '#1890ff', 
                        padding: 0,
                        fontSize: isMobile ? '12px' : '14px',
                        marginBottom: '12px'
                      }}
                      onClick={() => navigate('/blog/4')}
                    >
                      Continue reading
                    </Button>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '6px',
                      fontSize: '12px',
                      color: '#999'
                    }}>
                      <UserOutlined />
                      <span>by Mike Moore</span>
                </div>
                  </div>
                </Card>
              </Col>
            </Row>
          </div>
        </div>





        {/* Testimonials Section */}
        <div className="testimonials-section" style={{ 
          padding: isMobile ? '40px 0' : '100px 0', 
          background: '#f8f9fa',
          position: 'relative'
        }}>
          <div className="container" style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            padding: isMobile ? '0 12px' : '0 24px' 
          }}>
            <div style={{ textAlign: 'center', marginBottom: isMobile ? 24 : 60 }}>
              <Title level={isMobile ? 3 : 2} style={{ 
                marginBottom: isMobile ? 8 : 16,
                fontSize: isMobile ? '1.5rem' : '2.5rem',
                fontWeight: 'bold',
                color: '#333'
              }}>
                Testimonials
              </Title>
              <Paragraph style={{ 
                fontSize: isMobile ? '13px' : '18px', 
                color: '#666',
                maxWidth: '600px',
                margin: '0 auto',
                lineHeight: 1.6
              }}>
                Lorem ipsum dolor sit amet, consectetur adipisicing elit
              </Paragraph>
            </div>
            
            <Row gutter={isMobile ? [16, 16] : [32, 32]}>
              <Col xs={24} md={8}>
                <Card style={{ 
                  textAlign: 'left', 
                  borderRadius: isMobile ? '12px' : '16px', 
                  boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
                  border: 'none',
                  height: '100%',
                  background: 'white',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                  position: 'relative'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = '0 16px 48px rgba(0,0,0,0.12)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.08)';
                }}>
                  <div style={{
                    position: 'absolute',
                    top: isMobile ? '12px' : '20px',
                    left: isMobile ? '12px' : '20px',
                    fontSize: isMobile ? '32px' : '48px',
                    color: '#1890ff',
                    fontWeight: 'bold',
                    opacity: 0.3
                  }}>
                    "
                  </div>
                  <div style={{ padding: isMobile ? '40px 12px 12px 12px' : '60px 20px 20px 20px' }}>
                  <Paragraph style={{ 
                      fontSize: isMobile ? '13px' : '16px', 
                      lineHeight: 1.8, 
                    color: '#333',
                      marginBottom: isMobile ? 16 : 24,
                      textAlign: 'left'
                  }}>
                      t('testimonials.testimonial1')
                  </Paragraph>
                  <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: isMobile ? '8px' : '12px'
                    }}>
                      <Avatar 
                        size={isMobile ? 36 : 48} 
                        src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100"
                        style={{ border: '2px solid #1890ff' }}
                      />
                      <div>
                        <Text strong style={{ fontSize: isMobile ? '13px' : '16px', color: '#333' }}>
                          Daniel Park
                        </Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: isMobile ? '11px' : '14px' }}>
                          Relocated from USA
                        </Text>
                      </div>
                    </div>
                  </div>
                </Card>
              </Col>
              
              <Col xs={24} md={8}>
                <Card style={{ 
                  textAlign: 'left', 
                  borderRadius: isMobile ? '12px' : '16px', 
                  boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
                  border: 'none',
                  height: '100%',
                  background: 'white',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                  position: 'relative'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = '0 16px 48px rgba(0,0,0,0.12)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.08)';
                }}>
                  <div style={{
                    position: 'absolute',
                    top: isMobile ? '12px' : '20px',
                    left: isMobile ? '12px' : '20px',
                    fontSize: isMobile ? '32px' : '48px',
                    color: '#52c41a',
                    fontWeight: 'bold',
                    opacity: 0.3
                  }}>
                    "
                  </div>
                  <div style={{ padding: isMobile ? '40px 12px 12px 12px' : '60px 20px 20px 20px' }}>
                  <Paragraph style={{ 
                      fontSize: isMobile ? '13px' : '16px', 
                      lineHeight: 1.8, 
                    color: '#333',
                      marginBottom: isMobile ? 16 : 24,
                      textAlign: 'left'
                  }}>
                      t('testimonials.testimonial2')
                  </Paragraph>
                  <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: isMobile ? '8px' : '12px'
                    }}>
                      <Avatar 
                        size={isMobile ? 36 : 48} 
                        src="https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100"
                        style={{ border: '2px solid #52c41a' }}
                      />
                      <div>
                        <Text strong style={{ fontSize: isMobile ? '13px' : '16px', color: '#333' }}>
                          Mei Lin
                        </Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: isMobile ? '11px' : '14px' }}>
                          International Student
                        </Text>
                      </div>
                    </div>
                  </div>
                </Card>
              </Col>
              
              <Col xs={24} md={8}>
                <Card style={{ 
                  textAlign: 'left', 
                  borderRadius: isMobile ? '12px' : '16px', 
                  boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
                  border: 'none',
                  height: '100%',
                  background: 'white',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                  position: 'relative'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = '0 16px 48px rgba(0,0,0,0.12)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.08)';
                }}>
                  <div style={{
                    position: 'absolute',
                    top: isMobile ? '12px' : '20px',
                    left: isMobile ? '12px' : '20px',
                    fontSize: isMobile ? '32px' : '48px',
                    color: '#722ed1',
                    fontWeight: 'bold',
                    opacity: 0.3
                  }}>
                    "
                  </div>
                  <div style={{ padding: isMobile ? '40px 12px 12px 12px' : '60px 20px 20px 20px' }}>
                  <Paragraph style={{ 
                      fontSize: isMobile ? '13px' : '16px', 
                      lineHeight: 1.8, 
                    color: '#333',
                      marginBottom: isMobile ? 16 : 24,
                      textAlign: 'left'
                  }}>
                      「私たちはSeaHomeでマンションを掲載しました。保証会社の手配から内見対応まで任せることができ、短期間で信頼できる入居者が決まりました。強くおすすめします。」
                  </Paragraph>
                  <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: isMobile ? '8px' : '12px'
                    }}>
                      <Avatar 
                        size={isMobile ? 36 : 48} 
                        src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100"
                        style={{ border: '2px solid #722ed1' }}
                      />
                    <div>
                        <Text strong style={{ fontSize: isMobile ? '13px' : '16px', color: '#333' }}>
                          佐藤ご一家
                        </Text>
                      <br />
                        <Text type="secondary" style={{ fontSize: isMobile ? '11px' : '14px' }}>
                          横浜の物件オーナー
                        </Text>
                    </div>
                  </div>
                    </div>
                </Card>
              </Col>
            </Row>
          </div>
        </div>


        {/* Apartment Layouts Section */}
        <div className="apartment-layouts-section" style={{ 
          padding: isMobile ? '60px 0' : '100px 0', 
          background: 'white'
        }}>
          <div className="container" style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            padding: isMobile ? '0 12px' : '0 24px' 
          }}>
            <Title level={isMobile ? 3 : 2} style={{ 
              textAlign: 'center', 
              marginBottom: isMobile ? 8 : 16,
              fontSize: isMobile ? '1.6rem' : '2.4rem',
              fontWeight: 'bold',
              color: '#1f2937'
            }}>
              Learn Apartment Layouts in Japan
            </Title>
            <Paragraph style={{ 
              textAlign: 'center', 
              marginBottom: isMobile ? 32 : 48,
              color: '#6b7280',
              fontSize: isMobile ? '13px' : '16px',
              maxWidth: 800,
              margin: '0 auto'
            }}>
              Japanese listings use short codes like 1R, 1K, 1DK, and 1LDK to describe the number of rooms and the kitchen/living area. Here's a quick guide.
            </Paragraph>

            <Row gutter={isMobile ? [12, 12] : [16, 16]}>
              {[
                { code: '1R', label: 'Studio (1 Room)', desc: 'Single room with kitchenette or compact kitchen area; no separate kitchen room.' },
                { code: '1K', label: '1 Room + Kitchen', desc: 'One main room plus a separate small kitchen room.' },
                { code: '1DK', label: '1 Room + Dining Kitchen', desc: 'One room plus a dining-kitchen space big enough for a table.' },
                { code: '1LDK', label: '1 Room + Living Dining Kitchen', desc: 'One bedroom plus a combined living/dining/kitchen area.' },
                { code: '2K', label: '2 Rooms + Kitchen', desc: 'Two rooms plus a separate small kitchen room.' },
                { code: '2DK', label: '2 Rooms + Dining Kitchen', desc: 'Two rooms plus a dining-kitchen space.' },
                { code: '2LDK', label: '2 Rooms + Living Dining Kitchen', desc: 'Two bedrooms plus a living/dining/kitchen area.' },
                { code: '3K', label: '3 Rooms + Kitchen', desc: 'Three rooms plus a separate small kitchen room.' },
                { code: '3DK', label: '3 Rooms + Dining Kitchen', desc: 'Three rooms plus a dining-kitchen space.' },
                { code: '3LDK', label: '3 Rooms + Living Dining Kitchen', desc: 'Three bedrooms plus a living/dining/kitchen area.' },
                { code: '4LDK', label: '4 Rooms + Living Dining Kitchen', desc: 'Four bedrooms plus a living/dining/kitchen area.' },
                { code: '5K+', label: '5+ Rooms + Kitchen', desc: 'Larger homes; K/DK/LDK varies. Often for families.' },
              ].map((item) => (
                <Col xs={12} sm={8} lg={6} key={item.code}>
                  <Card 
                    hoverable
                    style={{ 
                      height: '100%', 
                      borderRadius: 12, 
                      border: 'none', 
                      boxShadow: '0 6px 20px rgba(0,0,0,0.08)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                      <Tag color="#1890ff" style={{ fontSize: isMobile ? 12 : 14, padding: isMobile ? '2px 8px' : '4px 10px', borderRadius: 8 }}>{item.code}</Tag>
                      <Text type="secondary" style={{ fontSize: isMobile ? 10 : 12 }}>Japan Standard</Text>
                    </div>
                    <Title level={4} style={{ fontSize: isMobile ? '14px' : '16px', margin: '0 0 6px 0', color: '#111827' }}>{item.label}</Title>
                    <Paragraph style={{ fontSize: isMobile ? '12px' : '13px', color: '#4b5563', margin: 0 }}>{item.desc}</Paragraph>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="faq-section" style={{ 
          padding: isMobile ? '60px 0' : '100px 0', 
          background: 'white'
        }}>
          <div className="container" style={{ 
            maxWidth: '1000px', 
            margin: '0 auto', 
            padding: isMobile ? '0 12px' : '0 16px' 
          }}>
            <Title level={2} style={{ 
              textAlign: 'center', 
              marginBottom: '8px',
              fontSize: isMobile ? '1.8rem' : '2.5rem',
              fontWeight: 'bold',
              color: '#1f2937'
            }}>
              Frequently Asked Questions
            </Title>
            <Paragraph style={{ 
              textAlign: 'center', 
              color: '#6b7280',
              fontSize: isMobile ? '16px' : '18px',
              maxWidth: '800px',
              margin: '0 auto 60px auto'
            }}>
              Find answers to common questions about our services and rental process
                  </Paragraph>

                  <div style={{ 
              background: '#f8f9fa',
              borderRadius: '16px',
              padding: isMobile ? '24px' : '32px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
            }}>
              <Collapse
                ghost
                size="large"
                className="faq-collapse"
                style={{ 
                  background: 'transparent',
                  border: 'none'
                }}
                items={[
                  {
                    key: '1',
                    label: (
                      <span style={{ 
                        color: '#1890ff', 
                        fontSize: isMobile ? '16px' : '18px',
                        fontWeight: 'bold'
                      }}>
                        How do I search for properties?
                      </span>
                    ),
                    children: (
                      <Paragraph style={{ 
                        color: '#4b5563', 
                        margin: 0,
                        fontSize: isMobile ? '14px' : '16px',
                        lineHeight: 1.6
                      }}>
                        You can search for properties using our advanced search filters on the homepage. Filter by location, price range, property type, number of bedrooms, and special features like pet-friendly or visa-friendly options. You can also use the map view to explore properties in specific neighborhoods.
                  </Paragraph>
                    )
                  },
                  {
                    key: '2',
                    label: (
                      <span style={{ 
                        color: '#1890ff', 
                        fontSize: isMobile ? '16px' : '18px',
                        fontWeight: 'bold'
                      }}>
                        What documents do I need to rent an apartment?
                      </span>
                    ),
                    children: (
                      <Paragraph style={{ 
                        color: '#4b5563', 
                        margin: 0,
                        fontSize: isMobile ? '14px' : '16px',
                        lineHeight: 1.6
                      }}>
                        Typically, you'll need a valid passport, visa or residence card, proof of income (employment certificate or bank statements), and sometimes a guarantor. For international residents, we offer properties that don't require a Japanese guarantor and provide support throughout the application process.
                  </Paragraph>
                    )
                  },
                  {
                    key: '3',
                    label: (
                      <span style={{ 
                        color: '#1890ff', 
                        fontSize: isMobile ? '16px' : '18px',
                        fontWeight: 'bold'
                      }}>
                        Are there any fees for using SeaHome Net?
                      </span>
                    ),
                    children: (
                      <Paragraph style={{ 
                        color: '#4b5563', 
                        margin: 0,
                        fontSize: isMobile ? '14px' : '16px',
                        lineHeight: 1.6
                      }}>
                        Browsing and searching properties on SeaHome Net is completely free. We only charge a small service fee upon successful rental completion. All fees are transparent and clearly stated before you proceed with any application. There are no hidden costs or surprise charges.
                      </Paragraph>
                    )
                  },
                  {
                    key: '4',
                    label: (
                      <span style={{ 
                        color: '#1890ff', 
                        fontSize: isMobile ? '16px' : '18px',
                        fontWeight: 'bold'
                      }}>
                        Can I schedule property viewings?
                      </span>
                    ),
                    children: (
                      <Paragraph style={{ 
                        color: '#4b5563', 
                        margin: 0,
                        fontSize: isMobile ? '14px' : '16px',
                        lineHeight: 1.6
                      }}>
                        Yes! You can schedule property viewings directly through our platform. We offer both in-person and virtual tours. Our agents can accommodate flexible viewing times, including evenings and weekends. We also provide video calls for international clients who want to view properties remotely.
                      </Paragraph>
                    )
                  },
                  {
                    key: '5',
                    label: (
                      <span style={{ 
                        color: '#1890ff', 
                        fontSize: isMobile ? '16px' : '18px',
                        fontWeight: 'bold'
                      }}>
                        Do you provide support in English?
                      </span>
                    ),
                    children: (
                      <Paragraph style={{ 
                        color: '#4b5563', 
                        margin: 0,
                        fontSize: isMobile ? '14px' : '16px',
                        lineHeight: 1.6
                      }}>
                        Absolutely! We have multilingual support available in English, Japanese, and several other languages. Our international team understands the unique challenges faced by foreign residents and can assist you throughout the entire rental process in your preferred language.
                      </Paragraph>
                    )
                  },
                  {
                    key: '6',
                    label: (
                      <span style={{ 
                        color: '#1890ff', 
                        fontSize: isMobile ? '16px' : '18px',
                        fontWeight: 'bold'
                      }}>
                        How long does the rental application process take?
                      </span>
                    ),
                    children: (
                      <Paragraph style={{ 
                        color: '#4b5563', 
                        margin: 0,
                        fontSize: isMobile ? '14px' : '16px',
                        lineHeight: 1.6
                      }}>
                        The application process typically takes 3-7 business days from submission to approval. This includes document verification, background checks, and landlord approval. We keep you updated throughout the process and can expedite applications when needed for urgent situations.
                      </Paragraph>
                    )
                  }
                ]}
                expandIconPosition="end"
              />
                  </div>

          </div>
        </div>

        {/* CTA Section */}
        <div className="cta-section" style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          padding: isMobile ? '60px 0' : '80px 0',
          textAlign: 'center'
        }}>
          <div className="container" style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            padding: isMobile ? '0 12px' : '0 24px' 
          }}>
            <Title level={2} style={{ 
              color: 'white', 
              marginBottom: '16px',
              fontSize: isMobile ? '1.8rem' : '2.5rem',
              fontWeight: 'bold'
            }}>
              {t('cta.title')}
            </Title>
            <Paragraph style={{ 
              color: 'rgba(255,255,255,0.9)', 
              fontSize: isMobile ? '16px' : '18px', 
              marginBottom: '32px',
              maxWidth: '600px',
              margin: '0 auto 32px auto',
              lineHeight: 1.6
            }}>
              {t('cta.subtitle')}
            </Paragraph>
            <Space size="large" wrap>
              <Button 
                type="primary" 
                size="large" 
                onClick={() => navigate('/properties')}
                style={{
                  background: 'white',
                  color: '#667eea',
                  border: 'none',
                  borderRadius: '8px',
                  padding: isMobile ? '12px 24px' : '12px 32px',
                  fontWeight: '600',
                  fontSize: '16px',
                  height: '48px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}
              >
                {t('cta.browseButton')}
              </Button>
              <Button 
                size="large" 
                style={{ 
                  color: 'white', 
                  borderColor: 'rgba(255,255,255,0.8)',
                  borderRadius: '8px',
                  padding: isMobile ? '12px 24px' : '12px 32px',
                  fontWeight: '600',
                  fontSize: '16px',
                  height: '48px',
                  background: 'rgba(255,255,255,0.1)',
                  backdropFilter: 'blur(10px)'
                }}
                onClick={() => setContactModalVisible(true)}
              >
                {t('cta.contactButton')}
              </Button>
            </Space>
          </div>
        </div>
      </Content>

      <FooterComponent />

      {/* Contact Modal */}
      <Modal
        title="Contact Us"
        open={contactModalVisible}
        onCancel={() => setContactModalVisible(false)}
        footer={null}
        width={500}
      >
        <Form
          form={contactForm}
          layout="vertical"
          onFinish={handleContactSubmit}
        >
          <Form.Item
            name="name"
            label={t('requestPanel.yourName')}
            rules={[{ required: true, message: t('placeholders.enterYourName') }]}
          >
            <Input placeholder={t('placeholders.enterYourName')} />
          </Form.Item>
          
          <Form.Item
            name="email"
            label={t('requestPanel.email')}
            rules={[
              { required: true, message: t('placeholders.enterYourEmail') },
              { type: 'email', message: t('placeholders.enterYourEmail') }
            ]}
          >
            <Input placeholder={t('placeholders.enterYourEmail')} />
          </Form.Item>
          
          <Form.Item
            name="phone"
            label={t('requestPanel.phoneNumber')}
          >
            <Input placeholder={t('placeholders.enterYourPhoneNumber')} />
          </Form.Item>
          
          <Form.Item
            name="message"
            label={t('requestPanel.message')}
            rules={[{ required: true, message: t('placeholders.additionalRequirements') }]}
          >
            <Input.TextArea 
              rows={4} 
              placeholder={t('placeholders.additionalRequirements')}
            />
          </Form.Item>
          
          <Form.Item>
            <Space>
              <Button onClick={() => setContactModalVisible(false)}>
                Cancel
              </Button>
              <Button 
                type="primary" 
                htmlType="submit"
                style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  border: 'none'
                }}
              >
                Send Message
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Login Modal for Property Requests */}
      <Modal
        title={
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ margin: 0, color: '#1890ff', fontSize: '1.8rem' }}>Login Required</h2>
            <p style={{ margin: '8px 0 0 0', color: '#666' }}>Please log in to submit a property request</p>
          </div>
        }
        open={loginModalVisible}
        onCancel={() => setLoginModalVisible(false)}
        footer={null}
        width={400}
        centered
      >
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <LockOutlined style={{ fontSize: '48px', color: '#1890ff', marginBottom: '16px' }} />
          <Paragraph style={{ fontSize: '16px', marginBottom: '24px' }}>
            To submit a property request, you need to be logged in to your account. 
            This helps us provide you with personalized service and track your requests.
          </Paragraph>
          
          <Space size="large">
            <Button 
              type="primary" 
              size="large"
              onClick={() => {
                setLoginModalVisible(false);
                // You can add navigation to login page here
                message.info('Please use the login button in the header to sign in');
              }}
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: 'none',
                borderRadius: '8px',
                padding: '12px 24px'
              }}
            >
              Go to Login
            </Button>
            <Button 
              size="large"
              onClick={() => setLoginModalVisible(false)}
              style={{
                borderColor: '#d9d9d9',
                borderRadius: '8px',
                padding: '12px 24px'
              }}
            >
              Cancel
            </Button>
          </Space>
        </div>
      </Modal>

      {/* Floating Action Button */}
      <div style={{
        position: 'fixed',
        bottom: window.innerWidth <= 768 ? '20px' : '30px',
        right: window.innerWidth <= 768 ? '20px' : '30px',
        zIndex: 1000
      }}>
        <Dropdown
          menu={{
            items: [
              { key: 'chat', label: 'Live Chat', icon: <MessageOutlined /> },
              { key: 'call', label: 'Call Us', icon: <PhoneOutlined /> },
              { key: 'whatsapp', label: 'WhatsApp', icon: <MessageOutlined /> },
              { key: 'email', label: 'Email Support', icon: <MailOutlined /> }
            ]
          }}
          trigger={['click']}
          placement="topRight"
        >
          <Button
            type="primary"
            shape="circle"
            size="large"
            style={{
              width: window.innerWidth <= 768 ? '50px' : '60px',
              height: window.innerWidth <= 768 ? '50px' : '60px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none',
              boxShadow: '0 4px 20px rgba(102, 126, 234, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <PlusOutlined style={{ fontSize: window.innerWidth <= 768 ? '20px' : '24px', color: 'white' }} />
          </Button>
        </Dropdown>
      </div>


    </Layout>
  );
};

export default HomePage; 