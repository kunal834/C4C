function valid(data) {
  const {client, contact, service, accounting, interiors, research, consent} = data || {};
  const filled = s => typeof s === 'string' && s.trim().length > 0;
  const list = a => Array.isArray(a) && a.length && a.every(filled);
  return consent === true && ['Company','Individual'].includes(client)
    && contact && [contact.name,contact.city,contact.phone,contact.email].every(filled)
    && /^\S+@\S+\.\S{2,}$/.test(contact.email)
    && /^\+\d+ [\d ()-]+$/.test(contact.phone) && contact.phone.split(' ').slice(1).join('').replace(/\D/g,'').length >= 7
    && ['Email','Phone call','WhatsApp'].includes(contact.preferredContact)
    && (client === 'Individual' || filled(contact.company))
    && list(service) && service.every(key => {
      if (key === 'research') return filled(research);
      if (key === 'accounting') return list(accounting?.services) && (client === 'Individual' || filled(accounting.businessType));
      if (key === 'interiors') return filled(interiors?.propertyType) && list(interiors.scope) && filled(interiors.budget);
      return false;
    });
}

function formatEnquiry(data, reference) {
  const {contact = {}, accounting = {}, interiors = {}} = data;
  const text = value => typeof value === 'string' && value.trim() ? value.trim() : 'Not provided';
  const list = value => Array.isArray(value) && value.length ? value.join(', ') : 'Not provided';
  const lines = [
    'New C4C project enquiry',
    `Reference: ${reference}`,
    `Received: ${new Date().toISOString()}`,
    '',
    'PROJECT',
    `Client: ${text(data.client)}`,
    `Services: ${list(data.service)}`,
  ];

  if (data.research) lines.push(`Research question: ${text(data.research)}`);
  if (data.accounting) {
    lines.push(
      `Accounting services: ${list(accounting.services)}`,
      `Business type: ${text(accounting.businessType)}`,
      `Turnover: ${text(accounting.turnover)}`,
      `Industry: ${text(accounting.industry)}`,
    );
  }
  if (data.interiors) {
    lines.push(
      `Property type: ${text(interiors.propertyType)}`,
      `Interior scope: ${list(interiors.scope)}`,
      `Area (sq ft): ${text(interiors.areaSqFt)}`,
      `Style: ${text(interiors.style)}`,
      `Budget: ${text(interiors.budget)}`,
      `Timeline: ${text(interiors.timeline)}`,
    );
  }

  lines.push(
    '',
    'CONTACT',
    `Name: ${text(contact.name)}`,
    `Company: ${text(contact.company)}`,
    `Email: ${text(contact.email)}`,
    `Phone: ${text(contact.phone)}`,
    `City: ${text(contact.city)}`,
    `Preferred contact: ${text(contact.preferredContact)}`,
    '',
    'PROJECT BRIEF',
    text(contact.message),
  );
  return lines.join('\n');
}

module.exports = {formatEnquiry, valid};
