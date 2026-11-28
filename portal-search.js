/* بحث عربي بسيط على بيانات البوابة الفعلية (لا بيانات تجريبية). */
(function (root) {
  "use strict";

  /* تطبيع: التشكيل والتطويل، الألف والهمزات، الياء/الألف المقصورة، التاء المربوطة، الأرقام. */
  function nz(s) {
    return String(s || "")
      .replace(/[ً-ٰٟـ]/g, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/ؤ/g, "و").replace(/ئ/g, "ي")
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .toLowerCase();
  }
  function tokens(q) {
    return nz(q).split(/\s+/).filter(Boolean).map(function (w) {
      return w.replace(/^(?:[وفبك]?ال|لل)(?=.{3,})/, "");
    });
  }

  /* data = {semester, teachers}. كل مدخل: type, title, meta, href, hay (نص مطبّع للبحث). */
  function build(data) {
    var sem = data.semester, byTeacher = {}, subj = {}, entries = [];
    data.teachers.forEach(function (t) { byTeacher[t.id] = t; });
    sem.subjects.forEach(function (s) { subj[s.id] = s; });

    sem.subjects.forEach(function (s) {
      var t = byTeacher[s.teacherId];
      entries.push({
        type: "مادة", title: s.name, meta: t ? t.name : "",
        href: "subject.html?id=" + encodeURIComponent(s.id),
        hay: nz([s.name, t ? t.name : "", t ? t.subjectTitle : ""].join(" "))
      });
    });
    sem.lessons.forEach(function (l) {
      var s = subj[l.subjectId];
      entries.push({
        type: "درس", title: l.title, meta: s ? s.name : "",
        href: "lesson.html?id=" + encodeURIComponent(l.id),
        hay: nz(l.title + " " + (s ? s.name : ""))
      });
    });
    (sem.documents || []).forEach(function (d) {
      var s = subj[d.subjectId];
      entries.push({
        type: "وثيقة", title: d.title, meta: s ? s.name : "",
        href: "subject.html?id=" + encodeURIComponent(d.subjectId) + "#" + encodeURIComponent(d.id),
        hay: nz([d.title, d.description, s ? s.name : "", d.lecturerName].join(" "))
      });
    });
    data.teachers.forEach(function (t) {
      var linked = sem.subjects.filter(function (s) { return s.teacherId === t.id; })[0];
      entries.push({
        type: "أستاذ", title: t.name, meta: t.subjectTitle,
        href: linked ? "subject.html?id=" + encodeURIComponent(linked.id) : "index.html#teachers",
        hay: nz([t.name, t.subjectTitle, t.description].join(" "))
      });
    });
    return entries;
  }

  function search(entries, q) {
    var tk = tokens(q);
    if (!tk.length) return [];
    return entries.filter(function (e) {
      return tk.every(function (w) { return e.hay.indexOf(w) !== -1; });
    });
  }

  root.PortalSearch = { nz: nz, tokens: tokens, build: build, search: search };
})(typeof window !== "undefined" ? window : globalThis);
