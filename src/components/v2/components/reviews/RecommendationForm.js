import { useEffect, useRef, useState } from 'react';
import { recommendationInput, submitRecommendation } from './recommendations';
import { fieldsAreValid, useRecommendationValidation } from './useRecommendationValidation';
import { AvatarPicker } from './AvatarPicker';
import translate from '../../i18n/translate';
import { useIntl } from 'react-intl';
export function RecommendationForm({ formLanguage, token, onInvitationUnavailable }) {
  const { formatMessage } = useIntl();
  const [submitted, setSubmitted] = useState(false);
  const [sendFailed, setSendFailed] = useState(false);
  const [sending, setSending] = useState(false);
  const [requestId] = useState(() => Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join(''));
  const [avatarReady, setAvatarReady] = useState(false);
  const [validFields, setValidFields] = useState(false);
  const [avatarRequested, setAvatarRequested] = useState(false);
  const uploadButton = useRef(null);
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
  function submit(event) {
    event.preventDefault();
    if (saved.current) return;
    const form = event.currentTarget;
    setAvatarRequested(true);
    if (!validateForm(form)) return;
    const input = recommendationInput(new FormData(form), true, formLanguage);
    if (!avatarReady || !input.avatar) {
      uploadButton.current?.focus();
      return;
    }
    pendingInput.current = input;
    submitDialog.current.showModal();
  }

  async function confirmSubmission() {
    const input = pendingInput.current;
    if (!input || saved.current) return;
    saved.current = true;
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
      submitDialog.current?.close();
      setSending(false);
    }
  }
  if (submitted) return <section className="recommendation-form submission-confirmation">
      <h2 ref={confirmation} tabIndex={-1}>{translate('recommendations.thanks')}</h2>
      <p>{translate('recommendations.received')}</p>
      <img className="confirmation-image" src="/images/thumps-up.png" alt="" width="1197" height="1314" />
    </section>;
  return <form className="recommendation-form" onSubmit={submit} onChange={event => setValidFields(fieldsAreValid(event.currentTarget))} noValidate>
      <fieldset>
        <legend>{translate('recommendations.aboutYou')}</legend>
        <div className="details-grid">
          <label className="field">
            <span>{translate('recommendations.displayName')} <span className="required-mark" aria-hidden="true">*</span></span>
            <input {...fieldProps('displayName')} autoComplete="name" placeholder={formatMessage({ id: 'recommendations.displayNamePlaceholder' })} />
            {fieldError('displayName')}
          </label>
          <fieldset className="relationship-field">
            <legend>{translate('recommendations.relationship')} <span className="required-mark" aria-hidden="true">*</span></legend>
            <div className="relationship-options">
              {['teammate', 'client'].map(value => (
                <label key={value}>
                  <input {...fieldProps('relationship')} type="radio" value={value} defaultChecked={value === 'teammate'} />
                  <span>
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      {value === 'teammate' ? <>
                        <circle cx="9" cy="8" r="3" /><path d="M2 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m1 3a5 5 0 0 1 5 5" />
                      </> : <>
                        <rect x="2" y="7" width="20" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M2 12a24 24 0 0 0 20 0M12 12v3" />
                      </>}
                    </svg>
                    {translate(`recommendations.${value}`)}
                  </span>
                </label>
              ))}
            </div>
            {fieldError('relationship')}
          </fieldset>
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
        <AvatarPicker onReadyChange={setAvatarReady} requiredFeedback={avatarRequested} uploadButton={uploadButton} />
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
        <button className="hero-button hero-button-chat" disabled={sending || !validFields || !avatarReady} type="submit">
          {translate('recommendations.submit')}
        </button>
        {sendFailed && <p role="alert">{translate('recommendations.sendError')}</p>}
      </div>
      <dialog ref={submitDialog} className="review-submit-dialog" aria-labelledby="review-submit-title"
        aria-describedby={sending ? undefined : 'review-submit-description'}
        onCancel={event => { if (sending) event.preventDefault(); }}
        onClose={() => { pendingInput.current = null; }}>
        {sending ? <div className="review-submit-progress" role="status">
          <span className="review-spinner" aria-hidden="true" />
          <h2 id="review-submit-title">{translate('recommendations.sending')}</h2>
        </div> : <>
          <h2 id="review-submit-title">{translate('recommendations.confirmTitle')}</h2>
          <p id="review-submit-description">{translate('recommendations.confirmDescription')}</p>
          <div className="review-dialog-actions">
            <button type="button" onClick={() => submitDialog.current.close()}>{translate('recommendations.cancel')}</button>
            <button type="button" className="review-dialog-confirm" onClick={confirmSubmission}>{translate('recommendations.confirm')}</button>
          </div>
        </>}
      </dialog>
    </form>;
}
