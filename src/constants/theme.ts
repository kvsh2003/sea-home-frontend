/**
 * Theme Constants
 * Centralized theme configuration for the entire application
 */

export const theme = {
  colors: {
    // Primary Colors
    primary: '#dc2626',
    primaryLight: '#ef4444',
    primaryDark: '#b91c1c',
    
    // Secondary Colors
    secondary: '#1890ff',
    secondaryLight: '#40a9ff',
    secondaryDark: '#096dd9',
    
    // Ocean Blue (Logo)
    oceanBlue: '#006994',
    oceanBlueLight: '#00a8cc',
    
    // Neutral Colors
    white: '#ffffff',
    black: '#000000',
    gray50: '#f9fafb',
    gray100: '#f3f4f6',
    gray200: '#e5e7eb',
    gray300: '#d1d5db',
    gray400: '#9ca3af',
    gray500: '#6b7280',
    gray600: '#4b5563',
    gray700: '#374151',
    gray800: '#1f2937',
    gray900: '#111827',
    
    // Semantic Colors
    success: '#52c41a',
    warning: '#faad14',
    error: '#ff4d4f',
    info: '#1890ff',
    
    // Text Colors
    textPrimary: '#000000',
    textSecondary: '#666666',
    textTertiary: '#999999',
    textWhite: '#ffffff',
    
    // Background Colors
    background: '#f5f5f5',
    backgroundWhite: '#ffffff',
    backgroundLight: '#f8f9fa',
    
    // Border Colors
    border: '#e8e8e8',
    borderLight: '#f0f0f0',
    borderDark: '#d9d9d9',
    
    // Christmas Theme
    christmasRed: '#dc2626',
    christmasRedLight: '#ef4444',
    christmasWhite: '#ffffff',
    
    // Gradients
    gradientPrimary: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
    gradientSecondary: 'linear-gradient(135deg, #1890ff 0%, #40a9ff 100%)',
    gradientOcean: 'linear-gradient(135deg, #006994 0%, #00a8cc 50%, #006994 100%)',
    gradientPurple: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    gradientWhiteRed: 'linear-gradient(135deg, #ffffff 0%, #fee2e2 100%)',
  },
  
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    xxl: '24px',
    xxxl: '32px',
    huge: '40px',
    massive: '48px',
    giant: '60px',
    enormous: '80px',
    colossal: '100px',
  },
  
  borderRadius: {
    small: '4px',
    medium: '6px',
    large: '8px',
    xl: '12px',
    xxl: '16px',
    round: '20px',
    circle: '50%',
  },
  
  fontSize: {
    xs: '10px',
    sm: '12px',
    md: '14px',
    lg: '16px',
    xl: '18px',
    xxl: '20px',
    xxxl: '24px',
    huge: '32px',
    massive: '48px',
  },
  
  fontWeight: {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
  },
  
  shadows: {
    sm: '0 1px 3px rgba(0,0,0,0.1)',
    md: '0 2px 8px rgba(0,0,0,0.1)',
    lg: '0 4px 12px rgba(0,0,0,0.1)',
    xl: '0 8px 24px rgba(0,0,0,0.12)',
    xxl: '0 12px 32px rgba(0,0,0,0.15)',
    redGlow: '0 0 10px rgba(220, 38, 38, 0.5), 0 0 20px rgba(220, 38, 38, 0.3)',
    redGlowHover: '0 0 15px rgba(220, 38, 38, 0.7), 0 0 30px rgba(220, 38, 38, 0.5)',
    blueGlow: '0 4px 12px rgba(24, 144, 255, 0.3)',
  },
  
  breakpoints: {
    mobile: '768px',
    tablet: '1024px',
    desktop: '1200px',
  },
  
  zIndex: {
    base: 1,
    dropdown: 1000,
    sticky: 1010,
    fixed: 1020,
    modalBackdrop: 1030,
    modal: 1040,
    popover: 1050,
    tooltip: 1060,
    snow: 9998,
    max: 9999,
  },
  
  transitions: {
    fast: '0.15s ease',
    normal: '0.3s ease',
    slow: '0.5s ease',
  },
};

export default theme;























