import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Card, Form, Input, Modal, message, Spin } from 'antd';
import { switchSiteLanguage } from '../../utils/googleTranslate';
import {
  CameraOutlined,
  EditOutlined,
  LockOutlined,
  KeyOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  MailOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { API_BASE_URL } from '../../config/api';
import PasswordReset from '../auth/PasswordReset';

export interface AccountActivityEntry {
  id: string;
  email: string;
  action: string;
  detail: string;
  timestamp: string;
}

export interface UserProfileSettingsSectionProps {
  user: any;
  updateUser: (updated: any) => void;
  propertiesCount: number;
  bookingsCount: number;
  favoritesCount: number;
}

const getActivityStorageKey = (email?: string) =>
  `seahome_account_activity_${(email || 'unknown').toLowerCase()}`;

const UserProfileSettingsSection: React.FC<UserProfileSettingsSectionProps> = ({
  user,
  updateUser,
  propertiesCount,
  bookingsCount,
  favoritesCount,
}) => {
  const { i18n } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>(user?.avatar || user?.profileImage || '');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [editForm] = Form.useForm();

  const [changePwOpen, setChangePwOpen] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [pwForm] = Form.useForm();

  const [forgotPwOpen, setForgotPwOpen] = useState(false);
  const [activities, setActivities] = useState<AccountActivityEntry[]>([]);

  useEffect(() => {
    setAvatarPreview(user?.avatar || user?.profileImage || '');
  }, [user?.avatar, user?.profileImage]);

  // Load email-scoped account activities
  useEffect(() => {
    if (!user?.email) return;
    try {
      const raw = localStorage.getItem(getActivityStorageKey(user.email));
      const parsed: AccountActivityEntry[] = raw ? JSON.parse(raw) : [];
      if (parsed.length === 0) {
        const initial: AccountActivityEntry[] = [
          {
            id: `init-${Date.now()}`,
            email: user.email,
            action: 'Account Active',
            detail: `Signed in with ${user.email}`,
            timestamp: new Date().toISOString(),
          },
        ];
        localStorage.setItem(getActivityStorageKey(user.email), JSON.stringify(initial));
        setActivities(initial);
      } else {
        setActivities(parsed);
      }
    } catch {
      setActivities([]);
    }
  }, [user?.email]);

  const recordActivity = (action: string, detail: string) => {
    if (!user?.email) return;
    const entry: AccountActivityEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      email: user.email,
      action,
      detail,
      timestamp: new Date().toISOString(),
    };
    setActivities((prev) => {
      const next = [entry, ...prev].slice(0, 30);
      try {
        localStorage.setItem(getActivityStorageKey(user.email), JSON.stringify(next));
      } catch {
        // ignore storage quota
      }
      return next;
    });
  };

  // Cloudinary Avatar Upload
  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      message.error('Please select a JPG, PNG, WebP, or GIF image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      message.error('Image must be smaller than 5MB.');
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setAvatarPreview(localPreview);
    setUploadingAvatar(true);

    try {
      const token = localStorage.getItem('seahome_token');
      const userId = user?._id || user?.id || localStorage.getItem('seahome_user_id');
      const formData = new FormData();
      formData.append('avatar', file);

      const res = await fetch(`${API_BASE_URL}/users/${userId}/upload-avatar`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
      });
      const data = await res.json();

      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Avatar upload failed');
      }

      const uploadedUrl = data.data?.avatarUrl || data.data?.avatar;
      if (uploadedUrl) {
        setAvatarPreview(uploadedUrl);
        updateUser({ ...user, avatar: uploadedUrl, profileImage: uploadedUrl });
      }
      recordActivity('Profile Picture Updated', `Uploaded new profile image for ${user.email}`);
      message.success('Profile picture uploaded to Cloudinary!');
    } catch (err: any) {
      setAvatarPreview(user?.avatar || user?.profileImage || '');
      message.error(err?.message || 'Failed to upload profile picture');
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Edit Profile (PUT /api/users/profile)
  const openEditProfile = () => {
    editForm.setFieldsValue({
      name: user?.name || '',
      phone: user?.phone || '',
    });
    setEditModalOpen(true);
  };

  const handleSaveProfile = async (values: { name: string; phone?: string }) => {
    setSavingProfile(true);
    try {
      const token = localStorage.getItem('seahome_token');
      const res = await fetch(`${API_BASE_URL}/users/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name: values.name.trim(),
          phone: (values.phone || '').trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Failed to update profile');
      }

      const updated = data.data || { ...user, name: values.name.trim(), phone: (values.phone || '').trim() };
      updateUser(updated);
      recordActivity('Profile Updated', `Updated name/phone for ${user?.email}`);
      message.success('Profile updated successfully!');
      setEditModalOpen(false);
    } catch (err: any) {
      message.error(err?.message || 'Unable to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  // Change Password (POST /api/users/change-password)
  const handleChangePassword = async (values: { currentPassword: string; newPassword: string }) => {
    setSavingPw(true);
    try {
      const token = localStorage.getItem('seahome_token');
      const res = await fetch(`${API_BASE_URL}/users/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Failed to change password');
      }

      recordActivity('Password Changed', `Password updated for ${user?.email}`);
      message.success('Password changed successfully!');
      pwForm.resetFields();
      setChangePwOpen(false);
    } catch (err: any) {
      message.error(err?.message || 'Failed to change password');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Top Profile Banner & Cloudinary Avatar Uploader */}
      <Card>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
          }}
        >
          {/* Left: Creative Avatar Preview + Upload Trigger */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ position: 'relative', width: 92, height: 92, flexShrink: 0 }}>
              <div
                onClick={() => fileInputRef.current?.click()}
                style={{
                  width: 92,
                  height: 92,
                  borderRadius: 18,
                  overflow: 'hidden',
                  background: '#111827',
                  color: '#ffffff',
                  border: '2px solid #e5e7eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 30,
                  fontWeight: 600,
                  cursor: 'pointer',
                  position: 'relative',
                }}
              >
                {uploadingAvatar ? (
                  <Spin />
                ) : avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt={user?.name || 'Profile'}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  (user?.name?.charAt(0) || 'U').toUpperCase()
                )}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Upload profile image"
                style={{
                  position: 'absolute',
                  bottom: -6,
                  right: -6,
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: '#111827',
                  color: '#ffffff',
                  border: '2px solid #ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.16)',
                }}
              >
                <CameraOutlined style={{ fontSize: 13, color: '#ffffff' }} />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleAvatarFileChange}
                style={{ display: 'none' }}
              />
            </div>

            <div>
              <div style={{ fontSize: 20, fontWeight: 600, color: '#111827', letterSpacing: '-0.02em' }}>
                {user?.name || 'User'}
              </div>
              <div style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>
                {user?.email || 'No email'}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                style={{
                  marginTop: 10,
                  height: 30,
                  padding: '0 12px',
                  borderRadius: 8,
                  border: '1px solid #e5e7eb',
                  background: '#f9fafb',
                  color: '#111827',
                  fontSize: 12,
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                {uploadingAvatar ? 'Uploading...' : 'Change Profile Picture'}
              </button>
            </div>
          </div>

          {/* Right: Monochrome Stats Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(96px, 1fr))', gap: 12 }}>
            {[
              { label: 'Properties', value: propertiesCount },
              { label: 'Bookings', value: bookingsCount },
              { label: 'Favorites', value: favoritesCount },
            ].map((stat) => (
              <div
                key={stat.label}
                style={{
                  background: '#f9fafb',
                  border: '1px solid #eceef2',
                  borderRadius: 12,
                  padding: '12px 16px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 11.5, color: '#6b7280', fontWeight: 500 }}>{stat.label}</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: '#111827', marginTop: 4 }}>{stat.value}</div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Main 2-Column Settings Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 20 }}>
        {/* Left: Personal Information */}
        <Card
          title={<span style={{ fontSize: 15, fontWeight: 600, color: '#111827' }}>Personal Information</span>}
          extra={
            <Button icon={<EditOutlined />} onClick={openEditProfile}>
              Edit Profile
            </Button>
          }
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
            <div>
              <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>Full Name</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>{user?.name || 'Not set'}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>Role</div>
              <span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: 6, background: '#f3f4f6', color: '#111827', fontSize: 12, fontWeight: 600, textTransform: 'capitalize' }}>
                {user?.role || 'User'}
              </span>
            </div>
            <div>
              <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>Email Address</div>
              <div style={{ fontSize: 13.5, fontWeight: 500, color: '#111827', wordBreak: 'break-all' }}>{user?.email || 'Not set'}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>Verification Status</div>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '2px 10px', borderRadius: 6, background: '#111827', color: '#ffffff', fontSize: 12, fontWeight: 500 }}>
                <CheckCircleOutlined style={{ color: '#ffffff' }} /> Verified
              </span>
            </div>
            <div>
              <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>Phone</div>
              <div style={{ fontSize: 13.5, fontWeight: 500, color: '#111827' }}>{user?.phone || 'Not provided'}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>User ID</div>
              <code style={{ fontSize: 12, background: '#f3f4f6', padding: '3px 8px', borderRadius: 6, color: '#374151', wordBreak: 'break-all' }}>
                {user?._id || user?.id || 'N/A'}
              </code>
            </div>
          </div>
        </Card>

        {/* Right: Security, Language & Account Activity */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Card title={<span style={{ fontSize: 15, fontWeight: 600, color: '#111827' }}>Website Language</span>}>
            <div className="notranslate" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <span style={{ fontSize: 13, color: '#6b7280' }}>Switch full site between English and Japanese</span>
              <div style={{ display: 'inline-flex', gap: 8 }}>
                <Button
                  type={!i18n.language?.startsWith('ja') ? 'primary' : 'default'}
                  size="small"
                  onClick={() => switchSiteLanguage('en')}
                >
                  English
                </Button>
                <Button
                  type={i18n.language?.startsWith('ja') ? 'primary' : 'default'}
                  size="small"
                  onClick={() => switchSiteLanguage('ja')}
                >
                  日本語
                </Button>
              </div>
            </div>
          </Card>

          <Card title={<span style={{ fontSize: 15, fontWeight: 600, color: '#111827' }}>Account Security</span>}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Button
                type="primary"
                icon={<LockOutlined />}
                block
                onClick={() => setChangePwOpen(true)}
                style={{ height: 40 }}
              >
                Change Password
              </Button>
              <Button
                icon={<KeyOutlined />}
                block
                onClick={() => {
                  recordActivity('Password Reset Opened', `Opened forgot password flow for ${user?.email}`);
                  setForgotPwOpen(true);
                }}
                style={{ height: 40 }}
              >
                Forgot Password
              </Button>
            </div>
          </Card>

          <Card
            title={
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 15, fontWeight: 600, color: '#111827' }}>Account Activity</span>
                <span style={{ fontSize: 11.5, color: '#6b7280', fontWeight: 400 }}>
                  <MailOutlined style={{ marginRight: 4 }} />
                  {user?.email}
                </span>
              </div>
            }
          >
            {activities.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px 0', color: '#6b7280', fontSize: 13 }}>
                No activity recorded yet for {user?.email}.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 240, overflowY: 'auto' }}>
                {activities.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: 12,
                      paddingBottom: 10,
                      borderBottom: '1px solid #f3f4f6',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>{item.action}</div>
                      <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{item.detail}</div>
                    </div>
                    <div style={{ fontSize: 11, color: '#9ca3af', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <ClockCircleOutlined />
                      {new Date(item.timestamp).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        wrapClassName="sol-modal"
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        footer={null}
        centered
        title="Edit Profile"
      >
        <Form form={editForm} layout="vertical" onFinish={handleSaveProfile}>
          <Form.Item
            name="name"
            label="Full Name"
            rules={[{ required: true, message: 'Please enter your full name' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="Enter your full name" size="large" />
          </Form.Item>
          <Form.Item name="phone" label="Phone Number">
            <Input placeholder="Enter your phone number" size="large" />
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <Button onClick={() => setEditModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={savingProfile}>
              Save Changes
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Change Password Modal */}
      <Modal
        wrapClassName="sol-modal"
        open={changePwOpen}
        onCancel={() => setChangePwOpen(false)}
        footer={null}
        centered
        title="Change Password"
      >
        <Form form={pwForm} layout="vertical" onFinish={handleChangePassword}>
          <Form.Item
            name="currentPassword"
            label="Current Password"
            rules={[{ required: true, message: 'Enter your current password' }]}
          >
            <Input.Password placeholder="Enter current password" size="large" />
          </Form.Item>
          <Form.Item
            name="newPassword"
            label="New Password"
            rules={[
              { required: true, message: 'Enter a new password' },
              { min: 8, message: 'Password must be at least 8 characters' },
            ]}
          >
            <Input.Password placeholder="At least 8 characters" size="large" />
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <Button onClick={() => setChangePwOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={savingPw}>
              Update Password
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Forgot Password Modal */}
      <PasswordReset visible={forgotPwOpen} onClose={() => setForgotPwOpen(false)} />
    </div>
  );
};

export default UserProfileSettingsSection;
