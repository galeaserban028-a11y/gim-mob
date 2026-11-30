/**
 * Atelia Build — server AI (Cloudflare Worker + Workers AI, plan gratuit).
 * Primește o descriere în română și întoarce un „spec” JSON de proiect.
 * Cheia nu ajunge niciodată în browser: Workers AI se folosește prin binding-ul env.AI.
 * Pe planul Workers Free nu se poate depăși alocarea zilnică gratuită → nu apar costuri.
 */
const SYS = `Ești asistentul de proiectare Atelia Build. Transformi descrierea clientului într-un JSON STRICT, fără alt text.
Schema:
{"kind":"bucatarie"|"dulap","name":string,"layout":"I"|"L"|"U",
 "runs":{"back":mm,"left":mm,"right":mm},"height":mm,
 "tall":["fridge"|"oven"|"pantry"],"ovenUnder":bool,"sink":bool,"hob":bool,"dishwasher":bool,"upper":bool,
 "colors":{"body":string,"front":string,"counter":string},"notes":[string]}
Reguli: toate dimensiunile în milimetri (3,2 m = 3200). "back" = peretele principal. "left"/"right" doar pentru L/U, altfel 0.
"height" = înălțimea camerei dacă e dată, altfel 2600. Culorile în cuvinte simple (alb, gri, negru, stejar, nuc, beton, marmură) sau cod Egger (ex. H1145).
"tall": coloane cerute explicit (frigider în coloană → fridge, cuptor în coloană → oven, cămară → pantry). "ovenUnder": cuptor sub plită.
"upper": false doar dacă se cere fără corpuri sus. În "notes" pui scurt, în română, ce nu poți respecta (ex. insulă, două rânduri).`;

const json = (obj, status, cors) => new Response(JSON.stringify(obj), {status, headers: {...cors, 'Content-Type': 'application/json; charset=utf-8'}});

function extractJSON(out) {
  if (out && typeof out === 'object') return out;
  const s = String(out || '');
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try { return JSON.parse(s.slice(a, b + 1)); } catch (e) { return null; }
}

/* ---------- Stripe → Supabase: activează abonamentul după plată ----------
   Secrete (puse DOAR în Cloudflare → Settings → Variables and Secrets):
   STRIPE_WEBHOOK_SECRET (whsec_…), SUPABASE_URL, SUPABASE_SERVICE_KEY (cheia secretă/service_role). */
