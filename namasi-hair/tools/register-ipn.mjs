// Run locally in a trusted environment, not as a public website endpoint.
// This registers the deployed public IPN URL only; it does not charge a payment.
const mode = process.env.PESAPAL_ENVIRONMENT || 'sandbox';
const base = { sandbox: 'https://cybqa.pesapal.com/pesapalv3/api', live: 'https://pay.pesapal.com/v3/api' }[mode];
if (!base || !process.env.SITE_URL || !process.env.PESAPAL_CONSUMER_KEY || !process.env.PESAPAL_CONSUMER_SECRET) throw new Error('Set sandbox/live mode, SITE_URL and private credentials in your local environment.');
const origin = new URL(process.env.SITE_URL);
if (origin.protocol !== 'https:' || origin.pathname !== '/' || origin.search || origin.hash) throw new Error('SITE_URL must be the approved HTTPS origin.');
async function request(path, body, token) {
  const r = await fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
  const d = await r.json(); const providerError = d.error && (typeof d.error !== 'object' || d.error.code || d.error.error_type || d.error.message); if (!r.ok || providerError) throw new Error('Pesapal registration failed. Check the account configuration.'); return d;
}
const a = await request('/Auth/RequestToken', { consumer_key: process.env.PESAPAL_CONSUMER_KEY, consumer_secret: process.env.PESAPAL_CONSUMER_SECRET });
if (!a.token) throw new Error('Pesapal authentication failed.');
const result = await request('/URLSetup/RegisterIPN', { url: origin.origin + '/api/pesapal?action=ipn', ipn_notification_type: 'POST' }, a.token);
if (!result.ipn_id) throw new Error('No IPN registration ID returned.');
console.log('Set PESAPAL_IPN_ID in Vercel to:', result.ipn_id);
