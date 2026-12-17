/**
 * YASHWANT DIGITAL MEDIA — Vercel Serverless Function
 * Endpoint: POST /api/enquiry
 *
 * Environment variables (set in Vercel -> Project Settings -> Environment Variables):
 *   RESEND_API_KEY      Resend API key (required for email notifications)
 *   NOTIFICATION_EMAIL  Where lead emails are sent
 *   RESEND_FROM         Sender, e.g. "Yashwant Digital Media <leads@yourdomain.com>"
 *   LEAD_WEBHOOK_URL    Optional backup store for every lead (Google Apps Script,
 *                       Make, Zapier, n8n...). Receives the lead as JSON.
 *   ALLOWED_ORIGINS     Optional comma-separated extra origins allowed to post
 *                       (the site's own origin is always allowed).
 *
 * No secret may ever be written in this file: the repository is public.
 */

const NOTIFICATION_EMAIL = (process.env.NOTIFICATION_EMAIL || 'yashwantbhura444555@gmail.com').trim();
const RESEND_FROM = (process.env.RESEND_FROM || 'Yashwant Digital Media <onboarding@resend.dev>').trim();

const MIN_FILL_TIME_MS = 3000;          // faster than this = bot
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;               // submissions per IP per window (per warm instance)
const rateBuckets = new Map();

const LIMITS = { name: 100, company: 150, phone: 25, email: 254, service: 100, budget: 100, message: 3000, sourceUrl: 500 };

function clean(value, max) {
  if (typeof value !== 'string') return '';
  // Drop control characters (keeps newlines/tabs in the message), trim, cap length.
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function oneLine(str) {
  return String(str).replace(/[\r\n]+/g, ' ');
}

function getResendKey() {
  const key = process.env.RESEND_API_KEY || '';
  return key.trim();
}

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length) return fwd.split(',')[0].trim();
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

function isRateLimited(ip) {
  const now = Date.now();
  const bucket = (rateBuckets.get(ip) || []).filter(t => now - t < RATE_LIMIT_WINDOW_MS);
  if (bucket.length >= RATE_LIMIT_MAX) {
    rateBuckets.set(ip, bucket);
    return true;
  }
  bucket.push(now);
  rateBuckets.set(ip, bucket);
  if (rateBuckets.size > 5000) rateBuckets.clear(); // keep memory bounded
  return false;
}

function isOriginAllowed(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // same-origin form posts and server-to-server calls
  let originHost;
  try { originHost = new URL(origin).host; } catch { return false; }
  if (originHost === req.headers.host) return true;
  const extra = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  return extra.includes(origin);
}

function buildEmailHtml(lead) {
  const e = {};
  for (const k of Object.keys(lead)) e[k] = escapeHtml(lead[k]);
  const waText = encodeURIComponent(`Hi ${lead.name}, thank you for contacting Yashwant Digital Media regarding your ${lead.service} project. We reviewed your enquiry (Ref: ${lead.leadId}).`);
  // Colours match the site's @theme in src/styles/global.css (ink, line, fg, muted, accent).
  const row = (label, value, style = 'color:#f4f4f1;') =>
    `<tr><td style="padding:10px 0;border-top:1px solid #26262a;color:#9a9aa1;width:130px;vertical-align:top;font-size:13px;">${label}</td><td style="padding:10px 0;border-top:1px solid #26262a;${style}">${value}</td></tr>`;
  const empty = (v) => v || '<span style="color:#9a9aa1;">Not given</span>';

  return `
  <div style="background-color:#0b0b0c;padding:24px 12px;">
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;max-width:600px;margin:0 auto;background-color:#131315;color:#f4f4f1;padding:28px;border-radius:20px;border:1px solid #26262a;">
    <p style="margin:0 0 18px 0;font-size:15px;font-weight:700;letter-spacing:-0.01em;"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background-color:#c6f432;margin-right:8px;"></span>Yashwant Digital Media</p>
    <p style="margin:0 0 6px 0;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#c6f432;">New enquiry · ${e.leadId}</p>
    <h1 style="margin:0 0 4px 0;font-size:24px;line-height:1.25;color:#f4f4f1;">${e.name}</h1>
    <p style="margin:0 0 22px 0;font-size:15px;color:#9a9aa1;">wants help with <strong style="color:#f4f4f1;">${e.service}</strong></p>
    <table style="width:100%;border-collapse:collapse;font-size:15px;">
      ${row('Phone', `<a href="tel:+${escapeHtml(lead.phoneDigits)}" style="color:#c6f432;text-decoration:none;font-weight:600;">${e.phone}</a>`)}
      ${row('Email', lead.email ? `<a href="mailto:${e.email}" style="color:#f4f4f1;">${e.email}</a>` : empty(''))}
      ${row('Company', empty(e.company))}
      ${row('Budget', empty(e.budget))}
      ${row('Message', empty(e.message.replace(/\n/g, '<br>')), 'color:#f4f4f1;line-height:1.55;')}
    </table>
    <table role="presentation" style="margin-top:24px;border-collapse:collapse;"><tr>
      <td style="padding:0 8px 8px 0;"><a href="https://wa.me/${escapeHtml(lead.phoneDigits)}?text=${waText}" style="display:inline-block;background-color:#25d366;color:#0b0b0c;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:700;font-size:14px;">Reply on WhatsApp</a></td>
      <td style="padding:0 0 8px 0;"><a href="tel:+${escapeHtml(lead.phoneDigits)}" style="display:inline-block;background-color:#c6f432;color:#0b0b0c;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:700;font-size:14px;">Call now</a></td>
    </tr></table>
    <p style="margin:20px 0 0 0;padding-top:14px;border-top:1px solid #26262a;font-size:12px;line-height:1.6;color:#9a9aa1;">Sent from ${e.sourceUrl}<br>${e.timestamp} (IST)</p>
  </div>
  </div>`;
}

