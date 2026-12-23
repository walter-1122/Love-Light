# LOVE LIGHT — setup guide

This is a multi-page romantic proposal and date invitation website. It includes 20 independent pages, shared responsive CSS/JS, the same favicon on every page, Appwrite account integration, a secure-function integration point, public recipient pages, and starter SEO/policy files.

## Appwrite configuration
`assets/js/config.js` contains the existing project endpoint and ID from your project context. Verify them in Appwrite Console. Create a database and collections with IDs you choose: `proposals`, `invitations`, `responses`. Set `databaseId` to your database ID. Do not put an API key in frontend files.

Authentication uses Appwrite Account REST endpoints. Add your deployed domain as a Web platform in Appwrite Console, use HTTPS, and verify CORS/session cookie behavior.

A starter secure Appwrite Function is included at `functions/love-light-api`. Deploy it with the Node.js runtime and set environment variables `APPWRITE_ENDPOINT`, `APPWRITE_PROJECT_ID`, `APPWRITE_API_KEY`, `APPWRITE_DATABASE_ID`, `PROPOSALS_COLLECTION_ID`, `INVITATIONS_COLLECTION_ID`, and `RESPONSES_COLLECTION_ID`. Install the dependency in that function package. Enable user JWT forwarding. Proposal and invitation data operations intentionally remain disabled until the function is deployed and `backendReady` is set to true. Configure server-side API credentials as Function environment variables only. Do not expose a server key to the browser.

## Deployment
Upload the full folder to GitHub and enable GitHub Pages from the repository root. Update `sitemap.xml` and `robots.txt` with your real domain. Add the same domain as an Appwrite Web platform. Test signup, login, logout, reset flow, private pages, proposal and invitation creation, recipient views, accept/decline, and creator-only response visibility.

## Before launch
The database IDs, collection IDs, function URL and server key are not supplied, so backend workflows are not claimed to be live. Configure and test them. Add email verification, rate limits, spam/abuse protection, expiry policy, moderation, and consent management. The privacy/terms pages are starter templates and must be tailored to actual data practices and jurisdiction. AdSense approval is not guaranteed; publish original useful public content and accurate disclosures before applying.
