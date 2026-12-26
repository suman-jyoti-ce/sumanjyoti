SUMAN JYOTI  /  PORTFOLIO HOSTING GUIDE

The site is ready to serve. No build, package installation or API key is needed
for the website. Extract the entire ZIP before opening index.html. Keep style.css and main.js beside index.html. Images and fonts are embedded in the HTML and CSS. The optional functions/api/inquiry.js handles the contact form on Cloudflare Pages. Keep the names and folder structure.

STATIC HOSTING  |  cPanel, GitHub Pages or another web server
Upload index.html, style.css, main.js and the two PDF files into your public web folder.
For cPanel this is usually public_html. Keep a backup of any existing site.
For GitHub Pages put those files at the root of your publishing directory.
Do not upload functions/ or this guide for basic static hosting.
The form saves a draft on the visitor's device until delivery is configured.
Visitors can contact Suman from the three-line menu under Contact details.

NETLIFY  |  Contact form without a separate database setup
Use the same static files. Enable form detection for your site and deploy
again. The inquiry form is marked for Netlify Forms. On a custom domain,
change data-delivery="auto" to data-delivery="netlify" in index.html before
deploying. The default .netlify.app domain is detected automatically.
Check the inquiry form in the Forms dashboard and configure notifications
if you want email alerts. Test using a non-sensitive sample message.

CLOUDFLARE PAGES  |  Contact form with your own D1 database
Deploy from a Git repository containing index.html, style.css, main.js, both PDFs and
functions/ at the repository root. Use no build step and publish the root.
Create a D1 database, bind it to your Pages project as DB and redeploy.
For a custom domain change data-delivery="auto" to data-delivery="api".
The default .pages.dev domain is detected automatically. The included Pages
Function handles POST /api/inquiry and creates the inquiries table on first
use. Read messages in your private D1 console with
SELECT * FROM inquiries ORDER BY id DESC;
This handler stores messages only. It does not send email. Protect access
to your database and set a retention policy for visitor messages.

OTHER HOSTS
To use your own server, set data-delivery="api" and provide POST /api/inquiry
on the same origin. Accept JSON with name, email, subject, message and the
website honeypot. Return {"saved":true} only after storage succeeds.
To force draft mode on any host set data-delivery="draft".

FINAL CHECK
Open the published URL on desktop and phone. Check the three-line menu,
Contact details, Download CV, the project gallery and Print / Save as PDF.
For printing use A4 at 100% and switch off browser headers and footers.
Suman-Jyoti-Portfolio.pdf is the four-page print copy. Suman-Jyoti-CV.pdf
is the separate CV used by Download CV. The ZIP contains no previous
submissions, hosting account credentials or private database.
