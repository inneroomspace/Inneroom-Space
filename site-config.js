/* =====================================================================
   site-config.js — رقم واتساب الدعم: مصدر واحد لكل الموقع
   الرقم بيتخزن في Firestore: settings/site -> whatsapp (بصيغة دولية: 20...)
   والأدمن بيغيره من لوحة التحكم الرئيسية (قسم الباقات).
   الملف ده بيجيب الرقم مرة واحدة (قراءة عامة، من غير تسجيل دخول)،
   وبيحدث كل روابط واتساب في الصفحة تلقائيًا — حتى اللي بتتضاف بعدين
   عن طريق القوالب (app.render) — ولو القراءة فشلت بيستخدم الرقم الافتراضي
   فمفيش حاجة بتتكسر أبدًا.
   نفس الكود موجود جوه catalog.js للصفحات اللي بتحمله — لو عدلت هنا عدل هناك.
   ===================================================================== */
(function () {
  if (window.SITE) return;

  var DEFAULT_WA = '201283462502';
  var CACHE_KEY = 'site_whatsapp';
  var CACHE_TTL = 3600000; // ساعة

  // تطبيع رقم مصري لأي صيغة: 01... أو 20... أو +20... أو أرقام عربية
  function normWa(v) {
    var d = String(v || '').replace(/[٠-٩]/g, function (x) { return String(x.charCodeAt(0) - 0x660); }).replace(/[^0-9]/g, '');
    if (d.length === 12 && d.indexOf('20') === 0) return d;
    if (d.length === 11 && d.indexOf('01') === 0) return '20' + d.slice(1);
    if (d.length === 10 && d.indexOf('1') === 0) return '20' + d;
    return null;
  }
  function localOf(n) { return '0' + String(n).slice(2); }

  // الرقم المحفوظ من آخر زيارة (لو لسه صالح) — عشان الصفحة تشتغل فورًا
  var number = DEFAULT_WA;
  try {
    var raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      var c = JSON.parse(raw);
      if (c && c.n && Date.now() - c.t < CACHE_TTL) { var cn = normWa(c.n); if (cn) number = cn; }
    }
  } catch (e) {}

  var SITE = {
    DEFAULT: DEFAULT_WA,
    number: number,
    display: localOf(number),
    ready: null,
    apply: applyWa,
    normWa: normWa
  };
  window.SITE = SITE;

  // تحديث كل روابط واتساب في الصفحة للرقم الحالي.
  // بنغير بس الروابط اللي رقمها هو رقم الدعم الافتراضي — روابط أرقام الطلاب
  // وأولياء الأمور (في لوحة التحكم) بتتثبت زي ما هي.
  function applyWa() {
    var as = document.querySelectorAll('a[href*="wa.me/"]');
    for (var i = 0; i < as.length; i++) {
      var href = as[i].getAttribute('href') || '';
      var m = href.match(/^https:\/\/wa\.me\/(\d+)([/?#].*)?$/);
      if (!m) continue;
      if (m[1] === SITE.number) continue;
      if (normWa(m[1]) !== DEFAULT_WA) continue;
      as[i].setAttribute('href', 'https://wa.me/' + SITE.number + (m[2] || ''));
    }
    var ds = document.querySelectorAll('[data-wa-display]');
    for (var j = 0; j < ds.length; j++) ds[j].textContent = SITE.display;
    if (window.PKG_CONFIG) { window.PKG_CONFIG.whatsapp = SITE.number; window.PKG_CONFIG.phoneDisplay = SITE.display; }
  }

  // قراءة الرقم من Firestore عن طريق REST (قراءة عامة — القواعد بتسمح بيها)
  var resolveReady;
  SITE.ready = new Promise(function (resolve) { resolveReady = resolve; });
  function fetchNumber() {
    var done = function () {
      applyWa();
      if (resolveReady) { resolveReady(SITE.number); resolveReady = null; }
    };
    try {
      var ctrl = window.AbortController ? new AbortController() : null;
      var to = setTimeout(function () { if (ctrl) ctrl.abort(); }, 5000);
      var opts = ctrl ? { signal: ctrl.signal } : {};
      fetch('https://firestore.googleapis.com/v1/projects/inneroom/databases/(default)/documents/settings/site', opts)
        .then(function (r) { clearTimeout(to); return r.ok ? r.json() : null; })
        .then(function (j) {
          var v = j && j.fields && j.fields.whatsapp && j.fields.whatsapp.stringValue;
          var n = normWa(v);
          if (n && n !== SITE.number) {
            SITE.number = n;
            SITE.display = localOf(n);
            try { localStorage.setItem(CACHE_KEY, JSON.stringify({ n: n, t: Date.now() })); } catch (e) {}
          }
          done();
        })
        .catch(function () { done(); });
    } catch (e) { done(); }
  }
  fetchNumber();

  // أول تمريرة + مراقبة أي روابط بتتضاف بعدين (قوالب app.render)
  function init() {
    applyWa();
    if (window.MutationObserver) {
      var scheduled = false;
      var ob = new MutationObserver(function () {
        if (scheduled) return;
        scheduled = true;
        setTimeout(function () { scheduled = false; applyWa(); }, 50);
      });
      ob.observe(document.documentElement, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
