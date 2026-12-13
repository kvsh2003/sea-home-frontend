import axios from 'axios';
import { API_BASE_URL } from '../config/api';
import { furnitureVendorService } from './furnitureVendorService';


jest.mock('axios', () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
    create: jest.fn(),
  },
}));


const mockPost = axios.post as jest.Mock;

describe('furnitureVendorService registration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPost.mockResolvedValue({ data: { success: true } });
  });

  it('sends the contact name and required structured business details', async () => {
    const registration = {
      companyName: 'Sample Furniture',
      contactPerson: 'Sample Owner',
      businessLicense: 'LOCAL-LICENSE-001',
      email: 'vendor@example.test',
      password: 'local-test-password',
      phone: '+81-90-0000-0000',
      address: {
        street: '1 Sample Street',
        city: 'Tokyo',
        state: 'Tokyo',
        zipCode: '100-0001',
        country: 'Japan',
      },
    };

    await furnitureVendorService.register(registration);

    expect(mockPost).toHaveBeenCalledWith(
      `${API_BASE_URL}/furniture-vendors/register`,
      {
        ...registration,
        name: registration.contactPerson,
      }
    );
  });
});
