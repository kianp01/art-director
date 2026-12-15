# Techniques: copy-paste recipes

Each heading carries the technique id used in `library/signatures.json`. The recipes use no dependencies, assume CSS variables `--bg --ink --accent`, and respect reduced motion. Adapt them to the direction: a recipe is a material, not a design.

---

## `grain` Film grain overlay

```css
.grain::after {
  content: ""; position: fixed; inset: 0; pointer-events: none; z-index: 100; opacity: .09;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
/* "tape" motion: shift the grain each frame, desktop only */
@media (prefers-reduced-motion: no-preference) and (hover: hover) {
  .grain::after { inset: -100px; animation: grain .8s steps(5) infinite; }
}
@keyframes grain { 0%{translate:0 0} 20%{translate:-40px 20px} 40%{translate:30px -30px} 60%{translate:-20px 40px} 80%{translate:40px 10px} }
```
Use `mix-blend-mode: multiply` on light grounds for an ink-like grain, but don't animate blended layers on mobile.

---

## `variable-axes` Living variable type

```html
<h1 class="elastic">Stretch</h1>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anybody:ital,wdth,wght@0,50..150,100..900;1,50..150,100..900&display=swap">
```
```css
.elastic { font-family: "Anybody", sans-serif; font-variation-settings: "wdth" var(--w, 100), "wght" var(--g, 700); }
```
```js
{
  const root = document.documentElement;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    addEventListener('pointermove', (e) => {
      root.style.setProperty('--w', (50 + 100 * e.clientX / innerWidth).toFixed(1));
      root.style.setProperty('--g', (200 + 700 * e.clientY / innerHeight).toFixed(0));
    }, { passive: true });
  }
}
```
Per-letter wave: split letters (see `split-letters`), then give each `--w: calc(100 + 50 * sin(...))` via JS or a staggered keyframe animating `font-variation-settings`.

---

## `scroll-driven` Scroll-linked progress, logo shrink, tracing line

```css
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: scroll()) {
    /* reading progress */
    .progress { position: fixed; inset: 0 0 auto; height: 3px; background: var(--accent); transform-origin: 0 50%;
                animation: grow linear both; animation-timeline: scroll(root); }
    /* wordmark that shrinks into the header over the first 70vh */
    .wordmark { position: sticky; top: .5rem; transform-origin: 0 0;
                animation: shrink linear both; animation-timeline: scroll(root); animation-range: 0 70vh; }
    /* SVG path drawing itself as its section passes */
    .trace path { stroke-dasharray: 1; stroke-dashoffset: 1;
                  animation: draw linear both; animation-timeline: view(); animation-range: entry 10% exit 40%; }
  }
}
@keyframes grow   { from { transform: scaleX(0); } }
@keyframes shrink { to { transform: scale(.14); } }
@keyframes draw   { to { stroke-dashoffset: 0; } }
```
Give the path `pathLength="1"` so `dasharray: 1` covers its whole length. To attach a timeline to an ancestor's scroll, use `view-timeline-name: --sec` on the section and `animation-timeline: --sec` on the child.

---

## `sticky-stack` Stacking sheets

```html
<div class="stack">
  <section style="--i:0">…</section><section style="--i:1">…</section><section style="--i:2">…</section>
</div>
```
```css
.stack > section {
  position: sticky; top: calc(var(--i) * 1.25rem + 1rem);
  min-height: 85svh; background: var(--bg); border-top: 1px solid var(--ink);
  box-shadow: 0 -1px 0 var(--ink);
  rotate: calc((var(--i) - 1) * 0.4deg);   /* optional: paper-pile feel */
}
```

---

## `clip-reveal` Clip-path wipe

```css
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .wipe { animation: wipe linear both; animation-timeline: view(); animation-range: entry 0% cover 45%; }
  }
}
@keyframes wipe { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
```
Variations: `inset(100% 0 0 0)` (rise), `circle(0% at 50% 50%)` → `circle(75%)` (iris), `polygon()` diagonals.

