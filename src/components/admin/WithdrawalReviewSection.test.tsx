import React from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import WithdrawalReviewSection from './WithdrawalReviewSection';
import withdrawalService from '../../services/withdrawalService';

jest.mock('../../services/withdrawalService', () => ({
  __esModule: true,
  default: {
    createRequest: jest.fn(),
    getMyRequests: jest.fn(),
    getAdminRequests: jest.fn(),
    reviewRequest: jest.fn(),
  },
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const getAdminRequests = withdrawalService.getAdminRequests as jest.Mock;
const reviewRequest = withdrawalService.reviewRequest as jest.Mock;

const requests = [
  {
    _id: 'withdrawal-pending',
    user: { _id: 'user-1', name: 'Aiko Tanaka', email: 'aiko@example.com' },
    amount: 5000,
    method: 'bank' as const,
    accountDetails: 'JP Bank account 1234',
    status: 'pending' as const,
    createdAt: '2026-12-13T00:00:00.000Z',
  },
  {
    _id: 'withdrawal-approved',
    user: { _id: 'user-2', name: 'Ken Sato', email: 'ken@example.com' },
    amount: 12000,
    method: 'paypal' as const,
    accountDetails: 'ken@example.com',
    status: 'approved' as const,
    createdAt: '2026-12-12T00:00:00.000Z',
  },
];

beforeAll(() => {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    }) as MediaQueryList;
});

describe('WithdrawalReviewSection', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getAdminRequests.mockResolvedValue(requests);
  });

  it('adminReviewShowsOnlyAllowedActions', async () => {
    reviewRequest.mockResolvedValue({ ...requests[0], status: 'approved' });
    render(<WithdrawalReviewSection />);

    const pendingRow = await screen.findByRole('row', { name: /Aiko Tanaka/ });
    const approvedRow = screen.getByRole('row', { name: /Ken Sato/ });

    expect(within(pendingRow).getByText('JP Bank account 1234')).toBeInTheDocument();
    expect(within(pendingRow).getByRole('button', { name: 'Approve' })).toBeEnabled();
    expect(within(pendingRow).getByRole('button', { name: 'Reject' })).toBeEnabled();
    expect(
      within(pendingRow).queryByRole('button', { name: 'Mark completed' })
    ).not.toBeInTheDocument();
    expect(within(approvedRow).getByRole('button', { name: 'Mark completed' })).toBeEnabled();
    expect(within(approvedRow).queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument();
    expect(within(approvedRow).queryByRole('button', { name: 'Reject' })).not.toBeInTheDocument();

    fireEvent.click(within(pendingRow).getByRole('button', { name: 'Approve' }));

    await waitFor(() => {
      expect(reviewRequest).toHaveBeenCalledWith('withdrawal-pending', 'approved');
      expect(getAdminRequests).toHaveBeenCalledTimes(2);
    });
  });
});
