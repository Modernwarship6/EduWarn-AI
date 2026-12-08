"""Run:  python tests/test_module_b.py   (or: python -m pytest tests)"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from module_b import classify, current_risk, detect_trajectory, triage, what_if
from sample_data import SAMPLE_STUDENTS as S

ZERO = dict(attendance=0, avg_score=0, assignments=0, stress=0)


def test_scores_in_range():
    assert all(0 <= current_risk(s).score <= 100 for s in S)


def test_contributions_add_up_and_top3_sorted():
    for s in S:
        r = current_risk(s)
        assert abs(sum(f.contribution for f in r.factors) - r.score) <= 0.8
        c = [f.contribution for f in r.factors]
        assert c[0] >= c[1] >= c[2]


def test_whatif_zero_equals_current():
    assert all(what_if(s, ZERO).score == current_risk(s).score for s in S)


def test_whatif_improvement_lowers_risk():
    s = S[2]
    assert what_if(s, dict(attendance=20, avg_score=15, assignments=25, stress=-3)).score < current_risk(s).score


def test_whatif_extreme_stays_in_range():
    assert all(0 <= what_if(s, dict(attendance=-100, avg_score=-100, assignments=-100, stress=10)).score <= 100 for s in S)


def test_crisis_students_are_p0_and_first():
    t = triage(S)
    assert {i.student.id for i in t if i.priority == "P0"} == {"S05", "S06"}
    assert [i.priority for i in t[:2]] == ["P0", "P0"]


def test_sorted_inside_tiers():
    rest = [i for i in triage(S) if i.priority != "P0"]
    assert all((a.priority, -a.risk.score) <= (b.priority, -b.risk.score) for a, b in zip(rest, rest[1:]))


def test_boundaries():
    assert [classify(39, False), classify(40, False), classify(24, False), classify(25, False), classify(5, True)] == ["P2", "P1", "P3", "P2", "P0"]


def test_trajectory():
    tj = detect_trajectory(S[2])   # scores 68 -> 55 -> 44, attendance 90 -> 64
    assert tj.direction == "worsening" and tj.slope >= 3 and 0 <= tj.projected_next <= 100 and len(tj.history) == 3
    assert detect_trajectory(S[6]).direction == "stable"


if __name__ == "__main__":
    fails = 0
    for name, fn in list(globals().items()):
        if name.startswith("test_"):
            try:
                fn(); print("PASS", name)
            except AssertionError:
                fails += 1; print("FAIL", name)
    sys.exit(1 if fails else 0)
