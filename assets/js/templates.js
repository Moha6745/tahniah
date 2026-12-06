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
};

/** نسبة الارتفاع المرجعية التي كُتبت عليها مواضع الصناديق (رأسي ٤:٥). */
const REF_RATIO = 0.8;

/**
 * لوحات الألوان: bg1/bg2 تدرّج الخلفية، ink نص أساسي، soft نص ثانوي،
 * accent لون الزخرفة والتمييز، glow هالة خلفية.
 */
const THEMES = {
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
};

/** ألوان جاهزة لشريط التنسيق (إضافة إلى ألوان الثيم). */
const TEXT_COLORS = ['ink', 'soft', 'accent', '#ffffff', '#111111', '#b08b3f', '#2f4a44', '#8c2f39'];

/** قيم الصندوق الافتراضية؛ x وy نسبتان مئويتان (٥٠ = المنتصف). */
const FIELD_DEFAULTS = {
  type: 'text', x: 50, y: 50, w: 74, size: 0.036,
  font: 'modern', weight: '400', color: 'ink', align: 'center', line: 1.75,
};

function field(props) {
  return Object.assign({}, FIELD_DEFAULTS, props);
}

/** تخطيط التهنئة الكلاسيكي: ترويسة، عنوان، فاصل، اسم، نص، خاتمة. */
function classicFields(o) {
  return [
    field({ id: 'eyebrow', text: o.eyebrow, y: 23, size: 0.031, color: 'soft', line: 1.5 }),
    field({ id: 'title', text: o.title, y: 28.5, size: 0.095, font: 'kufi', weight: '700', line: 1.25, shadow: true }),
    field({ id: 'divider', type: 'ornament', y: 39.5, w: 30 }),
    field({ id: 'to', text: 'إلى', y: 43.5, size: 0.029, color: 'soft', line: 1.4 }),
    field({ id: 'name', text: '', placeholder: 'اسم المُهدى إليه', y: 47.5, size: 0.07, font: 'kufi', weight: '700', color: 'accent', line: 1.3 }),
    field({ id: 'message', text: o.messages[0], y: 59, size: 0.036, w: 70 }),
    field({ id: 'signoff', text: 'مع أطيب التمنيات', y: 86, size: 0.03, color: 'soft', line: 1.5 }),
  ];
}

/**
 * القوالب. المفاتيح تظهر في رابط المشاركة فلا تُغيَّر دون داعٍ.
 * background: اسم رسّام الخلفية | motif: اسم الزخرفة | frame: إطار ذهبي
 */
const TEMPLATES = {
  nikah: {
    id: 'nikah', label: 'عقد قران', eyebrow: 'تهنئة بعقد القران', title: 'تهنئة',
    background: 'ivoryArc', motif: 'none', frame: false, theme: 'ivory',
    photoMode: 'top',
    messages: ['بارك الله لهما وبارك عليهما وجمع بينهما في خير'],
    fields: [
      field({ id: 'brand', text: 'اسم الجهة', y: 9, size: 0.034, font: 'ruqaa', weight: '700', color: 'accent', w: 50, line: 1.4 }),
      field({ id: 'title', text: 'تهنئة', y: 21, size: 0.115, font: 'ruqaa', weight: '700', color: 'accent', line: 1.2, shadow: true }),
      field({ id: 'blessing', text: 'بارك الله لهما وبارك عليهما وجمع بينهما في خير', y: 34, size: 0.032, font: 'naskh', color: 'accent', w: 72, line: 1.6 }),
      field({ id: 'sender', text: 'يتقدّم «اسم الجهة»\nبأصدق التهاني والتبريكات', y: 41, size: 0.036, weight: '500', w: 72 }),
      field({ id: 'relation', text: 'لابن العم', y: 53, size: 0.038, weight: '700', line: 1.5 }),
      field({ id: 'name', text: '', placeholder: 'اسم المُهنَّأ', y: 58, size: 0.055, font: 'kufi', weight: '700', color: 'accent', line: 1.35 }),
      field({ id: 'occasion', text: 'بمناسبة عقد قرانه\nنسأل الله له التوفيق والسداد.', y: 66.5, size: 0.036, weight: '500', w: 72 }),
      field({ id: 'footer', text: 'WWW.EXAMPLE.SA', y: 88, size: 0.022, color: 'soft', line: 1.4 }),
    ],
  },
  newbornCard: {
    id: 'newbornCard', label: 'قدوم مولود', eyebrow: 'تهنئة بقدوم مولود', title: 'تهنئة',
    background: 'sageBunting', motif: 'none', frame: false, theme: 'sage',
    photoMode: 'top',
    messages: ['سائلين المولى عز وجل أن يجعله من مواليد السعادة، وأن يُقِرّ به عين والديه'],
    fields: [
      field({ id: 'brand', text: 'اسم الجهة', x: 72, y: 8, w: 36, size: 0.03, font: 'ruqaa', weight: '700', color: 'accent', line: 1.4 }),
      field({ id: 'title', text: 'تهنئة', y: 19, size: 0.1, font: 'ruqaa', weight: '700', color: 'accent', line: 1.2, shadow: true }),
      field({ id: 'sender', text: 'يتقدّم «اسم الجهة» بتهنئة', y: 30, size: 0.034, weight: '500', w: 76 }),
      field({ id: 'father', text: '', placeholder: 'اسم الوالد', y: 36.5, size: 0.04, weight: '700', w: 80, line: 1.6 }),
      field({ id: 'occasion', text: 'بمناسبة قدوم مولوده', y: 43, size: 0.034, weight: '500', w: 76 }),
      field({ id: 'name', text: '', placeholder: 'اسم المولود', y: 50, size: 0.042, font: 'kufi', weight: '700', color: '#f3f1e9', w: 62, line: 1.6,
             bg: '#2f4a44', pad: 0.035, radius: 0.045 }),
      field({ id: 'wish', text: 'سائلين المولى عز وجل أن يجعله من مواليد السعادة،\nوأن يُقِرّ به عين والديه', y: 60, size: 0.032, w: 74, line: 1.8 }),
      field({ id: 'footer', text: 'WWW.EXAMPLE.SA', y: 95, size: 0.02, color: 'soft', line: 1.4 }),
    ],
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

/** ترتيب ظهور القوالب في الواجهة. */
const TEMPLATE_ORDER = [
  'nikah', 'newbornCard', 'wedding', 'engagement', 'eidFitr', 'eidAdha', 'ramadan', 'graduation',
  'success', 'newborn', 'birthday', 'national', 'recovery', 'newhome', 'thanks', 'umrah',
];

/** القوالب المضافة من المستخدم (نماذجه الخاصة) مقابل القوالب الجاهزة. */
const MY_TEMPLATE_IDS = ['nikah', 'newbornCard'];
const READY_TEMPLATE_IDS = TEMPLATE_ORDER.filter((id) => !MY_TEMPLATE_IDS.includes(id));

/** يضيف قالبًا محفوظًا من المستخدم إلى القوالب المتاحة. */
function registerTemplate(def) {
  const t = Object.assign({ motif: 'none', frame: false, background: 'gradient', photoMode: 'full' }, def);
  t.fields = (def.fields || []).map((f) => field(f));
  t.messages = def.messages || [''];
  TEMPLATES[t.id] = t;
  if (!MY_TEMPLATE_IDS.includes(t.id)) MY_TEMPLATE_IDS.push(t.id);
  return t;
}

/** نسخة عميقة من صناديق القالب، صالحة للتحرير. */
function cloneFields(templateId) {
  return TEMPLATES[templateId].fields.map((f) => Object.assign({}, f));
}
