(function () {
  'use strict';
  function addCppSources() {
    const search = document.querySelector('.laws-page .laws-searchbox');
    if (search && !document.getElementById('cpp-sources-title')) {
      search.insertAdjacentHTML('beforebegin', "<details class=\"laws-panel\" aria-labelledby=\"cpp-sources-title\">\n<summary id=\"cpp-sources-title\" style=\"cursor:pointer;font-weight:700\">قانون الإجراءات الجنائية: النص الأصلي والتعديلات</summary>\n<p>فهرس للمصادر الرسمية. لا يتضمن نصاً موحداً للقانون، ولا تدخل هذه الوثائق في نتائج البحث عن المواد.</p>\n<ol>\n<li><strong>النص الأصلي: الأمر القانوني رقم <bdi style=\"white-space:nowrap\">036-2007</bdi>، ١٧ أبريل ٢٠٠٧.</strong> <a style=\"text-decoration:underline\" href=\"https://msgg.gov.mr/JO-AR/2007/mauritanie-jo-2007-1143-ar.pdf#page=15\" target=\"_blank\" rel=\"noopener\">الجريدة الرسمية، العدد ١١٤٣، ص ٤٧٩</a> · <a style=\"text-decoration:underline\" href=\"https://www.coursupreme.mr/docs/cppar.pdf\" target=\"_blank\" rel=\"noopener\">نسخة المحكمة العليا</a>.</li>\n<li><strong>القانون رقم <bdi style=\"white-space:nowrap\">035-2010</bdi>، ٢١ يوليو ٢٠١٠.</strong> قانون مكافحة الإرهاب، أحال إليه تعديل ٢٠٢٥ ضمن النصوص المعدلة والمكملة. <a style=\"text-decoration:underline\" href=\"https://msgg.gov.mr/JO-AR/2010/mauritanie-jo-2010-1224-ar.pdf#page=3\" target=\"_blank\" rel=\"noopener\">الجريدة الرسمية، العدد ١٢٢٤، ص ٧٦٣</a>.</li>\n<li><strong>القانون رقم <bdi style=\"white-space:nowrap\">033-2020</bdi>، ٢٣ دجمبر ٢٠٢٠.</strong> تعديل المواد ٦٦٣ و٦٦٤ و٦٦٥ و٦٦٦ و٦٦٨ و٦٦٩ المتعلقة بالإكراه البدني وتنفيذ الأحكام. <a style=\"text-decoration:underline\" href=\"https://msgg.gov.mr/JO-AR/2021/mauritanie-jo-2021-1478-ar.pdf#page=5\" target=\"_blank\" rel=\"noopener\">الجريدة الرسمية، العدد ١٤٧٨، ص ٣٣–٣٤</a>.</li>\n<li><strong>القانون رقم <bdi style=\"white-space:nowrap\">033-2025</bdi>، ٣٠ يوليو ٢٠٢٥.</strong> تعديل المادتين ١٩ و٢٣ واستبدال الباب المتعلق بصحيفة السوابق العدلية (المواد ٦٨٤ إلى ٦٩٤). <a style=\"text-decoration:underline\" href=\"https://msgg.gov.mr/JO-AR/2025/mauritanie-jo-2025-1588-ar.pdf#page=5\" target=\"_blank\" rel=\"noopener\">الجريدة الرسمية، العدد ١٥٨٨، ص ٥٨٥–٥٩٠</a>.</li>\n</ol>\n</details>");
    }
  }
  window.addEventListener('hashchange', addCppSources);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addCppSources);
  else addCppSources();
  const additional = "<details class=\"laws-panel\" aria-labelledby=\"extra-arabic-sources-title\">\n<summary id=\"extra-arabic-sources-title\" style=\"cursor:pointer;font-weight:700\">الجمعيات والهيئات والشبكات: النص الرسمي</summary>\n<p>القانون رقم <bdi>2021-004</bdi> بتاريخ ١٠ فبراير ٢٠٢١. ألغت مادته ٧٢ قانون الجمعيات لسنة ١٩٦٤. يفتح الرابط النص المنشور في الجريدة الرسمية؛ مواده ليست مفهرسة في البحث بعد.</p>\n<p><a style=\"text-decoration:underline\" href=\"https://msgg.gov.mr/JO-AR/2021/mauritanie-jo-2021-1482-ar.pdf#page=4\" target=\"_blank\" rel=\"noopener\">الجريدة الرسمية، العدد ١٤٨٢، ص ١٦٤–١٧٣</a></p>\n</details>";
  const referenceBooks = [["مدونة الشغل", "https://www.coursupreme.mr/docs/code-travail-ar.pdf"], ["مدونة الأحوال الشخصية", "https://www.coursupreme.mr/docs/code-satuts-civil-ar.pdf"]];
  function addArabicReferences() {
    const search = document.querySelector('.laws-page .laws-searchbox');
    if (!search || document.getElementById('extra-arabic-sources-title')) return;
    search.insertAdjacentHTML('beforebegin', additional);
    const links = document.createElement('ul');
    links.setAttribute('aria-label', 'روابط النصوص الأصلية');
    document.getElementById('books').after(links);
    for (const [title, href] of referenceBooks) {
      const book = [...document.querySelectorAll('.laws-page #books > button')].find(b => b.firstChild?.textContent.trim() === title);
      if (!book) continue;
      const a = document.createElement('a');
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = 'النص الأصلي لدى المحكمة العليا';
      a.setAttribute('aria-label', a.textContent + ': ' + title);
      a.style.cssText = 'font-size:.82em;text-decoration:underline;line-height:1.4;padding:.4rem .2rem';
      const item = document.createElement('li');
      item.append(document.createTextNode(title + ': '), a);
      links.append(item);
    }
  }
  window.addEventListener('hashchange', addArabicReferences);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addArabicReferences);
  else addArabicReferences();
  const citations = [["intro", "المادة التمهيدية", "تقرر ضمانات المحاكمة العادلة وقرينة البراءة، وتبيّن أن الشك يفسر لصالح المتهم.", 15], ["1", "المادة الأولى", "تبيّن من يقيم الدعوى العمومية ويمارسها، ومتى يجوز للطرف المتضرر تحريكها.", 15], ["2", "المادة ٢", "تبيّن أساس طلب التعويض عن الضرر المباشر، وأن التخلي عن الدعوى المدنية لا يوقف الدعوى العمومية أو يعلقها، مع مراعاة الفقرة الثالثة من المادة ٦.", 15], ["3", "المادة ٣", "تجيز إقامة الدعوى المدنية والدعوى العمومية في الوقت نفسه أمام المحكمة نفسها، وتبيّن الأضرار التي يمكن طلب التعويض عنها.", 15], ["6-3", "المادة ٦، الفقرة الثالثة", "تبيّن حالات انقضاء الدعوى العمومية، ومنها سحب الشكوى عندما تكون الشكوى شرطاً لازماً للمتابعة.", 16]];
  function addCitationLookup() {
    const title = document.getElementById('cpp-sources-title');
    if (!title || document.getElementById('cpp-citations')) return;
    const panel = title.parentElement;
    const lookup = document.createElement('section');
    lookup.id = 'cpp-citations';
    lookup.setAttribute('aria-label', 'إحالات مختبر كاتب الضبط');
    const heading = document.createElement('h3');
    heading.textContent = 'إحالات مختبر كاتب الضبط';
    const notice = document.createElement('p');
    notice.textContent = 'ملخصات تعليمية وإحالات إلى النص المنشور سنة ٢٠٠٧، وليست نقلاً حرفياً أو نصاً موحداً للقانون.';
    lookup.append(heading, notice);
    for (const [id, label, summary, page] of citations) {
      const row = document.createElement('details');
      row.className = 'laws-browse';
      row.dataset.cite = id;
      const key = document.createElement('summary');
      key.textContent = label;
      const desc = document.createElement('p');
      desc.textContent = summary;
      const a = document.createElement('a');
      a.href = 'https://msgg.gov.mr/JO-AR/2007/mauritanie-jo-2007-1143-ar.pdf#page=' + page;
      a.target = '_blank'; a.rel = 'noopener';
      a.style.textDecoration = 'underline';
      a.textContent = 'النص الأصلي في الجريدة الرسمية';
      row.append(key, desc, a); lookup.append(row);
    }
    panel.append(lookup);
    const id = new URLSearchParams(location.search).get('cpp-article');
    const row = [...lookup.querySelectorAll('[data-cite]')].find(r => r.dataset.cite === id);
    if (row) {
      panel.open = true; row.open = true;
      requestAnimationFrame(() => {
        row.scrollIntoView({block:'center'});
        row.firstElementChild.focus({preventScroll:true});
      });
    }
  }
  window.addEventListener('hashchange', addCitationLookup);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addCitationLookup);
  else addCitationLookup();
  const darkStyle = document.createElement('style');
  darkStyle.textContent = `
    .laws-page .laws-theme { min-height:44px; border:1px solid var(--hairline); background:var(--card); color:var(--ink); cursor:pointer; font:inherit; border-radius:.55rem; padding:.3rem .85rem; margin-block-end:.45rem; }
    .laws-page :is(a,button,input,summary):focus-visible { outline:3px solid var(--laws-focus,#83631d); outline-offset:3px; }
    .laws-page a { text-underline-offset:.15em; }
    .laws-page #q { color:var(--ink); min-width:0; }
    .laws-page #q::placeholder { color:var(--muted); opacity:1; }
    .laws-page .laws-tome { min-height:44px; }
    .laws-page #go { color:var(--laws-on-accent,#fff); }
    .laws-page mark { color:#1e210e; }
    .laws-page .laws-searchbox { position:static; }
    .laws-page [hidden] { display:none !important; }
    .laws-page[data-laws-theme="dark"] { color-scheme:dark; --ink:#e5f0ea; --muted:#b3c8bf; --hairline:#637b70; --accent:#9de3c4; --accent-soft:#23483c; --paper:#101b18; --card:#192a24; --warn:#f2d588; --navy:#e0eee6; --laws-focus:#f5d382; --laws-on-accent:#10291e; color:var(--ink); background:var(--paper); border-radius:14px; }
    .laws-page[data-laws-theme="dark"] :is(h1,h2,h3) {color:var(--ink);}
    .laws-page[data-laws-theme="dark"] a {color:var(--accent);}
    @media(prefers-reduced-motion:reduce){ html:has(.laws-page) {scroll-behavior:auto} }
  `;
  document.head.append(darkStyle);
  const themeKey = 'legal-window-theme';
  const preference = matchMedia('(prefers-color-scheme: dark)');
  function readTheme() { try { return localStorage.getItem(themeKey); } catch(_) { return null; } }
  function applyTheme(page, button, mode) {
    page.dataset.lawsTheme = mode;
    button.setAttribute('aria-pressed', String(mode === 'dark'));
  }
  function enhanceLawsAccess() {
    const page=document.querySelector('.laws-page');
    if (!page || page.querySelector('.laws-theme')) return;
    const button = document.createElement('button');
    button.className='laws-theme'; button.type='button'; button.textContent='الوضع الداكن';
    const title = page.querySelector('h1');
    title.after(button);
    applyTheme(page, button, readTheme() || (preference.matches ? 'dark' : 'light'));
    button.addEventListener('click', () => {
      const mode = page.dataset.lawsTheme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(themeKey, mode); } catch(_) {}
      applyTheme(page, button, mode);
    });
    const q=page.querySelector('#q');
    q.placeholder='اكتب رقم المادة أو كلمات منها';
    q.setAttribute('aria-describedby','scope');
    const status=page.querySelector('#status');
    status.setAttribute('role','status');
    status.setAttribute('aria-atomic','true');
  }
  preference.addEventListener('change', () => {
    const button=document.querySelector('.laws-page .laws-theme');
    if(button && !readTheme()) applyTheme(button.closest('.laws-page'),button,preference.matches?'dark':'light');
  });
  window.addEventListener('hashchange', enhanceLawsAccess);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', enhanceLawsAccess);
  else enhanceLawsAccess();
  function addJurisprudenceSources() {
    const after = document.querySelector('.laws-page #books')?.closest('.laws-panel');
    if (after && !document.getElementById('jurisprudence-title')) after.insertAdjacentHTML('afterend', "<details class=\"laws-panel\" aria-labelledby=\"jurisprudence-title\">\n<summary id=\"jurisprudence-title\" style=\"cursor:pointer;font-weight:700\">الاجتهاد القضائي: مصادر المحكمة العليا</summary>\n<p>قرارات ومبادئ قضائية منشورة لدى المحكمة العليا الموريتانية. هذه المصادر مستقلة عن القوانين ولا تظهر في نتائج البحث عن المواد. القوائم أدناه لا تمثّل حصراً لكل قرارات المحكمة.</p>\n<ul>\n<li><a href=\"https://www.coursupreme.mr/documents/list/inst/1/categ/1/idcateg/32/idcategNiv1/6\" target=\"_blank\" rel=\"noopener\">فهرس قرارات ومبادئ المحكمة العليا</a></li>\n<li><a href=\"https://www.coursupreme.mr/documents/list/inst/1/categ/8/idcateg/11/idcategNiv1/0\" target=\"_blank\" rel=\"noopener\">أعداد مجلة المحكمة العليا</a></li>\n<li><a href=\"https://www.coursupreme.mr/Docscomm/index/page/3\" target=\"_blank\" rel=\"noopener\">قرارات الغرفة التجارية: صفحة من الفهرس الرسمي</a></li>\n</ul>\n</details>");
  }
  window.addEventListener('hashchange',addJurisprudenceSources);
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',addJurisprudenceSources);
  else addJurisprudenceSources();
})();
