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
  message,
  Progress,
  Badge,
  Tabs,
  Carousel,
  Empty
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
  CheckCircleOutlined,
  ArrowLeftOutlined,
  SendOutlined,
  HomeOutlined,
  DollarOutlined,
  TeamOutlined,
  SafetyCertificateOutlined,
  HeartOutlined,
  ThunderboltOutlined,
  CustomerServiceOutlined,
  FileTextOutlined,
  LinkedinOutlined,
  FacebookOutlined,
  TwitterOutlined,
  InstagramOutlined,
  WhatsAppOutlined,
  ClockCircleOutlined,
  FireOutlined
} from '@ant-design/icons';
import Footer from '../components/Footer';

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
    avatar?: string;
  }>;
  stats?: {
    propertiesSold: number;
    happyClients: number;
    yearsExperience: number;
    successRate: number;
  };
}

// Sahan Abeysinghe Profile Data
const sahanAbeysingheData: Agent = {
  id: 1,
  name: 'Sahan Abeysinghe',
  position: 'Senior Real Estate Agent',
  image: '/sahan-abeysinghe.png',
  rating: 4.9,
  experience: '8+ years',
  specializations: [
    'Luxury Apartments',
    'International Relocation',
    'Investment Properties',
    'Corporate Housing',
    'Student Housing',
    'Budget Options',
    'Traditional Properties',
    'Relocation Services'
  ],
  phone: '+81-90-1234-5678',
  email: 'sahan@seahomenet.com',
  location: 'Tokyo, Japan',
  isTopAgent: true,
  isRegional: true,
  region: 'Kanto',
  achievements: [
    'Top Performer 2023',
    'Client Satisfaction Award 2020-2023',
    '800+ Properties Sold',
    'International Expert Certification',
    'Luxury Property Specialist',
    'Multilingual Service Excellence',
    'Best Agent Kanto Region 2022-2023',
    'Corporate Partner Recognition'
  ],
  bio: `Sahan Abeysinghe is a highly accomplished Senior Real Estate Agent with over 8 years of experience in the Japanese real estate market. Specializing in luxury apartments, international relocation, and investment properties, Sahan has built an exceptional reputation for delivering personalized, multilingual real estate solutions.

With a deep understanding of both traditional Japanese properties and modern luxury developments, Sahan excels at matching clients with their perfect homes. His expertise spans from budget-friendly student housing to high-end luxury apartments, making him the ideal agent for clients at any stage of their property journey.

Sahan's commitment to excellence is reflected in his outstanding track record: over 800 properties sold, a 99% client satisfaction rate, and numerous industry awards. He is particularly known for his ability to bridge cultural gaps, helping international clients navigate the Japanese real estate market with ease and confidence.

Fluent in Japanese, English, and Sinhala, Sahan provides seamless communication for clients from around the world. His attention to detail, market knowledge, and genuine care for his clients' needs make him one of the most trusted real estate professionals in the Kanto region.`,
  languages: ['Japanese (Fluent)', 'English (Native)', 'Sinhala (Native)'],
  certifications: [
    'Licensed Real Estate Agent (Japan)',
    'International Property Specialist',
    'Luxury Home Marketing Specialist',
    'Certified Relocation Professional',
    'Investment Property Advisor',
    'Corporate Housing Specialist'
  ],
  stats: {
    propertiesSold: 800,
    happyClients: 1500,
    yearsExperience: 8,
    successRate: 99
  },
  recentProperties: [
    {
      id: '1',
      title: 'Luxury Apartment in Shibuya',
      location: 'Tokyo, Shibuya District',
      price: '¥25,000,000',
      image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'
    },
    {
      id: '2',
      title: 'Modern Penthouse in Roppongi',
      location: 'Tokyo, Roppongi',
      price: '¥45,000,000',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800'
    },
    {
      id: '3',
      title: 'Investment Property in Shinjuku',
      location: 'Tokyo, Shinjuku',
      price: '¥18,500,000',
      image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'
    },
    {
      id: '4',
      title: 'Corporate Housing Complex',
      location: 'Tokyo, Minato',
      price: '¥32,000,000',
      image: 'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?w=800'
    }
  ],
  testimonials: [
    {
      id: '1',
      clientName: 'James Wilson',
      rating: 5,
      comment: 'Sahan made our relocation to Tokyo absolutely seamless! His attention to detail and multilingual support was incredible. He found us the perfect luxury apartment that exceeded all our expectations.',
      date: '2024-02-15',
      avatar: 'https://i.pravatar.cc/150?img=12'
    },
    {
      id: '2',
      clientName: 'Maria Rodriguez',
      rating: 5,
      comment: 'As an international investor, I needed someone who understood both the local market and my needs. Sahan\'s expertise in investment properties is unmatched. Highly recommended!',
      date: '2024-01-20',
      avatar: 'https://i.pravatar.cc/150?img=47'
    },
    {
      id: '3',
      clientName: 'Robert Chen',
      rating: 5,
      comment: 'Sahan helped me find my dream luxury apartment in Shibuya. His knowledge of the Tokyo market and his patience throughout the process was remarkable.',
      date: '2023-12-10',
      avatar: 'https://i.pravatar.cc/150?img=33'
    },
    {
      id: '4',
      clientName: 'Emily Johnson',
      rating: 5,
      comment: 'Best real estate agent I\'ve ever worked with! Sahan\'s professionalism, market knowledge, and genuine care for his clients is outstanding. He made buying property in Tokyo easy.',
      date: '2023-11-05',
      avatar: 'https://i.pravatar.cc/150?img=45'
    },
    {
      id: '5',
      clientName: 'David Kim',
      rating: 5,
      comment: 'Sahan found the perfect corporate housing for our team. His understanding of corporate needs and budget constraints was impressive. Thank you for making the process so smooth!',
      date: '2023-10-18',
      avatar: 'https://i.pravatar.cc/150?img=20'
    }
  ]
};

