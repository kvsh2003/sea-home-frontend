import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Typography, Space } from 'antd';
import { HomeOutlined } from '@ant-design/icons';
import Header from '../components/Header';
import HomePage from './HomePage';

const { Title, Text } = Typography;

const LoginPage: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Scroll to top when component mounts
    window.scrollTo(0, 0);
  }, []);

  return (
    <div>
      <Header />
      <div style={{ 
        minHeight: 'calc(100vh - 200px)',
        padding: '40px 20px',
        background: '#f5f5f5'
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <Card>
              <Space direction="vertical" size="middle" style={{ width: '100%', textAlign: 'center' }}>
                <Title level={2}>Welcome Back</Title>
                <Text type="secondary" style={{ fontSize: 16 }}>
                  Please use the login button in the header to access your account, or click below to go to the home page.
                </Text>
                <div style={{ marginTop: 24 }}>
                  <a 
                    href="/" 
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/');
                    }}
                    style={{ 
                      color: '#1890ff', 
                      fontSize: 16,
                      textDecoration: 'none'
                    }}
                  >
                    <HomeOutlined /> Go to Home Page
                  </a>
                </div>
              </Space>
            </Card>
          </Space>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

