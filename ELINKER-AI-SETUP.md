# Elinker AI setup

The existing keyword-based chatbot has been replaced with an AI-powered chat interface.
The frontend calls a secure Vercel serverless endpoint at `/api/chat`; the OpenAI API key
is only read on the server and is never placed in browser JavaScript.

## Deploy on Vercel

1. Upload/push this project to the Vercel project connected to `elinker.lk`.
2. In Vercel, open **Project → Settings → Environment Variables**.
3. Add `OPENAI_API_KEY` with your secret OpenAI API key.
4. Optionally add `OPENAI_MODEL` with a model available to your OpenAI API project.
   The default is `gpt-4.1-mini`.
5. Apply the variables to Production (and Preview if needed), then redeploy.

Create an API key at https://platform.openai.com/api-keys and check API billing/usage at
https://platform.openai.com/usage. ChatGPT subscriptions and API billing are separate.

## Local testing

This project is a static frontend plus a Vercel serverless function. Install Vercel CLI,
then run:

```bash
npm install -g vercel
vercel dev
```

Set `OPENAI_API_KEY` in the local Vercel environment (for example with `vercel env add
OPENAI_API_KEY`) before testing `/api/chat`.

## Important

- Never put the OpenAI key in `assets/js`, HTML, or any public file.
- Do not commit `.env` files or share API keys.
- The assistant is instructed not to invent live job listings or claim it can modify accounts.
- This first version answers general Elinker questions. It does not yet query the Supabase jobs
  table or perform job applications. A later integration can add read-only job search using
  carefully scoped Supabase policies.
- Add usage limits/monitoring in your hosting and OpenAI accounts to control costs.
