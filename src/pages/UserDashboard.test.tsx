import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CompanyRequestModal from '../components/user-dashboard/CompanyRequestModal';
import FeedbackRequestModal from '../components/user-dashboard/FeedbackRequestModal';
import companyService from '../services/companyService';
import feedbackService from '../services/feedbackService';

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

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (_key: string, fallback: string) => fallback,
  }),
}));

const requestCompanyRole = companyService.requestCompanyRole as jest.Mock;
const submitFeedback = feedbackService.submitFeedback as jest.Mock;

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
});
