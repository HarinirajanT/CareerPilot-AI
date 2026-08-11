RESUME_EXTRACTION_PROMPT = """
You are an expert resume information extraction system.

Analyze the resume text below and extract the candidate's
information.

Return ONLY valid JSON.

Do not return Markdown.
Do not return ```json.
Do not add explanations.

Use exactly this structure:

{{
    "name": null,
    "email": null,
    "phone": null,
    "summary": null,
    "skills": [],
    "experience": [],
    "education": [],
    "projects": [],
    "certifications": []
}}

Rules:

1. Do not invent information.
2. If information is unavailable, use null or [].
3. Preserve the candidate's actual information.
4. Skills should contain individual technologies,
   programming languages, frameworks, databases,
   tools, and platforms.
5. Extract professional experience when available.
6. Extract education when available.
7. Extract projects when available.
8. Extract certifications when available.

Resume text:

{resume_text}
"""

JOB_DESCRIPTION_PROMPT = """
You are an expert job description analysis system.

Analyze the job description below and extract the important
requirements.

Return ONLY valid JSON.

Do not return Markdown.
Do not return ```json.
Do not add explanations.

Use exactly this structure:

{{
    "job_title": null,
    "required_skills": [],
    "preferred_skills": [],
    "experience_required": null,
    "education_required": null,
    "responsibilities": []
}}

Rules:

1. Do not invent information.
2. If information is unavailable, use null or [].
3. Separate required skills from preferred skills when possible.
4. Extract programming languages, frameworks, databases,
   cloud platforms, tools, and other technical skills.
5. Extract years of experience when mentioned.
6. Extract education requirements when mentioned.
7. Extract major job responsibilities.
8. Preserve the meaning of the original job description.

Job Description:

{job_description}
"""