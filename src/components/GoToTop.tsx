import React, { useState, useEffect } from 'react';
import { Button } from 'antd';
import { ArrowUpOutlined } from '@ant-design/icons';

const GoToTop: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', toggleVisibility);

    return () => {
      window.removeEventListener('scroll', toggleVisibility);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  if (!isVisible) {
    return null;
  }

  return (
    <Button
      type="primary"
      shape="circle"
      size="large"
      icon={<ArrowUpOutlined />}
      onClick={scrollToTop}
      style={{
        position: 'fixed',
        bottom: 20,
        left: 20,
        zIndex: 999,
        width: 50,
        height: 50,
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        background: 'linear-gradient(135deg, #1890ff 0%, #0050b3 100%)',
        border: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    />
  );
};

export default GoToTop; 