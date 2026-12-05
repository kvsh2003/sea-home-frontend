/**
 * Utility functions for company-related operations
 */

export const COMPANY_DASHBOARD_SECTIONS = [
  'overview',
  'properties',
  'applied-properties',
  'inquiries',
  'appointments',
  'visit-requests',
  'seamail',
  'chat',
  'billing',
  'earnings',
  'analytics',
  'usage-limit',
  'documents',
  'settings',
] as const;

export type CompanyDashboardSection = (typeof COMPANY_DASHBOARD_SECTIONS)[number];

/**
 * Converts a company/user name to a URL-friendly slug
 */
export const companyNameToSlug = (companyName: string): string => {
  if (!companyName || typeof companyName !== 'string') {
    return '';
  }

  const slug = companyName
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug || '';
};

export const getAuthUserId = (user?: { id?: string; _id?: string } | null): string => {
  if (!user) return '';
  return String(user.id || user._id || '').trim();
};

export const normalizeCompanyDashboardSection = (section?: string | null): CompanyDashboardSection => {
  const value = (section || 'overview').toLowerCase().trim();
  if ((COMPANY_DASHBOARD_SECTIONS as readonly string[]).includes(value)) {
    return value as CompanyDashboardSection;
  }
  return 'overview';
};

/**
 * Generates company dashboard URL:
 * /{userName}/{userId}/company-dashboard/{section}
 */
export const getCompanyDashboardUrl = (
  userName: string,
  userId?: string,
  section: string = 'overview'
): string => {
  if (!userName || typeof userName !== 'string' || !userName.trim()) {
    return '/user-dashboard';
  }

  const slug = companyNameToSlug(userName);
  const id = (userId || '').trim();

  if (!slug || slug === 'company' || !id) {
    return '/user-dashboard';
  }

  const sec = normalizeCompanyDashboardSection(section);
  return `/${slug}/${id}/company-dashboard/${sec}`;
};

/**
 * Validates if a company/user name slug matches the actual name
 */
export const validateCompanySlug = (slug: string, companyName: string): boolean => {
  const expectedSlug = companyNameToSlug(companyName);
  return slug === expectedSlug;
};

/**
 * Generates company Seamail URL
 */
export const getCompanySeamailUrl = (companyName: string): string => {
  const slug = companyNameToSlug(companyName);
  return `/${slug}/seamail`;
};
