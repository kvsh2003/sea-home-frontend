import { API_BASE_URL } from '../config/api';

export const testApiConnection = async () => {
  try {
    console.log('🔍 Testing API connection to:', API_BASE_URL);
    
    const response = await fetch(`${API_BASE_URL}/api/health`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ API connection successful:', data);
      return { success: true, data };
    } else {
      console.log('❌ API connection failed:', response.status, response.statusText);
      return { success: false, error: response.statusText };
    }
  } catch (error) {
    console.error('❌ API connection error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
};

export const testAuthEndpoint = async () => {
  try {
    console.log('🔍 Testing auth endpoint at:', `${API_BASE_URL}/api/auth/login`);
    
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'testpassword'
      }),
    });

    console.log('📡 Auth endpoint response status:', response.status);
    
    if (response.status === 401) {
      console.log('✅ Auth endpoint is working (expected 401 for invalid credentials)');
      return { success: true, message: 'Auth endpoint responding correctly' };
    } else {
      console.log('⚠️ Unexpected response from auth endpoint:', response.status);
      return { success: false, error: `Unexpected status: ${response.status}` };
    }
  } catch (error) {
    console.error('❌ Auth endpoint error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
};