async function sendEmail(lead) {
  const apiKey = getResendKey();
  if (!apiKey) throw new Error('RESEND_API_KEY is not configured');

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: RESEND_FROM,
      to: [NOTIFICATION_EMAIL],
      reply_to: lead.email,
      subject: oneLine(`New Lead: ${lead.name} (${lead.service}) [${lead.leadId}]`),
      html: buildEmailHtml(lead)
    }),
    signal: AbortSignal.timeout(8000)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.id) throw new Error(data.message || `Resend responded ${res.status}`);
  return data.id;
}

async function saveToWebhook(lead) {
  const url = (process.env.LEAD_WEBHOOK_URL || '').trim();
  if (!url) throw new Error('LEAD_WEBHOOK_URL is not configured');
  const { phoneDigits, ...payload } = lead;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    redirect: 'follow', // Google Apps Script web apps answer with a redirect
    signal: AbortSignal.timeout(8000)
  });
  if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
  return true;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (!isOriginAllowed(req)) {
    return res.status(403).json({ success: false, error: 'Origin not allowed.' });
  }
  if (req.headers.origin) {
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed. Only POST requests are supported.' });
  }

  try {
    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch {
        return res.status(400).json({ success: false, error: 'Invalid JSON payload' });
      }
    }
    body = body && typeof body === 'object' ? body : {};

    const leadId = `LEAD-${Date.now().toString(36).toUpperCase()}`;

    // 1. Anti-spam: honeypot and too-fast submissions get a fake success.
    const honeypot = clean(body._gotcha, 200);
    // fillMs is how long the visitor spent on the form, timed by the browser itself.
    // Comparing a browser timestamp with the server clock would drop real leads
    // from anyone whose computer clock runs ahead.
    const fillMs = body.fillMs === undefined || body.fillMs === '' ? NaN : Number(body.fillMs);
    const tooFast = Number.isFinite(fillMs) && fillMs < MIN_FILL_TIME_MS;
    if (honeypot || tooFast) {
      console.warn('[SECURITY] Bot submission ignored.', honeypot ? 'honeypot' : 'too fast');
      return res.status(200).json({ success: true, leadId, message: 'Enquiry received successfully.' });
    }

    // 2. Rate limit (best effort: per warm serverless instance).
    if (isRateLimited(getClientIp(req))) {
      return res.status(429).json({ success: false, error: 'Too many enquiries. Please try again later or contact us on WhatsApp.' });
    }

    // 3. Clean and validate input.
    const lead = {
      leadId,
      name: clean(body.name, LIMITS.name),
      company: clean(body.company, LIMITS.company) || 'Not Provided',
      phone: clean(body.phone, LIMITS.phone),
      email: clean(body.email, LIMITS.email),
      service: clean(body.service, LIMITS.service) || 'General Consultation',
      budget: clean(body.budget, LIMITS.budget) || 'Discussion on Call',
      message: clean(body.message, LIMITS.message) || 'No specific notes provided.',
      sourceUrl: clean(body.sourceUrl, LIMITS.sourceUrl) || 'Direct Website',
      timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      submittedAt: new Date().toISOString()
    };
    lead.phoneDigits = lead.phone.replace(/\D/g, '');

    if (lead.name.length < 2) {
      return res.status(400).json({ success: false, error: 'Please provide your full name (minimum 2 characters).' });
    }
    if (lead.phoneDigits.length < 10 || lead.phoneDigits.length > 15) {
      return res.status(400).json({ success: false, error: 'Please provide a valid 10 to 15 digit contact number.' });
    }
    if (!/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(lead.email)) {
      return res.status(400).json({ success: false, error: 'Please provide a valid email address.' });
    }

    console.log(`[LEAD INCOMING] ${leadId} | Service: ${lead.service}`);

    // 4. Deliver: email + backup store in parallel. One success is enough.
    const [emailResult, storeResult] = await Promise.allSettled([sendEmail(lead), saveToWebhook(lead)]);
    const emailDelivered = emailResult.status === 'fulfilled';
    const stored = storeResult.status === 'fulfilled';

    if (!emailDelivered) console.error(`[EMAIL FAILED] ${leadId}:`, emailResult.reason && emailResult.reason.message);
    if (!stored && process.env.LEAD_WEBHOOK_URL) console.error(`[BACKUP FAILED] ${leadId}:`, storeResult.reason && storeResult.reason.message);

    if (!emailDelivered && !stored) {
      // Nothing reached us: tell the browser so it sends the visitor to WhatsApp.
      // Log the full lead so it can still be recovered from Vercel logs.
      console.error(`[LEAD NOT DELIVERED] ${JSON.stringify(lead)}`);
      return res.status(502).json({ success: false, leadId, error: 'We could not record your enquiry. Please message us on WhatsApp.' });
    }

    return res.status(200).json({ success: true, leadId, message: 'Enquiry received successfully.' });
  } catch (error) {
    console.error('[API FATAL ERROR]', error);
    return res.status(500).json({ success: false, error: 'An internal server error occurred.' });
  }
};
