"""Automated P0-P3 triage sorting and tier metadata."""
from __future__ import annotations
from dataclasses import dataclass
from typing import Callable, Optional
from .forecasting_engine import current_risk
from .models import Crisis, Student, TriageItem
@dataclass(frozen=True)
class TierMeta:
    label: str
    respond: str  
    color: str     
TIER_META = {
    "P0": TierMeta("Critical / Medical Urgent", "Same day", "red"),
    "P1": TierMeta("High Risk", "Within 48 hours", "orange"),
    "P2": TierMeta("Moderate", "Within 1 week", "yellow"),
    "P3": TierMeta("Routine", "Monthly review", "green"),
}
_ORDER = {"P0": 0, "P1": 1, "P2": 2, "P3": 3}
_BASIC_KEYWORDS = ["hospital", "fainted", "seizure", "chest pain", "suicide", "self-harm", "হাসপাতাল", "অজ্ঞান", "আত্মহত্যা", "শেষ করে দিতে", "খাবার খায় না"]
def basic_crisis_detector(text: str) -> Crisis:
    """Small stand-in so Module B runs alone. In the full app pass Module A's fallback_crisis instead."""
    t = (text or "").lower()
    hits = [k for k in _BASIC_KEYWORDS if k in t]
    return Crisis(bool(hits), "medical" if hits else "none", hits, "fallback")
def classify(score: int, crisis: bool) -> str:
    return "P0" if crisis else "P1" if score >= 40 else "P2" if score >= 25 else "P3"
def triage(students: list, crisis_detector: Optional[Callable[[str], Crisis]] = None) -> list:
    """Return TriageItems sorted by tier, then by risk (highest first)."""
    detect = crisis_detector or basic_crisis_detector
    items = []
    for s in students:
        stored = Crisis(**s.crisis) if s.crisis else None
        crisis = stored if stored and stored.is_crisis else detect(s.note)  # a crisis found by either source counts
        risk = current_risk(s)
        items.append(TriageItem(s, risk, classify(risk.score, crisis.is_crisis), crisis))
    return sorted(items, key=lambda i: (_ORDER[i.priority], -i.risk.score))
