export function recommendationInput(data, includeAvatar) {
  const text = name => String(data.get(name) ?? '').trim();
  const entry = {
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
export function saveDemoRecommendation(input) {
  const id = crypto.randomUUID();
  const entry = {
    ...input,
    id,
    invitationId: 'demo',
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  localStorage.setItem(`recommendation-app.submission.${id}`, JSON.stringify(entry));
}
export function submitInvitation(token, requestId, input) {
  return fetch('/api/invitations/' + token, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': requestId
    },
    body: JSON.stringify(input)
  });
}
