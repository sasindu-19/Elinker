# Elinker AI setup

The existing keyword-based chatbot has been replaced with an AI-powered chat interface.
The frontend calls a secure Vercel serverless endpoint at `/api/chat`; the Gemini API key
is only read on the server and is never placed in browser JavaScript.

## Deploy on Vercel

1. Upload/push this project to the Vercel project connected to `elinker.lk`.
2. In Vercel, open **Project → Settings → Environment Variables**.
3. Add `GEMINI_API_KEY` with your secret Google AI Studio API key (starts with `AIza...`).
4. Optionally add `GEMINI_MODEL` with a model available to your Gemini API project.
   The default is `gemini-3.5-flash-lite`.
5. Apply the variables to Production (and Preview if needed), then redeploy.

Create an API key at https://aistudio.google.com/apikey and monitor usage/quotas in Google AI Studio.

## Local testing

This project is a static frontend plus a Vercel serverless function. Install Vercel CLI,
then run:

```bash
npm install -g vercel
vercel dev
```

Set `GEMINI_API_KEY` in the local Vercel environment (for example with `vercel env add
GEMINI_API_KEY`) before testing `/api/chat`.

## Important

- Never put the Gemini API key in `api/chat.js`, `assets/js`, HTML, or any file pushed to GitHub (Google automatically revokes leaked keys).
- Do not commit `.env` files or share API keys.
- The assistant is instructed not to invent live job listings or claim it can modify accounts.
- This first version answers general Elinker questions. It does not yet query the Supabase jobs
  table or perform job applications. A later integration can add read-only job search using
  carefully scoped Supabase policies.
- Add usage limits/monitoring in your hosting and Google AI Studio accounts to control costs.
