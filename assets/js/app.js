/*
 * app.js — شاشة اختيار القالب ثم محرّر البطاقة
 * التدفّق: اختر القالب وإعداداته ← أنشئ البطاقة ← حرّر نصوصها فوقها مباشرة.
 */
(() => {
  'use strict';

  const $ = (sel) => document.querySelector(sel);

  const el = {
    start: $('#start'),
    editor: $('#editor'),
    occasionSelect: $('#occasionSelect'),
    variants: $('#variants'),
    newTemplate: $('#newTemplate'),
    templateNote: $('#templateNote'),
    thumb: $('#thumb'),
    startBtn: $('#startBtn'),
    savedFab: $('#savedFab'),
    savedCount: $('#savedCount'),
    savedPop: $('#savedPop'),
    savedClose: $('#savedClose'),
    savedList: $('#savedList'),
    savedHint: $('#savedHint'),
    savedEmpty: $('#savedEmpty'),
    savedExport: $('#savedExport'),
    savedImport: $('#savedImport'),
    back: $('#back'),
    editorTitle: $('#editorTitle'),
    canvas: $('#card'),
    wrap: $('#cardWrap'),
    overlay: $('#overlay'),
    sizes: $('#sizes'),
    pattern: $('#pattern'),
    motif: $('#motif'),
    photo: $('#photo'),
    photoClear: $('#photoClear'),
    addBox: $('#addBox'),
    reset: $('#reset'),
    saveName: $('#saveName'),
    saveTemplate: $('#saveTemplate'),
    saveCopy: $('#saveCopy'),
    saveState: $('#saveState'),
    download: $('#download'),
    copyImage: $('#copyImage'),
    copyLink: $('#copyLink'),
    toast: $('#toast'),
    dims: $('#dims'),
    themes: $('#themes'),
    themeNote: $('#themeNote'),
    toolbar: $('#toolbar'),
    tbLabel: $('#tbLabel'),
    tbFont: $('#tbFont'),
    tbFontDelete: $('#tbFontDelete'),
    fontFile: $('#fontFile'),
    tbBold: $('#tbBold'),
    tbSmaller: $('#tbSmaller'),
    tbBigger: $('#tbBigger'),
    tbTextColor: $('#tbTextColor'),
    tbTextSwatch: $('#tbTextSwatch'),
    tbFillColor: $('#tbFillColor'),
    tbFillSwatch: $('#tbFillSwatch'),
    tbAlign: $('#tbAlign'),
    tbWidth: $('#tbWidth'),
    tbDelete: $('#tbDelete'),
  };

  const LABELS = {
    brand: 'اسم الجهة', title: 'العنوان', blessing: 'الدعاء', sender: 'المُرسِل',
    relation: 'صفة المُهنَّأ', name: 'الاسم', occasion: 'المناسبة', footer: 'التذييل',
    eyebrow: 'الترويسة', divider: 'الفاصل', to: 'كلمة «إلى»', message: 'نص التهنئة',
    signoff: 'الخاتمة', father: 'اسم الوالد', wish: 'الدعاء', verse: 'البيت الشعري', lineage: 'النسب',
    announce: 'نص الإعلان', date: 'التاريخ', intro: 'المقدّمة', bride: 'اسم العروس',
    brideOf: 'نسب العروس', groom: 'اسم العريس', groomOf: 'نسب العريس', and: 'كلمة «على»',
  };

  const STORE_KEY = 'tahniah:v1';
  const MINE_KEY = 'tahniah:mytemplates';

  const state = {
    template: 'bishtNikah',
    theme: TEMPLATES.bishtNikah.theme,
    themeTouched: false,
    size: 'portrait',
    fields: cloneFields('bishtNikah'),
    pattern: true,
    motif: true,
    photo: null,
    photoOpacity: 1,
  };

  let selectedId = null;
  let editingId = null;

  /* ───────────────── التخزين المحلي ───────────────── */

  function readJSON(key) {
    try { return JSON.parse(localStorage.getItem(key)) || null; } catch { return null; }
  }

  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
  }

  /** قوالب المستخدم المحفوظة تُسجَّل مع القوالب المدمجة عند الإقلاع. */
  function loadMyTemplates() {
    const saved = readJSON(MINE_KEY) || {};
    for (const def of Object.values(saved)) registerTemplate(Object.assign({}, def, { group: 'mine' }));
  }

  function readStore() { return readJSON(STORE_KEY) || {}; }

  /**
   * يحفظ الاختيار والإعدادات فقط — لا نصوص البطاقة.
   * تعديلات البطاقة لا تُحفظ تلقائيًا؛ تُحفظ بزرّ «حفظ في المحفوظات».
   */
  function saveStore() {
    const store = readStore();
    Object.assign(store, {
      template: state.template, theme: state.theme, themeTouched: state.themeTouched,
      size: state.size, pattern: state.pattern, motif: state.motif,
    });
    delete store.edits;                       // من نسخة قديمة كانت تحفظ تلقائيًا
    writeJSON(STORE_KEY, store);
  }

  function restoreStore() {
    const store = readStore();
    if (!store.template || !TEMPLATES[store.template]) return false;
    state.template = store.template;
    state.theme = THEMES[store.theme] ? store.theme : TEMPLATES[store.template].theme;
    state.themeTouched = !!store.themeTouched;
    state.size = SIZES[store.size] && !SIZES[store.size].hidden ? store.size : 'portrait';
    state.pattern = store.pattern !== false;
    state.motif = store.motif !== false;
    state.fields = cloneFields(state.template);
    return true;
  }

  /* ───────────────── فروق الصناديق (للحفظ والرابط) ───────────────── */

  function fieldDiffs(templateId, fields) {
    const base = cloneFields(templateId);
    const f = [];
    for (const cur of fields) {
      const orig = base.find((b) => b.id === cur.id);
      if (!orig) { f.push(Object.assign({}, cur)); continue; }
      const d = { id: cur.id };
      let changed = false;
      for (const key of Object.keys(cur)) {
        if (JSON.stringify(cur[key]) !== JSON.stringify(orig[key])) { d[key] = cur[key]; changed = true; }
      }
      if (changed) f.push(d);
    }
    const r = base.filter((b) => !fields.some((x) => x.id === b.id)).map((b) => b.id);
    return { f, r };
  }

  function applyDiffs(templateId, diffs) {
    let fields = cloneFields(templateId);
    if (!diffs) return fields;
    if (Array.isArray(diffs.r)) fields = fields.filter((x) => !diffs.r.includes(x.id));
    for (const d of diffs.f || []) {
      const target = fields.find((x) => x.id === d.id);
      if (target) Object.assign(target, d);
      else fields.push(field(d));
    }
    return fields;
  }

  /* ───────────────── رابط المشاركة ───────────────── */

  function b64encode(str) {
    return btoa(String.fromCharCode(...new TextEncoder().encode(str)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function b64decode(str) {
    const pad = str.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(pad + '='.repeat((4 - (pad.length % 4)) % 4));
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  }

  function serialize() {
    const { f, r } = fieldDiffs(state.template, state.fields);
    const payload = { t: state.template, c: state.theme, s: state.size };
    if (!state.pattern) payload.p = 0;
    if (!state.motif) payload.m = 0;
    if (f.length) payload.f = f;
    if (r.length) payload.r = r;
    return b64encode(JSON.stringify(payload));
  }

  function deserialize(token) {
    let payload;
    try { payload = JSON.parse(b64decode(token)); } catch { return false; }
    if (!payload || !TEMPLATES[payload.t]) return false;
    state.template = payload.t;
    state.theme = THEMES[payload.c] ? payload.c : TEMPLATES[payload.t].theme;
    state.themeTouched = state.theme !== TEMPLATES[payload.t].theme;
    state.size = TEMPLATES[payload.t].size || (SIZES[payload.s] ? payload.s : 'portrait');
    state.pattern = payload.p !== 0;
    state.motif = payload.m !== 0;
    state.fields = applyDiffs(payload.t, { f: payload.f, r: payload.r });
    return true;
  }

  function shareURL() {
    return `${location.origin}${location.pathname}#c=${serialize()}`;
  }

  /**
   * الحفظ المحلي فقط؛ لا نكتب الرابط تلقائيًا كي تبدأ كل زيارة من شاشة
   * الاختيار، ويبقى الرابط ذا المحتوى خاصًّا بمن شاركته معه.
   */
  /** كل تغيير على البطاقة يرفع علم «غير محفوظ»؛ الحفظ بالزرّ وحده. */
  function markDirty() {
    if (!dirty) { dirty = true; renderSaveState(); }
  }

  /* ───────────────── شاشة الاختيار ───────────────── */

  const OCCASIONS = () => GROUPS.filter((g) => g.id !== 'mine' && g.ids.length);

  /** مناسبة القالب، و«المحفوظات» ليست مناسبة فنُبقي المختارة كما هي. */
  function occasionOf(id) {
    const g = groupOf(id);
    return g === 'mine' ? currentGroup : g;
  }

  let currentGroup = groupOf(state.template);

  /** المناسبات فقط في القائمة المنسدلة؛ النماذج تُعرض تحتها. */
  function buildOccasionSelect() {
    el.occasionSelect.innerHTML = '';
    for (const g of OCCASIONS()) {
      const opt = document.createElement('option');
      opt.value = g.id;
      opt.textContent = g.ids.length > 1 ? `${g.label} — ${g.ids.length} نماذج` : g.label;
      el.occasionSelect.appendChild(opt);
    }
    const list = OCCASIONS();
    if (!list.some((g) => g.id === currentGroup)) currentGroup = list[0].id;
    el.occasionSelect.value = currentGroup;
  }

  /** لوحة مؤقتة تُرسم عليها البطاقة بحجمها ثم تُصغَّر إلى مربّع النموذج. */
  const miniCanvas = document.createElement('canvas');

  function miniState(id) {
    const tpl = TEMPLATES[id];
    return {
      template: id,
      theme: state.themeTouched && !tpl.image ? state.theme : tpl.theme,
      size: tpl.size || state.size,
      fields: cloneFields(id),
      pattern: state.pattern, motif: state.motif, photo: null,
    };
  }

  function buildVariants() {
    const saved = readJSON(MINE_KEY) || {};
    el.variants.innerHTML = '';
    for (const id of groupById(currentGroup).ids) {
      if (TEMPLATES[id]) el.variants.appendChild(variantCard(id, saved));
    }
    buildSaved(saved);
    paintVariants();
  }

  /** «المحفوظات»: لوحة خلف أيقونة الزاوية، خارج قائمة المناسبات. */
  function buildSaved(saved) {
    const ids = groupById('mine').ids.filter((id) => TEMPLATES[id]);
    el.savedList.innerHTML = '';
    el.savedCount.textContent = ids.length;
    el.savedCount.hidden = !ids.length;       // الأيقونة باقية ليبقى «استيراد» في المتناول
    el.savedHint.hidden = !ids.length;
    el.savedEmpty.hidden = !!ids.length;
    el.savedExport.hidden = !ids.length;
    for (const id of ids) {
      const card = variantCard(id, saved);
      const kill = document.createElement('span');
      kill.className = 'variant__kill';
      kill.textContent = '✕';
      kill.title = 'حذف من المحفوظات';
      kill.setAttribute('role', 'button');
      kill.setAttribute('tabindex', '0');
      kill.addEventListener('click', (e) => {
        e.stopPropagation();
        if (confirm(`حذف «${TEMPLATES[id].label}» من المحفوظات؟`)) deleteMyTemplate(id);
      });
      card.appendChild(kill);
      el.savedList.appendChild(card);
    }
  }

  /**
   * المحفوظات تعيش في `localStorage` الجهاز نفسه، فلا تنتقل بين الحاسب
   * والجوال. هذان الزرّان ينقلانها ملفًّا، بلا خادم ولا حساب.
   */
  function exportSaved() {
    const saved = readJSON(MINE_KEY) || {};
    const ids = Object.keys(saved);
    if (!ids.length) { toast('لا توجد بطاقات محفوظة'); return; }
    const blob = new Blob([JSON.stringify({ app: 'tahniah', v: 1, templates: saved }, null, 1)],
      { type: 'application/json' });
    const href = URL.createObjectURL(blob);
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const a = document.createElement('a');
    a.href = href;
    a.download = `tahniah-saved-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 4000);
    toast(`صُدِّرت ${ids.length} بطاقة — افتح الملف على الجهاز الآخر بزرّ «استيراد»`);
  }

  /** بطاقة سليمة شكلًا: لها اسم وصناديق نصّ. */
  const validDef = (d) => !!d && typeof d === 'object' && typeof d.label === 'string'
    && Array.isArray(d.fields) && d.fields.length > 0;

  function importSaved(file) {
    if (!file) return;
    file.text().then((text) => {
      let data;
      try { data = JSON.parse(text); } catch { toast('الملف غير صالح'); return; }
      const incoming = data && data.templates && typeof data.templates === 'object' ? data.templates : data;
      const defs = Object.values(incoming || {}).filter(validDef);
      if (!defs.length) { toast('لا توجد بطاقات في هذا الملف'); return; }
      const saved = readJSON(MINE_KEY) || {};
      let added = 0;
      for (const def of defs) {
        const id = !def.id || saved[def.id] ? `my-${Date.now().toString(36)}${added}` : def.id;
        saved[id] = Object.assign({}, def, { id, group: 'mine' });
        added++;
      }
      if (!writeJSON(MINE_KEY, saved)) {
        toast('مساحة المتصفّح ممتلئة — احذف بطاقة ثم أعد المحاولة');
        return;
      }
      for (const def of Object.values(saved)) registerTemplate(Object.assign({}, def, { group: 'mine' }));
      buildVariants();
      CardRenderer.preload(paintVariants);
      toast(`أُضيفت ${added} بطاقة إلى المحفوظات`);
    }).catch(() => toast('تعذّر قراءة الملف'));
  }

  function openSaved() {
    el.savedPop.hidden = false;
    el.savedFab.setAttribute('aria-expanded', 'true');
    paintVariants();
  }

  function closeSaved() {
    el.savedPop.hidden = true;
    el.savedFab.setAttribute('aria-expanded', 'false');
  }

  /** بطاقة نموذج داخل معرض: مصغّرة واسم ووسم. */
  function variantCard(id, saved) {
      const tpl = TEMPLATES[id];
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'variant';
      card.dataset.id = id;
      card.setAttribute('aria-pressed', String(id === state.template));

      const cv = document.createElement('canvas');
      cv.className = 'variant__thumb';
      card.appendChild(cv);

      const name = document.createElement('span');
      name.className = 'variant__name';
      name.textContent = tpl.label;
      card.appendChild(name);

      if (saved[id] || tpl.image) {
        const tag = document.createElement('span');
        tag.className = 'variant__tag';
        tag.textContent = saved[id] ? 'محفوظة' : 'خلفية جاهزة';
        card.appendChild(tag);
      }

      card.addEventListener('click', () => {
        const fromSaved = card.parentElement === el.savedList;
        if (fromSaved) {
          if (!el.editor.hidden && dirty
              && !confirm('لديك تعديلات غير محفوظة على البطاقة المفتوحة. فتح المحفوظة يفقدها — أتريد المتابعة؟')) return;
          closeSaved();
          selectTemplate(id);
          syncControls();
          paintVariants();
          drawThumb();
          saveStore();
          showView('editor');
          return;
        }
        if (state.template === id) { showView('editor'); return; }
        selectTemplate(id);
        syncControls();
        paintVariants();
        drawThumb();
        saveStore();
      });
      return card;
  }

  /** يرسم مصغّرات النماذج ويبرز المختار منها. */
  function paintVariants() {
    for (const card of [...el.variants.children, ...el.savedList.children]) {
      const id = card.dataset.id;
      card.setAttribute('aria-pressed', String(id === state.template));
      const cv = card.querySelector('canvas');
      const st = miniState(id);
      const size = SIZES[st.size] || SIZES.portrait;
      CardRenderer.render(miniCanvas, st);
      const w = card.parentElement === el.savedList ? 112 : 150;
      const h = Math.round((w * size.h) / size.w);
      cv.width = w * 2;
      cv.height = h * 2;
      cv.style.width = `${w}px`;
      cv.style.height = `${h}px`;
      const ctx = cv.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(miniCanvas, 0, 0, cv.width, cv.height);
    }
  }

  /** معاينة مصغّرة للقالب المختار بإعداداته الحالية. */
  function drawThumb() {
    const size = SIZES[state.size];
    const width = 300;
    el.thumb.style.width = `${width}px`;
    el.thumb.style.height = `${Math.round((width * size.h) / size.w)}px`;
    CardRenderer.render(el.thumb, state);
    const saved = readJSON(MINE_KEY) || {};
    const tpl = TEMPLATES[state.template];
    el.templateNote.textContent = saved[state.template]
      ? 'بطاقة محفوظة — افتحها، عدّل فيها، ثم احفظ التعديلات.'
      : tpl.image
        ? 'خلفية جاهزة بتنسيق ثابت — تكتب في خاناتها فقط.'
        : 'قالب مرسوم — غيّر ألوانه ونصوصه ثم احفظه في المحفوظات.';
  }

  function showView(name) {
    const editing = name === 'editor';
    el.start.hidden = editing;
    el.editor.hidden = !editing;
    if (editing) {
      el.editorTitle.textContent = TEMPLATES[state.template].label;
      renderSaveState();
      refresh();
    } else {
      if (location.hash) history.replaceState(null, '', location.pathname);
      currentGroup = occasionOf(state.template);
      buildOccasionSelect();
      buildVariants();
      syncControls();
      drawThumb();
    }
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  /* ───────────────── عناصر الإعدادات ───────────────── */

  /**
   * ألوان القالب: تغيّر خلفيّته ولون نصوصه المرتبطة بلون القالب
   * (المسمّاة `ink` و`accent` …). القوالب ذات الصورة الجاهزة لا تتأثّر خلفيتها.
   */
  function buildThemes() {
    el.themes.innerHTML = '';
    for (const t of Object.values(THEMES)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'swatch';
      b.dataset.id = t.id;
      b.title = t.label;
      b.setAttribute('aria-label', `لون ${t.label}`);
      b.style.setProperty('--sw-bg', t.bg1);
      b.style.setProperty('--sw-accent', t.accent);
      b.addEventListener('click', () => {
        state.theme = t.id;
        state.themeTouched = true;
        syncControls();
        renderToolbar();
        scheduleDraw();
        drawThumb();
        saveStore();
        markDirty();
      });
      el.themes.appendChild(b);
    }
  }

  function buildSizes() {
    el.sizes.innerHTML = '';
    for (const s of Object.values(SIZES)) {
      if (s.hidden) continue;               // مقاسات القوالب الثابتة لا تُختار يدويًا
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip chip--sm';
      b.dataset.id = s.id;
      b.textContent = s.label;
      b.addEventListener('click', () => {
        state.size = s.id;
        syncControls();
        drawThumb();
        saveStore();
      });
      el.sizes.appendChild(b);
    }
  }

  function syncControls() {
    const tpl = TEMPLATES[state.template];
    const locked = !!tpl.size;
    const hasImage = !!tpl.image;            // القوالب ذات الخلفية الجاهزة لا نقشة لها
    el.pattern.disabled = hasImage;
    el.motif.disabled = hasImage;
    el.themeNote.hidden = !hasImage;
    for (const b of el.themes.children) b.setAttribute('aria-pressed', String(b.dataset.id === state.theme));
    for (const b of el.sizes.children) {
      b.setAttribute('aria-pressed', String(b.dataset.id === state.size));
      b.disabled = locked;
    }
    el.sizes.title = locked ? 'هذا القالب بخلفية جاهزة، ومقاسه ثابت' : '';
    el.pattern.checked = state.pattern;
    el.motif.checked = state.motif;
    el.photoClear.hidden = !state.photo;
    document.documentElement.style.setProperty('--card-accent', THEMES[state.theme].accent);
  }

  function selectTemplate(id) {
    state.template = id;
    state.fields = cloneFields(id);           // القالب يُفتح كما هو، بلا تعديلات سابقة
    dirty = false;
    if (!state.themeTouched) state.theme = TEMPLATES[id].theme;
    if (TEMPLATES[id].size) state.size = TEMPLATES[id].size;   // خلفية جاهزة بمقاس ثابت
    else if (SIZES[state.size] && SIZES[state.size].hidden) state.size = 'portrait';
    selectedId = null;
    editingId = null;
  }

  /* ───────────────── المحرّر: الرسم ───────────────── */

  let pending = false;

  function draw() {
    pending = false;
    const d = CardRenderer.render(el.canvas, state, { skipField: editingId });
    el.canvas.style.aspectRatio = `${d.width} / ${d.height}`;
    el.dims.textContent = `${d.width}×${d.height}`;
    placeBoxes();
  }

  function scheduleDraw() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(draw);
  }

  function dims() { return SIZES[state.size]; }

  function scale() { return el.canvas.clientWidth / dims().w || 1; }

  function refresh() {
    syncControls();
    buildBoxes();
    renderToolbar();
    scheduleDraw();
    ensureFonts();
  }

  /**
   * خطوط جوجل تُحمَّل عند أول استعمال، واللوحة قد تكون رُسمت قبل وصولها.
   * نطلب خطوط الصناديق الحالية ثم نعيد الرسم كي تظهر بخطّها الصحيح.
   */
  function ensureFonts() {
    if (!document.fonts || !document.fonts.load) return;
    const W = dims().w;
    const jobs = state.fields
      .filter((f) => f.type === 'text')
      .map((f) => document.fonts.load(CardRenderer.fontString(f, W), `${f.text || ''}تهنئة`).catch(() => {}));
    if (jobs.length) Promise.all(jobs).then(() => { scheduleDraw(); placeBoxes(); });
  }

  /* ───────────────── المحرّر: الصناديق ───────────────── */

  function buildBoxes() {
    el.overlay.innerHTML = '';
    for (const f of state.fields) el.overlay.appendChild(makeBox(f));
    placeBoxes();
  }

  let plaintextSupport;
  function supportsPlaintext() {
    if (plaintextSupport === undefined) {
      const probe = document.createElement('div');
      probe.contentEditable = 'plaintext-only';
      plaintextSupport = probe.contentEditable === 'plaintext-only';
    }
    return plaintextSupport;
  }

  function makeBox(f) {
    const box = document.createElement('div');
    box.className = `fbox fbox--${f.type}`;
    box.dataset.id = f.id;

    const grip = document.createElement('button');
    grip.type = 'button';
    grip.className = 'fbox__grip';
    grip.title = 'اسحب لتحريك الصندوق';
    grip.setAttribute('aria-label', `تحريك ${LABELS[f.id] || 'الصندوق'}`);
    grip.addEventListener('pointerdown', (e) => startDrag(e, f));
    box.appendChild(grip);

    const kill = document.createElement('button');
    kill.type = 'button';
    kill.className = 'fbox__kill';
    kill.title = 'حذف هذا الصندوق';
    kill.setAttribute('aria-label', `حذف ${LABELS[f.id] || 'الصندوق'}`);
    kill.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); });
    kill.addEventListener('click', (e) => { e.stopPropagation(); removeField(f.id); });
    box.appendChild(kill);

    if (f.type === 'text') {
      const text = document.createElement('div');
      text.className = 'fbox__text';
      text.contentEditable = supportsPlaintext() ? 'plaintext-only' : 'true';
      text.spellcheck = false;
      text.dir = 'rtl';
      text.dataset.ph = f.placeholder || 'اكتب هنا';
      text.textContent = f.text || '';
      text.addEventListener('input', () => { f.text = text.innerText.replace(/\n$/, ''); scheduleDraw(); markDirty(); });
      text.addEventListener('focus', () => {
        editingId = f.id;
        select(f.id);
        // النص الافتراضي للقالب يُحدَّد بالكامل عند أول ضغطة، فتكتب فوقه مباشرة
        const original = (TEMPLATES[state.template].fields.find((x) => x.id === f.id) || {}).text;
        if (original && f.text === original) {
          const sel = window.getSelection();
          if (sel) { sel.removeAllRanges(); const r = document.createRange(); r.selectNodeContents(text); sel.addRange(r); }
        }
        scheduleDraw();
      });
      text.addEventListener('blur', () => { if (editingId === f.id) editingId = null; scheduleDraw(); });
      text.addEventListener('paste', (e) => {
        e.preventDefault();
        const plain = (e.clipboardData || window.clipboardData).getData('text');
        document.execCommand('insertText', false, plain);
      });
      box.appendChild(text);
    } else {
      box.tabIndex = 0;
      box.addEventListener('click', () => select(f.id));
    }
    return box;
  }

  /** يضع كل صندوق فوق موضعه على اللوحة بنفس إحداثيات الرسم. */
  function geo() {
    const { w: W, h: H } = dims();
    return CardRenderer.geometry(W, H, TEMPLATES[state.template].absolute);
  }

  function placeBoxes() {
    const { w: W, h: H } = dims();
    const g = geo();
    const k = scale();
    el.overlay.style.width = `${W * k}px`;
    el.overlay.style.height = `${H * k}px`;
    for (const box of el.overlay.children) {
      const f = state.fields.find((x) => x.id === box.dataset.id);
      if (!f) continue;
      const at = g.toPx(f);
      box.style.left = `${(at.x - (f.w / 100) * W / 2) * k}px`;
      box.style.top = `${at.y * k}px`;
      box.style.width = `${(f.w / 100) * W * k}px`;
      box.classList.toggle('is-selected', f.id === selectedId);
      const text = box.querySelector('.fbox__text');
      if (!text) { box.style.height = `${Math.max(14, 0.02 * W * k)}px`; continue; }
      text.style.font = CardRenderer.fontString(f, W * k);
      text.style.lineHeight = String(f.line || 1.6);
      text.style.textAlign = f.align || 'center';
      text.style.color = f.id === editingId
        ? CardRenderer.resolveColor(THEMES[state.theme], f.color)
        : 'transparent';
      if (text.innerText.replace(/\n$/, '') !== (f.text || '')) text.textContent = f.text || '';
    }
  }

  function select(id) {
    selectedId = id;
    placeBoxes();
    renderToolbar();
  }

  function selectedField() {
    return state.fields.find((f) => f.id === selectedId) || null;
  }

  function startDrag(e, f) {
    e.preventDefault();
    select(f.id);
    const { w: W, h: H } = dims();
    const g = geo();
    const k = scale();
    const start = g.toPx(f);
    const ox = e.clientX;
    const oy = e.clientY;
    e.target.setPointerCapture(e.pointerId);

    const move = (ev) => {
      const px = Math.min(W, Math.max(0, start.x + (ev.clientX - ox) / k));
      const py = Math.min(H, Math.max(0, start.y + (ev.clientY - oy) / k));
      const v = g.fromPx(px, py);
      f.x = Math.round(v.x * 10) / 10;
      f.y = Math.round(v.y * 10) / 10;
      scheduleDraw();
    };
    const up = () => {
      e.target.removeEventListener('pointermove', move);
      e.target.removeEventListener('pointerup', up);
      markDirty();
    };
    e.target.addEventListener('pointermove', move);
    e.target.addEventListener('pointerup', up);
  }

  /* ───────────────── لوحة الألوان (على طريقة إكسل) ───────────────── */

  /** الألوان الأساسية في الصف الأعلى، وتحتها درجات أفتح ثم أغمق. */
  const PALETTE_BASE = ['#ffffff', '#000000', '#e7e6e6', '#44546a', '#4472c4', '#ed7d31', '#a5a5a5', '#ffc000', '#5b9bd5', '#70ad47'];
  const PALETTE_STANDARD = ['#c00000', '#ff0000', '#ffc000', '#ffff00', '#92d050', '#00b050', '#00b0f0', '#0070c0', '#002060', '#7030a0'];
  const PALETTE_STEPS = [0.8, 0.6, 0.4, -0.25, -0.5];

  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
  }

  function rgbToHex(r, g, b) {
    return `#${[r, g, b].map((n) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, '0')).join('')}`;
  }

  /** t موجب = تفتيح نحو الأبيض، سالب = تغميق نحو الأسود. */
  function shade(hex, t) {
    const [r, g, b] = hexToRgb(hex);
    return t >= 0
      ? rgbToHex(r + (255 - r) * t, g + (255 - g) * t, b + (255 - b) * t)
      : rgbToHex(r * (1 + t), g * (1 + t), b * (1 + t));
  }

  /** عمود كل لون: درجاته من الأفتح للأغمق (الأبيض والأسود بالعكس). */
  function paletteColumn(base) {
    if (base === '#ffffff') return [-0.05, -0.15, -0.25, -0.35, -0.5].map((t) => shade(base, t));
    if (base === '#000000') return [0.5, 0.35, 0.25, 0.15, 0.05].map((t) => shade(base, t));
    return PALETTE_STEPS.map((t) => shade(base, t));
  }

  let paletteEl = null;
  let paletteClose = null;

  function closePalette() {
    if (!paletteEl) return;
    paletteEl.remove();
    paletteEl = null;
    document.removeEventListener('pointerdown', paletteClose, true);
    document.removeEventListener('keydown', onPaletteKey, true);
    window.removeEventListener('resize', closePalette);
    window.removeEventListener('scroll', closePalette, true);
  }

  function onPaletteKey(e) {
    if (e.key === 'Escape') { e.stopPropagation(); closePalette(); }
  }

  /**
   * لوحة ألوان منبثقة: ألوان القالب، ثم شبكة درجات، ثم ألوان أساسية،
   * ثم «بلا لون» و«لون مخصّص» بمنتقي النظام.
   */
  function openPalette(anchor, opts) {
    const open = paletteEl && paletteEl.dataset.owner === anchor.id;
    closePalette();
    if (open) return;

    const theme = THEMES[state.theme];
    const box = document.createElement('div');
    box.className = 'palette';
    box.dataset.owner = anchor.id;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', opts.title || 'اختيار لون');

    const pick = (c) => { opts.onPick(c); closePalette(); };

    const section = (label) => {
      const h = document.createElement('p');
      h.className = 'palette__label';
      h.textContent = label;
      box.appendChild(h);
    };

    const swatch = (color, title, value) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'palette__dot';
      b.style.background = CardRenderer.resolveColor(theme, color);
      b.title = title || color;
      if (value === opts.value) b.classList.add('is-on');
      b.addEventListener('click', () => pick(value === undefined ? color : value));
      return b;
    };

    section('ألوان القالب');
    const themeRow = document.createElement('div');
    themeRow.className = 'palette__row';
    for (const [id, label] of [['ink', 'لون النص'], ['soft', 'باهت'], ['accent', 'مميّز']]) {
      themeRow.appendChild(swatch(id, label, id));
    }
    box.appendChild(themeRow);

    section('درجات الألوان');
    const grid = document.createElement('div');
    grid.className = 'palette__grid';
    for (const base of PALETTE_BASE) grid.appendChild(swatch(base));
    for (let row = 0; row < PALETTE_STEPS.length; row++) {
      for (const base of PALETTE_BASE) grid.appendChild(swatch(paletteColumn(base)[row]));
    }
    box.appendChild(grid);

    section('ألوان أساسية');
    const std = document.createElement('div');
    std.className = 'palette__row palette__row--wide';
    for (const c of PALETTE_STANDARD) std.appendChild(swatch(c));
    box.appendChild(std);

    const foot = document.createElement('div');
    foot.className = 'palette__foot';
    if (opts.allowNone) {
      const none = document.createElement('button');
      none.type = 'button';
      none.className = 'btn btn--ghost btn--sm';
      none.textContent = 'بلا لون';
      none.addEventListener('click', () => pick(null));
      foot.appendChild(none);
    }
    const more = document.createElement('label');
    more.className = 'btn btn--sm palette__more';
    more.textContent = 'لون مخصّص…';
    const input = document.createElement('input');
    input.type = 'color';
    input.value = /^#[0-9a-f]{6}$/i.test(opts.value || '') ? opts.value : CardRenderer.resolveColor(theme, opts.value || 'ink');
    input.addEventListener('input', () => opts.onPick(input.value));
    input.addEventListener('change', () => closePalette());
    more.appendChild(input);
    foot.appendChild(more);
    box.appendChild(foot);

    document.body.appendChild(box);
    const r = anchor.getBoundingClientRect();
    const w = box.offsetWidth;
    const left = Math.min(window.innerWidth - w - 8, Math.max(8, r.right - w));
    const below = r.bottom + 6;
    box.style.left = `${left}px`;
    box.style.top = `${below + box.offsetHeight > window.innerHeight - 8 ? Math.max(8, r.top - box.offsetHeight - 6) : below}px`;

    paletteEl = box;
    paletteClose = (e) => { if (!box.contains(e.target) && e.target !== anchor && !anchor.contains(e.target)) closePalette(); };
    setTimeout(() => {
      document.addEventListener('pointerdown', paletteClose, true);
      document.addEventListener('keydown', onPaletteKey, true);
      window.addEventListener('resize', closePalette);
      window.addEventListener('scroll', closePalette, true);
    }, 0);
  }

  /* ───────────────── المحرّر: شريط التنسيق ───────────────── */

  /* ───────────────── خطوط يضيفها المستخدم من جهازه ───────────────── */

  /*
   * ملف الخطّ لا يُرفع إلى أي خادم: يُقرأ في المتصفّح ويُسجَّل بـ FontFace
   * ويُخزَّن في IndexedDB على الجهاز نفسه. هكذا تعمل الخطوط المرخّصة
   * (مثل خط ثمانية) دون أن ننشر ملفّها مع الموقع، وهو ما تمنعه رخصتها.
   */
  const FONT_STORE = 'tahniah-fonts';

  function fontDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error('no-idb'));
      const req = indexedDB.open(FONT_STORE, 1);
      req.onupgradeneeded = () => req.result.createObjectStore('fonts');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function fontTx(mode, run) {
    return fontDB().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction('fonts', mode);
      const req = run(tx.objectStore('fonts'));
      tx.oncomplete = () => resolve(req && 'result' in req ? req.result : undefined);
      tx.onerror = () => reject(tx.error);
    }));
  }

  /** يسجّل خطًّا في المتصفّح ويضيفه إلى قائمة الخطوط. */
  function registerUserFont(rec) {
    const face = new FontFace(rec.family, rec.buffer, { weight: rec.weight || '100 900' });
    return face.load().then((loaded) => {
      document.fonts.add(loaded);
      // ملف ربطناه بخطّ معروف يكمّل عائلته، فلا يحتاج مدخلًا جديدًا في القائمة
      if (!rec.boundTo) {
        FONTS[rec.id] = { id: rec.id, label: rec.label, user: true, stack: `"${rec.family}", "Tajawal", sans-serif` };
      }
      return rec.id;
    });
  }

  function loadUserFonts() {
    return fontTx('readonly', (store) => store.getAll())
      .then((recs) => Promise.all((recs || []).map((r) => registerUserFont(r).catch(() => null))))
      .then((ids) => {
        if (!ids.filter(Boolean).length) return;
        buildFontSelect();
        scheduleDraw();
      })
      .catch(() => {});
  }

  const slugFont = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '');
  const WEIGHTS = { thin: '100', extralight: '200', light: '300', regular: '400', book: '400', medium: '500', semibold: '600', bold: '700', extrabold: '800', black: '900' };

  /**
   * هل اسم الملف يطابق خطًّا من خطوط الجهاز (ثمانية، أوفيس…)؟
   * عندها نسجّله باسم عائلته الحقيقي أيضًا، فتلتقطه القوالب تلقائيًا.
   */
  function matchDeviceFont(base) {
    const name = slugFont(base);
    let best = null;
    for (const f of Object.values(FONTS)) {
      if (!f.device) continue;
      const probe = slugFont(f.probe);
      if (name.startsWith(probe) && (!best || probe.length > slugFont(best.probe).length)) best = f;
    }
    return best;
  }

  function weightFromName(base) {
    const tail = slugFont(base.split(/[-_ ]/).pop());
    return WEIGHTS[tail] || '400';
  }

  /** يضيف ملف خطّ من جهاز المستخدم ويطبّقه على الصندوق المحدَّد. */
  function addUserFont(file, opts) {
    const quiet = !!(opts && opts.quiet);
    if (!file) return Promise.resolve(null);
    if (!window.FontFace) { toast('متصفّحك لا يدعم إضافة الخطوط'); return Promise.resolve(null); }
    const label = (file.name || 'خطّي').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 40);
    const rec = { id: `user-${Date.now().toString(36)}`, label, family: `tahniah ${label}` };
    const known = matchDeviceFont(label);
    if (known) {                                  // ملف خطّ معروف: نربطه باسم عائلته
      rec.family = known.probe;
      rec.weight = weightFromName(label);
      rec.boundTo = known.id;
    }
    return file.arrayBuffer().then((buffer) => {
      rec.buffer = buffer;
      return registerUserFont(rec)
        .then(() => fontTx('readwrite', (store) => store.put(rec, rec.id)).catch(() => {}))
        .then(() => {
          if (!quiet) {
            buildFontSelect();
            const f = selectedField();
            if (f && f.type === 'text') patch({ font: known ? known.id : rec.id });
            else scheduleDraw();
            toast(known
              ? `جاهز: «${known.label}» صار يعمل على هذا الجهاز`
              : `أُضيف الخط «${label}» على هذا الجهاز`);
          }
          return { label: known ? known.label : label, id: known ? known.id : rec.id };
        });
    }).catch(() => {
      if (!quiet) toast('تعذّر قراءة ملف الخط');
      return null;
    });
  }

  /**
   * عدّة ملفات دفعة واحدة: عائلة خطّ بأوزانها كلها، أو عدّة عائلات.
   * تُضاف واحدًا تلو الآخر ثم تُحدَّث القائمة والرسم مرة واحدة في النهاية.
   */
  function addUserFonts(files) {
    if (!files || !files.length) return;
    if (files.length === 1) { addUserFont(files[0]); return; }
    const names = [];
    let count = 0;
    files
      .reduce((chain, file) => chain.then(() => addUserFont(file, { quiet: true }).then((r) => {
        if (!r) return;
        count++;
        if (!names.includes(r.label)) names.push(r.label);
      })), Promise.resolve())
      .then(() => {
        buildFontSelect();
        renderToolbar();
        ensureFonts();
        scheduleDraw();
        drawThumb();
        if (el.editor.hidden) paintVariants();
        if (!count) { toast('تعذّر قراءة ملفات الخطوط'); return; }
        toast(names.length === 1
          ? `جاهز: «${names[0]}» صار يعمل على هذا الجهاز`
          : `أُضيف ${count} ملفًّا: ${names.join('، ')}`);
      });
  }

  function deleteUserFont(id) {
    const f = FONTS[id];
    if (!f || !f.user) return;
    delete FONTS[id];
    fontTx('readwrite', (store) => store.delete(id)).catch(() => {});
    for (const field of state.fields) if (field.font === id) field.font = 'modern';
    buildFontSelect();
    renderToolbar();
    scheduleDraw();
    markDirty();
    toast(`حُذف الخط «${f.label}»`);
  }

  /**
   * هل الخطّ مثبّت على الجهاز؟ نقيس عرض نصّ به ثم بالخطّ الاحتياطي؛
   * تساوي العرضين يعني أن المتصفّح لم يجده فسقط إلى البديل.
   */
  let probeCtx = null;
  function fontInstalled(name) {
    if (!probeCtx) probeCtx = document.createElement('canvas').getContext('2d');
    const text = 'تهنئة بعقد القران والمولود ١٢٣';
    probeCtx.font = '44px monospace';
    const base = probeCtx.measureText(text).width;
    probeCtx.font = `44px "${name}", monospace`;
    return Math.abs(probeCtx.measureText(text).width - base) > 0.5;
  }

  /** قائمة الخطوط: خطوط الموقع، ثم خطوط أوفيس التي تُؤخذ من الجهاز. */
  function buildFontSelect() {
    const current = el.tbFont.value;
    el.tbFont.innerHTML = '';
    const all = Object.values(FONTS);
    const groups = [
      ['خطوط الموقع', all.filter((f) => !f.device && !f.user)],
      ['خطوط من جهازك', all.filter((f) => f.device)],
      ['خطوط أضفتها', all.filter((f) => f.user)],
    ];
    for (const [label, fonts] of groups) {
      if (!fonts.length) continue;
      const g = document.createElement('optgroup');
      g.label = label;
      for (const f of fonts) {
        const opt = document.createElement('option');
        opt.value = f.id;
        const here = !f.device || fontInstalled(f.probe);
        opt.textContent = here ? f.label : `${f.label} — بديل`;
        opt.title = here ? f.label : 'غير مثبّت على هذا الجهاز، فيُستخدم خط مجاني قريب منه';
        opt.style.fontFamily = f.stack;
        g.appendChild(opt);
      }
      el.tbFont.appendChild(g);
    }
    const add = document.createElement('optgroup');
    add.label = 'إضافة';
    const opt = document.createElement('option');
    opt.value = '__add';
    opt.textContent = '＋ خط من جهازي…';
    add.appendChild(opt);
    el.tbFont.appendChild(add);
    if (current) el.tbFont.value = current;
  }

  function buildToolbarStatics() {
    buildFontSelect();
    el.tbAlign.querySelectorAll('button').forEach((b) => {
      b.addEventListener('click', () => patch({ align: b.dataset.align }));
    });
  }

  function renderToolbar() {
    const f = selectedField();
    el.toolbar.hidden = !f;
    if (!f) return;
    const isText = f.type === 'text';
    el.tbLabel.textContent = LABELS[f.id] || 'صندوق نص';
    for (const node of el.toolbar.querySelectorAll('[data-text-only]')) node.classList.toggle('is-off', !isText);
    el.tbFont.value = f.font;
    el.tbFontDelete.hidden = !(FONTS[f.font] && FONTS[f.font].user);
    el.tbBold.setAttribute('aria-pressed', String(String(f.weight) === '700'));
    el.tbWidth.value = f.w;
    const theme = THEMES[state.theme];
    el.tbTextSwatch.style.background = CardRenderer.resolveColor(theme, f.color);
    el.tbFillSwatch.style.background = f.bg ? CardRenderer.resolveColor(theme, f.bg) : 'transparent';
    el.tbFillSwatch.classList.toggle('btn__swatch--empty', !f.bg);
    el.tbAlign.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.align === f.align)));
  }

  function patch(changes) {
    const f = selectedField();
    if (!f) return;
    Object.assign(f, changes);
    if (changes.font || changes.weight) ensureFonts();
    scheduleDraw();
    renderToolbar();
    markDirty();
  }

  function addBox() {
    let n = 1;
    while (state.fields.some((f) => f.id === `box${n}`)) n++;
    const f = field({ id: `box${n}`, text: '', placeholder: 'نص جديد', y: 50, size: 0.036 });
    state.fields.push(f);
    el.overlay.appendChild(makeBox(f));
    select(f.id);
    scheduleDraw();
    markDirty();
    const node = el.overlay.querySelector(`[data-id="${f.id}"] .fbox__text`);
    if (node) node.focus();
  }

  function deleteBox() {
    const f = selectedField();
    if (f) removeField(f.id);
  }

  function removeField(id) {
    state.fields = state.fields.filter((x) => x.id !== id);
    if (selectedId === id) selectedId = null;
    if (editingId === id) editingId = null;
    buildBoxes();
    renderToolbar();
    scheduleDraw();
    markDirty();
  }

  /* ───────────────── قوالبي ───────────────── */

  const isSaved = (id) => !!(readJSON(MINE_KEY) || {})[id];

  /**
   * حفظ البطاقة في «المحفوظات». إن كانت المفتوحة بطاقةً محفوظة حُدِّثت في
   * مكانها، و`asNew` يحفظها نسخة مستقلة بجانبها.
   */
  function saveCard(asNew) {
    const src = TEMPLATES[state.template];
    const update = isSaved(state.template) && !asNew;
    const typed = (el.saveName.value || '').trim();
    const label = typed || (update ? src.label : `${src.label} (نسختي)`);
    const def = {
      id: update ? state.template : `my-${Date.now().toString(36)}`,
      label,
      eyebrow: src.eyebrow,
      title: src.title,
      image: src.image,
      absolute: src.absolute,
      size: src.size,
      background: src.background,
      motif: src.motif,
      frame: src.frame,
      photoMode: src.photoMode,
      theme: state.theme,
      group: 'mine',
      messages: src.messages,
      fields: state.fields.map((f) => Object.assign({}, f)),
    };
    if (!storeMyTemplate(def)) return;
    registerTemplate(def);
    state.template = def.id;
    el.saveName.value = '';
    el.editorTitle.textContent = label;
    dirty = false;
    renderSaveState();
    drawThumb();
    saveStore();
    buildOccasionSelect();
    buildVariants();
    CardRenderer.preload(paintVariants);
    toast(update
      ? `حُدِّثت «${label}» في المحفوظات`
      : `حُفظت «${label}» في المحفوظات — تجدها في «المحفوظات» بقائمة المناسبة`);
  }

  /** حال الحفظ أسفل المحرّر: اسم الزرّ، ونسخةٌ جديدة، وتنبيه التعديلات. */
  function renderSaveState() {
    const saved = isSaved(state.template);
    el.saveTemplate.textContent = saved ? 'حفظ التعديلات' : 'حفظ في المحفوظات';
    el.saveCopy.hidden = !saved;
    el.saveName.placeholder = saved ? 'تغيير الاسم (اختياري)' : 'اسم البطاقة';
    el.saveState.hidden = !dirty;
    el.saveState.textContent = dirty ? '● تعديلات غير محفوظة' : '';
  }

  /** يحفظ قالب المستخدم ويشرح سبب الفشل إن امتلأت مساحة المتصفّح. */
  function storeMyTemplate(def) {
    const saved = readJSON(MINE_KEY) || {};
    saved[def.id] = def;
    if (writeJSON(MINE_KEY, saved)) return true;
    toast('مساحة المتصفّح ممتلئة — احذف قالبًا من قوالبك ثم أعد المحاولة');
    return false;
  }

  /**
   * الصناديق الأولى لقالب يرفعه المستخدم: فارغة كلها فلا تُرسم على الصورة
   * حتى يكتب فيها، وبهذا لا تصطدم بنصٍّ مكتوب أصلًا على التصميم.
   */
  function starterFields() {
    return [
      field({ id: 'sender', text: '', placeholder: 'نص المُرسِل', y: 30, size: 0.032, w: 78, line: 1.8 }),
      field({ id: 'name', text: '', placeholder: 'الاسم', y: 45, size: 0.05, font: 'thmanyahDisplay', weight: '700', color: 'accent', line: 1.35 }),
      field({ id: 'occasion', text: '', placeholder: 'المناسبة', y: 58, size: 0.032, w: 78, line: 1.7 }),
      field({ id: 'wish', text: '', placeholder: 'الدعاء', y: 68, size: 0.03, w: 78, line: 1.8 }),
    ];
  }

  /** اسم مقروء للقالب المرفوع: اسم الملف إن صلح، وإلا ترقيم تلقائي. */
  function uploadLabel(file) {
    const raw = (file.name || '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim().slice(0, 40);
    if (raw.length >= 3 && !/^\d+$/.test(raw)) return raw;
    const mine = Object.values(readJSON(MINE_KEY) || {}).filter((t) => /^قالبي /.test(t.label || ''));
    return `قالبي ${mine.length + 1}`;
  }

  /** إضافة قالب من صورة يرفعها المستخدم، ثم فتحه للتحرير مباشرة. */
  function addOwnTemplate(file) {
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      const w = Math.min(900, img.naturalWidth);
      const h = Math.max(1, Math.round((img.naturalHeight * w) / img.naturalWidth));
      const cv = document.createElement('canvas');
      cv.width = w;
      cv.height = h;
      cv.getContext('2d').drawImage(img, 0, 0, w, h);
      let data;
      try { data = cv.toDataURL('image/jpeg', 0.85); } catch { toast('تعذّر قراءة الصورة'); return; }
      const ratio = h / w;
      const size = ratio > 1.45 ? 'story' : ratio > 1.1 ? 'portrait' : 'square';
      const label = uploadLabel(file);
      const def = {
        id: `my-${Date.now().toString(36)}`,
        label, eyebrow: '', title: 'تهنئة',
        image: data, absolute: true, size,
        background: 'plain', motif: 'none', frame: false,
        theme: 'ivory', photoMode: 'full', group: 'mine',
        messages: [''], fields: starterFields(),
      };
      if (!storeMyTemplate(def)) return;
      registerTemplate(def);
      selectTemplate(def.id);
      buildOccasionSelect();
      buildVariants();
      CardRenderer.preload(() => { paintVariants(); drawThumb(); if (!el.editor.hidden) scheduleDraw(); });
      showView('editor');
      toast('أُضيف القالب — اسحب الصناديق إلى أماكنها واكتب فيها');
    };
    img.onerror = () => toast('تعذّر فتح الصورة');
    img.src = URL.createObjectURL(file);
  }

  function deleteMyTemplate(id) {
    const saved = readJSON(MINE_KEY) || {};
    if (!saved[id]) return;
    const label = saved[id].label;
    delete saved[id];
    writeJSON(MINE_KEY, saved);
    unregisterTemplate(id);
    if (state.template === id) {
      selectTemplate(groupById(currentGroup).ids[0] || TEMPLATE_ORDER[0]);
      if (!el.editor.hidden) showView('start');
    }
    buildOccasionSelect();
    buildVariants();
    syncControls();
    drawThumb();
    saveStore();
    toast(`حُذفت «${label}» من المحفوظات`);
  }

  /* ───────────────── إجراءات ───────────────── */

  let dirty = false;

  let toastTimer = 0;
  function toast(text) {
    el.toast.textContent = text;
    el.toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('is-visible'), 2600);
  }

  /** اسم ملف لاتيني لتجنّب تشويه بعض المتصفّحات للأسماء العربية. */
  function fileName() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `tahniah-${state.template}-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.png`;
  }

  function downloadPNG() {
    const was = editingId;
    editingId = null;                       // التصدير يرسم كل النصوص على اللوحة
    draw();
    const done = (href, revoke) => {
      const a = document.createElement('a');
      a.download = fileName();
      a.href = href;
      document.body.appendChild(a);
      a.click();
      a.remove();
      if (revoke) setTimeout(() => URL.revokeObjectURL(href), 4000);
      editingId = was;
      scheduleDraw();
      toast('تم تنزيل البطاقة');
    };
    if (el.canvas.toBlob) {
      el.canvas.toBlob((blob) => (blob ? done(URL.createObjectURL(blob), true) : done(el.canvas.toDataURL('image/png'))), 'image/png');
    } else done(el.canvas.toDataURL('image/png'));
  }

  /** نسخ البطاقة صورةً إلى الحافظة؛ أسهل للصق في المحادثات. */
  function copyImage() {
    const was = editingId;
    editingId = null;
    draw();
    if (!el.canvas.toBlob || !navigator.clipboard || !window.ClipboardItem) {
      editingId = was;
      toast('متصفّحك لا يدعم نسخ الصور، استخدم زر التنزيل');
      return;
    }
    el.canvas.toBlob(async (blob) => {
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        toast('تم نسخ الصورة');
      } catch {
        toast('تعذّر النسخ، استخدم زر التنزيل');
      }
      editingId = was;
      scheduleDraw();
    }, 'image/png');
  }

  async function copyLink() {
    const url = shareURL();
    history.replaceState(null, '', url);   // ليطابق شريط العنوان ما نُسخ
    try {
      await navigator.clipboard.writeText(url);
      toast('تم نسخ رابط البطاقة');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand && document.execCommand('copy');
      ta.remove();
      toast(ok ? 'تم نسخ رابط البطاقة' : 'تعذّر النسخ، انسخ الرابط من شريط العنوان');
    }
  }

  function loadPhoto(file) {
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      state.photo = img;
      el.photoClear.hidden = false;
      drawThumb();
      if (!el.editor.hidden) scheduleDraw();
    };
    img.onerror = () => toast('تعذّر فتح الصورة');
    img.src = URL.createObjectURL(file);
  }

  /* ───────────────── التهيئة ───────────────── */

  function bind() {
    el.occasionSelect.addEventListener('change', () => {
      currentGroup = el.occasionSelect.value;
      const first = groupById(currentGroup).ids[0];
      if (first) selectTemplate(first);
      buildVariants();
      syncControls();
      drawThumb();
      saveStore();
    });
    el.newTemplate.addEventListener('change', () => {
      addOwnTemplate(el.newTemplate.files[0]);
      el.newTemplate.value = '';
    });
    el.startBtn.addEventListener('click', () => showView('editor'));
    el.back.addEventListener('click', () => {
      if (dirty && !confirm('لديك تعديلات غير محفوظة على هذه البطاقة. الرجوع يفقدها — أتريد الرجوع؟')) return;
      dirty = false;
      showView('start');
    });
    window.addEventListener('beforeunload', (e) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = '';
    });
    el.savedFab.addEventListener('click', () => (el.savedPop.hidden ? openSaved() : closeSaved()));
    el.savedClose.addEventListener('click', closeSaved);
    el.savedExport.addEventListener('click', exportSaved);
    el.savedImport.addEventListener('change', () => {
      importSaved(el.savedImport.files[0]);
      el.savedImport.value = '';
    });
    document.addEventListener('pointerdown', (e) => {
      if (el.savedPop.hidden) return;
      if (el.savedPop.contains(e.target) || el.savedFab.contains(e.target)) return;
      closeSaved();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSaved(); });

    el.pattern.addEventListener('change', () => { state.pattern = el.pattern.checked; drawThumb(); saveStore(); });
    el.motif.addEventListener('change', () => { state.motif = el.motif.checked; drawThumb(); saveStore(); });
    el.photo.addEventListener('change', () => loadPhoto(el.photo.files[0]));
    el.photoClear.addEventListener('click', () => {
      state.photo = null;
      el.photo.value = '';
      el.photoClear.hidden = true;
      drawThumb();
      if (!el.editor.hidden) scheduleDraw();
    });

    el.addBox.addEventListener('click', addBox);
    el.reset.addEventListener('click', () => { selectTemplate(state.template); refresh(); renderSaveState(); });
    el.saveTemplate.addEventListener('click', () => saveCard(false));
    el.saveCopy.addEventListener('click', () => saveCard(true));
    el.download.addEventListener('click', downloadPNG);
    el.copyImage.addEventListener('click', copyImage);
    el.copyLink.addEventListener('click', copyLink);

    el.tbFont.addEventListener('change', () => {
      if (el.tbFont.value === '__add') {
        const f = selectedField();
        el.tbFont.value = (f && f.font) || 'modern';
        el.fontFile.click();
        return;
      }
      patch({ font: el.tbFont.value });
    });
    el.fontFile.addEventListener('change', () => {
      addUserFonts(Array.from(el.fontFile.files));
      el.fontFile.value = '';
    });
    el.tbFontDelete.addEventListener('click', () => {
      const f = selectedField();
      if (f) deleteUserFont(f.font);
    });
    el.tbBold.addEventListener('click', () => patch({ weight: String(selectedField().weight) === '700' ? '400' : '700' }));
    el.tbBigger.addEventListener('click', () => patch({ size: Math.min(0.2, +(selectedField().size * 1.08).toFixed(4)) }));
    el.tbSmaller.addEventListener('click', () => patch({ size: Math.max(0.012, +(selectedField().size / 1.08).toFixed(4)) }));
    el.tbTextColor.addEventListener('click', () => {
      const f = selectedField();
      if (!f) return;
      openPalette(el.tbTextColor, {
        value: f.color,
        title: 'لون النص',
        onPick: (c) => patch({ color: c }),
      });
    });
    el.tbFillColor.addEventListener('click', () => {
      const f = selectedField();
      if (!f) return;
      openPalette(el.tbFillColor, {
        value: f.bg || null,
        title: 'لون مربّع النص',
        allowNone: true,
        onPick: (c) => patch(c ? { bg: c, pad: f.pad || 0.03, radius: f.radius ?? 0.03 } : { bg: null }),
      });
    });
    el.tbWidth.addEventListener('input', () => patch({ w: +el.tbWidth.value }));
    el.tbDelete.addEventListener('click', deleteBox);

    el.wrap.addEventListener('pointerdown', (e) => {
      if (e.target === el.canvas || e.target === el.overlay) { selectedId = null; placeBoxes(); renderToolbar(); }
    });
    window.addEventListener('resize', placeBoxes);
    if (window.ResizeObserver) new ResizeObserver(placeBoxes).observe(el.canvas);
    window.addEventListener('hashchange', () => {
      const t = new URLSearchParams(location.hash.slice(1)).get('c');
      if (t && deserialize(t)) showView('editor');
    });
  }

  loadMyTemplates();
  const token = new URLSearchParams(location.hash.slice(1)).get('c');
  const fromLink = !!(token && deserialize(token));
  if (!fromLink) restoreStore();
  if (TEMPLATES[state.template].size) state.size = TEMPLATES[state.template].size;
  currentGroup = occasionOf(state.template);
  buildThemes();
  buildSizes();
  buildToolbarStatics();
  bind();
  showView(fromLink ? 'editor' : 'start');

  // الخطوط العربية تصل بعد أول رسمة؛ نعيد الرسم كي تظهر بقياساتها الصحيحة.
  loadUserFonts();
  CardRenderer.preload(() => {
    drawThumb();
    if (el.editor.hidden) paintVariants(); else scheduleDraw();
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      drawThumb();
      if (el.editor.hidden) paintVariants();
      else { scheduleDraw(); placeBoxes(); }
    });
  }
})();
