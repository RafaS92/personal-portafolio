import React, { useContext, useEffect, useState } from 'react';
import Navbar from '../Navbar';
import { I18nProvider, LOCALES } from '../../i18n';
import { AppContextProvider } from '../context/AppContextProvider';
import AppContext from '../context/AppContext';
import { InvitationIntro } from './InvitationIntro';
import { RecommendationForm } from './RecommendationForm';
import { useIntl } from 'react-intl';
import './Reviews.css';

function ReviewsContent({ language }) {
  const { darkmode } = useContext(AppContext);
  const { formatMessage } = useIntl();
  const title = formatMessage({ id: 'recommendations.documentTitle' });
  useEffect(() => {
    const previous = document.title;
    document.title = title;
    return () => { document.title = previous; };
  }, [title]);

  return (
    <div lang={language} className={`reviews-content portfolio-theme portfolio-theme--${darkmode.darkTheme ? 'dark' : 'light'}`}>
      <main className="page-width invitation">
        <InvitationIntro />
        <RecommendationForm formLanguage={language} />
      </main>
    </div>
  );
}

export default function ReviewsPreview() {
  const [language, setLanguage] = useState('en');
  const english = language === 'en';

  return (
    <AppContextProvider>
      <I18nProvider locale={english ? LOCALES.ENGLISH : LOCALES.SPANISH}>
        <div className="reviews-page">
          <Navbar locale={english} changeLanguage={setLanguage} />
          <ReviewsContent language={language} />
        </div>
      </I18nProvider>
    </AppContextProvider>
  );
}
