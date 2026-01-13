# cookie-sensei

CookieSensei is an AI-powered Japanese writing tutor for English-speaking learners.

Paste your Japanese text and get:

- A natural corrected version
- Grammar explanations in English
- Polite and casual rephrases
- A short practice question

Built to help learners write more natural Japanese with confidence.

## How it works

1. The user enters Japanese text in the browser (Next.js + React UI).
2. The UI sends a POST request to `/api/correct`.
3. The Next.js API route builds a structured prompt and calls the OpenAI API.
4. The model returns strictly formatted JSON (corrected Japanese + English explanations).
5. The UI renders the JSON into sections (correction, key fixes, grammar notes, rephrases, practice).

## Security

- The OpenAI API key is stored in `.env.local` and never committed to Git.
- The API key is only used server-side (Next.js API route), not exposed to the browser.

## Roadmap

- [x] Japanese correction + English explanations (JSON-structured output)
- [x] JLPT-level aware tutoring (N5–N2)
- [ ] Learning history storage (local JSON → Supabase/Firestore)
- [ ] MCP integration: tool-aware tutoring using saved history
- [ ] Deploy to Vercel and share a public demo link
