const nodemailer = require('nodemailer');

/**
 * Vercel Serverless Function for Frontend Mail Delivery (/api/frontend-mail/send).
 * Reads GOOGLE_EMAIL and GOOGLE_APP_PASSWORD from Vercel Project Environment Variables.
 */
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    const { to, subject, html, text } = req.body || {};
    if (!to || !subject || (!html && !text)) {
      return res.status(400).json({
        success: false,
        message: 'Fields "to", "subject", and "html" or "text" are required.',
      });
    }

    const user = String(process.env.GOOGLE_EMAIL || '').trim();
    const pass = String(process.env.GOOGLE_APP_PASSWORD || '')
      .replace(/\s+/g, '')
      .trim();

    if (!user || !pass) {
      return res.status(503).json({
        success: false,
        message: 'GOOGLE_EMAIL and GOOGLE_APP_PASSWORD are not set in Vercel Environment Variables.',
      });
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });

    const info = await transporter.sendMail({
      from: `"SeaHomeNet" <${user}>`,
      to: String(to).trim(),
      subject: String(subject).trim(),
      ...(html ? { html: String(html) } : {}),
      ...(text ? { text: String(text) } : {}),
    });

    return res.status(200).json({
      success: true,
      message: 'Email sent successfully',
      messageId: info.messageId,
    });
  } catch (err) {
    console.error('❌ Vercel frontend-mail error:', err && err.message ? err.message : err);
    return res.status(500).json({
      success: false,
      message: (err && err.message) || 'Failed to send email',
    });
  }
};
