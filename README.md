# 🚀 CareerPilot AI

An AI-powered career assistant that helps job seekers analyze resumes, match them with job descriptions, improve ATS compatibility, and prepare for interviews.

---

## ✨ Features

### ✅ Completed

* FastAPI REST API
* Resume Upload
* PDF File Validation
* UUID-based File Storage
* SQLite Database
* SQLAlchemy ORM
* Repository & Service Layer
* PDF Text Extraction
* Resume Statistics
* Rule-Based Resume Analysis
* Contact Information Detection
* Resume Section Detection
* Skill / Keyword Detection
* Resume Health Analysis
* AI Resume Understanding
* Structured Resume Extraction using LLM
* AI Job Description Analysis

### 🔄 In Progress

* Resume ↔ Job Description Matching

### 🚧 Coming Soon

* ATS Score
* Skill Gap Analysis
* AI Resume Tailoring
* Interactive AI Questions
* Cover Letter Generator
* Interview Preparation
* Authentication
* Next.js Dashboard
* Production Deployment

---

## 🛠 Tech Stack

### Backend

* Python
* FastAPI
* SQLAlchemy
* SQLite
* Pydantic
* PyMuPDF

### AI

* Groq
* GPT-OSS-120B
* LangChain *(planned)*
* Ollama *(planned)*

### Frontend

* Next.js *(planned)*
* TypeScript *(planned)*
* Tailwind CSS *(planned)*

---

## 📂 Project Structure

```text
CareerPilot-AI/
│
├── backend/
│   ├── app/
│   │   ├── agents/
│   │   ├── ai/
│   │   ├── analyzers/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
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
```

---

## 🔄 Resume & Job Processing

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
Structured Resume Data
```

```text
Job Description
    ↓
LLM Analysis
    ↓
Job Title
Required Skills
Preferred Skills
Experience
Education
Responsibilities
    ↓
Resume ↔ Job Matching
    ↓
ATS Score & Skill Gap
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
* [x] AI Resume Understanding
* [x] Structured Resume Extraction
* [x] AI Job Description Analysis
* [ ] Resume ↔ Job Description Matching
* [ ] ATS Scoring
* [ ] Skill Gap Analysis
* [ ] AI Resume Tailoring
* [ ] Cover Letter Generation
* [ ] Interview Preparation
* [ ] Next.js Frontend
* [ ] Authentication
* [ ] Deployment

---

## 🚀 Current Status

**Backend + AI foundation completed.**

CareerPilot AI can currently:

1. Upload and validate resumes
2. Extract text from PDF resumes
3. Analyze resume structure and content
4. Extract structured resume information using an LLM
5. Analyze job descriptions using an LLM
6. Prepare resume and job data for intelligent matching

**Next milestone:** Resume ↔ Job Description Matching.
