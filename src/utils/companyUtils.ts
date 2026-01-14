/**
 * Utility functions for company-related operations
 */

/**
 * Converts a company name to a URL-friendly slug
 * @param companyName - The company name to convert
 * @returns URL-friendly slug
 */
export const companyNameToSlug = (companyName: string): string => {
  if (!companyName || typeof companyName !== 'string') {
    return '';
  }
  
  const slug = companyName
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
  
  return slug || '';
};

/**
 * Generates company dashboard URL
 * @param companyName - The company name
 * @returns Company dashboard URL
 */
export const getCompanyDashboardUrl = (companyName: string): string => {
  if (!companyName || typeof companyName !== 'string' || !companyName.trim()) {
    // Return user dashboard if company name is not available
    return '/user-dashboard';
  }
  
  const slug = companyNameToSlug(companyName);
  
  if (!slug || slug === 'company') {
    // Return user dashboard if slug is invalid
    return '/user-dashboard';
  }
  
  return `/${slug}/company-dashboard`;
};

/**
 * Validates if a company name slug matches the actual company name
 * @param slug - URL slug
 * @param companyName - Actual company name
 * @returns true if they match
 */
export const validateCompanySlug = (slug: string, companyName: string): boolean => {
  const expectedSlug = companyNameToSlug(companyName);
  return slug === expectedSlug;
};

/**
 * Generates company Seamail URL
 * @param companyName - The company name
 * @returns Company Seamail URL
 */
export const getCompanySeamailUrl = (companyName: string): string => {
  const slug = companyNameToSlug(companyName);
  return `/${slug}/seamail`;
};
