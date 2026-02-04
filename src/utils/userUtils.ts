/**
 * User utility functions for consistent user ID handling
 */

export interface User {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | 'company' | 'agent' | 'furniture_vendor' | 'marketing';
  avatar?: string;
  seahomeEmail?: string;
  seahomeId?: string;
  seahomeEmailChanged?: boolean;
  phone?: string;
  isVerified?: boolean;
}

/**
 * Get the user ID from a user object, handling both _id and id properties
 * @param user - The user object
 * @returns The user ID string or null if not found
 */
export const getUserId = (user: User | null): string | null => {
  if (!user) return null;
  return user._id || user.id || null;
};

/**
 * Check if a user is authenticated by checking for a valid user ID
 * @param user - The user object
 * @returns True if user has a valid ID
 */
export const isUserAuthenticated = (user: User | null): boolean => {
  return getUserId(user) !== null;
};

/**
 * Get user display name, falling back to email if name is not available
 * @param user - The user object
 * @returns Display name or email
 */
export const getUserDisplayName = (user: User | null): string => {
  if (!user) return 'Unknown User';
  return user.name || user.email || 'Unknown User';
};

/**
 * Check if user has a specific role
 * @param user - The user object
 * @param role - The role to check for
 * @returns True if user has the specified role
 */
export const hasUserRole = (user: User | null, role: string): boolean => {
  if (!user) return false;
  return user.role === role;
};

/**
 * Check if user is an admin
 * @param user - The user object
 * @returns True if user is an admin
 */
export const isAdmin = (user: User | null): boolean => {
  return hasUserRole(user, 'admin');
};

/**
 * Check if user is a company
 * @param user - The user object
 * @returns True if user is a company
 */
export const isCompany = (user: User | null): boolean => {
  return hasUserRole(user, 'company');
};

/**
 * Check if user is an agent
 * @param user - The user object
 * @returns True if user is an agent
 */
export const isAgent = (user: User | null): boolean => {
  return hasUserRole(user, 'agent');
};

export const isMarketing = (user: User | null): boolean => {
  return hasUserRole(user, 'marketing');
};

/**
 * Check if user can create properties (admin or company)
 * @param user - The user object
 * @returns True if user can create properties
 */
export const canCreateProperties = (user: User | null): boolean => {
  return isAdmin(user) || isCompany(user);
};








