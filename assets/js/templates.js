/*
 * templates.js — بيانات القوالب والثيمات
 * كل قالب يُعرّف خلفيته وزخرفته و«صناديق» النص الجاهزة بترتيب ثابت.
 * الصندوق وحدة التحرير: له نص ومكان وعرض وحجم خط، ويمكن تحريكه على البطاقة.
 */

/** مقاسات البطاقة بالبكسل (أبعاد التصدير الفعلية). */
const SIZES = {
  portrait: { id: 'portrait', label: 'رأسي ٤:٥', w: 1080, h: 1350 },
  square:   { id: 'square',   label: 'مربّع ١:١',  w: 1080, h: 1080 },
  story:    { id: 'story',    label: 'ستوري ٩:١٦', w: 1080, h: 1920 },
  /* مقاسات خاصة بقوالب ثابتة المقاس؛ hidden يُخفيها من أزرار المقاس */
  invite:   { id: 'invite',   label: 'دعوة ٢:٣',    w: 1080, h: 1620, hidden: true },
  letter:   { id: 'letter',   label: 'نموذج رسمي', w: 1700, h: 2200, hidden: true },
};

/** نسبة الارتفاع المرجعية التي كُتبت عليها مواضع الصناديق (رأسي ٤:٥). */
const REF_RATIO = 0.8;

/**
 * لوحات الألوان: bg1/bg2 تدرّج الخلفية، ink نص أساسي، soft نص ثانوي،
 * accent لون الزخرفة والتمييز، glow هالة خلفية.
 */
const THEMES = {
  blush:   { id: 'blush',   label: 'وردي فاتح', bg1: '#fdf8f4', bg2: '#f6ece4', ink: '#6d5248', soft: '#9c8679', accent: '#b26a73', glow: '#ffffff' },
  sage:    { id: 'sage',    label: 'زيتي',    bg1: '#f1f4ef', bg2: '#e3e9e2', ink: '#2f4a44', soft: '#7d8c85', accent: '#b89548', glow: '#ffffff' },
  ivory:   { id: 'ivory',   label: 'عاجي',    bg1: '#ffffff', bg2: '#f1efea', ink: '#23211d', soft: '#6f6a61', accent: '#b08b3f', glow: '#ffffff' },
  emerald: { id: 'emerald', label: 'زمرّدي',  bg1: '#07271f', bg2: '#03120e', ink: '#f7f3e8', soft: '#bfd8cd', accent: '#d9b06a', glow: '#1f6b52' },
  royal:   { id: 'royal',   label: 'نيلي',    bg1: '#141c3a', bg2: '#070a18', ink: '#f5f4ff', soft: '#c3c7e8', accent: '#e0c173', glow: '#2b3a7a' },
  rose:    { id: 'rose',    label: 'وردي',    bg1: '#fdeef0', bg2: '#f6d9dd', ink: '#4a1f2a', soft: '#8a5a63', accent: '#c2697c', glow: '#ffffff' },
  sand:    { id: 'sand',    label: 'رملي',    bg1: '#f6ecd9', bg2: '#e9d7b8', ink: '#3f3122', soft: '#7b6446', accent: '#a9783a', glow: '#fffaf0' },
  night:   { id: 'night',   label: 'ليلي',    bg1: '#1b1b22', bg2: '#09090c', ink: '#f2f2f4', soft: '#b5b5bf', accent: '#c9a227', glow: '#3a3a48' },
  mint:    { id: 'mint',    label: 'نعناعي',  bg1: '#eafaf3', bg2: '#cfeee0', ink: '#143229', soft: '#4d7a68', accent: '#2f8f6b', glow: '#ffffff' },
  plum:    { id: 'plum',    label: 'عنّابي',  bg1: '#2d0f20', bg2: '#140611', ink: '#fbeef5', soft: '#d9b6c9', accent: '#e3a9c0', glow: '#6b2347' },
  sky:     { id: 'sky',     label: 'سماوي',   bg1: '#e8f4fb', bg2: '#c9e4f4', ink: '#12314a', soft: '#4a7794', accent: '#2f7fb0', glow: '#ffffff' },
};

