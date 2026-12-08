"""Eight hand-written students so Module B can be run and tested on its own."""
from module_b.models import Student, Term


def _s(sid, name, grade, sec, scores, att, beh, asg, stress, note=""):
    terms = [Term(n, scores[i], att[i], beh, asg) for i, n in enumerate(["Term 1", "Term 2", "Term 3 (Current)"])]
    return Student(sid, name, grade, sec, terms, stress, note)


SAMPLE_STUDENTS = [
    _s("S01", "Aisha Rahman", 8, "A", (82, 84, 86), (97, 98, 98), 0, 92, 2),
    _s("S02", "Rahim Khan", 9, "B", (70, 64, 58), (92, 86, 80), 1, 60, 5),
    _s("S03", "Nusrat Akter", 10, "A", (68, 55, 44), (90, 78, 64), 3, 40, 8, "Often sleepy in class."),
    _s("S04", "Tanvir Hossain", 7, "C", (60, 61, 63), (88, 89, 90), 1, 75, 4),
    _s("S05", "Sadia Islam", 11, "B", (75, 66, 52), (95, 85, 70), 2, 45, 9, "মা হাসপাতালে ভর্তি, মেয়েটি তিন দিন স্কুলে আসেনি।"),
    _s("S06", "Imran Ahmed", 12, "A", (64, 60, 57), (86, 80, 75), 2, 55, 6,
       "Student fainted in class twice; parent reports chest pain."),
    _s("S07", "Farhana Begum", 6, "C", (90, 91, 92), (99, 98, 99), 0, 95, 1),
    _s("S08", "Hasan Chowdhury", 9, "A", (55, 50, 41), (80, 72, 60), 3, 35, 7),
]
