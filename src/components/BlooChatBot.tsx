import React, { useState, useEffect } from 'react';
import { Button, Drawer, Input, Space, Typography, Avatar, message } from 'antd';
import { SendOutlined, CloseOutlined, RobotOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';

const { Text } = Typography;
const { TextArea } = Input;

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

const BlooChatBot: React.FC = () => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: t('bloo.welcome', 'Hello! I\'m Bloo, your AI assistant. How can I help you find your dream home in Japan today?'),
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setLoading(true);

    // Simulate AI response (replace with actual AI API call)
    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: t('bloo.response', 'Thank you for your message! I\'m here to help you with property searches, inquiries, and any questions about living in Japan. How can I assist you further?'),
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botResponse]);
      setLoading(false);
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      {/* Floating Chat Bot Button */}
      <div
        style={{
          position: 'fixed',
          bottom: isMobile ? '20px' : '30px',
          right: isMobile ? '20px' : '30px',
          zIndex: 1000,
          cursor: 'pointer'
        }}
        onClick={() => setOpen(true)}
      >
        <div
          style={{
            position: 'relative',
            width: isMobile ? '60px' : '70px',
            height: isMobile ? '60px' : '70px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
            boxShadow: '0 4px 20px rgba(24, 144, 255, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s ease',
            border: '3px solid white'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.1)';
            e.currentTarget.style.boxShadow = '0 6px 25px rgba(24, 144, 255, 0.6)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(24, 144, 255, 0.4)';
          }}
        >
          <img
            src="/bot.png"
            alt="Bloo AI Chat Bot"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              borderRadius: '50%',
              padding: '8px'
            }}
          />
          {/* Notification badge */}
          <div
            style={{
              position: 'absolute',
              top: '-5px',
              right: '-5px',
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              background: '#ff4d4f',
              border: '2px solid white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              animation: 'pulse 2s infinite'
            }}
          >
            <div
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: 'white'
              }}
            />
          </div>
        </div>
        <Text
          style={{
            display: 'block',
            textAlign: 'center',
            marginTop: '8px',
            fontSize: '12px',
            fontWeight: 600,
            color: '#1890ff'
          }}
        >
          Bloo
        </Text>
      </div>

      {/* Chat Drawer */}
      <Drawer
        title={
          <Space>
            <Avatar
              src="/bot.png"
              size="small"
              style={{ border: '2px solid #1890ff' }}
            />
            <div>
              <Text strong style={{ fontSize: '16px' }}>Bloo</Text>
              <br />
              <Text type="secondary" style={{ fontSize: '12px' }}>
                {t('bloo.status', 'AI Assistant - Online')}
              </Text>
            </div>
          </Space>
        }
        placement="right"
        onClose={() => setOpen(false)}
        open={open}
        width={isMobile ? '100%' : 400}
        styles={{
          body: {
            padding: 0,
            display: 'flex',
            flexDirection: 'column',
            height: '100%'
          }
        }}
      >
        {/* Messages Area */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '16px',
            background: '#f5f5f5',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              style={{
                display: 'flex',
                justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                alignItems: 'flex-start',
                gap: '8px'
              }}
            >
              {msg.sender === 'bot' && (
                <Avatar
                  src="/bot.png"
                  size="small"
                  style={{ border: '2px solid #1890ff' }}
                />
              )}
              <div
                style={{
                  maxWidth: '75%',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  background: msg.sender === 'user' ? '#1890ff' : '#ffffff',
                  color: msg.sender === 'user' ? 'white' : '#333',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                  wordWrap: 'break-word'
                }}
              >
                <Text style={{ color: msg.sender === 'user' ? 'white' : '#333' }}>
                  {msg.text}
                </Text>
              </div>
              {msg.sender === 'user' && (
                <Avatar
                  icon={<RobotOutlined />}
                  size="small"
                  style={{ background: '#1890ff' }}
                />
              )}
            </div>
          ))}
          {loading && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-start',
                alignItems: 'flex-start',
                gap: '8px'
              }}
            >
              <Avatar
                src="/bot.png"
                size="small"
                style={{ border: '2px solid #1890ff' }}
              />
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: '12px',
                  background: '#ffffff',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
                }}
              >
                <Text type="secondary">...</Text>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div
          style={{
            padding: '16px',
            borderTop: '1px solid #f0f0f0',
            background: 'white'
          }}
        >
          <Space.Compact style={{ width: '100%' }}>
            <TextArea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={t('bloo.placeholder', 'Type your message...')}
              autoSize={{ minRows: 1, maxRows: 4 }}
              style={{ borderRadius: '8px 0 0 8px' }}
            />
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={handleSendMessage}
              loading={loading}
              style={{
                height: 'auto',
                borderRadius: '0 8px 8px 0',
                background: '#1890ff',
                border: 'none'
              }}
            >
              {t('bloo.send', 'Send')}
            </Button>
          </Space.Compact>
        </div>
      </Drawer>

      {/* Pulse animation for notification badge */}
      <style>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.7;
            transform: scale(1.1);
          }
        }
      `}</style>
    </>
  );
};

export default BlooChatBot;

