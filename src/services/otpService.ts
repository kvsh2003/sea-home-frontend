import axios from 'axios';
import { API_BASE_URL } from '../config/api';

// Backend contract:
// Verify: POST `${API_BASE_URL}/auth/verify-otp` with { email, otp }
// Resend: POST `${API_BASE_URL}/auth/resend-otp` with { email }

class OtpService {
	async sendOtp(email: string) {
		const response = await axios.post(`${API_BASE_URL}/auth/resend-otp`, { email });
		return response.data;
	}

	async verifyOtp(email: string, code: string) {
		const response = await axios.post(`${API_BASE_URL}/auth/verify-otp`, { email, otp: code });
		return response.data;
	}
}

const otpService = new OtpService();
export default otpService;


