import { useEffect } from 'react';

const GoogleTranslateWrapper: React.FC = () => {
  useEffect(() => {
    // Keep localhost dev console clean: don't attempt to load Google Translate in local dev.
    // (It also may be blocked in some environments.)
    if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
      return;
    }

    // Check if user has selected a language
    const savedLangCode = localStorage.getItem('seahome_user_language_code');
    
    if (savedLangCode && typeof window !== 'undefined') {
      // Add a small delay to ensure DOM is ready
      const timer = setTimeout(() => {
        // Initialize Google Translate with saved language
        const initializeTranslate = () => {
          try {
            // Remove existing elements
            const existingScript = document.getElementById('google-translate-script');
            const existingWidget = document.getElementById('google_translate_element');
            const existingFrame = document.querySelector('.goog-te-banner-frame');
            
            if (existingScript) {
              try {
                existingScript.remove();
              } catch (e) {
                // Ignore removal errors
              }
            }
            if (existingWidget) {
              try {
                existingWidget.remove();
              } catch (e) {
                // Ignore removal errors
              }
            }
            if (existingFrame) {
              try {
                existingFrame.remove();
              } catch (e) {
                // Ignore removal errors
              }
            }

            // Check if script is already loading
            if ((window as any).googleTranslateElementInit) {
              return; // Already initialized
            }

            // Create script
            const script = document.createElement('script');
            script.id = 'google-translate-script';
            script.type = 'text/javascript';
            script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
            script.async = true;
            // Do NOT set crossOrigin here — it forces a CORS fetch and can get blocked.
            // If the script fails, silently ignore (translation is an optional enhancement).
            script.onerror = () => {};

            // Define callback function before appending script
            (window as any).googleTranslateElementInit = () => {
              try {
                if ((window as any).google && (window as any).google.translate) {
                  const translateDiv = document.createElement('div');
                  translateDiv.id = 'google_translate_element';
                  translateDiv.style.position = 'absolute';
                  translateDiv.style.left = '-9999px';
                  translateDiv.style.top = '-9999px';
                  translateDiv.style.visibility = 'hidden';
                  document.body.appendChild(translateDiv);

                  new (window as any).google.translate.TranslateElement(
                    {
                      pageLanguage: 'en',
                      includedLanguages: savedLangCode,
                      layout: (window as any).google.translate.TranslateElement.InlineLayout.SIMPLE,
                      autoDisplay: false,
                      multilanguagePage: false
                    },
                    'google_translate_element'
                  );

                  // Trigger translation
                  setTimeout(() => {
                    try {
                      const select = document.querySelector('.goog-te-combo') as HTMLSelectElement;
                      if (select && select.value !== savedLangCode) {
                        select.value = savedLangCode;
                        select.dispatchEvent(new Event('change'));
                      }
                    } catch (err) {
                      // Silently ignore translation trigger errors
                    }
                  }, 1500);
                }
              } catch (err) {
                // Silently ignore initialization errors
              }
            };

            if (document.body) {
              document.body.appendChild(script);
            }
          } catch (err) {
            // Silently ignore setup errors
          }
        };

        // Wait for page to load
        if (document.readyState === 'complete') {
          initializeTranslate();
        } else {
          const loadHandler = () => {
            initializeTranslate();
            window.removeEventListener('load', loadHandler);
          };
          window.addEventListener('load', loadHandler);
        }
      }, 500);

      return () => clearTimeout(timer);
    }
  }, []);

  return null;
};

export default GoogleTranslateWrapper;

