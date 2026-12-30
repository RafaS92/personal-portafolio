import { useEffect, useRef, useState } from 'react';
import { recommendationInput, submitRecommendation } from './recommendations';
import { useRecommendationValidation } from './useRecommendationValidation';
import { AvatarPicker } from './AvatarPicker';
import translate from '../../i18n/translate';
import { useIntl } from 'react-intl';
export function RecommendationForm({ formLanguage, token, onInvitationUnavailable }) {
  const { formatMessage } = useIntl();
  const [submitted, setSubmitted] = useState(false);
  const [sendFailed, setSendFailed] = useState(false);
  const [sending, setSending] = useState(false);
  const [requestId] = useState(() => Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join(''));
  const [avatarWorking, setAvatarWorking] = useState(false);
  const [showChoice, setShowChoice] = useState(false);
  const {
    fieldProps,
    fieldError,
    validateForm
  } = useRecommendationValidation();
  const submitDialog = useRef(null);
  const pendingInput = useRef(null);
  const saved = useRef(false);
  const confirmation = useRef(null);
  useEffect(() => {
    if (submitted) confirmation.current?.focus();
  }, [submitted]);
  useEffect(() => {
    if (!avatarWorking) setShowChoice(false);
  }, [avatarWorking]);
  function submit(event) {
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
    pendingInput.current = recommendationInput(new FormData(form), !skipAvatar, formLanguage);
    submitDialog.current.showModal();
  }

  async function confirmSubmission() {
    const input = pendingInput.current;
    if (!input || saved.current) return;
    saved.current = true;
    submitDialog.current.close();
    setSending(true);
    setSendFailed(false);
    try {
      const status = await submitRecommendation(input, requestId, token);
      if (status === 404 || status === 410) {
        onInvitationUnavailable(status);
        return;
      }
      setSubmitted(true);
    } catch {
      saved.current = false;
      setSendFailed(true);
    } finally {
      setSending(false);
    }
  }
  if (submitted) return <section className="recommendation-form submission-confirmation">
      <h2 ref={confirmation} tabIndex={-1}>{translate('recommendations.thanks')}</h2>
      <p>{translate('recommendations.received')}</p>
      <img className="confirmation-image" src="/images/thumps-up.png" alt="" width="1197" height="1314" />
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
            <button disabled={sending} type="submit" value="without-avatar">{translate('recommendations.skipAvatar')}</button>
          </div> : <button className="hero-button hero-button-chat" disabled={sending} type="submit">
          {translate('recommendations.submit')}
        </button>}
        {sendFailed && <p role="alert">{translate('recommendations.sendError')}</p>}
      </div>
      <dialog ref={submitDialog} className="review-submit-dialog" aria-labelledby="review-submit-title"
        aria-describedby="review-submit-description" onClose={() => { pendingInput.current = null; }}>
        <h2 id="review-submit-title">{translate('recommendations.confirmTitle')}</h2>
        <p id="review-submit-description">{translate('recommendations.confirmDescription')}</p>
        <div className="review-dialog-actions">
          <button type="button" onClick={() => submitDialog.current.close()}>{translate('recommendations.cancel')}</button>
          <button type="button" className="review-dialog-confirm" onClick={confirmSubmission}>{translate('recommendations.confirm')}</button>
        </div>
      </dialog>
    </form>;
}
