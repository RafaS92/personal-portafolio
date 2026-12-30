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
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);

    async function detectLanguage() {
      let detected = 'en';
      try {
        const response = await fetch('https://api.country.is/', {
          signal: controller.signal,
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
        });
        if (response.ok && spanishCountries.has((await response.json()).country)) {
          detected = 'es';
        }
      } catch {
        // An unavailable lookup uses the English fallback.
      } finally {
        clearTimeout(timer);
        if (!controller.signal.aborted) setCountryLanguage(detected);
      }
    }

    detectLanguage();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [preference]);

  useEffect(() => {
    document.documentElement.lang = language;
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
