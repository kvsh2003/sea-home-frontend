import axios from 'axios';
import { API_BASE_URL } from '../config/api';
import inquiryService from './inquiryService';


jest.mock('axios', () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
    put: jest.fn(),
  },
}));


const mockPost = axios.post as jest.Mock;
const mockPut = axios.put as jest.Mock;

describe('inquiryService mutations', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.setItem('seahome_token', 'test-token');
    mockPost.mockResolvedValue({ data: { success: true } });
    mockPut.mockResolvedValue({ data: { success: true } });
  });

  it('sends replies to the implemented reply endpoint', async () => {
    const reply = { reply: 'The unit is available.' };

    await inquiryService.replyToInquiry('inquiry-1', reply);

    expect(mockPost).toHaveBeenCalledWith(
      `${API_BASE_URL}/inquiries/inquiry-1/reply`,
      reply,
      { headers: { Authorization: 'Bearer test-token' } }
    );
  });

  it('updates inquiry status using the backend PUT method', async () => {
    await inquiryService.updateInquiryStatus('inquiry-1', 'replied');

    expect(mockPut).toHaveBeenCalledWith(
      `${API_BASE_URL}/inquiries/inquiry-1/status`,
      { status: 'replied' },
      { headers: { Authorization: 'Bearer test-token' } }
    );
  });
});
