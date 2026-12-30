import React from 'react';
import { BrowserRouter, Switch, Route, Redirect } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';

import AiWork from './components/v2/components/AiWork';
import Main from './components/v2/components/Main';
import ReviewsPreview from './components/v2/components/reviews/ReviewsPreview';
import usePortfolioLanguage from './components/v2/i18n/usePortfolioLanguage';

function App() {
  const [language, selectLanguage] = usePortfolioLanguage();

  const renderReviews = props => (
    <ReviewsPreview {...props} language={language} selectLanguage={selectLanguage} />
  );

  return (
    <BrowserRouter>
      <Switch>
        <Route exact path='/' render={() => <Main language={language} selectLanguage={selectLanguage} />} />
        <Route exact path='/ai' render={() => <AiWork language={language} />} />
        <Route exact path='/reviews/invite/:token' render={renderReviews} />
        {process.env.NODE_ENV === 'development' && <Route exact path='/reviews' render={renderReviews} />}
        <Redirect from='/reviews' to='/' />
      </Switch>
    </BrowserRouter>
  );
}

export default App;
