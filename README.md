# pinui-binui-admin

Vue 3 + Vite app for the team: work through investor applications, find each project's developer and send
them the application. English only. It talks only to `pinui-binui-backend`.

## Run locally (no AWS needed)

```bash
# terminal 1, in ../pinui-binui-backend
npm run dev                     # http://localhost:3001, sample applications, sends no email

# terminal 2, here
npm install
cp .env.example .env
npm run dev                     # http://localhost:5175, paste the line the backend prints to sign in
```

`npm test`, `npm run lint` and `npm run build` are the checks to run before a release.

## Daily routine

1. Open **Applications**. "To do" holds everything that needs you, closest to an answer first.
2. Each application shows one next step: find the developer, verify the contact, send, follow up, answer
   the investor. Sent applications leave the list and come back on their follow-up date (5 days).
3. A developer contact belongs to the project, so it is found once and reused for later applications.
4. For developers you trust, switch on **Send new applications automatically** on their contact.

The rules (next action, consent, daily limit) live in the backend: `src/domain/application.js` and
`src/services/developerMail.js`. The wording of the developer email is in the second file.

## Keep the guide up to date

**How it works** (`src/lib/guide.js`) explains the whole product to the admins. Every feature that changes what
customers or admins see must update it in the same release, with a line on top of `WHATS_NEW`.

## Deploy

As `pinui-binui-frontend`, with this folder's `serverless-frontend.yml`. Set the site URL as `ADMIN_URL`
in the backend `.env` and redeploy the backend, or CORS will block every call. Sign-in is Google
only: build with `VITE_GOOGLE_CLIENT_ID` and add the site URL to the authorised JavaScript origins of that
OAuth client. Who may enter is `ADMIN_EMAILS` in the backend.
