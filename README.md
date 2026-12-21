# AI Resume Roaster — Finlatics Project 2
**Prepared for Lavaneshini Vijaya Kumar**

A responsive resume-writing feedback app using Next.js 14 (Pages Router), React, Tailwind CSS, PDF parsing, Groq, NextAuth and Prisma/PostgreSQL (Supabase).

## Features
- Upload a readable PDF (first five pages, maximum 2.5 MB) or paste resume text.
- Optional target role and example resume for testing.
- Four-part writing-quality score, constructive feedback, strengths, improvements and suggested bullet rewrites.
- Download a text feedback report.
- **Rule-based preview** works with no external accounts, API keys or database. It is deliberately labelled and is not AI-generated.
- **Live AI** uses Groq chat completions with JSON mode and validated output when `GROQ_API_KEY` is set. Visitors must explicitly select it and consent. When GitHub authentication is configured, live AI requires sign-in.
- Optional GitHub sign-in (NextAuth v4) and private report history (Prisma/Supabase). Reports are stored only when a signed-in user chooses to save; users can delete their reports.
- Temporary reviews are kept in the originating browser tab's session storage. No original resume is persisted by this application. Users should remove sensitive data before uploading. The live AI provider receives the extracted text, with simple contact redaction, only when consented; redaction is not guaranteed to remove every identifier.

## Run locally
Use Node.js 22 LTS.
```bash
npm install
npm run dev
```
Open http://localhost:3000. Click **Try a sample** and **Get my feedback**. The rule-based workflow also accepts real PDF resumes. Scanned image-only PDFs require OCR elsewhere or pasted resume text.

For a production build:
```bash
npm run test
npm run build
npm start
```

## Enable live AI
1. Create your own Groq API key at https://console.groq.com/keys.
2. Copy `.env.example` to `.env.local` and add `GROQ_API_KEY` there (or configure it in Vercel as a server-side environment variable).
3. Optional: set `GROQ_MODEL` to an available Groq chat model supporting JSON mode. Default: `llama-3.3-70b-versatile`.
4. Restart locally or redeploy on Vercel.
Never commit secret keys or paste them into the source code. Live AI is optional; without a configured login, anyone who can reach your app can call the live review endpoint, so monitor usage or enable GitHub sign-in before leaving the deployment public. Provider errors are shown rather than disguising a rule-based result as AI.

## Optional GitHub sign-in (NextAuth)
1. In GitHub settings, create an OAuth application. Use your Vercel site's URL as the homepage; the authorization callback is `https://YOUR-PROJECT.vercel.app/api/auth/callback/github`.
2. Set `GITHUB_ID` and `GITHUB_SECRET`, plus a secure random `NEXTAUTH_SECRET` and the full base URL as `NEXTAUTH_URL`. For local development use a separate OAuth app with `http://localhost:3000/api/auth/callback/github`.
3. Redeploy. The sign-in button appears once all required auth environment variables exist.

To generate a random secret locally: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`

## Optional Supabase + Prisma
Create a Supabase Postgres project. Copy the transaction pooler connection URI into DATABASE_URL with the Prisma-required pooling options if provided by Supabase, and the direct or session-pooler connection URI into DIRECT_URL. Use the provider's connection screen and encode the database password correctly. Both are server-side secrets.
With DATABASE_URL and DIRECT_URL set in your local environment (or `.env`, which Prisma CLI reads), apply the included schema using:
```bash
npx prisma migrate deploy
```
Set those same two secret values in Vercel. Once the database and GitHub OAuth are configured, sign in, optionally select **Save this feedback**, and open **My reports**. The server verifies the account before every list, read or deletion. Only generated feedback is saved, not the original resume. Do not commit real credentials.

## Deployment
Follow TUTORIAL.md for browser-based deployment and submission. This is a full-stack Next.js app; it must be deployed using a Next.js build, not an anonymous static file drop.