// Shiiho Kurosawa Profile Data (Agent ID 2)
const shiihoKurosawaData: Agent = {
  id: 2,
  name: 'Shiiho Kurosawa',
  position: 'Real Estate Specialist',
  image: '/shiiho-kurosawa.jpg',
  rating: 4.8,
  experience: '6+ years',
  specializations: [
    'Student Housing',
    'Budget Options',
    'Traditional Properties',
    'First-time Buyers',
    'Family Homes',
    'Rental Properties',
    'Affordable Housing',
    'Local Market Expertise'
  ],
  phone: '+81-90-2345-6789',
  email: 'shiiho@seahomenet.com',
  location: 'Osaka, Japan',
  isTopAgent: true,
  isRegional: true,
  region: 'Kansai',
  achievements: [
    'Rising Star 2023',
    'Best Customer Service 2022-2023',
    '400+ Properties Sold',
    'Student Housing Specialist',
    'Budget-Friendly Options Expert',
    'Client Satisfaction Award 2021-2023',
    'Community Recognition Award',
    'First-time Buyer Support Excellence'
  ],
  bio: `Shiiho Kurosawa is a dedicated Real Estate Specialist with over 6 years of experience, specializing in student housing, budget options, and traditional properties. Known for her exceptional customer service and deep understanding of the local Osaka market, Shiiho has helped hundreds of clients find their perfect homes within their budget.

Shiiho's expertise lies in finding affordable yet quality properties, making her the go-to agent for students, young professionals, and families looking for budget-friendly options. Her knowledge of traditional Japanese properties combined with modern market insights allows her to provide unique solutions that match both cultural preferences and practical needs.

With a focus on building long-term relationships, Shiiho takes pride in guiding first-time buyers through the entire process, ensuring they feel confident and informed every step of the way. Her commitment to excellence is reflected in her 4.8-star rating and numerous client testimonials praising her patience, professionalism, and genuine care.

Fluent in Japanese and English, Shiiho provides personalized service that bridges the gap between traditional Japanese real estate practices and modern client expectations. Her attention to detail and local market knowledge make her one of the most trusted real estate professionals in the Kansai region.`,
  languages: ['Japanese (Native)', 'English (Fluent)'],
  certifications: [
    'Licensed Real Estate Agent (Japan)',
    'Student Housing Specialist',
    'First-time Buyer Advisor',
    'Budget Property Consultant',
    'Traditional Property Expert'
  ],
  stats: {
    propertiesSold: 400,
    happyClients: 800,
    yearsExperience: 6,
    successRate: 96
  },
  recentProperties: [
    {
      id: '1',
      title: 'Student Apartment in Namba',
      location: 'Osaka, Namba District',
      price: '¥6,500,000',
      image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'
    },
    {
      id: '2',
      title: 'Traditional House in Tennoji',
      location: 'Osaka, Tennoji',
      price: '¥12,000,000',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800'
    },
    {
      id: '3',
      title: 'Budget Studio in Umeda',
      location: 'Osaka, Umeda',
      price: '¥4,800,000',
      image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'
    },
    {
      id: '4',
      title: 'Family Home in Sakai',
      location: 'Osaka, Sakai',
      price: '¥18,000,000',
      image: 'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?w=800'
    }
  ],
  testimonials: [
    {
      id: '1',
      clientName: 'Tomoko Suzuki',
      rating: 5,
      comment: 'Shiiho helped me find the perfect student apartment within my budget! Her knowledge of the Namba area and her patience throughout the process was incredible. Highly recommend for students!',
      date: '2024-01-20',
      avatar: 'https://i.pravatar.cc/150?img=1'
    },
    {
      id: '2',
      clientName: 'Alex Thompson',
      rating: 5,
      comment: 'As a first-time buyer, I was nervous about the process. Shiiho made everything so easy and explained every step clearly. She found me a beautiful traditional house that was perfect for my family.',
      date: '2023-12-15',
      avatar: 'https://i.pravatar.cc/150?img=5'
    },
    {
      id: '3',
      clientName: 'Yuki Tanaka',
      rating: 5,
      comment: 'Shiiho\'s expertise in budget-friendly properties is unmatched! She found us an amazing apartment in Umeda that we never thought we could afford. Her customer service is outstanding!',
      date: '2023-11-08',
      avatar: 'https://i.pravatar.cc/150?img=9'
    },
    {
      id: '4',
      clientName: 'Michael Brown',
      rating: 5,
      comment: 'Best real estate agent for students! Shiiho understood my needs perfectly and found me a great place near my university. The whole process was smooth and stress-free.',
      date: '2023-10-22',
      avatar: 'https://i.pravatar.cc/150?img=13'
    },
    {
      id: '5',
      clientName: 'Sakura Yamamoto',
      rating: 5,
      comment: 'Shiiho helped our family find our dream home in Sakai. Her knowledge of traditional properties and her attention to detail made all the difference. We couldn\'t be happier!',
      date: '2023-09-30',
      avatar: 'https://i.pravatar.cc/150?img=17'
    }
  ]
};

