# C4C

Run `node server.js` with a recent Node.js release and open [localhost:3000](http://localhost:3000). The same Node process serves the site and handles project enquiries. To change the port in PowerShell, run `$env:PORT=3001` before starting Node.

## Enquiries

The server writes each accepted project request to a JSON file in `enquiries/`. The confirmation code matches the filename. There is no automatic email or WhatsApp delivery. Only contact preferences are collected.

For deployment, use a Node host with persistent storage and HTTPS. Set `ENQUIRY_DIR` to a private, persistent directory and `HOST` and `PORT` to the host's required values. Serve the public files through the server's allowlist. Keep enquiry files out of shared folders, public static roots and repository commits.

## Assets

- The office, café, boutique and process photos are real photographs downloaded from Unsplash and stored locally in the project. The supplied contour logo is preserved in `c4c-official-mark.png`; `c4c-official-mark-transparent.png` removes its backdrop, and the same artwork is embedded in the page and `mark.svg` with a subtle shadow.
- `favicon.ico` is a 64-pixel transparent icon made from the C4C contour mark.
- The photo source IDs are `1497366811353-6870744d04b2`, `1445116572660-236099ec97a0`, `1441986300917-64674bd600d8`, `1455390582262-044cdead277a`, `1521737711867-e3b97375f902` and `1454165804606-c3d57bc86b40`; see the [Unsplash License](https://unsplash.com/license).
- The website uses the locally hosted DM Sans variable font. Its [licence](dm-sans-LICENSE.txt) is included.
- The header, footer and enquiry form use the supplied official C4C mark.
