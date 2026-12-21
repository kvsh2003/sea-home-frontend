import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Typography,
  Input,
  Button,
  Switch,
  Select,
  Modal,
  Space,
  Popconfirm,
  Spin,
  Empty,
  Table,
  Pagination,
  message,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  ReloadOutlined,
  EditOutlined,
  DeleteOutlined,
  KeyOutlined,
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  GlobalOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
} from '@ant-design/icons';
import companySubAgentService, {
  CompanySubAgent,
  CompanyAgentPermissions,
  LanguageSkill,
} from '../services/companySubAgentService';
import { DEFAULT_USER_AVATAR, getUserAvatarUrl } from '../utils/imageUrl';

const { Title, Text } = Typography;

const PERMISSION_ITEMS: Array<{
  key: keyof CompanyAgentPermissions;
  label: string;
  description: string;
}> = [
  {
    key: 'overview',
    label: 'Dashboard Overview',
    description: 'View company KPIs, summaries, and recent activity',
  },
  {
    key: 'properties',
    label: 'Properties Management',
    description: 'View, list, edit, and manage company properties',
  },
  {
    key: 'appliedProperties',
    label: 'Applied Properties',
    description: 'Review applications, approve/reject, and update tracking stages',
  },
  {
    key: 'propertyRequests',
    label: 'Property Requests',
    description: 'View customer housing requests, accept, edit, or ignore',
  },
  {
    key: 'visitRequests',
    label: 'Visit Requests',
    description: 'Manage property visit bookings, confirm, complete, or schedule',
  },
  {
    key: 'settings',
    label: 'Company Settings',
    description: 'Edit company profile, logo, and portfolio details',
  },
];

const DEFAULT_PERMISSIONS: CompanyAgentPermissions = {
  overview: true,
  properties: true,
  appliedProperties: true,
  propertyRequests: false,
  visitRequests: true,
  settings: false,
};

