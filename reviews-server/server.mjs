import { createServer } from 'node:http';
import { avatarEndpoint } from './avatar.mjs';

import { receiveSubmission } from './submissions.mjs';

const origins = new Set(['http://127.0.0.1:3000', 'http://localhost:3000']);
const generateAvatar = avatarEndpoint(process.env);

createServer((req, res) => {
  if (req.url !== '/api/avatar' && req.url !== '/api/submissions') {
    res.writeHead(404).end();
    return;
  }
  if (!origins.has(req.headers.origin)) {
    res.writeHead(403).end();
    return;
  }
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
  res.setHeader('Vary', 'Origin');
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Methods': 'POST',
      'Access-Control-Allow-Headers': 'Content-Type, Idempotency-Key',
    }).end();
    return;
  }
  if (req.url === '/api/submissions') return receiveSubmission(req, res);
  return generateAvatar(req, res);
}).listen(3002, '127.0.0.1', () => {
  console.log('Reviews avatar service listening on http://127.0.0.1:3002');
});
