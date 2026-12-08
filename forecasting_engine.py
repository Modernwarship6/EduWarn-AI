"""Multi-term risk scoring (0-100), trajectory detection, top-3 explainable drivers, What-If."""
from __future__ import annotations
from dataclasses import dataclass
from .models import Factor, Risk, Student

WEIGHTS = {"academic": .25, "attendance": .25, "behavior": .10, "assignments": .10, "stress": .15, "trend": .15}
LABELS = {"academic": "Low academic average", "attendance": "Low attendance", "behavior": "Behavior incidents",
          "assignments": "Missed assignments", "stress": "Socio-economic / wellbeing stress",
          "trend": "Declining trajectory since Term 1"}


def _clamp(n: float, lo: float = 0, hi: float = 100) -> float:
    return max(lo, min(hi, n))


def inputs_at(s: Student, i: int) -> dict:
    """Raw inputs for term index i. 'drop' = score lost since Term 1."""
    t = s.terms[i]
    return dict(avg=t.avg_score, att=t.attendance, beh=t.behavior, asg=t.assignments, stress=s.stress,
                drop=max(0, s.terms[0].avg_score - t.avg_score))


def score_inputs(x: dict) -> Risk:
    """Deterministic, explainable score. Factor contributions add up to the total (within rounding)."""
    severity = {"academic": 100 - x["avg"], "attendance": 100 - x["att"], "behavior": min(100, x["beh"] * 20),
                "assignments": 100 - x["asg"], "stress": x["stress"] * 10, "trend": min(100, x["drop"] * 4)}
    factors = [Factor(k, LABELS[k], round(severity[k] * WEIGHTS[k], 1),
                      f"severity {round(severity[k])}/100 × weight {round(WEIGHTS[k] * 100)}%") for k in WEIGHTS]
    score = round(_clamp(sum(f.contribution for f in factors)))
    return Risk(score, sorted(factors, key=lambda f: -f.contribution))


def risk_at(s: Student, i: int) -> Risk:
    return score_inputs(inputs_at(s, i))


def current_risk(s: Student) -> Risk:
    return risk_at(s, len(s.terms) - 1)


def top_drivers(risk: Risk, n: int = 3) -> list:
    return risk.factors[:n]


@dataclass
class Trajectory:
    direction: str        # worsening | stable | improving
    slope: float          # average risk change per term
    projected_next: int   # one-step linear projection, kept within 0-100
    history: list         # risk score at every term


def detect_trajectory(s: Student) -> Trajectory:
    history = [risk_at(s, i).score for i in range(len(s.terms))]
    slope = round((history[-1] - history[0]) / max(1, len(history) - 1), 1)
    direction = "worsening" if slope >= 3 else "improving" if slope <= -3 else "stable"
    return Trajectory(direction, slope, round(_clamp(history[-1] + slope)), history)


def what_if(s: Student, d: dict) -> Risk:
    """d: attendance, avg_score, assignments (improvements) and stress (change, negative = better)."""
    x = inputs_at(s, len(s.terms) - 1)
    avg = _clamp(x["avg"] + d.get("avg_score", 0))
    x.update(avg=avg, att=_clamp(x["att"] + d.get("attendance", 0)), asg=_clamp(x["asg"] + d.get("assignments", 0)),
             stress=_clamp(x["stress"] + d.get("stress", 0), 0, 10), drop=max(0, s.terms[0].avg_score - avg))
    return score_inputs(x)
