import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, Link } from 'react-router-dom';
import { 
  Typography, 
  Row, 
  Col, 
  Card, 
  Tag, 
  Space, 
  Button, 
  Avatar,
  Divider,
  Breadcrumb,
  Grid
} from 'antd';
import { 
  CalendarOutlined, 
  UserOutlined,
  EyeOutlined,
  LikeOutlined,
  MessageOutlined,
  ArrowLeftOutlined,
  ClockCircleOutlined,
  TagOutlined
} from '@ant-design/icons';
import Footer from '../components/Footer';
import blogService from '../services/blogService';
import {
  updateSEO,
  addStructuredData,
  generateArticleStructuredData,
  generateBreadcrumbStructuredData,
  DEFAULT_OG_IMAGE,
} from '../utils/seo';

const { Title, Paragraph, Text } = Typography;

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: {
    name: string;
    avatar: string;
    role: string;
  };
  category: string;
  tags: string[];
  publishDate: string;
  readTime: number;
  views: number;
  likes: number;
  comments: number;
  image: string;
  featured: boolean;
}

const BlogArticlePage: React.FC = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;

  // Load blog post from API
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const loadBlogPost = async () => {
      if (!id) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        console.log('🔄 Loading blog post from API:', id);
        
        // Try to load from API first
        const apiPost = await blogService.getBlogPostById(id);
        
        if (apiPost) {
          console.log('✅ Blog post loaded from API:', apiPost.title);
          
          // Type cast to access analytics property
          const apiPostAny = apiPost as any;
          
          // Transform API post to match expected format
          const transformedPost: BlogPost = {
            id: apiPost._id || apiPost.id || id,
            title: apiPost.title,
            excerpt: apiPost.excerpt || '',
            content: apiPost.content || '',
            author: {
              name: apiPost.author?.name || 'Admin',
              avatar: apiPost.author?.avatar || '',
              role: apiPost.author?.role || 'admin'
            },
            category: apiPost.category || 'Uncategorized',
            tags: apiPost.tags || [],
            publishDate: apiPost.publishDate || apiPost.createdAt || new Date().toISOString(),
            readTime: Math.ceil((apiPost.content?.length || 0) / 1000) * 0.5,
            views: apiPostAny.analytics?.views || apiPostAny.views || 0,
            likes: apiPostAny.analytics?.likes || apiPostAny.likes || 0,
            comments: apiPostAny.analytics?.comments || apiPostAny.comments || 0,
            image: apiPostAny.media?.featuredImage || apiPostAny.image || '',
            featured: apiPost.featured || false
          };
          
          setPost(transformedPost);
          setLoading(false);
          return;
        }
        
        // If API didn't return a post, check static posts as fallback
        console.log('⚠️ Post not found in API, checking static posts');
        const staticPost = staticBlogPosts.find(p => p.id === id);
        if (staticPost) {
          setPost(staticPost);
        }
      } catch (error) {
        console.error('❌ Error loading blog post:', error);
        // Fallback to static posts
        const staticPost = staticBlogPosts.find(p => p.id === id);
        if (staticPost) {
          setPost(staticPost);
        }
      } finally {
        setLoading(false);
      }
    };
    
    loadBlogPost();
  }, [id]);
  
  const staticBlogPosts: BlogPost[] = [
    {
      id: '1',
      title: 'Complete Guide to Renting an Apartment in Tokyo as a Foreigner',
      excerpt: 'Everything you need to know about finding and renting an apartment in Tokyo, from required documents to cultural considerations.',
      content: `
        <h2>Introduction</h2>
        <p>Tokyo is one of the most exciting cities in the world, but finding accommodation as a foreigner can be challenging. This comprehensive guide will walk you through everything you need to know about renting an apartment in Tokyo.</p>
        
        <h2>Understanding the Japanese Rental Market</h2>
        <p>The Japanese rental market operates differently from many Western countries. Here are some key differences you should be aware of:</p>
        <ul>
          <li><strong>Key Money (礼金):</strong> A non-refundable payment to the landlord, typically 1-2 months' rent</li>
          <li><strong>Security Deposit (敷金):</strong> Usually 1-2 months' rent, partially refundable</li>
          <li><strong>Agent Fee (仲介手数料):</strong> Usually 1 month's rent plus tax</li>
          <li><strong>Guarantor:</strong> Often required for foreigners</li>
        </ul>
        
        <h2>Required Documents</h2>
        <p>When applying for an apartment in Tokyo, you'll typically need:</p>
        <ul>
          <li>Passport and residence card</li>
          <li>Proof of income (employment contract, payslips)</li>
          <li>Bank statements</li>
          <li>Guarantor information</li>
          <li>Emergency contact details</li>
        </ul>
        
        <h2>Popular Neighborhoods for Foreigners</h2>
        <p>Some of the most foreigner-friendly areas in Tokyo include:</p>
        <ul>
          <li><strong>Shibuya:</strong> Vibrant, international atmosphere with many restaurants and shops</li>
          <li><strong>Shinjuku:</strong> Convenient transportation hub with shopping and entertainment</li>
          <li><strong>Roppongi:</strong> International community with many embassies and foreign businesses</li>
          <li><strong>Ebisu:</strong> Trendy area popular with young professionals</li>
          <li><strong>Nakameguro:</strong> Quiet, residential area with good cafes and restaurants</li>
        </ul>
        
        <h2>Cultural Considerations</h2>
        <p>Understanding Japanese culture can help you navigate the rental process more smoothly:</p>
        <ul>
          <li>Be punctual for appointments</li>
          <li>Dress appropriately when meeting landlords or agents</li>
          <li>Learn basic Japanese phrases for apartment hunting</li>
          <li>Understand the importance of maintaining good relationships with neighbors</li>
        </ul>
        
        <h2>Tips for Success</h2>
        <p>Here are some tips to help you find the perfect apartment:</p>
        <ul>
          <li>Start your search early - the process can take 1-2 months</li>
          <li>Be flexible with your requirements</li>
          <li>Consider using a bilingual real estate agent</li>
          <li>Visit multiple properties before making a decision</li>
          <li>Read the contract carefully before signing</li>
        </ul>
        
        <h2>Conclusion</h2>
        <p>Renting an apartment in Tokyo as a foreigner can be challenging, but with proper preparation and understanding of the process, you can find a great place to call home. Remember to be patient, flexible, and don't hesitate to ask for help from professionals who specialize in assisting foreigners.</p>
      `,
      author: {
        name: 'Yuki Tanaka',
        avatar: 'YT',
        role: 'Senior Real Estate Agent'
      },
      category: 'Rental Guide',
      tags: ['Tokyo', 'Rental', 'Foreigner', 'Guide'],
      publishDate: '2024-12-15',
      readTime: 8,
      views: 1247,
      likes: 89,
      comments: 23,
      image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600',
      featured: true
    },
    {
      id: '2',
      title: 'Student Housing in Japan: What International Students Need to Know',
      excerpt: 'A comprehensive overview of student accommodation options, costs, and application processes for international students.',
      content: `
        <h2>Introduction</h2>
        <p>Studying in Japan is an incredible opportunity, but finding the right accommodation is crucial for your success. This guide covers everything international students need to know about housing options in Japan.</p>
        
        <h2>Types of Student Housing</h2>
        <p>There are several accommodation options available for international students:</p>
        <ul>
          <li><strong>University Dormitories:</strong> Often the most affordable option, but spaces are limited</li>
          <li><strong>Private Student Housing:</strong> More expensive but offers more independence</li>
          <li><strong>Shared Apartments:</strong> Good for socializing and sharing costs</li>
          <li><strong>Homestays:</strong> Great for cultural immersion and language practice</li>
        </ul>
        
        <h2>Application Process</h2>
        <p>The application process typically involves:</p>
        <ul>
          <li>Submitting application forms</li>
          <li>Providing financial documentation</li>
          <li>Undergoing interviews (for some housing types)</li>
          <li>Signing contracts and paying deposits</li>
        </ul>
        
        <h2>Costs and Budgeting</h2>
        <p>Understanding the costs involved is essential for proper budgeting:</p>
        <ul>
          <li>Monthly rent: ¥30,000 - ¥80,000 depending on location and type</li>
          <li>Initial costs: 3-4 months' rent for deposits and fees</li>
          <li>Utilities: ¥5,000 - ¥15,000 per month</li>
          <li>Internet: ¥3,000 - ¥8,000 per month</li>
        </ul>
        
        <h2>Tips for International Students</h2>
        <p>Here are some tips to help you find the right accommodation:</p>
        <ul>
          <li>Start your search early - at least 3-4 months before arrival</li>
          <li>Consider proximity to your university</li>
          <li>Check transportation options and costs</li>
          <li>Read reviews from other international students</li>
          <li>Understand the rules and regulations of your chosen housing</li>
        </ul>
      `,
      author: {
        name: 'Sarah Johnson',
        avatar: 'SJ',
        role: 'Student Housing Specialist'
      },
      category: 'Student Housing',
      tags: ['Student', 'Housing', 'International', 'University'],
      publishDate: '2024-12-12',
      readTime: 6,
      views: 892,
      likes: 67,
      comments: 18,
      image: 'https://images.unsplash.com/photo-1560448075-bb485b067938?w=600',
      featured: true
    },
    {
      id: '3',
      title: 'Understanding Japanese Rental Contracts: Key Terms and Conditions',
      excerpt: 'Decode the complex world of Japanese rental agreements and understand what you\'re signing up for.',
      content: `
        <h2>Introduction</h2>
        <p>Japanese rental contracts can be quite different from what you might be used to in your home country. Understanding the key terms and conditions is essential for a smooth rental experience.</p>
        
        <h2>Key Contract Terms</h2>
        <p>Here are the most important terms you'll encounter:</p>
        <ul>
          <li><strong>賃貸借契約 (Chintai Shaku Keiyaku):</strong> Standard rental agreement</li>
          <li><strong>礼金 (Reikin):</strong> Key money - non-refundable payment to landlord</li>
          <li><strong>敷金 (Shikikin):</strong> Security deposit - partially refundable</li>
          <li><strong>共益費 (Kyoekihi):</strong> Common area maintenance fees</li>
          <li><strong>管理費 (Kanrihi):</strong> Management fees</li>
        </ul>
        
        <h2>Important Clauses to Understand</h2>
        <p>Pay special attention to these contract clauses:</p>
        <ul>
          <li><strong>Termination notice:</strong> Usually 1-2 months required</li>
          <li><strong>Subletting restrictions:</strong> Often not allowed</li>
          <li><strong>Pet policies:</strong> Many buildings don't allow pets</li>
          <li><strong>Renovation restrictions:</strong> Limited modifications allowed</li>
          <li><strong>Guarantor requirements:</strong> Often mandatory for foreigners</li>
        </ul>
        
        <h2>Rights and Responsibilities</h2>
        <p>Understanding your rights and responsibilities is crucial:</p>
        <ul>
          <li><strong>Tenant rights:</strong> Quiet enjoyment, privacy, habitability</li>
          <li><strong>Landlord responsibilities:</strong> Repairs, maintenance, emergency services</li>
          <li><strong>Tenant responsibilities:</strong> Rent payment, property care, rule compliance</li>
        </ul>
        
        <h2>Tips for Contract Review</h2>
        <p>When reviewing your contract:</p>
        <ul>
          <li>Have it translated if you don't understand Japanese</li>
          <li>Ask questions about any unclear terms</li>
          <li>Keep copies of all documents</li>
          <li>Understand the renewal process</li>
          <li>Know your termination rights</li>
        </ul>
      `,
      author: {
        name: 'Kenji Yamamoto',
        avatar: 'KY',
        role: 'Legal Advisor'
      },
      category: 'Legal Guide',
      tags: ['Contracts', 'Legal', 'Rental', 'Japan'],
      publishDate: '2024-12-10',
      readTime: 10,
      views: 756,
      likes: 45,
      comments: 12,
      image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600',
      featured: false
    },
    {
      id: '4',
      title: 'Best Neighborhoods in Osaka for Expats and Foreign Workers',
      excerpt: 'Discover the most foreigner-friendly areas in Osaka with detailed insights into lifestyle, costs, and amenities.',
      content: `
        <h2>Introduction</h2>
        <p>Osaka offers a fantastic quality of life for expats, with several neighborhoods that are particularly welcoming to foreigners. This guide explores the best areas for expats and foreign workers.</p>
        
        <h2>Namba - The Entertainment District</h2>
        <p>Namba is one of Osaka's most vibrant areas:</p>
        <ul>
          <li>Excellent shopping and dining options</li>
          <li>Convenient transportation connections</li>
          <li>International atmosphere</li>
          <li>Higher cost of living but excellent amenities</li>
        </ul>
        
        <h2>Umeda - The Business Hub</h2>
        <p>Umeda is perfect for business professionals:</p>
        <ul>
          <li>Close to major corporations</li>
          <li>Excellent public transportation</li>
          <li>Modern shopping centers</li>
          <li>International restaurants</li>
        </ul>
        
        <h2>Shinsaibashi - Shopping Paradise</h2>
        <p>Shinsaibashi offers a great shopping experience:</p>
        <ul>
          <li>Famous shopping street</li>
          <li>Trendy boutiques and department stores</li>
          <li>Good mix of local and international brands</li>
          <li>Vibrant nightlife</li>
        </ul>
        
        <h2>Cost of Living Comparison</h2>
        <p>Here's a rough comparison of monthly costs:</p>
        <ul>
          <li><strong>Namba:</strong> ¥80,000 - ¥120,000 for 1-bedroom apartment</li>
          <li><strong>Umeda:</strong> ¥70,000 - ¥100,000 for 1-bedroom apartment</li>
          <li><strong>Shinsaibashi:</strong> ¥60,000 - ¥90,000 for 1-bedroom apartment</li>
        </ul>
        
        <h2>Tips for Choosing Your Neighborhood</h2>
        <p>Consider these factors when choosing your neighborhood:</p>
        <ul>
          <li>Proximity to your workplace</li>
          <li>Access to public transportation</li>
          <li>Availability of international schools</li>
          <li>Presence of expat communities</li>
          <li>Access to healthcare facilities</li>
        </ul>
      `,
      author: {
        name: 'Emma Wilson',
        avatar: 'EW',
        role: 'Osaka Area Specialist'
      },
      category: 'Location Guide',
      tags: ['Osaka', 'Neighborhoods', 'Expats', 'Lifestyle'],
      publishDate: '2024-12-08',
      readTime: 7,
      views: 634,
      likes: 38,
      comments: 9,
      image: 'https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=600',
      featured: false
    },
    {
      id: '5',
      title: 'Furnished vs Unfurnished: Making the Right Choice for Your Stay',
      excerpt: 'Compare the pros and cons of furnished and unfurnished apartments to make the best decision for your needs.',
      content: `
        <h2>Introduction</h2>
        <p>One of the biggest decisions you'll face when renting in Japan is whether to choose furnished or unfurnished accommodation. This guide will help you make the right choice for your situation.</p>
        
        <h2>Furnished Apartments</h2>
        <p>Furnished apartments come with basic furniture and appliances:</p>
        <h3>Pros:</h3>
        <ul>
          <li>Move-in ready</li>
          <li>No need to purchase furniture</li>
          <li>Ideal for short-term stays</li>
          <li>Convenient for international moves</li>
        </ul>
        <h3>Cons:</h3>
        <ul>
          <li>Higher monthly rent</li>
          <li>Limited personalization</li>
          <li>May have worn or outdated furniture</li>
          <li>Less space for personal items</li>
        </ul>
        
        <h2>Unfurnished Apartments</h2>
        <p>Unfurnished apartments are empty and require you to provide your own furniture:</p>
        <h3>Pros:</h3>
        <ul>
          <li>Lower monthly rent</li>
          <li>Complete customization</li>
          <li>Better for long-term stays</li>
          <li>More space for personal items</li>
        </ul>
        <h3>Cons:</h3>
        <ul>
          <li>Initial setup costs</li>
          <li>Time-consuming to furnish</li>
          <li>Need to dispose of furniture when moving</li>
          <li>Requires more planning</li>
        </ul>
        
        <h2>Cost Comparison</h2>
        <p>Here's a typical cost breakdown:</p>
        <ul>
          <li><strong>Furnished 1-bedroom:</strong> ¥80,000 - ¥120,000/month</li>
          <li><strong>Unfurnished 1-bedroom:</strong> ¥60,000 - ¥90,000/month</li>
          <li><strong>Furniture setup cost:</strong> ¥200,000 - ¥500,000 (one-time)</li>
        </ul>
        
        <h2>Making Your Decision</h2>
        <p>Consider these factors when choosing:</p>
        <ul>
          <li><strong>Length of stay:</strong> Short-term = furnished, long-term = unfurnished</li>
          <li><strong>Budget:</strong> Consider both monthly and upfront costs</li>
          <li><strong>Lifestyle:</strong> Do you need flexibility or stability?</li>
          <li><strong>Timeline:</strong> How much time do you have to set up?</li>
        </ul>
      `,
      author: {
        name: 'Maria Garcia',
        avatar: 'MG',
        role: 'Interior Design Consultant'
      },
      category: 'Lifestyle',
      tags: ['Furnished', 'Unfurnished', 'Comparison', 'Lifestyle'],
      publishDate: '2024-12-05',
      readTime: 5,
      views: 523,
      likes: 29,
      comments: 7,
      image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600',
      featured: false
    },
    {
      id: '6',
      title: 'Utilities Setup in Japan: A Step-by-Step Guide for New Residents',
      excerpt: 'Everything you need to know about setting up electricity, gas, water, and internet in your new Japanese home.',
      content: `
        <h2>Introduction</h2>
        <p>Setting up utilities in Japan can be overwhelming, especially if you don't speak Japanese. This step-by-step guide will help you navigate the process smoothly.</p>
        
        <h2>Electricity Setup</h2>
        <p>Electricity is typically the easiest utility to set up:</p>
        <ul>
          <li>Contact your local electricity company (TEPCO in Tokyo)</li>
          <li>Provide your address and move-in date</li>
          <li>Submit identification documents</li>
          <li>Schedule meter reading and activation</li>
          <li>Receive your account number and payment information</li>
        </ul>
        
        <h2>Gas Setup</h2>
        <p>Gas setup requires a safety inspection:</p>
        <ul>
          <li>Contact your local gas company</li>
          <li>Schedule a safety inspection</li>
          <li>Provide identification and address</li>
          <li>Receive safety certificate</li>
          <li>Activate your account</li>
        </ul>
        
        <h2>Water Setup</h2>
        <p>Water is usually included in rent, but if not:</p>
        <ul>
          <li>Contact your local water department</li>
          <li>Provide address and move-in date</li>
          <li>Submit identification</li>
          <li>Receive account information</li>
        </ul>
        
        <h2>Internet Setup</h2>
        <p>Internet setup can be complex:</p>
        <ul>
          <li>Choose a provider (NTT, SoftBank, etc.)</li>
          <li>Check if your building supports fiber optic</li>
          <li>Schedule installation appointment</li>
          <li>Provide identification and address</li>
          <li>Receive router and setup instructions</li>
        </ul>
        
        <h2>Required Documents</h2>
        <p>You'll typically need:</p>
        <ul>
          <li>Residence card or passport</li>
          <li>Rental contract</li>
          <li>Japanese bank account (for automatic payments)</li>
          <li>Emergency contact information</li>
        </ul>
        
        <h2>Tips for Success</h2>
        <p>Here are some tips to make the process easier:</p>
        <ul>
          <li>Start the process early - utilities can take 1-2 weeks to activate</li>
          <li>Use a bilingual service if you don't speak Japanese</li>
          <li>Keep all account numbers and contact information organized</li>
          <li>Set up automatic payments to avoid late fees</li>
          <li>Understand your billing cycle and payment methods</li>
        </ul>
      `,
      author: {
        name: 'David Chen',
        avatar: 'DC',
        role: 'Utilities Specialist'
      },
      category: 'Utilities',
      tags: ['Utilities', 'Setup', 'Electricity', 'Internet'],
      publishDate: '2024-12-03',
      readTime: 9,
      views: 445,
      likes: 34,
      comments: 11,
      image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600',
      featured: false
    }
  ];

  // Debug: Log post data to check image
  useEffect(() => {
    if (post) {
      console.log('📝 Blog post found:', {
        id: post.id,
        title: post.title,
        image: post.image,
        hasImage: !!post.image,
        imageLength: post.image?.length,
        contentLength: post.content?.length
      });
    }
  }, [post]);

  // Update SEO meta tags when post loads
  useEffect(() => {
    if (post) {
      // Get translated values - ensure we get the actual translated text, not the key
      const blogLabel = t('blogArticle.blog', 'Blog');
      const blogTitle = post.title || blogLabel;
      const blogDescription = post.excerpt || post.content?.substring(0, 160) || t('blog.subtitle', 'Expert insights, guides, and tips for living in Japan');
      const blogImage = post.image || DEFAULT_OG_IMAGE;
      const canonicalPath = `/blog/${post.id}`;

      // Update SEO with translated values (not keys)
      updateSEO({
        title: `${blogTitle} - ${blogLabel} | SeaHome Net`,
        description: blogDescription,
        image: blogImage,
        canonicalPath,
        type: 'article',
        publishedTime: post.publishDate,
        author: post.author?.name,
        keywords: post.tags?.join(', ') || 'Japan apartments, real estate, living in Japan'
      });

      addStructuredData(
        generateArticleStructuredData({
          title: blogTitle,
          description: blogDescription,
          image: blogImage,
          url: canonicalPath,
          publishDate: post.publishDate,
          authorName: post.author?.name,
          keywords: post.tags,
        }),
        'detail'
      );

      addStructuredData(
        generateBreadcrumbStructuredData([
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: blogTitle, path: canonicalPath },
        ]),
        'breadcrumbs'
      );
    }
  }, [post, t]);

  if (loading) {
    return (
      <div style={{ padding: '100px 20px', textAlign: 'center' }}>
        <Title level={2}>{t('header.notifications.loading')}</Title>
      </div>
    );
  }

  if (!post) {
    return (
      <div style={{ padding: '100px 20px', textAlign: 'center' }}>
        <Title level={2}>{t('blogArticle.notFound', 'Blog Post Not Found')}</Title>
        <Paragraph>{t('blogArticle.notFoundMessage', 'The blog post you\'re looking for doesn\'t exist or has been removed.')}</Paragraph>
        <Button type="primary" onClick={() => window.history.back()}>
          {t('blogArticle.goBack', 'Go Back')}
        </Button>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <React.Fragment>
      <div style={{ background: '#f5f5f5', minHeight: '100vh' }}>
      {/* Breadcrumb */}
      <div className="page-container" style={{ padding: '20px 20px 0' }}>
        <Breadcrumb
          items={[
            {
              title: <Link to="/">{t('blogArticle.home', 'Home')}</Link>,
            },
            {
              title: <Link to="/blog">{t('blogArticle.blog', 'Blog')}</Link>,
            },
            {
              title: post.title,
            },
          ]}
          style={{ marginBottom: 20 }}
        />
      </div>

      <div className="page-container" style={{ padding: '0 20px 40px' }}>
        <Row gutter={[isMobile ? 24 : 48, isMobile ? 24 : 48]}>
          {/* Main Content */}
          <Col xs={24} lg={16}>
            <Card style={{ borderRadius: 16, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
              {/* Article Header */}
              <div style={{ marginBottom: 32 }}>
                <Space style={{ marginBottom: 16 }}>
                  <Tag color="blue">{post.category}</Tag>
                  {post.featured && <Tag color="green">{t('blogArticle.featured', 'Featured')}</Tag>}
                </Space>
                
                <Title level={1} style={{ marginBottom: 16, fontSize: isMobile ? '1.6rem' : '2.2rem', lineHeight: 1.3 }}>
                  {post.title}
                </Title>
                
                <div style={{ display: 'flex', alignItems: isMobile ? 'flex-start' : 'center', justifyContent: 'space-between', marginBottom: 24, gap: isMobile ? 12 : 0, flexDirection: isMobile ? 'column' : 'row' }}>
                  <Space>
                    <Avatar size="small" icon={<UserOutlined />} />
                    <div>
                      <Text strong>{post.author.name}</Text>
                      <br />
                      <Text type="secondary" style={{ fontSize: '0.9rem' }}>{post.author.role}</Text>
                    </div>
                  </Space>
                  <Space>
                    <CalendarOutlined />
                    <Text type="secondary">{formatDate(post.publishDate)}</Text>
                    <ClockCircleOutlined />
                    <Text type="secondary">{post.readTime} {t('blogArticle.minRead', 'min read')}</Text>
                  </Space>
                </div>
              </div>

              {/* Featured Image */}
              {post.image && post.image.trim() !== '' && (
                <div style={{ marginBottom: 32 }}>
                  <img
                    src={post.image}
                    alt={post.title}
                    style={{ 
                      width: '100%', 
                      height: isMobile ? 200 : 400, 
                      objectFit: 'cover',
                      borderRadius: 12,
                      backgroundColor: '#f0f0f0'
                    }}
                    onError={(e) => {
                      // Fallback to placeholder if image fails to load
                      const target = e.target as HTMLImageElement;
                      console.error('Image failed to load:', post.image?.substring(0, 100));
                      target.src = '/no-image.svg';
                      target.style.display = 'none';
                    }}
                    onLoad={() => {
                      console.log('✅ Image loaded successfully');
                    }}
                  />
                </div>
              )}
              {(!post.image || post.image.trim() === '') && (
                <div style={{ 
                  marginBottom: 32, 
                  width: '100%', 
                  height: isMobile ? 200 : 400, 
                  backgroundColor: '#f0f0f0',
                  borderRadius: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#999'
                }}>
                  {t('blogArticle.noFeaturedImage', 'No featured image available')}
                </div>
              )}

              {/* Article Content */}
              <div 
                style={{ 
                  fontSize: isMobile ? '1rem' : '1.1rem', 
                  lineHeight: 1.8,
                  color: '#333'
                }}
              >
                {post.content ? (
                  typeof post.content === 'string' && (post.content.includes('<') || post.content.includes('&lt;')) ? (
                    <div dangerouslySetInnerHTML={{ __html: post.content }} />
                  ) : (
                    <div style={{ whiteSpace: 'pre-wrap' }}>{post.content}</div>
                  )
                ) : (
                  <Paragraph>{t('blogArticle.noContent', 'No content available')}</Paragraph>
                )}
              </div>

              {/* Tags */}
              <div style={{ marginTop: 40 }}>
                <Space>
                  <TagOutlined style={{ color: '#666' }} />
                  {post.tags.map(tag => (
                    <Tag key={tag} color="blue" style={{ marginBottom: 8 }}>
                      {tag}
                    </Tag>
                  ))}
                </Space>
              </div>

              {/* Article Stats */}
              <Divider style={{ margin: '40px 0' }} />
              <div style={{ display: 'flex', alignItems: isMobile ? 'flex-start' : 'center', justifyContent: 'space-between', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? 12 : 0 }}>
                <Space size={isMobile ? 'middle' : 'large'}>
                  <Space>
                    <EyeOutlined />
                    <Text type="secondary">{post.views} {t('blogArticle.views', 'views')}</Text>
                  </Space>
                  <Space>
                    <LikeOutlined />
                    <Text type="secondary">{post.likes} {t('blogArticle.likes', 'likes')}</Text>
                  </Space>
                  <Space>
                    <MessageOutlined />
                    <Text type="secondary">{post.comments} {t('blogArticle.comments', 'comments')}</Text>
                  </Space>
                </Space>
                <Button type="primary" icon={<LikeOutlined />}>
                  {t('blogArticle.likeArticle', 'Like Article')}
                </Button>
              </div>
            </Card>
          </Col>

          {/* Sidebar */}
          <Col xs={24} lg={8}>
            <div style={{ position: isMobile ? 'static' : 'sticky', top: 20 }}>
              {/* Author Info */}
              <Card style={{ marginBottom: 24, borderRadius: 16, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                <div style={{ textAlign: 'center' }}>
                  <Avatar size={64} icon={<UserOutlined />} style={{ marginBottom: 16 }} />
                  <Title level={4} style={{ marginBottom: 8 }}>{post.author.name}</Title>
                  <Text type="secondary">{post.author.role}</Text>
                </div>
              </Card>

              {/* Related Articles */}
              <Card 
                title={t('blogArticle.relatedArticles', 'Related Articles')} 
                style={{ borderRadius: 16, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
              >
                {staticBlogPosts
                  .filter((p: BlogPost) => p.id !== post.id && p.category === post.category)
                  .slice(0, 3)
                  .map((relatedPost: BlogPost) => (
                    <div key={relatedPost.id} style={{ marginBottom: 16 }}>
                      <Link to={`/blog/${relatedPost.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <img
                            src={relatedPost.image}
                            alt={relatedPost.title}
                            style={{ 
                              width: 60, 
                              height: 60, 
                              objectFit: 'cover',
                              borderRadius: 8,
                              marginRight: 12
                            }}
                          />
                          <div>
                            <Text strong style={{ fontSize: '0.9rem', display: 'block' }}>
                              {relatedPost.title.length > 50 ? relatedPost.title.substring(0, 50) + '...' : relatedPost.title}
                            </Text>
                            <Text type="secondary" style={{ fontSize: '0.8rem' }}>
                              {formatDate(relatedPost.publishDate)}
                            </Text>
                          </div>
                        </div>
                      </Link>
                    </div>
                  ))}
              </Card>
            </div>
          </Col>
        </Row>
      </div>
      </div>
      
      <Footer />
    </React.Fragment>
  );
};

export default BlogArticlePage; 