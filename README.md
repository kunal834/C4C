# C4C

Run `node server.js` with a recent Node.js release and open [localhost:3000](http://localhost:3000). The same Node process serves the site and handles project enquiries. To change the port in PowerShell, run `$env:PORT=3001` before starting Node.

## Enquiries

When running locally, `node server.js` writes each accepted project request to a JSON file in `enquiries/`. It does not send email.

On Vercel, `api/enquiries.js` sends accepted project enquiries using Gmail SMTP. It works without buying a domain. Gmail credentials and the recipient are read only on the server; do not put them in website JavaScript or commit them to the repository.

`vercel.json` disables framework auto-detection and serves the project root as static files, while `/api/enquiries.js` remains a Vercel function.

### Deploy on Vercel

1. Import the project into Vercel and deploy it from your Git repository.
2. Turn on 2-Step Verification for the Gmail account you will send from, then create a Google App Password. Use the App Password, not your normal Gmail password. See [Google's App Password instructions](https://support.google.com/mail/answer/185833).
3. In the Vercel project's **Settings → Environment Variables**, add:
   - `GMAIL_USER`: the Gmail account used to send the notifications (for example, `kumarkunal7458@gmail.com`).
   - `GMAIL_APP_PASSWORD`: the Google App Password (keep this secret).
   - `ENQUIRY_TO_EMAIL`: `kumarkunal7458@gmail.com` (the inbox that receives enquiries).
4. Select the environments you deploy to and redeploy after saving the variables.

The enquiry form reports success only after Gmail accepts the email request. Check the Vercel function logs if a message does not arrive. Submitted contact and project details are sent through Gmail to the configured recipient; keep passwords, bank details and tax IDs out of enquiry messages.

## Assets

- The office, café, boutique and process photos are real photographs downloaded from Unsplash and stored locally in the project. The supplied contour logo is preserved in `c4c-official-mark.png`; `c4c-official-mark-transparent.png` removes its backdrop, and the same artwork is embedded in the page and `mark.svg` with a subtle shadow.
- `favicon.ico` is a 64-pixel transparent icon made from the C4C contour mark.
- The photo source IDs are `1497366811353-6870744d04b2`, `1445116572660-236099ec97a0`, `1441986300917-64674bd600d8`, `1455390582262-044cdead277a`, `1521737711867-e3b97375f902` and `1454165804606-c3d57bc86b40`; see the [Unsplash License](https://unsplash.com/license).
- The website uses the locally hosted DM Sans variable font. Its [licence](dm-sans-LICENSE.txt) is included.
- The header, footer and enquiry form use the supplied official C4C mark.
