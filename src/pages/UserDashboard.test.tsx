import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CompanyRequestModal from '../components/user-dashboard/CompanyRequestModal';
import FeedbackRequestModal from '../components/user-dashboard/FeedbackRequestModal';
import WithdrawalRequestModal from '../components/user-dashboard/WithdrawalRequestModal';
import companyService from '../services/companyService';
import feedbackService from '../services/feedbackService';
import withdrawalService from '../services/withdrawalService';

jest.mock('antd', () => {
  const actual = jest.requireActual('antd');
  return {
    ...actual,
    Modal: ({ open, title, children, onCancel }: any) =>
      open ? (
        <div role="dialog" aria-label={title} onKeyDown={event => {
          if (event.key === 'Escape') onCancel?.();
        }}>
          {children}
        </div>
      ) : null,
  };
});

jest.mock('../services/companyService', () => ({
  __esModule: true,
  default: { requestCompanyRole: jest.fn() },
}));

jest.mock('../services/feedbackService', () => ({
  __esModule: true,
  default: {
    submitFeedback: jest.fn(),
    getMyFeedback: jest.fn(),
  },
}));

jest.mock('../services/withdrawalService', () => ({
  __esModule: true,
  default: {
    createRequest: jest.fn(),
    getMyRequests: jest.fn(),
    getAdminRequests: jest.fn(),
    reviewRequest: jest.fn(),
  },
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (_key: string, fallback: string) => fallback,
  }),
}));

const requestCompanyRole = companyService.requestCompanyRole as jest.Mock;
const submitFeedback = feedbackService.submitFeedback as jest.Mock;
const createWithdrawalRequest = withdrawalService.createRequest as jest.Mock;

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

const fillCompanyForm = () => {
  fireEvent.change(screen.getByLabelText('Company name'), {
    target: { value: 'Example Realty' },
  });
  fireEvent.change(screen.getByLabelText('Business type'), {
    target: { value: 'real_estate' },
  });
  fireEvent.change(screen.getByLabelText('Contact person'), {
    target: { value: 'Aiko Tanaka' },
  });
  fireEvent.change(screen.getByLabelText('Phone number'), {
    target: { value: '080-1234-5678' },
  });
  fireEvent.change(screen.getByLabelText('Email address'), {
    target: { value: 'aiko@example.com' },
  });
  fireEvent.change(screen.getByLabelText('Company address'), {
    target: { value: '1 Test Street, Tokyo' },
  });
  fireEvent.change(screen.getByLabelText('Years in business'), {
    target: { value: '5' },
  });
  fireEvent.change(screen.getByLabelText('Number of properties'), {
    target: { value: '50' },
  });
  fireEvent.change(screen.getByLabelText('Motivation'), {
    target: { value: 'Help renters find homes.' },
  });
};

const fillFeedbackForm = () => {
  fireEvent.change(screen.getByLabelText('Subject'), {
    target: { value: 'App feedback' },
  });
  fireEvent.change(screen.getByLabelText('Category'), {
    target: { value: 'suggestion' },
  });
  fireEvent.change(screen.getByLabelText('Message'), {
    target: { value: 'Please add dark mode.' },
  });
};

const fillWithdrawalForm = () => {
  fireEvent.change(screen.getByLabelText('Withdrawal amount'), {
    target: { value: '5000' },
  });
  fireEvent.change(screen.getByLabelText('Payment method'), {
    target: { value: 'bank' },
  });
  fireEvent.change(screen.getByLabelText('Account details'), {
    target: { value: 'Test account 1234' },
  });
};

describe('company partnership application', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.removeItem('seahome_feedback');
  });

  it('keepsCompanyFormOpenWhenRequestFails', async () => {
    requestCompanyRole.mockResolvedValue({
      success: false,
      message: 'Your company application is already pending review.',
    });
    const onClose = jest.fn();
    render(<CompanyRequestModal open onClose={onClose} />);

    fillCompanyForm();
    fireEvent.click(screen.getByRole('button', { name: 'Submit application' }));

    expect(
      await screen.findByText('Your company application is already pending review.')
    ).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    await waitFor(() => expect(requestCompanyRole).toHaveBeenCalled());
  });

  it('keepsFeedbackFormOpenWhenApiFails', async () => {
    submitFeedback.mockResolvedValue({
      success: false,
      message: 'Feedback could not be saved',
    });
    const onClose = jest.fn();
    render(
      <FeedbackRequestModal
        open
        onClose={onClose}
        onSubmitted={jest.fn()}
      />
    );

    fillFeedbackForm();
    fireEvent.click(screen.getByRole('button', { name: 'Submit feedback' }));

    expect(await screen.findByText('Feedback could not be saved')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Subject')).toHaveValue('App feedback');
    expect(screen.getByLabelText('Category')).toHaveValue('suggestion');
    expect(screen.getByLabelText('Message')).toHaveValue('Please add dark mode.');
    expect(localStorage.getItem('seahome_feedback')).toBeNull();
  });

  it('submitsFeedbackAndRefreshesHistoryAfterSuccess', async () => {
    submitFeedback.mockResolvedValue({
      success: true,
      message: 'Feedback submitted',
    });
    const onClose = jest.fn();
    const onSubmitted = jest.fn();
    render(
      <FeedbackRequestModal
        open
        onClose={onClose}
        onSubmitted={onSubmitted}
      />
    );

    fillFeedbackForm();
    fireEvent.click(screen.getByRole('button', { name: 'Submit feedback' }));

    await waitFor(() => {
      expect(submitFeedback).toHaveBeenCalledWith({
        subject: 'App feedback',
        category: 'suggestion',
        message: 'Please add dark mode.',
      });
      expect(onClose).toHaveBeenCalled();
      expect(onSubmitted).toHaveBeenCalled();
    });
  });

  it('createsAndReloadsPendingWithdrawalWhenEarningsAreEmpty', async () => {
    createWithdrawalRequest.mockResolvedValue({
      _id: 'withdrawal-1',
      amount: 5000,
      method: 'bank',
      status: 'pending',
      accountDetails: 'Test account 1234',
      createdAt: '2026-12-13T00:00:00.000Z',
    });
    const onClose = jest.fn();
    const onSubmitted = jest.fn();
    render(
      <WithdrawalRequestModal
        open
        onClose={onClose}
        onSubmitted={onSubmitted}
      />
    );

    expect(screen.getByText(/subject to admin verification and approval/i)).toBeInTheDocument();
    expect(screen.queryByText(/available balance/i)).not.toBeInTheDocument();
    fillWithdrawalForm();
    fireEvent.click(screen.getByRole('button', { name: 'Submit withdrawal request' }));

    await waitFor(() => {
      expect(createWithdrawalRequest).toHaveBeenCalledWith({
        amount: 5000,
        method: 'bank',
        accountDetails: 'Test account 1234',
      });
      expect(onClose).toHaveBeenCalled();
      expect(onSubmitted).toHaveBeenCalled();
    });
  });

  it('keepsWithdrawalDialogOpenOnApiFailure', async () => {
    createWithdrawalRequest.mockRejectedValue(
      new Error('You already have a pending or approved withdrawal request')
    );
    const onClose = jest.fn();
    render(
      <WithdrawalRequestModal
        open
        onClose={onClose}
        onSubmitted={jest.fn()}
      />
    );

    fillWithdrawalForm();
    fireEvent.click(screen.getByRole('button', { name: 'Submit withdrawal request' }));

    expect(
      await screen.findByText('You already have a pending or approved withdrawal request')
    ).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Account details')).toHaveValue('Test account 1234');
  });
});
