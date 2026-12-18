/**
 * Utility functions for user-related operations
 */

import { User } from '../types';

/**
 * Gets the user ID from a user object
 * @param user - The user object
 * @returns User ID string or null
 */
export const getUserId = (user: User | null | undefined): string | null => {
  if (!user) return null;
  return user._id || (user as any).id || null;
};

/**
 * Checks if a user is authenticated
 * @param user - The user object
 * @returns true if user is authenticated
 */
export const isUserAuthenticated = (user: User | null | undefined): boolean => {
  return !!user && !!getUserId(user);
};

/**
 * Converts a user name to a URL-friendly slug
 * @param userName - The user name to convert
 * @returns URL-friendly slug
 */
export const userNameToSlug = (userName: string): string => {
  if (!userName || typeof userName !== 'string') {
    return '';
  }
  
  const slug = userName
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
  
  return slug || '';
};

/**
 * Generates user dashboard URL
 * @param userName - The user name
 * @returns User dashboard URL
 */
export const getUserDashboardUrl = (userName: string): string => {
  if (!userName || typeof userName !== 'string' || !userName.trim()) {
    // Return default user dashboard if user name is not available
    return '/user-dashboard';
  }
  
  const slug = userNameToSlug(userName);
  
  if (!slug || slug === 'user') {
    // Return default user dashboard if slug is invalid
    return '/user-dashboard';
  }
  
  return `/${slug}/user-dashboard`;
};

/**
 * Validates if a user name slug matches the actual user name
 * @param slug - URL slug
 * @param userName - Actual user name
 * @returns true if they match
 */
export const validateUserSlug = (slug: string, userName: string): boolean => {
  const expectedSlug = userNameToSlug(userName);
  return slug === expectedSlug;
};

/**
 * Extracts user name from user dashboard URL
 * @param pathname - Current pathname
 * @returns User name slug or null
 */
export const extractUserNameFromUrl = (pathname: string): string | null => {
  const match = pathname.match(/^\/([^/]+)\/user-dashboard(?:\/([^/]+))?$/);
  return match ? match[1] : null;
};

/** Menu key to URL segment (e.g. recent-activity -> recent-activities) */
const MENU_KEY_TO_SECTION: Record<string, string> = {
  'recent-activity': 'recent-activities',
};
const SECTION_TO_MENU_KEY: Record<string, string> = {
  'recent-activities': 'recent-activity',
};

/** Valid dashboard section keys that appear in URL (navigable menu items only) */
export const DASHBOARD_SECTION_KEYS = new Set([
  'overview', 'recent-activity', 'activity-logs', 'bookings', 'properties', 'applied-properties', 'visit-requests', 'property-requests', 'maintenance', 'documents',
  'payments', 'earnings', 'favourites', 'my-friends', 'community', 'profile', 'feedback-reviews',
]);

/**
 * Convert menu key to URL section segment
 */
export const menuKeyToSectionUrl = (menuKey: string): string =>
  MENU_KEY_TO_SECTION[menuKey] ?? menuKey;

/**
 * Convert URL section segment to menu key
 */
export const sectionUrlToMenuKey = (section: string): string =>
  SECTION_TO_MENU_KEY[section] ?? section;

/**
 * User dashboard URL for a specific section
 */
export const getUserDashboardSectionUrl = (userName: string, menuKey: string): string => {
  const base = getUserDashboardUrl(userName);
  if (!DASHBOARD_SECTION_KEYS.has(menuKey)) return base;
  const segment = menuKeyToSectionUrl(menuKey);
  return `${base}/${segment}`;
};

// Re-export User type for convenience
export type { User } from '../types';