/** عائلات الخطوط المتاحة لصناديق النص. */
const FONTS = {
  kufi:    { id: 'kufi',    label: 'كوفي',   stack: '"Reem Kufi", "Noto Kufi Arabic", sans-serif' },
  naskh:   { id: 'naskh',   label: 'نسخ',    stack: '"Amiri", "Noto Naskh Arabic", "Traditional Arabic", serif' },
  modern:  { id: 'modern',  label: 'حديث',   stack: '"Tajawal", "Segoe UI", Tahoma, sans-serif' },
  cairo:   { id: 'cairo',   label: 'عريض',   stack: '"Cairo", "Tajawal", sans-serif' },
  ruqaa:   { id: 'ruqaa',   label: 'رقعة',   stack: '"Aref Ruqaa", "Amiri", serif' },
  ink:     { id: 'ink',     label: 'رقعة حبرية', stack: '"Aref Ruqaa Ink", "Aref Ruqaa", serif' },
  messiri: { id: 'messiri', label: 'أنيق',   stack: '"El Messiri", "Tajawal", sans-serif' },
  naskhCl: { id: 'naskhCl', label: 'نسخ كلاسيكي', stack: '"Scheherazade New", "Amiri", serif' },
  lemonada:{ id: 'lemonada',label: 'ناعم',   stack: '"Lemonada", "Tajawal", sans-serif' },
  rakkas:  { id: 'rakkas',  label: 'ديواني عريض', stack: '"Rakkas", "Aref Ruqaa", serif' },
  nastaliq:{ id: 'nastaliq',label: 'فارسي',  stack: '"Gulzar", "Noto Nastaliq Urdu", serif' },
  katibeh: { id: 'katibeh', label: 'ديواني ممتد', stack: '"Katibeh", "Aref Ruqaa", serif' },
  mirza:   { id: 'mirza',   label: 'فارسي ناعم', stack: '"Mirza", "Amiri", serif' },
  light:   { id: 'light',   label: 'خفيف',   stack: '"Almarai", "Tajawal", sans-serif' },

  /*
   * خطوط تُؤخذ من جهاز المستخدم: ملفّاتها مرخّصة (مع ويندوز وأوفيس، أو
   * برخصة ثمانية التي تمنع رفع الملف على أي خادم)، فلا نرفعها مع الموقع
   * بل نطلبها من الجهاز، ولكل واحد بديل مجاني قريب منه.
   * `device: true` ليُعرَف أصلها في القائمة، و`probe` اسم الخطّ المفحوص.
   */
  thmanyahSans:    { id: 'thmanyahSans',    label: 'ثمانية — سانس',   device: true, probe: 'thmanyah sans',          stack: '"thmanyah sans", "Tajawal", sans-serif' },
  thmanyahText:    { id: 'thmanyahText',    label: 'ثمانية — نص',     device: true, probe: 'thmanyah serif text',    stack: '"thmanyah serif text", "Amiri", serif' },
  thmanyahDisplay: { id: 'thmanyahDisplay', label: 'ثمانية — عناوين', device: true, probe: 'thmanyah serif display', stack: '"thmanyah serif display", "Aref Ruqaa", serif' },

  traditional: { id: 'traditional', label: 'العربي التقليدي', device: true, probe: 'Traditional Arabic', stack: '"Traditional Arabic", "Amiri", serif' },
  simplified:  { id: 'simplified',  label: 'العربي المبسّط',  device: true, probe: 'Simplified Arabic',  stack: '"Simplified Arabic", "Noto Naskh Arabic", serif' },
  typesetting: { id: 'typesetting', label: 'العربي للطباعة',  device: true, probe: 'Arabic Typesetting', stack: '"Arabic Typesetting", "Lateef", "Amiri", serif' },
  andalus:     { id: 'andalus',     label: 'أندلس',          device: true, probe: 'Andalus',            stack: 'Andalus, "Scheherazade New", serif' },
  majalla:     { id: 'majalla',     label: 'مجلّة',           device: true, probe: 'Sakkal Majalla',     stack: '"Sakkal Majalla", "Tajawal", sans-serif' },
  aldhabi:     { id: 'aldhabi',     label: 'الذهبي (ديواني)', device: true, probe: 'Aldhabi',           stack: 'Aldhabi, "Katibeh", serif' },
  urdu:        { id: 'urdu',        label: 'أردو للطباعة',    device: true, probe: 'Urdu Typesetting',  stack: '"Urdu Typesetting", "Gulzar", serif' },
  segoe:       { id: 'segoe',       label: 'سيجو',           device: true, probe: 'Segoe UI',           stack: '"Segoe UI", "Noto Sans Arabic", sans-serif' },
  calibri:     { id: 'calibri',     label: 'كاليبري',        device: true, probe: 'Calibri',            stack: 'Calibri, Carlito, "Noto Sans Arabic", sans-serif' },
  tahoma:      { id: 'tahoma',      label: 'تاهوما',         device: true, probe: 'Tahoma',             stack: 'Tahoma, "Noto Sans Arabic", sans-serif' },
  arial:       { id: 'arial',       label: 'أريال',          device: true, probe: 'Arial',              stack: 'Arial, "Noto Sans Arabic", sans-serif' },
  times:       { id: 'times',       label: 'تايمز',          device: true, probe: 'Times New Roman',    stack: '"Times New Roman", "Noto Naskh Arabic", serif' },
};

/** ألوان جاهزة لشريط التنسيق (إضافة إلى ألوان الثيم). */
const TEXT_COLORS = ['ink', 'soft', 'accent', '#ffffff', '#111111', '#b08b3f', '#2f4a44', '#8c2f39'];

/** قيم الصندوق الافتراضية؛ x وy نسبتان مئويتان (٥٠ = المنتصف). */
const FIELD_DEFAULTS = {
  type: 'text', x: 50, y: 50, w: 74, size: 0.036,
  font: 'thmanyahSans', weight: '400', color: 'ink', align: 'center', line: 1.75,
};

function field(props) {
  return Object.assign({}, FIELD_DEFAULTS, props);
}

/** تخطيط التهنئة الكلاسيكي: ترويسة، عنوان، فاصل، اسم، نص، خاتمة. */
function classicFields(o) {
  return [
    field({ id: 'eyebrow', text: o.eyebrow, y: 23, size: 0.031, color: 'soft', line: 1.5 }),
    field({ id: 'title', text: o.title, y: 28.5, size: 0.095, font: 'thmanyahDisplay', weight: '700', line: 1.25, shadow: true }),
    field({ id: 'divider', type: 'ornament', y: 39.5, w: 30 }),
    field({ id: 'to', text: 'إلى', y: 43.5, size: 0.029, color: 'soft', line: 1.4 }),
    field({ id: 'name', text: '', placeholder: 'اسم المُهدى إليه', y: 47.5, size: 0.07, font: 'thmanyahDisplay', weight: '700', color: 'accent', line: 1.3 }),
    field({ id: 'message', text: o.messages[0], y: 59, size: 0.036, w: 70 }),
    field({ id: 'signoff', text: 'مع أطيب التمنيات', y: 86, size: 0.03, color: 'soft', line: 1.5 }),
  ];
}

