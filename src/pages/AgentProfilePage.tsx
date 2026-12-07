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
  Empty,
  Spin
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
  FireOutlined,
  GithubOutlined,
  YoutubeOutlined,
  BookOutlined
} from '@ant-design/icons';
import Footer from '../components/Footer';
import { API_BASE_URL } from '../config/api';
import '../styles/agent-profile.css';
import {
  updateSEO,
  addStructuredData,
  generateAgentStructuredData,
  generateBreadcrumbStructuredData,
  DEFAULT_OG_IMAGE,
} from '../utils/seo';

const { Title, Paragraph, Text } = Typography;
const { TextArea } = Input;

interface Agent {
  id: number | string;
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
  const [loading, setLoading] = useState(true);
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
    const loadAgent = async () => {
      setLoading(true);
      
      // Check hardcoded agents first
      if (agentId === '1') {
        setAgent(sahanAbeysingheData);
        setLoading(false);
        return;
      } else if (agentId === '2') {
        setAgent(shiihoKurosawaData);
        setLoading(false);
        return;
      } else if (agentId === '3') {
        setAgent(yuukiNakayamaData);
        setLoading(false);
        return;
      } else if (agentId === '4') {
        setAgent(kimuraYasushiData);
        setLoading(false);
        return;
      }

      // For other agents, fetch from API
      try {
        console.log('🔍 Fetching agent from API:', agentId);
        const response = await fetch(`${API_BASE_URL}/users/agents`);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch agents: ${response.status}`);
        }

        const data = await response.json();
        
        if (data.success && data.data && Array.isArray(data.data)) {
          // Find agent by ID (check both _id and id fields)
          const foundAgent = data.data.find((a: any) => 
            a._id === agentId || a.id === agentId || String(a._id) === agentId || String(a.id) === agentId
          );

          if (foundAgent) {
            // Transform API agent data to match Agent interface
            const transformedAgent: Agent = {
              id: agentId || foundAgent._id || foundAgent.id || '0',
              name: foundAgent.name || 'Unknown Agent',
              position: foundAgent.position || 'Real Estate Agent',
              image: foundAgent.avatar || foundAgent.image,
              rating: foundAgent.rating || 4.5,
              experience: foundAgent.experience || '5+ years',
              specializations: foundAgent.specializations || foundAgent.specialization?.split(',') || ['General Real Estate'],
              phone: foundAgent.phone || '+81-90-0000-0000',
              email: foundAgent.email || '',
              location: foundAgent.location || 'Japan',
              isTopAgent: foundAgent.isTopAgent || foundAgent.isVerified || false,
              isRegional: foundAgent.isRegional || false,
              region: foundAgent.region,
              achievements: foundAgent.achievements || [],
              bio: foundAgent.bio || (foundAgent as any).description || `Meet ${foundAgent.name}, a dedicated real estate professional committed to helping you find your perfect property.`,
              languages: foundAgent.languages || ['Japanese', 'English'],
              certifications: foundAgent.certifications || ['Licensed Real Estate Agent (Japan)'],
              recentProperties: foundAgent.recentProperties || [],
              testimonials: foundAgent.testimonials || [],
              stats: foundAgent.stats || {
                propertiesSold: 0,
                happyClients: 0,
                yearsExperience: 5,
                successRate: 95
              }
            };
            setAgent(transformedAgent);
            console.log('✅ Agent loaded from API:', transformedAgent.name);
          } else {
            console.log('❌ Agent not found in API response');
            setAgent(null);
          }
        } else {
          console.log('❌ Invalid API response format');
          setAgent(null);
        }
      } catch (error) {
        console.error('❌ Error fetching agent:', error);
        setAgent(null);
      } finally {
        setLoading(false);
      }
    };

    if (agentId) {
      loadAgent();
    } else {
      setLoading(false);
      setAgent(null);
    }
  }, [agentId]);

  useEffect(() => {
    if (!agent) return;
    const canonicalPath = `/agent/${agent.id || agentId}`;
    const rawBio =
      agent.bio ||
      `${agent.name} - ${agent.position} in ${agent.location} at SeaHome Net.`;
    const description =
      rawBio.length > 155 ? `${rawBio.slice(0, 152).trim()}...` : rawBio;

    updateSEO({
      title: `${agent.name} - ${agent.position} | SeaHome Net`,
      description,
      image: agent.image || DEFAULT_OG_IMAGE,
      canonicalPath,
      keywords: [
        agent.name,
        agent.location,
        ...(agent.specializations || []),
        'Japan real estate agent',
        'SeaHome Net',
      ]
        .filter(Boolean)
        .join(', '),
    });

    addStructuredData(
      generateAgentStructuredData({
        name: agent.name,
        jobTitle: agent.position,
        description,
        image: agent.image || DEFAULT_OG_IMAGE,
        url: canonicalPath,
        email: agent.email,
        telephone: agent.phone,
        location: agent.location,
        languages: agent.languages,
      }),
      'detail'
    );

    addStructuredData(
      generateBreadcrumbStructuredData([
        { name: 'Home', path: '/' },
        { name: 'Agents', path: '/agents' },
        { name: agent.name, path: canonicalPath },
      ]),
      'breadcrumbs'
    );
  }, [agent, agentId]);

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

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        flexDirection: 'column',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <Spin size="large" />
        <Title level={3} style={{ color: 'white', marginTop: 20 }}>Loading Agent Profile...</Title>
      </div>
    );
  }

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
        <Text style={{ color: 'rgba(255,255,255,0.9)', marginBottom: 24 }}>
          The agent you're looking for doesn't exist or has been removed.
        </Text>
        <Button type="primary" size="large" onClick={() => navigate('/find-agent')}>
          Back to Find Agents
        </Button>
      </div>
    );
  }

  return (
    <div style={{ background: '#ffffff', minHeight: '100vh' }}>
      {/* Navigation Bar */}
      <div style={{
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        background: 'white',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        padding: '16px 0'
      }}>
        <div className="page-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Button 
            type="text" 
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/find-agent')}
            style={{ fontSize: '16px' }}
          >
            Back
          </Button>
          <Space>
            <Button 
              type="primary"
              onClick={() => setContactModalVisible(true)}
              style={{ 
                background: '#FF6B35',
                border: 'none',
                borderRadius: 8,
                fontWeight: 600
              }}
            >
              Hire Me
            </Button>
          </Space>
        </div>
      </div>

      {/* Hero Section - Portfolio Style */}
      <div style={{ 
        background: '#ffffff',
        padding: isMobile ? '60px 0' : '120px 0',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Floating Decorative Elements */}
        <div style={{
          position: 'absolute',
          top: '10%',
          right: '5%',
          width: '200px',
          height: '200px',
          background: 'linear-gradient(135deg, #667eea20 0%, #764ba220 100%)',
          borderRadius: '50%',
          filter: 'blur(60px)',
          zIndex: 0
        }} />
        <div style={{
          position: 'absolute',
          bottom: '10%',
          left: '5%',
          width: '150px',
          height: '150px',
          background: 'linear-gradient(135deg, #ff6b3520 0%, #f7931e20 100%)',
          borderRadius: '50%',
          filter: 'blur(50px)',
          zIndex: 0
        }} />

        <div className="page-container" style={{ position: 'relative', zIndex: 1 }}>
          <Row gutter={[48, 48]} align="middle">
            {/* Left Side - Content */}
            <Col xs={24} lg={12}>
              {/* Social Media Icons */}
              <Space size="middle" style={{ marginBottom: 32 }}>
                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: 'linear-gradient(135deg, #E4405F 0%, #C13584 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'transform 0.3s',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                }}>
                  <InstagramOutlined style={{ fontSize: 24, color: 'white' }} />
                </div>
                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: 'linear-gradient(135deg, #000000 0%, #333333 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'transform 0.3s',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                }}>
                  <GithubOutlined style={{ fontSize: 24, color: 'white' }} />
                </div>
                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: 'linear-gradient(135deg, #FF0000 0%, #CC0000 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'transform 0.3s',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                }}>
                  <YoutubeOutlined style={{ fontSize: 24, color: 'white' }} />
                </div>
                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: 'linear-gradient(135deg, #0077B5 0%, #005885 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'transform 0.3s',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                }}>
                  <LinkedinOutlined style={{ fontSize: 24, color: 'white' }} />
                </div>
              </Space>

              {/* Main Heading */}
              <Title level={1} style={{ 
                fontSize: isMobile ? '2.5rem' : '4rem',
                fontWeight: 700,
                marginBottom: 24,
                lineHeight: 1.2,
                color: '#1a1a1a'
              }}>
                Hi, I'm {agent.name.split(' ')[0]}
              </Title>

              {/* Description */}
              <Paragraph style={{ 
                fontSize: '1.1rem',
                lineHeight: 1.8,
                color: '#666',
                marginBottom: 40,
                maxWidth: '90%'
              }}>
                {agent.bio || `${agent.name} is a dedicated real estate professional with ${agent.stats?.yearsExperience || 5}+ years of experience, specializing in helping clients find their perfect property in Japan.`}
              </Paragraph>

              {/* Action Buttons */}
              <Space size="large" wrap>
                <Button 
                  size="large"
                  icon={<MessageOutlined />}
                  onClick={() => setContactModalVisible(true)}
                  style={{ 
                    background: '#FF6B35',
                    border: 'none',
                    color: 'white',
                    height: 56,
                    padding: '0 32px',
                    fontSize: '16px',
                    fontWeight: 600,
                    borderRadius: 12,
                    boxShadow: '0 4px 16px rgba(255, 107, 53, 0.3)'
                  }}
                >
                  Contact Me
                </Button>
              </Space>
            </Col>

            {/* Right Side - Avatar/Illustration */}
            <Col xs={24} lg={12}>
              <div style={{ 
                position: 'relative',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
              }}>
                {/* Main Avatar */}
                <div style={{
                  width: isMobile ? 280 : 400,
                  height: isMobile ? 280 : 400,
                  borderRadius: 24,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  boxShadow: '0 20px 60px rgba(102, 126, 234, 0.3)',
                  overflow: 'hidden'
                }}>
                  {agent.image ? (
                    <img
                      src={agent.image}
                      alt={agent.name}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                    />
                  ) : (
                    <Avatar 
                      size={isMobile ? 200 : 300} 
                      style={{ 
                        backgroundColor: '#ff6b35',
                        fontSize: isMobile ? '64px' : '96px',
                        fontWeight: 'bold'
                      }}
                    >
                      {agent.name.split(' ').map(n => n[0]).join('')}
                    </Avatar>
                  )}
                </div>
              </div>
            </Col>
          </Row>
        </div>
      </div>

      {/* About Me Section */}
      <div style={{ 
        background: '#f8f9fa',
        padding: isMobile ? '80px 0' : '120px 0',
        position: 'relative'
      }}>
        <div className="page-container">
          <Row gutter={[48, 48]} align="middle">
            {/* Left Side - Illustration Area */}
            <Col xs={24} lg={12}>
              <div style={{ 
                position: 'relative',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
              }}>
                {/* Star Background */}
                <div style={{
                  position: 'absolute',
                  width: '400px',
                  height: '400px',
                  background: 'linear-gradient(135deg, #FF6B35 0%, #F7931E 100%)',
                  borderRadius: '50%',
                  opacity: 0.1,
                  filter: 'blur(80px)',
                  zIndex: 0
                }} />
                
                {/* Avatar/Illustration */}
                <div style={{
                  position: 'relative',
                  zIndex: 1,
                  width: isMobile ? 250 : 350,
                  height: isMobile ? 250 : 350,
                  borderRadius: 24,
                  background: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.1)',
                  overflow: 'hidden'
                }}>
                  {agent.image ? (
                    <img
                      src={agent.image}
                      alt={agent.name}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                    />
                  ) : (
                    <Avatar 
                      size={isMobile ? 200 : 280} 
                      style={{ 
                        backgroundColor: '#667eea',
                        fontSize: isMobile ? '64px' : '96px',
                        fontWeight: 'bold'
                      }}
                    >
                      {agent.name.split(' ').map(n => n[0]).join('')}
                    </Avatar>
                  )}
                </div>

                {/* Floating Icons */}
                <div style={{
                  position: 'absolute',
                  top: '5%',
                  right: '10%',
                  width: 50,
                  height: 50,
                  borderRadius: 12,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 8px 24px rgba(102, 126, 234, 0.3)',
                  zIndex: 2
                }}>
                  <BookOutlined style={{ fontSize: 24, color: 'white' }} />
                </div>
                <div style={{
                  position: 'absolute',
                  bottom: '15%',
                  left: '5%',
                  width: 45,
                  height: 45,
                  borderRadius: 12,
                  background: 'linear-gradient(135deg, #52c41a 0%, #73d13d 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 8px 24px rgba(82, 196, 26, 0.3)',
                  zIndex: 2
                }}>
                  <FileTextOutlined style={{ fontSize: 22, color: 'white' }} />
                </div>
              </div>
            </Col>

            {/* Right Side - Content */}
            <Col xs={24} lg={12}>
              <Title level={2} style={{ 
                fontSize: isMobile ? '2rem' : '3rem',
                fontWeight: 700,
                marginBottom: 24,
                color: '#1a1a1a'
              }}>
                About Me
              </Title>
              <Paragraph style={{ 
                fontSize: '1.1rem',
                lineHeight: 1.8,
                color: '#666',
                marginBottom: 40
              }}>
                {agent.bio || `${agent.name} is a dedicated real estate professional committed to helping clients find their perfect property. With extensive experience in the Japanese real estate market, ${agent.name.split(' ')[0]} provides personalized service tailored to each client's unique needs.`}
              </Paragraph>

              {/* Stats Cards */}
              <Row gutter={[16, 16]}>
                <Col xs={12} sm={6}>
                  <Card style={{ 
                    textAlign: 'center',
                    borderRadius: 16,
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                  }}>
                    <Statistic 
                      title={<span style={{ color: '#666', fontSize: '14px' }}>Education</span>}
                      value={agent.stats?.yearsExperience ? `${agent.stats.yearsExperience}+` : '5+'}
                      valueStyle={{ color: '#FF6B35', fontSize: '2rem', fontWeight: 700 }}
                    />
                  </Card>
                </Col>
                <Col xs={12} sm={6}>
                  <Card style={{ 
                    textAlign: 'center',
                    borderRadius: 16,
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                  }}>
                    <Statistic 
                      title={<span style={{ color: '#666', fontSize: '14px' }}>Years Experience</span>}
                      value={agent.stats?.yearsExperience || 10}
                      suffix="+"
                      valueStyle={{ color: '#667eea', fontSize: '2rem', fontWeight: 700 }}
                    />
                  </Card>
                </Col>
                <Col xs={12} sm={6}>
                  <Card style={{ 
                    textAlign: 'center',
                    borderRadius: 16,
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                  }}>
                    <Statistic 
                      title={<span style={{ color: '#666', fontSize: '14px' }}>Properties Sold</span>}
                      value={agent.stats?.propertiesSold || 100}
                      suffix="+"
                      valueStyle={{ color: '#52c41a', fontSize: '2rem', fontWeight: 700 }}
                    />
                  </Card>
                </Col>
                <Col xs={12} sm={6}>
                  <Card style={{ 
                    textAlign: 'center',
                    borderRadius: 16,
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                  }}>
                    <Statistic 
                      title={<span style={{ color: '#666', fontSize: '14px' }}>Success Rate</span>}
                      value={agent.stats?.successRate || 95}
                      suffix="%"
                      valueStyle={{ color: '#faad14', fontSize: '2rem', fontWeight: 700 }}
                    />
                  </Card>
                </Col>
              </Row>

              <Button 
                type="primary"
                size="large"
                style={{ 
                  marginTop: 32,
                  background: '#FF6B35',
                  border: 'none',
                  height: 48,
                  padding: '0 32px',
                  fontSize: '16px',
                  fontWeight: 600,
                  borderRadius: 12
                }}
                onClick={() => setActiveTab('overview')}
              >
                Learn More
              </Button>
            </Col>
          </Row>
        </div>
      </div>

      {/* My Skills Section */}
      <div style={{ 
        background: '#ffffff',
        padding: isMobile ? '80px 0' : '120px 0'
      }}>
        <div className="page-container">
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <Title level={2} style={{ 
              fontSize: isMobile ? '2rem' : '3rem',
              fontWeight: 700,
              color: '#FF6B35',
              marginBottom: 16
            }}>
              My Skills
            </Title>
            <Text style={{ 
              fontSize: '1.1rem',
              color: '#666'
            }}>
              Technologies and specializations I work with to create amazing real estate experiences
            </Text>
          </div>

          <Row gutter={[24, 24]}>
            {agent.specializations.map((skill, index) => {
              // Calculate proficiency based on index (for demo, you can store this in agent data)
              const proficiency = Math.max(75, 100 - (index * 5));
              const colors = [
                { bg: '#FF6B35', bar: '#FF6B35' },
                { bg: '#667eea', bar: '#667eea' },
                { bg: '#52c41a', bar: '#52c41a' },
                { bg: '#faad14', bar: '#faad14' },
                { bg: '#722ed1', bar: '#722ed1' },
                { bg: '#13c2c2', bar: '#13c2c2' }
              ];
              const colorScheme = colors[index % colors.length];

              return (
                <Col xs={24} sm={12} lg={8} key={index}>
                  <Card 
                    hoverable
                    style={{ 
                      borderRadius: 16,
                      border: 'none',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                      height: '100%'
                    }}
                  >
                    <div style={{ 
                      width: 56,
                      height: 56,
                      borderRadius: 12,
                      background: `${colorScheme.bg}20`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 16
                    }}>
                      <ThunderboltOutlined style={{ fontSize: 28, color: colorScheme.bg }} />
                    </div>
                    <Title level={4} style={{ marginBottom: 16, fontSize: '18px' }}>
                      {skill}
                    </Title>
                    <div style={{ marginTop: 16 }}>
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        marginBottom: 8
                      }}>
                        <Text style={{ fontSize: '14px', color: '#666' }}>Proficiency</Text>
                        <Text strong style={{ fontSize: '14px', color: colorScheme.bar }}>
                          {proficiency}%
                        </Text>
                      </div>
                      <Progress 
                        percent={proficiency} 
                        strokeColor={colorScheme.bar}
                        showInfo={false}
                        style={{ marginBottom: 0 }}
                      />
                    </div>
                  </Card>
                </Col>
              );
            })}
          </Row>
        </div>
      </div>

