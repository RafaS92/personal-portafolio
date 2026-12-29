import rules from '../src/components/v2/components/reviews/recommendationRules.json' with { type: 'json' };

const oneWord = new RegExp('^(?:' + rules.oneWordPattern + ')$', 'u');

export async function receiveSubmission(req, res) {
  if (req.method !== 'POST') return res.writeHead(405, { Allow: 'POST' }).end();
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
    return res.writeHead(415).end();
  }

  const chunks = [];
  let bytes = 0;
  try {
    for await (const chunk of req) {
      bytes += chunk.length;
      if (bytes > 512 * 1024) return res.writeHead(413).end();
      chunks.push(chunk);
    }
    const review = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!['en', 'es'].includes(review?.formLanguage)) return res.writeHead(422).end();

    for (const [field, rule] of Object.entries(rules.fields)) {
      const text = review[field];
      if (typeof text !== 'string' || (rule.required && !text.trim()) || [...text].length > rule.limit) {
        return res.writeHead(422).end();
      }
    }
    if (!oneWord.test(review.oneWord)) return res.writeHead(422).end();

    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ received: true, formLanguage: review.formLanguage }));
  } catch {
    res.writeHead(400).end();
  }
}
