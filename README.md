# CareerPilot AI

Match your resume to a job description, see the skill gap, and get help
tailoring your application.

## Features

- Accounts with an optional invite code
- PDF resume upload, structured extraction and a resume health check
- Job matching with required and preferred skill gaps
- An estimated ATS score (this project's own heuristic)
- Resume tailoring suggestions, cover letter and interview preparation
- Match history and a daily AI limit per user

## Stack

FastAPI, SQLAlchemy, Pydantic, PyMuPDF, SQLite (local) or PostgreSQL (hosted),
Groq (`openai/gpt-oss-120b`), Next.js, TypeScript, Tailwind CSS.

## Layout

```text
backend/app/   api (routes) -> services -> analyzers, ai, parsers, repositories
frontend/      app (page), components, lib (API client)
docs/setup.md  run locally and deploy
```

See [docs/setup.md](docs/setup.md).