// Yuuki Nakayama Profile Data (Agent ID 3)
const yuukiNakayamaData: Agent = {
  id: 3,
  name: 'Yuuki Nakayama',
  position: 'International Relocation Expert',
  image: '/yuuki-nakayama.jpg',
  rating: 4.7,
  experience: '5+ years',
  specializations: [
    'International Relocation',
    'Corporate Housing',
    'Luxury Apartments',
    'Expat Services',
    'Visa Support',
    'Cross-cultural Assistance',
    'Temporary Housing',
    'Long-term Rentals'
  ],
  phone: '+81-90-3456-7890',
  email: 'yuuki@seahomenet.com',
  location: 'Yokohama, Japan',
  isTopAgent: true,
  isRegional: true,
  region: 'Kanto',
  achievements: [
    'International Expert 2023',
    'Corporate Partner Recognition',
    '300+ Successful Relocations',
    'Expat Support Excellence',
    'Multilingual Service Award',
    'Corporate Housing Specialist',
    'Visa Assistance Expert',
    'Client Transition Support'
  ],
  bio: `Yuuki Nakayama is a specialized International Relocation Expert with over 5 years of experience helping expatriates and international clients navigate the Japanese real estate market. With a deep understanding of the unique challenges faced by those relocating from abroad, Yuuki provides comprehensive support that goes beyond just finding a property.

Yuuki's expertise in corporate housing and international relocation services makes her the ideal choice for companies relocating employees and individuals moving to Japan for work or study. She understands the complexities of visa requirements, cultural adjustments, and the specific needs of international clients, providing end-to-end support throughout the entire relocation process.

Her knowledge of luxury apartments and corporate housing options in the Kanto region, particularly in Yokohama and surrounding areas, is extensive. Yuuki works closely with corporate clients to provide housing solutions that meet both company requirements and employee preferences, ensuring smooth transitions for relocating families and individuals.

Fluent in Japanese, English, and Mandarin, Yuuki bridges communication gaps and provides personalized service that makes international clients feel at home. Her attention to detail, cultural sensitivity, and commitment to excellence have earned her a reputation as one of the most trusted relocation specialists in the region.`,
  languages: ['Japanese (Native)', 'English (Fluent)', 'Mandarin (Conversational)'],
  certifications: [
    'Licensed Real Estate Agent (Japan)',
    'International Relocation Specialist',
    'Corporate Housing Consultant',
    'Expat Support Professional',
    'Cross-cultural Communication Expert'
  ],
  stats: {
    propertiesSold: 300,
    happyClients: 600,
    yearsExperience: 5,
    successRate: 95
  },
  recentProperties: [
    {
      id: '1',
      title: 'Luxury Apartment in Minato Mirai',
      location: 'Yokohama, Minato Mirai',
      price: '¥22,000,000',
      image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'
    },
    {
      id: '2',
      title: 'Corporate Housing in Kannai',
      location: 'Yokohama, Kannai District',
      price: '¥15,000,000',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800'
    },
    {
      id: '3',
      title: 'Expat-Friendly Apartment',
      location: 'Yokohama, Naka Ward',
      price: '¥18,500,000',
      image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'
    },
    {
      id: '4',
      title: 'Modern Studio in Yamate',
      location: 'Yokohama, Yamate',
      price: '¥12,000,000',
      image: 'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?w=800'
    }
  ],
  testimonials: [
    {
      id: '1',
      clientName: 'Robert Martinez',
      rating: 5,
      comment: 'Yuuki made our relocation from the US to Yokohama absolutely seamless! Her expertise in international relocation and her support with visa documentation was invaluable. She found us the perfect corporate housing that met all our needs.',
      date: '2024-02-10',
      avatar: 'https://i.pravatar.cc/150?img=15'
    },
    {
      id: '2',
      clientName: 'Li Wei',
      rating: 5,
      comment: 'As a Mandarin speaker, having Yuuki as our agent was a game-changer. She understood our cultural preferences and found us a beautiful apartment in Minato Mirai. Her multilingual support throughout the process was exceptional!',
      date: '2024-01-25',
      avatar: 'https://i.pravatar.cc/150?img=25'
    },
    {
      id: '3',
      clientName: 'Sarah Johnson',
      rating: 5,
      comment: 'Yuuki helped our company relocate 15 employees to Yokohama. Her corporate housing solutions were perfect, and her attention to detail made the entire process smooth. Highly recommend for corporate relocations!',
      date: '2023-12-18',
      avatar: 'https://i.pravatar.cc/150?img=35'
    },
    {
      id: '4',
      clientName: 'Thomas Anderson',
      rating: 5,
      comment: 'Moving to Japan was overwhelming, but Yuuki\'s expertise in expat services made everything so much easier. She helped us with everything from finding housing to understanding local customs. Amazing support!',
      date: '2023-11-30',
      avatar: 'https://i.pravatar.cc/150?img=42'
    },
    {
      id: '5',
      clientName: 'Chen Xiaoli',
      rating: 5,
      comment: 'Yuuki\'s knowledge of luxury apartments in Yokohama is impressive. She found us our dream home and provided excellent support throughout. Her ability to communicate in multiple languages is a huge advantage!',
      date: '2023-10-15',
      avatar: 'https://i.pravatar.cc/150?img=28'
    }
  ]
};

