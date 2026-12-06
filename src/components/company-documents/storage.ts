import { DigitalDocumentRecord } from './types';

const keyFor = (userId: string) => `seahome_company_digital_docs_${userId || 'anonymous'}`;

export function loadDigitalDocuments(userId: string): DigitalDocumentRecord[] {
  try {
    const raw = localStorage.getItem(keyFor(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDigitalDocuments(userId: string, docs: DigitalDocumentRecord[]) {
  localStorage.setItem(keyFor(userId), JSON.stringify(docs));
}
