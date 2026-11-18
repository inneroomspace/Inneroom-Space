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
  const waLink = (text) => 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(text);

  function head() {
    return `<div class="container mx-auto px-5 max-w-3xl mb-4">${window.CAT && CAT.crumbs ? CAT.crumbs([['الرئيسية', '/']], 'باقات المتابعة') : ''}</div>
    <div class="gradient-hero rounded-3xl mx-4 mb-6 p-6 md:p-10 text-white relative shadow-xl text-center animate-fade-in">
      <h2 class="text-2xl md:text-4xl font-extrabold tracking-tight mb-2">باقات <span class="text-[#4ADE80]">متابعة الأطفال</span></h2>
      <p class="text-sm md:text-base font-semibold text-green-100/90">بنذاكر مع طفلك ونتابع واجبه يوميًا — شات أو مكالمة أو فيديو</p>
      <div class="inline-flex items-center gap-2 mt-4 bg-white/15 border border-white/20 px-4 py-2 rounded-full text-sm font-bold"><i class="fas fa-gift text-[#4ADE80]"></i> جرّب مجانًا ${C.trialHours} ساعة قبل ما تدفع</div>
    </div>`;
  }

  function stageTabs() {
    return `<div class="flex justify-center gap-2 mb-6">${Object.entries(C.stages).map(([k, s]) =>
      `<button type="button" onclick="PKGUI.setStage('${k}')" class="px-5 py-3 rounded-2xl font-bold text-sm transition ${S.stage === k ? 'bg-[#1A3C34] text-white shadow-lg' : 'bg-white text-[#1A3C34] border border-gray-200 hover:bg-green-50'}">${s.name}</button>`).join('')}</div>`;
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
        <ul class="space-y-2 mb-5 flex-1">${p.features.map((f) => `<li class="text-sm font-semibold text-gray-600 flex gap-2"><i class="fas fa-check text-[#4ADE80] mt-1"></i><span>${esc(f)}</span></li>`).join('')}</ul>
        <button type="button" onclick="PKGUI.choose('${p.id}', true)" class="w-full bg-[#1A3C34] text-white py-3 rounded-2xl font-bold hover:bg-[#142E28] transition mb-2"><i class="fas fa-gift ml-1"></i> ابدأ تجربة مجانية</button>
        <p class="text-[11px] text-gray-400 font-semibold text-center mb-2">${esc(p.trial)}</p>
        <button type="button" onclick="PKGUI.choose('${p.id}', false)" class="w-full bg-white text-[#1A3C34] border border-[#1A3C34] py-3 rounded-2xl font-bold hover:bg-green-50 transition">اشترك الآن</button>
      </div>`).join('')}</div>
    <p class="text-center text-xs text-gray-400 font-semibold mt-6 leading-relaxed"><i class="fas fa-shield-heart ml-1"></i> ${esc(C.safety)}</p>`;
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
        <div><label class="block text-sm font-bold mb-1.5">اسم الطفل</label><input data-k="childName" value="${esc(f.childName)}" class="${inp}" placeholder="الاسم الأول"></div>
        <div><label class="block text-sm font-bold mb-1.5">الصف الدراسي</label><select data-k="grade" class="${inp}"><option value="">اختر الصف</option>${st.grades.map(([k, n]) => `<option value="${k}" ${f.grade === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div><label class="block text-sm font-bold mb-1.5">الأيام المناسبة</label><div class="flex flex-wrap gap-2">${C.days.map(([k, n]) => `<button type="button" onclick="PKGUI.toggleDay('${k}')" class="px-4 py-2 rounded-xl text-sm font-bold border transition ${f.days.includes(k) ? 'bg-[#1A3C34] text-white border-[#1A3C34]' : 'bg-white text-gray-600 border-gray-200'}">${n}</button>`).join('')}</div></div>
        <div><label class="block text-sm font-bold mb-1.5">الفترة المناسبة</label><div class="grid grid-cols-2 gap-2">${C.slots.map(([k, n]) => `<button type="button" onclick="PKGUI.setSlot('${k}')" class="py-3 rounded-xl text-sm font-bold border transition ${f.slot === k ? 'bg-[#1A3C34] text-white border-[#1A3C34]' : 'bg-white text-gray-600 border-gray-200'}">${n}</button>`).join('')}</div><p class="text-[11px] text-gray-400 font-semibold mt-1.5">هنأكد معاك الميعاد النهائي على واتساب.</p></div>
        <div><label class="block text-sm font-bold mb-1.5">ملاحظات (اختياري)</label><textarea data-k="notes" rows="2" class="${inp}" placeholder="المواد اللي محتاجة تركيز، مستوى الطفل...">${esc(f.notes)}</textarea></div>
        ${needSafe ? `<label class="flex gap-3 items-start text-xs font-bold text-gray-600 leading-relaxed bg-green-50 rounded-xl p-3"><input type="checkbox" data-k="safe" ${f.safe ? 'checked' : ''} class="mt-1 accent-[#1A3C34]"> <span>${esc(C.safety)} وأوافق على ذلك.</span></label>` : ''}
        ${S.err ? `<div class="bg-red-50 border border-red-200 text-red-600 text-sm font-bold rounded-xl px-4 py-3 leading-relaxed">${esc(S.err)}${S.errWa ? `<a href="${esc(S.errWa)}" target="_blank" class="block mt-2 text-[#1A3C34] underline">ابعت الطلب على واتساب مباشرة</a>` : ''}</div>` : ''}
        <button type="button" onclick="PKGUI.submit()" ${S.busy ? 'disabled' : ''} class="w-full bg-[#1A3C34] text-white py-4 rounded-2xl font-bold shadow-lg hover:bg-[#142E28] transition disabled:opacity-60">${S.busy ? 'جاري الإرسال...' : (S.trial ? 'ابعت طلب التجربة المجانية' : 'ابعت طلب الاشتراك')}</button>
      </div></div>`;
  }

  function done() {
    const d = S.done, p = pkgOf(d.packageId);
    const msg = `${d.isTrial ? 'طلب تجربة مجانية' : 'طلب اشتراك'} — ${p.name}\nكود الطلب: ${d.code}\nولي الأمر: ${d.parentName}\nالطفل: ${d.childName}\nالمرحلة: ${C.stages[d.stage].name}`;
    return `<div class="max-w-xl mx-auto bg-white rounded-[28px] shadow-xl border border-gray-100 p-6 md:p-8 text-center animate-fade-in">
      <div class="w-20 h-20 mx-auto rounded-full bg-green-50 text-[#1A3C34] flex items-center justify-center text-3xl mb-4"><i class="fas fa-check"></i></div>
      <h3 class="text-xl font-extrabold text-[#1A3C34] mb-1">وصلنا طلبك!</h3>
      <p class="text-sm text-gray-500 font-semibold mb-4">كود الطلب: <b class="text-[#1A3C34] tracking-widest" dir="ltr">${esc(d.code)}</b></p>
      ${d.isTrial ? `<p class="text-sm font-bold text-gray-600 leading-relaxed mb-5">هنكلمك على واتساب خلال ساعات نحدد ميعاد بداية التجربة (${C.trialHours} ساعة مجانًا). اضغط الزر عشان تسرّع الرد 👇</p>`
      : `<div class="text-right bg-green-50 rounded-2xl p-4 mb-5 text-sm font-bold text-gray-700 leading-loose">
          <p>المبلغ المطلوب: <b class="text-[#1A3C34]">${d.price} جنيه</b></p>
          <p>InstaPay / محفظة: <b dir="ltr" class="text-[#1A3C34]">${C.payment.instapay}</b> <button type="button" onclick="PKGUI.copy('${C.payment.instapay}')" class="text-xs bg-white border border-gray-200 rounded-lg px-2 py-1 mr-1"><i class="fas fa-copy"></i> نسخ</button></p>
          <p class="text-xs text-gray-500 font-semibold mt-1">${esc(C.payment.note)}</p></div>`}
      <a href="${esc(waLink(msg))}" target="_blank" class="flex items-center justify-center gap-2 w-full bg-[#25D366] text-white py-4 rounded-2xl font-bold shadow-lg"><i class="fab fa-whatsapp text-xl"></i> ${d.isTrial ? 'كلمنا على واتساب' : 'ابعت إيصال التحويل على واتساب'}</a>
      <button type="button" onclick="PKGUI.reset()" class="mt-4 text-sm font-bold text-gray-400 hover:text-[#1A3C34]">طلب جديد</button></div>`;
  }

  function body() {
    if (S.step === 'done') return done();
    if (S.step === 'form') return form();
    return stageTabs() + cards();
  }
  function mount() {
    const root = document.getElementById('pkgRoot'); if (!root) return;
    root.innerHTML = body();
    root.querySelectorAll('[data-k]').forEach((el) => {
      const k = el.dataset.k, ev = el.type === 'checkbox' ? 'change' : 'input';
      el.addEventListener(ev, () => { S.f[k] = el.type === 'checkbox' ? el.checked : el.value; });
    });
  }
  const rerender = (scroll) => { mount(); if (scroll) { const r = document.getElementById('pkgRoot'); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };

  async function submit() {
    const f = S.f, p = pkgOf(S.pkg), P = window.__pkg;
    const phone = normPhone(f.phone);
    S.err = ''; S.errWa = '';
    if (f.parentName.trim().length < 2) S.err = 'اكتب اسم ولي الأمر.';
    else if (!/^01[0-9]{9}$/.test(phone)) S.err = 'رقم الموبايل غير صحيح (لازم 11 رقم يبدأ بـ 01).';
    else if (f.childName.trim().length < 2) S.err = 'اكتب اسم الطفل.';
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
    const fallbackMsg = `${S.trial ? 'طلب تجربة مجانية' : 'طلب اشتراك'} — ${p.name}\nولي الأمر: ${data.parentName}\nالموبايل: ${phone}\nالطفل: ${data.childName}\nالصف: ${f.grade}`;
    try {
      if (!P || !P.db) throw new Error('not-ready');
      const { doc, collection, writeBatch, serverTimestamp, signInAnonymously } = P.fs;
      if (!P.auth.currentUser) await signInAnonymously(P.auth);
      const uid = P.auth.currentUser.uid;
      const ref = doc(collection(P.db, 'packageRequests'));
      const batch = writeBatch(P.db);
      if (S.trial) batch.set(doc(P.db, 'packageTrials', phone), { phone, uid, createdAt: serverTimestamp() });
      batch.set(ref, { ...data, uid, createdAt: serverTimestamp() });
      await batch.commit();
      S.done = { ...data, code: ref.id.slice(0, 6).toUpperCase() };
      S.step = 'done'; S.busy = false; rerender(true);
    } catch (e) {
      S.busy = false;
      const denied = e && (e.code === 'permission-denied');
      S.err = (denied && S.trial) ? 'الرقم ده استخدم التجربة المجانية قبل كده. تقدر تشترك مباشرة، أو كلمنا على واتساب.' : 'حصلت مشكلة في إرسال الطلب. ابعته لنا على واتساب مباشرة.';
      S.errWa = waLink(fallbackMsg);
      rerender();
    }
  }

  window.PKGUI = {
    render() { queueMicrotask(mount); return '<section class="container mx-auto px-5 max-w-5xl mb-12 animate-fade-in"><div id="pkgRoot"></div></section><div id="dynamicSearchResults"></div><div id="subjectsArea"></div>'; },
    head, setStage(k) { S.stage = k; S.f.grade = ''; rerender(); },
    choose(id, trial) { S.pkg = id; S.trial = trial; S.step = 'form'; S.err = ''; rerender(true); },
    back() { S.step = 'list'; S.err = ''; rerender(); },
    setTrial(t) { S.trial = t; S.err = ''; rerender(); },
    toggleDay(k) { const d = S.f.days; const i = d.indexOf(k); i < 0 ? d.push(k) : d.splice(i, 1); rerender(); },
    setSlot(k) { S.f.slot = k; rerender(); },
    reset() { S.step = 'list'; S.done = null; S.f = { parentName: '', phone: '', childName: '', grade: '', days: [], slot: '', notes: '', safe: false }; rerender(true); },
    copy(t) { try { navigator.clipboard.writeText(t); } catch (e) {} },
    submit
  };
})();
