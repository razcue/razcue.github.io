#!/usr/bin/env node
// @name: templates
// @summary: The four social post templates (HTML and CSS) that social-posts.mjs renders
// @usage: imported by scripts/social/social-posts.mjs
// @tags: [social]

export const SIZES = {
  landscape: { width: 1200, height: 630 },
  portrait: { width: 1080, height: 1350 },
  story: { width: 1080, height: 1920 },
};

const LABELS = {
  en: {
    article: 'Article',
    feature: 'New',
    before: 'Before',
    after: 'After',
    swipe: 'Swipe',
    online: 'Online',
  },
  es: {
    article: 'Artículo',
    feature: 'Nuevo',
    before: 'Antes',
    after: 'Después',
    swipe: 'Desliza',
    online: 'En línea',
  },
};

// `slides` turns the texts of one language into one object per image
export const TEMPLATES = {
  article: {
    sizes: ['landscape', 'portrait', 'story'],
    required: ['title'],
    slides: (texts) => [{ kind: 'article', ...texts }],
  },
  carousel: {
    sizes: ['portrait', 'story'],
    required: ['title', 'steps', 'closing'],
    slides: ({ title, text, steps, closing }) => [
      { kind: 'cover', title, text },
      ...steps.map((step, index) => ({
        kind: 'step',
        number: index + 1,
        ...step,
      })),
      { kind: 'closing', ...closing },
    ],
  },
  feature: {
    sizes: ['landscape', 'portrait', 'story'],
    required: ['title'],
    slides: (texts) => [{ kind: 'feature', ...texts }],
  },
  'before-after': {
    sizes: ['landscape', 'portrait', 'story'],
    required: ['title', 'metric', 'before', 'after'],
    slides: (texts) => [{ kind: 'before-after', ...texts }],
  },
};

const escapeHtml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

/** Escapes a text and highlights what is between *asterisks*. */
export const rich = (value) =>
  escapeHtml(value).replace(/\*([^*]+)\*/g, '<em>$1</em>');

/** "3.2 s" -> 3.2, to draw the bars to scale; null when there is no number. */
export const amount = (value) => {
  const match = String(value).match(/\d+(?:[.,]\d+)?/);
  return match ? Number(match[0].replace(',', '.')) : null;
};

const heading = ({ title, text }) => `
  <h1>${rich(title)}</h1>
  ${text ? `<p class="lead">${rich(text)}</p>` : ''}`;

const chat = ({ question, answer }, labels) => `
  <div class="window">
    <div class="bar"><i></i><i></i><i></i><span>${labels.online}</span></div>
    <div class="chat">
      <p class="question">${rich(question)}</p>
      <p class="answer"><b>×</b>${rich(answer)}</p>
    </div>
  </div>`;

const devices = ({ phone, desktop }) =>
  phone || desktop
    ? `<div class="devices ${phone && desktop ? 'both' : ''}">
        ${desktop ? `<img class="desktop" src="${desktop}">` : ''}
        ${phone ? `<img class="phone" src="${phone}">` : ''}
      </div>`
    : '';

const metric = ({ metric: name, before, after, result }, labels) => {
  const [first, last] = [amount(before), amount(after)];
  const most = Math.max(first, last);
  const row = (label, value, number, type) => `
    <div class="row ${type}">
      <span class="label">${labels[label]}</span>
      <strong>${rich(value)}</strong>
      ${most ? `<div class="track"><div style="width:${(number / most) * 100}%"></div></div>` : ''}
    </div>`;
  return `
    <div class="metric">
      <p class="name">${rich(name)}</p>
      ${row('before', before, first, 'old')}
      ${row('after', after, last, 'new')}
      ${result ? `<p class="result">${rich(result)}</p>` : ''}
    </div>`;
};

const points = (list) =>
  list?.length
    ? `<ul>${list.map((point) => `<li>${rich(point)}</li>`).join('')}</ul>`
    : '';

