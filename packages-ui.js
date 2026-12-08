/* packages-ui.js — واجهة صفحة الباقات (عرض الباقات + فورم الطلب + تجربة مجانية).
   بتتحمل في packages.html بعد packages-config.js. الاتصال بـ Firestore بيتم عن طريق window.__pkg (بيتحط من الصفحة). */
(function () {
  const C = window.PKG_CONFIG;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const qs = new URLSearchParams(location.search);
  const S = {
    stage: qs.get('stage') === 'prep' ? 'prep' : 'primary',
    pkg: null, trial: true, step: 'list', busy: false, err: '', done: null,
    f: { parentName: '', phone: '', childName: '', grade: '', days: [], slot: '', notes: '', safe: false }
  };
  const pkgOf = (id) => C.packages.find((p) => p.id === id);
  const priceOf = (p) => p.price[S.stage];
  const normPhone = (v) => {
    let d = String(v || '').replace(/[\u0660-\u0669]/g, (x) => String(x.charCodeAt(0) - 0x660)).replace(/\D/g, '');
    if (d.length === 12 && d.startsWith('20')) d = '0' + d.slice(2);
    else if (d.length === 10 && d.startsWith('1')) d = '0' + d;
    return d;
  };
  const waLink = (text) => 'https://wa.me/' + ((window.SITE && window.SITE.number) || C.whatsapp) + '?text=' + encodeURIComponent(text);

  // تأكيد المرحلة: المرحلة المسجلة = localStorage student_stage (بيتحفظ في التسجيل وبيتزامن من ملف الطالب).
  // الباقات للابتدائي والإعدادي بس. لو الطالب مسجل في ثانوي/كليات فالباقات مش لمرحلته أصلا.
  const STAGE_LBL = { primary: 'المرحلة الابتدائية', prep: 'المرحلة الإعدادية', general: 'الثانوية العامة', bac: 'البكالوريا المصرية', university: 'الكليات' };
  const regStage = () => { try { return localStorage.getItem('student_stage') || ''; } catch (e) { return ''; } };
  let __stageWarned = false, __stageChecked = false, __stagePending = null;
  function showStageModal(title, text, yesLabel, noLabel, onYes, onNo) {
    let m = document.getElementById('pkgStageModal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'pkgStageModal';
      m.className = 'fixed inset-0 bg-black/40 z-[300] hidden flex items-center justify-center px-4';
      m.innerHTML = `<div class="bg-white rounded-[2rem] p-8 max-w-sm w-full text-center shadow-2xl">
        <div class="w-16 h-16 bg-[#E6EFEC] text-[#1A3C34] rounded-full flex items-center justify-center mx-auto mb-4"><i class="fas fa-circle-question text-2xl"></i></div>
        <h3 id="pkgStageModalTitle" class="text-xl font-bold text-[#1A3C34] mb-2"></h3>
        <p id="pkgStageModalText" class="text-gray-500 font-semibold text-sm mb-6 leading-relaxed"></p>
        <div class="flex gap-3"><button type="button" id="pkgStageModalYes" class="flex-1 bg-[#1A3C34] text-white py-3 rounded-xl font-bold"></button>
        <button type="button" id="pkgStageModalNo" class="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-bold"></button></div></div>`;
      document.body.appendChild(m);
    }
    document.getElementById('pkgStageModalTitle').innerText = title;
    document.getElementById('pkgStageModalText').innerText = text;
    document.getElementById('pkgStageModalYes').innerText = yesLabel;
    document.getElementById('pkgStageModalNo').innerText = noLabel;
    __stagePending = { onYes, onNo };
    document.getElementById('pkgStageModalYes').onclick = () => { m.classList.add('hidden'); const cb = __stagePending && __stagePending.onYes; __stagePending = null; if (cb) cb(); };
    document.getElementById('pkgStageModalNo').onclick = () => { m.classList.add('hidden'); const cb = __stagePending && __stagePending.onNo; __stagePending = null; if (cb) cb(); };
    m.classList.remove('hidden');
  }
  let __stageRetry = false;
  function checkRegStageOnLoad() {
    if (__stageChecked) return; __stageChecked = true;
    const reg = regStage();
    if (!reg) { if (!__stageRetry) { __stageRetry = true; setTimeout(() => { __stageChecked = false; checkRegStageOnLoad(); }, 2500); } return; }
    if (reg === 'primary' || reg === 'prep') {
      if (S.stage !== reg) showStageModal('تأكيد المرحلة', 'انت اخترت ' + STAGE_LBL[S.stage] + '، دي مرحلتك فعلا؟', 'أيوه، دي مرحلتي', 'لأ، غيرها', () => {}, () => { location.href = 'packages?stage=' + reg; });
    } else if (!__stageWarned) {
      __stageWarned = true;
      showStageModal('الباقات للابتدائي والإعدادي', 'انت مسجل في ' + STAGE_LBL[reg] + '، والباقات دي للمرحلة الابتدائية والإعدادية بس. خدمة تنظيم الوقت هي المناسبة لمرحلتك.', 'روح لتنظيم الوقت', 'كمل في الباقات', () => { location.href = 'time-access'; }, () => {});
    }
  }

  function head() {
    return `<div class="container mx-auto px-5 max-w-3xl mb-4">${window.CAT && CAT.crumbs ? CAT.crumbs([['الرئيسية', '/']], 'باقات المتابعة') : ''}</div>
    <div class="gradient-hero rounded-3xl mx-4 mb-6 p-6 md:p-10 text-[#1A3C34] relative shadow-sm text-center animate-fade-in" style="background-image: radial-gradient(rgba(26,60,52,.10) 1.5px, transparent 1.5px); background-size: 22px 22px;">
      <h2 class="text-2xl md:text-4xl font-extrabold tracking-tight mb-2">باقات <span class="text-[#2C5F52]">المتابعة الدراسية</span></h2>
      <p class="text-sm md:text-base font-semibold text-gray-500">بنذاكر مع الطالب ونتابع واجبه يوميًا — شات أو مكالمة أو فيديو</p>
      <div class="inline-flex items-center gap-2 mt-4 bg-[#E6EFEC] border border-[#E6EFEC] px-4 py-2 rounded-full text-sm font-bold text-[#1A3C34]"><i class="fas fa-gift text-[#2C5F52]"></i> جرب مجانًا ${C.trialHours} ساعة قبل ما تدفع</div>
    </div>`;
  }

  function stageTabs() {
    return `<div class="flex justify-center gap-2 mb-6">${Object.entries(C.stages).map(([k, s]) =>
      `<button type="button" onclick="PKGUI.setStage('${k}')" class="px-5 py-3 rounded-2xl font-bold text-sm transition ${S.stage === k ? 'bg-[#1A3C34] text-white shadow-lg' : 'bg-white text-[#1A3C34] border border-gray-200 hover:bg-green-50'}">${s.name}</button>`).join('')}</div>`;
  }

  function scheduleCard() {
    return `<a href="time-access" class="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-[#F5D76E] shadow-md px-4 py-3 hover:shadow-lg transition" style="background: linear-gradient(135deg, #FFF8D6, #FFF3B0);">
      <span class="flex items-center gap-2.5 min-w-0">
        <span class="w-9 h-9 rounded-xl bg-white text-[#1A3C34] flex items-center justify-center text-lg shrink-0 shadow-sm"><i class="fas fa-graduation-cap"></i></span>
        <span class="text-sm font-extrabold text-[#1A3C34] whitespace-nowrap">باقات الثانوية والكليات</span>
      </span>
      <span class="shrink-0 bg-[#1A3C34] text-white text-sm font-bold px-5 py-2 rounded-xl">اشتراك</span>
    </a>`;
  }

  function cards() {
    return `<div class="grid grid-cols-1 md:grid-cols-3 gap-5">${C.packages.map((p) => `
      <div class="bg-white rounded-[28px] border ${p.id === 'call' ? 'border-[#1A3C34] shadow-xl' : 'border-gray-100 shadow-sm'} p-6 flex flex-col relative">
        <span class="absolute -top-3 right-6 bg-[#FFB800] text-[#111816] text-[11px] font-extrabold px-3 py-1 rounded-full">${esc(p.tag)}</span>
        <div class="w-14 h-14 rounded-2xl bg-[#E6EFEC] text-[#1A3C34] flex items-center justify-center text-2xl mb-4"><i class="fas ${p.icon}"></i></div>
        <h3 class="text-xl font-extrabold text-[#1A3C34] mb-1">${esc(p.name)}</h3>
        <p class="text-sm text-gray-500 font-semibold mb-4">${esc(p.desc)}</p>
        <div class="mb-1"><span class="text-4xl font-black text-[#1A3C34]">${priceOf(p)}</span> <span class="text-sm font-bold text-gray-500">جنيه / شهريًا</span></div>
        <p class="text-xs font-bold text-[#1A3C34] bg-green-50 rounded-xl px-3 py-2 mb-4 leading-relaxed"><i class="far fa-clock ml-1"></i>${esc(p.time)}</p>
        <ul class="space-y-2 mb-5 flex-1">${p.features.map((f) => `<li class="text-sm font-semibold text-gray-600 flex gap-2"><i class="fas fa-check text-[#2C5F52] mt-1"></i><span>${esc(f)}</span></li>`).join('')}</ul>
        <button type="button" onclick="PKGUI.choose('${p.id}', true)" class="w-full bg-[#1A3C34] text-white py-3 rounded-2xl font-bold hover:bg-[#142E28] transition mb-2"><i class="fas fa-gift ml-1"></i> ابدأ تجربة مجانية</button>
        <p class="text-[11px] text-gray-400 font-semibold text-center mb-2">${esc(p.trial)}</p>
        <button type="button" onclick="PKGUI.choose('${p.id}', false)" class="w-full bg-white text-[#1A3C34] border border-[#1A3C34] py-3 rounded-2xl font-bold hover:bg-green-50 transition">اشترك الآن</button>
      </div>`).join('')}</div>
    <p class="text-center text-xs text-gray-400 font-semibold mt-6 leading-relaxed"><i class="fas fa-shield-heart ml-1"></i> ${esc(C.safety)}</p>
`;
  }

  function form() {
    const p = pkgOf(S.pkg), st = C.stages[S.stage], f = S.f;
    const needSafe = p.id !== 'chat';
    const inp = 'w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#1A3C34] font-semibold text-sm bg-white';
    return `<div id="pkgForm" class="max-w-xl mx-auto bg-white rounded-[28px] shadow-xl border border-gray-100 p-6 md:p-8 animate-fade-in">
      <div class="flex items-center justify-between mb-5">
        <h3 class="text-lg font-extrabold text-[#1A3C34]"><i class="fas ${p.icon} ml-2"></i>${esc(p.name)} — ${S.trial ? 'تجربة مجانية' : priceOf(p) + ' جنيه / شهريًا'}</h3>
        <button type="button" onclick="PKGUI.back()" class="text-gray-400 hover:text-[#1A3C34] text-sm font-bold">رجوع</button>
      </div>
      <div class="flex gap-2 mb-5">
        <button type="button" onclick="PKGUI.setTrial(true)" class="flex-1 py-2.5 rounded-xl text-sm font-bold ${S.trial ? 'bg-[#1A3C34] text-white' : 'bg-gray-100 text-gray-500'}">تجربة مجانية</button>
        <button type="button" onclick="PKGUI.setTrial(false)" class="flex-1 py-2.5 rounded-xl text-sm font-bold ${!S.trial ? 'bg-[#1A3C34] text-white' : 'bg-gray-100 text-gray-500'}">اشتراك شهري</button>
      </div>
      <div class="space-y-4">
        <div><label class="block text-sm font-bold mb-1.5">اسم ولي الأمر</label><input data-k="parentName" value="${esc(f.parentName)}" class="${inp}" placeholder="الاسم بالكامل"></div>
        <div><label class="block text-sm font-bold mb-1.5">رقم موبايل ولي الأمر (واتساب)</label><input data-k="phone" value="${esc(f.phone)}" inputmode="tel" dir="ltr" class="${inp} text-right" placeholder="01XXXXXXXXX"></div>
        <div><label class="block text-sm font-bold mb-1.5">اسم الطالب</label><input data-k="childName" value="${esc(f.childName)}" class="${inp}" placeholder="الاسم الأول"></div>
        <div><label class="block text-sm font-bold mb-1.5">الصف الدراسي</label><select data-k="grade" class="${inp}"><option value="">اختر الصف</option>${st.grades.map(([k, n]) => `<option value="${k}" ${f.grade === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div><label class="block text-sm font-bold mb-1.5">الأيام المناسبة</label><div class="flex flex-wrap gap-2">${C.days.map(([k, n]) => `<button type="button" onclick="PKGUI.toggleDay('${k}')" class="px-4 py-2 rounded-xl text-sm font-bold border transition ${f.days.includes(k) ? 'bg-[#1A3C34] text-white border-[#1A3C34]' : 'bg-white text-gray-600 border-gray-200'}">${n}</button>`).join('')}</div></div>
        <div><label class="block text-sm font-bold mb-1.5">الفترة المناسبة</label><div class="grid grid-cols-2 gap-2">${C.slots.map(([k, n]) => `<button type="button" onclick="PKGUI.setSlot('${k}')" class="py-3 rounded-xl text-sm font-bold border transition ${f.slot === k ? 'bg-[#1A3C34] text-white border-[#1A3C34]' : 'bg-white text-gray-600 border-gray-200'}">${n}</button>`).join('')}</div><p class="text-[11px] text-gray-400 font-semibold mt-1.5">هنأكد معاك الميعاد النهائي على واتساب.</p></div>
        <div><label class="block text-sm font-bold mb-1.5">ملاحظات (اختياري)</label><textarea data-k="notes" rows="2" class="${inp}" placeholder="المواد اللي محتاجة تركيز، مستوى الطالب...">${esc(f.notes)}</textarea></div>
        ${needSafe ? `<label class="flex gap-3 items-start text-xs font-bold text-gray-600 leading-relaxed bg-green-50 rounded-xl p-3"><input type="checkbox" data-k="safe" ${f.safe ? 'checked' : ''} class="mt-1 accent-[#1A3C34]"> <span>${esc(C.safety)} وأوافق على ذلك.</span></label>` : ''}
        ${S.err ? `<div class="bg-red-50 border border-red-200 text-red-600 text-sm font-bold rounded-xl px-4 py-3 leading-relaxed">${esc(S.err)}${S.errWa ? `<a href="${esc(S.errWa)}" target="_blank" rel="noopener" class="block mt-2 text-[#1A3C34] underline">ابعت الطلب على واتساب مباشرة</a>` : ''}</div>` : ''}
        <button type="button" onclick="PKGUI.submit()" ${S.busy ? 'disabled' : ''} class="w-full bg-[#1A3C34] text-white py-4 rounded-2xl font-bold shadow-lg hover:bg-[#142E28] transition disabled:opacity-60">${S.busy ? 'جاري الإرسال...' : (S.trial ? 'ابعت طلب التجربة المجانية' : 'ابعت طلب الاشتراك')}</button>
      </div></div>`;
  }

  function done() {
    const d = S.done, p = pkgOf(d.packageId);
    const msg = `${d.isTrial ? 'طلب تجربة مجانية' : 'طلب اشتراك — محتاج رقم التحويل'} — ${p.name}\nكود الطلب: ${d.code}\nولي الأمر: ${d.parentName}\nالطالب: ${d.childName}\nالمرحلة: ${C.stages[d.stage].name}`;
    return `<div class="max-w-xl mx-auto bg-white rounded-[28px] shadow-xl border border-gray-100 p-6 md:p-8 text-center animate-fade-in">
      <div class="w-20 h-20 mx-auto rounded-full bg-green-50 text-[#1A3C34] flex items-center justify-center text-3xl mb-4"><i class="fas fa-check"></i></div>
      <h3 class="text-xl font-extrabold text-[#1A3C34] mb-1">وصلنا طلبك</h3>
      <p class="text-sm text-gray-500 font-semibold mb-4">كود الطلب: <b class="text-[#1A3C34] tracking-widest" dir="ltr">${esc(d.code)}</b></p>
      ${d.isTrial && d.trialUsedBefore ? `<p class="text-sm font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 mb-5 leading-relaxed">ملحوظة: الرقم ده استخدم التجربة المجانية قبل كده، فالطلب اتسجل وهنأكد معاك على واتساب إذا كانت التجربة متاحة أو هيكون اشتراك مدفوع.</p>` : ''}
      ${d.isTrial ? `<p class="text-sm font-bold text-gray-600 leading-relaxed mb-5">هنكلمك على واتساب خلال ساعات نحدد ميعاد بداية التجربة (${C.trialHours} ساعة مجانًا). اضغط الزر عشان تسرع الرد 👇</p>`
      : `<div class="text-right bg-green-50 rounded-2xl p-4 mb-5 text-sm font-bold text-gray-700 leading-loose">
          <p>المبلغ المطلوب: <b class="text-[#1A3C34]">${d.price} جنيه</b></p>
          <p>طرق الدفع: <b class="text-[#1A3C34]">${esc(C.payment.methods)}</b></p>
          <p class="text-xs text-gray-500 font-semibold mt-1">${esc(C.payment.note)}</p></div>`}
      <a href="${esc(waLink(msg))}" target="_blank" rel="noopener" class="flex items-center justify-center gap-2 w-full bg-[#25D366] text-white py-4 rounded-2xl font-bold shadow-lg"><i class="fab fa-whatsapp text-xl"></i> ${d.isTrial ? 'كلمنا على واتساب' : 'تواصل مع الدعم لاستلام رقم التحويل'}</a>
      <button type="button" onclick="PKGUI.reset()" class="mt-4 text-sm font-bold text-gray-400 hover:text-[#1A3C34]">طلب جديد</button></div>`;
  }

  function body() {
    if (S.step === 'done') return done();
    if (S.step === 'form') return form();
    return scheduleCard() + stageTabs() + cards();
  }
  function mount() {
    const root = document.getElementById('pkgRoot'); if (!root) return;
    root.innerHTML = body();
    checkRegStageOnLoad();
    root.querySelectorAll('[data-k]').forEach((el) => {
      const k = el.dataset.k, ev = el.type === 'checkbox' ? 'change' : 'input';
      el.addEventListener(ev, () => { S.f[k] = el.type === 'checkbox' ? el.checked : el.value; });
    });
  }
  const rerender = (scroll) => { mount(); if (scroll) { const r = document.getElementById('pkgRoot'); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };

  async function submit() {
    const f = S.f, p = pkgOf(S.pkg);
    const phone = normPhone(f.phone);
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    S.err = ''; S.errWa = '';
    if (f.parentName.trim().length < 2) S.err = 'اكتب اسم ولي الأمر.';
    else if (!/^01[0-9]{9}$/.test(phone)) S.err = 'رقم الموبايل غير صحيح (لازم 11 رقم يبدأ بـ 01).';
    else if (f.childName.trim().length < 2) S.err = 'اكتب اسم الطالب.';
    else if (!f.grade) S.err = 'اختر الصف الدراسي.';
    else if (!f.days.length) S.err = 'اختر يوم واحد على الأقل.';
    else if (!f.slot) S.err = 'اختر الفترة المناسبة.';
    else if (p.id !== 'chat' && !f.safe) S.err = 'لازم توافق على شرط حضور ولي الأمر في المكالمات والفيديو.';
    if (S.err) return rerender();
    S.busy = true; rerender();
    const data = {
      parentName: f.parentName.trim().slice(0, 80), phone, childName: f.childName.trim().slice(0, 60), grade: f.grade, stage: S.stage,
      packageId: p.id, isTrial: S.trial, days: f.days, slot: f.slot, notes: f.notes.trim().slice(0, 500),
      price: S.trial ? 0 : priceOf(p), status: 'new'
    };
    const fallbackMsg = `${S.trial ? 'طلب تجربة مجانية' : 'طلب اشتراك'} — ${p.name}\nولي الأمر: ${data.parentName}\nالموبايل: ${phone}\nالطالب: ${data.childName}\nالصف: ${f.grade}`;
    try {
      // (a) استنى لحد ما window.__pkg يجهز (الصفحة بتحطه بعد ما Firebase يتهيأ) بدل ما نفشل فورا.
      let P = window.__pkg;
      const t0 = Date.now();
      while ((!P || !P.db) && Date.now() - t0 < 5000) { await sleep(250); P = window.__pkg; }
      if (!P || !P.db) { const e = new Error('not-ready'); e.code = 'not-ready'; throw e; }
      const { doc, collection, setDoc, serverTimestamp, signInAnonymously } = P.fs;
      if (typeof setDoc !== 'function') { const e = new Error('setDoc-missing'); e.code = 'setDoc-missing'; throw e; }
      // (c) الدخول المجهول: لو فشل، كمل لو فيه مستخدم حالي، والكتابة نفسها هي اللي تحكم.
      if (!P.auth.currentUser) {
        try { await signInAnonymously(P.auth); }
        catch (e) { console.warn('packages submit: anonymous sign-in failed', e && e.code, e); }
      }
      const uid = P.auth.currentUser ? P.auth.currentUser.uid : null;
      const ref = doc(collection(P.db, 'packageRequests'));
      // (b) قاعدة الباقة للتجربة بتشترط وجود مستند التجربة قبل كتابة الطلب
      // (existsAfter على packageTrials)، فحجز التجربة لازم ييجي الأول.
      // لو الحجز فشل لأن الرقم استخدم التجربة قبل كده، الطلب بيكمل عادي
      // (المستند موجود أصلا فالشرط متحقق) وبنعلم المستخدم بالملحوظة.
      let trialUsedBefore = false;
      if (S.trial) {
        for (let t = 0; t < 2; t++) {
          try { await setDoc(doc(P.db, 'packageTrials', phone), { phone, uid, createdAt: serverTimestamp() }); break; }
          catch (e) {
            console.warn('packages submit: trial claim failed', e && e.code, e);
            trialUsedBefore = true;
            if (e && (e.code === 'unavailable' || e.code === 'deadline-exceeded') && t === 0) { await sleep(800); continue; }
            break;
          }
        }
      }
      // (d) محاولة تانية مرة واحدة للأخطاء المؤقتة.
      let lastErr = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        try { await setDoc(ref, { ...data, uid, createdAt: serverTimestamp() }); lastErr = null; break; }
        catch (e) {
          lastErr = e;
          console.warn('packages submit: packageRequests write failed', e && e.code, e);
          if (e && (e.code === 'unavailable' || e.code === 'deadline-exceeded') && attempt === 0) { await sleep(800); continue; }
          break;
        }
      }
      if (lastErr) throw lastErr;
      S.done = { ...data, code: ref.id.slice(0, 6).toUpperCase(), trialUsedBefore };
      S.step = 'done'; S.busy = false; rerender(true);
    } catch (e) {
      S.busy = false;
      console.warn('packages submit failed', e && e.code, e);
      S.err = 'حصلت مشكلة في إرسال الطلب. ابعته لنا على واتساب مباشرة.';
      S.errWa = waLink(fallbackMsg);
      rerender();
    }
  }

  window.PKGUI = {
    render() { queueMicrotask(mount); return '<section class="container mx-auto px-5 max-w-5xl mb-12 animate-fade-in"><div id="pkgRoot"></div></section><div id="dynamicSearchResults"></div><div id="subjectsArea"></div>'; },
    head, setStage(k) {
      const reg = regStage();
      if (reg && (reg === 'primary' || reg === 'prep') && k !== reg) {
        showStageModal('تأكيد المرحلة', 'انت اخترت ' + STAGE_LBL[k] + '، دي مرحلتك فعلا؟', 'أيوه، دي مرحلتي', 'لأ، غيرها', () => { S.stage = k; S.f.grade = ''; rerender(); }, () => { location.href = 'packages?stage=' + reg; });
        return;
      }
      S.stage = k; S.f.grade = ''; rerender();
    },
    choose(id, trial) { S.pkg = id; S.trial = trial; S.step = 'form'; S.err = ''; rerender(true); },
    back() { S.step = 'list'; S.err = ''; rerender(); },
    setTrial(t) { S.trial = t; S.err = ''; rerender(); },
    toggleDay(k) { const d = S.f.days; const i = d.indexOf(k); i < 0 ? d.push(k) : d.splice(i, 1); rerender(); },
    setSlot(k) { S.f.slot = k; rerender(); },
    reset() { S.step = 'list'; S.done = null; S.f = { parentName: '', phone: '', childName: '', grade: '', days: [], slot: '', notes: '', safe: false }; rerender(true); },
    submit
  };
})();
