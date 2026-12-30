import { useEffect, useState } from 'react';

const preferenceKey = 'portfolio.language';
const spanishCountries = new Set([
  'AR', 'BO', 'CL', 'CO', 'CR', 'CU', 'DO', 'EC', 'ES', 'GQ', 'GT',
  'HN', 'MX', 'NI', 'PA', 'PE', 'PR', 'PY', 'SV', 'UY', 'VE',
]);

function readPreference() {
  try {
    const saved = window.localStorage.getItem(preferenceKey);
    return saved === 'en' || saved === 'es' ? saved : null;
  } catch {
    return null;
  }
}

export default function usePortfolioLanguage() {
  const [preference, setPreference] = useState(readPreference);
  const [countryLanguage, setCountryLanguage] = useState('en');
  const language = preference || countryLanguage;

  useEffect(() => {
    if (preference) return;
    let lastDetectedLanguage = 'en';
    let activeRequest;

    async function detectLanguage() {
      activeRequest?.abort();
      const controller = new AbortController();
      activeRequest = controller;
      const timer = setTimeout(() => controller.abort(), 10000);
      try {
        const response = await fetch('https://api.country.is/', {
          signal: controller.signal,
          cache: 'no-store',
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
        });
        if (!response.ok) return;
        const { country } = await response.json();
        const nextLanguage = spanishCountries.has(country) ? 'es' : 'en';
        if (!controller.signal.aborted && nextLanguage !== lastDetectedLanguage) {
          lastDetectedLanguage = nextLanguage;
          setCountryLanguage(nextLanguage);
        }
      } catch {
        // Keep the current language if the country lookup is unavailable.
      } finally {
        clearTimeout(timer);
      }
    }

    detectLanguage();
    window.addEventListener('focus', detectLanguage);
    window.addEventListener('online', detectLanguage);
    return () => {
      activeRequest?.abort();
      window.removeEventListener('focus', detectLanguage);
      window.removeEventListener('online', detectLanguage);
    };
  }, [preference]);

  useEffect(() => {
    if (document.documentElement.lang !== language) {
      document.documentElement.lang = language;
    }
  }, [language]);

  function selectLanguage(nextLanguage) {
    setPreference(nextLanguage);
    try {
      window.localStorage.setItem(preferenceKey, nextLanguage);
    } catch {
      // The selection still applies for this visit when storage is unavailable.
    }
  }

  return [language, selectLanguage];
}