const BODIES = {
  article: (slide, labels, screens) => ({
    text: heading(slide),
    visual: slide.chat ? chat(slide.chat, labels) : devices(screens),
  }),
  cover: (slide) => ({ text: heading(slide) }),
  step: (slide) => ({
    text: `<div class="number">${slide.number}</div>${heading(slide)}`,
  }),
  closing: (slide) => ({ text: heading(slide) }),
  feature: (slide, _labels, screens) => ({
    text: heading(slide) + points(slide.points),
    visual: devices(screens),
  }),
  'before-after': (slide, labels) => ({
    text: heading(slide),
    visual: metric(slide, labels),
  }),
};

export function renderSlide({ template, locale, size, slide, screens = {} }) {
  const labels = LABELS[locale];
  const { text, visual } = BODIES[slide.kind](slide, labels, screens);
  const { width, height } = SIZES[size];
  const tag = slide.tag ?? labels[template];
  const last = slide.page === slide.pages;
  return `<!doctype html><html lang="${locale}"><meta charset="utf-8">
<style>:root{--width:${width}px;--height:${height}px}${CSS}</style>
<body class="${size} ${slide.kind}">
  <header>
    <div class="brand">${LOGO}<span>Rayko Azcue</span></div>
    ${slide.pages > 1 ? `<div class="dots">${Array.from({ length: slide.pages }, (_, index) => `<i class="${index + 1 === slide.page ? 'on' : ''}"></i>`).join('')}</div>` : ''}
    ${tag && slide.pages === 1 ? `<div class="tag">${rich(tag)}</div>` : ''}
  </header>
  <main class="content ${visual ? 'split' : ''}">
    <div class="text">${text}</div>
    ${visual ? `<div class="visual">${visual}</div>` : ''}
  </main>
  <footer>
    <span>razcue.github.io</span>
    ${slide.pages > 1 && !last ? `<span class="swipe">${labels.swipe} →</span>` : ''}
  </footer>
</body></html>`;
}

