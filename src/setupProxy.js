const express = require('express');
const path = require('path');
const fs = require('fs');
const nodemailer = require('nodemailer');

/**
 * Frontend-owned mail transport middleware (runs inside the React dev server on :3000).
 * Reads GOOGLE_EMAIL and GOOGLE_APP_PASSWORD from frontend/.env (never exposed to browser JS).
 */
module.exports = function setupProxy(app) {
  app.use('/api/frontend-mail', express.json({ limit: '1mb' }));

  app.post('/api/frontend-mail/send', async (req, res) => {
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
          message: 'Frontend mail credentials (GOOGLE_EMAIL / GOOGLE_APP_PASSWORD) are not configured in frontend/.env.',
        });
      }

      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user, pass },
      });

      const logoPath = path.join(__dirname, '..', 'public', 'sea-home', 'SeaHomeNet Detective Mascot Logo.png');
      const attachments =
        html && String(html).includes('cid:seahome-logo') && fs.existsSync(logoPath)
          ? [{ filename: 'seahome-logo.png', path: logoPath, cid: 'seahome-logo' }]
          : [];

      const info = await transporter.sendMail({
        from: `"SeaHomeNet" <${user}>`,
        to: String(to).trim(),
        subject: String(subject).trim(),
        ...(html ? { html: String(html) } : {}),
        ...(text ? { text: String(text) } : {}),
        ...(attachments.length > 0 ? { attachments } : {}),
      });

      return res.json({
        success: true,
        message: 'Email sent successfully from frontend mail service',
        messageId: info.messageId,
      });
    } catch (err) {
      console.error('❌ Frontend mail error:', err && err.message ? err.message : err);
      return res.status(500).json({
        success: false,
        message: (err && err.message) || 'Failed to send email',
      });
    }
  });
};
