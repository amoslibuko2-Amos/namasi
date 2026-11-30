import { randomUUID, createHash } from 'node:crypto';
export class PublicError extends Error { constructor(status, message) { super(message); this.status = status; } }
const BASES = { sandbox: 'https://cybqa.pesapal.com/pesapalv3/api', live: 'https://pay.pesapal.com/v3/api' };
export function loadConfig() {
  const env = process.env;
  const mode = env.PESAPAL_ENVIRONMENT || 'sandbox';
  if (!BASES[mode]) throw new PublicError(503, 'Payment environment must be sandbox or live.');
  if (env.PESAPAL_ENABLED !== 'true') throw new PublicError(503, 'Pesapal checkout is not activated yet. Please contact Namasi.');
  for (const key of ['PESAPAL_CONSUMER_KEY', 'PESAPAL_CONSUMER_SECRET', 'PESAPAL_IPN_ID', 'SITE_URL', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN', 'PAYMENT_CATALOG_JSON']) {
    if (!env[key]) throw new PublicError(503, 'Payment setup is incomplete. Please contact Namasi.');
  }
  if (mode === 'live' && env.PESAPAL_LIVE_APPROVED !== 'true') throw new PublicError(503, 'Live payments are locked until approved products, prices, fulfilment and policies are confirmed.');
  let site, redis, catalog;
  try { site = new URL(env.SITE_URL); redis = new URL(env.UPSTASH_REDIS_REST_URL); catalog = JSON.parse(env.PAYMENT_CATALOG_JSON); } catch { throw new PublicError(503, 'Payment configuration is invalid.'); }
  if (site.protocol !== 'https:' || site.pathname !== '/' || site.search || site.hash || site.username || site.password || redis.protocol !== 'https:' || !redis.hostname.endsWith('.upstash.io')) throw new PublicError(503, 'Payment service URLs must use approved HTTPS origins.');
  if (!['USD', 'KES', 'UGX', 'TZS', 'EUR', 'GBP'].includes(catalog.currency) || !catalog.products || !catalog.shipping || !Object.keys(catalog.shipping).length || !catalog.version) throw new PublicError(503, 'An approved payment catalogue and delivery configuration are required.');
  const retentionDays = Number(env.ORDER_RETENTION_DAYS || 30);
  if (!Number.isInteger(retentionDays) || retentionDays < 7 || retentionDays > 365) throw new PublicError(503, 'Order retention must be between 7 and 365 days.');
  return { mode, base: BASES[mode], site: site.origin, redis: redis.origin, catalog, retention: retentionDays * 86400, prefix: 'namasi:' + mode + ':' };
}
export async function redis(config, command) {
  const response = await fetch(config.redis, { method: 'POST', headers: { Authorization: 'Bearer ' + process.env.UPSTASH_REDIS_REST_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(command), signal: AbortSignal.timeout(10000) });
  const data = await response.json();
  if (!response.ok || data.error) throw new PublicError(503, 'Order storage is temporarily unavailable. Do not retry payment blindly; check your payment status.');
  return data.result;
}
export async function getRecord(config, key) { const value = await redis(config, ['GET', config.prefix + key]); return value ? JSON.parse(value) : null; }
export async function putRecord(config, key, value, seconds) { await redis(config, ['SET', config.prefix + key, JSON.stringify(value), 'EX', seconds]); }
export function requireOrigin(req, config) {
  if (req.headers.origin !== config.site) throw new PublicError(403, 'Please start checkout from the configured Namasi website.');
}
export async function rateLimit(req, config, action) {
  // Vercel-managed client-IP header; never persist the raw address.
  const source = req.headers['x-vercel-forwarded-for'] || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown';
  const hash = createHash('sha256').update(String(source).split(',')[0].trim()).digest('hex');
  const key = config.prefix + 'rate:' + action + ':' + hash;
  const count = await redis(config, ['EVAL', "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],60) end; return n", 1, key]);
  if (Number(count) > (action === 'status' ? 60 : 12)) throw new PublicError(429, 'Too many payment requests. Please wait a minute.');
}
export async function pesapal(config, path, token, body) {
  const response = await fetch(config.base + path, { method: body ? 'POST' : 'GET', headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(15000) });
  let data; try { data = await response.json(); } catch { throw new PublicError(502, 'Pesapal returned an unreadable response.'); }
  const providerError = data.error && (typeof data.error !== 'object' || data.error.code || data.error.error_type || data.error.message);
  if (!response.ok || providerError || (data.status && Number(data.status) >= 400)) throw new PublicError(502, 'Pesapal could not complete this request. Please check the payment status before trying again.');
  return data;
}
export async function auth(config) {
  const data = await pesapal(config, '/Auth/RequestToken', null, { consumer_key: process.env.PESAPAL_CONSUMER_KEY, consumer_secret: process.env.PESAPAL_CONSUMER_SECRET });
  if (!data.token) throw new PublicError(502, 'Unable to authenticate with Pesapal.');
  return data.token;
}
export function integer(value, label, min = 0, max = 100000000) { if (!Number.isSafeInteger(value) || value < min || value > max) throw new PublicError(400, label + ' is invalid.'); return value; }
export function text(value, label, max = 200, required = true) { if (typeof value !== 'string' || value.length > max || (required && !value.trim()) || /[\u0000-\u001f]/.test(value)) throw new PublicError(400, label + ' is invalid.'); return value.trim(); }
export function reference(value) { const v = text(value, 'Order reference', 50); if (!/^NAM-[a-f0-9-]{36}$/.test(v)) throw new PublicError(400, 'Invalid order reference.'); return v; }
export function tracking(value) { const v = text(value, 'Tracking ID', 64); if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(v)) throw new PublicError(400, 'Invalid tracking ID.'); return v; }
export function buildQuote(body, config) {
  if (!Array.isArray(body.items) || !body.items.length || body.items.length > 20) throw new PublicError(400, 'Choose between 1 and 20 product lines.');
  const country = text(body.country, 'Delivery country', 2).toUpperCase();
  const zone = Object.hasOwn(config.catalog.shipping, country) ? config.catalog.shipping[country] : null;
  if (!zone || !/^[A-Z]{2}$/.test(country)) throw new PublicError(400, 'Checkout is unavailable for this destination. Please make an enquiry instead.');
  const seen = new Set(); let subtotalMinor = 0; let count = 0;
  const lines = body.items.map(input => {
    const id = text(input.id, 'Product', 80); const qty = integer(input.qty, 'Quantity', 1, 10);
    const variant = text(input.variant || '', 'Variant', 200, false);
    const product = Object.hasOwn(config.catalog.products, id) ? config.catalog.products[id] : null;
    if (!product || product.active !== true || !Array.isArray(product.variants) || !product.variants.includes(variant)) throw new PublicError(400, 'A selected product or variant is not approved for checkout. Please enquire about it.');
    const key = id + ':' + variant; if (seen.has(key)) throw new PublicError(400, 'Duplicate product line.'); seen.add(key);
    const unitMinor = integer(product.priceMinor, 'Configured product price', 1); count += qty;
    subtotalMinor += unitMinor * qty;
    return { id, name: text(product.name, 'Configured product name', 120), variant, qty, unitMinor };
  });
  if (count > 30) throw new PublicError(400, 'Please enquire about bulk quantities.');
  const shippingMinor = integer(zone.feeMinor, 'Configured delivery fee');
  const taxBasisPoints = integer(zone.taxBasisPoints, 'Configured tax rate', 0, 10000);
  const taxMinor = Math.round((subtotalMinor + shippingMinor) * taxBasisPoints / 10000);
  const totalMinor = integer(subtotalMinor + shippingMinor + taxMinor, 'Order total', 1);
  return { reference: 'NAM-' + randomUUID(), quoteKey: randomUUID(), mode: config.mode, version: String(config.catalog.version), currency: config.catalog.currency, country, shippingLabel: text(zone.label, 'Delivery method', 120), lines, subtotalMinor, shippingMinor, taxMinor, totalMinor, expiresAt: Date.now() + 15 * 60 * 1000 };
}
export function buyerDetails(body, quote) {
  const b = body.buyer || {}; const firstName = text(b.firstName, 'First name', 80); const lastName = text(b.lastName, 'Last name', 80); const email = text(b.email, 'Email', 200);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new PublicError(400, 'Enter a valid email address.');
  const phone = text(b.phone || '', 'Phone', 30, false); if (phone && !/^\+?[0-9 ()-]{7,30}$/.test(phone)) throw new PublicError(400, 'Enter a valid phone number.');
  if (body.acceptedTerms !== true) throw new PublicError(400, 'Accept the checkout terms before continuing.');
  return { first_name: firstName, last_name: lastName, email_address: email, phone_number: phone, country_code: quote.country, line_1: text(b.address, 'Delivery address', 200), city: text(b.city, 'City', 120) };
}
export function publicQuote(q) { return { reference: q.reference, quoteKey: q.quoteKey, mode: q.mode, currency: q.currency, country: q.country, shippingLabel: q.shippingLabel, lines: q.lines, subtotalMinor: q.subtotalMinor, shippingMinor: q.shippingMinor, taxMinor: q.taxMinor, totalMinor: q.totalMinor, expiresAt: q.expiresAt }; }
export async function verifyOrder(config, ref, id) {
  const order = await getRecord(config, 'order:' + ref);
  if (!order || order.trackingId !== id) throw new PublicError(404, 'No matching order found. Contact Namasi with your reference if you made a payment.');
  const token = await auth(config);
  const status = await pesapal(config, '/Transactions/GetTransactionStatus?orderTrackingId=' + encodeURIComponent(id), token);
  const amountMinor = Math.round(Number(status.amount) * 100);
  if (status.merchant_reference !== ref || (status.order_tracking_id && status.order_tracking_id !== id) || status.currency !== order.currency || !Number.isFinite(amountMinor) || amountMinor !== order.totalMinor) throw new PublicError(409, 'Payment details could not be matched to this order. Do not treat it as paid; contact Namasi.');
  const states = { 0: 'PENDING', 1: 'COMPLETED', 2: 'FAILED', 3: 'REVERSED' };
  const next = states[Number(status.status_code)] || 'PENDING';
  const update = { state: next, verifiedAt: new Date().toISOString() };
  // Atomic, monotonic payment state. Repeated IPNs have no fulfilment side effects.
  const lua = `local raw=redis.call('GET',KEYS[1]); if not raw then return nil end; local o=cjson.decode(raw); local u=cjson.decode(ARGV[1]); local rank={CREATED=0,READY=0,PENDING=0,FAILED=1,COMPLETED=2,REVERSED=3}; if (rank[u.state] or 0)>=(rank[o.state] or 0) then o.state=u.state end; o.verifiedAt=u.verifiedAt; local ttl=redis.call('TTL',KEYS[1]); redis.call('SET',KEYS[1],cjson.encode(o),'EX',math.max(ttl,1)); return cjson.encode(o)`;
  const saved = await redis(config, ['EVAL', lua, 1, config.prefix + 'order:' + ref, JSON.stringify(update)]);
  if (!saved) throw new PublicError(503, 'Order record is unavailable.');
  const current = JSON.parse(saved);
  return { reference: ref, trackingId: id, state: current.state, mode: current.mode, amount: current.totalMinor / 100, currency: current.currency, verifiedAt: current.verifiedAt };
}
export async function createCheckout(config, body) {
  const ref = reference(body.reference); const key = text(body.quoteKey, 'Quote key', 50);
  const quote = await getRecord(config, 'quote:' + ref);
  if (!quote || quote.quoteKey !== key || quote.expiresAt < Date.now() || quote.version !== String(config.catalog.version)) throw new PublicError(400, 'This checkout quote has expired or changed. Review a fresh total.');
  const buyer = buyerDetails(body, quote);
  const existing = await getRecord(config, 'order:' + ref);
  if (existing) {
    if (existing.state === 'READY' && existing.redirectUrl) return { redirectUrl: existing.redirectUrl, reference: ref };
    throw new PublicError(409, 'This payment has already started. Check its status or contact Namasi; do not create a second payment.');
  }
  const claimed = await redis(config, ['SET', config.prefix + 'claim:' + ref, '1', 'NX', 'EX', config.retention]);
  if (!claimed) throw new PublicError(409, 'Checkout is already starting. Please wait; do not create another payment.');
  const order = { ...quote, buyer, state: 'CREATED', createdAt: new Date().toISOString(), trackingId: null };
  // Persist before calling Pesapal; no browser-trusted amount, currency or price.
  await putRecord(config, 'order:' + ref, order, config.retention);
  const token = await auth(config);
  const result = await pesapal(config, '/Transactions/SubmitOrderRequest', token, { id: ref, currency: quote.currency, amount: quote.totalMinor / 100, description: 'Namasi Luxury Hair order ' + ref, callback_url: config.site + '/payment.html', cancellation_url: config.site + '/payment.html?cancelled=1&OrderMerchantReference=' + encodeURIComponent(ref), notification_id: process.env.PESAPAL_IPN_ID, billing_address: buyer });
  const id = tracking(result.order_tracking_id);
  let redirect; try { redirect = new URL(result.redirect_url); } catch { throw new PublicError(502, 'Pesapal did not return a valid payment page.'); }
  const expectedHost = config.mode === 'sandbox' ? 'cybqa.pesapal.com' : 'pay.pesapal.com';
  if (result.merchant_reference !== ref || redirect.protocol !== 'https:' || redirect.hostname !== expectedHost || redirect.username || redirect.password) throw new PublicError(502, 'Unexpected payment redirect. Please contact Namasi.');
  order.trackingId = id; order.redirectUrl = redirect.href; order.state = 'READY';
  await putRecord(config, 'order:' + ref, order, config.retention);
  return { redirectUrl: redirect.href, reference: ref };
}
