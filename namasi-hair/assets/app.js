import { products, business } from './data.js';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
// This demo uses memory only. Refreshing clears the selection. No tracking or browser storage.
const bag = new Map();
let toastTimer;
function notify(message) { const el = $('#toast'); if (!el) return; el.textContent = message; el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 3000); }
function safeNode(tag, text, className) { const el = document.createElement(tag); if (text !== undefined) el.textContent = text; if (className) el.className = className; return el; }
function money(n) { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n); }
function add(id, variant = '') { const item = products.find(p => p.id === id); if (!item) return; const key = id + ':' + variant; const existing = bag.get(key); if (existing) existing.qty++; else bag.set(key, { product: item, qty: 1, variant }); renderBag(); notify(business.kind === 'hair' ? 'Added to your demo bag.' : 'Added to your sourcing shortlist.'); }
function renderBag() { invalidatePaymentQuote(); const count = [...bag.values()].reduce((sum, item) => sum + item.qty, 0); $$('.bag-count').forEach(el => { el.textContent = String(count); }); const list = $('#bag-items'); if (!list) return; list.replaceChildren(); if (!count) list.append(safeNode('p', business.kind === 'hair' ? 'Your bag is empty. Explore the collection to find your next look.' : 'Your shortlist is empty. Explore the collection to gather inspiration.', 'muted')); let total = 0;
for (const [key, item] of bag) { const row = safeNode('div', undefined, 'bag-item'); const image = safeNode('img'); image.src = item.product.image; image.alt = item.product.alt; const copy = safeNode('div'); copy.append(safeNode('h3', item.product.name)); copy.append(safeNode('p', item.variant || item.product.category)); const controls = safeNode('div', undefined, 'qty-controls'); const less = safeNode('button', '−'); less.type = 'button'; less.setAttribute('aria-label', 'Remove one ' + item.product.name); less.addEventListener('click', () => { if (--item.qty === 0) bag.delete(key); renderBag(); }); const more = safeNode('button', '+'); more.type = 'button'; more.setAttribute('aria-label', 'Add one ' + item.product.name); more.addEventListener('click', () => { item.qty++; renderBag(); }); controls.append(less, safeNode('span', String(item.qty)), more); copy.append(controls); row.append(image, copy, safeNode('span', business.kind === 'hair' ? money(item.product.price * item.qty) : 'Quote', 'card-price')); list.append(row); total += item.product.price * item.qty; }
const totalEl = $('#bag-total'); if (totalEl) totalEl.textContent = money(total); const button = $('#bag-enquire'); if (button) button.disabled = !count; }
$$('[data-add]').forEach(button => button.addEventListener('click', () => { const variant = button.hasAttribute('data-detail-add') ? $$('.detail-options select').map(el => el.value).join(' / ') : ''; add(button.dataset.add, variant); }));
$$('[data-open-bag]').forEach(button => button.addEventListener('click', () => { renderBag(); $('#bag-dialog').showModal(); }));
$$('[data-close-dialog]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
const dialog = $('#bag-dialog'); dialog?.addEventListener('click', event => { if (event.target === dialog) { const bounds = dialog.getBoundingClientRect(); if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close(); } });
let activeFilter = 'all';
function filterCards() { const term = ($('#catalog-search')?.value || '').trim().toLowerCase(); let visible = 0; $$('[data-product-card]').forEach(card => { const show = (activeFilter === 'all' || card.dataset.category === activeFilter) && card.dataset.search.toLowerCase().includes(term); card.hidden = !show; if (show) visible++; }); if ($('#empty-state')) $('#empty-state').hidden = visible > 0; if ($('#result-count')) $('#result-count').textContent = `${visible} ${visible === 1 ? 'piece' : 'pieces'}`; }
$$('[data-filter]').forEach(button => button.addEventListener('click', () => { activeFilter = button.dataset.filter; $$('[data-filter]').forEach(el => el.setAttribute('aria-pressed', String(el === button))); filterCards(); })); $('#catalog-search')?.addEventListener('input', filterCards);
function downloadText(content, filename) { const blob = new Blob([content], { type: 'text/plain;charset=utf-8' }); const url = URL.createObjectURL(blob); const link = safeNode('a'); link.href = url; link.download = filename; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
function selectionText() { return [...bag.values()].map(item => `${item.product.name} | ${item.variant || item.product.category} | Quantity: ${item.qty}${business.kind === 'hair' ? ' | Illustrative USD unit price: ' + item.product.price : ' | Price on request'}`).join('\n'); }
$('#bag-enquire')?.addEventListener('click', () => { const text = `${business.name} — ${business.kind === 'hair' ? 'product enquiry' : 'sourcing shortlist'}\n\n${selectionText()}\n\nDEMO: This is not an order or a booking. Pricing, stock, shipping and services must be confirmed directly with the business.`; downloadText(text, 'my-enquiry.txt'); notify('Enquiry saved. Nothing has been sent or charged.'); });
$$('[data-enquiry-form]').forEach(form => form.addEventListener('submit', event => { event.preventDefault(); if (!form.reportValidity()) return; const data = new FormData(form); const lines = [`${business.name} — enquiry`, '', ...[...data.entries()].filter(([key]) => key !== 'consent').map(([key, value]) => `${key}: ${String(value)}`), '', 'DEMO: This enquiry has not been sent.']; const text = lines.join('\n'); const result = $('.form-result', form); result.replaceChildren(); result.hidden = false; result.append(safeNode('strong', business.email ? 'Your email draft is ready. It has not been sent.' : 'Your enquiry summary is ready. It has not been sent.')); result.append(safeNode('p', business.email ? 'Open the draft in your email app, review it, then send it yourself.' : 'The business email has not been configured. Download this summary; the owner must connect a real email address before launch.')); const download = safeNode('button', 'Download enquiry', 'btn secondary'); download.type = 'button'; download.addEventListener('click', () => downloadText(text, 'my-enquiry.txt')); result.append(download); if (business.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(business.email)) { const email = safeNode('a', 'Open email draft', 'btn'); email.href = `mailto:${business.email}?subject=${encodeURIComponent(business.name + ' enquiry')}&body=${encodeURIComponent(text)}`; result.append(email); } result.setAttribute('tabindex', '-1'); result.focus(); }));
// Native details navigation remains usable if JavaScript is unavailable.
document.addEventListener('click', event => { const menu = $('.mobile-menu'); if (menu?.open && !menu.contains(event.target)) menu.open = false; });
document.addEventListener('keydown', event => { if (event.key === 'Escape') { const menu = $('.mobile-menu'); if (menu) menu.open = false; } });
const params = new URLSearchParams(location.search); const service = params.get('service'); if (service && $('#service')) { const option = [...$('#service').options].find(option => option.value === service); if (option) $('#service').value = service; }

// Pesapal uses same-origin server functions. Credentials never enter this file.
let paymentQuote = null;
let paymentBusy = false;
function invalidatePaymentQuote() { paymentQuote = null; if ($('#payment-quote')) $('#payment-quote').hidden = true; if ($('#payment-confirm')) $('#payment-confirm').hidden = true; }
function checkoutItems() { return [...bag.values()].map(item => ({ id: item.product.id, qty: item.qty, variant: item.variant })); }
async function paymentRequest(action, body) {
  const response = await fetch('/api/pesapal?action=' + action, { method: body ? 'POST' : 'GET', credentials: 'omit', cache: 'no-store', headers: body ? { 'Content-Type': 'application/json' } : {}, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(45000) });
  let data; try { data = await response.json(); } catch { throw new Error('Payment setup is not available on this preview. Deploy to Vercel and complete the merchant setup.'); }
  if (!response.ok) throw new Error(data.error || 'Payment service unavailable.');
  return data;
}
function paymentError(message) { const el = $('#payment-error'); if (el) { el.textContent = message; el.hidden = false; } }
async function loadPaymentConfig() {
  const form = $('#pesapal-checkout'); if (!form) return;
  try {
    const config = await paymentRequest('config');
    if (!config.enabled) { $('#pesapal-availability').textContent = config.message || 'Pesapal is not activated yet. Please make an enquiry.'; return; }
    form.hidden = false;
    $('#pesapal-availability').textContent = config.mode === 'sandbox' ? 'Pesapal sandbox is active. Test payments only; no real fulfilment.' : 'Pesapal checkout is available for approved products and destinations.';
    $('#pesapal-mode').textContent = `Checkout currency: ${config.currency}. ${config.mode === 'sandbox' ? 'SANDBOX — use test payment details only.' : 'Review the exact charge before continuing.'}`;
    const names = new Intl.DisplayNames(['en'], { type: 'region' });
    for (const country of config.countries) { const option = safeNode('option', names.of(country)); option.value = country; $('#payment-country').append(option); }
  } catch { $('#pesapal-availability').textContent = 'Pesapal requires deployment and merchant setup. Your enquiry option remains available.'; }
}
$('#pesapal-checkout')?.addEventListener('input', () => { if (!paymentBusy) invalidatePaymentQuote(); });
$('#pesapal-checkout')?.addEventListener('submit', async event => {
  event.preventDefault();
  if (paymentBusy) return;
  if (!bag.size) { paymentError('Add a product before checkout.'); return; }
  const form = event.currentTarget; if (!form.reportValidity()) return;
  paymentBusy = true; $('#payment-review').disabled = true; $('#payment-error').hidden = true; invalidatePaymentQuote();
  try {
    const items = checkoutItems(); const country = $('#payment-country').value;
    const quote = await paymentRequest('quote', { items, country });
    if (JSON.stringify(items) !== JSON.stringify(checkoutItems()) || country !== $('#payment-country').value) throw new Error('Your selection changed. Please review the total again.');
    paymentQuote = quote;
    const el = $('#payment-quote'); el.replaceChildren(); el.hidden = false;
    const format = value => new Intl.NumberFormat('en', { style: 'currency', currency: quote.currency }).format(value / 100);
    el.append(safeNode('h3', quote.mode === 'sandbox' ? 'Sandbox checkout total' : 'Your confirmed checkout total'));
    for (const line of quote.lines) el.append(safeNode('p', `${line.qty} × ${line.name}${line.variant ? ' — ' + line.variant : ''}: ${format(line.unitMinor * line.qty)}`));
    el.append(safeNode('p', `Items: ${format(quote.subtotalMinor)}`), safeNode('p', `Delivery (${quote.shippingLabel}): ${format(quote.shippingMinor)}`), safeNode('p', `Tax: ${format(quote.taxMinor)}`), safeNode('strong', `Total charged: ${format(quote.totalMinor)} (${quote.currency})`), safeNode('p', `Reference: ${quote.reference}`, 'sample'));
    $('#payment-confirm').hidden = false;
  } catch (error) { paymentError(error.message); }
  finally { paymentBusy = false; $('#payment-review').disabled = false; }
});
$('#payment-confirm')?.addEventListener('click', async () => {
  if (!paymentQuote || paymentBusy) return;
  const form = $('#pesapal-checkout'); if (!form.reportValidity()) return;
  if (paymentQuote.expiresAt < Date.now()) { invalidatePaymentQuote(); paymentError('The quote expired. Review a new total.'); return; }
  const fields = new FormData(form); paymentBusy = true; $('#payment-confirm').disabled = true; $('#payment-review').disabled = true; $('#payment-error').hidden = true;
  try {
    const result = await paymentRequest('checkout', { reference: paymentQuote.reference, quoteKey: paymentQuote.quoteKey, acceptedTerms: fields.get('acceptedTerms') === 'on', buyer: { firstName: fields.get('firstName'), lastName: fields.get('lastName'), email: fields.get('email'), phone: fields.get('phone'), address: fields.get('address'), city: fields.get('city') } });
    const redirect = new URL(result.redirectUrl); const host = paymentQuote.mode === 'sandbox' ? 'cybqa.pesapal.com' : 'pay.pesapal.com';
    if (redirect.protocol !== 'https:' || redirect.hostname !== host) throw new Error('Unexpected payment URL. Please contact Namasi.');
    location.assign(redirect.href);
  } catch (error) { paymentError(error.message + ' Keep the displayed reference; do not create another payment if one may have started.'); }
  finally { paymentBusy = false; $('#payment-confirm').disabled = false; $('#payment-review').disabled = false; }
});
async function checkPaymentStatus() {
  const title = $('#payment-status-title'); if (!title) return;
  const message = $('#payment-status-message'); const button = $('#payment-refresh');
  const query = new URLSearchParams(location.search); const id = query.get('OrderTrackingId'); const ref = query.get('OrderMerchantReference');
  $('#payment-reference').textContent = ref ? 'Reference: ' + ref : '';
  if (!id || !ref) { title.textContent = query.has('cancelled') ? 'Checkout was left.' : 'No payment reference found.'; message.textContent = query.has('cancelled') ? 'This return does not confirm payment or a refund. If you submitted a payment, contact Namasi to check it before trying again.' : 'Open the return link from Pesapal, or contact Namasi if you have already paid.'; return; }
  button.hidden = false; button.disabled = true; title.textContent = 'Checking your payment…';
  try {
    const status = await paymentRequest('status&reference=' + encodeURIComponent(ref) + '&trackingId=' + encodeURIComponent(id));
    const labels = { COMPLETED: 'Payment verified.', PENDING: 'Payment is pending.', FAILED: 'Payment was not completed.', REVERSED: 'Payment was reversed.' };
    title.textContent = labels[status.state] || 'Payment needs review.';
    const amount = new Intl.NumberFormat('en', { style: 'currency', currency: status.currency }).format(status.amount);
    message.textContent = `${status.mode === 'sandbox' ? 'SANDBOX TEST — not a real order. ' : ''}${amount} — ${status.state}. ${status.state === 'COMPLETED' ? 'The payment was verified by the server. Delivery and order support are handled by Namasi.' : 'Do not pay again until the merchant has checked this transaction.'}`;
  } catch (error) { title.textContent = 'Payment not yet verified.'; message.textContent = error.message + ' A return URL alone does not prove payment.'; }
  finally { button.disabled = false; }
}
$('#payment-refresh')?.addEventListener('click', checkPaymentStatus);
loadPaymentConfig(); checkPaymentStatus();

renderBag();
