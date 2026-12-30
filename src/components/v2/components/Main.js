import React from 'react';
import Navbar from './Navbar';
import { I18nProvider, LOCALES } from '../i18n';
import './Main.css';
import { AppContextProvider } from './context/AppContextProvider';
import V2content from './V2content';
import Footerv2 from './Footerv2';

function Main({ language, selectLanguage }) {
  const english = language === 'en';

  return (
    <AppContextProvider>
      <I18nProvider
        locale={english ? LOCALES.ENGLISH : LOCALES.SPANISH}
      >
        <Navbar locale={english} changeLanguage={selectLanguage} />
        <V2content locale={english} />
        <Footerv2 />
      </I18nProvider>
    </AppContextProvider>
  );
}

export default Main;
