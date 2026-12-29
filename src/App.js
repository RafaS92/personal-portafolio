import React from 'react';
import { BrowserRouter, Switch, Route, Redirect } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';

import AiWork from './components/v2/components/AiWork';
import Main from './components/v2/components/Main';

import ReviewsPreview from './components/v2/components/reviews/ReviewsPreview';

class App extends React.Component {
  render() {
    return (
      <div>
        <BrowserRouter>
          <Switch>
            <Route exact path='/' component={Main} />
            <Route exact path='/ai' component={AiWork} />
            <Route exact path='/reviews/invite/:token' component={ReviewsPreview} />
            {process.env.NODE_ENV === 'development' && <Route exact path='/reviews' component={ReviewsPreview} />}
            <Redirect from='/reviews' to='/' />
          </Switch>
        </BrowserRouter>
      </div>
    );
  }
}

export default App;
