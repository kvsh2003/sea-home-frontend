import { getApiUrl, getAuthToken } from '../config/environment';

// Helper function to construct API URLs
export const buildApiUrl = (endpoint: string): string => {
  return getApiUrl(endpoint);
};

// Helper function to get auth headers
export const getAuthHeaders = (): Record<string, string> => {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Helper function to get auth headers with content type
export const getAuthHeadersWithContentType = (contentType: string = 'application/json'): Record<string, string> => {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': contentType,
  };
  
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  
  return headers;
};

// Helper function for API requests
export const apiRequest = async (
  endpoint: string, 
  options: RequestInit = {}
): Promise<Response> => {
  const url = buildApiUrl(endpoint);
  const headers = getAuthHeadersWithContentType();
  
  const config: RequestInit = {
    ...options,
    headers: {
      ...headers,
      ...options.headers,
    },
  };
  
  return fetch(url, config);
};

// Helper function for GET requests
export const apiGet = async (endpoint: string): Promise<Response> => {
  return apiRequest(endpoint, { method: 'GET' });
};

// Helper function for POST requests
export const apiPost = async (endpoint: string, data?: any): Promise<Response> => {
  return apiRequest(endpoint, {
    method: 'POST',
    body: data ? JSON.stringify(data) : undefined,
  });
};

// Helper function for PUT requests
export const apiPut = async (endpoint: string, data?: any): Promise<Response> => {
  return apiRequest(endpoint, {
    method: 'PUT',
    body: data ? JSON.stringify(data) : undefined,
  });
};

// Helper function for DELETE requests
export const apiDelete = async (endpoint: string): Promise<Response> => {
  return apiRequest(endpoint, { method: 'DELETE' });
};

// Helper function for PATCH requests
export const apiPatch = async (endpoint: string, data?: any): Promise<Response> => {
  return apiRequest(endpoint, {
    method: 'PATCH',
    body: data ? JSON.stringify(data) : undefined,
  });
};

// Helper function to handle API responses
export const handleApiResponse = async (response: Response): Promise<any> => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
  }
  
  return response.json();
};

// Helper function for complete API calls with error handling
export const apiCall = async <T = any>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
  endpoint: string,
  data?: any
): Promise<T> => {
  try {
    let response: Response;
    
    switch (method) {
      case 'GET':
        response = await apiGet(endpoint);
        break;
      case 'POST':
        response = await apiPost(endpoint, data);
        break;
      case 'PUT':
        response = await apiPut(endpoint, data);
        break;
      case 'DELETE':
        response = await apiDelete(endpoint);
        break;
      case 'PATCH':
        response = await apiPatch(endpoint, data);
        break;
      default:
        throw new Error(`Unsupported HTTP method: ${method}`);
    }
    
    return await handleApiResponse(response);
  } catch (error) {
    console.error(`API call failed (${method} ${endpoint}):`, error);
    throw error;
  }
};