---

## `duotone-halftone` Duotone filter and halftone canvas

**Duotone (SVG filter).** `tableValues` maps black to the first colour and white to the second (each channel 0–1):
```html
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <filter id="duotone" color-interpolation-filters="sRGB">
    <feColorMatrix type="matrix" values=".33 .33 .33 0 0  .33 .33 .33 0 0  .33 .33 .33 0 0  0 0 0 1 0"/>
    <feComponentTransfer>
      <!-- shadows #0B1F6B (11,31,107) → highlights #F5F3EE (245,243,238) -->
      <feFuncR type="table" tableValues="0.043 0.961"/>
      <feFuncG type="table" tableValues="0.122 0.953"/>
      <feFuncB type="table" tableValues="0.420 0.933"/>
    </feComponentTransfer>
  </filter>
</svg>
<style> .duo { filter: url(#duotone); } </style>
```

**Halftone (canvas).** Dot size follows darkness, drawn in any ink:
```js
function halftone(img, canvas, { cell = 8, ink = '#111', paper = '#fff', angle = 0.26 } = {}) {
  const w = canvas.width = img.naturalWidth, h = canvas.height = img.naturalHeight;
  const src = document.createElement('canvas'); src.width = w; src.height = h;
  const sx = src.getContext('2d', { willReadFrequently: true }); sx.drawImage(img, 0, 0);
  const data = sx.getImageData(0, 0, w, h).data;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = paper; ctx.fillRect(0, 0, w, h); ctx.fillStyle = ink;
  const cos = Math.cos(angle), sin = Math.sin(angle), R = Math.hypot(w, h);
  for (let gy = -R; gy < R; gy += cell) for (let gx = -R; gx < R; gx += cell) {
    const x = gx * cos - gy * sin + w / 2, y = gx * sin + gy * cos + h / 2;
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    const p = ((y | 0) * w + (x | 0)) * 4;
    const lum = (0.2126 * data[p] + 0.7152 * data[p + 1] + 0.0722 * data[p + 2]) / 255;
    const r = (1 - lum) * cell * 0.62;
    if (r > 0.3) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  }
}
// halftone(document.querySelector('img'), document.querySelector('canvas'), { ink: '#0078BF', paper: '#F6F4EE' });
```
The image must be same-origin, or loaded with CORS headers and `crossorigin="anonymous"`, or the canvas is tainted.

---

## `misregistration` Two-ink offset print

```html
<h1 class="misreg" data-text="Open late">Open late</h1>
```
```css
.misreg { position: relative; color: var(--accent2, #0078BF); mix-blend-mode: multiply; }
.misreg::after { content: attr(data-text); position: absolute; inset: 0; color: var(--accent, #FF48B0);
                 mix-blend-mode: multiply; translate: 3px 2px; pointer-events: none; }
@media (prefers-reduced-motion: no-preference) {
  .misreg::after { transition: translate .4s steps(4); }
  .misreg:hover::after { translate: 0 0; }   /* settles into register */
}
```
Works on light grounds (multiply). The overlap produces a third colour for free.

---

## `marquee` Marquee band

```html
<div class="marquee" aria-label="Tonight: …">
  <div class="track" aria-hidden="true"><span>Item one · Item two · Item three ·</span><span>Item one · Item two · Item three ·</span></div>
</div>
```
```css
.marquee { overflow: hidden; border-block: 1px solid var(--ink); }
.track { display: flex; width: max-content; animation: marquee 40s linear infinite; }
.track > span { flex: none; padding-inline-end: 2rem; white-space: nowrap; font-size: var(--step-4); }
.marquee:hover .track { animation-play-state: paused; }
@keyframes marquee { to { transform: translateX(-50%); } }
@media (prefers-reduced-motion: reduce) { .track { animation: none; } }
```
The two spans must be identical so the loop at −50% is seamless. Carry real content, not slogans.

---

## `cursor-follow` Cursor-follow previews

