import { getUploadUrl } from '../config/environment';

export const DEFAULT_USER_AVATAR = '/userimage/Minimalist gender-neutral profile avatar.png';

const IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif|bmp|svg)$/i;

/**
 * Normalize image sources coming from the backend so the UI never tries to load
 * bare filenames (or root-relative filenames like "/<uuid>.png") from the
 * frontend host. Instead we resolve them to the backend upload host.
 */
export function normalizeImageUrl(input: any): string {
  if (!input) return '';

  let raw = '';
  if (typeof input === 'string') raw = input;
  else if (typeof input === 'object') raw = input.url || input.path || input.location || input.filename || '';
  else raw = String(input);

  const trimmed = String(raw).trim();
  if (!trimmed) return '';

  // Normalize Windows-style paths
  const normalized = trimmed.replace(/\\/g, '/');

  // Keep special schemes and frontend public assets as-is
  if (
    normalized.startsWith('data:') ||
    normalized.startsWith('blob:') ||
    normalized.startsWith('/userimage/') ||
    normalized.startsWith('/sea-home/')
  ) {
    return normalized;
  }

  // Keep already-absolute URLs
  if (normalized.startsWith('https://') || normalized.startsWith('http://')) {
    // If backend previously stored Azure Blob URLs but the storage account is disabled,
    // rewrite to the backend static /uploads route as a safe fallback.
    // Example:
    //   https://<account>.blob.core.windows.net/uploads/apartments/x.png
    // -> https://<backend-host>/uploads/apartments/x.png
    try {
      const u = new URL(normalized);
      if (u.hostname.endsWith('blob.core.windows.net')) {
        // If the URL contains /uploads/ anywhere, keep the full path from that segment.
        const idx = u.pathname.indexOf('/uploads/');
        if (idx >= 0) return `${getUploadUrl()}${u.pathname.slice(idx)}`;

        // Otherwise, best-effort: many records store only the blob container path.
        // We assume the backend also serves the file by filename under /uploads.
        const baseName = u.pathname.split('/').filter(Boolean).pop() || '';
        if (baseName && IMAGE_EXT_RE.test(baseName)) {
          return `${getUploadUrl()}/uploads/${baseName}`;
        }
      }
    } catch {
      // ignore parse failures; keep original
    }

    // Swap localhost or legacy Azure upload base in production
    try {
      const u = new URL(normalized);
      if (
        (u.hostname.endsWith('.azurewebsites.net') ||
          ((u.hostname === 'localhost' || u.hostname === '127.0.0.1') &&
            typeof window !== 'undefined' &&
            window.location.hostname !== 'localhost' &&
            window.location.hostname !== '127.0.0.1'))
      ) {
        return `${getUploadUrl()}${u.pathname}${u.search}`;
      }
    } catch {
      // ignore parse failures; keep original
    }
    return normalized;
  }

  // Handle standard uploads paths
  if (normalized.startsWith('/uploads/') || normalized.startsWith('uploads/')) {
    const p = normalized.startsWith('/') ? normalized : `/${normalized}`;
    return `${getUploadUrl()}${p}`;
  }
  if (normalized.includes('/uploads/')) {
    const idx = normalized.indexOf('/uploads/');
    return `${getUploadUrl()}${normalized.slice(idx)}`;
  }
  if (normalized.includes('uploads/')) {
    const idx = normalized.indexOf('uploads/');
    return `${getUploadUrl()}/${normalized.slice(idx)}`;
  }

  // If backend returned "/<filename>.png" (root-relative single segment),
  // treat it as "/uploads/<filename>.png"
  if (normalized.startsWith('/') && normalized.lastIndexOf('/') === 0 && IMAGE_EXT_RE.test(normalized)) {
    return `${getUploadUrl()}/uploads${normalized}`;
  }

  // Bare filename -> assume /uploads/<filename>
  if (!normalized.startsWith('/') && IMAGE_EXT_RE.test(normalized)) {
    return `${getUploadUrl()}/uploads/${normalized.replace(/^\.\/+/, '')}`;
  }

  // Unknown relative paths: best effort - if it looks like an image filename, serve from /uploads
  if (!normalized.startsWith('/') && IMAGE_EXT_RE.test(normalized.split('/').pop() || '')) {
    const fileName = normalized.replace(/^\.\/+/, '');
    if (fileName.includes('/')) return `${getUploadUrl()}/${fileName.replace(/^\/+/, '')}`;
    return `${getUploadUrl()}/uploads/${fileName}`;
  }

  return normalized;
}

/**
 * Resolve a user avatar URL, falling back to the sitewide default profile avatar.
 */
export function getUserAvatarUrl(input?: any): string {
  return normalizeImageUrl(input) || DEFAULT_USER_AVATAR;
}