/**
 * يحوّل مركز سطر نصّي (بالبكسل على الصفحة) إلى y الصندوق.
 * في القوالب المطلقة y هو أعلى الصندوق لا مركزه، فنطرح نصف ارتفاع السطر.
 */
function topOf(centerPx, size, line, W, H) {
  return +(((centerPx - (size * W * line) / 2) / H) * 100).toFixed(2);
}

/** حقول الدعوة (خلفية ١٠٨٠×١٦٢٠). كلها نصوص عادية قابلة للتغيير. */
function inviteFields(o) {
  const W = 1080, H = 1620;
  const olive = '#575c45';
  const body = '#4a4a3c';
  const row = (id, text, cx, cy, size, extra) => field(Object.assign({
    id, text, x: cx, y: topOf((cy / 1536) * H, size, 1.5, W, H),
    size, line: 1.5, font: 'modern', weight: '500', color: body, w: 34,
  }, extra));
  return [
    field({ id: 'title', text: o.title, x: 51, y: topOf(0.203 * H, 0.118, 1.2, W, H), size: 0.118,
      font: 'cairo', weight: '700', color: olive, w: 70, line: 1.2 }),
    row('greeting', 'أهلي الأحبة ..', 52, 478, 0.04, { w: 50, color: body }),
    field({ id: 'message', text: o.body, x: 50, y: topOf((607 / 1536) * H, 0.038, 1.62, W, H), size: 0.038,   // مركز السطر الأول
      font: 'modern', weight: '500', color: body, w: 84, line: 1.62 }),
    row('dayName', 'يوم الخميس', 69.3, 878, 0.036, { weight: '700', color: olive }),
    row('gDate', '31 - ديسمبر - 2026 م', 69.3, 934, 0.034, { w: 38 }),
    row('hLabel', 'الموافق', 32.2, 878, 0.036, { weight: '700', color: olive }),
    row('hDate', '22 - 7 - 1448 هـ', 32.2, 934, 0.034, { w: 38 }),
    row('closing', 'ننتظركم بكل حب', 51, 1042, 0.038, { w: 54 }),
    row('place', 'في منزلنا', 49.3, 1171, 0.034, { w: 26, color: '#ffffff' }),
  ];
}

/**
 * حقول نموذج طلب الصرف (صفحة Letter بالبكسل ١٧٠٠×٢٢٠٠).
 * مواضع الخانات مأخوذة من إحداثيات الجداول في الصورة؛ كل صندوق أعلى-يسار-يمين
 * بحسب خانته، والخانات الفارغة لا تُرسم في الصورة النهائية.
 */
function disbursementFields() {
  const W = 1700, H = 2200;
  const size = 0.0165, line = 1.35;
  const cell = (id, placeholder, cx, cy, w, extra) => field(Object.assign({
    id, text: '', placeholder,
    x: +((cx / W) * 100).toFixed(2), y: topOf(cy, size, line, W, H),
    w: +((w / W) * 100).toFixed(2), size, line, font: 'modern', weight: '500', color: '#111111',
  }, extra));
  const rows = [550, 607, 665, 723];
  const fields = [];

  // التاريخ: الميلادي ثم الهجري، ويمين كل منهما يلاصق كلمة «التاريخ:» المطبوعة
  const dateBox = (id, text, cy) => field({
    id, text, x: 18.9, w: 15, y: topOf(cy, 0.0175, 1.3, W, H), size: 0.0175, line: 1.3,
    font: 'modern', weight: '700', color: '#111111', align: 'right',
  });
  fields.push(dateBox('dateG', '\u00a0\u00a0/\u00a0\u00a0\u00a0\u00a0/\u00a02026 م', 323));
  fields.push(dateBox('dateH', '\u00a0\u00a0/\u00a0\u00a0\u00a0\u00a0/\u00a01448 هـ', 368));

  // المبلغ: ريال وهللة
  fields.push(cell('riyal', 'ريال', 1260, 378, 225, { size: 0.02, weight: '700' }));
  fields.push(cell('halala', 'هللة', 1440, 378, 105, { size: 0.02, weight: '700' }));

  // جدول البنود: ٤ صفوف × (بند الصرف، التفاصيل، القيمة)
  rows.forEach((cy, i) => {
    const n = i + 1;
    fields.push(cell(`item${n}`, `بند ${n}`, 368, cy, 320));
    fields.push(cell(`detail${n}`, `التفاصيل ${n}`, 851, cy, 590));
    fields.push(cell(`amount${n}`, `القيمة ${n}`, 1329, cy, 320));
  });

  // مقدّم الطلب والإدارة
  fields.push(cell('requester', 'مقدّم الطلب', 1268, 931, 440));
  fields.push(cell('dept', 'الإدارة', 832, 931, 395));

  // مبررات الطلب: يبدأ تحت العنوان ويمتدّ أسطرًا
  fields.push(field({
    id: 'reason', text: '', placeholder: 'مبررات الطلب',
    x: 49.9, w: 74, y: +(((1032) / H) * 100).toFixed(2), size: 0.0165, line: 1.7,
    font: 'modern', weight: '500', color: '#111111', align: 'right',
  }));

  // علامات ✓ فوق مربعات رأي المحاسب والمدير التنفيذي
  const tick = (id, cx, cy) => field({
    id, text: '', placeholder: '✓', x: +((cx / W) * 100).toFixed(2), w: 4,
    y: topOf(cy, 0.024, 1, W, H), size: 0.024, line: 1, font: 'modern', weight: '700', color: '#111111',
  });
  fields.push(tick('tickInBudget', 1195, 1288));
  fields.push(tick('tickOutBudget', 805, 1288));
  fields.push(tick('tickApprove', 1195, 1408));
  fields.push(tick('tickReject', 805, 1408));
  return fields;
}