```html
<ul class="index">
  <li data-preview="img/one.jpg"><span>Project one</span><span>2026</span></li>
</ul>
<img class="preview" alt="" aria-hidden="true">
```
```css
.preview { position: fixed; left: 0; top: 0; width: clamp(180px, 22vw, 360px); pointer-events: none;
           opacity: 0; transition: opacity .2s; z-index: 20; rotate: -3deg; }
.preview.on { opacity: 1; }
@media (hover: none) { .preview { display: none; } }
```
```js
{
  const img = document.querySelector('.preview');
  let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
  const loop = () => {
    x += (tx - x) * 0.16; y += (ty - y) * 0.16;
    img.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(loop) : 0;
  };
  addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; if (!raf) raf = requestAnimationFrame(loop); }, { passive: true });
  for (const row of document.querySelectorAll('[data-preview]')) {
    row.addEventListener('pointerenter', () => { img.src = row.dataset.preview; img.classList.add('on'); });
    row.addEventListener('pointerleave', () => img.classList.remove('on'));
  }
}
```

---

## `scrubber` Readout scrubber over a chart

```html
<figure class="scrub">
  <svg viewBox="0 0 1000 300" preserveAspectRatio="none"><path class="line" fill="none" stroke="currentColor"/></svg>
  <div class="cross" hidden><output></output></div>
</figure>
```
```css
.scrub { position: relative; touch-action: pan-y; }
.scrub svg { width: 100%; height: 300px; display: block; }
.cross { position: absolute; top: 0; bottom: 0; width: 1px; background: var(--accent); pointer-events: none; }
.cross output { position: absolute; top: .5rem; left: .5rem; white-space: nowrap; font-variant-numeric: tabular-nums;
                background: var(--bg); padding: .15rem .4rem; border: 1px solid var(--ink); }
```
```js
{
  const data = [/* numbers */ 12, 18, 9, 30, 44, 21, 16, 38, 52, 27];
  const fig = document.querySelector('.scrub'), path = fig.querySelector('.line'), cross = fig.querySelector('.cross'), out = cross.querySelector('output');
  const max = Math.max(...data), X = (i) => (i / (data.length - 1)) * 1000, Y = (v) => 290 - (v / max) * 270;
  path.setAttribute('d', data.map((v, i) => `${i ? 'L' : 'M'}${X(i)},${Y(v)}`).join(''));
  path.setAttribute('vector-effect', 'non-scaling-stroke');
  fig.addEventListener('pointermove', (e) => {
    const r = fig.getBoundingClientRect(), t = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const i = Math.round(t * (data.length - 1));
    cross.hidden = false; cross.style.left = `${(i / (data.length - 1)) * 100}%`;
    out.textContent = `#${i + 1} · ${data[i]}`;
  });
  fig.addEventListener('pointerleave', () => { cross.hidden = true; });
}
```
Add keyboard support with arrow keys on a focusable figure (`tabindex="0"`) for accessibility.

---

## `sidenotes` Sidenotes in the margin

```html
<article class="prose">
  <p>The ferry ran twice a day.<sup id="r1">1</sup></p>
  <aside class="sidenote" aria-labelledby="r1"><sup>1</sup> Until the 1974 timetable change.</aside>
  <p>…</p>
</article>
```
```css
.prose { display: grid; grid-template-columns: minmax(0, 65ch) minmax(0, 24ch); column-gap: 3rem; }
.prose > * { grid-column: 1; }
.prose > .sidenote { grid-column: 2; font-size: var(--step--1); color: var(--muted); align-self: start; }
@media (max-width: 960px) {
  .prose { grid-template-columns: minmax(0, 1fr); }
  .prose > .sidenote { grid-column: 1; border-left: 2px solid var(--line); padding-left: 1rem; }
}
```
A sidenote placed right after its paragraph auto-places in the same grid row, beside it.

---

## `text-stroke` Outline to fill

```css
.outline { color: transparent; -webkit-text-stroke: 1.5px var(--ink); transition: color .35s var(--ease-out); }
.outline:hover, .outline:focus-visible { color: var(--ink); }
.filled-stroke { -webkit-text-stroke: 6px var(--bg); paint-order: stroke fill; }   /* knock-out outline around filled text */
```
Scroll version: put `animation: fill linear both; animation-timeline: view()` inside the reduced-motion and `@supports` guards, with `@keyframes fill { to { color: var(--ink) } }`.

---

## `blend-cursor` Difference cursor

```css
.blob { position: fixed; left: 0; top: 0; width: 56px; aspect-ratio: 1; border-radius: 50%; background: #fff;
        mix-blend-mode: difference; pointer-events: none; z-index: 999; translate: -50% -50%;
        transition: width .25s var(--ease-out); }