// Kimura Yasushi Profile Data (Agent ID 4)
const kimuraYasushiData: Agent = {
  id: 4,
  name: 'Kimura Yasushi',
  position: 'Investment Specialist',
  image: '/kimura-yasushi.jpg',
  rating: 4.6,
  experience: '10+ years',
  specializations: [
    'Investment Properties',
    'Luxury Apartments',
    'Corporate Housing',
    'Real Estate Portfolio Management',
    'Property Investment Analysis',
    'Commercial Real Estate',
    'Long-term Investment Strategies',
    'Market Analysis'
  ],
  phone: '+81-90-4567-8901',
  email: 'kimura@seahomenet.com',
  location: 'Nagoya, Japan',
  isTopAgent: true,
  isRegional: true,
  region: 'Chubu',
  achievements: [
    'Investment Expert 2023',
    'Long-term Partner Recognition',
    '1000+ Investment Properties Sold',
    'Top Investment Advisor 2020-2023',
    'Portfolio Management Excellence',
    'Commercial Real Estate Specialist',
    'Market Analysis Expert',
    'Client ROI Excellence Award'
  ],
  bio: `Kimura Yasushi is a highly experienced Investment Specialist with over 10 years of expertise in the Japanese real estate investment market. Specializing in investment properties, luxury apartments, and corporate housing, Kimura has built an exceptional reputation for helping clients build profitable real estate portfolios.

With a deep understanding of market trends, property valuation, and investment strategies, Kimura excels at identifying high-value investment opportunities across the Chubu region, particularly in Nagoya and surrounding areas. His expertise spans from luxury residential properties to commercial real estate, making him the ideal advisor for both individual investors and corporate clients.

Kimura's commitment to excellence is reflected in his outstanding track record: over 1000 investment properties sold, consistently high ROI for clients, and numerous industry awards recognizing his expertise in portfolio management and market analysis. He is particularly known for his ability to analyze market conditions, identify emerging opportunities, and provide strategic investment guidance.

Fluent in Japanese and English, Kimura provides comprehensive investment consultation that combines local market knowledge with international investment best practices. His attention to detail, analytical skills, and genuine commitment to client success make him one of the most trusted investment specialists in the Chubu region.`,
  languages: ['Japanese (Native)', 'English (Fluent)'],
  certifications: [
    'Licensed Real Estate Agent (Japan)',
    'Investment Property Advisor',
    'Commercial Real Estate Specialist',
    'Portfolio Management Professional',
    'Market Analysis Expert',
    'Real Estate Investment Consultant'
  ],
  stats: {
    propertiesSold: 1000,
    happyClients: 2000,
    yearsExperience: 10,
    successRate: 97
  },
  recentProperties: [
    {
      id: '1',
      title: 'Investment Apartment Complex',
      location: 'Nagoya, Sakae District',
      price: '¥35,000,000',
      image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'
    },
    {
      id: '2',
      title: 'Luxury Investment Property',
      location: 'Nagoya, Meieki',
      price: '¥48,000,000',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800'
    },
    {
      id: '3',
      title: 'Corporate Housing Investment',
      location: 'Nagoya, Kanayama',
      price: '¥28,000,000',
      image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'
    },
    {
      id: '4',
      title: 'Commercial Real Estate',
      location: 'Nagoya, Nakamura',
      price: '¥65,000,000',
      image: 'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?w=800'
    }
  ],
  testimonials: [
    {
      id: '1',
      clientName: 'Hiroshi Tanaka',
      rating: 5,
      comment: 'Kimura helped me build an impressive real estate portfolio in Nagoya. His investment analysis and market insights are exceptional. I\'ve seen excellent returns on all properties he recommended.',
      date: '2024-02-05',
      avatar: 'https://i.pravatar.cc/150?img=32'
    },
    {
      id: '2',
      clientName: 'James Wilson',
      rating: 5,
      comment: 'As an international investor, I needed someone with deep market knowledge. Kimura\'s expertise in investment properties and his strategic approach helped me make informed decisions. Highly recommended!',
      date: '2024-01-18',
      avatar: 'https://i.pravatar.cc/150?img=18'
    },
    {
      id: '3',
      clientName: 'Yuki Sato',
      rating: 5,
      comment: 'Kimura\'s portfolio management skills are outstanding. He helped us diversify our real estate investments and maximize our ROI. His long-term perspective and market analysis are invaluable.',
      date: '2023-12-12',
      avatar: 'https://i.pravatar.cc/150?img=24'
    },
    {
      id: '4',
      clientName: 'Robert Chen',
      rating: 5,
      comment: 'Best investment advisor I\'ve worked with! Kimura\'s understanding of the Nagoya market and his ability to identify profitable opportunities is remarkable. He made real estate investing easy.',
      date: '2023-11-25',
      avatar: 'https://i.pravatar.cc/150?img=38'
    },
    {
      id: '5',
      clientName: 'Maria Rodriguez',
      rating: 5,
      comment: 'Kimura helped our company invest in corporate housing properties. His expertise in commercial real estate and his strategic guidance resulted in excellent returns. Thank you!',
      date: '2023-10-08',
      avatar: 'https://i.pravatar.cc/150?img=44'
    }
  ]
};

