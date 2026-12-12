import axios from 'axios';
import { API_BASE_URL } from '../config/api';
import withdrawalService from './withdrawalService';

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
  },
}));

const mockGet = axios.get as jest.Mock;
const mockPost = axios.post as jest.Mock;
const mockPatch = axios.patch as jest.Mock;
const headers = {
  headers: {
    'Content-Type': 'application/json',
    Authorization: 'Bearer test-token',
  },
};

describe('withdrawalService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.setItem('seahome_token', 'test-token');
  });

  it('createsWithdrawalRequestsThroughTheAuthenticatedApi', async () => {
    const request = {
      amount: 5000,
      method: 'bank' as const,
      accountDetails: 'Test account 1234',
    };
    const savedRequest = {
      _id: 'withdrawal-1',
      ...request,
      status: 'pending',
      createdAt: '2026-12-13T00:00:00.000Z',
    };
    mockPost.mockResolvedValue({ data: { success: true, data: savedRequest } });

    await withdrawalService.createRequest(request);

    expect(mockPost).toHaveBeenCalledWith(
      `${API_BASE_URL}/withdrawals`,
      request,
      headers
    );
  });

  it('loadsOnlyTheAuthenticatedUsersRequests', async () => {
    mockGet.mockResolvedValue({ data: { success: true, data: [] } });

    await withdrawalService.getMyRequests();

    expect(mockGet).toHaveBeenCalledWith(`${API_BASE_URL}/withdrawals/my`, headers);
  });

  it('loadsRequestsFromTheAdminQueue', async () => {
    mockGet.mockResolvedValue({ data: { success: true, data: [] } });

    await withdrawalService.getAdminRequests();

    expect(mockGet).toHaveBeenCalledWith(`${API_BASE_URL}/withdrawals/admin`, headers);
  });

  it('sendsTheRequestedReviewTransition', async () => {
    mockPatch.mockResolvedValue({
      data: { success: true, data: { _id: 'withdrawal-1', status: 'approved' } },
    });

    await withdrawalService.reviewRequest('withdrawal-1', 'approved');

    expect(mockPatch).toHaveBeenCalledWith(
      `${API_BASE_URL}/withdrawals/withdrawal-1/review`,
      { status: 'approved' },
      headers
    );
  });

  it('surfacesServerMessagesWhenARequestFails', async () => {
    mockPost.mockRejectedValue({
      response: { data: { message: 'A withdrawal is already awaiting review' } },
    });

    await expect(
      withdrawalService.createRequest({
        amount: 5000,
        method: 'bank',
        accountDetails: 'Test account 1234',
      })
    ).rejects.toThrow('A withdrawal is already awaiting review');
  });
});
