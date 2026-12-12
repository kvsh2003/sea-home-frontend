import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CompanyRequestModal from '../components/user-dashboard/CompanyRequestModal';
import companyService from '../services/companyService';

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

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (_key: string, fallback: string) => fallback,
  }),
}));

const requestCompanyRole = companyService.requestCompanyRole as jest.Mock;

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

describe('company partnership application', () => {
  beforeEach(() => {
    jest.clearAllMocks();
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
});