const LOGO = `<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#112240"/><path d="M9 10l5 6-5 6" fill="none" stroke="#64ffda" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="16" y="20" width="7" height="2.5" rx="1" fill="#64ffda"/></svg>`;

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{--fit:1;--title:92px;--lead:42px;--small:30px;--side:84px;
  width:var(--width);height:var(--height);overflow:hidden;position:relative;
  display:flex;flex-direction:column;padding:76px var(--side);
  font-family:'Ubuntu Sans',Ubuntu,'Noto Sans',sans-serif;color:#e6f1ff;
  background:
    linear-gradient(rgba(136,146,176,.07) 1px,transparent 1px) 0 0/54px 54px,
    linear-gradient(90deg,rgba(136,146,176,.07) 1px,transparent 1px) 0 0/54px 54px,
    radial-gradient(70% 45% at 85% 100%,rgba(100,255,218,.17),transparent 70%),
    radial-gradient(70% 40% at 0 0,rgba(3,105,161,.45),transparent 70%),#0a192f}
/* Instagram covers the top and bottom of a story with its own controls */
.story{padding-top:250px;padding-bottom:330px}
.landscape{--title:62px;--lead:27px;--small:22px;--side:64px;padding-block:46px}
header,footer{display:flex;justify-content:space-between;align-items:center;
  flex:none;font-size:var(--small);color:#a8b2d1}
.brand{display:flex;align-items:center;gap:.6em;font-weight:600;color:#e6f1ff}
.brand svg{width:1.9em}
.tag{color:#64ffda;font-weight:600;border:2px solid rgba(100,255,218,.45);
  border-radius:99px;padding:.3em .95em}
.dots{display:flex;gap:10px}
.dots i{width:14px;height:14px;border-radius:9px;background:#2b3d5f}
.dots .on{width:44px;background:#64ffda}
.swipe{color:#64ffda;font-weight:600}
.content{flex:1;min-height:0;display:flex;flex-direction:column;
  /* safe: text that doesn't fit overflows at the bottom, where FIT sees it */
  justify-content:safe center;gap:56px;padding-block:44px}
.landscape .content{padding-block:24px;gap:56px}
.landscape .split{flex-direction:row;align-items:center}
.landscape .split>*{flex:1;min-width:0}
h1{font-size:calc(var(--title)*var(--fit));line-height:1.08;font-weight:800;
  letter-spacing:-.02em;text-wrap:balance}
em{font-style:normal;color:#64ffda}
.lead{font-size:calc(var(--lead)*var(--fit));line-height:1.4;color:#a8b2d1;
  margin-top:.8em;text-wrap:pretty}
.lead em{color:#e6f1ff;font-weight:600}
.cover{--title:122px;--lead:46px}
.step{--title:88px;--lead:48px}
.closing{--title:104px;--lead:48px}
.number{font-size:calc(300px*var(--fit));line-height:.8;font-weight:800;
  color:#64ffda;margin-bottom:.24em;letter-spacing:-.04em}
ul{list-style:none;margin-top:1.1em;display:grid;gap:.5em;
  font-size:calc(var(--lead)*var(--fit));line-height:1.3}
li{padding-left:1.3em;position:relative}
li::before{content:'';position:absolute;left:.1em;top:.38em;width:.5em;height:.5em;
  border:3px solid #64ffda;transform:rotate(45deg)}
.window{background:#112240;border:2px solid #2b3d5f;border-radius:26px;overflow:hidden;
  box-shadow:0 34px 70px rgba(0,0,0,.45);font-size:36px}
.landscape .window{font-size:24px;border-radius:18px}
.bar{display:flex;align-items:center;gap:.4em;padding:.8em 1em;border-bottom:2px solid #2b3d5f}
.bar i{width:.5em;height:.5em;border-radius:9px;background:#2b3d5f}
.bar span{margin-left:auto;color:#4ade80;font-weight:600;font-size:.85em}
.bar span::before{content:'';display:inline-block;width:.5em;height:.5em;border-radius:9px;
  background:#4ade80;margin-right:.45em;vertical-align:.08em}
.chat{display:flex;flex-direction:column;gap:1em;padding:1.5em 1em}
.chat p{padding:.7em 1em;border-radius:.8em;max-width:88%}
.question{align-self:flex-end;background:#0369a1;color:#fff}
.answer{align-self:flex-start;color:#fca5a5;border:2px solid #f87171;background:rgba(248,113,113,.12);
  display:flex;align-items:center;gap:.6em}
.answer b{flex:none;width:1.2em;height:1.2em;border-radius:99px;background:#f87171;color:#112240;
  display:grid;place-items:center;line-height:1}
.devices{position:relative;display:flex;justify-content:center;align-items:center}
.devices img{display:block;object-fit:cover;object-position:top;background:#112240;
  box-shadow:0 34px 70px rgba(0,0,0,.55)}
.desktop{width:100%;aspect-ratio:16/10;border-radius:20px;border:2px solid #3a507a}
.phone{height:560px;aspect-ratio:1/2;border-radius:46px;border:9px solid #1d3157}
.story .phone{height:640px}
.landscape .phone{height:440px;border-radius:32px;border-width:7px}
.both .desktop{width:88%;margin-right:12%}
.both .phone{position:absolute;right:0;bottom:-24px;height:460px;border-radius:34px;border-width:7px}
.landscape .both .phone{height:290px;border-radius:24px;border-width:5px}
.metric{background:rgba(17,34,64,.85);border:2px solid #2b3d5f;border-radius:30px;padding:46px;
  font-size:37px;display:grid;gap:28px}
.landscape .metric{font-size:23px;padding:32px;gap:20px;border-radius:22px}
.name{color:#a8b2d1}
.row{display:grid;grid-template-columns:1fr auto;align-items:baseline;gap:.25em 1em}
.row strong{font-size:2.3em;line-height:1.1;font-weight:800;letter-spacing:-.02em}
.old strong{color:#a8b2d1}
.new strong,.new .label{color:#64ffda}
.label{font-weight:600}
.track{grid-column:1/-1;height:.6em;border-radius:9px;background:#0a192f;overflow:hidden}
.track div{height:100%;border-radius:9px;background:#64748b}
.new .track div{background:#64ffda}
.result{border-top:2px solid #2b3d5f;padding-top:.9em;line-height:1.35}
.result em{font-weight:800}
`;
