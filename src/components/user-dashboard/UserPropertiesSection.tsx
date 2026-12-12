import React, { FormEvent, useEffect, useState } from 'react';
import { Alert, Button, Card, Space, Tag } from 'antd';
import { useTranslation } from 'react-i18next';
import apartmentService, {
  Apartment,
  ApartmentData,
  ApartmentUpdateData,
} from '../../services/apartmentService';

type ListingFormValues = Omit<ApartmentData, 'images'>;

const emptyListing: ListingFormValues = {
  title: '',
  type: 'apartment',
  description: '',
  rent: 0,
  area: 0,
  layout: '',
  bedrooms: 0,
  availableFrom: '',
  propertyAddress: '',
  furnished: false,
  visaFriendly: false,
  petFriendly: false,
  noGuarantor: false,
  location: '',
};

const statusLabels: Record<Apartment['status'], string> = {
  applied: 'Awaiting review',
  active: 'Approved',
  rejected: 'Rejected',
  sold: 'Sold',
};

const statusColors: Record<Apartment['status'], string> = {
  applied: 'gold',
  active: 'green',
  rejected: 'red',
  sold: 'default',
};

const UserPropertiesSection: React.FC = () => {
  const { t } = useTranslation();
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [mutationError, setMutationError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingApartment, setEditingApartment] = useState<Apartment | null>(null);
  const [viewingApartment, setViewingApartment] = useState<Apartment | null>(null);
  const [formValues, setFormValues] = useState<ListingFormValues>(emptyListing);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);

  const text = (key: string, fallback: string) =>
    t(`userDashboard.propertyListings.${key}`, fallback);

  const loadApartments = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const response = await apartmentService.getMyLentApartments();
      if (!response?.success || !Array.isArray(response.data)) {
        throw new Error('Invalid apartment response');
      }
      setApartments(response.data);
    } catch (error) {
      console.error('Unable to load user apartments:', error);
      setLoadError(text('loadError', 'Properties could not be loaded'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadApartments();
  }, []);

  const openCreateForm = () => {
    setEditingApartment(null);
    setFormValues(emptyListing);
    setSelectedImages([]);
    setMutationError('');
    setFormOpen(true);
  };

  const openEditForm = (apartment: Apartment) => {
    setEditingApartment(apartment);
    setFormValues({
      ...emptyListing,
      title: apartment.title,
      type: apartment.type,
      description: apartment.description,
      rent: apartment.rent,
      area: apartment.area,
      layout: apartment.layout,
      bedrooms: apartment.bedrooms,
      availableFrom: apartment.availableFrom,
      propertyAddress: apartment.propertyAddress,
      furnished: apartment.furnished,
      visaFriendly: apartment.visaFriendly,
      petFriendly: apartment.petFriendly,
      noGuarantor: apartment.noGuarantor,
      location: apartment.location,
    });
    setSelectedImages([]);
    setMutationError('');
    setFormOpen(true);
  };

  const setField = <K extends keyof ListingFormValues>(
    key: K,
    value: ListingFormValues[K]
  ) => {
    setFormValues(current => ({ ...current, [key]: value }));
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    const existingCount = editingApartment?.images.length ?? 0;
    if (existingCount + files.length > 15) {
      setMutationError(text('imageLimit', 'A property can have no more than 15 images'));
      event.currentTarget.value = '';
      return;
    }
    setMutationError('');
    setSelectedImages(files);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMutationError('');
    const currentImageCount = editingApartment?.images.length ?? 0;
    if (selectedImages.length + currentImageCount > 15) {
      setMutationError(text('imageLimit', 'A property can have no more than 15 images'));
      return;
    }
    if (!editingApartment && selectedImages.length === 0) {
      setMutationError(text('imageRequired', 'Upload at least one property image'));
      return;
    }

    setSaving(true);
    try {
      if (editingApartment) {
        let images = editingApartment.images;
        if (selectedImages.length > 0) {
          const uploadResponse = await apartmentService.uploadApartmentImages(
            editingApartment._id,
            selectedImages
          );
          if (!uploadResponse?.success || !Array.isArray(uploadResponse.data)) {
            throw new Error('Image upload failed');
          }
          images = [...images, ...uploadResponse.data];
        }

        const updateData: ApartmentUpdateData = { ...formValues, images };
        const response = await apartmentService.updateApartment(
          editingApartment._id,
          updateData
        );
        if (!response?.success) {
          throw new Error('Apartment update failed');
        }
      } else {
        const response = await apartmentService.createApartment({
          ...formValues,
          images: selectedImages,
        });
        if (!response?.success) {
          throw new Error('Apartment creation failed');
        }
      }

      setFormOpen(false);
      setEditingApartment(null);
      await loadApartments();
    } catch (error) {
      console.error('Unable to save user apartment:', error);
      setMutationError(text('saveError', 'Property could not be saved'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (apartment: Apartment) => {
    if (!window.confirm(text('confirmDelete', 'Delete this property?'))) {
      return;
    }

    setMutationError('');
    try {
      const response = await apartmentService.deleteApartment(apartment._id);
      if (!response?.success) {
        throw new Error('Apartment deletion failed');
      }
      await loadApartments();
    } catch (error) {
      console.error('Unable to delete user apartment:', error);
      setMutationError(text('deleteError', 'Property could not be deleted'));
    }
  };

  return (
    <section aria-label={text('sectionTitle', 'My properties')}>
      <Card
        title={text('sectionTitle', 'My properties')}
        extra={
          <Button type="primary" onClick={openCreateForm}>
            {text('addProperty', 'Add property')}
          </Button>
        }
      >
        {loadError && <Alert type="error" showIcon message={loadError} />}
        {mutationError && !formOpen && (
          <Alert type="error" showIcon message={mutationError} style={{ marginBottom: 16 }} />
        )}
        {loading ? (
          <p role="status">{text('loading', 'Loading properties...')}</p>
        ) : apartments.length === 0 ? (
          <p>{text('empty', 'No properties yet')}</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>{text('property', 'Property')}</th>
                <th>{text('type', 'Type')}</th>
                <th>{text('location', 'Location')}</th>
                <th>{text('rent', 'Monthly rent')}</th>
                <th>{text('status', 'Status')}</th>
                <th>{text('actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {apartments.map(apartment => (
                <tr key={apartment._id}>
                  <td>
                    <strong>{apartment.title}</strong>
                    <div>{apartment.propertyAddress}</div>
                  </td>
                  <td>{apartment.type}</td>
                  <td>{apartment.location}</td>
                  <td>¥{apartment.rent.toLocaleString()}</td>
                  <td>
                    <Tag color={statusColors[apartment.status]}>
                      {text(`statusLabels.${apartment.status}`, statusLabels[apartment.status])}
                    </Tag>
                  </td>
                  <td>
                    <Space wrap>
                      <Button onClick={() => setViewingApartment(apartment)}>
                        {text('view', 'View')}
                      </Button>
                      <Button onClick={() => openEditForm(apartment)}>
                        {text('edit', 'Edit')}
                      </Button>
                      <Button danger onClick={() => void handleDelete(apartment)}>
                        {text('delete', 'Delete')}
                      </Button>
                    </Space>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {formOpen && (
        <Card
          title={editingApartment ? text('editTitle', 'Edit property') : text('createTitle', 'Add property')}
          style={{ marginTop: 16 }}
        >
          {mutationError && (
            <Alert
              type="error"
              showIcon
              message={mutationError}
              style={{ marginBottom: 16 }}
            />
          )}
          {editingApartment && (
            <p>
              {text('existingImages', 'Existing images')}: {editingApartment.images.length}
            </p>
          )}
          <form onSubmit={handleSave}>
            <label htmlFor="property-title">{text('titleField', 'Title')}</label>
            <input
              id="property-title"
              required
              value={formValues.title}
              onChange={event => setField('title', event.currentTarget.value)}
            />

            <label htmlFor="property-type">{text('typeField', 'Type')}</label>
            <select
              id="property-type"
              value={formValues.type}
              onChange={event => setField('type', event.currentTarget.value)}
            >
              <option value="apartment">Apartment</option>
              <option value="house">House</option>
              <option value="condo">Condo</option>
              <option value="villa">Villa</option>
            </select>

            <label htmlFor="property-description">{text('descriptionField', 'Description')}</label>
            <textarea
              id="property-description"
              required
              value={formValues.description}
              onChange={event => setField('description', event.currentTarget.value)}
            />

            <label htmlFor="property-rent">{text('rentField', 'Rent')}</label>
            <input
              id="property-rent"
              type="number"
              min="1"
              required
              value={formValues.rent || ''}
              onChange={event => setField('rent', Number(event.currentTarget.value))}
            />

            <label htmlFor="property-layout">{text('layoutField', 'Layout')}</label>
            <input
              id="property-layout"
              required
              value={formValues.layout}
              onChange={event => setField('layout', event.currentTarget.value)}
            />

            <label htmlFor="property-bedrooms">{text('bedroomsField', 'Bedrooms')}</label>
            <input
              id="property-bedrooms"
              type="number"
              min="0"
              required
              value={formValues.bedrooms}
              onChange={event => setField('bedrooms', Number(event.currentTarget.value))}
            />

            <label htmlFor="property-area">{text('areaField', 'Area')}</label>
            <input
              id="property-area"
              type="number"
              min="1"
              required
              value={formValues.area || ''}
              onChange={event => setField('area', Number(event.currentTarget.value))}
            />

            <label htmlFor="property-available-from">{text('availableFromField', 'Available from')}</label>
            <input
              id="property-available-from"
              type="date"
              required
              value={String(formValues.availableFrom).slice(0, 10)}
              onChange={event => setField('availableFrom', event.currentTarget.value)}
            />

            <label htmlFor="property-address">{text('addressField', 'Property address')}</label>
            <input
              id="property-address"
              required
              value={formValues.propertyAddress}
              onChange={event => setField('propertyAddress', event.currentTarget.value)}
            />

            <label htmlFor="property-location">{text('locationField', 'Location')}</label>
            <input
              id="property-location"
              required
              value={formValues.location}
              onChange={event => setField('location', event.currentTarget.value)}
            />

            {([
              ['furnished', 'Furnished'],
              ['visaFriendly', 'Visa friendly'],
              ['petFriendly', 'Pet friendly'],
              ['noGuarantor', 'No guarantor'],
            ] as const).map(([field, label]) => (
              <label key={field}>
                <input
                  type="checkbox"
                  checked={formValues[field]}
                  onChange={event => setField(field, event.currentTarget.checked)}
                />
                {text(field, label)}
              </label>
            ))}

            <label htmlFor="property-images">
              {editingApartment
                ? text('additionalImages', 'Additional property images')
                : text('images', 'Property images')}
            </label>
            <input
              id="property-images"
              type="file"
              accept="image/*"
              multiple
              required={!editingApartment}
              onChange={handleImageChange}
            />
            <p>
              {text('imageCount', 'Selected images')}: {selectedImages.length}
              {editingApartment ? ` / ${15 - editingApartment.images.length} available` : ' / 15'}
            </p>

            <Space>
              <Button type="primary" htmlType="submit" loading={saving}>
                {editingApartment ? text('saveProperty', 'Save property') : text('createProperty', 'Create property')}
              </Button>
              <Button
                htmlType="button"
                onClick={() => {
                  setFormOpen(false);
                  setEditingApartment(null);
                  setMutationError('');
                }}
              >
                {text('cancel', 'Cancel')}
              </Button>
            </Space>
          </form>
        </Card>
      )}

      {viewingApartment && (
        <Card
          title={viewingApartment.title}
          style={{ marginTop: 16 }}
          extra={
            <Button onClick={() => setViewingApartment(null)}>
              {text('close', 'Close')}
            </Button>
          }
        >
          <p>{viewingApartment.description}</p>
          <p>{viewingApartment.propertyAddress}</p>
          <p>{viewingApartment.location}</p>
          <p>¥{viewingApartment.rent.toLocaleString()}</p>
          <Tag color={statusColors[viewingApartment.status]}>
            {text(`statusLabels.${viewingApartment.status}`, statusLabels[viewingApartment.status])}
          </Tag>
          {viewingApartment.images.map(image => (
            <img
              key={image}
              src={image}
              alt={viewingApartment.title}
              style={{ maxWidth: 160, margin: 8 }}
            />
          ))}
        </Card>
      )}
    </section>
  );
};

export default UserPropertiesSection;
