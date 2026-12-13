import json

import fitz
from fastapi.testclient import TestClient

from app.main import app
from app.services import match_service, resume_service, tailor_service

client = TestClient(app)


def auth(email):
    response = client.post("/api/v1/auth/register", json={"email": email, "password": "password123"})
    assert response.status_code == 201, response.text
    return {"Authorization": f"Bearer {response.json()['token']}"}


def pdf():
    document = fitz.open()
    document.new_page().insert_text((50, 50), "Skills: Python, Postgres\nasha@example.com")
    return document.tobytes()


def test_upload_match_generate_and_isolation(monkeypatch):
    monkeypatch.setattr(resume_service, "extract_resume_information",
                        lambda text: {"skills": ["Python", "Postgres"]})
    monkeypatch.setattr(match_service, "analyze_job_description",
                        lambda jd: {"job_title": "Engineer", "required_skills": ["PostgreSQL", "Docker"],
                                    "preferred_skills": []})
    monkeypatch.setattr(match_service, "generate_response", lambda prompt: "Dear team")

    owner, other = auth("a@example.com"), auth("b@example.com")

    uploaded = client.post("/api/v1/resume/upload", headers=owner,
                           files={"file": ("cv.pdf", pdf(), "application/pdf")})
    assert uploaded.status_code == 201, uploaded.text
    resume_id = uploaded.json()["id"]

    body = {"resume_id": resume_id, "job_description": "We need an engineer. " * 5}
    match = client.post("/api/v1/match", headers=owner, json=body)
    assert match.status_code == 201, match.text
    assert match.json()["result"]["match_percentage"] == 50

    url = f"/api/v1/match/{match.json()['id']}/generate/cover_letter"
    assert client.post(url, headers=owner).json()["documents"]["cover_letter"] == "Dear team"

    # Another user cannot use or delete this resume or match.
    assert client.post("/api/v1/match", headers=other, json=body).status_code == 404
    assert client.post(url, headers=other).status_code == 404
    assert client.delete(f"/api/v1/resume/{resume_id}", headers=other).status_code == 404
    assert client.get("/api/v1/resume").status_code == 401


def test_rejects_non_pdf():
    response = client.post("/api/v1/resume/upload", headers=auth("c@example.com"),
                           files={"file": ("cv.pdf", b"not a pdf", "application/pdf")})
    assert response.status_code == 400


def test_application_tracker():
    owner, other = auth("d@example.com"), auth("e@example.com")
    url = "/api/v1/applications"

    created = client.post(url, headers=owner, json={"role": "Backend Engineer", "match_id": "m1"})
    assert created.status_code == 201, created.text
    again = client.post(url, headers=owner, json={"role": "Backend Engineer", "match_id": "m1"})
    assert again.json()["id"] == created.json()["id"]

    one = f"{url}/{created.json()['id']}"
    updated = client.patch(one, headers=owner, json={"status": "applied", "applied_on": "2026-12-13"})
    assert updated.json()["status"] == "applied"
    assert client.patch(one, headers=owner, json={"link": "javascript:alert(1)"}).status_code == 422
    assert client.patch(one, headers=other, json={"status": "offer"}).status_code == 404
    assert client.get(url, headers=other).json() == []
    assert client.delete(one, headers=owner).status_code == 204


def test_bullet_suggestions_never_add_numbers(monkeypatch):
    first = "Built an internal dashboard for the support team"
    second = "Wrote scripts that moved call recordings to storage"
    monkeypatch.setattr(resume_service, "extract_resume_information",
                        lambda text: {"skills": ["Python"], "experience": [{"points": [first, second]}]})
    monkeypatch.setattr(match_service, "analyze_job_description",
                        lambda jd: {"job_title": "Engineer", "required_skills": ["Python"], "preferred_skills": []})
    monkeypatch.setattr(tailor_service, "generate_json", lambda prompt: {"items": [
        {"line": 0, "improved": "Designed and built an internal dashboard for support", "why": "Stronger verb"},
        {"line": 1, "improved": "Automated 500 call recording uploads to storage", "why": "Invented number"},
        {"line": 99, "improved": "No such line", "why": ""},
    ]})

    owner, other = auth("h@example.com"), auth("i@example.com")
    resume_id = client.post("/api/v1/resume/upload", headers=owner,
                            files={"file": ("cv.pdf", pdf(), "application/pdf")}).json()["id"]
    match_id = client.post("/api/v1/match", headers=owner,
                           json={"resume_id": resume_id, "job_description": "We need an engineer. " * 5}).json()["id"]

    url = f"/api/v1/match/{match_id}/bullets"
    assert client.post(url, headers=other).status_code == 404
    items = json.loads(client.post(url, headers=owner).json()["documents"]["bullets"])["items"]
    assert [item["original"] for item in items] == [first]