/**
 * القوالب. المفاتيح تظهر في رابط المشاركة فلا تُغيَّر دون داعٍ.
 * background: اسم رسّام الخلفية | motif: اسم الزخرفة | frame: إطار ذهبي
 */
const TEMPLATES = {
  /* ───── قوالب جاهزة بخلفيات مصمّمة؛ تُعرض كما هي ويُكتب في فراغاتها ───── */

  bishtNikah: {
    id: 'bishtNikah', label: 'عقد قران — بشت', eyebrow: 'تهنئة بعقد القران', title: 'تهنئة',
    image: 'assets/templates/nikah-bisht.jpg', absolute: true, size: 'story',
    background: 'plain', motif: 'none', frame: false, theme: 'ivory', photoMode: 'full',
    messages: ['بارك الله لهما وبارك عليهما وجمع بينهما في خير'],
    fields: [
      field({ id: 'title', text: 'تهنئة', y: 26, size: 0.088, font: 'ruqaa', weight: '700', color: 'accent', line: 1.2 }),
      field({ id: 'blessing', text: 'بارك الله لهما وبارك عليهما وجمع بينهما في خير', y: 34, size: 0.03, font: 'naskh', color: 'accent', w: 74, line: 1.6 }),
      field({ id: 'sender', text: 'يتقدّم صندوق مكاتفة\nبأصدق التهاني والتبريكات', y: 45, size: 0.034, weight: '500', w: 76, line: 1.7 }),
      field({ id: 'relation', text: 'لابن العم', y: 56.5, size: 0.036, weight: '700', line: 1.5 }),
      field({ id: 'name', text: '', placeholder: 'اسم المُهنَّأ', y: 61.5, size: 0.05, font: 'thmanyahDisplay', weight: '700', color: 'accent', line: 1.35 }),
      field({ id: 'occasion', text: 'بمناسبة عقد قرانه\nنسأل الله له التوفيق والسداد.', y: 69.5, size: 0.034, weight: '500', w: 76, line: 1.7 }),
    ],
  },

  newbornGreen: {
    id: 'newbornGreen', label: 'قدوم مولود — أخضر', eyebrow: 'تهنئة بقدوم مولود', title: 'تهنئة',
    image: 'assets/templates/newborn-green.jpg', absolute: true, size: 'story',
    background: 'plain', motif: 'none', frame: false, theme: 'sage', photoMode: 'full',
    messages: ['سائلين المولى عز وجل أن يجعله من مواليد السعادة، وأن يُقِرّ به عين والديه'],
    fields: [
      field({ id: 'sender', text: 'يتقدّم صندوق مكاتفة بتهنئة', y: 29, size: 0.034, weight: '500', w: 78 }),
      field({ id: 'father', text: '', placeholder: 'اسم الوالد', y: 35, size: 0.038, weight: '700', w: 82, line: 1.6 }),
      field({ id: 'occasion', text: 'بمناسبة قدوم مولوده', y: 41, size: 0.034, weight: '500', w: 78 }),
      field({ id: 'name', text: '', placeholder: 'اسم المولود', y: 51, size: 0.034, font: 'thmanyahSans', weight: '700', color: '#f3f1e9', w: 54, line: 1.6 }),
      field({ id: 'wish', text: 'سائلين المولى عز وجل أن يجعله من مواليد السعادة،\nوأن يُقِرّ به عين والديه', y: 61, size: 0.03, w: 76, line: 1.8 }),
    ],
  },

  newbornRose: {
    id: 'newbornRose', label: 'قدوم مولود — وردي', eyebrow: 'تهنئة بقدوم مولود', title: 'تهنئة',
    image: 'assets/templates/newborn-rose.jpg', absolute: true, size: 'story',
    background: 'plain', motif: 'none', frame: false, theme: 'blush', photoMode: 'full',
    messages: ['سائلين المولى عز وجل أن يجعلها من مواليد السعادة، وأن يُقِرّ بها عين والديها'],
    fields: [
      field({ id: 'title', text: 'تهنئة', y: 20, size: 0.082, font: 'ruqaa', weight: '700', color: 'accent', line: 1.2 }),
      field({ id: 'sender', text: 'يتقدّم صندوق مكاتفة بتهنئة', y: 30, size: 0.034, weight: '500', w: 78 }),
      field({ id: 'father', text: '', placeholder: 'اسم الوالد', y: 36, size: 0.038, weight: '700', w: 82, line: 1.6 }),
      field({ id: 'occasion', text: 'بمناسبة قدوم مولودته', y: 42, size: 0.034, weight: '500', w: 78 }),
      field({ id: 'name', text: '', placeholder: 'اسم المولودة', y: 49, size: 0.044, font: 'thmanyahDisplay', weight: '700', color: 'accent', w: 70, line: 1.5 }),
      field({ id: 'wish', text: 'سائلين المولى عز وجل أن يجعلها من مواليد السعادة،\nوأن يُقِرّ بها عين والديها', y: 58, size: 0.03, w: 76, line: 1.8 }),
    ],
  },

  doctorate: {
    id: 'doctorate', label: 'تخرّج ودكتوراه', eyebrow: 'تهنئة بالتخرّج', title: 'تهنئة',
    image: 'assets/templates/graduation-thesis.jpg', absolute: true, size: 'story',
    background: 'plain', motif: 'none', frame: false, theme: 'sage', photoMode: 'full',
    messages: ['سائلين المولى عز وجل أن يوفقه ويسدد خطاه'],
    fields: [
      field({ id: 'sender', text: 'يتقدّم صندوق مكاتفة\nبأصدق التهاني والتبريكات', y: 37.5, size: 0.032, weight: '500', w: 78, line: 1.7 }),
      field({ id: 'name', text: '', placeholder: 'اسم المُهنَّأ', y: 50.5, size: 0.034, font: 'thmanyahSans', weight: '700', color: '#f3f1e9', w: 60, line: 1.6 }),
      field({ id: 'occasion', text: 'بمناسبة حصوله على درجة الدكتوراه', y: 60, size: 0.034, weight: '700', w: 80 }),
      field({ id: 'wish', text: 'سائلين المولى عز وجل أن يوفقه ويسدد خطاه', y: 67, size: 0.03, w: 76, line: 1.8 }),
    ],
  },

  nikahFrame: {
    id: 'nikahFrame', label: 'عقد قران — إطار مزخرف', eyebrow: 'تهنئة بعقد القران', title: 'تهنئة',
    image: 'assets/templates/nikah-frame.jpg', absolute: true, size: 'story',
    background: 'plain', motif: 'none', frame: false, theme: 'ivory', photoMode: 'full', group: 'nikah',
    messages: ['اللهم اجعله ميثاقاً سعيداً مباركاً محفوفاً بالمودّة والرحمة'],
    fields: [
      field({ id: 'verse', text: 'إنّ السرور إذا تشارك ضوعفت\nبسماته مع زمرة الأحبابِ', y: 24.5, size: 0.032, font: 'thmanyahText', color: '#6b665e', w: 78, line: 2.1 }),
      field({ id: 'announce', text: 'تم بحمد الله ونعمته عقد قراني', y: 47.8, size: 0.037, font: 'thmanyahText', weight: '700', color: '#605b53', w: 80, line: 1.6 }),
      field({ id: 'date', text: '', placeholder: 'الأربعاء | ٢ ديسمبر ٢٠٢٦', y: 52.4, size: 0.026, color: '#78726a', w: 70, line: 1.6 }),
      field({ id: 'wish', text: 'اللهم اجعله ميثاقاً سعيداً مباركاً\nمحفوفاً بالمودّة والرحمة', y: 65.3, size: 0.032, font: 'thmanyahText', color: '#6b665e', w: 76, line: 2 }),
      field({ id: 'name', text: '', placeholder: 'اسم صاحب الدعوة', y: 77.4, size: 0.031, font: 'thmanyahText', color: '#6b665e', w: 70, line: 1.6 }),
    ],
  },

  nikahPaper: {
    id: 'nikahPaper', label: 'عقد قران — ورقي بالورد', eyebrow: 'تهنئة بعقد القران', title: 'تهنئة',
    image: 'assets/templates/nikah-paper.jpg', absolute: true, size: 'story',
    background: 'plain', motif: 'none', frame: false, theme: 'blush', photoMode: 'full', group: 'nikah',
    messages: ['بارك الله لهما وبارك عليهما وجمع بينهما في خير'],
    fields: [
      field({ id: 'intro', text: 'الحمدلله الذي بنعمته تتم الصالحات', y: 13.5, size: 0.028, font: 'thmanyahText', color: '#96616a', w: 84, line: 1.7 }),
      field({ id: 'announce', text: 'عُقد قران ابنتي', y: 17.8, size: 0.042, font: 'thmanyahText', weight: '700', color: '#8e3f58', w: 80, line: 1.6 }),
      field({ id: 'bride', text: '', placeholder: 'اسم العروس', y: 31.5, size: 0.105, font: 'ruqaa', weight: '700', color: '#8e3f58', w: 72, line: 1.25 }),
      field({ id: 'brideOf', text: '', placeholder: 'بنت فلان الفلاني', y: 42.5, size: 0.025, font: 'thmanyahText', color: '#96616a', w: 66, line: 1.6 }),
      field({ id: 'and', text: 'على', y: 49.2, size: 0.027, font: 'thmanyahText', color: '#96616a', w: 30, line: 1.6 }),
      field({ id: 'groom', text: '', placeholder: 'اسم العريس', y: 56, size: 0.105, font: 'ruqaa', weight: '700', color: '#8e3f58', w: 72, line: 1.25 }),
      field({ id: 'groomOf', text: '', placeholder: 'بن فلان الفلاني', y: 67, size: 0.025, font: 'thmanyahText', color: '#96616a', w: 66, line: 1.6 }),
      field({ id: 'wish', text: 'بارك الله لهما وبارك عليهما وجمع بينهما في خير', y: 80.5, size: 0.027, font: 'thmanyahText', color: '#96616a', w: 86, line: 1.7 }),
      field({ id: 'date', text: '', placeholder: '٢٦ - ٦ - ١٤٤٨هـ', y: 84.2, size: 0.023, font: 'thmanyahText', color: '#a0767c', w: 60, line: 1.6 }),
    ],
  },

  newbornBlue: {
    id: 'newbornBlue', label: 'قدوم مولود — بالونات زرقاء', eyebrow: 'تهنئة بقدوم مولود', title: 'تهنئة',
    image: 'assets/templates/newborn-blue.jpg', absolute: true, size: 'story',
    background: 'plain', motif: 'none', frame: false, theme: 'sky', photoMode: 'full', group: 'newborn',
    messages: ['اللهم أنبته نباتاً حسناً واجعله قرة عين وبهجة قلب'],
    fields: [
      field({ id: 'intro', text: 'الحمد لله حمدًا لا حدود له\nوالشكر لله إسرارًا وإعلانا', y: 20.8, size: 0.044, weight: '700', color: '#1e3859', w: 78, line: 1.75 }),
      field({ id: 'announce', text: 'رزق الله ابني ( اسم الأب )\nبمولوده', y: 35.2, size: 0.044, weight: '700', color: '#1e3859', w: 78, line: 1.75 }),
      field({ id: 'name', text: '', placeholder: 'اسم المولود', y: 45.2, size: 0.15, font: 'thmanyahDisplay', weight: '700', color: '#1a3253', w: 84, line: 1.2 }),
      field({ id: 'lineage', text: '', placeholder: 'بن ( اسم الأب والعائلة )', y: 56.8, size: 0.027, color: '#4c6a95', w: 38, line: 1.6 }),
      field({ id: 'wish', text: 'اللهم أنبته نباتاً حسناً\nواجعله قرة عين وبهجة قلب', y: 62.6, size: 0.042, weight: '700', color: '#1f385a', w: 78, line: 1.75 }),
      field({ id: 'date', text: '', placeholder: '( التاريخ )', y: 79.6, size: 0.026, color: '#203758', w: 22, line: 1.6 }),
    ],
  },

  newbornPink: {
    id: 'newbornPink', label: 'قدوم مولودة — زهور وردية', eyebrow: 'تهنئة بقدوم مولودة', title: 'تهنئة',
    image: 'assets/templates/newborn-pink.jpg', absolute: true, size: 'story',
    background: 'plain', motif: 'none', frame: false, theme: 'rose', photoMode: 'full', group: 'newborn',
    messages: ['اللهم أنبتها نباتًا حسنًا وبارك لنا فيها واجعلها قُرّة عينٍ لنا'],
    fields: [
      field({ id: 'intro', text: 'الحمدلله\nعلى جميل ما رزقنا وعظيم ما وهبنا\nوجعل لنا من عطائه نصيبًا يملأ قلوبنا فرحًا', y: 17.4, size: 0.027, font: 'thmanyahSans', color: '#978a6f', w: 84, line: 1.9 }),
      field({ id: 'occasion', text: 'رزقنا الله بمولودتنا', y: 28.6, size: 0.029, font: 'thmanyahSans', weight: '700', color: '#978a6f', w: 70, line: 1.7 }),
      field({ id: 'name', text: '', placeholder: 'اسم المولودة', y: 36, size: 0.175, font: 'katibeh', color: '#d9879e', w: 80, line: 1.25 }),
      field({ id: 'father', text: '', placeholder: 'بنت فلان', y: 52.2, size: 0.025, font: 'thmanyahSans', color: '#cf8295', w: 60, line: 1.6 }),
      field({ id: 'wish', text: 'اللهم أنبتها نباتًا حسنًا وبارك لنا فيها\nواجعلها قُرّة عينٍ لنا', y: 65, size: 0.027, font: 'thmanyahSans', color: '#978a6f', w: 82, line: 1.9 }),
    ],
  },

  /* ───── دعوات: نفس الخلفية، والنصوص كلها قابلة للتعديل ───── */

  inviteDinner: {
    id: 'inviteDinner', label: 'دعوة عشاء', eyebrow: 'دعوة', title: 'دعوة عشاء',
    image: 'assets/templates/invite-dinner.jpg', absolute: true, size: 'invite',
    background: 'plain', motif: 'none', frame: false, theme: 'sage', photoMode: 'full',
    messages: ['وجودكم يسعدنا ويكتمل به مساؤنا الجميل'],
    fields: inviteFields({
      title: 'دعوة عشاء',
      body: 'وجودكم يسعدنا ويكتمل به مساؤنا الجميل،\nفكونوا معنا في عشاءٍ مميز في منزلنا',
    }),
  },

  inviteLunch: {
    id: 'inviteLunch', label: 'دعوة غداء', eyebrow: 'دعوة', title: 'دعوة غداء',
    image: 'assets/templates/invite-dinner.jpg', absolute: true, size: 'invite',
    background: 'plain', motif: 'none', frame: false, theme: 'sage', photoMode: 'full',
    messages: ['وجودكم يسعدنا ويكتمل به يومنا الجميل'],
    fields: inviteFields({
      title: 'دعوة غداء',
      body: 'وجودكم يسعدنا ويكتمل به يومنا الجميل،\nفكونوا معنا في غداءٍ مميز في منزلنا',
    }),
  },

  /* ───── نموذج رسمي: طلب صرف (مقاس Letter ثابت) ───── */

  disbursement: {
    id: 'disbursement', label: 'طلب صرف', eyebrow: 'نموذج', title: 'طلب صرف',
    image: 'assets/templates/disbursement-form.jpg', absolute: true, size: 'letter',
    background: 'plain', motif: 'none', frame: false, theme: 'ivory', photoMode: 'full',
    messages: [''],
    fields: disbursementFields(),
  },

  eidFitr: {
    id: 'eidFitr', label: 'عيد الفطر', eyebrow: 'تهنئة بعيد الفطر المبارك', title: 'عيدكم مبارك',
    motif: 'crescent', theme: 'emerald',
    messages: [
      'تقبّل الله صيامكم وقيامكم، وأعاده عليكم أعوامًا عديدة وأزمنة مديدة.',
      'عيدٌ يزورك والفرح معه، وكل عام وأنت بخير وعافية وسعة رزق.',
      'بلّغك الله فرحة العيد في كل عام، وجعل أيامك كلها أعيادًا.',
    ],
  },
  eidAdha: {
    id: 'eidAdha', label: 'عيد الأضحى', eyebrow: 'تهنئة بعيد الأضحى المبارك', title: 'عيد أضحى مبارك',
    motif: 'geometric', theme: 'sand',
    messages: [
      'تقبّل الله نُسككم وأضاحيكم، وبارك لكم في العيد وما بعده.',
      'أيام مباركة وفرح يعمّ البيت، وكل عام وأنتم إلى الله أقرب.',
      'عيدٌ سعيد، وبيتٌ عامر، وقلبٌ راضٍ مطمئن.',
    ],
  },
  ramadan: {
    id: 'ramadan', label: 'رمضان', eyebrow: 'تهنئة بحلول شهر رمضان', title: 'رمضان كريم',
    motif: 'lanterns', theme: 'royal',
    messages: [
      'بلّغك الله الشهر وأعانك على صيامه وقيامه، وجعله شهر فرج وقَبول.',
      'أهلًا رمضان… شهرٌ تُجاب فيه الدعوات وتُغفر الزلّات.',
      'كل عام وأنت أقرب إلى الله، وأهدأ قلبًا، وأوسع رزقًا.',
    ],
  },
  wedding: {
    id: 'wedding', label: 'زواج', eyebrow: 'تهنئة بالزواج', title: 'بالرفاء والبنين',
    motif: 'rings', theme: 'rose',
    messages: [
      'بارك الله لكما وبارك عليكما وجمع بينكما في خير، وأسعد الله أيامكما.',
      'زواجٌ مبارك وبيتٌ تسكنه السكينة والمودّة والرحمة.',
      'ألف مبروك، وعُقبى لعمر طويل من المحبة والهناء.',
    ],
  },
  engagement: {
    id: 'engagement', label: 'خطوبة', eyebrow: 'تهنئة بالخطوبة', title: 'مبارك الخطوبة',
    motif: 'floral', theme: 'plum',
    messages: [
      'بدايةٌ جميلة، وتمامٌ على خير بإذن الله.',
      'مبارك لكما، وجعل الله ما بينكما خيرًا وبركة ومحبة.',
      'فرحٌ يستحق الاحتفال، ونتمنى لكما حياة هادئة سعيدة.',
    ],
  },
  graduation: {
    id: 'graduation', label: 'تخرّج', eyebrow: 'تهنئة بالتخرّج', title: 'مبارك التخرّج',
    motif: 'cap', theme: 'royal',
    messages: [
      'تعبٌ أثمر، وجهدٌ تكلّل بالنجاح… مبارك عليك هذا الإنجاز.',
      'خطوة تستحق الفخر، وما بعدها خطوات أجمل بإذن الله.',
      'مبارك التخرّج، ونسأل الله أن يفتح لك أبواب التوفيق.',
    ],
  },
  success: {
    id: 'success', label: 'نجاح وترقية', eyebrow: 'تهنئة بالنجاح', title: 'مبارك النجاح',
    motif: 'stars', theme: 'night',
    messages: [
      'إنجازٌ يستحق التهنئة، ومزيدًا من التقدّم والتوفيق.',
      'مبارك عليك، ونسأل الله لك الثبات والنجاح في كل خطوة.',
      'تستحق كل حرفٍ من هذه التهنئة… ألف مبروك.',
    ],
  },
  newborn: {
    id: 'newborn', label: 'مولود جديد', eyebrow: 'تهنئة بالمولود', title: 'مبارك المولود',
    motif: 'balloons', theme: 'sky',
    messages: [
      'جعله الله من مواليد السعادة، وأنبته نباتًا حسنًا وقرّة عين لوالديه.',
      'مبارك القادم الجديد، وبارك الله لكم في الموهوب لكم.',
      'بيتٌ زاد فرحه… مبارك عليكم، وربّنا يحفظه ويبارك فيه.',
    ],
  },
  birthday: {
    id: 'birthday', label: 'عيد ميلاد', eyebrow: 'تهنئة بعيد الميلاد', title: 'كل عام وأنت بخير',
    motif: 'confetti', theme: 'mint',
    messages: [
      'عامٌ جديد من عمرك… نسأل الله أن يجعله أجمل من كل ما مضى.',
      'كل سنة وأنت بصحة وسعادة ورزق لا ينقطع.',
      'عيد ميلاد سعيد، ومزيدًا من الأمنيات التي تتحقق.',
    ],
  },
  national: {
    id: 'national', label: 'اليوم الوطني', eyebrow: 'تهنئة باليوم الوطني', title: 'كل عام ووطني بخير',
    motif: 'palm', theme: 'emerald',
    messages: [
      'وطنٌ نفتخر به، ونسأل الله له دوام العزّ والأمن والرفعة.',
      'كل عام ووطني شامخ، وأهله بخير وأمان.',
      'نحتفل بوطنٍ أعطى، ونعِد أن نكون على قدر ما أعطى.',
    ],
  },
  recovery: {
    id: 'recovery', label: 'الشفاء', eyebrow: 'تهنئة بالسلامة', title: 'الحمد لله على سلامتك',
    motif: 'floral', theme: 'mint',
    messages: [
      'الحمد لله على سلامتك، لا بأس عليك طهورٌ إن شاء الله.',
      'عودةٌ ننتظرها بفرح… أتمّ الله شفاءك وعافاك.',
      'صحةٌ دائمة وعافية لا تفارقك.',
    ],
  },
  newhome: {
    id: 'newhome', label: 'بيت جديد', eyebrow: 'تهنئة بالمنزل الجديد', title: 'مبارك البيت الجديد',
    motif: 'geometric', theme: 'sand',
    messages: [
      'بارك الله لك في بيتك الجديد، وجعله سكنًا وأمنًا وبركة.',
      'بيتٌ عامرٌ بالخير والضحك والرزق… مبارك عليك.',
      'مبارك الدار، ولا أخلى الله بيتك من فرح.',
    ],
  },
  thanks: {
    id: 'thanks', label: 'شكر وتقدير', eyebrow: 'شكر وتقدير', title: 'شكرًا من القلب',
    motif: 'arabesque', theme: 'plum',
    messages: [
      'ما قدّمته لا يُنسى، ولك منّا كل الشكر والتقدير.',
      'شكرًا… كلمةٌ صغيرة لا تكفي لما فعلته.',
      'نقدّر جهدك ووقتك، وجزاك الله خيرًا.',
    ],
  },
  umrah: {
    id: 'umrah', label: 'حج وعمرة', eyebrow: 'تهنئة بالعودة', title: 'تقبّل الله طاعتك',
    motif: 'arabesque', theme: 'emerald',
    messages: [
      'تقبّل الله حجّك وعمرتك، وغفر ذنبك، وردّك إلى أهلك سالمًا.',
      'حجٌّ مبرور وسعيٌ مشكور وذنبٌ مغفور.',
      'عودًا مباركًا، وطاعةً مقبولة بإذن الله.',
    ],
  },
};

