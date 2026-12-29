import illustration from './assets/desk.png';
import translate from '../../i18n/translate';
import { useIntl } from 'react-intl';
export function InvitationIntro() {
  const { formatMessage } = useIntl();
  const heading = formatMessage({ id: 'recommendations.heading' });
  return <section className="invitation-intro" aria-labelledby="invitation-title">
      <p className="eyebrow">
        {translate('recommendations.welcome')}
        <img src="/images/taco-min.png" alt="" width="24" height="24" />
      </p>
      <h1 id="invitation-title">{heading.slice(0, -1)}<span>{heading.slice(-1)}</span></h1>
      <p className="greeting">{translate('recommendations.introduction')}</p>
      <img className="rafa-illustration" src={illustration} alt="" width="1536" height="1024" />
    </section>;
}
