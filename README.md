Agent Assist Demo

Standalone Next.js app for call summarization and agent assist.

Quickstart

```bash
npm install
npm run dev
# open http://localhost:3000 and click "Open Demo"
```

Env (optional)
Create `.env.local` to enable real providers:

```
OPENAI_API_KEY=...
ANTHROPIC_API_KEY=...
SUMMARY_MODEL=gpt-4o-mini
BASIC_AUTH_PASSWORD=demo123 # optional basic auth gate
```

Features
- Loan info cards from fixtures
- Simulated transcription with orb animation and Start/Stop toggle
- LLM-based summarization (OpenAI/Anthropic) with template fallback
- Editable summary and submit flow
- Call History with search
- Analytics summary tiles
- Local persistence via Zustand + storage

Provider toggles
- Transcription: Simulated (default), Deepgram, OpenAI Whisper (UI only; wire-up later)
- Summarizer: OpenAI or Anthropic based on available keys

Notes
- This app is demo-focused and keeps state locally. Swap to APIs/DB as needed.
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
