import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import './i18n/config';
import './utils/performance';

// Global error handler for script errors
window.addEventListener('error', (event) => {
  // Suppress Google Translate script errors
  if (event.filename && event.filename.includes('translate.google.com')) {
    event.preventDefault();
    console.warn('Google Translate script error suppressed:', event.message);
    return false;
  }
  // Suppress generic script errors that don't affect functionality
  if (event.message === 'Script error.' || event.message === 'Script error') {
    event.preventDefault();
    console.warn('Script error suppressed:', event.message);
    return false;
  }
}, true);

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  // Suppress Google Translate related rejections
  if (event.reason && typeof event.reason === 'string' && event.reason.includes('translate')) {
    event.preventDefault();
    console.warn('Google Translate promise rejection suppressed');
    return false;
  }
});

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
); 