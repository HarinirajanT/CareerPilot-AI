# 🚀 CareerPilot AI

An AI-powered career assistant that helps job seekers analyze resumes, match them with job descriptions, improve ATS compatibility, and prepare for interviews.

---

### ✅ Completed

- FastAPI REST API
- Resume Upload
- PDF File Validation
- UUID-based File Storage
- SQLite Database
- SQLAlchemy ORM
- Repository & Service Layer
- PDF Text Extraction
- Resume Statistics
- Rule-Based Resume Analysis
- Contact Information Detection
- Resume Section Detection
- Skill / Keyword Detection
- Resume Health Analysis
- AI Resume Understanding
- Structured Resume Extraction using LLM
- AI Job Description Analysis

### 🔄 In Progress

- Resume ↔ Job Description Matching

### 🚧 Coming Soon

- ATS Score
- Skill Gap Analysis
- AI Resume Tailoring
- Interactive AI Questions
- Cover Letter Generator
- Interview Preparation
- Authentication
- Next.js Dashboard

---

## 🛠 Tech Stack

### Backend

- Python
- FastAPI
- SQLAlchemy
- SQLite
- Pydantic
- PyMuPDF

### AI

- Groq
- Llama
- LangChain
- Ollama *(planned)*

### Frontend

- Next.js *(planned)*
- TypeScript *(planned)*
- Tailwind CSS *(planned)*

---

## 📂 Project Structure

```text
CareerPilot-AI/
│
├── backend/
│   ├── app/
│   │   ├── ai/
│   │   ├── analyzers/
│   │   ├── api/
│   │   ├── database/
│   │   ├── parsers/
│   │   ├── repositories/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── utils/
│   │
│   ├── test/
│   ├── requirements.txt
│   └── .env.example
│
├── docs/
├── README.md
└── .gitignore
````

---

## 🔄 Resume Processing

```text
Resume PDF
    ↓
File Validation
    ↓
UUID Storage
    ↓
PDF Text Extraction
    ↓
Rule-Based Analysis
    ↓
AI Resume Understanding
    ↓
Job Description Matching
    ↓
ATS Score & Recommendations
    ↓
AI Resume Tailoring
```

---

## 📖 API Documentation

Run the backend:

```bash
uvicorn app.main:app --reload
```

Swagger UI:

```text
http://127.0.0.1:8000/docs
```

---

## 📈 Roadmap

* [x] Backend Foundation
* [x] Resume Upload & Storage
* [x] Database Integration
* [x] PDF Text Extraction
* [x] Resume Analysis
* [ ] AI Resume Understanding
* [ ] Job Description Matching
* [ ] ATS Scoring
* [ ] AI Resume Tailoring
* [ ] Cover Letter Generation
* [ ] Interview Preparation
* [ ] Next.js Frontend
* [ ] Authentication
* [ ] Deployment

---

