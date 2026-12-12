jest.mock('axios', () => ({
  __esModule: true,
  default: { create: jest.fn() }
}));

import { furnitureService } from './furnitureService';

const mockAxios = jest.requireMock('axios').default;
let mockGet: jest.Mock;

describe('furnitureService.getAllFurniture', () => {
  beforeEach(() => {
    mockGet = jest.fn();
    mockAxios.create.mockReturnValue({ get: mockGet });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('preserves pagination from the furniture response', async () => {
    const pagination = { current: 2, pageSize: 12, total: 25, pages: 3 };
    mockGet.mockResolvedValue({ data: { success: true, furniture: [], pagination } });

    const result = await furnitureService.getAllFurniture({ page: 2, limit: 12 });

    expect(result.pagination).toEqual(pagination);
  });

  it('derives pagination for an array response using the requested page and limit', async () => {
    const furniture = [{ _id: 'chair-1' }, { _id: 'table-1' }];
    mockGet.mockResolvedValue({ data: furniture });

    const result = await furnitureService.getAllFurniture({ page: 2, limit: 3 });

    expect(result).toEqual({
      furniture,
      success: true,
      pagination: { current: 2, pageSize: 3, total: 2, pages: 1 }
    });
  });

  it('derives default pagination when a furniture object omits metadata', async () => {
    const furniture = [{ _id: 'chair-1' }];
    mockGet.mockResolvedValue({ data: { success: true, furniture } });

    const result = await furnitureService.getAllFurniture();

    expect(result.pagination).toEqual({ current: 1, pageSize: 12, total: 1, pages: 1 });
  });

  it('preserves pagination on a nested data response', async () => {
    const pagination = { current: 3, pageSize: 5, total: 14, pages: 3 };
    mockGet.mockResolvedValue({ data: { data: [{ _id: 'chair-1' }], pagination } });

    const result = await furnitureService.getAllFurniture({ page: 3, limit: 5 });

    expect(result.pagination).toEqual(pagination);
  });

  it('includes pagination in the 503 fallback', async () => {
    const error = Object.assign(new Error('Service unavailable'), {
      response: { status: 503 }
    });
    mockGet.mockRejectedValue(error);

    const result = await furnitureService.getAllFurniture({ page: 2, limit: 5 });

    expect(result).toEqual({
      furniture: [],
      success: false,
      message: 'Service temporarily unavailable',
      pagination: { current: 2, pageSize: 5, total: 0, pages: 0 }
    });
  });
});