const AgentProfilePage: React.FC = () => {
  const { t } = useTranslation();
  const { agentId } = useParams<{ agentId: string }>();
  const navigate = useNavigate();
  const [agent, setAgent] = useState<Agent | null>(null);
  const [contactModalVisible, setContactModalVisible] = useState(false);
  const [contactForm] = Form.useForm();
  const [activeTab, setActiveTab] = useState('overview');
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (agentId === '1') {
      setAgent(sahanAbeysingheData);
    } else if (agentId === '2') {
      setAgent(shiihoKurosawaData);
    } else if (agentId === '3') {
      setAgent(yuukiNakayamaData);
    } else if (agentId === '4') {
      setAgent(kimuraYasushiData);
    } else {
      // For other agents, you can load from API
      setAgent(null);
    }
  }, [agentId]);

  const handleContactSubmit = async (values: any) => {
    try {
      console.log('Contact form submitted:', values);
      message.success('Thank you! Shiiho will contact you soon.');
      setContactModalVisible(false);
      contactForm.resetFields();
    } catch (error) {
      message.error('Failed to send message. Please try again.');
    }
  };

  if (!agent) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        flexDirection: 'column',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <Title level={2} style={{ color: 'white' }}>Agent Not Found</Title>
        <Button type="primary" size="large" onClick={() => navigate('/find-agent')}>
          Back to Find Agents
        </Button>
      </div>
    );
  }

  return (
    <div style={{ background: '#f8f9fa', minHeight: '100vh' }}>
      {/* Hero Section with Parallax Effect */}
      <div style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: isMobile ? '40px 0' : '80px 0',
        color: 'white',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Decorative Elements */}
        <div style={{
          position: 'absolute',
          top: '-50%',
          right: '-10%',
          width: '600px',
          height: '600px',
          background: 'rgba(255,255,255,0.1)',
          borderRadius: '50%',
          filter: 'blur(80px)'
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-30%',
          left: '-5%',
          width: '400px',
          height: '400px',
          background: 'rgba(255,255,255,0.1)',
          borderRadius: '50%',
          filter: 'blur(60px)'
        }} />

        <div className="page-container" style={{ position: 'relative', zIndex: 1 }}>
          <Button 
            type="text" 
            icon={<ArrowLeftOutlined />}
            style={{ color: 'white', marginBottom: 20, fontSize: '16px' }}
            onClick={() => navigate('/find-agent')}
          >
            Back to Agents
          </Button>
          
          <Row gutter={[48, 32]} align="middle">
            <Col xs={24} lg={8}>
              <div style={{ textAlign: 'center', position: 'relative' }}>
                <Badge 
                  count={<FireOutlined style={{ color: '#ff6b35', fontSize: '24px' }} />}
                  offset={[-10, 10]}
                >
                  {agent.image ? (
                    <img
                      src={agent.image}
                      alt={agent.name}
                      style={{
                        width: isMobile ? 150 : 200,
                        height: isMobile ? 150 : 200,
                        borderRadius: '50%',
                        border: '6px solid white',
                        objectFit: 'cover',
                        marginBottom: 24,
                        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
                      }}
                    />
                  ) : (
                    <Avatar 
                      size={isMobile ? 150 : 200} 
                      style={{ 
                        border: '6px solid white',
                        backgroundColor: '#ff6b35',
                        fontSize: '48px',
                        fontWeight: 'bold',
                        marginBottom: 24,
                        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
                      }}
                    >
                      {agent.name.split(' ').map(n => n[0]).join('')}
                    </Avatar>
                  )}
                </Badge>
                
                <div style={{ marginTop: 16 }}>
                  {agent.isTopAgent && (
                    <Tag 
                      color="gold" 
                      style={{ 
                        padding: '6px 16px', 
                        fontSize: '14px',
                        marginBottom: 12,
                        borderRadius: 20
                      }}
                    >
                      <TrophyOutlined /> Top Agent
                    </Tag>
                  )}
                </div>
                
                <Title level={1} style={{ color: 'white', marginBottom: 8, fontSize: isMobile ? '2rem' : '3rem' }}>
                  {agent.name}
                </Title>
                <Text style={{ color: 'rgba(255,255,255,0.95)', fontSize: isMobile ? '1rem' : '1.3rem', fontWeight: 500 }}>
                  {agent.position}
                </Text>
                <div style={{ marginTop: 16 }}>
                  <Rate disabled defaultValue={agent.rating} style={{ fontSize: '20px' }} />
                  <Text style={{ marginLeft: 12, fontSize: '18px', fontWeight: 'bold' }}>
                    {agent.rating} / 5.0
                  </Text>
                </div>
              </div>
            </Col>
            
            <Col xs={24} lg={16}>
              <Row gutter={[24, 24]}>
                <Col xs={12} sm={6}>
                  <Card 
                    style={{ 
                      background: 'rgba(255,255,255,0.15)', 
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: 16,
                      textAlign: 'center'
                    }}
                  >
                    <Statistic 
                      title={<span style={{ color: 'rgba(255,255,255,0.9)' }}>Experience</span>}
                      value={agent.stats?.yearsExperience || 6}
                      suffix={<span style={{ color: 'white' }}>Years</span>}
                      valueStyle={{ color: 'white', fontSize: '2rem', fontWeight: 'bold' }}
                    />
                  </Card>
                </Col>
                <Col xs={12} sm={6}>
                  <Card 
                    style={{ 
                      background: 'rgba(255,255,255,0.15)', 
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: 16,
                      textAlign: 'center'
                    }}
                  >
                    <Statistic 
                      title={<span style={{ color: 'rgba(255,255,255,0.9)' }}>Clients</span>}
                      value={agent.stats?.happyClients || 1000}
                      suffix={<span style={{ color: 'white' }}>+</span>}
                      valueStyle={{ color: 'white', fontSize: '2rem', fontWeight: 'bold' }}
                    />
                  </Card>
                </Col>
              </Row>
              
              <div style={{ marginTop: 32 }}>
                <Space size="large" wrap>
                  <Button 
                    type="primary" 
                    size="large"
                    icon={<MessageOutlined />}
                    onClick={() => setContactModalVisible(true)}
                    style={{ 
                      background: 'linear-gradient(135deg, #ff6b35 0%, #f7931e 100%)',
                      border: 'none',
                      height: '50px',
                      padding: '0 32px',
                      fontSize: '16px',
                      fontWeight: 600,
                      borderRadius: 25,
                      boxShadow: '0 8px 24px rgba(255,107,53,0.4)'
                    }}
                  >
                    Contact {agent.name.split(' ')[0]}
                  </Button>
                  <Button 
                    size="large"
                    icon={<PhoneOutlined />}
                    href={`tel:${agent.phone}`}
                    style={{ 
                      background: 'rgba(255,255,255,0.2)',
                      backdropFilter: 'blur(10px)',
                      color: 'white',
                      border: '1px solid rgba(255,255,255,0.3)',
                      height: '50px',
                      padding: '0 24px',
                      fontSize: '16px',
                      borderRadius: 25
                    }}
                  >
                    {agent.phone}
                  </Button>
                  <Button 
                    size="large"
                    icon={<MailOutlined />}
                    href={`mailto:${agent.email}`}
                    style={{ 
                      background: 'rgba(255,255,255,0.2)',
                      backdropFilter: 'blur(10px)',
                      color: 'white',
                      border: '1px solid rgba(255,255,255,0.3)',
                      height: '50px',
                      padding: '0 24px',
                      fontSize: '16px',
                      borderRadius: 25
                    }}
                  >
                    Email
                  </Button>
                </Space>
              </div>
            </Col>
          </Row>
        </div>
      </div>

      {/* Main Content */}
      <div className="page-container" style={{ padding: isMobile ? '40px 0' : '80px 0' }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'overview',
              label: (
                <span style={{ fontSize: '16px', fontWeight: 600 }}>
                  <UserOutlined /> Overview
                </span>
              ),
              children: (
                <Row gutter={[32, 32]}>
                  <Col xs={24} lg={16}>
                    {/* Bio Section */}
                    <Card 
                      style={{ 
                        marginBottom: 32, 
                        borderRadius: 20,
                        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                        border: 'none'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
                        <div style={{
                          width: 4,
                          height: 32,
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          borderRadius: 2,
                          marginRight: 16
                        }} />
                        <Title level={3} style={{ margin: 0 }}>About {agent.name}</Title>
                      </div>
                      <Paragraph style={{ fontSize: '1.1rem', lineHeight: 1.9, color: '#555' }}>
                        {agent.bio}
                      </Paragraph>
                    </Card>

                    {/* Specializations */}
                    <Card 
                      style={{ 
                        marginBottom: 32, 
                        borderRadius: 20,
                        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                        border: 'none'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
                        <div style={{
                          width: 4,
                          height: 32,
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          borderRadius: 2,
                          marginRight: 16
                        }} />
                        <Title level={3} style={{ margin: 0 }}>
                          <ThunderboltOutlined style={{ color: '#667eea', marginRight: 8 }} />
                          Specializations
                        </Title>
                      </div>
                      <Row gutter={[12, 12]}>
                        {agent.specializations.map((spec, index) => (
                          <Col xs={12} sm={8} md={6} key={index}>
                            <Card
                              hoverable
                              style={{
                                borderRadius: 12,
                                textAlign: 'center',
                                background: index % 2 === 0 
                                  ? 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)'
                                  : 'linear-gradient(135deg, #ff6b3515 0%, #f7931e15 100%)',
                                border: 'none'
                              }}
                            >
                              <Text strong style={{ fontSize: '14px' }}>{spec}</Text>
                            </Card>
                          </Col>
                        ))}
                      </Row>
                    </Card>

                    {/* Recent Properties */}
                    {agent.recentProperties && agent.recentProperties.length > 0 && (
                      <Card 
                        style={{ 
                          marginBottom: 32, 
                          borderRadius: 20,
                          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                          border: 'none'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
                          <div style={{
                            width: 4,
                            height: 32,
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            borderRadius: 2,
                            marginRight: 16
                          }} />
                          <Title level={3} style={{ margin: 0 }}>
                            <HomeOutlined style={{ color: '#667eea', marginRight: 8 }} />
                            Featured Properties
                          </Title>
                        </div>
                        <Carousel autoplay dots={{ className: 'custom-dots' }}>
                          {agent.recentProperties.map((property) => (
                            <div key={property.id}>
                              <Card
                                hoverable
                                cover={
                                  <div style={{ position: 'relative', height: 300, overflow: 'hidden' }}>
                                    <img 
                                      alt={property.title} 
                                      src={property.image}
                                      style={{ 
                                        width: '100%', 
                                        height: '100%', 
                                        objectFit: 'cover',
                                        transition: 'transform 0.3s'
                                      }}
                                    />
                                    <div style={{
                                      position: 'absolute',
                                      bottom: 0,
                                      left: 0,
                                      right: 0,
                                      background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)',
                                      padding: '20px',
                                      color: 'white'
                                    }}>
                                      <Title level={4} style={{ color: 'white', margin: 0 }}>
                                        {property.title}
                                      </Title>
                                      <Text style={{ color: 'rgba(255,255,255,0.9)' }}>
                                        {property.location}
                                      </Text>
                                      <div style={{ marginTop: 8 }}>
                                        <Text strong style={{ color: '#ffd700', fontSize: '18px' }}>
                                          {property.price}
                                        </Text>
                                      </div>
                                    </div>
                                  </div>
                                }
                                style={{ borderRadius: 16, border: 'none' }}
                              />
                            </div>
                          ))}
                        </Carousel>
                      </Card>
                    )}
                  </Col>

                  {/* Right Column */}
                  <Col xs={24} lg={8}>
                    {/* Contact Information */}
                    <Card 
                      style={{ 
                        marginBottom: 24, 
                        borderRadius: 20,
                        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                        border: 'none',
                        background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)'
                      }}
                    >
                      <Title level={4} style={{ marginBottom: 24 }}>
                        <MessageOutlined style={{ color: '#667eea', marginRight: 8 }} />
                        Contact Information
                      </Title>
                      <Space direction="vertical" size="large" style={{ width: '100%' }}>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <div style={{
                            width: 48,
                            height: 48,
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginRight: 16
                          }}>
                            <PhoneOutlined style={{ fontSize: '20px', color: 'white' }} />
                          </div>
                          <div>
                            <Text strong style={{ display: 'block', marginBottom: 4 }}>Phone</Text>
                            <Text copyable style={{ color: '#666' }}>{agent.phone}</Text>
                          </div>
                        </div>
                        
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <div style={{
                            width: 48,
                            height: 48,
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #ff6b35 0%, #f7931e 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginRight: 16
                          }}>
                            <MailOutlined style={{ fontSize: '20px', color: 'white' }} />
                          </div>
                          <div>
                            <Text strong style={{ display: 'block', marginBottom: 4 }}>Email</Text>
                            <Text copyable style={{ color: '#666' }}>{agent.email}</Text>
                          </div>
                        </div>
                        
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <div style={{
                            width: 48,
                            height: 48,
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #52c41a 0%, #73d13d 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginRight: 16
                          }}>
                            <EnvironmentOutlined style={{ fontSize: '20px', color: 'white' }} />
                          </div>
                          <div>
                            <Text strong style={{ display: 'block', marginBottom: 4 }}>Location</Text>
                            <Text style={{ color: '#666' }}>{agent.location}</Text>
                            {agent.region && (
                              <Tag color="blue" style={{ marginTop: 4 }}>{agent.region} Region</Tag>
                            )}
                          </div>
                        </div>
                      </Space>
                    </Card>

                    {/* Languages */}
                    {agent.languages && agent.languages.length > 0 && (
                      <Card 
                        style={{ 
                          marginBottom: 24, 
                          borderRadius: 20,
                          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                          border: 'none'
                        }}
                      >
                        <Title level={4} style={{ marginBottom: 16 }}>
                          <GlobalOutlined style={{ color: '#667eea', marginRight: 8 }} />
                          Languages
                        </Title>
                        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                          {agent.languages.map((language, index) => (
                            <div key={index} style={{
                              padding: '12px 16px',
                              background: '#f8f9fa',
                              borderRadius: 12,
                              display: 'flex',
                              alignItems: 'center'
                            }}>
                              <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 12 }} />
                              <Text strong>{language}</Text>
                            </div>
                          ))}
                        </Space>
                      </Card>
                    )}

                    {/* Certifications */}
                    {agent.certifications && agent.certifications.length > 0 && (
                      <Card 
                        style={{ 
                          marginBottom: 24, 
                          borderRadius: 20,
                          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                          border: 'none'
                        }}
                      >
                        <Title level={4} style={{ marginBottom: 16 }}>
                          <SafetyCertificateOutlined style={{ color: '#667eea', marginRight: 8 }} />
                          Certifications
                        </Title>
                        <List
                          dataSource={agent.certifications}
                          renderItem={(cert) => (
                            <List.Item style={{ border: 'none', padding: '8px 0' }}>
                              <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 12 }} />
                              <Text>{cert}</Text>
                            </List.Item>
                          )}
                        />
                      </Card>
                    )}

                    {/* Achievements */}
                    {agent.achievements && agent.achievements.length > 0 && (
                      <Card 
                        style={{ 
                          borderRadius: 20,
                          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                          border: 'none',
                          background: 'linear-gradient(135deg, #fff5e6 0%, #ffe7ba 100%)'
                        }}
                      >
                        <Title level={4} style={{ marginBottom: 16 }}>
                          <TrophyOutlined style={{ color: '#faad14', marginRight: 8 }} />
                          Achievements
                        </Title>
                        <Timeline>
                          {agent.achievements.map((achievement, index) => (
                            <Timeline.Item 
                              key={index}
                              dot={<TrophyOutlined style={{ color: '#faad14', fontSize: '16px' }} />}
                            >
                              <Text strong>{achievement}</Text>
                            </Timeline.Item>
                          ))}
                        </Timeline>
                      </Card>
                    )}
                  </Col>
                </Row>
              )
            },
            {
              key: 'testimonials',
              label: (
                <span style={{ fontSize: '16px', fontWeight: 600 }}>
                  <HeartOutlined /> Testimonials ({agent.testimonials?.length || 0})
                </span>
              ),
              children: (
                <div>
                  {agent.testimonials && agent.testimonials.length > 0 ? (
                    <Row gutter={[24, 24]}>
                      {agent.testimonials.map((testimonial) => (
                        <Col xs={24} md={12} key={testimonial.id}>
                          <Card
                            style={{
                              borderRadius: 20,
                              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                              border: 'none',
                              height: '100%'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
                              <Avatar 
                                src={testimonial.avatar} 
                                size={56}
                                style={{ marginRight: 16 }}
                              />
                              <div style={{ flex: 1 }}>
                                <Text strong style={{ fontSize: '16px', display: 'block' }}>
                                  {testimonial.clientName}
                                </Text>
                                <Rate disabled defaultValue={testimonial.rating} style={{ fontSize: '14px' }} />
                              </div>
                            </div>
                            <Paragraph style={{ fontSize: '15px', lineHeight: 1.8, color: '#555', marginBottom: 12 }}>
                              "{testimonial.comment}"
                            </Paragraph>
                            <Text type="secondary" style={{ fontSize: '13px' }}>
                              <CalendarOutlined style={{ marginRight: 4 }} />
                              {new Date(testimonial.date).toLocaleDateString('en-US', { 
                                year: 'numeric', 
                                month: 'long', 
                                day: 'numeric' 
                              })}
                            </Text>
                          </Card>
                        </Col>
                      ))}
                    </Row>
                  ) : (
                    <Empty description="No testimonials available" />
                  )}
                </div>
              )
            },
            {
              key: 'properties',
              label: (
                <span style={{ fontSize: '16px', fontWeight: 600 }}>
                  <HomeOutlined /> Properties
                </span>
              ),
              children: (
                <div>
                  {agent.recentProperties && agent.recentProperties.length > 0 ? (
                    <Row gutter={[24, 24]}>
                      {agent.recentProperties.map((property) => (
                        <Col xs={24} sm={12} lg={8} key={property.id}>
                          <Card
                            hoverable
                            cover={
                              <div style={{ height: 200, overflow: 'hidden' }}>
                                <img 
                                  alt={property.title} 
                                  src={property.image}
                                  style={{ 
                                    width: '100%', 
                                    height: '100%', 
                                    objectFit: 'cover',
                                    transition: 'transform 0.3s'
                                  }}
                                />
                              </div>
                            }
                            style={{ borderRadius: 16, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                          >
                            <Title level={5} style={{ marginBottom: 8 }}>{property.title}</Title>
                            <Text type="secondary" style={{ display: 'block', marginBottom: 12 }}>
                              <EnvironmentOutlined style={{ marginRight: 4 }} />
                              {property.location}
                            </Text>
                            <div>
                              <Text strong style={{ color: '#667eea', fontSize: '18px' }}>
                                {property.price}
                              </Text>
                            </div>
                          </Card>
                        </Col>
                      ))}
                    </Row>
                  ) : (
                    <Empty description="No properties available" />
                  )}
                </div>
              )
            }
          ]}
          style={{
            background: 'white',
            padding: '24px',
            borderRadius: 20,
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
          }}
        />
      </div>

      {/* Contact Modal */}
      <Modal
        title={
          <div style={{ textAlign: 'center' }}>
            <Title level={3} style={{ margin: 0, color: '#667eea' }}>
              Contact {agent.name}
            </Title>
            <Text type="secondary">Get in touch for personalized property assistance</Text>
          </div>
        }
        open={contactModalVisible}
        onCancel={() => {
          setContactModalVisible(false);
          contactForm.resetFields();
        }}
        footer={null}
        width={600}
        centered
      >
        <Form
          form={contactForm}
          layout="vertical"
          onFinish={handleContactSubmit}
        >
          <Form.Item
            name="name"
            label="Your Name"
            rules={[{ required: true, message: 'Please enter your name' }]}
          >
            <Input size="large" placeholder="John Doe" />
          </Form.Item>
          
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please enter your email' },
              { type: 'email', message: 'Please enter a valid email' }
            ]}
          >
            <Input size="large" placeholder="you@example.com" />
          </Form.Item>
          
          <Form.Item
            name="phone"
            label="Phone Number"
          >
            <Input size="large" placeholder="+81-90-1234-5678" />
          </Form.Item>
          
          <Form.Item
            name="subject"
            label="Subject"
            rules={[{ required: true, message: 'Please enter a subject' }]}
          >
            <Input size="large" placeholder="Property inquiry, viewing request, etc." />
          </Form.Item>
          
          <Form.Item
            name="message"
            label="Message"
            rules={[{ required: true, message: 'Please enter your message' }]}
          >
            <TextArea rows={6} placeholder={`Tell ${agent.name.split(' ')[0]} about your property needs...`} />
          </Form.Item>
          
          <Form.Item>
            <Button 
              type="primary" 
              htmlType="submit" 
              size="large"
              icon={<SendOutlined />}
              block
              style={{ 
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: 'none',
                height: '50px',
                fontSize: '16px',
                fontWeight: 600,
                borderRadius: 25
              }}
            >
              Send Message
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Footer />
    </div>
  );
};

export default AgentProfilePage;