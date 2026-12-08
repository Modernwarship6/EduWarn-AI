"""Stand-alone demo host for Module B.   Run:  streamlit run demo_app.py"""
import streamlit as st
from module_b import TIER_META, open_forecast_drawer, triage
from sample_data import SAMPLE_STUDENTS

st.set_page_config(page_title="Module B demo", page_icon="📈", layout="wide")
st.title("📈 Module B — Intelligence & Analytics Core (demo)")


def plan_slot(item):  # in the full app Module C's support-plan panel is passed here
    st.markdown("#### Support plan slot")
    st.info("Module C renders its SupportPlanPanel here through render_support_plan.")


for it in triage(SAMPLE_STUDENTS):
    with st.container(border=True):
        a, b, c, d = st.columns([4, 1, 2, 1], vertical_alignment="center")
        a.markdown(f"**{it.student.name}** · {it.student.id} · Grade {it.student.grade}{it.student.section}")
        b.metric("Risk", it.risk.score)
        c.markdown(f":{TIER_META[it.priority].color}[**{it.priority}**] {TIER_META[it.priority].label}")
        if d.button("Open", key=f"open_{it.student.id}"):
            open_forecast_drawer(it, plan_slot)
