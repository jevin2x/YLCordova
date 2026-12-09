# StudyBuddy API

The Express + Drizzle backend for StudyBuddy, running inside the AppsDev API project.

## Getting started

```bash
npm install
npm run dev
```

Before starting the server, copy `.env.example` to `.env`. In PowerShell, run:

```powershell
Copy-Item .env.example .env
```

The API runs at `http://localhost:7000` by default.

## Test the API

```text
http://localhost:7000/api/health
```

## Useful commands

```bash
npm run dev
npm run lint
npm run build
npm start
npm run db:plan
npm run db:migrate
npm run db:seed
```

## AI assistant

`OPENROUTER_API_KEY` enables the OpenRouter models. Alternatively set
`OLLAMA_BASE_URL` / `OLLAMA_DEFAULT_MODEL` to use a local Ollama instance.
