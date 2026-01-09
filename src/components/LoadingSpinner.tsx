import React from 'react';
import { Spin } from 'antd';

interface LoadingSpinnerProps {
  size?: 'small' | 'default' | 'large';
  tip?: string;
  fullScreen?: boolean;
}

/**
 * Reusable Loading Spinner Component
 * Used for Suspense fallbacks and loading states
 */
const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'large',
  tip,
  fullScreen = false
}) => {
  const spinner = (
    <Spin size={size} tip={tip}>
      <div style={{ minHeight: fullScreen ? '100vh' : '200px' }} />
    </Spin>
  );

  if (fullScreen) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          width: '100%'
        }}
      >
        {spinner}
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
        width: '100%'
      }}
    >
      {spinner}
    </div>
  );
};

export default LoadingSpinner;
