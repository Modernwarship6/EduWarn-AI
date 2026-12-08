"""Shared data contract used by Module B (same field names as the team's types module)."""
from __future__ import annotations
from dataclasses import dataclass, field
from typing import Optional


@dataclass
class Term:
    term: str
    avg_score: float
    attendance: float
    behavior: int
    assignments: float


@dataclass
class Student:
    id: str
    name: str
    grade: int
    section: str
    terms: list            # [Term 1, Term 2, Term 3 (Current)]
    stress: int            # 0-10 wellbeing / socio-economic stress index
    note: str = ""         # free text, Bangla or English
    crisis: Optional[dict] = None  # last NLP result from Module A (Gemini or fallback)


@dataclass
class Crisis:
    is_crisis: bool = False
    category: str = "none"  # medical | mental_health | family | none
    matched: list = field(default_factory=list)
    source: str = "fallback"


@dataclass
class Factor:
    key: str
    label: str
    contribution: float
    detail: str


@dataclass
class Risk:
    score: int
    factors: list  # sorted, highest contribution first


@dataclass
class TriageItem:
    student: Student
    risk: Risk
    priority: str  # P0 | P1 | P2 | P3
    crisis: Crisis
