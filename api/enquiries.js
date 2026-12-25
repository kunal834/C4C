const {randomUUID} = require('node:crypto');
const nodemailer = require('nodemailer');
const {formatEnquiry, valid} = require('../lib/enquiries');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({error: 'Method not allowed'});
  }
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
    return res.status(415).json({error: 'Content-Type must be application/json'});
  }

  let data;
  try {
    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body, 'utf8') > 24000) return res.status(413).json({error: 'Request is too large'});
      data = JSON.parse(req.body);
    } else {
      if (Buffer.byteLength(JSON.stringify(req.body ?? null), 'utf8') > 24000) {
        return res.status(413).json({error: 'Request is too large'});
      }
      data = req.body;
    }
  } catch {
    return res.status(400).json({error: 'Invalid JSON'});
  }
  if (!valid(data)) return res.status(422).json({error: 'Please check the enquiry details and try again'});

  const missing = ['GMAIL_USER', 'GMAIL_APP_PASSWORD', 'ENQUIRY_TO_EMAIL']
    .filter(name => !process.env[name]);
  if (missing.length) {
    console.error(`Missing email delivery configuration: ${missing.join(', ')}`);
    return res.status(503).json({error: 'Enquiry email is not configured yet'});
  }

  const reference = 'C4C-' + randomUUID().slice(0, 13).toUpperCase();
  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 8000,
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });
    await transporter.sendMail({
      from: process.env.GMAIL_USER,
      to: process.env.ENQUIRY_TO_EMAIL,
      replyTo: data.contact.email,
      subject: `New C4C project enquiry ${reference}`,
      text: formatEnquiry(data, reference),
    });
    return res.status(201).json({reference});
  } catch (error) {
    console.error('Could not send enquiry email:', error.code || error.message);
    return res.status(502).json({error: 'We could not deliver your enquiry. Please try again later.'});
  }
};
