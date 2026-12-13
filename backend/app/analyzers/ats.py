"""
ATS score estimate. This is our own heuristic, not what any real
applicant tracking system computes:
  60% required skills, 15% preferred skills, 25% resume health.
With no preferred skills, required skills count for 75%.
"""


def ats_score(required: int | None, preferred: int | None, health: int) -> int | None:
    if required is None:
        return None
    if preferred is None:
        return round(required * 0.75 + health * 0.25)
    return round(required * 0.60 + preferred * 0.15 + health * 0.25)
