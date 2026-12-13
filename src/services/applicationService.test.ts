import apiService from './applicationService';


jest.mock('axios', () => {
  const api = {
    get: jest.fn(),
    post: jest.fn(),
    interceptors: { request: { use: jest.fn() } },
  };
  return {
    __esModule: true,
    default: { create: jest.fn(() => api) },
  };
});


const mockApi = jest.requireMock('axios').default.create.mock.results[0].value;

describe('applicationService legacy application lookups', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockApi.get.mockResolvedValue({ data: { data: [] } });
  });

  it('lists only the company applications from the apartment-applications API', async () => {
    await apiService.getApplyApartments();

    expect(mockApi.get).toHaveBeenCalledWith('/apartment-applications/company');
  });

  it('loads one application from the apartment-applications API', async () => {
    await apiService.getApplicationById('application-1');

    expect(mockApi.get).toHaveBeenCalledWith('/apartment-applications/application-1');
  });
});
