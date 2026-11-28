#!/usr/bin/env python3
"""
Extracts the existing educational content from index.html (the primary source
of truth) into the portal's JSON data files WITHOUT modifying any text.

  python3 tools/build_portal_data.py            # (re)generate data/
  python3 tools/build_portal_data.py --verify   # compare data/ against index.html

Lesson text is copied byte-for-byte. Only metadata (IDs, teacher links, review
flags) is added here. Nothing is summarised or rewritten.
"""
import json, re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "index.html"

# subject index in index.html -> (teacher id, match status, note)
# match: "exact" = same subject name as owner-supplied list
#        "name-variant" = same subject, site wording differs
#        "proposed" = inferred by this tool, needs owner confirmation
#        None = no owner-supplied teacher for this subject
TEACHER_MAP = {
    0:  ("T10", "proposed", "المدخل لدراسة القانون (المعلّم 10) ↔ النظرية العامة للقانون: مطابقة مقترحة بانتظار تأكيد المالك."),
    1:  ("T05", "exact", None),
    2:  ("T01", "exact", None),
    3:  ("T06", "name-variant", "الموقع: «الإجراءات م.ت.إ.» ↔ القائمة: «الإجراءات المدنية»."),
    4:  ("T02", "exact", None),
    5:  ("T09", "name-variant", "الموقع: «البولارية» ↔ القائمة: «اللغة البولارية»."),
    6:  ("T03", "exact", None),
    7:  ("T07", "name-variant", "الموقع: «مدخل إلى القانون الإداري» ↔ القائمة: «القانون الإداري»."),
    8:  ("T08", "exact", None),
    9:  ("T12", "exact", None),
    10: ("T04", "name-variant", "الموقع: «المعلوماتية المكتبية» ↔ القائمة: «المعلوماتية»."),
    11: (None, None, "مادة غير واردة في قائمة المواد الاثنتي عشرة المقدّمة من المالك؛ تصنيف الفصل غير مؤكد."),
    12: ("T11", "exact", None),
}
SEMESTER_REVIEW = {0, 11}  # subjects whose first-semester classification needs owner review


def load_source():
    html = SRC.read_text(encoding="utf8")
    m = re.search(r'<script type="application/json" id="lessons-data">(.*?)</script>', html, re.S)
    return json.loads(m.group(1))


def build():
    subjects_src = load_source()
    subjects, lessons_meta, lesson_files = [], [], {}
    n = 0
    for i, s in enumerate(subjects_src):
        sid = f"s1-sub-{i+1:02d}"
        tid, status, note = TEACHER_MAP[i]
        sub = {
            "id": sid,
            "name": s["name"],
            "teacherId": tid,
            "teacherMatch": status,
            "semesterStatus": "needs-review" if i in SEMESTER_REVIEW else "confirmed",
            "reviewNote": note,
            "source": {"file": "index.html", "container": "script#lessons-data", "subjectIndex": i},
        }
        subjects.append(sub)
        for j, l in enumerate(s["lessons"]):
            n += 1
            lid = f"s1-les-{n:02d}"
            lessons_meta.append({
                "id": lid, "subjectId": sid, "title": l["title"],
                "category": "unclassified",
                "file": f"data/lessons/{lid}.json",
                "source": {"file": "index.html", "container": "script#lessons-data",
                           "subjectIndex": i, "lessonIndex": j, "originalAnchor": f"#lesson-{i}-{j}"},
            })
            lesson_files[lid] = {"id": lid, "subjectId": sid, "title": l["title"], "content": l["content"]}
    semester = {
        "id": "semester-1", "title": "الفصل الأول", "program": "كتاب الضبط",
        "categories": [
            {"id": "original-lectures", "label": "المحاضرات الأصلية"},
            {"id": "student-summaries", "label": "ملخصات المتدربين"},
            {"id": "legal-references", "label": "المراجع القانونية"},
            {"id": "exercises", "label": "تمارين ومواد مراجعة"},
            {"id": "unclassified", "label": "دروس ومذكرات (التصنيف بانتظار مراجعة المالك)"},
        ],
        "subjects": subjects, "lessons": lessons_meta, "documents": [],
    }
    return semester, lesson_files


def write(semester, lesson_files):
    dump = lambda o: json.dumps(o, ensure_ascii=False, indent=2) + "\n"
    (ROOT / "data/semesters/semester-1.json").write_text(dump(semester), encoding="utf8")
    for lid, obj in lesson_files.items():
        (ROOT / f"data/lessons/{lid}.json").write_text(dump(obj), encoding="utf8")


def verify():
    src = load_source()
    sem = json.loads((ROOT / "data/semesters/semester-1.json").read_text(encoding="utf8"))
    ok = True
    if len(sem["subjects"]) != len(src):
        print("FAIL subject count", len(sem["subjects"]), len(src)); ok = False
    k = 0
    for i, s in enumerate(src):
        if sem["subjects"][i]["name"] != s["name"]:
            print("FAIL subject name", i); ok = False
        for l in s["lessons"]:
            m = sem["lessons"][k]; k += 1
            f = json.loads((ROOT / m["file"]).read_text(encoding="utf8"))
            if f["title"] != l["title"] or m["title"] != l["title"] or f["content"] != l["content"]:
                print("FAIL lesson", m["id"]); ok = False
    if k != len(sem["lessons"]):
        print("FAIL lesson count", k, len(sem["lessons"])); ok = False
    print(f"subjects: source={len(src)} portal={len(sem['subjects'])}; lessons: source={k} portal={len(sem['lessons'])}")
    print("VERIFY OK: every subject and lesson (title + full text) is identical to index.html" if ok else "VERIFY FAILED")
    return ok


if __name__ == "__main__":
    if "--verify" in sys.argv:
        sys.exit(0 if verify() else 1)
    sem, files = build(); write(sem, files); print("written", len(sem["subjects"]), "subjects,", len(files), "lessons")
