import { PublicError, loadConfig, requireOrigin, rateLimit, buildQuote, publicQuote, putRecord, createCheckout, verifyOrder, reference, tracking } from '../lib/pesapal.js';
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const action = String(req.query?.action || 'config');
  try {
    if (action === 'config') {
      if (req.method !== 'GET') throw new PublicError(405, 'Use GET.');
      try { const c = loadConfig(); return res.status(200).json({ enabled: true, mode: c.mode, currency: c.catalog.currency, countries: Object.keys(c.catalog.shipping) }); }
      catch (error) { return res.status(200).json({ enabled: false, mode: 'sandbox', message: error instanceof PublicError ? error.message : 'Payment setup is incomplete.' }); }
    }
    const config = loadConfig();
    if (action === 'ipn') {
      if (!['POST', 'GET'].includes(req.method)) throw new PublicError(405, 'Use GET or POST.');
      let body = req.method === 'GET' ? req.query : req.body;
      if (typeof body === 'string') { try { body = JSON.parse(body); } catch { throw new PublicError(400, 'Invalid IPN payload.'); } }
      const type = body?.OrderNotificationType;
      if (type !== 'IPNCHANGE') throw new PublicError(400, 'Unsupported payment notification.');
      const ref = reference(body.OrderMerchantReference); const id = tracking(body.OrderTrackingId);
      // An IPN is a notification, not proof of payment. Query Pesapal independently.
      await verifyOrder(config, ref, id);
      return res.status(200).json({ orderNotificationType: type, orderTrackingId: id, orderMerchantReference: ref, status: 200 });
    }
    if (action === 'status') {
      if (req.method !== 'GET') throw new PublicError(405, 'Use GET.');
      await rateLimit(req, config, action);
      return res.status(200).json(await verifyOrder(config, reference(req.query.reference), tracking(req.query.trackingId)));
    }
    if (!['quote', 'checkout'].includes(action)) throw new PublicError(404, 'Unknown payment route.');
    if (req.method !== 'POST') throw new PublicError(405, 'Use POST.');
    requireOrigin(req, config);
    if (!String(req.headers['content-type'] || '').startsWith('application/json')) throw new PublicError(415, 'Use JSON.');
    const encoded = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
    if (Buffer.byteLength(encoded) > 12000) throw new PublicError(413, 'Checkout request is too large.');
    let body; try { body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; } catch { throw new PublicError(400, 'Invalid request.'); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new PublicError(400, 'Invalid checkout request.');
    await rateLimit(req, config, action);
    if (action === 'quote') {
      const quote = buildQuote(body, config); await putRecord(config, 'quote:' + quote.reference, quote, 900);
      return res.status(200).json(publicQuote(quote));
    }
    return res.status(200).json(await createCheckout(config, body));
  } catch (error) {
    // Never expose credentials, provider tokens, raw database errors or customer data.
    const code = error instanceof PublicError ? error.status : 502;
    const message = error instanceof PublicError ? error.message : 'Payment service is temporarily unavailable. Check payment status before retrying.';
    if (action === 'ipn') return res.status(code).json({ status: 500, error: message });
    return res.status(code).json({ error: message });
  }
}