.blob.big { width: 120px; }
@media (hover: none), (prefers-reduced-motion: reduce) { .blob { display: none; } }
```
```js
{
  const b = document.querySelector('.blob');
  addEventListener('pointermove', (e) => { b.style.left = e.clientX + 'px'; b.style.top = e.clientY + 'px'; }, { passive: true });
  for (const a of document.querySelectorAll('a, button')) {
    a.addEventListener('pointerenter', () => b.classList.add('big'));
    a.addEventListener('pointerleave', () => b.classList.remove('big'));
  }
}
```
Keep the native cursor visible: replacing it entirely hurts usability.

---

## `scramble` Decode labels

```js
function scramble(el, ms = 380, glyphs = '!<>-_\\/[]{}=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const final = el.dataset.final ??= el.textContent;
  el.setAttribute('aria-label', final);
  const t0 = performance.now();
  const tick = (now) => {
    const p = Math.min(1, (now - t0) / ms), n = Math.floor(p * final.length);
    el.textContent = final.slice(0, n) + [...final.slice(n)].map((c) => (c === ' ' ? ' ' : glyphs[(Math.random() * glyphs.length) | 0])).join('');
    if (p < 1) requestAnimationFrame(tick); else el.textContent = final;
  };
  requestAnimationFrame(tick);
}
document.querySelectorAll('[data-scramble]').forEach((el) => el.addEventListener('pointerenter', () => scramble(el)));
```
Use a monospace face or `tabular-nums`, so the width doesn't jump.

---

## `view-transitions` Page and state transitions

```js
function transition(update) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return update();
  return document.startViewTransition(update);
}
// transition(() => { list.classList.toggle('grid'); });
```
```css
.card-title { view-transition-name: var(--vt, none); }          /* set --vt per item: style="--vt: t-42" */
::view-transition-old(root) { animation: .35s var(--ease-out) both fade-out; }
::view-transition-new(root) { animation: .45s var(--ease-out) both fade-in; }
@keyframes fade-out { to { opacity: 0; } } @keyframes fade-in { from { opacity: 0; } }
@view-transition { navigation: auto; }   /* multi-page sites, same origin */
```

---

## `print-marks` Crop marks and registration

```css
.marks::before {
  content: ""; position: fixed; inset: 14px; pointer-events: none; z-index: 60; --m: 16px; --c: var(--ink);
  background:
    linear-gradient(var(--c) 0 0) top left / var(--m) 1px, linear-gradient(var(--c) 0 0) top left / 1px var(--m),
    linear-gradient(var(--c) 0 0) top right / var(--m) 1px, linear-gradient(var(--c) 0 0) top right / 1px var(--m),
    linear-gradient(var(--c) 0 0) bottom left / var(--m) 1px, linear-gradient(var(--c) 0 0) bottom left / 1px var(--m),
    linear-gradient(var(--c) 0 0) bottom right / var(--m) 1px, linear-gradient(var(--c) 0 0) bottom right / 1px var(--m);
  background-repeat: no-repeat;
}
```
Registration target (inline SVG):
```html
<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" fill="none" stroke="currentColor"><circle cx="14" cy="14" r="8"/><path d="M14 0v28M0 14h28"/></svg>
```

---

## `draggable` Draggable objects (pointer and keyboard)

```css
.drag { touch-action: none; cursor: grab; position: relative; }
.drag:active { cursor: grabbing; }
```
```js
{
  let z = 10;
  for (const el of document.querySelectorAll('.drag')) {
    let ox = 0, oy = 0, sx = 0, sy = 0;
    const place = () => { el.style.translate = `${ox}px ${oy}px`; };
    el.tabIndex = 0;
    el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); sx = e.clientX - ox; sy = e.clientY - oy; el.style.zIndex = ++z; });
    el.addEventListener('pointermove', (e) => { if (!el.hasPointerCapture(e.pointerId)) return; ox = e.clientX - sx; oy = e.clientY - sy; place(); });
    el.addEventListener('keydown', (e) => {
      const d = e.shiftKey ? 40 : 10, k = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[e.key];
      if (k) { e.preventDefault(); ox += k[0]; oy += k[1]; el.style.zIndex = ++z; place(); }
    });
  }
}
```

---

## `ascii` ASCII render

```js
function toAscii(img, cols = 96, ramp = ' .,:;-=+*#%@') {
  const rows = Math.round((cols * img.naturalHeight) / img.naturalWidth * 0.5);   // characters are ~2:1
  const c = document.createElement('canvas'); c.width = cols; c.height = rows;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, cols, rows);
  const d = x.getImageData(0, 0, cols, rows).data; let out = '';
  for (let y = 0; y < rows; y++) {
    for (let i = 0; i < cols; i++) {
      const p = (y * cols + i) * 4, l = (0.2126 * d[p] + 0.7152 * d[p + 1] + 0.0722 * d[p + 2]) / 255;
      out += ramp[Math.round((1 - l) * (ramp.length - 1))];          // dark pixel → dense glyph (dark ink on light ground)
    }
    out += '\n';
  }
  return out;
}
// pre.textContent = toAscii(img);  pre { font: 10px/1 var(--font-mono); letter-spacing: 0; }
```

---

## `split-letters` Choreographed headline

```html
<h1 data-split>Know the depth before you sail</h1>
```
```js
{
  for (const el of document.querySelectorAll('[data-split]')) {
    const text = el.textContent.trim(); el.setAttribute('aria-label', text); el.textContent = '';
    let i = 0;
    text.split(' ').forEach((word, wi, arr) => {
      const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
      for (const ch of word) { const s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; s.style.setProperty('--i', i++); w.append(s); }
      el.append(w); if (wi < arr.length - 1) el.append(' ');
    });
  }
}
```
```css
[data-split] .w  { display: inline-block; overflow: clip; padding-block: .08em; margin-block: -.08em; }
[data-split] .ch { display: inline-block; }
@media (prefers-reduced-motion: no-preference) {
  [data-split] .ch { animation: rise .9s var(--ease-out) both; animation-delay: calc(var(--i) * 22ms + 120ms); }
}
@keyframes rise { from { translate: 0 105%; rotate: 8deg; } }
```

---

## `canvas-generative` Data-driven canvas, crisp at any size

```js
{
  const cv = document.querySelector('canvas.gen'), ctx = cv.getContext('2d');
  const data = [/* the subject's real data */];
  const draw = () => {
    const dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const css = getComputedStyle(cv), ink = css.color, accent = css.getPropertyValue('--accent').trim();
    ctx.clearRect(0, 0, w, h); ctx.strokeStyle = ink; ctx.lineWidth = 1;
    // draw from `data`: every mark should mean something
  };
  const ro = new ResizeObserver(draw); ro.observe(cv);
}
```
Canvas can't read CSS variables in `fillStyle` directly, so resolve them via `getComputedStyle` as above.

---

## `webgl` Shader field: animated contour lines

```html
<canvas class="field" aria-hidden="true"></canvas>
<style>.field{position:absolute;inset:0;width:100%;height:100%;display:block;z-index:-1}</style>
```
```js
{
  const cv = document.querySelector('.field'), gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: false });
  const hex = (h) => { const n = parseInt(h.trim().replace('#', ''), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  if (gl) {
    const css = getComputedStyle(document.documentElement);
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = `precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;uniform vec3 bg;uniform vec3 ink;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec2 uv=gl_FragCoord.xy/r.y;
        float v=n(uv*3.+t*.03)+.5*n(uv*6.-t*.05)+.25*n(uv*12.);
        v+=.35*exp(-6.*length(uv-m));                 /* the cursor raises a hill */
        float d=abs(fract(v*7.)-.5);
        float line=1.-smoothstep(0.,fwidth(v*7.)*1.2,.5-d);
        gl_FragColor=vec4(mix(bg,ink,line*.55),1.);}`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    gl.getExtension('OES_standard_derivatives');
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, '#extension GL_OES_standard_derivatives : enable\n' + fs));
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n) => gl.getUniformLocation(prog, n);
    gl.uniform3fv(U('bg'), hex(css.getPropertyValue('--bg'))); gl.uniform3fv(U('ink'), hex(css.getPropertyValue('--ink')));
    let mx = .5, my = .5, raf = 0, visible = true;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const size = () => { const d = Math.min(1.5, devicePixelRatio || 1); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; gl.viewport(0, 0, cv.width, cv.height); };
    const frame = (now) => {
      gl.uniform2f(U('r'), cv.width, cv.height); gl.uniform1f(U('t'), now / 1000);
      gl.uniform2f(U('m'), mx * cv.width / cv.height, my); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!still && visible) raf = requestAnimationFrame(frame);
    };
    const ro = new ResizeObserver(() => { size(); if (still) frame(0); }); ro.observe(cv);
    addEventListener('pointermove', (e) => { const b = cv.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width; my = 1 - (e.clientY - b.top) / b.height; }, { passive: true });
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !still) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } }); io.observe(cv);
  }
}
```
Colours come from the palette tokens (hex only in this snippet). Always provide a static CSS background behind the canvas as the fallback.

---

## `torn-edge` Zig-zag and perforated edges

```css
.receipt { --z: 12px; background: var(--surface);
  -webkit-mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / calc(2 * var(--z)) 100%;
          mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / calc(2 * var(--z)) 100%; }
