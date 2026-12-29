import { useEffect, useRef, useState } from 'react';
import { recommendationInput, sendDemoRecommendation, saveDemoRecommendation, submitInvitation } from './recommendations';
import { useRecommendationValidation } from './useRecommendationValidation';
import { AvatarPicker } from './AvatarPicker';
import translate from '../../i18n/translate';
import { useIntl } from 'react-intl';
export function RecommendationForm({
  token, formLanguage
}) {
  const { formatMessage } = useIntl();
  const [submitted, setSubmitted] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [sending, setSending] = useState(false);
  const [requestId] = useState(() => Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join(''));
  const [avatarWorking, setAvatarWorking] = useState(false);
  const [showChoice, setShowChoice] = useState(false);
  const {
    fieldProps,
    fieldError,
    validateForm
  } = useRecommendationValidation();
  const saved = useRef(false);
  const confirmation = useRef(null);
  useEffect(() => {
    if (submitted) confirmation.current?.focus();
  }, [submitted]);
  useEffect(() => {
    if (!avatarWorking) setShowChoice(false);
  }, [avatarWorking]);
  async function submit(event) {
    event.preventDefault();
    if (saved.current) return;
    const form = event.currentTarget;
    if (!validateForm(form)) return;
    const button = event.nativeEvent.submitter;
    const skipAvatar = button instanceof HTMLButtonElement && button.value === 'without-avatar';
    if (avatarWorking && !skipAvatar) {
      setShowChoice(true);
      return;
    }
    saved.current = true;
    setSending(true);
    setSaveError(null);
    try {
      const input = recommendationInput(new FormData(form), !skipAvatar, formLanguage);
      if (token) {
        const response = await submitInvitation(token, requestId, input);
        if (response.status === 410) {
          setSaveError('usedInvite');
          return;
        }
        if (response.status !== 201 && response.status !== 204) throw new Error('Submission failed');
      } else {
        await sendDemoRecommendation(input);
        try {
          saveDemoRecommendation(input);
        } catch {
          saved.current = false;
          setSaveError('saveError');
          return;
        }
      }
      setSubmitted(true);
    } catch {
      saved.current = false;
      setSaveError('sendError');
    } finally {
      setSending(false);
    }
  }
  if (submitted) return <section className="recommendation-form submission-confirmation">
      <h2 ref={confirmation} tabIndex={-1}>{translate('recommendations.thanks')}</h2>
      <p>{token ? translate('recommendations.received') : translate('recommendations.savedLocally')}</p>
    </section>;
  return <form className="recommendation-form" onSubmit={submit} noValidate>
      <fieldset>
        <legend>{translate('recommendations.aboutYou')}</legend>
        <div className="details-grid">
          <label className="field">
            <span>{translate('recommendations.displayName')} <span className="required-mark" aria-hidden="true">*</span></span>
            <input {...fieldProps('displayName')} autoComplete="name" placeholder={formatMessage({ id: 'recommendations.displayNamePlaceholder' })} />
            {fieldError('displayName')}
          </label>
          <label className="field">
            <span>{translate('recommendations.relationship')} <span className="required-mark" aria-hidden="true">*</span></span>
            <input {...fieldProps('relationship')} placeholder={formatMessage({ id: 'recommendations.relationshipPlaceholder' })} />
            {fieldError('relationship')}
          </label>
          <label className="field">
            <span>{translate('recommendations.role')}</span>
            <input {...fieldProps('title')} autoComplete="organization-title" placeholder={formatMessage({ id: 'recommendations.rolePlaceholder' })} />
            {fieldError('title')}
          </label>
          <label className="field">
            <span>{translate('recommendations.organization')}</span>
            <input {...fieldProps('organization')} autoComplete="organization" placeholder={formatMessage({ id: 'recommendations.organizationPlaceholder' })} />
            {fieldError('organization')}
          </label>
        </div>
        <AvatarPicker onWorkingChange={setAvatarWorking} />
      </fieldset>

      <label className="field">
        <span>{translate('recommendations.oneWord')} <span className="required-mark" aria-hidden="true">*</span></span>
        <input {...fieldProps('oneWord')} />
        {fieldError('oneWord')}
      </label>

      <label className="field writing-field">
        <span className="writing-label">
          {translate('recommendations.recommendation')} <span className="required-mark" aria-hidden="true">*</span>
        </span>
        <textarea {...fieldProps('recommendation')} rows={6} placeholder={formatMessage({ id: 'recommendations.recommendationPlaceholder' })} />
        {fieldError('recommendation')}
      </label>

      <div className="form-actions">
        {showChoice && avatarWorking ? <div className="submission-choice" role="group" aria-label={formatMessage({ id: 'recommendations.avatar.working' })}>
            <p>{translate('recommendations.pendingAvatar')}</p>
            <button type="button" onClick={() => setShowChoice(false)}>{translate('recommendations.wait')}</button>
            <button disabled={sending || saveError === 'usedInvite'} type="submit" value="without-avatar">{translate('recommendations.skipAvatar')}</button>
          </div> : <button className="hero-button hero-button-chat" disabled={sending || saveError === 'usedInvite'} type="submit">
          {translate('recommendations.submit')}
        </button>}
        {saveError && <p role="alert">{translate(`recommendations.${saveError}`)}</p>}
      </div>
    </form>;
}
