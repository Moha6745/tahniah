/*
 * app.js — محرّر البطاقة
 * الصناديق تُحرَّر فوق البطاقة نفسها: النص يُكتب داخل الصندوق، ويُسحب من مقبضه.
 * اللوحة ترسم كل شيء؛ الصندوق قيد التحرير وحده يعرض نصّه في طبقة HTML فوقها.
 */
(() => {
  'use strict';

  const $ = (sel) => document.querySelector(sel);

  const el = {
    canvas: $('#card'),
    wrap: $('#cardWrap'),
    overlay: $('#overlay'),
    templates: $('#templates'),
    themes: $('#themes'),
    sizes: $('#sizes'),
    pattern: $('#pattern'),
    motif: $('#motif'),
    photo: $('#photo'),
    photoClear: $('#photoClear'),
    addBox: $('#addBox'),
    reset: $('#reset'),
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

  const state = {
    template: 'nikah',
    theme: TEMPLATES.nikah.theme,
    themeTouched: false,
    size: 'portrait',
    fields: cloneFields('nikah'),
    pattern: true,
    motif: true,
    photo: null,
    photoOpacity: 1,
  };

  let selectedId = null;
  let editingId = null;

  /* ───────────────── الرسم ───────────────── */

  let pending = false;

  function draw() {
    pending = false;
    const dims = CardRenderer.render(el.canvas, state, { skipField: editingId });
    el.canvas.style.aspectRatio = `${dims.width} / ${dims.height}`;
    el.dims.textContent = `${dims.width}×${dims.height}`;
    placeBoxes();
  }

  function scheduleDraw() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(draw);
  }

  function dims() {
    return SIZES[state.size];
  }

  /** معامل التحويل بين بكسل التصدير وبكسل الشاشة. */
  function scale() {
    return el.canvas.clientWidth / dims().w || 1;
  }

  /* ───────────────── طبقة الصناديق ───────────────── */

  function buildBoxes() {
    el.overlay.innerHTML = '';
    for (const f of state.fields) el.overlay.appendChild(makeBox(f));
    placeBoxes();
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
      box.addEventListener('click', () => select(f.id));
      box.tabIndex = 0;
    }
    return box;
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

  /** يضع كل صندوق فوق موضعه على اللوحة بنفس إحداثيات الرسم. */
  function placeBoxes() {
    const { w: W, h: H } = dims();
    const g = CardRenderer.geometry(W, H);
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

  /* ───────────────── السحب ───────────────── */

  function startDrag(e, f) {
    e.preventDefault();
    select(f.id);
    const { w: W, h: H } = dims();
    const g = CardRenderer.geometry(W, H);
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

  /* ───────────────── شريط التنسيق ───────────────── */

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

  /** يعدّل الصندوق المحدَّد ثم يعيد الرسم. */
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

  /* ───────────────── الحالة في الرابط ───────────────── */

  function b64encode(str) {
    return btoa(String.fromCharCode(...new TextEncoder().encode(str)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function b64decode(str) {
    const pad = str.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(pad + '='.repeat((4 - (pad.length % 4)) % 4));
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  }

  /** فروق الصناديق عن القالب الأصلي؛ تُستخدم للرابط وللحفظ المحلي. */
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

  /** يبني صناديق القالب ثم يطبّق عليها الفروق المحفوظة. */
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
    state.size = SIZES[payload.s] ? payload.s : 'portrait';
    state.pattern = payload.p !== 0;
    state.motif = payload.m !== 0;
    state.fields = applyDiffs(payload.t, { f: payload.f, r: payload.r });
    return true;
  }

  /* ───────────────── الحفظ المحلي ───────────────── */

  const STORE_KEY = 'tahniah:v1';

  function readStore() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; }
  }

  /** يحفظ تعديلات كل قالب على حدة، فتعود كما تركتها عند اختياره مجددًا. */
  function saveStore() {
    const store = readStore();
    store.template = state.template;
    store.theme = state.theme;
    store.themeTouched = state.themeTouched;
    store.size = state.size;
    store.pattern = state.pattern;
    store.motif = state.motif;
    store.edits = store.edits || {};
    store.edits[state.template] = fieldDiffs(state.template, state.fields);
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { /* وضع التصفّح الخاص */ }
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
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { /* تجاهل */ }
  }

  function shareURL() {
    return `${location.origin}${location.pathname}#c=${serialize()}`;
  }

  function syncHash() {
    history.replaceState(null, '', shareURL());
    saveStore();
  }

  /* ───────────────── عناصر اللوحة الجانبية ───────────────── */

  function buildTemplates() {
    el.templates.innerHTML = '';
    for (const id of TEMPLATE_ORDER) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.dataset.id = id;
      b.textContent = TEMPLATES[id].label;
      b.addEventListener('click', () => selectTemplate(id));
      el.templates.appendChild(b);
    }
  }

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
        refresh();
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
      b.addEventListener('click', () => { state.size = s.id; refresh(); });
      el.sizes.appendChild(b);
    }
  }

  function selectTemplate(id, fresh) {
    state.template = id;
    if (fresh) forgetTemplate(id);
    state.fields = applyDiffs(id, fresh ? null : (readStore().edits || {})[id]);
    if (!state.themeTouched) state.theme = TEMPLATES[id].theme;
    selectedId = null;
    editingId = null;
    refresh();
  }

  function refresh() {
    for (const b of el.templates.children) b.setAttribute('aria-pressed', String(b.dataset.id === state.template));
    for (const b of el.themes.children) b.setAttribute('aria-pressed', String(b.dataset.id === state.theme));
    for (const b of el.sizes.children) b.setAttribute('aria-pressed', String(b.dataset.id === state.size));
    el.pattern.checked = state.pattern;
    el.motif.checked = state.motif;
    el.photoClear.hidden = !state.photo;
    document.documentElement.style.setProperty('--card-accent', THEMES[state.theme].accent);
    buildBoxes();
    renderToolbar();
    syncHash();
    scheduleDraw();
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
    const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
    return `tahniah-${state.template}-${stamp}.png`;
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
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { state.photo = img; el.photoClear.hidden = false; scheduleDraw(); };
    img.onerror = () => toast('تعذّر فتح الصورة');
    img.src = url;
  }

  /* ───────────────── التهيئة ───────────────── */

  function bind() {
    el.pattern.addEventListener('change', () => { state.pattern = el.pattern.checked; scheduleDraw(); syncHash(); });
    el.motif.addEventListener('change', () => { state.motif = el.motif.checked; scheduleDraw(); syncHash(); });
    el.addBox.addEventListener('click', addBox);
    el.reset.addEventListener('click', () => selectTemplate(state.template, true));
    el.download.addEventListener('click', downloadPNG);
    el.copyImage.addEventListener('click', copyImage);
    el.copyLink.addEventListener('click', copyLink);
    el.photo.addEventListener('change', () => loadPhoto(el.photo.files[0]));
    el.photoClear.addEventListener('click', () => {
      state.photo = null;
      el.photo.value = '';
      el.photoClear.hidden = true;
      scheduleDraw();
    });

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
      const token = new URLSearchParams(location.hash.slice(1)).get('c');
      if (token && deserialize(token)) refresh();
    });
  }

  const token = new URLSearchParams(location.hash.slice(1)).get('c');
  if (!(token && deserialize(token))) restoreStore();
  buildTemplates();
  buildThemes();
  buildSizes();
  buildToolbarStatics();
  bind();
  refresh();

  // الخطوط العربية تصل بعد أول رسمة؛ نعيد الرسم كي تظهر بقياساتها الصحيحة.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { scheduleDraw(); placeBoxes(); });
})();
