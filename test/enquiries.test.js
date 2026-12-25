const assert = require('node:assert/strict');
const nodemailer = require('nodemailer');
const test = require('node:test');
const handler = require('../api/enquiries');
const {formatEnquiry, valid} = require('../lib/enquiries');

const enquiry = {
  client: 'Company',
  service: ['research'],
  consent: true,
  research: 'Assess demand for a new cafe',
  contact: {
    name: 'Kunal',
    company: 'C4C',
    email: 'client@example.com',
    phone: '+91 9876543210',
    city: 'Pune',
    preferredContact: 'Email',
    message: 'Please share next steps.',
  },
};

function response() {
  return {
    statusCode: 0,
    body: null,
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

function restoreEnvironment(t, names) {
  const saved = names.map(name => [name, process.env[name]]);
  t.after(() => saved.forEach(([name, value]) => {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }));
}

test('validates required consent and formats useful enquiry details', () => {
  assert.equal(valid(enquiry), true);
  assert.equal(valid({...enquiry, consent: false}), false);
  const text = formatEnquiry(enquiry, 'C4C-TEST');
  assert.match(text, /Research question: Assess demand for a new cafe/);
  assert.match(text, /Email: client@example\.com/);
  assert.match(text, /Reference: C4C-TEST/);
});

test('rejects unsupported methods and invalid enquiry data', async () => {
  let res = response();
  await handler({method: 'GET', headers: {}}, res);
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.Allow, 'POST');

  res = response();
  await handler({
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: {...enquiry, consent: false},
  }, res);
  assert.equal(res.statusCode, 422);
});

test('reports missing mail configuration instead of showing a false success', async t => {
  const names = ['GMAIL_USER', 'GMAIL_APP_PASSWORD', 'ENQUIRY_TO_EMAIL'];
  restoreEnvironment(t, names);
  names.forEach(name => delete process.env[name]);

  const res = response();
  await handler({
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: enquiry,
  }, res);
  assert.equal(res.statusCode, 503);
});

test('sends a valid enquiry through Gmail and returns its reference', async t => {
  const names = ['GMAIL_USER', 'GMAIL_APP_PASSWORD', 'ENQUIRY_TO_EMAIL'];
  restoreEnvironment(t, names);
  process.env.GMAIL_USER = 'owner@gmail.com';
  process.env.GMAIL_APP_PASSWORD = 'test-app-password';
  process.env.ENQUIRY_TO_EMAIL = 'owner@example.com';

  const originalCreateTransport = nodemailer.createTransport;
  t.after(() => { nodemailer.createTransport = originalCreateTransport; });
  let transportOptions;
  let message;
  nodemailer.createTransport = options => {
    transportOptions = options;
    return {sendMail: async mail => { message = mail; }};
  };

  const res = response();
  await handler({
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: enquiry,
  }, res);

  assert.equal(res.statusCode, 201);
  assert.match(res.body.reference, /^C4C-/);
  assert.equal(transportOptions.host, 'smtp.gmail.com');
  assert.equal(transportOptions.port, 465);
  assert.equal(transportOptions.auth.user, 'owner@gmail.com');
  assert.equal(transportOptions.auth.pass, 'test-app-password');
  assert.equal(message.to, 'owner@example.com');
  assert.equal(message.from, 'owner@gmail.com');
  assert.equal(message.replyTo, enquiry.contact.email);
  assert.match(message.text, /Assess demand for a new cafe/);
});
