/**
 * YASHWANT DIGITAL MEDIA — Production Vercel Serverless Function
 * Endpoint: POST /api/enquiry
 * Target Notification Email: yashwantbhura444555@gmail.com
 *
 * Security & Reliability:
 * - Read-only serverless filesystem compatibility (no local JSON dependency)
 * - Honeypot spam trap (_gotcha)
 * - Bot velocity time verification (formTimestamp >= 1.5s)
 * - Input sanitization & RFC email regex validation
 * - Native Resend REST API integration (via built-in Node 18+ fetch)
 * - Optional SMTP fallback via nodemailer
 * - Safe environment variable credential loading
 */

const TARGET_EMAIL = process.env.NOTIFICATION_EMAIL || 'yashwantbhura444555@gmail.com';

function sanitize(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[<>]/g, '').trim();
}

module.exports = async function handler(req, res) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method Not Allowed. Only POST requests are supported.'
    });
  }

  try {
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(400).json({ success: false, error: 'Invalid JSON payload' });
      }
    }
    body = body || {};

    // 1. Anti-Spam Honeypot Verification
    if (body._gotcha && body._gotcha.trim().length > 0) {
      console.warn('[SECURITY] Spam bot trapped via honeypot field.');
      return res.status(400).json({ success: false, error: 'Invalid submission' });
    }

    // 2. Anti-Bot Velocity Check (must take >= 1.5 seconds)
    if (body.formTimestamp) {
      const renderTime = parseInt(body.formTimestamp, 10);
      const elapsed = Date.now() - renderTime;
      if (elapsed < 1500) {
        console.warn(`[SECURITY] Bot velocity violation: submitted in ${elapsed}ms`);
        return res.status(400).json({ success: false, error: 'Submission too rapid' });
      }
    }

    // 3. Extract & Sanitize Input Fields
    const name = sanitize(body.name);
    const company = sanitize(body.company) || 'Not Provided';
    const phone = sanitize(body.phone);
    const email = sanitize(body.email);
    const service = sanitize(body.service);
    const budget = sanitize(body.budget) || 'Discussion on Call';
    const message = sanitize(body.message) || 'No specific notes provided.';
    const sourceUrl = sanitize(body.sourceUrl) || 'Direct Website';

    // 4. Server-Side Validation
    if (!name || name.length < 2) {
      return res.status(400).json({ success: false, error: 'Please provide your full name (minimum 2 characters).' });
    }

    const phoneDigits = phone.replace(/\D/g, '');
    if (!phone || phoneDigits.length < 10 || phoneDigits.length > 15) {
      return res.status(400).json({ success: false, error: 'Please provide a valid 10 to 15 digit contact number.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      return res.status(400).json({ success: false, error: 'Please provide a valid email address.' });
    }

    if (!service) {
      return res.status(400).json({ success: false, error: 'Please select a required service.' });
    }

    const leadId = `LEAD-${Date.now().toString(36).toUpperCase()}`;
    const timestamp = new Date().toISOString();

    console.log(`[LEAD INCOMING] ${leadId} | Name: ${name} | Service: ${service} | Phone: ${phone}`);

    // Build Formatted HTML Email
    const htmlContent = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background-color: #0b0e14; color: #ffffff; padding: 25px; border-radius: 12px; border: 1px solid rgba(0, 242, 254, 0.3);">
        <div style="border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 15px; margin-bottom: 20px;">
          <h2 style="color: #00f2fe; margin: 0 0 5px 0; font-size: 22px;">Yashwant Digital Media</h2>
          <p style="color: #94a3b8; font-size: 14px; margin: 0;">New Project Enquiry • Reference: <strong style="color: #00f2fe;">${leadId}</strong></p>
        </div>
        
        <table style="width: 100%; border-collapse: collapse; font-size: 15px; margin-bottom: 20px;">
          <tr>
            <td style="padding: 9px 0; color: #94a3b8; width: 140px;">Client Name:</td>
            <td style="padding: 9px 0; color: #ffffff; font-weight: 600;">${name}</td>
          </tr>
          <tr>
            <td style="padding: 9px 0; color: #94a3b8;">Phone Number:</td>
            <td style="padding: 9px 0; color: #00f2fe; font-weight: bold;"><a href="tel:${phone}" style="color:#00f2fe; text-decoration:none;">${phone}</a></td>
          </tr>
          <tr>
            <td style="padding: 9px 0; color: #94a3b8;">Email Address:</td>
            <td style="padding: 9px 0; color: #ffffff;"><a href="mailto:${email}" style="color:#4facfe; text-decoration:none;">${email}</a></td>
          </tr>
          <tr>
            <td style="padding: 9px 0; color: #94a3b8;">Company / Brand:</td>
            <td style="padding: 9px 0; color: #ffffff;">${company}</td>
          </tr>
          <tr>
            <td style="padding: 9px 0; color: #94a3b8;">Service Required:</td>
            <td style="padding: 9px 0; color: #25d366; font-weight: bold;">${service}</td>
          </tr>
          <tr>
            <td style="padding: 9px 0; color: #94a3b8;">Budget Range:</td>
            <td style="padding: 9px 0; color: #ffffff;">${budget}</td>
          </tr>
          <tr>
            <td style="padding: 9px 0; color: #94a3b8; vertical-align: top;">Project Message:</td>
            <td style="padding: 9px 0; color: #cbd5e1; line-height: 1.5;">${message}</td>
          </tr>
        </table>

        <div style="background: rgba(255,255,255,0.04); padding: 14px; border-radius: 8px; font-size: 13px; color: #94a3b8; margin-top: 15px;">
          <p style="margin: 0 0 5px 0;">Source URL: <span style="color:#ffffff;">${sourceUrl}</span></p>
          <p style="margin: 0;">Submission Time: <span style="color:#ffffff;">${timestamp}</span></p>
        </div>

        <div style="margin-top: 25px; text-align: center;">
          <a href="https://wa.me/${phoneDigits}?text=${encodeURIComponent('Hi ' + name + ', thank you for contacting Yashwant Digital Media regarding your ' + service + ' project. We reviewed your enquiry (Ref: ' + leadId + ').')}" style="display: inline-block; background-color: #25d366; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; font-size: 14px;">
            Reply to Client on WhatsApp
          </a>
        </div>
      </div>
    `;

    // 5. Transactional Email Dispatch Strategy
    // Strategy A: Resend API (Preferred for Vercel Serverless)
    if (process.env.RESEND_API_KEY) {
      try {
        const resendRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM || 'Yashwant Digital Media <onboarding@resend.dev>',
            to: [TARGET_EMAIL],
            reply_to: email,
            subject: `🚀 New Lead: ${name} (${service}) [${leadId}]`,
            html: htmlContent
          })
        });

        if (resendRes.ok) {
          console.log(`[RESEND SUCCESS] Lead notification sent to ${TARGET_EMAIL}`);
          return res.status(200).json({
            success: true,
            leadId,
            emailDelivered: true,
            message: 'Enquiry received and notification delivered to leadership team.'
          });
        } else {
          const errData = await resendRes.json().catch(() => ({}));
          console.error('[RESEND API ERROR]', errData);
        }
      } catch (resendErr) {
        console.error('[RESEND EXCEPTION]', resendErr.message);
      }
    }

    // Strategy B: SMTP Fallback via Nodemailer (if configured)
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      try {
        const nodemailer = require('nodemailer');
        const smtpPort = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 587;
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: smtpPort,
          secure: process.env.SMTP_SECURE === 'true' || smtpPort === 465,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
          }
        });

        await transporter.sendMail({
          from: process.env.SMTP_FROM || `"Yashwant Digital Media" <${process.env.SMTP_USER}>`,
          to: TARGET_EMAIL,
          replyTo: email,
          subject: `🚀 New Lead: ${name} (${service}) [${leadId}]`,
          html: htmlContent
        });

        console.log(`[SMTP SUCCESS] Delivered to ${TARGET_EMAIL}`);
        return res.status(200).json({
          success: true,
          leadId,
          emailDelivered: true,
          message: 'Enquiry received and notification delivered to leadership team.'
        });
      } catch (smtpErr) {
        console.error('[SMTP ERROR]', smtpErr.message);
      }
    }

    // Default Fallback: Serverless response when production email credentials are not yet set
    return res.status(200).json({
      success: true,
      leadId,
      emailDelivered: false,
      note: 'Email delivery requires production credentials/configuration.',
      message: 'Enquiry received. Note: Email delivery requires production credentials/configuration.'
    });

  } catch (error) {
    console.error('[API FATAL ERROR]', error);
    return res.status(500).json({
      success: false,
      error: 'An internal server error occurred while processing your request.'
    });
  }
};
