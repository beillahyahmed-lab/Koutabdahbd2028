/* المنصة القانونية الموريتانية — Service Worker
   لرفع إصدار جديد: غيّر رقم VERSION أدناه فقط (مثلاً v2 ← v3) ثم احفظ.
   - الصفحة الرئيسية: تُجلب من الإنترنت أولاً، وتُخزَّن نسخة تُفتح عند انقطاع الاتصال.
   - الأيقونات وملفات الواجهة: تُخزَّن عند أول استخدام.
   - ملفات PDF: لا تُخزَّن تلقائياً أبداً (تُحمَّل من الإنترنت عند الفتح).
     ويمكن لاحقاً تخزين كتاب بعينه عبر رسالة CACHE_PDF من الصفحة. */
const VERSION = 'v3';
const PREFIX = 'mlp-pwa-';
const CACHE = PREFIX + VERSION;
const BOOKS = 'mlp-books';   // كاش مستقل للكتب المحفوظة: لا يُمسح عند رفع الإصدار
const ROOT = new URL('./', self.location.href);          // مجلد المشروع /Koutabdahbd2028/
const CORE = ['./', 'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // لا نُفشل التثبيت إذا تعذّر ملف واحد
    await cache.add(new Request(ROOT, { cache: 'reload' }));
    await Promise.all(CORE.slice(1).map((p) => cache.add(new Request(new URL(p, ROOT), { cache: 'reload' })).catch(() => null)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n.startsWith(PREFIX) && n !== CACHE).map((n) => caches.delete(n)));  // حذف الإصدارات القديمة
    await self.clients.claim();
  })());
});

const isPdf = (u) => u.pathname.toLowerCase().endsWith('.pdf');

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(ROOT.href)) return;

  // Serve video directly so the browser can use HTTP byte ranges for seeking.
  if (url.pathname.endsWith('.mp4')) return;

  if (isPdf(url)) {                       // PDF: من الكاش فقط إن خُزِّن صراحةً، وإلا من الشبكة (دون تخزين)
    event.respondWith((async () => { const b = await caches.open(BOOKS); return (await b.match(req.url, { ignoreSearch: true })) || fetch(req); })());
    return;
  }

  if (req.mode === 'navigate') {
    if (url.pathname !== ROOT.pathname && url.pathname !== new URL('index.html', ROOT).pathname) return;          // الصفحات: الشبكة أولاً ثم النسخة المخزنة
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const res = await fetch(req);
        if (res && res.ok) await cache.put(ROOT.href, res.clone()).catch(() => {});
        return res;
      } catch (e) {
        const cached = await cache.match(new URL('./', ROOT).href);
        return cached || new Response('لا يتوفر اتصال بالإنترنت. افتح المنصة مرة واحدة بالاتصال ليُحفظ ما يلزم.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    })());
    return;
  }

  // Legal texts and their UI must prefer fresh copies while online.
  if (url.pathname.startsWith(new URL('laws/', ROOT).pathname) || url.pathname === new URL('cpp-sources.js', ROOT).pathname) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const key = new URL(url.pathname, ROOT);
      try {
        const response = await fetch(req, { cache: 'no-cache' });
        if (response.ok) await cache.put(key, response.clone()).catch(() => {});
        return response;
      } catch (_) {
        return (await cache.match(key)) || Response.error();
      }
    })());
    return;
  }

  const cache = caches.open(CACHE);
  const network = fetch(req).catch(() => null);
  event.waitUntil(Promise.all([cache, network]).then(([c, res]) => res?.ok ? c.put(req, res.clone()) : null).catch(() => {}));
  event.respondWith((async () => (await (await cache).match(req)) || (await network) || Response.error())());
});

// تخزين كتاب PDF محدد للاستخدام دون إنترنت (يُستدعى لاحقاً من الصفحة): navigator.serviceWorker.controller.postMessage({type:'CACHE_PDF', url:'pdfs/كتاب.pdf'})
self.addEventListener('message', (event) => {
  const d = event.data || {};
  if (d.type === 'CACHE_PDF' && typeof d.url === 'string') {
    const u = new URL(d.url, ROOT);
    if (u.origin === self.location.origin && u.href.startsWith(ROOT.href) && isPdf(u))
      event.waitUntil(caches.open(BOOKS).then((c) => c.add(u.href)).then(() => event.source && event.source.postMessage({ type: 'PDF_CACHED', url: d.url })).catch(() => event.source && event.source.postMessage({ type: 'PDF_FAILED', url: d.url })));
  } else if (d.type === 'REMOVE_PDF' && typeof d.url === 'string') {
    event.waitUntil(caches.open(BOOKS).then((c) => c.delete(new URL(d.url, ROOT).href)));
  }
});
