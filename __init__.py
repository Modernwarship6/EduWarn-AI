"""Module B: Intelligence & Analytics Core (barrel export)."""
from .models import Crisis, Factor, Risk, Student, Term, TriageItem
from .forecasting_engine import (Trajectory, current_risk, detect_trajectory, inputs_at, risk_at, score_inputs,
                                 top_drivers, what_if)
from .priority_engine import TIER_META, TierMeta, basic_crisis_detector, classify, triage

try:  # the engines work without Streamlit installed
    from .historical_forecast_drawer import open_forecast_drawer, render_forecast
except ImportError:  # pragma: no cover
    pass