const enc = new TextEncoder();
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
async function stripeVerify(raw, header, secret) {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(header.split(',').map(kv => { const i = kv.indexOf('='); return [kv.slice(0, i), kv.slice(i + 1)]; }).filter(([k]) => k === 't'));
  const sigs = header.split(',').filter(kv => kv.startsWith('v1=')).map(kv => kv.slice(3));
  const t = +parts.t; if (!t || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  const mac = hex(await crypto.subtle.sign('HMAC', key, enc.encode(`${t}.${raw}`)));
  return sigs.some(s => s.length === mac.length && [...s].reduce((a, c, i) => a | (c.charCodeAt(0) ^ mac.charCodeAt(i)), 0) === 0);
}
function sbHeaders(env, extra = {}) {
  const k = env.SUPABASE_SERVICE_KEY, h = {apikey: k, 'Content-Type': 'application/json', ...extra};
  if (!k.startsWith('sb_')) h.Authorization = 'Bearer ' + k;
  return h;
}
async function sbUpsert(env, row) {
  const r = await fetch(`${env.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/subscriptions?on_conflict=user_id`, {method: 'POST', headers: sbHeaders(env, {Prefer: 'resolution=merge-duplicates,return=minimal'}), body: JSON.stringify(row)});
  if (!r.ok) throw new Error('supabase ' + r.status + ' ' + (await r.text()).slice(0, 200));
}
async function sbPatchBySub(env, sub, row) {
  const r = await fetch(`${env.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/subscriptions?stripe_sub=eq.${encodeURIComponent(sub)}`, {method: 'PATCH', headers: sbHeaders(env, {Prefer: 'return=minimal'}), body: JSON.stringify(row)});
  if (!r.ok) throw new Error('supabase ' + r.status);
}
const PLAN_BY_AMOUNT = {2900: ['pro', 31], 29000: ['pro', 366], 5900: ['at', 31], 59000: ['at', 366]};
const iso = s => new Date(s * 1000).toISOString();
async function stripeWebhook(req, env) {
  const raw = await req.text();
  if (!(await stripeVerify(raw, req.headers.get('Stripe-Signature'), env.STRIPE_WEBHOOK_SECRET))) return new Response('bad signature', {status: 400});
  const ev = JSON.parse(raw), o = ev.data && ev.data.object || {}, now = new Date().toISOString();
  if (ev.type === 'checkout.session.completed') {
    const uid = o.client_reference_id; if (!uid || !/^[0-9a-f-]{36}$/i.test(uid)) return new Response('no user', {status: 200});
    const [plan, days] = PLAN_BY_AMOUNT[o.amount_subtotal] || ['pro', 31];
    await sbUpsert(env, {user_id: uid, plan, status: 'active', stripe_customer: o.customer || null, stripe_sub: o.subscription || null,
      current_period_end: new Date(Date.now() + days * 864e5).toISOString(), updated_at: now});
  } else if (ev.type === 'customer.subscription.updated' || ev.type === 'customer.subscription.deleted') {
    const end = o.current_period_end || (o.items && o.items.data && o.items.data[0] && o.items.data[0].current_period_end);
    const row = {status: ev.type.endsWith('deleted') ? 'canceled' : o.status, updated_at: now}; if (end) row.current_period_end = iso(end);
    if (o.cancel_at_period_end != null) row.cancel_at_period_end = !!o.cancel_at_period_end;
    await sbPatchBySub(env, o.id, row);
  } else if (ev.type === 'invoice.paid') {
    const sub = o.subscription || (o.parent && o.parent.subscription_details && o.parent.subscription_details.subscription);
    const end = o.lines && o.lines.data && o.lines.data[0] && o.lines.data[0].period && o.lines.data[0].period.end;
    if (sub && end) await sbPatchBySub(env, sub, {status: 'active', current_period_end: iso(end), updated_at: now});
  }
  return new Response('ok', {status: 200});
}

export default {
  async fetch(req, env) {
    if (new URL(req.url).pathname === '/stripe-webhook' && req.method === 'POST') {
      try { return await stripeWebhook(req, env); } catch (e) { return new Response('error: ' + e.message, {status: 500}); }
    }
    const allowed = (env.ALLOWED_ORIGINS || 'https://atelia-build.pages.dev,https://galeaserban028-a11y.github.io').split(',').map(s => s.trim());
    const origin = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : allowed[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin'
    };
    if (req.method === 'OPTIONS') return new Response(null, {headers: cors});
    if (req.method !== 'POST' || !allowed.includes(origin)) return json({error: 'Acces interzis'}, 403, cors);

    let text = '';
    try { text = String((await req.json()).text || '').trim(); } catch (e) {}
    if (text.length < 8 || text.length > 600) return json({error: 'Descriere invalidă (8–600 caractere)'}, 400, cors);

    const models = (env.MODELS || '@cf/google/gemma-4-26b-a4b-it,@cf/zai-org/glm-4.7-flash').split(',').map(s => s.trim());
    for (const model of models) {
      try {
        const r = await env.AI.run(model, {
          messages: [{role: 'system', content: SYS}, {role: 'user', content: text}],
          max_tokens: 500, temperature: 0.1
        });
        const out = r && (r.response !== undefined ? r.response : (r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content));
        const spec = extractJSON(out);
        if (spec && spec.runs) return json({spec, model}, 200, cors);
      } catch (e) { /* încearcă următorul model */ }
    }
    return json({error: 'AI indisponibil momentan'}, 503, cors);
  }
};
