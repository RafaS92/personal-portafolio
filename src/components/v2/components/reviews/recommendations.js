export function recommendationInput(data, includeAvatar, formLanguage) {
  const text = name => String(data.get(name) ?? '').trim();
  const entry = {
    formLanguage,
    displayName: text('displayName'),
    relationship: text('relationship'),
    title: text('title'),
    organization: text('organization'),
    oneWord: text('oneWord'),
    recommendation: text('recommendation'),
    avatar: null
  };
  if (includeAvatar) {
    const id = text('avatarId');
    const thumbnail = text('avatarImage');
    if (id) entry.avatar = {
      kind: 'gallery',
      id
    };else if (thumbnail) entry.avatar = {
      kind: 'photo',
      thumbnail
    };
  }
  return entry;
}
export const reviewsApiUrl = (process.env.REACT_APP_REVIEWS_API_URL || 'http://127.0.0.1:3002/api').replace(/\/+$/, '');
const invitationUrl = token => reviewsApiUrl + '/invitations/' + encodeURIComponent(token);

export async function checkInvitation(token, signal) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return 404;
  const response = await fetch(invitationUrl(token), { signal, cache: 'no-store' });
  return response.status;
}

export async function submitRecommendation(input, requestId, token) {
  const response = await fetch(token ? invitationUrl(token) : reviewsApiUrl + '/submissions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': requestId },
    body: JSON.stringify(input),
  });
  if (token && [404, 410].includes(response.status)) return response.status;
  if (!response.ok) throw new Error('Review submission failed');
  return response.status;
}
