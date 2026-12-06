/*
 * card.js — محرّك رسم البطاقة على canvas
 * البطاقة = خلفية + زخرفة + صناديق نص. كل شيء يُرسم بالشيفرة،
 * والمعاينة والتصدير يخرجان من نفس الدالة فلا يختلفان.
 */
const CardRenderer = (() => {
  'use strict';

  /* ───────────────── أدوات عامة ───────────────── */

  /** مولّد أرقام شبه عشوائية بنواة ثابتة؛ يضمن ثبات الزخرفة بين الرسمات. */
  function rng(seed) {
    let t = seed >>> 0;
    return () => {
      t = (t + 0x6d2b79f5) >>> 0;
      let x = Math.imul(t ^ (t >>> 15), 1 | t);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  /** تحويل #rrggbb إلى rgba بشفافية. */
  function alpha(hex, a) {
    const h = String(hex).replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
  }

  function luminance(hex) {
    const h = String(hex).replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
    const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  /** لوحة مؤقتة؛ للأشكال التي تحتاج قصًّا (مثل الهلال). */
  function offscreen(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    draw(c.getContext('2d'), c.width, c.height);
    return c;
  }

  function starPath(ctx, cx, cy, outer, inner, points, rotation = -Math.PI / 2) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = rotation + (i * Math.PI) / points;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  /** يقسّم النص إلى أسطر عند المسافات دون كسر الكلمات (يحفظ اتصال الحروف). */
  function wrapText(ctx, text, maxWidth) {
    const out = [];
    for (const paragraph of String(text).split('\n')) {
      const words = paragraph.trim().split(/\s+/).filter(Boolean);
      if (!words.length) { out.push(''); continue; }
      let line = words[0];
      for (let i = 1; i < words.length; i++) {
        const next = `${line} ${words[i]}`;
        if (ctx.measureText(next).width <= maxWidth) line = next;
        else { out.push(line); line = words[i]; }
      }
      out.push(line);
    }
    return out;
  }

  /* ───────────────── إحداثيات الصناديق ───────────────── */

  /**
   * مواضع الصناديق مكتوبة بنسب مئوية على ارتفاع مرجعي (قالب رأسي ٤:٥)،
   * فتبقى المسافات بين الأسطر ثابتة بصريًا عند تغيير المقاس.
   */
  function geometry(W, H) {
    const refH = W / REF_RATIO;
    return {
      refH,
      toPx: (f) => ({ x: (f.x / 100) * W, y: H / 2 + ((f.y - 50) / 100) * refH }),
      fromPx: (px, py) => ({ x: (px / W) * 100, y: 50 + ((py - H / 2) / refH) * 100 }),
    };
  }

  function fontStack(id) {
    return (FONTS[id] || FONTS.modern).stack;
  }

  function fontString(f, W) {
    return `${f.weight || '400'} ${Math.round(f.size * W)}px ${fontStack(f.font)}`;
  }

  /** يحوّل اسم الدور (ink/soft/accent) إلى لون الثيم، ويمرّر ما عداه كما هو. */
  function resolveColor(theme, color) {
    return theme[color] || color || theme.ink;
  }

  /**
   * يقيس صندوقًا: الأسطر، ارتفاع السطر، وإزاحة أول خط أساس عن أعلى الصندوق
   * (بنفس حساب CSS لـ line-height) كي يتطابق الرسم مع محرّر الواجهة.
   */
  function measureField(ctx, f, W) {
    const size = Math.round(f.size * W);
    ctx.font = fontString(f, W);
    const maxW = (f.w / 100) * W;
    const lines = wrapText(ctx, f.text || '', maxW);
    const lead = size * (f.line || 1.6);
    const m = ctx.measureText('مخ');
    const asc = m.fontBoundingBoxAscent || size * 0.95;
    const desc = m.fontBoundingBoxDescent || size * 0.3;
    const firstBaseline = (lead - (asc + desc)) / 2 + asc;
    let widest = 0;
    for (const line of lines) widest = Math.max(widest, ctx.measureText(line).width);
    return { size, lines, lead, firstBaseline, height: lines.length * lead, widest, maxW };
  }

  /** bgOnly: يرسم المستطيل الخلفي فقط (أثناء تحرير الصندوق في الواجهة). */
  function drawField(ctx, W, H, theme, f, bgOnly) {
    if (f.type === 'ornament') return bgOnly ? undefined : drawOrnament(ctx, W, H, theme, f);
    if (!String(f.text || '').trim()) return;

    const g = geometry(W, H);
    const at = g.toPx(f);
    const mm = measureField(ctx, f, W);

    if (f.bg) {                                   // مستطيل خلف النص (مثل اسم المولود)
      const pad = (f.pad || 0.03) * W;
      const boxW = Math.min(mm.widest + pad * 2.4, mm.maxW + pad * 2);
      ctx.fillStyle = resolveColor(theme, f.bg);
      roundRect(ctx, at.x - boxW / 2, at.y - pad * 0.7, boxW, mm.height + pad * 1.4, (f.radius || 0.03) * W);
      ctx.fill();
    }
    if (bgOnly) return;

    ctx.save();
    ctx.textAlign = f.align || 'center';
    ctx.fillStyle = resolveColor(theme, f.color);
    ctx.font = fontString(f, W);
    if (f.shadow) {
      ctx.shadowColor = alpha(resolveColor(theme, f.color), 0.28);
      ctx.shadowBlur = W * 0.02;
    }
    const anchor = f.align === 'right' ? at.x + mm.maxW / 2
      : f.align === 'left' ? at.x - mm.maxW / 2
        : at.x;
    let y = at.y + mm.firstBaseline;
    for (const line of mm.lines) {
      ctx.fillText(line, anchor, y);
      y += mm.lead;
    }
    ctx.restore();
  }

  /** فاصل زخرفي: خطّان ونجمة ثمانية. */
  function drawOrnament(ctx, W, H, theme, f) {
    const g = geometry(W, H);
    const at = g.toPx(f);
    const width = (f.w / 100) * W;
    const y = at.y;
    ctx.save();
    ctx.strokeStyle = alpha(theme.accent, 0.8);
    ctx.fillStyle = alpha(theme.accent, 0.95);
    ctx.lineWidth = Math.max(1, width * 0.006);
    const gap = width * 0.09;
    ctx.beginPath();
    ctx.moveTo(at.x - width / 2, y);
    ctx.lineTo(at.x - gap, y);
    ctx.moveTo(at.x + gap, y);
    ctx.lineTo(at.x + width / 2, y);
    ctx.stroke();
    starPath(ctx, at.x, y, gap * 0.62, gap * 0.24, 8, Math.PI / 8);
    ctx.fill();
    ctx.restore();
  }

  /* ───────────────── الخلفيات ───────────────── */

  /**
   * كل خلفية طبقتان: base تحت صورة المستخدم، وfront فوقها
   * (الأقواس والرسوم) كي لا يمحوها تدرّج الصورة.
   */
  const BACKGROUNDS = {
    gradient: {
      base(ctx, W, H, t) {
        const g = ctx.createLinearGradient(0, 0, W * 0.3, H);
        g.addColorStop(0, t.bg1);
        g.addColorStop(1, t.bg2);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        const glow = ctx.createRadialGradient(W * 0.5, H * 0.3, 0, W * 0.5, H * 0.3, W * 0.85);
        glow.addColorStop(0, alpha(t.glow, 0.35));
        glow.addColorStop(1, alpha(t.glow, 0));
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);
      },
    },

    /** عاجي بستارة ناعمة أعلى وقوس ذهبي أسفل (قالب عقد القران). */
    ivoryArc: {
      base(ctx, W, H, t) {
        ctx.fillStyle = t.bg1;
        ctx.fillRect(0, 0, W, H);

        const drape = ctx.createLinearGradient(0, 0, 0, H * 0.42);
        drape.addColorStop(0, alpha('#cfcbc3', 0.9));
        drape.addColorStop(1, alpha('#cfcbc3', 0));
        ctx.fillStyle = drape;
        ctx.fillRect(0, 0, W, H * 0.42);

        ctx.save();                                   // طيّات قماش خفيفة
        ctx.globalAlpha = 0.25;
        ctx.strokeStyle = '#ffffff';
        for (let i = 0; i < 9; i++) {
          const x = W * (0.05 + i * 0.11);
          ctx.lineWidth = W * (0.004 + (i % 3) * 0.004);
          ctx.beginPath();
          ctx.moveTo(x, -H * 0.02);
          ctx.quadraticCurveTo(x + W * 0.03, H * 0.16, x - W * 0.02, H * 0.36);
          ctx.stroke();
        }
        ctx.restore();

        const fade = ctx.createLinearGradient(0, H * 0.14, 0, H * 0.4);
        fade.addColorStop(0, alpha(t.bg1, 0));
        fade.addColorStop(1, t.bg1);
        ctx.fillStyle = fade;
        ctx.fillRect(0, H * 0.14, W, H * 0.27);
      },
      front(ctx, W, H, t) {
        ctx.save();                                   // القوس الذهبي السفلي
        ctx.beginPath();
        ctx.ellipse(W * 0.5, H * 1.12, W * 0.95, H * 0.22, 0, Math.PI, Math.PI * 2);
        ctx.closePath();
        const gold = ctx.createLinearGradient(0, H * 0.9, W, H);
        gold.addColorStop(0, '#caa75f');
        gold.addColorStop(0.5, '#e9d7a4');
        gold.addColorStop(1, '#b08b3f');
        ctx.fillStyle = gold;
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(W * 0.5, H * 1.145, W * 0.95, H * 0.22, 0, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fillStyle = t.bg1;
        ctx.fill();
        ctx.restore();
      },
    },

    /** زيتي فاتح مع شرائط مثلثة وسرير مولود (قالب قدوم المولود). */
    sageBunting: {
      base(ctx, W, H, t) {
        const g = ctx.createLinearGradient(0, 0, W * 0.2, H);
        g.addColorStop(0, '#f4f6f2');
        g.addColorStop(0.55, t.bg1);
        g.addColorStop(1, t.bg2);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      },
      front(ctx, W, H, t) {
        ctx.save();                                   // كتلة ناعمة أسفل اليسار
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(W * 0.22, H * 0.9, W * 0.55, H * 0.14, -0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        buntingLine(ctx, W, H, [0, H * 0.035], [W * 0.46, H * 0.085], t);
        buntingLine(ctx, W, H, [W * 0.08, H * 0.015], [W * 0.5, H * 0.045], t, 0.6);
        crib(ctx, W, H, t);
        foliage(ctx, W * 0.72, H * 0.9, W * 0.085, t);
        foliage(ctx, W * 0.19, H * 0.92, W * 0.06, t);
        babyBalloons(ctx, W * 0.84, H * 0.8, W * 0.042, t);
      },
    },
  };

  function buntingLine(ctx, W, H, from, to, t, fade = 1) {
    const colors = ['#ffffff', '#d7e0d6', '#efe6cf', '#c9d6c8'];
    ctx.save();
    ctx.globalAlpha = 0.9 * fade;
    ctx.strokeStyle = alpha(t.soft, 0.7);
    ctx.lineWidth = Math.max(1, W * 0.002);
    const sag = H * 0.025;
    ctx.beginPath();
    ctx.moveTo(from[0], from[1]);
    ctx.quadraticCurveTo((from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + sag, to[0], to[1]);
    ctx.stroke();
    const n = 6;
    for (let i = 0; i <= n; i++) {
      const p = i / n;
      const x = (1 - p) ** 2 * from[0] + 2 * (1 - p) * p * ((from[0] + to[0]) / 2) + p ** 2 * to[0];
      const y = (1 - p) ** 2 * from[1] + 2 * (1 - p) * p * ((from[1] + to[1]) / 2 + sag) + p ** 2 * to[1];
      const s = W * 0.028;
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.moveTo(x - s / 2, y);
      ctx.lineTo(x + s / 2, y);
      ctx.lineTo(x, y + s * 1.2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function crib(ctx, W, H, t) {
    const cx = W * 0.5;
    const base = H * 0.925;
    const s = W * 0.16;
    const ink = '#33504a';
    ctx.save();
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineWidth = Math.max(2, W * 0.004);
    ctx.lineCap = 'round';

    ctx.beginPath();                                 // الأرجل المتقاطعة
    ctx.moveTo(cx - s * 0.6, base);
    ctx.lineTo(cx - s * 0.15, base - s * 0.55);
    ctx.moveTo(cx - s * 0.15, base);
    ctx.lineTo(cx - s * 0.6, base - s * 0.55);
    ctx.moveTo(cx + s * 0.6, base);
    ctx.lineTo(cx + s * 0.15, base - s * 0.55);
    ctx.moveTo(cx + s * 0.15, base);
    ctx.lineTo(cx + s * 0.6, base - s * 0.55);
    ctx.stroke();

    const topY = base - s * 0.95;                    // جسم السرير
    ctx.beginPath();
    ctx.moveTo(cx - s, topY);
    ctx.quadraticCurveTo(cx, topY + s * 0.95, cx + s, topY);
    ctx.lineTo(cx + s, topY - s * 0.04);
    ctx.lineTo(cx - s, topY - s * 0.04);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#f4f6f2';                     // قضبان
    ctx.lineWidth = Math.max(1, W * 0.0022);
    for (let i = 1; i < 9; i++) {
      const x = cx - s + (i * s * 2) / 9;
      const depth = Math.cos(((x - cx) / s) * 1.1) * s * 0.42;
      ctx.beginPath();
      ctx.moveTo(x, topY + s * 0.04);
      ctx.lineTo(x, topY + depth);
      ctx.stroke();
    }

    ctx.strokeStyle = ink;                           // غطاء السرير
    ctx.lineWidth = Math.max(2, W * 0.0035);
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.98, topY - s * 0.02);
      ctx.quadraticCurveTo(cx - s * (0.9 - i * 0.26), topY - s * (0.62 + i * 0.05), cx - s * (0.1 - i * 0.22), topY - s * 0.02);
      ctx.stroke();
    }
    ctx.beginPath();                                 // قائم صغير
    ctx.moveTo(cx + s * 0.1, topY - s * 0.02);
    ctx.lineTo(cx + s * 0.1, topY - s * 0.72);
    ctx.stroke();
    ctx.restore();
  }

  function foliage(ctx, x, y, s, t) {
    ctx.save();
    ctx.strokeStyle = alpha(t.ink, 0.55);
    ctx.lineWidth = Math.max(1, s * 0.03);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.28;
      const ex = x + Math.cos(a) * s;
      const ey = y + Math.sin(a) * s;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(a) * s * 0.4, y + Math.sin(a) * s * 0.75, ex, ey);
      ctx.stroke();
      ctx.fillStyle = alpha(t.ink, 0.35);
      ctx.beginPath();
      ctx.ellipse(ex, ey, s * 0.07, s * 0.12, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function babyBalloons(ctx, x, y, r, t) {
    const colors = ['#9fb6ad', '#e3dcc2', '#d9c86a'];
    ctx.save();
    colors.forEach((c, i) => {
      const bx = x + (i - 1) * r * 1.5;
      const by = y + (i === 1 ? -r * 0.9 : 0);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(bx, by, r, r * 1.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = alpha(t.ink, 0.45);
      ctx.lineWidth = Math.max(1, r * 0.05);
      ctx.beginPath();
      ctx.moveTo(bx, by + r * 1.2);
      ctx.quadraticCurveTo(bx + r * 0.4, by + r * 2.4, x, y + r * 3.4);
      ctx.stroke();
    });
    ctx.restore();
  }

  /** نقشة نجوم ثمانية خفيفة تعطي ملمس الورق المزخرف. */
  function paintPattern(ctx, W, H, t, seed) {
    const step = W / 9;
    ctx.save();
    ctx.globalAlpha = luminance(t.bg1) > 0.5 ? 0.07 : 0.06;
    ctx.strokeStyle = t.accent;
    ctx.lineWidth = Math.max(1, W * 0.0014);
    const r = rng(seed);
    for (let y = step * 0.5; y < H + step; y += step) {
      for (let x = step * 0.5; x < W + step; x += step) {
        const jitter = (r() - 0.5) * step * 0.12;
        starPath(ctx, x + jitter, y + jitter, step * 0.26, step * 0.1, 8, Math.PI / 8);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function paintFrame(ctx, W, H, t) {
    const m = W * 0.055;
    ctx.save();
    ctx.strokeStyle = alpha(t.accent, 0.75);
    ctx.lineWidth = Math.max(1.5, W * 0.0028);
    roundRect(ctx, m, m, W - m * 2, H - m * 2, W * 0.03);
    ctx.stroke();
    const inner = m + W * 0.016;
    ctx.strokeStyle = alpha(t.accent, 0.3);
    ctx.lineWidth = Math.max(1, W * 0.0016);
    roundRect(ctx, inner, inner, W - inner * 2, H - inner * 2, W * 0.022);
    ctx.stroke();
    ctx.fillStyle = alpha(t.accent, 0.9);
    const d = W * 0.011;
    for (const [x, y] of [[m, m], [W - m, m], [m, H - m], [W - m, H - m]]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-d / 2, -d / 2, d, d);
      ctx.restore();
    }
    ctx.restore();
  }

  /* ───────────────── صورة الخلفية ───────────────── */

  function paintPhoto(ctx, W, H, t, img, mode, opacity) {
    const ratio = Math.max(W / img.width, H / img.height);
    const dw = img.width * ratio;
    const dh = img.height * ratio;
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
    ctx.restore();

    if (mode === 'top') {                 // تلاشٍ إلى لون البطاقة لإبقاء النص واضحًا
      const fade = ctx.createLinearGradient(0, H * 0.12, 0, H * 0.46);
      fade.addColorStop(0, alpha(t.bg1, 0));
      fade.addColorStop(1, t.bg1);
      ctx.fillStyle = fade;
      ctx.fillRect(0, H * 0.12, W, H * 0.35);
      ctx.fillStyle = t.bg1;
      ctx.fillRect(0, H * 0.46, W, H * 0.54);
    } else {
      ctx.fillStyle = alpha(t.bg2, 0.45);
      ctx.fillRect(0, 0, W, H);
    }
  }

  /* ───────────────── الزخارف ───────────────── */

  /** نسبة الارتفاع التي تحجزها الزخرفة أعلى البطاقة. */
  const MOTIF_RESERVE = {
    crescent: 0.16, lanterns: 0.17, rings: 0.17, cap: 0.17, balloons: 0.15,
  };

  const MOTIFS = {
    none() {},

    crescent(ctx, W, H, t, seed, band) {
      const r = Math.min(W * 0.115, band.h * 0.44);
      const moon = offscreen(r * 2.2, r * 2.2, (c, w, h) => {
        c.fillStyle = t.accent;
        c.beginPath();
        c.arc(w / 2, h / 2, r, 0, Math.PI * 2);
        c.fill();
        c.globalCompositeOperation = 'destination-out';
        c.beginPath();
        c.arc(w / 2 - r * 0.42, h / 2 - r * 0.12, r * 0.86, 0, Math.PI * 2);
        c.fill();
      });
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.drawImage(moon, W * 0.5 - moon.width / 2, band.cy - moon.height / 2);
      ctx.restore();

      const rand = rng(seed);
      ctx.save();
      ctx.fillStyle = alpha(t.accent, 0.7);
      for (let i = 0; i < 14; i++) {
        starPath(ctx, rand() * W, rand() * H * 0.42, W * (0.006 + rand() * 0.012), W * 0.003, 5);
        ctx.globalAlpha = 0.25 + rand() * 0.5;
        ctx.fill();
      }
      ctx.restore();
    },

    lanterns(ctx, W, H, t, seed, band) {
      const rand = rng(seed);
      ctx.save();
      for (let i = 0; i < 5; i++) {
        const x = W * (0.1 + i * 0.2) + (rand() - 0.5) * W * 0.04;
        const s = Math.min(W * (0.032 + rand() * 0.018), band.h * 0.4);
        const drop = band.top + rand() * Math.max(0, band.h - s * 1.7);
        ctx.globalAlpha = 0.45 + rand() * 0.3;
        ctx.strokeStyle = alpha(t.accent, 0.8);
        ctx.fillStyle = alpha(t.accent, 0.5);
        ctx.lineWidth = Math.max(1, W * 0.0018);
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, drop);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x - s * 0.5, drop);
        ctx.lineTo(x + s * 0.5, drop);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x - s * 0.5, drop + s * 0.1);
        ctx.lineTo(x + s * 0.5, drop + s * 0.1);
        ctx.lineTo(x + s * 0.34, drop + s * 1.3);
        ctx.lineTo(x - s * 0.34, drop + s * 1.3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, drop + s * 1.45, s * 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    geometric(ctx, W, H, t) {
      const s = W * 0.026;
      const top = H * 0.14;
      const bottom = H * 0.86;
      const steps = Math.max(4, Math.round((bottom - top) / (s * 2.9)));
      ctx.save();
      ctx.strokeStyle = alpha(t.accent, 0.42);
      ctx.lineWidth = Math.max(1, W * 0.0018);
      for (let i = 0; i <= steps; i++) {
        const y = top + (i * (bottom - top)) / steps;
        for (const x of [W * 0.105, W * 0.895]) {
          starPath(ctx, x, y, s, s * 0.42, 8, Math.PI / 8);
          ctx.stroke();
          starPath(ctx, x, y, s * 0.55, s * 0.23, 8, 0);
          ctx.stroke();
        }
      }
      ctx.restore();
    },

    rings(ctx, W, H, t, seed, band) {
      const r = Math.min(W * 0.08, band.h * 0.4);
      const cy = band.cy + r * 0.12;
      ctx.save();
      ctx.strokeStyle = alpha(t.accent, 0.75);
      ctx.lineWidth = Math.max(2, W * 0.008);
      ctx.beginPath();
      ctx.arc(W * 0.5 - r * 0.72, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(W * 0.5 + r * 0.72, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = alpha(t.accent, 0.9);
      starPath(ctx, W * 0.5, cy - r * 1.35, W * 0.016, W * 0.006, 4);
      ctx.fill();
      ctx.restore();
    },

    floral(ctx, W, H, t, seed) {
      const rand = rng(seed);
      const flower = (cx, cy, s, a) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.globalAlpha = a;
        ctx.fillStyle = alpha(t.accent, 0.55);
        for (let i = 0; i < 6; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI) / 3);
          ctx.beginPath();
          ctx.ellipse(0, -s * 0.6, s * 0.28, s * 0.6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = alpha(t.ink, 0.35);
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };
      for (const [bx, by] of [[0.14, 0.12], [0.86, 0.12], [0.12, 0.88], [0.88, 0.88]]) {
        for (let i = 0; i < 3; i++) {
          flower(W * bx + (rand() - 0.5) * W * 0.12, H * by + (rand() - 0.5) * H * 0.07,
            W * (0.03 + rand() * 0.03), 0.4 + rand() * 0.4);
        }
      }
    },

    cap(ctx, W, H, t, seed, band) {
      const cx = W * 0.5;
      const s = Math.min(W * 0.115, band.h * 0.62);
      const cy = band.cy - s * 0.1;
      ctx.save();
      ctx.fillStyle = alpha(t.accent, 0.9);
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 0.42);
      ctx.lineTo(cx + s, cy);
      ctx.lineTo(cx, cy + s * 0.42);
      ctx.lineTo(cx - s, cy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = alpha(t.accent, 0.65);
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.45, cy + s * 0.2);
      ctx.lineTo(cx + s * 0.45, cy + s * 0.2);
      ctx.lineTo(cx + s * 0.38, cy + s * 0.62);
      ctx.lineTo(cx - s * 0.38, cy + s * 0.62);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = alpha(t.accent, 0.9);
      ctx.lineWidth = Math.max(1.5, W * 0.0028);
      ctx.beginPath();
      ctx.moveTo(cx + s * 0.9, cy + s * 0.05);
      ctx.quadraticCurveTo(cx + s * 1.15, cy + s * 0.45, cx + s * 1.02, cy + s * 0.78);
      ctx.stroke();
      ctx.fillStyle = alpha(t.accent, 0.9);
      ctx.beginPath();
      ctx.arc(cx + s * 1.02, cy + s * 0.86, s * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    stars(ctx, W, H, t, seed) {
      const rand = rng(seed);
      ctx.save();
      for (let i = 0; i < 26; i++) {
        const s = W * (0.005 + rand() * 0.018);
        ctx.globalAlpha = 0.12 + rand() * 0.45;
        ctx.fillStyle = rand() > 0.3 ? t.accent : t.ink;
        starPath(ctx, rand() * W, rand() * H, s, s * 0.4, rand() > 0.5 ? 4 : 5);
        ctx.fill();
      }
      ctx.restore();
    },

    balloons(ctx, W, H, t, seed, band) {
      const rand = rng(seed);
      const colors = [t.accent, t.ink, t.soft];
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const x = W * (0.16 + i * 0.23) + (rand() - 0.5) * W * 0.05;
        const ry = Math.min(W * (0.042 + rand() * 0.016), band.h * 0.34);
        const rx = ry / 1.25;
        const y = band.top + ry + rand() * Math.max(0, band.h - ry * 2.1);
        ctx.globalAlpha = 0.5 + rand() * 0.3;
        ctx.fillStyle = alpha(colors[i % colors.length], 0.6);
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = alpha(t.accent, 0.5);
        ctx.lineWidth = Math.max(1, W * 0.0015);
        ctx.beginPath();
        ctx.moveTo(x, y + ry);
        ctx.quadraticCurveTo(x + rx * 0.6, y + ry * 2.1, x, y + ry * 3);
        ctx.stroke();
      }
      ctx.restore();
    },

    confetti(ctx, W, H, t, seed) {
      const rand = rng(seed);
      const colors = [t.accent, t.ink, t.soft, t.glow];
      ctx.save();
      for (let i = 0; i < 70; i++) {
        const s = W * (0.006 + rand() * 0.014);
        ctx.save();
        ctx.translate(rand() * W, rand() * H);
        ctx.rotate(rand() * Math.PI);
        ctx.globalAlpha = 0.18 + rand() * 0.45;
        ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
        if (rand() > 0.45) ctx.fillRect(-s / 2, -s / 6, s, s / 3);
        else {
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    },

    palm(ctx, W, H, t, seed) {
      const draw = (cx, baseY, s, a) => {
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = alpha(t.accent, 0.8);
        ctx.lineWidth = Math.max(2, s * 0.06);
        ctx.beginPath();
        ctx.moveTo(cx, baseY);
        ctx.quadraticCurveTo(cx - s * 0.1, baseY - s * 0.6, cx, baseY - s);
        ctx.stroke();
        ctx.lineWidth = Math.max(1.5, s * 0.04);
        for (let i = 0; i < 7; i++) {
          const dir = i % 2 === 0 ? 1 : -1;
          const spread = 0.35 + (i / 7) * 0.8;
          ctx.beginPath();
          ctx.moveTo(cx, baseY - s);
          ctx.quadraticCurveTo(cx + dir * s * 0.5 * spread, baseY - s * 1.45,
            cx + dir * s * 0.95 * spread, baseY - s * 0.95);
          ctx.stroke();
        }
        ctx.restore();
      };
      draw(W * 0.19, H * 0.9, W * 0.17, 0.55);
      draw(W * 0.81, H * 0.9, W * 0.13, 0.4);
      const rand = rng(seed);
      ctx.save();
      ctx.fillStyle = alpha(t.accent, 0.5);
      for (let i = 0; i < 10; i++) {
        starPath(ctx, rand() * W, rand() * H * 0.3, W * (0.005 + rand() * 0.01), W * 0.003, 5);
        ctx.globalAlpha = 0.2 + rand() * 0.4;
        ctx.fill();
      }
      ctx.restore();
    },

    arabesque(ctx, W, H, t) {
      const s = W * 0.17;
      const corner = (x, y, sx, sy) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(sx, sy);
        ctx.strokeStyle = alpha(t.accent, 0.55);
        ctx.lineWidth = Math.max(1.5, W * 0.0024);
        ctx.beginPath();
        ctx.moveTo(0, s);
        ctx.bezierCurveTo(s * 0.1, s * 0.45, s * 0.45, s * 0.1, s, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, s * 0.62);
        ctx.bezierCurveTo(s * 0.2, s * 0.5, s * 0.5, s * 0.2, s * 0.62, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(s * 0.33, s * 0.33);
        ctx.quadraticCurveTo(s * 0.62, s * 0.26, s * 0.72, s * 0.52);
        ctx.quadraticCurveTo(s * 0.4, s * 0.56, s * 0.33, s * 0.33);
        ctx.fillStyle = alpha(t.accent, 0.3);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };
      const m = W * 0.085;
      corner(m, m, 1, 1);
      corner(W - m, m, -1, 1);
      corner(m, H - m, 1, -1);
      corner(W - m, H - m, -1, -1);
    },
  };

  /* ───────────────── الرسم الرئيسي ───────────────── */

  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} state  template, theme, size, fields[], pattern, motif, photo
   * @param {object} [opts] skipField: معرّف صندوق قيد التحرير فلا يُرسم مرتين
   */
  function render(canvas, state, opts = {}) {
    const tpl = TEMPLATES[state.template] || TEMPLATES.nikah;
    const theme = THEMES[state.theme] || THEMES[tpl.theme];
    const size = SIZES[state.size] || SIZES.portrait;
    const W = size.w;
    const H = size.h;

    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);
    ctx.textBaseline = 'alphabetic';
    if ('direction' in ctx) ctx.direction = 'rtl';

    const seed = hash(`${tpl.id}|${theme.id}|${size.id}`);
    const bg = BACKGROUNDS[tpl.background] || BACKGROUNDS.gradient;
    bg.base(ctx, W, H, theme, seed);
    if (state.photo) paintPhoto(ctx, W, H, theme, state.photo, tpl.photoMode, state.photoOpacity ?? 1);
    if (bg.front) bg.front(ctx, W, H, theme, seed);
    if (state.pattern && tpl.background === 'gradient') paintPattern(ctx, W, H, theme, seed);

    const reserve = state.motif ? (MOTIF_RESERVE[tpl.motif] || 0) : 0;
    const band = { top: H * 0.105, h: H * reserve, bottom: H * (0.105 + reserve), cy: H * (0.105 + reserve / 2) };
    if (state.motif) (MOTIFS[tpl.motif] || MOTIFS.none)(ctx, W, H, theme, seed, band);
    if (tpl.frame) paintFrame(ctx, W, H, theme);

    for (const f of state.fields) drawField(ctx, W, H, theme, f, f.id === opts.skipField);
    return { width: W, height: H };
  }

  return {
    render, geometry, measureField, fontString, fontStack, resolveColor,
    MOTIF_RESERVE, helpers: { alpha, luminance, rng, hash, wrapText },
  };
})();
