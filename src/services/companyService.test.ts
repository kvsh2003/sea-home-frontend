import { API_BASE_URL } from '../config/api';
import companyService, { CompanyRequestInput } from './companyService';

describe('companyService partnership requests', () => {
  const originalFetch = global.fetch;
  const input: CompanyRequestInput = {
    companyName: 'Example Realty',
    businessType: 'real_estate',
    contactPerson: 'Aiko Tanaka',
    phoneNumber: '080-1234-5678',
    email: 'aiko@example.com',
    address: '1 Test Street, Tokyo',
    yearsInBusiness: '5',
    numberOfProperties: '50',
    motivation: 'Help renters find homes.',
    additionalInfo: 'Open on weekdays.',
  };

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('submitsCompanyRequestWithBackendFieldNames', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        message: 'Company profile submitted for approval',
        data: { _id: 'company-1', name: 'Example Realty', status: 'pending' },
      }),
    });
    global.fetch = fetchMock as jest.Mock;
    localStorage.setItem('seahome_token', 'test-token');

    await companyService.requestCompanyRole(input);

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_BASE_URL}/companies/request`,
      expect.objectContaining({ method: 'POST' })
    );
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual(
      expect.objectContaining({
        name: 'Example Realty',
        phone: '080-1234-5678',
        businessType: 'real_estate',
        contactPerson: 'Aiko Tanaka',
        yearsInBusiness: 5,
        numberOfProperties: '50',
      })
    );
  });

  it('returnsTheBackendDuplicateApplicationMessage', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({
        success: false,
        message: 'Your company application is already pending review.',
      }),
    });
    global.fetch = fetchMock as jest.Mock;

    await expect(companyService.requestCompanyRole(input)).resolves.toEqual({
      success: false,
      message: 'Your company application is already pending review.',
    });
  });
});
