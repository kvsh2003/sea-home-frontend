import axios from 'axios';
import { API_BASE_URL } from '../config/api';
import { getAuthToken } from '../config/environment';

class PhoneVerificationService {
  async sendPhoneOtp(phone: string) {
    const token = getAuthToken();
    const response = await axios.post(
      `${API_BASE_URL}/auth/send-phone-otp`,
      { phone },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );
    return response.data;
  }

  async verifyPhoneOtp(otp: string) {
    const token = getAuthToken();
    const response = await axios.post(
      `${API_BASE_URL}/auth/verify-phone-otp`,
      { otp },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );
    return response.data;
  }
}

const phoneVerificationService = new PhoneVerificationService();
export default phoneVerificationService;