const CompanyAgentsPanel: React.FC = () => {
  const [agents, setAgents] = useState<CompanySubAgent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [countryFilter, setCountryFilter] = useState<string | undefined>(undefined);
  const [languageFilter, setLanguageFilter] = useState<string | undefined>(undefined);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [agentPage, setAgentPage] = useState<number>(1);
  const [agentPageSize, setAgentPageSize] = useState<number>(6);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Add / Edit modal
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingAgent, setEditingAgent] = useState<CompanySubAgent | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  const [formState, setFormState] = useState<{
    name: string;
    email: string;
    password: string;
    phone: string;
    address: string;
    country: string;
    position: string;
    bio: string;
    specializations: string[];
    languageSkills: LanguageSkill[];
    agentPermissions: CompanyAgentPermissions;
  }>({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    country: '',
    position: 'Sub-Agent',
    bio: '',
    specializations: [],
    languageSkills: [],
    agentPermissions: { ...DEFAULT_PERMISSIONS },
  });
  const [newLangName, setNewLangName] = useState<string>('English');
  const [newLangLevel, setNewLangLevel] = useState<string>('Fluent');
  const [customCountry, setCustomCountry] = useState<string>('');
  const [customSpec, setCustomSpec] = useState<string>('');
  const [customLangName, setCustomLangName] = useState<string>('');
  const [customLangLevel, setCustomLangLevel] = useState<string>('');

  const LANGUAGE_OPTIONS = [
    'English', 'Sinhala', 'Tamil', 'Japanese', 'Hindi', 'Nepali', 'Chinese (Mandarin)',
    'Korean', 'Vietnamese', 'Tagalog', 'Indonesian', 'Thai', 'Malay', 'Bengali',
    'Arabic', 'Spanish', 'French', 'German', 'Portuguese', 'Russian', 'Other',
  ];

  const LEVEL_OPTIONS = [
    'Native', 'Fluent', 'Business / Professional', 'Conversational',
    'Intermediate', 'Basic / Beginner', 'Other',
  ];

  const SPECIALIZATION_OPTIONS = [
    'Residential Rentals', 'Student Housing', 'Family Homes', 'Luxury Apartments',
    'Shared Apartments', 'Property Sales', 'International Relocation', 'No-Guarantor Properties',
    'Other',
  ];

  const handleAddLanguageSkill = () => {
    const lang = (newLangName === 'Other' ? customLangName : newLangName).trim();
    const lvl = (newLangLevel === 'Other' ? customLangLevel : newLangLevel).trim();
    if (!lang || !lvl) {
      message.warning('Please enter both language and proficiency level.');
      return;
    }
    setFormState((p) => {
      const exists = p.languageSkills.some((l) => l.language.toLowerCase() === lang.toLowerCase());
      if (exists) {
        return {
          ...p,
          languageSkills: p.languageSkills.map((l) =>
            l.language.toLowerCase() === lang.toLowerCase() ? { language: lang, level: lvl } : l
          ),
        };
      }
      return { ...p, languageSkills: [...p.languageSkills, { language: lang, level: lvl }] };
    });
    if (newLangName === 'Other') setCustomLangName('');
    if (newLangLevel === 'Other') setCustomLangLevel('');
  };

  const handleAddCustomSpec = () => {
    const val = customSpec.trim();
    if (!val) return;
    setFormState((p) => {
      const filtered = p.specializations.filter((s) => s !== 'Other');
      if (filtered.some((s) => s.toLowerCase() === val.toLowerCase())) {
        return { ...p, specializations: filtered };
      }
      return { ...p, specializations: [...filtered, val] };
    });
    setCustomSpec('');
  };

  const handleRemoveLanguageSkill = (lang: string) => {
    setFormState((p) => ({
      ...p,
      languageSkills: p.languageSkills.filter((l) => l.language !== lang),
    }));
  };

  const AGENT_COUNTRIES = [
    'Japan', 'Sri Lanka', 'India', 'Nepal', 'Bangladesh', 'Vietnam', 'Philippines',
    'Indonesia', 'China', 'South Korea', 'United States', 'United Kingdom',
    'Australia', 'Canada', 'Germany', 'France', 'Malaysia', 'Thailand', 'Singapore', 'UAE', 'Other',
  ];

  // Reset Password modal
  const [resetTarget, setResetTarget] = useState<CompanySubAgent | null>(null);
  const [resetPassword, setResetPassword] = useState<string>('');
  const [resetting, setResetting] = useState<boolean>(false);

  const loadAgents = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const list = await companySubAgentService.listSubAgents();
      setAgents(list);
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to load company sub-agents');
      setAgents([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAgents(false);
  }, [loadAgents]);

  const stats = useMemo(() => {
    const active = agents.filter((a) => a.isActive).length;
    const disabled = agents.length - active;
    return { total: agents.length, active, disabled };
  }, [agents]);

  const filterCountryOptions = useMemo(() => {
    const s = new Set<string>();
    agents.forEach((a) => { if (a.country) s.add(a.country); });
    return Array.from(s).sort();
  }, [agents]);

  const filterLanguageOptions = useMemo(() => {
    const s = new Set<string>();
    agents.forEach((a) => {
      (a.languageSkills || []).forEach((ls) => { if (ls.language) s.add(ls.language); });
      (a.languages || []).forEach((l) => { if (l) s.add(l); });
    });
    return Array.from(s).sort();
  }, [agents]);

  const filteredAgents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return agents.filter((a) => {
      if (q) {
        const hay = `${a.name} ${a.email} ${a.phone || ''} ${a.address || ''} ${a.country || ''} ${a.position || ''} ${(a.specializations || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (statusFilter === 'active' && !a.isActive) return false;
      if (statusFilter === 'disabled' && a.isActive) return false;
      if (countryFilter && String(a.country || '').toLowerCase() !== countryFilter.toLowerCase()) return false;
      if (languageFilter) {
        const hasSkill = (a.languageSkills || []).some((ls) => ls.language.toLowerCase() === languageFilter.toLowerCase());
        const hasPlain = (a.languages || []).some((l) => l.toLowerCase() === languageFilter.toLowerCase());
        if (!hasSkill && !hasPlain) return false;
      }
      return true;
    });
  }, [agents, searchQuery, statusFilter, countryFilter, languageFilter]);

  const safeAgentPage = Math.min(agentPage, Math.max(1, Math.ceil(filteredAgents.length / agentPageSize)));
  const paginatedAgents = useMemo(
    () => filteredAgents.slice((safeAgentPage - 1) * agentPageSize, safeAgentPage * agentPageSize),
    [filteredAgents, safeAgentPage, agentPageSize]
  );

  const openAddModal = () => {
    setEditingAgent(null);
    setCustomCountry('');
    setCustomSpec('');
    setCustomLangName('');
    setCustomLangLevel('');
    setNewLangName('English');
    setNewLangLevel('Fluent');
    setFormState({
      name: '',
      email: '',
      password: '',
      phone: '',
      address: '',
      country: '',
      position: 'Sub-Agent',
      bio: '',
      specializations: [],
      languageSkills: [],
      agentPermissions: { ...DEFAULT_PERMISSIONS },
    });
    setFormOpen(true);
  };

  const openEditModal = (agent: CompanySubAgent) => {
    setEditingAgent(agent);
    const existingCountry = agent.country || '';
    const isPresetCountry = !existingCountry || AGENT_COUNTRIES.includes(existingCountry);
    setCustomCountry(isPresetCountry ? '' : existingCountry);
    setCustomSpec('');
    setCustomLangName('');
    setCustomLangLevel('');
    setNewLangName('English');
    setNewLangLevel('Fluent');
    setFormState({
      name: agent.name || '',
      email: agent.email || '',
      password: '',
      phone: agent.phone || '',
      address: agent.address || '',
      country: isPresetCountry ? existingCountry : 'Other',
      position: agent.position || 'Sub-Agent',
      bio: agent.bio || '',
      specializations: Array.isArray(agent.specializations) ? agent.specializations : [],
      languageSkills: Array.isArray(agent.languageSkills) ? agent.languageSkills : [],
      agentPermissions: {
        overview: Boolean(agent.agentPermissions?.overview),
        properties: Boolean(agent.agentPermissions?.properties),
        appliedProperties: Boolean(agent.agentPermissions?.appliedProperties),
        propertyRequests: Boolean(agent.agentPermissions?.propertyRequests),
        visitRequests: Boolean(agent.agentPermissions?.visitRequests),
        settings: Boolean(agent.agentPermissions?.settings),
      },
    });
    setFormOpen(true);
  };

  const handleSaveAgent = async () => {
    if (!formState.name.trim()) {
      message.warning('Please enter the sub-agent full name.');
      return;
    }
    if (!formState.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email.trim())) {
      message.warning('Please enter a valid login email address.');
      return;
    }
    if (!editingAgent && formState.password.length < 6) {
      message.warning('Please enter a login password (at least 6 characters).');
      return;
    }

    const resolvedCountry =
      formState.country === 'Other' ? customCountry.trim() : formState.country.trim();
    const resolvedSpecializations = [
      ...formState.specializations.filter((s) => s !== 'Other'),
      ...(customSpec.trim() ? [customSpec.trim()] : []),
    ];

    setSaving(true);
    try {
      if (editingAgent) {
        const res = await companySubAgentService.updateSubAgent(editingAgent._id, {
          name: formState.name.trim(),
          email: formState.email.trim().toLowerCase(),
          phone: formState.phone.trim(),
          address: formState.address.trim(),
          country: resolvedCountry,
          position: formState.position.trim() || 'Sub-Agent',
          bio: formState.bio.trim(),
          specializations: resolvedSpecializations,
          languageSkills: formState.languageSkills,
          agentPermissions: formState.agentPermissions,
        });
        if (res.success) {
          message.success('Sub-agent details & permissions updated.');
          setFormOpen(false);
          setEditingAgent(null);
          await loadAgents(true);
        } else {
          message.error(res.message || 'Failed to update sub-agent');
        }
      } else {
        const res = await companySubAgentService.createSubAgent({
          name: formState.name.trim(),
          email: formState.email.trim().toLowerCase(),
          password: formState.password,
          phone: formState.phone.trim(),
          address: formState.address.trim(),
          country: resolvedCountry,
          position: formState.position.trim() || 'Sub-Agent',
          bio: formState.bio.trim(),
          specializations: resolvedSpecializations,
          languageSkills: formState.languageSkills,
          agentPermissions: formState.agentPermissions,
        });
        if (res.success) {
          message.success('Sub-agent created! They can now log in to your Company Dashboard.');
          setFormOpen(false);
          await loadAgents(true);
        } else {
          message.error(res.message || 'Failed to create sub-agent');
        }
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to save sub-agent');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (agent: CompanySubAgent, nextActive: boolean) => {
    setActionLoadingId(agent._id);
    try {
      const res = await companySubAgentService.toggleSubAgentStatus(agent._id, nextActive);
      if (res.success) {
        message.success(
          nextActive
            ? `${agent.name} has been activated.`
            : `${agent.name} has been disabled and signed out.`
        );
        setAgents((prev) =>
          prev.map((item) => (item._id === agent._id ? { ...item, isActive: nextActive } : item))
        );
      } else {
        message.error(res.message || 'Failed to update status');
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to update status');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleQuickPermissionToggle = async (
    agent: CompanySubAgent,
    permKey: keyof CompanyAgentPermissions,
    checked: boolean
  ) => {
    const nextPerms: CompanyAgentPermissions = {
      ...agent.agentPermissions,
      [permKey]: checked,
    };
    setActionLoadingId(agent._id);
    try {
      const res = await companySubAgentService.updateSubAgent(agent._id, {
        agentPermissions: nextPerms,
      });
      if (res.success) {
        setAgents((prev) =>
          prev.map((item) =>
            item._id === agent._id ? { ...item, agentPermissions: nextPerms } : item
          )
        );
        message.success('Permission updated immediately.');
      } else {
        message.error(res.message || 'Failed to update permission');
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to update permission');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleResetPassword = async () => {
    if (!resetTarget) return;
    if (resetPassword.length < 6) {
      message.warning('New password must be at least 6 characters.');
      return;
    }
    setResetting(true);
    try {
      const res = await companySubAgentService.resetSubAgentPassword(resetTarget._id, resetPassword);
      if (res.success) {
        message.success(`Password reset for ${resetTarget.name}. Active sessions were logged out.`);
        setResetTarget(null);
        setResetPassword('');
      } else {
        message.error(res.message || 'Failed to reset password');
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to reset password');
    } finally {
      setResetting(false);
    }
  };

  const handleDelete = async (agent: CompanySubAgent) => {
    setActionLoadingId(agent._id);
    try {
      const res = await companySubAgentService.deleteSubAgent(agent._id);
      if (res.success) {
        message.success(`${agent.name} removed from your company team.`);
        setAgents((prev) => prev.filter((item) => item._id !== agent._id));
      } else {
        message.error(res.message || 'Failed to remove sub-agent');
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to remove sub-agent');
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div style={{ width: '100%' }}>
      {/* SOLTERA Dark Hero Header */}
      <div
        style={{
          background: '#0b0b0b',
          color: '#ffffff',
          borderRadius: 24,
          padding: '26px 28px',
          marginBottom: 22,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 18,
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.1em',
              color: 'rgba(255,255,255,0.62)',
              textTransform: 'uppercase',
              marginBottom: 8,
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#ffffff', display: 'inline-block' }} />
            <span>TEAM &amp; ACCESS CONTROL</span>
          </div>
          <Title level={3} style={{ margin: 0, color: '#ffffff', letterSpacing: '-0.025em', fontSize: 26 }}>
            Company Sub-Agents.
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.68)', fontSize: 13.5, display: 'block', marginTop: 4 }}>
            Create sub-agent logins for your team and control exactly which dashboard features each person can access.
          </Text>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            onClick={openAddModal}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              height: 44,
              padding: '0 20px',
              borderRadius: 999,
              background: '#ffffff',
              color: '#0b0b0b',
              border: '1px solid #ffffff',
              fontSize: 13.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <PlusOutlined />
            <span>Add Sub-Agent</span>
          </button>
          {[
            { label: 'Total', val: stats.total },
            { label: 'Active', val: stats.active },
            { label: 'Disabled', val: stats.disabled },
          ].map((s) => (
            <div
              key={s.label}
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 16,
                padding: '12px 18px',
                minWidth: 92,
              }}
            >
              <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {s.label}
              </div>
              <div style={{ fontSize: 22, fontWeight: 700, color: '#ffffff', lineHeight: 1.2, marginTop: 2 }}>
                {s.val}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Full Filter Bar + View Switcher */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
          marginBottom: 18,
          padding: '12px 14px',
          borderRadius: 16,
          background: '#fafafa',
          border: '1px solid #eceef2',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', flex: 1 }}>
          <Input
            allowClear
            prefix={<SearchOutlined style={{ color: '#737373' }} />}
            placeholder="Search name, email, phone, address..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setAgentPage(1); }}
            style={{ flex: '1 1 220px', maxWidth: 300, borderRadius: 10, background: '#ffffff' }}
          />
          <Select
            allowClear
            placeholder="Status"
            value={statusFilter}
            onChange={(v) => { setStatusFilter(v); setAgentPage(1); }}
            style={{ width: 130 }}
            options={[
              { value: 'active', label: 'Active' },
              { value: 'disabled', label: 'Disabled' },
            ]}
          />
          <Select
            allowClear
            showSearch
            placeholder="Country"
            value={countryFilter}
            onChange={(v) => { setCountryFilter(v); setAgentPage(1); }}
            style={{ width: 145 }}
            options={filterCountryOptions.map((c) => ({ value: c, label: c }))}
          />
          <Select
            allowClear
            showSearch
            placeholder="Language"
            value={languageFilter}
            onChange={(v) => { setLanguageFilter(v); setAgentPage(1); }}
            style={{ width: 145 }}
            options={filterLanguageOptions.map((l) => ({ value: l, label: l }))}
          />
          {(searchQuery.trim() || statusFilter || countryFilter || languageFilter) && (
            <Button
              size="small"
              style={{ borderRadius: 999 }}
              onClick={() => {
                setSearchQuery('');
                setStatusFilter(undefined);
                setCountryFilter(undefined);
                setLanguageFilter(undefined);
                setAgentPage(1);
              }}
            >
              Clear
            </Button>
          )}
        </div>
        <Space size={8}>
          <div style={{ display: 'inline-flex', background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: 999, padding: 3 }}>
            {(['cards', 'table'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setViewMode(m)}
                style={{
                  height: 30,
                  padding: '0 14px',
                  borderRadius: 999,
                  border: 'none',
                  background: viewMode === m ? '#0b0b0b' : 'transparent',
                  color: viewMode === m ? '#ffffff' : '#52525b',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                }}
              >
                {m}
              </button>
            ))}
          </div>
          <Button
            shape="circle"
            icon={<ReloadOutlined />}
            loading={refreshing}
            onClick={() => loadAgents(true)}
            style={{ width: 38, height: 38, borderColor: '#d4d4d4', color: '#0b0b0b', background: '#ffffff' }}
          />
        </Space>
      </div>

      {/* Sub-Agents List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '72px 0' }}>
          <Spin size="large" />
          <div style={{ marginTop: 12, color: '#6b7280', fontSize: 13.5 }}>Loading sub-agents...</div>
        </div>
      ) : filteredAgents.length === 0 ? (
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #ececec',
            borderRadius: 24,
            padding: '56px 24px',
            textAlign: 'center',
          }}
        >
          <Empty
            description={
              <span style={{ color: '#6b7280' }}>
                {agents.length === 0
                  ? 'No sub-agents created yet. Click "Add Sub-Agent" to invite your first team member.'
                  : 'No sub-agents match your search.'}
              </span>
            }
          />
        </div>
      ) : viewMode === 'table' ? (
        <div style={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: 20, padding: 14, overflowX: 'auto' }}>
          <Table
            rowKey="_id"
            dataSource={filteredAgents}
            pagination={{ pageSize: 10, showSizeChanger: true, pageSizeOptions: ['6', '10', '20', '50'] }}
            columns={[
              {
                title: 'Sub-Agent',
                key: 'name',
                render: (_: any, a: CompanySubAgent) => (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <img src={a.avatar ? getUserAvatarUrl(a) : DEFAULT_USER_AVATAR} alt={a.name} style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover' }} />
                    <div>
                      <div style={{ fontWeight: 700, color: '#0b0b0b' }}>{a.name}</div>
                      <div style={{ fontSize: 11.5, color: '#6b7280' }}>{a.position || 'Sub-Agent'}</div>
                    </div>
                  </div>
                ),
              },
              { title: 'Email', dataIndex: 'email', key: 'email' },
              { title: 'Phone', dataIndex: 'phone', key: 'phone', render: (v: string) => v || '—' },
              { title: 'Country', dataIndex: 'country', key: 'country', render: (v: string) => v || '—' },
              {
                title: 'Languages',
                key: 'languages',
                render: (_: any, a: CompanySubAgent) =>
                  (a.languageSkills || []).length > 0
                    ? (a.languageSkills || []).map((l) => `${l.language} (${l.level})`).join(', ')
                    : '—',
              },
              {
                title: 'Active',
                key: 'isActive',
                render: (_: any, a: CompanySubAgent) => (
                  <Switch size="small" checked={a.isActive} loading={actionLoadingId === a._id} onChange={(c) => handleToggleActive(a, c)} />
                ),
              },
              {
                title: 'Actions',
                key: 'actions',
                render: (_: any, a: CompanySubAgent) => (
                  <Space size={6}>
                    <Button size="small" onClick={() => openEditModal(a)} style={{ borderRadius: 999 }}>Edit</Button>
                    <Button size="small" onClick={() => { setResetTarget(a); setResetPassword(''); }} style={{ borderRadius: 999 }}>Password</Button>
                    <Popconfirm title={`Remove ${a.name}?`} okButtonProps={{ danger: true }} onConfirm={() => handleDelete(a)}>
                      <Button size="small" danger style={{ borderRadius: 999 }}>Delete</Button>
                    </Popconfirm>
                  </Space>
                ),
              },
            ]}
          />
        </div>
      ) : (
        <>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {paginatedAgents.map((agent) => {
            const avatarSrc = agent.avatar ? getUserAvatarUrl(agent) : DEFAULT_USER_AVATAR;
            return (
              <div
                key={agent._id}
                style={{
                  background: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: 22,
                  padding: '20px 22px',
                  boxShadow: '0 4px 18px rgba(0,0,0,0.03)',
                }}
              >
                {/* Top Strip: Avatar + Identity + Active Switch */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 14,
                    paddingBottom: 16,
                    borderBottom: '1px solid #f0f0f0',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
                    <img
                      src={avatarSrc}
                      alt={agent.name}
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '2px solid #e5e7eb',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 17, fontWeight: 700, color: '#0b0b0b' }}>{agent.name}</span>
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 700,
                            letterSpacing: '0.05em',
                            textTransform: 'uppercase',
                            padding: '2px 9px',
                            borderRadius: 999,
                            background: '#f4f4f5',
                            color: '#27272a',
                          }}
                        >
                          {agent.position || 'Sub-Agent'}
                        </span>
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 700,
                            letterSpacing: '0.05em',
                            textTransform: 'uppercase',
                            padding: '2px 9px',
                            borderRadius: 999,
                            background: agent.isActive ? '#dcfce7' : '#fee2e2',
                            color: agent.isActive ? '#166534' : '#991b1b',
                          }}
                        >
                          {agent.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 4, fontSize: 12.5, color: '#6b7280' }}>
                        <span><MailOutlined /> {agent.email}</span>
                        {agent.phone && <span><PhoneOutlined /> {agent.phone}</span>}
                        {agent.country && <span><GlobalOutlined /> {agent.country}</span>}
                        {agent.address && <span><EnvironmentOutlined /> {agent.address}</span>}
                      </div>
                      {Array.isArray(agent.languageSkills) && agent.languageSkills.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                          {agent.languageSkills.map((ls) => (
                            <span
                              key={`${ls.language}-${ls.level}`}
                              style={{
                                fontSize: 11,
                                fontWeight: 600,
                                padding: '2px 9px',
                                borderRadius: 999,
                                background: '#f4f4f5',
                                border: '1px solid #e4e4e7',
                                color: '#18181b',
                              }}
                            >
                              {ls.language} · <span style={{ color: '#6b7280' }}>{ls.level}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#52525b' }}>
                      {agent.isActive ? 'Login Enabled' : 'Login Disabled'}
                    </span>
                    <Switch
                      checked={agent.isActive}
                      loading={actionLoadingId === agent._id}
                      onChange={(checked) => handleToggleActive(agent, checked)}
                    />
                  </div>
                </div>

                {/* Live Feature Access Toggles */}
                <div style={{ marginTop: 14 }}>
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: '0.07em',
                      textTransform: 'uppercase',
                      color: '#6b7280',
                      marginBottom: 10,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <SafetyCertificateOutlined />
                    <span>Feature Access Controls (Toggle to Allow / Restrict)</span>
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 220px), 1fr))',
                      gap: 10,
                    }}
                  >
                    {PERMISSION_ITEMS.map((perm) => {
                      const enabled = Boolean(agent.agentPermissions?.[perm.key]);
                      return (
                        <div
                          key={perm.key}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 10,
                            padding: '10px 14px',
                            borderRadius: 14,
                            background: enabled ? '#fafafa' : '#fcfcfc',
                            border: enabled ? '1px solid #d4d4d8' : '1px dashed #e5e7eb',
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 12.5, fontWeight: 700, color: enabled ? '#0b0b0b' : '#9ca3af' }}>
                              {perm.label}
                            </div>
                          </div>
                          <Switch
                            size="small"
                            checked={enabled}
                            disabled={actionLoadingId === agent._id}
                            onChange={(checked) => handleQuickPermissionToggle(agent, perm.key, checked)}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Bottom Action Strip */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    gap: 10,
                    flexWrap: 'wrap',
                    marginTop: 16,
                    paddingTop: 14,
                    borderTop: '1px solid #f0f0f0',
                  }}
                >
                  <Button
                    icon={<EditOutlined />}
                    onClick={() => openEditModal(agent)}
                    style={{ borderRadius: 999, height: 36, fontWeight: 600, borderColor: '#d4d4d8', color: '#0b0b0b' }}
                  >
                    Edit Details
                  </Button>
                  <Button
                    icon={<KeyOutlined />}
                    onClick={() => {
                      setResetTarget(agent);
                      setResetPassword('');
                    }}
                    style={{ borderRadius: 999, height: 36, fontWeight: 600, borderColor: '#d4d4d8', color: '#0b0b0b' }}
                  >
                    Reset Password
                  </Button>
                  <Popconfirm
                    placement="topRight"
                    title={`Remove ${agent.name}?`}
                    description="They will be logged out immediately and lose all access to your Company Dashboard."
                    okText="Remove"
                    okButtonProps={{ danger: true }}
                    cancelText="Cancel"
                    onConfirm={() => handleDelete(agent)}
                  >
                    <Button
                      icon={<DeleteOutlined />}
                      loading={actionLoadingId === agent._id}
                      style={{ borderRadius: 999, height: 36, fontWeight: 600, borderColor: '#fecaca', color: '#dc2626' }}
                    >
                      Delete
                    </Button>
                  </Popconfirm>
                </div>
              </div>
            );
          })}
        </div>
        {filteredAgents.length > agentPageSize && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18 }}>
            <Pagination
              current={safeAgentPage}
              pageSize={agentPageSize}
              total={filteredAgents.length}
              showSizeChanger
              pageSizeOptions={['6', '12', '24']}
              showTotal={(total, range) => `${range[0]}–${range[1]} of ${total} sub-agents`}
              onChange={(p, s) => { setAgentPage(p); setAgentPageSize(s); }}
            />
          </div>
        )}
        </>
      )}

      {/* Add / Edit Sub-Agent Modal (Wide Full-Page 2-Column Layout — No Scroll) */}
      <Modal
        wrapClassName="sol-modal"
        open={formOpen}
        onCancel={() => {
          setFormOpen(false);
          setEditingAgent(null);
        }}
        footer={null}
        width={1140}
        style={{ maxWidth: '95vw', top: 20 }}
        title={
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color: '#6b7280', textTransform: 'uppercase', marginBottom: 4 }}>
              COMPANY TEAM MANAGEMENT
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#0b0b0b' }}>
              {editingAgent ? `Edit Sub-Agent — ${editingAgent.name}` : 'Create New Sub-Agent'}
            </div>
          </div>
        }
      >
        <div style={{ paddingTop: 8 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
              gap: 24,
              alignItems: 'start',
            }}
          >
            {/* Left Column: Avatar & Account Details */}
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '12px 16px',
                  borderRadius: 16,
                  background: '#f8f9fa',
                  border: '1px solid #ececec',
                  marginBottom: 16,
                }}
              >
                <img
                  src={editingAgent?.avatar ? getUserAvatarUrl(editingAgent) : DEFAULT_USER_AVATAR}
                  alt="Default Sub-Agent Avatar"
                  style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', border: '1px solid #d4d4d8' }}
                />
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0b0b0b' }}>
                    <UserOutlined /> Default Profile Image Assigned
                  </div>
                  <div style={{ fontSize: 12, color: '#6b7280' }}>
                    Sub-agents use the default profile avatar and log in directly with the email &amp; password below.
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Full Name *</div>
                  <Input
                    value={formState.name}
                    onChange={(e) => setFormState((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g., John Doe"
                    style={{ borderRadius: 10, height: 40 }}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Role / Position</div>
                  <Input
                    value={formState.position}
                    onChange={(e) => setFormState((p) => ({ ...p, position: e.target.value }))}
                    placeholder="e.g., Leasing Sub-Agent"
                    style={{ borderRadius: 10, height: 40 }}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Login Email *</div>
                  <Input
                    type="email"
                    value={formState.email}
                    onChange={(e) => setFormState((p) => ({ ...p, email: e.target.value }))}
                    placeholder="agent@company.com"
                    style={{ borderRadius: 10, height: 40 }}
                  />
                </div>
                {!editingAgent ? (
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Login Password *</div>
                    <Input.Password
                      value={formState.password}
                      onChange={(e) => setFormState((p) => ({ ...p, password: e.target.value }))}
                      placeholder="Min 6 characters"
                      style={{ borderRadius: 10, height: 40 }}
                    />
                  </div>
                ) : (
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Phone Number</div>
                    <Input
                      value={formState.phone}
                      onChange={(e) => setFormState((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="+1 / +44 / +94 ..."
                      style={{ borderRadius: 10, height: 40 }}
                    />
                  </div>
                )}
                {!editingAgent && (
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Phone Number</div>
                    <Input
                      value={formState.phone}
                      onChange={(e) => setFormState((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="+1 / +44 / +94 ..."
                      style={{ borderRadius: 10, height: 40 }}
                    />
                  </div>
                )}
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Country</div>
                  <Select
                    showSearch
                    allowClear
                    value={formState.country || undefined}
                    onChange={(val) => {
                      setFormState((p) => ({ ...p, country: val || '' }));
                      if (val !== 'Other') setCustomCountry('');
                    }}
                    placeholder="Select country"
                    style={{ width: '100%', height: 40 }}
                    options={AGENT_COUNTRIES.map((c) => ({ value: c, label: c }))}
                  />
                  {formState.country === 'Other' && (
                    <Input
                      value={customCountry}
                      onChange={(e) => setCustomCountry(e.target.value)}
                      placeholder="Type custom country..."
                      style={{ borderRadius: 10, height: 38, marginTop: 6 }}
                    />
                  )}
                </div>
                <div style={{ gridColumn: editingAgent ? 'auto' : 'span 2' }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Address</div>
                  <Input
                    value={formState.address}
                    onChange={(e) => setFormState((p) => ({ ...p, address: e.target.value }))}
                    placeholder="Street, City, Country"
                    style={{ borderRadius: 10, height: 40 }}
                  />
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Specializations</div>
                  <Select
                    mode="tags"
                    allowClear
                    value={formState.specializations}
                    onChange={(vals) => setFormState((p) => ({ ...p, specializations: vals }))}
                    placeholder="Select or type specializations..."
                    style={{ width: '100%' }}
                    options={SPECIALIZATION_OPTIONS.map((s) => ({ value: s, label: s }))}
                  />
                  {formState.specializations.includes('Other') && (
                    <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                      <Input
                        value={customSpec}
                        onChange={(e) => setCustomSpec(e.target.value)}
                        onPressEnter={handleAddCustomSpec}
                        placeholder="Type custom specialization..."
                        style={{ borderRadius: 10, height: 38, flex: 1 }}
                      />
                      <Button
                        type="default"
                        icon={<PlusOutlined />}
                        onClick={handleAddCustomSpec}
                        style={{ borderRadius: 10, height: 38, fontWeight: 600, borderColor: '#0b0b0b', color: '#0b0b0b' }}
                      >
                        Add
                      </Button>
                    </div>
                  )}
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Languages &amp; Proficiency Levels</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                    <Select
                      showSearch
                      value={newLangName}
                      onChange={(v) => {
                        setNewLangName(v);
                        if (v !== 'Other') setCustomLangName('');
                      }}
                      style={{ flex: 1, minWidth: 140 }}
                      options={LANGUAGE_OPTIONS.map((l) => ({ value: l, label: l }))}
                    />
                    <Select
                      showSearch
                      value={newLangLevel}
                      onChange={(v) => {
                        setNewLangLevel(v);
                        if (v !== 'Other') setCustomLangLevel('');
                      }}
                      style={{ flex: 1, minWidth: 140 }}
                      options={LEVEL_OPTIONS.map((l) => ({ value: l, label: l }))}
                    />
                    <Button
                      type="default"
                      icon={<PlusOutlined />}
                      onClick={handleAddLanguageSkill}
                      style={{ borderRadius: 10, fontWeight: 600, borderColor: '#0b0b0b', color: '#0b0b0b' }}
                    >
                      Add
                    </Button>
                  </div>
                  {(newLangName === 'Other' || newLangLevel === 'Other') && (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                      {newLangName === 'Other' && (
                        <Input
                          value={customLangName}
                          onChange={(e) => setCustomLangName(e.target.value)}
                          onPressEnter={handleAddLanguageSkill}
                          placeholder="Type custom language..."
                          style={{ borderRadius: 10, height: 38, flex: 1, minWidth: 140 }}
                        />
                      )}
                      {newLangLevel === 'Other' && (
                        <Input
                          value={customLangLevel}
                          onChange={(e) => setCustomLangLevel(e.target.value)}
                          onPressEnter={handleAddLanguageSkill}
                          placeholder="Type custom proficiency level..."
                          style={{ borderRadius: 10, height: 38, flex: 1, minWidth: 140 }}
                        />
                      )}
                    </div>
                  )}
                  {formState.languageSkills.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {formState.languageSkills.map((ls) => (
                        <span
                          key={ls.language}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            fontSize: 12,
                            fontWeight: 600,
                            padding: '4px 10px',
                            borderRadius: 999,
                            background: '#0b0b0b',
                            color: '#ffffff',
                          }}
                        >
                          <span>{ls.language} ({ls.level})</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveLanguageSkill(ls.language)}
                            style={{ background: 'transparent', border: 'none', color: '#ffffff', cursor: 'pointer', padding: 0, fontWeight: 700, lineHeight: 1 }}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Short Bio / Introduction</div>
                  <Input.TextArea
                    rows={2}
                    value={formState.bio}
                    onChange={(e) => setFormState((p) => ({ ...p, bio: e.target.value }))}
                    placeholder="Brief introduction about this sub-agent's experience..."
                    style={{ borderRadius: 10 }}
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Permission Toggles */}
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#0b0b0b', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
                Allowed Dashboard Features (Toggles)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {PERMISSION_ITEMS.map((perm) => (
                  <div
                    key={perm.key}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 12,
                      padding: '10px 14px',
                      borderRadius: 14,
                      background: '#fafafa',
                      border: '1px solid #ececec',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0b0b0b' }}>{perm.label}</div>
                      <div style={{ fontSize: 11.5, color: '#6b7280' }}>{perm.description}</div>
                    </div>
                    <Switch
                      checked={formState.agentPermissions[perm.key]}
                      onChange={(checked) =>
                        setFormState((p) => ({
                          ...p,
                          agentPermissions: { ...p.agentPermissions, [perm.key]: checked },
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20, paddingTop: 14, borderTop: '1px solid #ececec' }}>
            <Button onClick={() => setFormOpen(false)} style={{ borderRadius: 999, height: 42, padding: '0 22px' }}>
              Cancel
            </Button>
            <Button
              type="primary"
              loading={saving}
              onClick={handleSaveAgent}
              style={{ borderRadius: 999, height: 42, padding: '0 26px', background: '#0b0b0b', borderColor: '#0b0b0b', fontWeight: 700 }}
            >
              {editingAgent ? 'Save Changes' : 'Create Sub-Agent'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        wrapClassName="sol-modal"
        open={Boolean(resetTarget)}
        onCancel={() => {
          setResetTarget(null);
          setResetPassword('');
        }}
        footer={null}
        width={440}
        title={
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color: '#6b7280', textTransform: 'uppercase', marginBottom: 4 }}>
              SECURITY
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#0b0b0b' }}>
              Reset Password — {resetTarget?.name}
            </div>
          </div>
        }
      >
        <div style={{ paddingTop: 8 }}>
          <Text style={{ color: '#6b7280', fontSize: 13, display: 'block', marginBottom: 14 }}>
            Enter a new password for <strong>{resetTarget?.email}</strong>. Their current active sessions will be signed out.
          </Text>
          <Input.Password
            value={resetPassword}
            onChange={(e) => setResetPassword(e.target.value)}
            placeholder="New password (min 6 characters)"
            style={{ borderRadius: 10, height: 40, marginBottom: 16 }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button onClick={() => setResetTarget(null)} style={{ borderRadius: 999, height: 38 }}>
              Cancel
            </Button>
            <Button
              type="primary"
              loading={resetting}
              onClick={handleResetPassword}
              style={{ borderRadius: 999, height: 38, background: '#0b0b0b', borderColor: '#0b0b0b', fontWeight: 700 }}
            >
              Update Password
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CompanyAgentsPanel;
