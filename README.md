# Module B — Intelligence & Analytics Core (Python)

| File | Purpose |
|---|---|
| `module_b/forecasting_engine.py` | 0-100 multi-term risk score, trajectory detection, top-3 drivers, What-If |
| `module_b/priority_engine.py` | P0-P3 triage sorting and `TIER_META` |
| `module_b/historical_forecast_drawer.py` | Streamlit drawer: chart, breakdown, sliders, cards, `render_support_plan` slot |
| `module_b/__init__.py` | Barrel export (`from module_b import triage, open_forecast_drawer`) |
| `module_b/models.py` | Data contract (same fields as the team's shared types) |

```
pip install streamlit pandas
python tests/test_module_b.py      # unit tests
streamlit run demo_app.py          # stand-alone demo
```

Using it inside the full app:

```python
from module_b import triage, open_forecast_drawer
items = triage(students, crisis_detector=fallback_crisis)   # Module A's keyword detector
open_forecast_drawer(item, render_support_plan=my_plan_panel)  # Module C's panel goes in the slot
```
