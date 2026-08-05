"""
Reusable constants for the Resume Analyzer.

This file contains:
- Section aliases
- Technology keywords
- Resume health scoring rules
"""

# ==========================================================
# SECTION ALIASES
# ==========================================================

SECTION_ALIASES = {
    "Summary": [
        "summary",
        "professional summary",
        "profile",
        "objective",
        "career objective",
        "about me",
    ],

    "Education": [
        "education",
        "academic background",
        "academic qualifications",
        "qualification",
        "qualifications",
        "education details",
    ],

    "Experience": [
        "experience",
        "work experience",
        "professional experience",
        "employment",
        "employment history",
        "career history",
        "work history",
        "internship",
        "internships",
    ],

    "Projects": [
        "projects",
        "project",
        "academic projects",
        "personal projects",
        "key projects",
    ],

    "Skills": [
        "skills",
        "technical skills",
        "technical expertise",
        "technical proficiencies",
        "core competencies",
        "competencies",
        "expertise",
        "technologies",
        "tech stack",
        "tools",
    ],

    "Certifications": [
        "certifications",
        "certificates",
        "licenses",
        "credentials",
    ],

    "Achievements": [
        "achievements",
        "awards",
        "honors",
        "accomplishments",
    ],

    "Languages": [
        "languages",
        "language proficiency",
    ],

    "Publications": [
        "publications",
        "research papers",
        "papers",
    ],

    "Interests": [
        "interests",
        "hobbies",
        "activities",
    ],
}

# ==========================================================
# TECHNOLOGY KEYWORDS
# ==========================================================

TECHNOLOGY_KEYWORDS = [

    # Programming Languages
    "Python",
    "Java",
    "C",
    "C++",
    "C#",
    "JavaScript",
    "TypeScript",
    "Go",
    "Rust",
    "Kotlin",
    "Swift",
    "PHP",
    "Ruby",
    "R",

    # Frontend
    "HTML",
    "CSS",
    "React",
    "Next.js",
    "Angular",
    "Vue",
    "Tailwind CSS",
    "Bootstrap",

    # Backend
    "Node.js",
    "Express",
    "FastAPI",
    "Flask",
    "Django",
    "Spring Boot",
    ".NET",

    # Database
    "SQL",
    "MySQL",
    "PostgreSQL",
    "SQLite",
    "MongoDB",
    "Redis",
    "Oracle",

    # Cloud
    "AWS",
    "Azure",
    "GCP",
    "Firebase",
    "Supabase",

    # DevOps
    "Docker",
    "Kubernetes",
    "Git",
    "GitHub",
    "GitLab",
    "Jenkins",

    # AI / ML
    "Machine Learning",
    "Deep Learning",
    "TensorFlow",
    "PyTorch",
    "Scikit-learn",
    "OpenCV",
    "Pandas",
    "NumPy",
    "LLM",
    "LangChain",
    "LangGraph",
    "OpenAI",
    "Gemini",
    "Hugging Face",

    # Misc
    "REST API",
    "GraphQL",
    "Linux",
    "Postman",
]

# ==========================================================
# RESUME HEALTH RULES
# ==========================================================

IDEAL_MIN_WORDS = 300
IDEAL_MAX_WORDS = 700

REQUIRED_SECTIONS = [
    "Summary",
    "Education",
    "Skills",
    "Projects",
    "Experience",
]

# ==========================================================
# SCORING
# ==========================================================

MAX_SCORE = 100

SECTION_SCORE = 10

EMAIL_SCORE = 10

PHONE_SCORE = 10

LINKEDIN_SCORE = 5

GITHUB_SCORE = 5

WORD_COUNT_SCORE = 20