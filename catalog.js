/* =====================================================================
   catalog.js  —  الخريطة المشتركة للمنصة (المراحل / الصفوف / المواد / الحالات)
   بتتحمل في: صفحات المنصة + الداشبورد الأولى + داشبورد اليوتيوب
   لو عايز تضيف صف أو مادة أو كلية: عدل هنا مرة واحدة بس.
   ===================================================================== */
(function () {
  var AR = ['١', '٢', '٣', '٤', '٥', '٦'];

  // ---------- حالات القوالب ----------
  var STATUS = { open: 'مفتوح', soon: 'قريبًا', locked: 'مغلق مؤقتًا', hidden: 'مخفي' };

  // ---------- المواد (المفتاح: [الاسم, الأيقونة]) ----------
  var SUBJ = {
    arabic: ['اللغة العربية', 'fa-book-quran'], english: ['اللغة الإنجليزية', 'fa-a'],
    second_lang: ['اللغة الأجنبية الثانية', 'fa-language'], religion: ['التربية الدينية', 'fa-mosque'],
    national: ['التربية الوطنية', 'fa-flag'], physics: ['الفيزياء', 'fa-atom'], chemistry: ['الكيمياء', 'fa-flask'],
    biology: ['الأحياء', 'fa-dna'], pure_math: ['الرياضيات البحتة', 'fa-square-root-variable'],
    app_math: ['الرياضيات التطبيقية', 'fa-shapes'], history: ['التاريخ', 'fa-landmark'],
    geography: ['الجغرافيا', 'fa-map-location-dot'], stat: ['الإحصاء', 'fa-chart-pie'],
    math: ['الرياضيات', 'fa-calculator'], science: ['العلوم', 'fa-flask-vial'],
    social: ['الدراسات الاجتماعية', 'fa-earth-africa'], computer: ['الحاسب الآلي', 'fa-laptop']
  };
  var SEC_SET = ['arabic', 'english', 'second_lang', 'religion', 'national', 'physics', 'chemistry', 'biology', 'pure_math', 'app_math', 'history', 'geography', 'stat'];
  var SETS = {
    primary: ['arabic', 'english', 'math', 'science', 'social', 'religion', 'computer'],
    prep: ['arabic', 'english', 'second_lang', 'math', 'science', 'social', 'religion', 'computer'],
    sec: SEC_SET
  };
  // مسارات البكالوريا (الصف الثالث) — عدل المواد لكل مسار هنا لو احتجت
  var COMMON = ['arabic', 'english', 'second_lang', 'religion', 'national'];
  var BAC3 = {
    med:  COMMON.concat(['physics', 'chemistry', 'biology']),
    eng:  COMMON.concat(['physics', 'chemistry', 'pure_math', 'app_math']),
    biz:  COMMON.concat(['pure_math', 'stat', 'geography']),
    arts: COMMON.concat(['history', 'geography', 'stat'])
  };

  // ---------- الكليات ----------
  var FACS = [
    ['med', 'الطب البشري', 'fa-user-doctor'], ['dent', 'طب الأسنان', 'fa-tooth'], ['pharm', 'الصيدلة', 'fa-pills'],
    ['vet', 'الطب البيطري', 'fa-paw'], ['pt', 'العلاج الطبيعي', 'fa-person-walking'], ['nurs', 'التمريض', 'fa-hand-holding-medical'],
    ['ahs', 'العلوم الصحية التطبيقية', 'fa-microscope'], ['eng', 'الهندسة', 'fa-gears'], ['cs', 'الحاسبات والمعلومات', 'fa-laptop-code'],
    ['ai', 'الذكاء الاصطناعي', 'fa-robot'], ['sci', 'العلوم', 'fa-flask'], ['agr', 'الزراعة', 'fa-seedling'],
    ['com', 'التجارة', 'fa-chart-line'], ['econ', 'الاقتصاد والعلوم السياسية', 'fa-scale-balanced'], ['law', 'الحقوق', 'fa-gavel'],
    ['arts', 'الآداب', 'fa-book-open-reader'], ['lang', 'الألسن', 'fa-language'], ['darulum', 'دار العلوم', 'fa-book-quran'],
    ['edu', 'التربية', 'fa-chalkboard-user'], ['ssedu', 'التربية النوعية', 'fa-shapes'], ['pe', 'التربية الرياضية', 'fa-futbol'],
    ['kg', 'رياض الأطفال', 'fa-child-reaching'], ['media', 'الإعلام', 'fa-bullhorn'], ['fine', 'الفنون الجميلة', 'fa-palette'],
    ['applied', 'الفنون التطبيقية', 'fa-pen-ruler'], ['tour', 'السياحة والفنادق', 'fa-hotel'], ['arch', 'الآثار', 'fa-landmark'],
    ['sw', 'الخدمة الاجتماعية', 'fa-hands-holding-child'], ['urban', 'التخطيط العمراني', 'fa-city'], ['azhar', 'كليات جامعة الأزهر', 'fa-mosque']
  ];
  var B3F = [['med', 'الطب وعلوم الحياة', 'fa-heart-pulse'], ['eng', 'الهندسة وعلوم الحاسب', 'fa-microchip'],
             ['biz', 'الأعمال', 'fa-chart-line'], ['arts', 'الآداب والفنون', 'fa-palette']];

  // ---------- شجرة القوالب (key, label, parent, الحالة الافتراضية, ...) ----------
  var nodes = [];
  function add(n) { nodes.push(n); }
  add({ key: 'primary', label: 'المرحلة الابتدائية', parent: null, def: 'open', icon: '<i class="fas fa-child"></i>', sub: 'من الصف الأول إلى السادس', href: 'primary', badge: 'متاحة الآن' });
  add({ key: 'prep', label: 'المرحلة الإعدادية', parent: null, def: 'open', icon: '<i class="fas fa-school"></i>', sub: 'الأول - الثاني - الثالث الإعدادي', href: 'prep', badge: 'متاحة الآن' });
  add({ key: 'secondary', label: 'المرحلة الثانوية', parent: null, def: 'open', icon: '<i class="fas fa-graduation-cap"></i>', sub: 'الثانوية العامة والبكالوريا المصرية', href: 'secondary', badge: 'متاحة الآن' });
  add({ key: 'university', label: 'الكليات', parent: null, def: 'open', icon: '<i class="fas fa-building-columns"></i>', sub: 'محتوى طلاب الجامعات', href: 'university', badge: 'متاحة الآن' });

  for (var i = 1; i <= 6; i++) add({ key: 'p' + i, label: 'الصف ' + ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'][i - 1] + ' الابتدائي', short: 'الصف ' + ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'][i - 1], parent: 'primary', def: 'open', icon: '<span>' + AR[i - 1] + '</span>', sub: 'المرحلة الابتدائية', href: 'grade?l=p' + i, badge: 'متاح الآن', subOpen: 'المواد واليوتيوب والمنصات' });
  for (i = 1; i <= 3; i++) add({ key: 'prep' + i, label: 'الصف ' + ['الأول', 'الثاني', 'الثالث'][i - 1] + ' الإعدادي', short: 'الصف ' + ['الأول', 'الثاني', 'الثالث'][i - 1], parent: 'prep', def: 'open', icon: '<span>' + AR[i - 1] + '</span>', sub: 'المرحلة الإعدادية', href: 'grade?l=prep' + i, badge: 'متاح الآن', subOpen: 'المواد واليوتيوب والمنصات' });

  add({ key: 'general', label: 'الثانوية العامة', parent: 'secondary', def: 'open', icon: '<i class="fas fa-book-open"></i>', sub: 'الصف الأول - الثاني - الثالث', href: 'general' });
  add({ key: 'bac', label: 'البكالوريا المصرية', parent: 'secondary', def: 'open', icon: '<i class="fas fa-award"></i>', sub: 'الصف الأول - الثاني - الثالث', href: 'bac' });
  var W = ['الأول', 'الثاني', 'الثالث'];
  for (i = 1; i <= 3; i++) {
    add({ key: 'gen' + i, label: 'الثانوية العامة - الصف ' + W[i - 1], short: 'الصف ' + W[i - 1], parent: 'general', def: i === 3 ? 'open' : 'soon', icon: '<span>' + AR[i - 1] + '</span>', sub: i === 3 ? 'مذكرات وامتحانات وشعب' : 'الثانوية العامة', href: i === 3 ? 'sec3' : 'grade?l=gen' + i, badge: 'متاح الآن', subOpen: i === 3 ? 'مذكرات وامتحانات وشعب' : 'المواد واليوتيوب والمنصات' });
  }
  for (i = 1; i <= 3; i++) {
    add({ key: 'bac' + i, label: 'البكالوريا - الصف ' + W[i - 1], short: 'الصف ' + W[i - 1], parent: 'bac', def: i === 3 ? 'open' : 'soon', icon: '<span>' + AR[i - 1] + '</span>', sub: i === 3 ? 'اختر مسارك الدراسي' : 'البكالوريا المصرية', href: i === 3 ? 'bac3' : 'grade?l=bac' + i, badge: i === 3 ? '٤ مسارات' : 'متاح الآن', subOpen: i === 3 ? 'اختر مسارك الدراسي' : 'المواد واليوتيوب والمنصات' });
  }
  B3F.forEach(function (f) {
    add({ key: 'b3_' + f[0], label: 'مسار ' + f[1], short: f[1], parent: 'bac3', def: 'soon', icon: '<i class="fas ' + f[2] + '"></i>', sub: 'البكالوريا - الصف الثالث', href: 'track?l=bac3&t=' + f[0], badge: 'متاح الآن', subOpen: 'المواد والمذكرات' });
  });
  FACS.forEach(function (f) {
    add({ key: 'fac_' + f[0], label: f[1], short: f[1], parent: 'university', def: 'locked', icon: '<i class="fas ' + f[2] + '"></i>', sub: 'قيد التجهيز', href: 'track?l=uni&fac=' + f[0], badge: 'متاح الآن', subOpen: 'المواد والمذكرات' });
  });

  var byKey = {};
  nodes.forEach(function (n) { byKey[n.key] = n; });

  // ---------- المستويات (للمذكرات والمحتوى) ----------
  var levels = [];
  ['p1','p2','p3','p4','p5','p6','prep1','prep2','prep3','gen1','gen2','gen3','bac1','bac2','bac3'].forEach(function (k) { levels.push({ key: k, label: byKey[k].label }); });
  levels.push({ key: 'uni', label: 'الكليات' });
  var levelGroups = [
    ['المرحلة الابتدائية', ['p1','p2','p3','p4','p5','p6']],
    ['المرحلة الإعدادية', ['prep1','prep2','prep3']],
    ['الثانوية العامة', ['gen1','gen2','gen3']],
    ['البكالوريا المصرية', ['bac1','bac2','bac3']],
    ['الكليات', ['uni']]
  ];
  function levelLabel(l) { var n = byKey[l]; return n ? n.label : (l === 'uni' ? 'الكليات' : (l || '')); }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // ---------- الحالة ----------
  function status(key, ov) { var n = byKey[key]; var s = (ov && ov[key]) || (n && n.def) || 'open'; return STATUS[s] ? s : 'open'; }
  // الحالة الفعلية = الأشد تقييدًا بين القالب وكل اللي فوقه
  function effective(key, ov) {
    var k = key, worst = 'open';
    while (k) {
      var s = status(k, ov);
      if (s !== 'open') { worst = s; break; }
      k = byKey[k] ? byKey[k].parent : null;
    }
    return worst;
  }

  // ---------- كارت القالب (نفس شكل بقية المنصة) ----------
  function nodeItem(key, ov, o) {
    var n = byKey[key]; if (!n) return '';
    o = o || {};
    var st = status(key, ov);
    if (st === 'hidden') return '';
    var title = esc(o.title || n.short || n.label), sub = esc(o.sub || ((st === 'open' && n.subOpen) ? n.subOpen : n.sub)), icon = o.icon || n.icon, href = esc(o.href || n.href), badge = o.badge != null ? esc(o.badge) : esc(n.badge);
    var tone, box, end, bcls;
    if (st === 'locked') { tone = 'bg-gray-50 border-gray-200 opacity-80'; box = 'bg-gray-200 text-gray-400'; end = '<i class="fas fa-lock text-gray-400 text-lg"></i>'; badge = 'مغلقة مؤقتًا'; bcls = 'bg-gray-200 text-gray-500'; }
    else if (st === 'soon') { tone = 'bg-white border-[#eee]'; box = 'bg-yellow-50 text-yellow-500'; end = '<i class="fas fa-hourglass-half text-yellow-400 text-lg"></i>'; badge = 'قريبًا'; bcls = 'bg-yellow-50 text-yellow-600'; }
    else { tone = 'bg-white border-[#eee] hover:border-[#1A3C34] hover:shadow-lg'; box = 'bg-[#E6EFEC] text-[#1A3C34] group-hover:bg-[#1A3C34] group-hover:text-white'; end = '<i class="fas fa-chevron-left text-gray-300 text-lg group-hover:text-[#1A3C34] group-hover:-translate-x-1 transition"></i>'; bcls = 'bg-green-50 text-green-700'; }
    var b = badge ? '<span class="inline-block text-[11px] font-bold px-2.5 py-1 rounded-full mt-2 ' + bcls + '">' + badge + '</span>' : '';
    var inner = '<div class="w-16 h-16 shrink-0 rounded-2xl flex items-center justify-center text-2xl font-extrabold transition-colors ' + box + '">' + icon + '</div>' +
      '<div class="flex-1 text-right min-w-0"><h3 class="font-extrabold text-lg md:text-xl text-[#111816] leading-snug">' + title + '</h3>' +
      '<p class="text-sm text-gray-500 font-semibold mt-0.5">' + sub + '</p>' + b + '</div>' + end;
    var cls = 'group w-full flex items-center gap-4 rounded-3xl border-2 p-4 md:p-5 min-h-[96px] shadow-sm transition-all duration-200 active:scale-[0.98] ' + tone;
    if (st === 'open') return '<a href="' + href + '" class="' + cls + '">' + inner + '</a>';
    return '<button type="button" onclick="app.openModal()" class="' + cls + '">' + inner + '</button>';
  }

  function crumbs(trail, current) {
    var parts = trail.map(function (t) { return '<a href="' + esc(t[1]) + '" class="hover:text-[#1A3C34] shrink-0">' + esc(t[0]) + '</a><i class="fas fa-chevron-left text-[10px] opacity-60 shrink-0"></i>'; }).join('');
    var back = trail.length ? trail[trail.length - 1][1] : '/';
    return '<div role="navigation" aria-label="مسار التنقل" class="flex items-center gap-3 text-sm font-bold text-gray-500 overflow-x-auto whitespace-nowrap">' +
      '<a href="' + back + '" aria-label="رجوع" class="w-11 h-11 rounded-xl bg-white border border-[#eee] shadow-sm flex items-center justify-center text-[#1A3C34] shrink-0 active:scale-95 transition"><i class="fas fa-arrow-right"></i></a>' +
      parts + '<span class="text-[#1A3C34] shrink-0">' + esc(current) + '</span></div>';
  }

  function spinner() { return '<div class="flex justify-center py-16"><div class="w-10 h-10 border-4 border-[#1A3C34] border-t-transparent rounded-full animate-spin"></div></div>'; }

  // كارت رابط عادي بنفس شكل القوالب (للمواد / اليوتيوب / المنصات / الكورسات)
  function linkCard(href, iconCls, title, sub, tone) {
    var t = { green: ['bg-[#E6EFEC] text-[#1A3C34] group-hover:bg-[#1A3C34] group-hover:text-white', 'hover:border-[#1A3C34]'],
              red: ['bg-red-50 text-red-500 group-hover:bg-red-500 group-hover:text-white', 'hover:border-red-400'],
              blue: ['bg-blue-50 text-blue-500 group-hover:bg-blue-500 group-hover:text-white', 'hover:border-blue-400'],
              dark: ['bg-[#1A3C34] text-white', 'hover:border-[#1A3C34]'] }[tone || 'green'];
    return '<a href="' + esc(href) + '" class="group w-full flex items-center gap-4 rounded-3xl border-2 border-[#eee] bg-white p-4 md:p-5 min-h-[96px] shadow-sm hover:shadow-lg transition-all duration-200 active:scale-[0.98] ' + t[1] + '">' +
      '<div class="w-16 h-16 shrink-0 rounded-2xl flex items-center justify-center text-2xl transition-colors ' + t[0] + '"><i class="' + iconCls + '"></i></div>' +
      '<div class="flex-1 text-right min-w-0"><h3 class="font-extrabold text-lg md:text-xl text-[#111816] leading-snug">' + esc(title) + '</h3><p class="text-sm text-gray-500 font-semibold mt-0.5">' + esc(sub) + '</p></div>' +
      '<i class="fas fa-chevron-left text-gray-300 text-lg group-hover:text-[#1A3C34] group-hover:-translate-x-1 transition"></i></a>';
  }
  // كروت الخدمات الإضافية لأي مستوى
  function extras(l) {
    return linkCard('youtube?l=' + l, 'fab fa-youtube', 'ترشيحات اليوتيوب', 'أفضل القنوات التعليمية للصف', 'red') +
           linkCard('more?l=' + l, 'fas fa-laptop-code', 'أفضل المنصات التعليمية', 'منصات وتطبيقات تساعدك في المذاكرة', 'blue') +
           linkCard('courses?l=' + l, 'fas fa-circle-play', 'كورسات المدرسين', 'تعلم مع أفضل المدرسين', 'dark');
  }

  // ---------- ملاحظة "مغلق" لصفحة المستوى ----------
  function closedNotice(st, backHref, backLabel) {
    var lock = st === 'soon' ? 'fa-hourglass-half' : 'fa-lock';
    var msg = st === 'soon' ? 'هذا القسم قريبًا' : 'هذا القسم مغلق مؤقتًا';
    return '<div class="container mx-auto px-5 max-w-xl mb-16 animate-fade-in"><div class="text-center py-14 bg-white rounded-3xl border-2 border-dashed border-gray-200">' +
      '<div class="w-20 h-20 bg-yellow-50 text-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4"><i class="fas ' + lock + ' text-3xl"></i></div>' +
      '<h3 class="text-xl font-bold text-[#1A3C34] mb-2">' + msg + '</h3><p class="text-sm text-gray-500 font-semibold mb-6">هنفتحه أول ما يجهز المحتوى.</p>' +
      '<a href="' + backHref + '" class="inline-flex items-center gap-2 bg-[#1A3C34] text-white px-6 py-3 rounded-xl font-bold text-sm"><i class="fas fa-arrow-right"></i> ' + backLabel + '</a></div></div>';
  }

  // ---------- المواد لكل مستوى ----------
  function subjectsFor(level, field) {
    var keys;
    if (/^p[1-6]$/.test(level)) keys = SETS.primary;
    else if (/^prep[1-3]$/.test(level)) keys = SETS.prep;
    else if (level === 'bac3' && field && BAC3[field]) keys = BAC3[field];
    else keys = SETS.sec;
    return keys.map(function (k) { return [k, { name: SUBJ[k][0], icon: SUBJ[k][1] }]; });
  }

  function gradeHref(l) { return l === 'uni' ? 'university' : (byKey[l] ? byKey[l].href : 'grade?l=' + l); }
  function parentOf(l) { var n = byKey[l]; return n && n.parent ? byKey[n.parent] : null; }
  // مسار الرجوع (breadcrumb) لمستوى
  function trail(l) {
    var out = [['الرئيسية', '/']], n = byKey[l], chain = [];
    while (n && n.parent) { n = byKey[n.parent]; chain.unshift(n); }
    chain.forEach(function (x) {
      var href = x.href;
      out.push([x.key === 'general' ? 'الثانوية العامة' : x.label, href]);
    });
    return out;
  }

  // ---------- فلترة محتوى اليوتيوب/المنصات/الكورسات حسب المستوى ----------
  var LEG = { primary: /^p[1-6]$/, prep1: /^prep1$/, prep2: /^prep2$/, prep3: /^prep3$/, sec1: /^(gen1|bac1)$/, sec2: /^(gen2|bac2)$/, sec3: /^(gen3|bac3)$/ };
  function itemMatches(item, level) {
    if (!level) return true;
    var lv = item.levels;
    if (Array.isArray(lv) && lv.length) return lv.indexOf('all') > -1 || lv.indexOf(level) > -1;
    if (item.grade) { if (item.grade === 'any') return true; return LEG[item.grade] ? LEG[item.grade].test(level) : false; }
    return level === 'gen3';   // المحتوى القديم كان للصف الثالث الثانوي
  }
  function legacyGrade(lv) {
    if (!lv || !lv.length || lv.indexOf('all') > -1) return 'any';
    var found = null;
    for (var k in LEG) { if (lv.every(function (x) { return LEG[k].test(x); })) { found = k; break; } }
    return found || 'any';
  }

  // لو شاشة التحميل فضلت ظاهرة أكتر من 10 ثواني (مثلا فايربيس أو catalog نفسه اتعطل)،
  // نعرض رسالة واضحة وزرار تحديث بدل ما المستخدم يفضل شايف "جاري التحميل" للأبد.
  // لو التحميل نجح، app.render بيمسح #initialLoader قبل الـ 10 ثواني فالكود ده مش بيشتغل أصلا.
  setTimeout(function () {
    var l = document.getElementById('initialLoader');
    if (l) l.innerHTML = '<p class="text-gray-500 font-bold text-sm px-6 text-center">تعذر تحميل المنصة — حدث الصفحة وحاول مرة أخرى.</p><button type="button" onclick="location.reload()" class="mt-4 bg-[#1A3C34] text-white px-6 py-3 rounded-2xl font-bold">تحديث الصفحة</button>';
  }, 10000);

  // ---------- رقم واتساب الدعم — مصدر واحد: Firestore settings/site ----------
  //  الأدمن بيغير الرقم من لوحة التحكم، والكود ده بيجيبه مرة واحدة ويحدث
  //  كل روابط واتساب في الصفحة تلقائيًا (حتى اللي بتتضاف بعدين عن طريق القوالب).
  //  نفس الكود موجود في site-config.js للصفحات اللي مش بتحمل catalog.js —
  //  لو عدلت هنا عدل هناك.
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

  window.CAT = {
    STATUS: STATUS, SUBJ: SUBJ, SETS: SETS, BAC3: BAC3, FACS: FACS, B3F: B3F, nodes: nodes, byKey: byKey,
    levels: levels, levelGroups: levelGroups, levelLabel: levelLabel, esc: esc,
    status: status, effective: effective, nodeItem: nodeItem, closedNotice: closedNotice, spinner: spinner, crumbs: crumbs, linkCard: linkCard, extras: extras,
    subjectsFor: subjectsFor, gradeHref: gradeHref, parentOf: parentOf, trail: trail,
    itemMatches: itemMatches, legacyGrade: legacyGrade,
    matLevel: function (m) { return (m && m.level) || 'gen3'; }   // المذكرات القديمة = الثانوية العامة تالتة
  };
})();
