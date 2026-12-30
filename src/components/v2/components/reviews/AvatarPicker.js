import { useEffect, useRef, useState } from 'react';
import translate from '../../i18n/translate';
import { useIntl } from 'react-intl';
import { portraits, portraitUrl } from './avatars';
import { reviewsApiUrl } from './recommendations';

const avatarUrl = process.env.REACT_APP_REVIEWS_AVATAR_URL || reviewsApiUrl + '/avatar';

// Keep the entire frame, including on portrait-oriented phone photos.
async function resize(image, maxSide) {
  const bitmap = await createImageBitmap(image);
  try {
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    bitmap.close();
  }
}
export function AvatarPicker({
  onReadyChange, requiredFeedback, uploadButton
}) {
  const { formatMessage } = useIntl();
  const [gallery, setGallery] = useState(false);
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState('');
  const current = useRef(null);
  const fileInput = useRef(null);
  const chooseButton = useRef(null);
  const working = notice === 'working';
  useEffect(() => {
    onReadyChange(Boolean(selected) && !working);
  }, [selected, working, onReadyChange]);
  useEffect(() => () => current.current?.abort(), []);
  function stop() {
    current.current?.abort();
    current.current = null;
    setNotice('');
  }
  async function generate(file) {
    stop();
    setGallery(false);
    const job = new AbortController();
    current.current = job;
    setNotice('working');
    try {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setNotice('invalid');
        return;
      }
      let photo;
      try {
        const canvas = await resize(file, 1280);
        photo = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .88));
      } catch {
        if (!job.signal.aborted) setNotice('invalid');
        return;
      }
      if (!photo) throw new Error('Unable to prepare photo');
      const response = await fetch(avatarUrl, {
        method: 'POST',
        signal: job.signal,
        body: photo
      });
      if (!response.ok) throw new Error('Avatar service unavailable');
      const result = await response.json();
      if (job.signal.aborted) return;
      if (result.outcome === 'none') return setNotice('none');
      if (result.outcome === 'multiple') return setNotice('multiple');
      if (result.outcome !== 'ready' || !result.image?.startsWith('data:image/png;base64,')) {
        throw new Error('Unexpected avatar result');
      }
      const thumbnail = await resize(await (await fetch(result.image)).blob(), 154);
      if (job.signal.aborted) return;
      setSelected({
        kind: 'photo',
        value: thumbnail.toDataURL('image/png'),
        original: result.image
      });
      setNotice('ready');
    } catch {
      if (!job.signal.aborted) setNotice('unavailable');
    } finally {
      if (current.current === job) current.current = null;
    }
  }
  const showRequired = requiredFeedback && !selected && !working;
  return <fieldset className="avatar-picker">
      <legend>{translate('recommendations.avatar.label')} <span className="required-mark" aria-hidden="true">*</span></legend>
      <p className="avatar-hint">{translate('recommendations.avatar.hint')}</p>
      <input type="hidden" name="avatarId" value={selected?.kind === 'gallery' ? selected.value : ''} />
      {selected?.kind === 'photo' && <input type="hidden" name="avatarImage" value={selected.value} />}
      <div className="avatar-actions">
        {(working || selected) && <div className="selected-portrait">
            {working ? <div className="avatar-loading" aria-hidden="true"><span className="review-spinner" /></div> : selected && <img className="portrait" src={selected.kind === 'gallery' ? portraitUrl(selected.value) : selected.value} alt={formatMessage({ id: 'recommendations.avatar.selected' })} width="77" height="77" />}
          </div>}
        <div className="avatar-controls">
          <button ref={uploadButton} aria-describedby={showRequired ? 'avatar-error' : undefined} type="button" onClick={() => fileInput.current?.click()}>{translate('recommendations.avatar.upload')}</button>
          <button ref={chooseButton} type="button" aria-expanded={gallery} onClick={() => setGallery(!gallery)}>{translate('recommendations.avatar.choose')}</button>
          {selected?.kind === 'photo' && !working && <a className="avatar-download" href={selected.original} download="avatar.png">
              {translate('recommendations.avatar.download')}
            </a>}
          {(working || selected) && (
            <button type="button" onClick={() => {
              stop();
              if (!working) setSelected(null);
              chooseButton.current?.focus();
            }}>
              {translate(working ? 'recommendations.avatar.cancel' : 'recommendations.avatar.remove')}
            </button>
          )}
        </div>
      </div>
      {showRequired && <p id="avatar-error" className="field-error" role="alert">{translate('recommendations.avatar.required')}</p>}
      <p className="avatar-status" role="status">{notice && translate(`recommendations.avatar.${notice}`)}</p>
      <input hidden type="file" accept="image/jpeg,image/png,image/webp" ref={fileInput} onChange={event => {
      const next = event.currentTarget.files?.[0];
      event.currentTarget.value = '';
      if (next) void generate(next);
    }} />
      {gallery && <div className="portrait-grid">
        {portraits.map((id, i) => <button key={id} type="button" aria-label={`${formatMessage({ id: 'recommendations.avatar.label' })} ${i + 1}`} aria-pressed={selected?.kind === 'gallery' && selected.value === id} onClick={() => {
        stop();
        setSelected({
          kind: 'gallery',
          value: id
        });
        setGallery(false);
      }}>
            <img src={portraitUrl(id)} alt="" width="64" height="64" />
          </button>)}
      </div>}
    </fieldset>;
}
