import axios from 'axios';
import { API_BASE_URL } from '../config/api';
import apartmentService from './apartmentService';

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
}));

const mockGet = axios.get as jest.Mock;

describe('apartmentService user listings', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.setItem('seahome_token', 'test-token');
    mockGet.mockResolvedValue({ data: { success: true, data: [] } });
  });

  it('getMyLentApartmentsUsesAuthenticatedEndpoint', async () => {
    await apartmentService.getMyLentApartments();

    expect(mockGet).toHaveBeenCalledWith(
      `${API_BASE_URL}/apartments/my-lent`,
      { headers: { Authorization: 'Bearer test-token' } }
    );
  });
});
