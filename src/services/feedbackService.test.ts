import axios from 'axios';
import { API_BASE_URL } from '../config/api';
import feedbackService from './feedbackService';

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

const mockGet = axios.get as jest.Mock;
const mockPost = axios.post as jest.Mock;

describe('feedbackService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.setItem('seahome_token', 'test-token');
    localStorage.removeItem('seahome_feedback');
    mockPost.mockResolvedValue({
      data: {
        success: true,
        message: 'Feedback submitted',
        data: {
          _id: 'feedback-1',
          subject: 'App feedback',
          message: 'Please add dark mode.',
          category: 'suggestion',
          rating: 4.5,
          status: 'pending',
          createdAt: '2026-12-13T00:00:00.000Z',
        },
      },
    });
  });

  it('submitsFeedbackThroughApi', async () => {
    const feedback = {
      subject: 'App feedback',
      message: 'Please add dark mode.',
      category: 'suggestion' as const,
      rating: 4.5,
    };

    await feedbackService.submitFeedback(feedback);

    expect(mockPost).toHaveBeenCalledWith(
      `${API_BASE_URL}/feedback`,
      feedback,
      { headers: { 'Content-Type': 'application/json', Authorization: 'Bearer test-token' } }
    );
    expect(localStorage.getItem('seahome_feedback')).toBeNull();
  });

  it('loadsMyFeedbackFromTheAuthenticatedEndpoint', async () => {
    mockGet.mockResolvedValue({
      data: { success: true, data: [] },
    });

    await feedbackService.getMyFeedback();

    expect(mockGet).toHaveBeenCalledWith(
      `${API_BASE_URL}/feedback/my`,
      { headers: { 'Content-Type': 'application/json', Authorization: 'Bearer test-token' } }
    );
  });
});
