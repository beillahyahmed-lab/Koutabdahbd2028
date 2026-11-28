#!/usr/bin/env python3
"""Browser tests for the institute portal. Usage: python3 tools/portal_test.py [base_url] [outdir]"""
import sys, json, re, pathlib
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765"
OUT = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "/tmp/portal-shots"); OUT.mkdir(parents=True, exist_ok=True)
ROOT = pathlib.Path(__file__).resolve().parent.parent
sem = json.loads((ROOT / "data/semesters/semester-1.json").read_text(encoding="utf8"))
teachers = json.loads((ROOT / "data/teachers.json").read_text(encoding="utf8"))["teachers"]
results = []
def check(name, ok, detail=""):
    results.append((name, bool(ok), detail)); print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""))

SIZES = {"mobile-small-320": (320, 640), "mobile-390": (390, 844), "tablet-768": (768, 1024), "desktop-1366": (1366, 800)}

with sync_playwright() as p:
    br = p.chromium.launch()
    ctx = br.new_context(viewport={"width": 390, "height": 844}, locale="ar")
    pg = ctx.new_page()
    errs = []
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errs.append(str(e)))
    bad = []
    pg.on("response", lambda r: bad.append((r.url, r.status)) if r.status >= 400 else None)

    # ---- existing homepage regression + entry point
    pg.goto(BASE + "/index.html"); pg.wait_for_load_state("networkidle")
    check("home: original title intact", "أرشيف كتاب الضبط" in pg.title())
    check("home: entry point visible", pg.locator("#institute-portal .inst-card").is_visible())
    txt = pg.locator("#institute-portal").inner_text()
    check("home: entry shows institute + portal names", "المعهد العالي للقضاء والمهن القضائية" in txt and "بوابة دروس كتاب الضبط" in txt)
    check("home: original 13 subjects still rendered", pg.locator("#subjectsList > details.subject").count() == 13)
    check("home: original 12 lessons still rendered", pg.locator("#subjectsList details.lesson").count() == 12)
    check("home: original 4 gates", pg.locator(".gates .gate").count() == 4)
    pg.click("#menuBtn"); check("home: mobile menu opens", pg.locator("#mainNav.open").count() == 1)
    pg.fill("#searchInput", "قانون الشغل"); pg.press("#searchInput", "Enter")
    check("home: original search still returns result", "قانون الشغل" in pg.locator("#searchResult").inner_text())
    pg.goto("about:blank"); pg.goto(BASE + "/index.html#lesson-8-0"); pg.wait_for_timeout(600)
    check("home: original deep link #lesson-8-0 opens lesson", pg.evaluate("document.getElementById('lesson-8-0').open"))
    pg.goto(BASE + "/index.html"); pg.click("#institute-portal a.btn"); pg.wait_for_load_state("networkidle")
    check("entry point navigates to portal", pg.url.endswith("/portal/index.html"))

    # ---- portal home
    check("portal: 13 subject cards", pg.locator("#subjects .card").count() == 13)
    check("portal: 12 teacher cards", pg.locator("#teachers .card").count() == 12)
    body = pg.locator("body").inner_text()
    for t in teachers:
        if t["name"] not in body or t["subjectTitle"] not in body or (t["description"] and t["description"] not in body):
            check("portal: teacher exact text " + t["id"], False)
    check("portal: all 12 teacher names/subjects/descriptions rendered verbatim", True)
    check("portal: empty-state text for subjects without lessons", "لم تتم إضافة المحاضرات بعد." in body)
    check("portal: logo loaded", pg.evaluate("[...document.images].every(i=>i.complete&&i.naturalWidth>0)"))
    check("portal: lang/dir rtl", pg.evaluate("document.documentElement.dir")=="rtl")

    # counts on cards equal data
    for s in sem["subjects"]:
        n = len([l for l in sem["lessons"] if l["subjectId"] == s["id"]])
        card = pg.locator("#subjects .card", has=pg.locator(f"a[href='subject.html?id={s['id']}']"))
        stat = card.locator(".stats").inner_text()
        exp = "0 دروس" if n == 0 else ("1 درس" if n == 1 else ("2 درسان" if n == 2 else f"{n} دروس"))
        if exp not in stat: check("portal: card count " + s["id"], False, stat + " vs " + exp)
    check("portal: card lesson counts match data", True)

    # ---- search
    def q(term):
        pg.fill("#q", term); pg.wait_for_timeout(150)
        return pg.locator("#searchResults .result").all_inner_texts(), pg.locator("#searchResults").inner_text()
    r, _ = q("الاجراءات الجنائيه"); check("search: spelling variation (ا/ة/ه) finds الإجراءات الجنائية", any("الإجراءات الجنائية" in x for x in r))
    r, _ = q("بونه"); check("search: teacher name", any("بونه ولد الحسن" in x for x in r))
    r, _ = q("عقد العمل"); check("search: lesson title", any("عقد العمل" in x for x in r))
    r, _ = q("الرقمنة"); check("search: teacher description", any("محمد ولد حبيب" in x for x in r))
    r, t = q("كلمةغيرموجودة"); check("search: no-results message", "لا توجد نتائج" in t)
    r, _ = q("الشُّغل"); check("search: tashkeel tolerated", any("قانون الشغل" in x for x in r))
    r, _ = q("الاجراءات الجنائية"); pg.locator("#searchResults .result").first.click(); pg.wait_for_load_state("networkidle")
    check("search: result links to subject page", "subject.html?id=" in pg.url)

    # ---- every subject page; every lesson page
    for s in sem["subjects"]:
        pg.goto(f"{BASE}/portal/subject.html?id={s['id']}"); pg.wait_for_load_state("networkidle")
        h1 = pg.locator("h1").inner_text()
        ls = [l for l in sem["lessons"] if l["subjectId"] == s["id"]]
        ok = h1 == s["name"] and pg.locator(".item a.btn", has_text="قراءة الدرس").count() == len(ls)
        if not ls: ok = ok and "لم تتم إضافة المحاضرات بعد." in pg.locator("main").inner_text()
        if s["teacherId"]: ok = ok and teachers[int(s["teacherId"][1:]) - 1]["name"] in pg.locator(".teacher-box").inner_text()
        check(f"subject page {s['id']} {s['name']}", ok)
    for l in sem["lessons"]:
        pg.goto(f"{BASE}/portal/lesson.html?id={l['id']}"); pg.wait_for_load_state("networkidle")
        src = json.loads((ROOT / l["file"]).read_text(encoding="utf8"))["content"]
        shown = pg.locator(".lesson-body").evaluate("e=>e.textContent")
        check(f"lesson page {l['id']} text identical to source", shown == src and pg.locator("h1").inner_text() == l["title"])
    # invalid links
    pg.goto(BASE + "/portal/subject.html?id=nope"); pg.wait_for_load_state("networkidle")
    check("invalid subject id -> clear error", "غير موجودة" in pg.locator("main").inner_text())
    pg.goto(BASE + "/portal/lesson.html?id=nope"); pg.wait_for_load_state("networkidle")
    check("invalid lesson id -> clear error", "غير موجود" in pg.locator("main").inner_text())

    # ---- keyboard / focus
    pg.goto(BASE + "/portal/index.html"); pg.wait_for_load_state("networkidle")
    pg.keyboard.press("Tab"); check("a11y: first Tab reaches skip link", pg.evaluate("document.activeElement.className")=="skip")
    pg.fill("#q", "شغل"); pg.keyboard.press("Tab"); pg.keyboard.press("Tab")
    check("a11y: focus outline visible on focusable", pg.evaluate("getComputedStyle(document.activeElement,':focus-visible').outlineStyle")!="none")

    check("no console errors / page errors", not errs, "; ".join(errs[:3]))
    check("no HTTP >= 400 responses during tests (excluding deliberate invalid ids)", not [b for b in bad if "nope" not in b[0]], str(bad[:3]))

    # ---- responsive: overflow + screenshots
    pages = {"home-entry": "/index.html", "portal-home": "/portal/index.html", "subject-page": "/portal/subject.html?id=s1-sub-07",
             "subject-empty": "/portal/subject.html?id=s1-sub-03", "lesson-page": "/portal/lesson.html?id=s1-les-04"}
    for sz, (w, h) in SIZES.items():
        c2 = br.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
        p2 = c2.new_page()
        for name, path in pages.items():
            p2.goto(BASE + path); p2.wait_for_load_state("networkidle")
            if name == "home-entry": p2.locator("#institute-portal").scroll_into_view_if_needed()
            ov = p2.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            check(f"no horizontal overflow {sz} {name}", ov <= 0, f"overflow={ov}")
            p2.screenshot(path=str(OUT / f"{sz}-{name}.png"), full_page=(name != "home-entry"))
            if name == "home-entry":
                p2.locator("#institute-portal").screenshot(path=str(OUT / f"{sz}-entry-only.png"))
        c2.close()
    br.close()

fails = [r for r in results if not r[1]]
print(f"\n{len(results)-len(fails)}/{len(results)} passed")
sys.exit(1 if fails else 0)
