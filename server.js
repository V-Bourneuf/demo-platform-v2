/**
 * Okta Demo Platform — API Proxy Server
 *
 * Credentials can come from two places (in priority order):
 *   1. Request headers x-okta-org + x-okta-token  (browser-entered credentials)
 *   2. .env file VITE_OKTA_ORG_URL + VITE_OKTA_API_TOKEN  (optional fallback)
 *
 * Run: node server.js  (or via npm run dev which starts both)
 */

import express from 'express';
import cors    from 'cors';
import dotenv  from 'dotenv';

dotenv.config();

const app  = express();
const PORT = process.env.PROXY_PORT || 3001;

app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:5174'] }));
app.use(express.json());

// Health check
app.get('/ping', (_req, res) => res.json({ ok: true }));

// Proxy all Okta API calls
app.all('/api/okta/*', async (req, res) => {
  // Accept credentials from browser headers or fall back to .env
  const orgUrl   = req.headers['x-okta-org']   || process.env.VITE_OKTA_ORG_URL   || '';
  const apiToken = req.headers['x-okta-token'] || process.env.VITE_OKTA_API_TOKEN || '';

  if (!orgUrl || !apiToken) {
    return res.status(401).json({
      error: 'Missing credentials',
      message: 'Enter your Okta org URL and API token in the app settings.',
    });
  }

  // Build Okta URL — strip trailing slash from orgUrl
  const base     = orgUrl.replace(/\/$/, '');
  const oktaPath = req.path.replace('/api/okta', '/api/v1');
  const query    = req.url.includes('?') ? '?' + req.url.split('?')[1] : '';
  const url      = `${base}${oktaPath}${query}`;

  try {
    const upstream = await fetch(url, {
      method: req.method,
      headers: {
        Accept:         'application/json',
        'Content-Type': 'application/json',
        Authorization:  `SSWS ${apiToken}`,
      },
      body: ['POST', 'PUT', 'PATCH'].includes(req.method)
        ? JSON.stringify(req.body)
        : undefined,
    });

    const linkHeader = upstream.headers.get('Link');
    if (linkHeader) res.set('Link', linkHeader);

    const data = await upstream.json();
    res.status(upstream.status).json(data);
  } catch (err) {
    console.error('Proxy error:', err.message);
    res.status(502).json({ error: 'Proxy error', message: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`✅  Proxy server →  http://localhost:${PORT}`);
  console.log(`    Credentials:    browser config (or .env fallback)`);
});
