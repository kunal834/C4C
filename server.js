const http = require('node:http');
const {readFile, mkdir, writeFile} = require('node:fs/promises');
const {randomUUID} = require('node:crypto');
const path = require('node:path');

// Serve only public site files. Enquiries stay outside the URL space.
const publicFiles = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/site.css', ['site.css', 'text/css; charset=utf-8']],
  ['/site.js', ['site.js', 'text/javascript; charset=utf-8']],
  ['/office.jpg', ['office.jpg', 'image/jpeg']],
  ['/coffee.jpg', ['coffee.jpg', 'image/jpeg']],
  ['/boutique.jpg', ['boutique.jpg', 'image/jpeg']],
  ['/brief.jpg', ['brief.jpg', 'image/jpeg']],
  ['/consultation.jpg', ['consultation.jpg', 'image/jpeg']],
  ['/proposal.jpg', ['proposal.jpg', 'image/jpeg']],
  ['/mark.svg', ['mark.svg', 'image/svg+xml']],
  ['/favicon.ico', ['favicon.ico', 'image/x-icon']],
  ['/c4c-official-mark.png', ['c4c-official-mark.png', 'image/png']],
  ['/c4c-logo.svg', ['c4c-logo.svg', 'image/svg+xml']],
  ['/c4c-logo-reverse.svg', ['c4c-logo-reverse.svg', 'image/svg+xml']],
  ['/dm-sans-latin-standard-normal.woff2', ['dm-sans-latin-standard-normal.woff2', 'font/woff2']],
  ['/dm-sans-LICENSE.txt', ['dm-sans-LICENSE.txt', 'text/plain; charset=utf-8']],
]);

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

function createServer(directory) {
  return http.createServer(async (req,res) => {
    const end = status => res.writeHead(status).end();
    try {
      const file = publicFiles.get(req.url.split('?')[0]);
      if (req.method === 'GET' && file) {
        const content = await readFile(path.join(__dirname, file[0]));
        return res.writeHead(200,{'Content-Type': file[1]}).end(content);
      }
      if (req.method !== 'POST' || req.url !== '/api/enquiries') return end(404);
      if (req.headers['content-type']?.split(';')[0] !== 'application/json') return end(415);
      let body = '';
      req.setEncoding('utf8');
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 24000) return end(413);
      }
      let data;
      try { data = JSON.parse(body); } catch { return end(400); }
      if (!valid(data)) return end(422);
      const reference = 'C4C-' + randomUUID().slice(0,13).toUpperCase();
      await mkdir(directory,{recursive:true, mode:0o700});
      const record = {...data, reference, submittedAt:new Date().toISOString()};
      await writeFile(path.join(directory,reference+'.json'),JSON.stringify(record,null,2),{flag:'wx',mode:0o600});
      res.writeHead(201,{'Content-Type':'application/json'}).end(JSON.stringify({reference}));
    } catch (error) {
      console.error(error.code);
      end(500);
    }
  });
}

module.exports = createServer;
if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '127.0.0.1';
  createServer(process.env.ENQUIRY_DIR || path.join(__dirname,'enquiries'))
    .listen(port,host,()=>console.log('C4C listening on http://'+host+':'+port));
}
