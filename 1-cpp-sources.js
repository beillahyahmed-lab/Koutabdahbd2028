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
})();