/** من لم يُعرّف صناديقه يأخذ التخطيط الكلاسيكي. */
for (const t of Object.values(TEMPLATES)) {
  if (!t.fields) t.fields = classicFields(t);
  if (t.frame === undefined) t.frame = true;
  if (!t.background) t.background = 'gradient';
  if (!t.photoMode) t.photoMode = 'full';
}

/**
 * المناسبات: كل مناسبة خيار واحد في القائمة المنسدلة، وتحتها نماذجها.
 * هكذا لا تتكرّر «عقد قران» أو «مولود» في القائمة مهما كثرت نماذجها.
 */
const GROUPS = [
  { id: 'nikah',      label: 'عقد قران',       ids: ['bishtNikah', 'nikahFrame', 'nikahPaper'] },
  { id: 'newborn',    label: 'قدوم مولود',     ids: ['newbornGreen', 'newbornRose', 'newbornBlue', 'newbornPink', 'newborn'] },
  { id: 'graduation', label: 'تخرّج ودكتوراه', ids: ['doctorate', 'graduation'] },
  { id: 'wedding',    label: 'زواج وخطوبة',    ids: ['wedding', 'engagement'] },
  { id: 'eid',        label: 'الأعياد ورمضان', ids: ['eidFitr', 'eidAdha', 'ramadan'] },
  { id: 'success',    label: 'نجاح وترقية',    ids: ['success'] },
  { id: 'birthday',   label: 'عيد ميلاد',      ids: ['birthday'] },
  { id: 'national',   label: 'اليوم الوطني',   ids: ['national'] },
  { id: 'recovery',   label: 'الشفاء',         ids: ['recovery'] },
  { id: 'newhome',    label: 'بيت جديد',       ids: ['newhome'] },
  { id: 'thanks',     label: 'شكر وتقدير',     ids: ['thanks'] },
  { id: 'umrah',      label: 'حج وعمرة',       ids: ['umrah'] },
  { id: 'invite',     label: 'دعوات',          ids: ['inviteDinner', 'inviteLunch'] },
  { id: 'forms',      label: 'نماذج رسمية',    ids: ['disbursement'] },
  { id: 'mine',       label: 'المحفوظات',  ids: [] },
];