.perforated { border-bottom: 2px dashed var(--line); }
.ticket { --r: 14px; mask: radial-gradient(circle var(--r) at 0 50%, #0000 98%, #000) left / 51% 100% no-repeat,
                           radial-gradient(circle var(--r) at 100% 50%, #0000 98%, #000) right / 51% 100% no-repeat; }
```

---

## `text-path` Type on a path

```html
<svg viewBox="0 0 1000 220" class="wave" aria-label="Open every day from seven">
  <path id="w" d="M0,140 C160,40 340,220 500,130 S840,40 1000,130" fill="none"/>
  <text font-size="64"><textPath href="#w" startOffset="0%">Open every day from seven · Open every day from seven</textPath></text>
</svg>
```
Animate by updating `startOffset` from scroll progress in JS (`textPath.setAttribute('startOffset', p * 50 + '%')`).

---

## `number-tween` Readouts that count

```js
function tween(el, to, ms = 900) {
  const fmt = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });
  const from = Number(el.dataset.value || 0); el.dataset.value = to;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = fmt.format(to); return; }
  const t0 = performance.now();
  const step = (now) => { const p = Math.min(1, (now - t0) / ms), e = 1 - (1 - p) ** 4; el.textContent = fmt.format(from + (to - from) * e); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
```
Set `font-variant-numeric: tabular-nums` so digits don't jitter.

---

## `fit-text` Headline that exactly fills its container

```css
.fit { container-type: inline-size; }
.fit h1 { font-size: 21cqi; line-height: .85; white-space: nowrap; }   /* tune 21 per word */
```
Exact fit in JS: `h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * box.clientWidth / h.scrollWidth) + 'px'`. Re-run it in a ResizeObserver.
