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
export async function submitRecommendation(input, requestId) {
  const response = await fetch('http://127.0.0.1:3002/api/submissions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': requestId },
    body: JSON.stringify(input),
  });
  if (!response.ok) throw new Error('Review submission failed');
}
