/**
 * Utility functions for agent-related operations
 */

/**
 * Converts an agent name to a URL-friendly slug
 * @param agentName - The agent name to convert
 * @returns URL-friendly slug
 */
export const agentNameToSlug = (agentName: string): string => {
  if (!agentName || typeof agentName !== 'string') {
    return '';
  }
  
  const slug = agentName
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
  
  return slug || '';
};

/**
 * Generates agent dashboard URL
 * @param agentName - The agent name
 * @returns Agent dashboard URL
 */
export const getAgentDashboardUrl = (agentName: string): string => {
  if (!agentName || typeof agentName !== 'string' || !agentName.trim()) {
    // Return default agent dashboard if agent name is not available
    return '/agent-dashboard';
  }
  
  const slug = agentNameToSlug(agentName);
  
  if (!slug || slug === 'agent') {
    // Return default agent dashboard if slug is invalid
    return '/agent-dashboard';
  }
  
  return `/${slug}/agent-dashboard`;
};

/**
 * Validates if an agent name slug matches the actual agent name
 * @param slug - URL slug
 * @param agentName - Actual agent name
 * @returns true if they match
 */
export const validateAgentSlug = (slug: string, agentName: string): boolean => {
  const expectedSlug = agentNameToSlug(agentName);
  return slug === expectedSlug;
};

/**
 * Extracts agent name from agent dashboard URL
 * @param pathname - Current pathname
 * @returns Agent name slug or null
 */
export const extractAgentNameFromUrl = (pathname: string): string | null => {
  const match = pathname.match(/^\/([^/]+)\/agent-dashboard(?:\/([^/]+))?$/);
  return match ? match[1] : null;
};
