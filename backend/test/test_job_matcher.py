from app.analyzers.ats import ats_score
from app.analyzers.job_matcher import match_skills
from app.analyzers.keyword_detector import detect_keywords
from app.analyzers.section_detector import detect_sections


def test_aliases_match():
    result = match_skills(["React.js", "Postgres"], ["React", "PostgreSQL", "Docker"])
    assert result["missing_skills"] == ["Docker"]
    assert result["match_percentage"] == 67


def test_symbol_keywords():
    found = detect_keywords("I know C++, C# and .NET")
    assert {"C++", "C#", ".NET"} <= set(found)
    assert "C" not in found


def test_sections_need_headings():
    assert detect_sections("I used these tools and have experience") == []
    assert detect_sections("Technical Skills: Python\nPROJECTS\n") == ["Projects", "Skills"]


def test_ats_score():
    assert ats_score(100, None, 100) == 100
    assert ats_score(None, None, 80) is None
