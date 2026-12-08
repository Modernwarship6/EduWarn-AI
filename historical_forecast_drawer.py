"""Historical Forecast Drawer (Streamlit): 3-term chart, explainable breakdown, What-If sliders, support-plan slot."""
from __future__ import annotations
from typing import Callable, Optional
import pandas as pd
import streamlit as st
from .forecasting_engine import detect_trajectory, risk_at, what_if
from .priority_engine import TIER_META

_SLIDERS = [("attendance", "Attendance improvement (%)", 0, 30), ("avg_score", "Average score improvement (pts)", 0, 30),
            ("assignments", "Assignments completed (%)", 0, 40), ("stress", "Stress level change", -5, 0)]


def _reset(sid: str) -> None:
    for key, *_ in _SLIDERS:
        st.session_state[f"wi_{key}_{sid}"] = 0


def render_forecast(item, render_support_plan: Optional[Callable] = None) -> None:
    """Draw the forecast for one TriageItem. render_support_plan(item) is a decoupled slot filled by Module C."""
    s, tier, tj = item.student, TIER_META[item.priority], detect_trajectory(item.student)
    st.subheader(f"{s.name} · {s.id} · Grade {s.grade}{s.section}")
    st.markdown(f":{tier.color}[**{item.priority}**] {tier.label}")
    if s.note:
        st.info(s.note)

    # three summary cards: side by side on wide screens, stacked on phones (Streamlit does this automatically)
    cards = [("Current risk", f"{item.risk.score}/100"),
             ("Trajectory", f"{tj.direction} ({tj.slope:+g}/term) → {tj.projected_next}"), ("Respond", tier.respond)]
    for col, (name, value) in zip(st.columns(3), cards):
        with col.container(border=True):
            st.caption(name)
            st.markdown(f"**{value}**")

    st.markdown("##### 3-term trajectory")
    st.line_chart(pd.DataFrame(
        {"Risk score": tj.history, "Avg score": [t.avg_score for t in s.terms], "Attendance": [t.attendance for t in s.terms]},
        index=[t.term for t in s.terms]))

    st.markdown(f"##### Why this risk score ({item.risk.score}/100): top 3 drivers")
    for f in item.risk.factors[:3]:
        st.markdown(f"**{f.label}** · +{f.contribution}  \n<small>{f.detail}</small>", unsafe_allow_html=True)
        st.progress(min(1.0, f.contribution / 25))

    st.markdown("##### What-if simulation")
    d = {key: st.slider(label, lo, hi, 0, key=f"wi_{key}_{s.id}") for key, label, lo, hi in _SLIDERS}
    sim = what_if(s, d)
    left, right = st.columns([3, 1], vertical_alignment="center")
    left.metric("Projected risk", sim.score, delta=sim.score - item.risk.score, delta_color="inverse")
    right.button("Reset sliders", key=f"wi_reset_{s.id}", on_click=_reset, args=(s.id,))

    if render_support_plan is not None:
        st.divider()
        render_support_plan(item)


@st.dialog("Historical forecast", width="large")
def open_forecast_drawer(item, render_support_plan: Optional[Callable] = None) -> None:
    render_forecast(item, render_support_plan)