/** ترتيب ظهور القوالب في الواجهة = ترتيب المناسبات ثم نماذجها. */
const TEMPLATE_ORDER = GROUPS.reduce((all, g) => all.concat(g.ids), []);

/** قوالب «مكاتفة» بخلفياتها الجاهزة، مقابل القوالب المرسومة بالشيفرة. */
const MY_TEMPLATE_IDS = TEMPLATE_ORDER.filter((id) => TEMPLATES[id] && TEMPLATES[id].image);
const READY_TEMPLATE_IDS = TEMPLATE_ORDER.filter((id) => !MY_TEMPLATE_IDS.includes(id));

/** المناسبة التي ينتمي إليها كل قالب. */
for (const g of GROUPS) for (const id of g.ids) if (TEMPLATES[id]) TEMPLATES[id].group = g.id;

function groupOf(id) {
  return (TEMPLATES[id] && TEMPLATES[id].group) || 'mine';
}

function groupById(gid) {
  return GROUPS.find((g) => g.id === gid) || GROUPS[GROUPS.length - 1];
}

/** يضيف قالبًا محفوظًا من المستخدم إلى القوالب المتاحة وإلى مناسبته. */
function registerTemplate(def) {
  const t = Object.assign({ motif: 'none', frame: false, background: 'gradient', photoMode: 'full' }, def);
  t.fields = (def.fields || []).map((f) => field(f));
  t.messages = def.messages || [''];
  t.group = groupById(def.group).id;
  TEMPLATES[t.id] = t;
  const g = groupById(t.group);
  if (!g.ids.includes(t.id)) g.ids.push(t.id);
  if (!TEMPLATE_ORDER.includes(t.id)) TEMPLATE_ORDER.push(t.id);
  if (!MY_TEMPLATE_IDS.includes(t.id)) MY_TEMPLATE_IDS.push(t.id);
  return t;
}

/** يحذف قالب المستخدم من القوائم. */
function unregisterTemplate(id) {
  delete TEMPLATES[id];
  for (const g of GROUPS) {
    const i = g.ids.indexOf(id);
    if (i > -1) g.ids.splice(i, 1);
  }
  for (const list of [TEMPLATE_ORDER, MY_TEMPLATE_IDS]) {
    const i = list.indexOf(id);
    if (i > -1) list.splice(i, 1);
  }
}

/** نسخة عميقة من صناديق القالب، صالحة للتحرير. */
function cloneFields(templateId) {
  return TEMPLATES[templateId].fields.map((f) => Object.assign({}, f));
}
