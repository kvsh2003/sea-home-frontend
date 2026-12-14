import i18n from '../i18n/config';
import { API_BASE_URL } from '../config/api';

const LANG_STORAGE_KEY = 'seahome_language';

const setGoogTransCookie = (lang: 'en' | 'ja') => {
  const host = window.location.hostname;
  const expiry = lang === 'en' ? 'expires=Thu, 01 Jan 1970 00:00:00 GMT' : '';
  const value = lang === 'ja' ? '/en/ja' : '';
  document.cookie = `googtrans=${value}; path=/; ${expiry}`;
  if (host && host !== 'localhost' && host !== '127.0.0.1') {
    document.cookie = `googtrans=${value}; domain=.${host.replace(/^www\./, '')}; path=/; ${expiry}`;
  }
};

const dispatchComboChange = (combo: HTMLSelectElement, lang: 'en' | 'ja') => {
  const options = Array.from(combo.options);
  const targetIdx = options.findIndex((o) => o.value === lang || (lang === 'en' && o.value === ''));
  if (targetIdx >= 0) {
    combo.selectedIndex = targetIdx;
  }
  combo.value = lang === 'en' && targetIdx >= 0 ? options[targetIdx].value : lang;
  combo.dispatchEvent(new Event('change', { bubbles: true }));
};

const triggerGoogleTranslateCombo = (lang: 'en' | 'ja', attempt = 0) => {
  const combo = document.querySelector<HTMLSelectElement>('select.goog-te-combo');
  if (combo && combo.options && combo.options.length > 0) {
    dispatchComboChange(combo, lang);
    setTimeout(() => {
      const freshCombo = document.querySelector<HTMLSelectElement>('select.goog-te-combo');
      if (freshCombo) {
        dispatchComboChange(freshCombo, lang);
      }
    }, 250);
    return;
  }
  if (attempt < 12) {
    setTimeout(() => triggerGoogleTranslateCombo(lang, attempt + 1), 250);
  }
};

const persistLanguageToDb = (lang: 'en' | 'ja') => {
  const token = localStorage.getItem('seahome_token');
  if (!token) return;
  fetch(`${API_BASE_URL}/users/profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ preferredLanguage: lang }),
  }).catch(() => {
    // non-blocking background sync
  });
};

export const getSavedLanguage = (): 'en' | 'ja' => {
  const saved =
    localStorage.getItem(LANG_STORAGE_KEY) ||
    localStorage.getItem('i18nextLng') ||
    localStorage.getItem('language') ||
    'en';
  return saved.startsWith('ja') ? 'ja' : 'en';
};

export const switchSiteLanguage = (lang: 'en' | 'ja', saveToDb = true) => {
  i18n.changeLanguage(lang);
  localStorage.setItem(LANG_STORAGE_KEY, lang);
  localStorage.setItem('i18nextLng', lang);
  localStorage.setItem('language', lang);
  setGoogTransCookie(lang);
  triggerGoogleTranslateCombo(lang);
  if (saveToDb) {
    persistLanguageToDb(lang);
  }
};

// Auto-restore saved language on initial page load (persists across refresh & logout)
if (typeof window !== 'undefined') {
  const initialLang = getSavedLanguage();
  if (initialLang === 'ja') {
    i18n.changeLanguage('ja');
    setGoogTransCookie('ja');
    setTimeout(() => triggerGoogleTranslateCombo('ja'), 400);
  }
}
