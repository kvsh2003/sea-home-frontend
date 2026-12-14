import axios from 'axios';
import { API_BASE_URL } from '../config/api';
import frontendMailService from './frontendMailService';

// Backend contract:
// Verify: POST `${API_BASE_URL}/auth/verify-otp` with { email, otp }
// Resend: POST `${API_BASE_URL}/auth/resend-otp` with { email }

class OtpService {
  async sendOtp(email: string) {
    const response = await axios.post(`${API_BASE_URL}/auth/resend-otp`, { email });
    const data = response.data;
    if (data?.emailPayload?.otp) {
      const mailResult = await frontendMailService.sendOtpEmail({
        to: data.emailPayload.to || email,
        userName: data.emailPayload.userName,
        otp: data.emailPayload.otp,
      });
      data.emailSent = mailResult.success;
    }
    return data;
  }

  async verifyOtp(email: string, code: string) {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/verify-otp`, { email, otp: code });
      return response.data;
    } catch (err: any) {
      const payload = err?.response?.data?.emailPayload;
      if (payload?.otp) {
        const mailResult = await frontendMailService.sendOtpEmail({
          to: payload.to || email,
          userName: payload.userName,
          otp: payload.otp,
        });
        err.response.data.emailSent = mailResult.success;
      }
      throw err;
    }
  }
}

const otpService = new OtpService();
export default otpService;
