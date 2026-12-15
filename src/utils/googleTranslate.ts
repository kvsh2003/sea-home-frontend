import i18n from '../i18n/config';
import { API_BASE_URL } from '../config/api';

const LANG_STORAGE_KEY = 'seahome_language';
const OVERLAY_ID = 'seahome-translate-overlay';

const showTranslateOverlay = () => {
  if (typeof document === 'undefined') return;
  let overlay = document.getElementById(OVERLAY_ID);
  if (!overlay) {
    if (!document.getElementById('seahome-translate-spin-style')) {
      const style = document.createElement('style');
      style.id = 'seahome-translate-spin-style';
      style.textContent = `
        @keyframes seahomeTranslateSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `;
      document.head.appendChild(style);
    }

    overlay = document.createElement('div');
    overlay.id = OVERLAY_ID;
    overlay.className = 'notranslate';
    overlay.setAttribute('translate', 'no');
    Object.assign(overlay.style, {
      position: 'fixed',
      inset: '0',
      zIndex: '2147483647',
      background: 'rgba(255, 255, 255, 0.42)',
      backdropFilter: 'blur(8px)',
      WebkitBackdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      opacity: '0',
      transition: 'opacity 0.2s ease',
      pointerEvents: 'all',
    });

    const spinner = document.createElement('div');
    Object.assign(spinner.style, {
      width: '38px',
      height: '38px',
      borderRadius: '50%',
      border: '3px solid rgba(11, 11, 11, 0.14)',
      borderTopColor: '#0b0b0b',
      animation: 'seahomeTranslateSpin 0.7s linear infinite',
    });
    overlay.appendChild(spinner);
    document.body.appendChild(overlay);
    requestAnimationFrame(() => {
      if (overlay) overlay.style.opacity = '1';
    });
  } else {
    overlay.style.display = 'flex';
    overlay.style.opacity = '1';
  }
};

const hideTranslateOverlay = () => {
  if (typeof document === 'undefined') return;
  const overlay = document.getElementById(OVERLAY_ID);
  if (!overlay) return;
  overlay.style.opacity = '0';
  setTimeout(() => {
    overlay.remove();
  }, 220);
};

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
  const targetIdx = options.findIndex(
    (o) => o.value === lang || (lang === 'en' && (o.value === '' || o.value === 'en'))
  );
  if (targetIdx >= 0) {
    combo.selectedIndex = targetIdx;
    combo.value = options[targetIdx].value;
  } else {
    combo.value = lang;
  }
  combo.dispatchEvent(new Event('change', { bubbles: true }));
};

const isPageTranslatedToJa = (): boolean => {
  const html = document.documentElement;
  return (
    html.classList.contains('translated-ltr') ||
    html.classList.contains('translated-rtl') ||
    html.lang === 'ja'
  );
};

const triggerGoogleTranslateCombo = (
  lang: 'en' | 'ja',
  withOverlay = false,
  attempt = 0,
  startedAt = Date.now()
) => {
  const combo = document.querySelector<HTMLSelectElement>('select.goog-te-combo');
  if (combo && combo.options && combo.options.length > 0) {
    // Force a clean value flip on first dispatch so Google Translate always fires on 1 click
    if (lang === 'ja') {
      dispatchComboChange(combo, 'en');
      setTimeout(() => dispatchComboChange(combo, 'ja'), 60);
      setTimeout(() => {
        if (!isPageTranslatedToJa()) {
          dispatchComboChange(combo, 'ja');
        }
      }, 320);
    } else {
      dispatchComboChange(combo, 'en');
      setTimeout(() => {
        if (isPageTranslatedToJa()) {
          dispatchComboChange(combo, 'en');
        }
      }, 220);
    }

    if (withOverlay) {
      const checkDone = () => {
        const elapsed = Date.now() - startedAt;
        const done = lang === 'ja' ? isPageTranslatedToJa() : !isPageTranslatedToJa();
        if (done && elapsed >= 350) {
          setTimeout(hideTranslateOverlay, 250);
          return;
        }
        if (elapsed >= 1600) {
          // If Google Translate did not complete in-place, reload once with googtrans cookie set
          if (!done) {
            window.location.reload();
            return;
          }
          hideTranslateOverlay();
          return;
        }
        setTimeout(checkDone, 120);
      };
      setTimeout(checkDone, 200);
    }
    return;
  }

  if (attempt < 10) {
    setTimeout(() => triggerGoogleTranslateCombo(lang, withOverlay, attempt + 1, startedAt), 180);
  } else if (withOverlay) {
    window.location.reload();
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
  const current = getSavedLanguage();
  const translatedToJa = isPageTranslatedToJa();
  const alreadyMatches =
    current === lang && (lang === 'ja' ? translatedToJa : !translatedToJa);

  if (!alreadyMatches) {
    showTranslateOverlay();
  }

  i18n.changeLanguage(lang);
  localStorage.setItem(LANG_STORAGE_KEY, lang);
  localStorage.setItem('i18nextLng', lang);
  localStorage.setItem('language', lang);
  setGoogTransCookie(lang);
  if (saveToDb) {
    persistLanguageToDb(lang);
  }

  // When switching back to English from Japanese, reload cleanly after clearing googtrans cookie
  // so Google Translate never leaves stale Japanese <font> nodes behind.
  if (lang === 'en' && (translatedToJa || current === 'ja')) {
    setTimeout(() => {
      window.location.reload();
    }, 180);
    return;
  }

  triggerGoogleTranslateCombo(lang, !alreadyMatches);
};

// Auto-restore saved language on initial page load (persists across refresh & logout)
if (typeof window !== 'undefined') {
  const initialLang = getSavedLanguage();
  if (initialLang === 'ja') {
    i18n.changeLanguage('ja');
    setGoogTransCookie('ja');
    setTimeout(() => triggerGoogleTranslateCombo('ja', false), 400);
  }
}
