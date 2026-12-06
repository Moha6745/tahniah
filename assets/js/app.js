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
    templateSelect: $('#templateSelect'),
    templateNote: $('#templateNote'),
    thumb: $('#thumb'),
    startBtn: $('#startBtn'),
    deleteTemplate: $('#deleteTemplate'),
    back: $('#back'),
    editorTitle: $('#editorTitle'),
    canvas: $('#card'),
    wrap: $('#cardWrap'),
    overlay: $('#overlay'),
    themes: $('#themes'),
    sizes: $('#sizes'),
    pattern: $('#pattern'),
    motif: $('#motif'),
    photo: $('#photo'),
    photoClear: $('#photoClear'),
    addBox: $('#addBox'),
    reset: $('#reset'),
    saveName: $('#saveName'),
    saveTemplate: $('#saveTemplate'),
    download: $('#download'),
    copyImage: $('#copyImage'),
    copyLink: $('#copyLink'),
    toast: $('#toast'),
    dims: $('#dims'),
    toolbar: $('#toolbar'),
    tbLabel: $('#tbLabel'),
    tbFont: $('#tbFont'),
    tbBold: $('#tbBold'),
    tbSmaller: $('#tbSmaller'),
    tbBigger: $('#tbBigger'),
    tbColors: $('#tbColors'),
    tbCustom: $('#tbCustom'),
    tbAlign: $('#tbAlign'),
    tbWidth: $('#tbWidth'),
    tbDelete: $('#tbDelete'),
  };

  const LABELS = {
    brand: 'اسم الجهة', title: 'العنوان', blessing: 'الدعاء', sender: 'المُرسِل',
    relation: 'صفة المُهنَّأ', name: 'الاسم', occasion: 'المناسبة', footer: 'التذييل',
    eyebrow: 'الترويسة', divider: 'الفاصل', to: 'كلمة «إلى»', message: 'نص التهنئة',
    signoff: 'الخاتمة', father: 'اسم الوالد', wish: 'الدعاء',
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
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* تصفّح خاص */ }
  }

  /** قوالب المستخدم المحفوظة تُسجَّل مع القوالب المدمجة عند الإقلاع. */
  function loadMyTemplates() {
    const saved = readJSON(MINE_KEY) || {};
    for (const def of Object.values(saved)) registerTemplate(def);
  }

  function readStore() { return readJSON(STORE_KEY) || {}; }

  /** يحفظ تعديلات كل قالب على حدة، فتعود كما تركتها عند اختياره مجددًا. */
  function saveStore() {
    const store = readStore();
    Object.assign(store, {
      template: state.template, theme: state.theme, themeTouched: state.themeTouched,
      size: state.size, pattern: state.pattern, motif: state.motif,
    });
    store.edits = store.edits || {};
    store.edits[state.template] = fieldDiffs(state.template, state.fields);
    writeJSON(STORE_KEY, store);
  }

  function restoreStore() {
    const store = readStore();
    if (!store.template || !TEMPLATES[store.template]) return false;
    state.template = store.template;
    state.theme = THEMES[store.theme] ? store.theme : TEMPLATES[store.template].theme;
    state.themeTouched = !!store.themeTouched;
    state.size = SIZES[store.size] ? store.size : 'portrait';
    state.pattern = store.pattern !== false;
    state.motif = store.motif !== false;
    state.fields = applyDiffs(state.template, (store.edits || {})[state.template]);
    return true;
  }

  function forgetTemplate(id) {
    const store = readStore();
    if (store.edits) delete store.edits[id];
    writeJSON(STORE_KEY, store);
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
  function syncHash() {
    saveStore();
  }

  /* ───────────────── شاشة الاختيار ───────────────── */

  function buildTemplateSelect() {
    el.templateSelect.innerHTML = '';
    const groups = [
      ['قوالبي', MY_TEMPLATE_IDS],
      ['القوالب الجاهزة', READY_TEMPLATE_IDS],
    ];
    for (const [label, ids] of groups) {
      if (!ids.length) continue;
      const g = document.createElement('optgroup');
      g.label = label;
      for (const id of ids) {
        if (!TEMPLATES[id]) continue;
        const opt = document.createElement('option');
        opt.value = id;
        opt.textContent = TEMPLATES[id].label;
        g.appendChild(opt);
      }
      el.templateSelect.appendChild(g);
    }
    el.templateSelect.value = state.template;
  }

  /** معاينة مصغّرة للقالب المختار بإعداداته الحالية. */
  function drawThumb() {
    const size = SIZES[state.size];
    const width = 300;
    el.thumb.style.width = `${width}px`;
    el.thumb.style.height = `${Math.round((width * size.h) / size.w)}px`;
    CardRenderer.render(el.thumb, state);
    const mine = MY_TEMPLATE_IDS.includes(state.template);
    const saved = readJSON(MINE_KEY) || {};
    el.deleteTemplate.hidden = !saved[state.template];
    el.templateNote.textContent = mine
      ? 'من قوالبك — تنسيق ثابت جاهز، تكتب فيه الأسماء فقط.'
      : 'قالب جاهز — يمكنك تعديل نصوصه وحفظه في قوالبك.';
  }

  function showView(name) {
    const editing = name === 'editor';
    el.start.hidden = editing;
    el.editor.hidden = !editing;
    if (editing) {
      el.editorTitle.textContent = TEMPLATES[state.template].label;
      refresh();
    } else {
      if (location.hash) history.replaceState(null, '', location.pathname);
      buildTemplateSelect();
      syncControls();
      drawThumb();
    }
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  /* ───────────────── عناصر الإعدادات ───────────────── */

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
        drawThumb();
        saveStore();
      });
      el.themes.appendChild(b);
    }
  }

  function buildSizes() {
    el.sizes.innerHTML = '';
    for (const s of Object.values(SIZES)) {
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
    for (const b of el.themes.children) b.setAttribute('aria-pressed', String(b.dataset.id === state.theme));
    for (const b of el.sizes.children) {
      b.setAttribute('aria-pressed', String(b.dataset.id === state.size));
      b.disabled = locked;
    }
    el.sizes.title = locked ? 'هذا القالب بخلفية جاهزة، ومقاسه ثابت' : '';
    el.pattern.checked = state.pattern;
    el.motif.checked = state.motif;
    el.photoClear.hidden = !state.photo;
    el.templateSelect.value = state.template;
    document.documentElement.style.setProperty('--card-accent', THEMES[state.theme].accent);
  }

  function selectTemplate(id, fresh) {
    state.template = id;
    if (fresh) forgetTemplate(id);
    state.fields = applyDiffs(id, fresh ? null : (readStore().edits || {})[id]);
    if (!state.themeTouched) state.theme = TEMPLATES[id].theme;
    if (TEMPLATES[id].size) state.size = TEMPLATES[id].size;   // خلفية جاهزة بمقاس ثابت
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
    syncHash();
    scheduleDraw();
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

    if (f.type === 'text') {
      const text = document.createElement('div');
      text.className = 'fbox__text';
      text.contentEditable = supportsPlaintext() ? 'plaintext-only' : 'true';
      text.spellcheck = false;
      text.dir = 'rtl';
      text.dataset.ph = f.placeholder || 'اكتب هنا';
      text.textContent = f.text || '';
      text.addEventListener('input', () => { f.text = text.innerText.replace(/\n$/, ''); scheduleDraw(); syncHash(); });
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
      syncHash();
    };
    e.target.addEventListener('pointermove', move);
    e.target.addEventListener('pointerup', up);
  }

  /* ───────────────── المحرّر: شريط التنسيق ───────────────── */

  function buildToolbarStatics() {
    el.tbFont.innerHTML = '';
    for (const f of Object.values(FONTS)) {
      const opt = document.createElement('option');
      opt.value = f.id;
      opt.textContent = f.label;
      opt.style.fontFamily = f.stack;
      el.tbFont.appendChild(opt);
    }
    el.tbColors.innerHTML = '';
    for (const c of TEXT_COLORS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dot';
      b.dataset.color = c;
      b.title = c === 'ink' ? 'لون النص' : c === 'soft' ? 'لون باهت' : c === 'accent' ? 'لون مميّز' : c;
      b.addEventListener('click', () => patch({ color: c }));
      el.tbColors.appendChild(b);
    }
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
    el.tbBold.setAttribute('aria-pressed', String(String(f.weight) === '700'));
    el.tbWidth.value = f.w;
    const theme = THEMES[state.theme];
    for (const dot of el.tbColors.children) {
      dot.style.background = CardRenderer.resolveColor(theme, dot.dataset.color);
      dot.setAttribute('aria-pressed', String(dot.dataset.color === f.color));
    }
    el.tbAlign.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.align === f.align)));
  }

  function patch(changes) {
    const f = selectedField();
    if (!f) return;
    Object.assign(f, changes);
    scheduleDraw();
    renderToolbar();
    syncHash();
  }

  function addBox() {
    let n = 1;
    while (state.fields.some((f) => f.id === `box${n}`)) n++;
    const f = field({ id: `box${n}`, text: '', placeholder: 'نص جديد', y: 50, size: 0.036 });
    state.fields.push(f);
    el.overlay.appendChild(makeBox(f));
    select(f.id);
    scheduleDraw();
    const node = el.overlay.querySelector(`[data-id="${f.id}"] .fbox__text`);
    if (node) node.focus();
  }

  function deleteBox() {
    const f = selectedField();
    if (!f) return;
    state.fields = state.fields.filter((x) => x.id !== f.id);
    selectedId = null;
    editingId = null;
    buildBoxes();
    renderToolbar();
    scheduleDraw();
    syncHash();
  }

  /* ───────────────── قوالبي ───────────────── */

  function saveAsTemplate() {
    const label = (el.saveName.value || '').trim() || `${TEMPLATES[state.template].label} (نسخة)`;
    const src = TEMPLATES[state.template];
    const def = {
      id: `my-${Date.now().toString(36)}`,
      label,
      eyebrow: src.eyebrow,
      title: src.title,
      background: src.background,
      motif: src.motif,
      frame: src.frame,
      photoMode: src.photoMode,
      theme: state.theme,
      messages: src.messages,
      fields: state.fields.map((f) => Object.assign({}, f)),
    };
    const saved = readJSON(MINE_KEY) || {};
    saved[def.id] = def;
    writeJSON(MINE_KEY, saved);
    registerTemplate(def);
    state.template = def.id;
    el.saveName.value = '';
    el.editorTitle.textContent = label;
    buildTemplateSelect();
    syncHash();
    toast(`حُفظ القالب «${label}» في قوالبك`);
  }

  function deleteMyTemplate() {
    const id = state.template;
    const saved = readJSON(MINE_KEY) || {};
    if (!saved[id]) return;
    const label = saved[id].label;
    delete saved[id];
    writeJSON(MINE_KEY, saved);
    delete TEMPLATES[id];
    const i = MY_TEMPLATE_IDS.indexOf(id);
    if (i > -1) MY_TEMPLATE_IDS.splice(i, 1);
    forgetTemplate(id);
    selectTemplate(MY_TEMPLATE_IDS[0] || READY_TEMPLATE_IDS[0]);
    buildTemplateSelect();
    syncControls();
    drawThumb();
    toast(`حُذف القالب «${label}»`);
  }

  /* ───────────────── إجراءات ───────────────── */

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
    el.templateSelect.addEventListener('change', () => {
      selectTemplate(el.templateSelect.value);
      syncControls();
      drawThumb();
      saveStore();
    });
    el.startBtn.addEventListener('click', () => showView('editor'));
    el.back.addEventListener('click', () => showView('start'));
    el.deleteTemplate.addEventListener('click', deleteMyTemplate);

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
    el.reset.addEventListener('click', () => { selectTemplate(state.template, true); refresh(); });
    el.saveTemplate.addEventListener('click', saveAsTemplate);
    el.download.addEventListener('click', downloadPNG);
    el.copyImage.addEventListener('click', copyImage);
    el.copyLink.addEventListener('click', copyLink);

    el.tbFont.addEventListener('change', () => patch({ font: el.tbFont.value }));
    el.tbBold.addEventListener('click', () => patch({ weight: String(selectedField().weight) === '700' ? '400' : '700' }));
    el.tbBigger.addEventListener('click', () => patch({ size: Math.min(0.2, +(selectedField().size * 1.08).toFixed(4)) }));
    el.tbSmaller.addEventListener('click', () => patch({ size: Math.max(0.012, +(selectedField().size / 1.08).toFixed(4)) }));
    el.tbCustom.addEventListener('input', () => patch({ color: el.tbCustom.value }));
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
  buildThemes();
  buildSizes();
  buildToolbarStatics();
  bind();
  showView(fromLink ? 'editor' : 'start');

  // الخطوط العربية تصل بعد أول رسمة؛ نعيد الرسم كي تظهر بقياساتها الصحيحة.
  CardRenderer.preload(() => { drawThumb(); if (!el.editor.hidden) scheduleDraw(); });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { drawThumb(); if (!el.editor.hidden) { scheduleDraw(); placeBoxes(); } });
  }
})();
