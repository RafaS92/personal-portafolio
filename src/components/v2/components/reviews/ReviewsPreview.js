import React, { useContext, useEffect, useState } from 'react';
import Navbar from '../Navbar';
import { I18nProvider, LOCALES } from '../../i18n';
import { AppContextProvider } from '../context/AppContextProvider';
import AppContext from '../context/AppContext';
import { InvitationIntro } from './InvitationIntro';
import { checkInvitation } from './recommendations';
import { RecommendationForm } from './RecommendationForm';
import { useIntl } from 'react-intl';
import './Reviews.css';

function ReviewsContent({ language, token }) {
  const { darkmode } = useContext(AppContext);
  const { formatMessage } = useIntl();
  const [inviteStatus, setInviteStatus] = useState(token ? 0 : 204);
  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    checkInvitation(token, controller.signal).then(setInviteStatus).catch(() => {
      if (!controller.signal.aborted) setInviteStatus(503);
    });
    return () => controller.abort();
  }, [token]);
  const title = formatMessage({ id: 'recommendations.documentTitle' });
  useEffect(() => {
    const previous = document.title;
    document.title = title;
    return () => { document.title = previous; };
  }, [title]);

  let content;
  if (inviteStatus === 204) {
    content = <RecommendationForm formLanguage={language} token={token} onInvitationUnavailable={setInviteStatus} />;
  } else if (inviteStatus === 0 || inviteStatus === 404) {
    content = <p role="status" className="invitation-status">
      {inviteStatus === 0 && <span className="review-spinner" aria-hidden="true" />}
      {formatMessage({ id: inviteStatus === 0 ? 'recommendations.checkInvite' : 'recommendations.missingInvitation' })}
    </p>;
  } else {
    content = <section className="recommendation-form submission-confirmation" aria-live="polite">
      <h2>{formatMessage({ id: 'recommendations.sorry' })}</h2>
      <p className="invitation-status">{formatMessage({ id: inviteStatus === 410 ? 'recommendations.usedInvite' : 'recommendations.inviteUnavailable' })}</p>
      <img className="confirmation-image" src="/images/sorry.png" alt="" width="1198" height="1313" />
    </section>;
  }

  return (
    <div lang={language} className={`reviews-content portfolio-theme portfolio-theme--${darkmode.darkTheme ? 'dark' : 'light'}`}>
      <main className="page-width invitation">
        <InvitationIntro />
        {content}
      </main>
    </div>
  );
}

export default function ReviewsPreview({ match }) {
  const [language, setLanguage] = useState('en');
  const english = language === 'en';

  return (
    <AppContextProvider>
      <I18nProvider locale={english ? LOCALES.ENGLISH : LOCALES.SPANISH}>
        <div className="reviews-page">
          <Navbar locale={english} changeLanguage={setLanguage} />
          <ReviewsContent key={match.url} language={language} token={match.params.token} />
        </div>
      </I18nProvider>
    </AppContextProvider>
  );
}
