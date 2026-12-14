import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import UserPropertiesSection from './UserPropertiesSection';
import apartmentService, { Apartment } from '../../services/apartmentService';

jest.mock('../../services/apartmentService', () => ({
  __esModule: true,
  default: {
    getMyLentApartments: jest.fn(),
    createApartment: jest.fn(),
    updateApartment: jest.fn(),
    uploadApartmentImages: jest.fn(),
    deleteApartment: jest.fn(),
  },
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (_key: string, fallback: string) => fallback,
  }),
}));

const mockService = apartmentService as jest.Mocked<typeof apartmentService>;

const listing: Apartment = {
  _id: 'apartment-1',
  title: 'Sample home',
  type: 'apartment',
  description: 'A sunny apartment near the station',
  rent: 120000,
  deposit: 0,
  keyMoney: 0,
  maintenanceFee: 0,
  area: 60,
  layout: '2LDK',
  bedrooms: 2,
  availableFrom: '2027-01-01',
  propertyAddress: '1 Test Street',
  furnished: false,
  visaFriendly: false,
  petFriendly: false,
  noGuarantor: false,
  isFeatured: false,
  location: 'Tokyo',
  images: ['existing.jpg'],
  amenities: [],
  rentItems: [],
  initialCostItems: [],
  company: 'user-1',
  status: 'applied',
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
};

const renderSection = () => render(<UserPropertiesSection />);

const fillListingForm = () => {
  fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'New home' } });
  fireEvent.change(screen.getByLabelText('Type'), { target: { value: 'apartment' } });
  fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'New listing details' } });
  fireEvent.change(screen.getByLabelText('Rent'), { target: { value: '150000' } });
  fireEvent.change(screen.getByLabelText('Layout'), { target: { value: '3LDK' } });
  fireEvent.change(screen.getByLabelText('Bedrooms'), { target: { value: '3' } });
  fireEvent.change(screen.getByLabelText('Area'), { target: { value: '75' } });
  fireEvent.change(screen.getByLabelText('Available from'), { target: { value: '2027-02-01' } });
  fireEvent.change(screen.getByLabelText('Property address'), { target: { value: '2 Test Street' } });
  fireEvent.change(screen.getByLabelText('Location'), { target: { value: 'Osaka' } });
  fireEvent.change(screen.getByLabelText('Property images'), {
    target: { files: [new File(['image'], 'home.jpg', { type: 'image/jpeg' })] },
  });
};

describe('UserPropertiesSection', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    mockService.getMyLentApartments.mockResolvedValue({
      success: true,
      data: [listing],
    } as any);
    mockService.createApartment.mockResolvedValue({ success: true } as any);
    mockService.updateApartment.mockResolvedValue({ success: true } as any);
    mockService.uploadApartmentImages.mockResolvedValue({
      success: true,
      data: ['added.jpg'],
    } as any);
    mockService.deleteApartment.mockResolvedValue({ success: true } as any);
  });

  it('rendersServerListingAndReviewStatus', async () => {
    renderSection();

    expect(await screen.findByText('Sample home')).toBeInTheDocument();
    expect(screen.getByText('Awaiting review')).toBeInTheDocument();
  });

  it('viewActionOpensListingDetails', async () => {
    renderSection();

    fireEvent.click(await screen.findByRole('button', { name: 'View' }));

    expect((await screen.findAllByText('A sunny apartment near the station')).length).toBeGreaterThanOrEqual(1);
  });

  it('submitsListingAndRefreshes', async () => {
    const newListing = { ...listing, _id: 'apartment-2', title: 'New home' };
    mockService.getMyLentApartments
      .mockResolvedValueOnce({ success: true, data: [] } as any)
      .mockResolvedValueOnce({ success: true, data: [newListing] } as any);
    renderSection();

    fireEvent.click(screen.getByRole('button', { name: 'Add property' }));
    fillListingForm();
    fireEvent.click(screen.getByRole('button', { name: 'Create property' }));

    await waitFor(() => expect(mockService.createApartment).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'New home',
        type: 'apartment',
        rent: 150000,
        bedrooms: 3,
        images: [expect.any(File)],
      })
    ));
    expect(await screen.findByText('New home')).toBeInTheDocument();
    expect(mockService.getMyLentApartments).toHaveBeenCalledTimes(2);
  });

  it('appendsUploadedImageUrlsOnEdit', async () => {
    renderSection();
    fireEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    const imageInput = screen.getByLabelText('Additional property images') as HTMLInputElement;
    const image = new File(['image'], 'added.jpg', { type: 'image/jpeg' });
    fireEvent.change(imageInput, { target: { files: [image] } });
    fireEvent.click(screen.getByRole('button', { name: 'Save property' }));

    await waitFor(() => expect(mockService.uploadApartmentImages).toHaveBeenCalledWith(
      'apartment-1',
      [image]
    ));
    await waitFor(() => expect(mockService.updateApartment).toHaveBeenCalledWith(
      'apartment-1',
      expect.objectContaining({ images: ['existing.jpg', 'added.jpg'] })
    ));
  });

  it('deleteActionSoftDeletesListing', async () => {
    jest.spyOn(window, 'confirm').mockReturnValue(true);
    mockService.getMyLentApartments
      .mockResolvedValueOnce({ success: true, data: [listing] } as any)
      .mockResolvedValueOnce({ success: true, data: [] } as any);
    renderSection();

    fireEvent.click(await screen.findByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(mockService.deleteApartment).toHaveBeenCalledWith('apartment-1'));
    await waitFor(() => expect(screen.queryByText('Sample home')).not.toBeInTheDocument());
  });

  it('omitsUnsupportedPropertyActions', async () => {
    renderSection();

    await screen.findByText('Sample home');
    expect(screen.queryByText('Analytics')).not.toBeInTheDocument();
    expect(screen.queryByText('Request maintenance')).not.toBeInTheDocument();
    expect(screen.queryByText('Documents')).not.toBeInTheDocument();
  });

  it('keepsFormOpenWhenMutationFails', async () => {
    mockService.getMyLentApartments.mockResolvedValueOnce({ success: true, data: [] } as any);
    mockService.createApartment.mockRejectedValue(new Error('server unavailable'));
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    renderSection();

    fireEvent.click(screen.getByRole('button', { name: 'Add property' }));
    fillListingForm();
    fireEvent.click(screen.getByRole('button', { name: 'Create property' }));

    expect(await screen.findByText('Property could not be saved')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create property' })).toBeInTheDocument();
    expect(screen.getByLabelText('Title')).toHaveValue('New home');
  });
});
