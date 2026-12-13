# Run and deploy CareerPilot AI

Commands are for Windows PowerShell. You need Python 3.12+, Node.js 22+ and Git.

## 1. Run the backend

```powershell
cd C:\Users\acer\Documents\CareerPilot-AI\backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
copy .env.example .env
```

If PowerShell refuses to activate, run
`Set-ExecutionPolicy -Scope Process RemoteSigned` and try again.

Open `.env` and fill in `GROQ_API_KEY` and `SECRET_KEY`. Then:

```powershell
pytest
uvicorn app.main:app --reload
```

The API docs are at http://127.0.0.1:8000/docs.

## 2. Run the frontend

In a second terminal:

```powershell
cd C:\Users\acer\Documents\CareerPilot-AI\frontend
npm install
copy .env.example .env.local
npm run dev
```

Open http://localhost:3000, create an account, upload a PDF and match it.
Check that `npm run build` also succeeds before deploying.

## 3. Clean up and push

```powershell
cd C:\Users\acer\Documents\CareerPilot-AI
git rm -r --cached backend/app/uploads
git rm backend/test.txt backend/test/test_ai_extractor.py backend/test/test_groq_models.py backend/test/test_job_analyzer.py
git status
git add backend frontend docs README.md
git commit -m "Complete full-stack CareerPilot AI"
git push
```

Read `git status` before committing: no `.env`, `.db`, PDF or `node_modules`
should be listed as added. The first command keeps your local PDFs but stops
tracking them. **Older commits still contain them.** Make the repository
private, or remove them from history with `git filter-repo`.

## 4. Deploy

1. **Database:** create a project at https://neon.tech and copy its
   connection string.
2. **Backend:** on https://render.com create a Web Service from the repo.
   - Root directory: `backend`
   - Build command: `pip install -r requirements.txt`
   - Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Environment variables: `PYTHON_VERSION=3.12.10`, `GROQ_API_KEY`,
     `SECRET_KEY` (a new one), `DATABASE_URL` (from Neon), `SIGNUP_CODE`
     (a word you share with friends), `DAILY_AI_LIMIT=10`
3. **Frontend:** on https://vercel.com import the repo.
   - Root directory: `frontend`
   - Environment variable:
     `NEXT_PUBLIC_API_URL=https://YOUR-SERVICE.onrender.com/api/v1`
4. Back in Render, set `FRONTEND_ORIGINS=https://YOUR-APP.vercel.app` and
   redeploy.
5. Send your friends the Vercel link and the invite code.

On Render's free plan the backend sleeps after 15 idle minutes, so the first
request afterwards takes about a minute.

## Limits to know

- All users share your Groq key and its rate limits.
- Friends' resume text is stored in your database and sent to Groq. Tell them.
- There is no password reset or login rate limit yet.
- New columns need a migration tool (Alembic). Tables are only created, not altered.
