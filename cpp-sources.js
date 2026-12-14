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
})();