      {/* My Projects Section */}
      <div style={{ 
        background: '#f8f9fa',
        padding: isMobile ? '80px 0' : '120px 0'
      }}>
        <div className="page-container">
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <Title level={2} style={{ 
              fontSize: isMobile ? '2rem' : '3rem',
              fontWeight: 700,
              color: '#FF6B35',
              marginBottom: 16
            }}>
              My Projects
            </Title>
            <Text style={{ 
              fontSize: '1.1rem',
              color: '#666'
            }}>
              A showcase of my recent work and featured properties
            </Text>
          </div>

          {agent.recentProperties && agent.recentProperties.length > 0 ? (
            <Row gutter={[24, 24]}>
              {agent.recentProperties.map((property) => (
                <Col xs={24} sm={12} lg={8} key={property.id}>
                  <Card
                    hoverable
                    cover={
                      <div style={{ height: 250, overflow: 'hidden', position: 'relative' }}>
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
                    style={{ 
                      borderRadius: 16, 
                      border: 'none', 
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                      overflow: 'hidden'
                    }}
                  >
                    <Title level={4} style={{ marginBottom: 8, fontSize: '18px' }}>
                      {property.title}
                    </Title>
                    <Text type="secondary" style={{ display: 'block', marginBottom: 12, fontSize: '14px' }}>
                      <EnvironmentOutlined style={{ marginRight: 4 }} />
                      {property.location}
                    </Text>
                    <div>
                      <Text strong style={{ color: '#FF6B35', fontSize: '20px', fontWeight: 700 }}>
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
      </div>

      {/* Testimonials Section */}
      {agent.testimonials && agent.testimonials.length > 0 && (
        <div style={{ 
          background: '#ffffff',
          padding: isMobile ? '80px 0' : '120px 0'
        }}>
          <div className="page-container">
            <div style={{ textAlign: 'center', marginBottom: 60 }}>
              <Title level={2} style={{ 
                fontSize: isMobile ? '2rem' : '3rem',
                fontWeight: 700,
                color: '#FF6B35',
                marginBottom: 16
              }}>
                Testimonials
              </Title>
              <Text style={{ 
                fontSize: '1.1rem',
                color: '#666'
              }}>
                What my clients say about working with me
              </Text>
            </div>

            <Row gutter={[24, 24]}>
              {agent.testimonials.map((testimonial) => (
                <Col xs={24} md={12} key={testimonial.id}>
                  <Card
                    style={{
                      borderRadius: 16,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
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
                        <Text strong style={{ fontSize: '16px', display: 'block', marginBottom: 4 }}>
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
          </div>
        </div>
      )}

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