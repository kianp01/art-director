// Art Director site. Progressive: without this file every mark and note is already on the page.

const status = document.getElementById('status');
const say = (msg) => { if (status) { status.textContent = ''; requestAnimationFrame(() => { status.textContent = msg; }); } };

// The choreographed moment: the marks are drawn once the proof is properly in view.
const proof = document.querySelector('.proof-body');
const plate = proof?.querySelector('.plate');
if (proof && plate) {
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { proof.classList.add('play'); io.disconnect(); }
    }, { threshold: 0.4 });
    io.observe(plate);
  } else {
    proof.classList.add('play');
  }
}

// Lift the tracing paper to see the page underneath.
const lift = document.getElementById('lift');
lift?.addEventListener('click', () => {
  const lifted = proof.classList.toggle('is-lifted');
  lift.setAttribute('aria-pressed', String(lifted));
});

// Copy buttons.
for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    const text = button.dataset.copy;
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = 'Copied';
      say(`Copied ${text}`);
    } catch {
      const code = button.parentElement.querySelector('code');
      if (code) getSelection().selectAllChildren(code);
      button.textContent = 'Selected';
      say('Clipboard unavailable. The command is selected; press Command or Control and C.');
    }
    setTimeout(() => { button.textContent = 'Copy'; }, 1600);
  });
}

// Palette deck: the blade you point at (or tab to) is read out below.
const deck = document.querySelector('.deck');
const readout = document.querySelector('.readout');
if (deck && readout) {
  const show = (blade) => {
    for (const b of deck.children) b.classList.toggle('is-up', b === blade);
    const hex = blade.dataset.hex.split(' ');
    readout.innerHTML = '';
    const name = Object.assign(document.createElement('p'), { className: 'r-name', textContent: blade.dataset.name });
    const source = Object.assign(document.createElement('p'), { className: 'r-source', textContent: blade.dataset.source });
    const chips = Object.assign(document.createElement('p'), { className: 'r-hex' });
    for (const h of hex) {
      const span = document.createElement('span');
      const i = document.createElement('i');
      i.style.background = h;
      span.append(i, h);
      chips.append(span);
    }
    readout.append(name, source, chips);
  };
  // one tab stop for the whole deck; arrow keys, Home and End move along it
  const blades = [...deck.children];
  blades.forEach((b, i) => { b.tabIndex = i === 0 ? 0 : -1; });
  deck.addEventListener('keydown', (e) => {
    const i = blades.indexOf(document.activeElement);
    if (i < 0) return;
    const next = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: blades.length - 1 }[e.key];
    if (next == null) return;
    e.preventDefault();
    const to = blades[Math.max(0, Math.min(blades.length - 1, next))];
    blades[i].tabIndex = -1; to.tabIndex = 0; to.focus();
    to.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  for (const blade of blades) {
    blade.addEventListener('pointerenter', () => show(blade));
    blade.addEventListener('focus', () => show(blade));
  }
}

// The printout is torn off after a page; feed the rest on request.
const tractor = document.getElementById('tractor');
const more = document.getElementById('feed-more');
if (tractor && more) {
  more.hidden = false;
  more.addEventListener('click', () => {
    tractor.classList.add('is-open');
    more.setAttribute('aria-expanded', 'true');
    more.hidden = true;
    tractor.querySelector('.feed')?.focus();
  });
}
