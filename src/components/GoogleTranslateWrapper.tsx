import { useEffect } from 'react';

const GoogleTranslateWrapper: React.FC = () => {
  useEffect(() => {
    // Check if user has selected a language
    const savedLangCode = localStorage.getItem('seahome_user_language_code');
    
    if (savedLangCode) {
      // Initialize Google Translate with saved language
      const initializeTranslate = () => {
        try {
          // Remove existing elements
          const existingScript = document.getElementById('google-translate-script');
          const existingWidget = document.getElementById('google_translate_element');
          
          if (existingScript) existingScript.remove();
          if (existingWidget) existingWidget.remove();

          // Create script
          const script = document.createElement('script');
          script.id = 'google-translate-script';
          script.type = 'text/javascript';
          script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
          script.async = true;
          script.onerror = () => {
            console.warn('Google Translate script failed to load');
          };

          // Define callback function before appending script
          (window as any).googleTranslateElementInit = () => {
            try {
              if ((window as any).google && (window as any).google.translate) {
                const translateDiv = document.createElement('div');
                translateDiv.id = 'google_translate_element';
                translateDiv.style.position = 'absolute';
                translateDiv.style.left = '-9999px';
                translateDiv.style.top = '-9999px';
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
                    console.warn('Error triggering translation:', err);
                  }
                }, 1000);
              }
            } catch (err) {
              console.warn('Error initializing Google Translate:', err);
            }
          };

          document.body.appendChild(script);
        } catch (err) {
          console.warn('Error setting up Google Translate:', err);
        }
      };

      // Wait for page to load
      if (document.readyState === 'complete') {
        initializeTranslate();
      } else {
        window.addEventListener('load', initializeTranslate);
      }
    }
  }, []);

  return null;
};

export default GoogleTranslateWrapper;

