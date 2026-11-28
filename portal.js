/* بوابة دروس كتاب الضبط — منطق العرض. يقرأ ملفات JSON فقط ولا يكتب شيئاً. */
(function () {
  "use strict";
  var ROOT = "../";
  var page = document.body.getAttribute("data-page");
  var main = document.getElementById("app");

  /* ---------- أدوات DOM (textContent فقط، دون innerHTML للبيانات) ---------- */
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "class") n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function getJSON(path) {
    return fetch(ROOT + path).then(function (r) {
      if (!r.ok) throw new Error(path + " (" + r.status + ")");
      return r.json();
    });
  }
  function param(k) { return new URLSearchParams(location.search).get(k); }
  function showError(msg) {
    main.textContent = "";
    main.appendChild(el("div", { "class": "wrap" }, [el("div", { "class": "err", role: "alert", text: msg })]));
  }

  function loadAll() {
    return Promise.all([getJSON("data/institute.json"), getJSON("data/teachers.json")]).then(function (a) {
      var inst = a[0], teachers = a[1].teachers;
      return getJSON(inst.semesters[0].data).then(function (sem) {
        var d = { inst: inst, teachers: teachers, semester: sem, T: {}, S: {} };
        teachers.forEach(function (t) { d.T[t.id] = t; });
        sem.subjects.forEach(function (s) { d.S[s.id] = s; });
        return d;
      });
    });
  }

  /* ---------- مكوّنات مشتركة ---------- */
  function subjectCounts(d, sid) {
    var ls = d.semester.lessons.filter(function (l) { return l.subjectId === sid; });
    var ds = (d.semester.documents || []).filter(function (x) { return x.subjectId === sid; });
    var cats = {};
    ls.forEach(function (l) { cats[l.category] = 1; });
    ds.forEach(function (x) { cats[x.category] = 1; });
    return { lessons: ls, docs: ds, cats: Object.keys(cats) };
  }
  function catLabel(d, id) {
    var c = d.semester.categories.filter(function (x) { return x.id === id; })[0];
    return c ? c.label : id;
  }
  function plural(n, one, two, few, many) {
    if (n === 0) return "0 " + many; if (n === 1) return "1 " + one;
    if (n === 2) return "2 " + two; return n + " " + (n <= 10 ? few : one);
  }
  function lessonsText(n) { return plural(n, "درس", "درسان", "دروس", "دروس"); }
  function docsText(n) { return plural(n, "وثيقة", "وثيقتان", "وثائق", "وثائق"); }

  function subjectCard(d, s) {
    var c = subjectCounts(d, s.id), t = d.T[s.teacherId];
    var kids = [el("h3", { text: s.name })];
    kids.push(el("div", { "class": "teacher", text: t ? "الأستاذ: " + t.name : "لا أستاذ محدّد ضمن القائمة المقدّمة" }));
    if (s.semesterStatus === "needs-review") kids.push(el("div", {}, [el("span", { "class": "flag", text: "تصنيف الفصل بانتظار مراجعة المالك" })]));
    if (s.teacherMatch === "proposed") kids.push(el("div", {}, [el("span", { "class": "flag", text: "ربط الأستاذ مقترح بانتظار التأكيد" })]));
    kids.push(el("div", { "class": "stats" }, [
      el("span", { text: lessonsText(c.lessons.length) }), el("span", { text: docsText(c.docs.length) })
    ]));
    if (c.cats.length) kids.push(el("div", { "class": "cats" }, c.cats.map(function (k) { return el("span", { "class": "tag", text: catLabel(d, k) }); })));
    else kids.push(el("div", { "class": "t-subj", text: "لم تتم إضافة المحاضرات بعد." }));
    kids.push(el("a", { "class": "btn btn-line", href: "subject.html?id=" + encodeURIComponent(s.id), "aria-label": "صفحة مادة " + s.name, text: "صفحة المادة" }));
    return el("article", { "class": "card" }, kids);
  }

  function teacherCard(d, t) {
    var linked = d.semester.subjects.filter(function (s) { return s.teacherId === t.id; })[0];
    var kids = [el("div", { "class": "t-name", text: t.name })];
    kids.push(el("div", { "class": "t-subj" }, [
      document.createTextNode("المادة: "),
      linked ? el("a", { href: "subject.html?id=" + encodeURIComponent(linked.id), text: t.subjectTitle }) : document.createTextNode(t.subjectTitle)
    ]));
    if (linked && linked.teacherMatch === "proposed") kids.push(el("div", {}, [el("span", { "class": "flag", text: "الربط بالمادة «" + linked.name + "» مقترح بانتظار التأكيد" })]));
    if (t.description) kids.push(el("div", { "class": "t-desc", text: t.description }));
    return el("article", { "class": "card" }, kids);
  }

  function teacherBox(d, t) {
    if (!t) return null;
    var k = [el("div", { "class": "lbl", text: "أستاذ المادة" }), el("div", { "class": "t-name", text: t.name })];
    if (t.description) k.push(el("div", { "class": "t-desc", text: t.description }));
    return el("div", { "class": "teacher-box" }, k);
  }

  /* ---------- الوثائق: فحص التوفّر قبل عرض الرابط كأنه يعمل ---------- */
  var CAT_NOTE = {
    "original-lectures": "ملفات المحاضرين كما وردت دون تعديل.",
    "student-summaries": "مواد مساندة أعدّها المتدربون — ليست من المحاضر.",
    "legal-references": "نصوص ومراجع قانونية.",
    "exercises": "تمارين وأسئلة مراجعة."
  };
  function docItem(d, doc) {
    var t = d.T[doc.lecturerId];
    var original = doc.category === "original-lectures";
    var meta = [doc.fileType && doc.fileType.toUpperCase(), t && t.name, doc.dateAdded].filter(Boolean).join(" · ");
    var acts = el("div", { "class": "acts" });
    var info = el("div", {}, [
      el("div", { "class": "it-title" }, [
        el("span", { "class": "tag " + (original ? "badge-orig" : "badge-supp"), text: original ? "من المحاضر" : "مادة مساندة" }),
        document.createTextNode(doc.title)
      ]),
      el("div", { "class": "it-meta", text: meta }),
      doc.description ? el("div", { "class": "it-meta", text: doc.description }) : null
    ]);
    var item = el("div", { "class": "item", id: doc.id }, [info, acts]);
    var status = el("span", { "class": "it-meta", text: "جارٍ التحقق من توفّر الملف…" });
    acts.appendChild(status);
    var url = ROOT + doc.path;
    fetch(url, { method: "HEAD" }).then(function (r) {
      if (!r.ok) throw new Error("not available");
      acts.textContent = "";
      acts.appendChild(el("a", { "class": "btn btn-green", href: url, target: "_blank", rel: "noopener", text: "فتح" }));
      acts.appendChild(el("a", { "class": "btn btn-line", href: url, download: "", text: "تنزيل" }));
    }).catch(function () {
      acts.textContent = "";
      acts.appendChild(el("span", { "class": "flag", role: "status", text: "الملف غير متاح حالياً" }));
    });
    return item;
  }

  /* ---------- صفحة البوابة ---------- */
  function renderHome(d) {
    var sem = d.semester;
    var lessonsTotal = sem.lessons.length, docsTotal = (sem.documents || []).length;
    var home = document.createDocumentFragment();

    var hero = el("section", { "class": "hero" }, [el("div", { "class": "wrap" }, [
      el("div", { "class": "hero-logo" }, [el("img", { src: ROOT + d.inst.logo.full, width: 130, height: 172, alt: "شعار " + d.inst.nameAr })]),
      el("div", {}, [
        el("h1", { text: d.inst.portalName + " – " + sem.title }),
        el("p", { "class": "inst", text: d.inst.nameAr }),
        el("p", { "class": "fr", lang: "fr", text: d.inst.nameFr }),
        el("div", { "class": "chips" }, [
          el("span", { "class": "chip", text: sem.subjects.length + " مادة" }),
          el("span", { "class": "chip", text: lessonsText(lessonsTotal) }),
          el("span", { "class": "chip", text: docsText(docsTotal) }),
          el("span", { "class": "chip", text: d.teachers.length + " أستاذاً" })
        ])
      ])
    ])]);
    home.appendChild(hero);

    var results = el("div", { id: "searchResults", "aria-live": "polite" });
    var input = el("input", { type: "search", id: "q", placeholder: "ابحث عن مادة أو درس أو أستاذ…", autocomplete: "off", "aria-label": "بحث في البوابة" });
    var form = el("form", { "class": "search-row", role: "search" }, [input, el("button", { "class": "btn btn-green", type: "submit", text: "بحث" })]);
    home.appendChild(el("section", { "class": "search-box" }, [el("div", { "class": "wrap" }, [el("div", { "class": "search-card" }, [form, results])])]));

    var entries = PortalSearch.build({ semester: sem, teachers: d.teachers });
    function run(e) {
      if (e) e.preventDefault();
      results.textContent = "";
      var q = input.value.trim();
      if (!q) return;
      var found = PortalSearch.search(entries, q);
      if (!found.length) { results.appendChild(el("div", { "class": "empty", text: "لا توجد نتائج مطابقة لـ «" + q + "»." })); return; }
      results.appendChild(el("p", { "class": "it-meta", text: found.length + " نتيجة" }));
      found.slice(0, 30).forEach(function (r) {
        results.appendChild(el("a", { "class": "result", href: r.href }, [
          el("div", { "class": "t" }, [el("span", { "class": "tag", text: r.type }), document.createTextNode(r.title)]),
          r.meta ? el("div", { "class": "m", text: r.meta }) : null
        ]));
      });
    }
    form.addEventListener("submit", run);
    input.addEventListener("input", run);

    var subjSec = el("section", { "class": "p-sec", id: "subjects" }, [el("div", { "class": "wrap" }, [
      el("span", { "class": "eyebrow", text: sem.title }),
      el("h2", { "class": "sec-title", text: "مواد الفصل الأول" }),
      el("p", { "class": "sec-lead", text: "الأعداد محسوبة من المحتوى الفعلي المتوفر. المواد التي لم تُضف دروسها بعد تظهر بلا أعداد وهمية." }),
      el("div", { "class": "grid" }, sem.subjects.map(function (s) { return subjectCard(d, s); }))
    ])]);
    home.appendChild(subjSec);

    var tSec = el("section", { "class": "p-sec", id: "teachers" }, [el("div", { "class": "wrap" }, [
      el("span", { "class": "eyebrow", text: "هيئة التدريس" }),
      el("h2", { "class": "sec-title", text: "هيئة تدريس الفصل الأول" }),
      el("div", { "class": "notice", text: "البيانات مقدّمة من مالك المشروع ولم يجرِ التحقق منها بصورة مستقلة؛ وتخضع لمراجعة الإملاء والأوصاف المهنية قبل النشر." }),
      el("div", { "class": "grid" }, d.teachers.map(function (t) { return teacherCard(d, t); }))
    ])]);
    home.appendChild(tSec);
    main.textContent = "";
    main.appendChild(home);
  }

  /* ---------- صفحة المادة ---------- */
  function renderSubject(d) {
    var s = d.S[param("id")];
    if (!s) return showError("المادة المطلوبة غير موجودة. تحقّق من الرابط أو عُد إلى دليل المواد.");
    document.title = s.name + " – " + d.inst.portalName;
    var c = subjectCounts(d, s.id), t = d.T[s.teacherId];
    var wrap = el("div", { "class": "wrap" }, [
      el("nav", { "class": "crumbs", "aria-label": "مسار التنقل" }, [
        el("a", { href: "index.html", text: d.inst.portalName }), document.createTextNode(" › "),
        el("a", { href: "index.html#subjects", text: "المواد" }), document.createTextNode(" › " + s.name)
      ]),
      el("div", { "class": "page-head" }, [el("h1", { text: s.name })])
    ]);
    if (s.semesterStatus === "needs-review") wrap.appendChild(el("div", { "class": "notice", text: "تصنيف هذه المادة ضمن الفصل الأول بانتظار مراجعة المالك. حُفظت كما وردت في الأرشيف." }));
    var tb = teacherBox(d, t);
    if (tb) wrap.appendChild(tb);
    if (s.teacherMatch === "proposed" && s.reviewNote) wrap.appendChild(el("div", { "class": "notice", text: s.reviewNote }));
    wrap.appendChild(el("div", { "class": "stats", style: "gap:14px;display:flex;flex-wrap:wrap" }, [
      el("span", { "class": "tag", text: lessonsText(c.lessons.length) }), el("span", { "class": "tag", text: docsText(c.docs.length) })
    ]));

    if (!c.lessons.length && !c.docs.length) {
      wrap.appendChild(el("div", { "class": "empty", style: "margin-top:20px", text: "لم تتم إضافة المحاضرات بعد." }));
    }
    d.semester.categories.forEach(function (cat) {
      var ls = c.lessons.filter(function (l) { return l.category === cat.id; });
      var ds = c.docs.filter(function (x) { return x.category === cat.id; });
      if (!ls.length && !ds.length) return;
      var block = el("section", { "class": "cat-block" }, [el("h2", { text: cat.label })]);
      if (CAT_NOTE[cat.id]) block.appendChild(el("p", { "class": "cat-note", text: CAT_NOTE[cat.id] }));
      ds.forEach(function (x) { block.appendChild(docItem(d, x)); });
      ls.forEach(function (l) {
        block.appendChild(el("div", { "class": "item" }, [
          el("div", {}, [el("div", { "class": "it-title", text: l.title })]),
          el("div", { "class": "acts" }, [el("a", { "class": "btn btn-green", href: "lesson.html?id=" + encodeURIComponent(l.id), "aria-label": "قراءة الدرس: " + l.title, text: "قراءة الدرس" })])
        ]));
      });
      wrap.appendChild(block);
    });
    main.textContent = "";
    main.appendChild(wrap);
    if (location.hash) { var t2 = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t2) t2.scrollIntoView(); }
  }

  /* ---------- صفحة الدرس ---------- */
  function renderLesson(d) {
    var id = param("id");
    var meta = d.semester.lessons.filter(function (l) { return l.id === id; })[0];
    if (!meta) return showError("الدرس المطلوب غير موجود. تحقّق من الرابط أو عُد إلى دليل المواد.");
    var s = d.S[meta.subjectId], t = d.T[s.teacherId];
    document.title = meta.title + " – " + d.inst.portalName;
    getJSON(meta.file).then(function (les) {
      var sibs = d.semester.lessons.filter(function (l) { return l.subjectId === s.id; });
      var i = sibs.indexOf(meta);
      var wrap = el("div", { "class": "wrap" }, [
        el("nav", { "class": "crumbs", "aria-label": "مسار التنقل" }, [
          el("a", { href: "index.html", text: d.inst.portalName }), document.createTextNode(" › "),
          el("a", { href: "subject.html?id=" + encodeURIComponent(s.id), text: s.name }), document.createTextNode(" › درس")
        ]),
        el("div", { "class": "page-head" }, [el("h1", { text: les.title })]),
        teacherBox(d, t),
        el("div", { "class": "cat-note" }, [
          el("span", { "class": "flag", text: catLabel(d, meta.category) }),
          document.createTextNode("  النص معروض كما ورد في الأرشيف دون تعديل. "),
          el("a", { href: ROOT + "index.html" + meta.source.originalAnchor, style: "color:var(--green);text-decoration:underline", text: "عرضه في الأرشيف الأصلي" })
        ]),
        el("div", { "class": "lesson-body", dir: "auto", text: les.content }),
        el("div", { "class": "lesson-nav" }, [
          i > 0 ? el("a", { "class": "btn btn-line", href: "lesson.html?id=" + sibs[i - 1].id, text: "→ الدرس السابق" }) : el("span"),
          i < sibs.length - 1 ? el("a", { "class": "btn btn-line", href: "lesson.html?id=" + sibs[i + 1].id, text: "الدرس التالي ←" }) : el("span")
        ])
      ]);
      main.textContent = "";
      main.appendChild(wrap);
    }).catch(function () { showError("تعذّر تحميل نص هذا الدرس. الملف غير متاح حالياً."); });
  }

  loadAll().then(function (d) {
    if (page === "home") renderHome(d);
    else if (page === "subject") renderSubject(d);
    else if (page === "lesson") renderLesson(d);
  }).catch(function (e) {
    showError("تعذّر تحميل بيانات البوابة (" + e.message + "). إذا فتحتَ الملف مباشرة من الجهاز فشغّله عبر خادم ويب أو عبر GitHub Pages.");
  });
})();
