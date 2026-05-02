# Room Reset

Room Reset is a mobile-first MVP for turning room photos into practical cleanup steps.

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

`OPENAI_API_KEY` enables real image analysis through the OpenAI Responses API. Without it, the app uses a local fallback analysis so the UI flow remains testable.

## Ollama mode

Install Ollama, then pull a vision model:

```bash
ollama pull qwen2.5vl:3b
```

Set these values in `.env.local`:

```env
AI_PROVIDER=ollama
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen2.5vl:3b
```

Restart the Next.js server after changing `.env.local`.
