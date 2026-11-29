/* Next project card (Sam, Nov 29), phones only.
   The end of each case study shows the next project's 3D object turning slowly, with its name and
   pills. Tap it and the glass sheet rises from the card into that case study (the same overlap
   transition as the home carousel; css/mobile.css .m-sheet and html.sheet-in).
   The object starts as its phone still, then switches to the 60-frame turntable (m.spin in
   projects.js) once that has loaded, which only begins when the card comes near the screen. */
(() => {
  if (!matchMedia('(max-width: 820px)').matches) return;
  const main = document.querySelector('main.cs');
  const id = document.body.dataset.project;
  const all = window.PROJECTS || [];
  if (!main || !id) return;
  const live = all.filter((p) => p.live || p.id === id);
  const i = live.findIndex((p) => p.id === id);
  if (i < 0 || live.length < 2) return;
  const next = live[(i + 1) % live.length];
  if (!next.href || !next.m) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const sec = document.createElement('section');
  sec.className = 'cs-next';
  sec.setAttribute('aria-label', 'Next project');
  sec.innerHTML = `
    <a class="cs-next-link" href="${next.href}" data-no-tx>
      <span class="cs-next-label">Next project</span>
      <span class="cs-next-obj"><img src="${next.m.src}" alt="" decoding="async" loading="lazy"><canvas aria-hidden="true"></canvas></span>
      <span class="cs-next-name">${next.title}</span>
      <span class="cs-next-tags">${[next.client, ...(next.tags || [])].map((t) => `<span>${t}</span>`).join('')}</span>
    </a>`;
  main.appendChild(sec);
  const link = sec.querySelector('a');
  const objEl = sec.querySelector('.cs-next-obj');
  const img = objEl.querySelector('img');
  const cv = objEl.querySelector('canvas');

  /* ---------- Turntable: turned by hand, like the home carousel (Sam, Nov 29) ----------
     No auto-rotate. Drag sideways on the object to turn it (sideways, since up and down scrolls the
     page here); let go and it eases back to its pose. A "Drag to turn" pill shows over it, and the
     first time it comes on screen it rocks a little, unless this phone has already turned an
     object (the same memory as the home hint). A tap still opens the project; a drag doesn't. */
  const sp = next.m.spin;
  const SPIN_PX = 6;                      // px of drag per frame (60 frames a turn)
  const TURN_KEY = 'sm-turned';
  const imgs = [];
  const turn = { u: 0 };
  let ready = false, drawn = -1, dragged = 0;
  let turned = false;
  try { turned = !!localStorage.getItem(TURN_KEY); } catch (e) { /* storage blocked */ }
  const hint = document.createElement('span');
  hint.className = 'cs-next-hint'; hint.setAttribute('aria-hidden', 'true');
  hint.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m8 9-3 3 3 3"/><path d="m16 9 3 3-3 3"/></svg><span>Drag to turn</span>';
  objEl.appendChild(hint);
  function size() {
    const r = objEl.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    drawn = -1;
  }
  function draw() {
    const j = ((Math.round(turn.u) % 60) + 60) % 60;
    const im = imgs[j];
    if (j === drawn || !im || !im.naturalWidth) return;
    drawn = j;
    const L = Math.max(sp.fw, sp.fh) * sp.s * 1.15;      // the object's turning room, fitted to the box
    const k = Math.min(cv.width, cv.height) / L;
    const w = sp.fw * sp.s * k, h = sp.fh * sp.s * k;
    const ctx = cv.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.translate(cv.width / 2, cv.height / 2);
    ctx.rotate(sp.rot * Math.PI / 180);
    ctx.drawImage(im, -w / 2, -h / 2, w, h);
  }
  let shown = false;
  function showHint() {
    if (turned || !ready || shown) return;
    shown = true;
    hint.classList.add('is-on');
    if (!reduced && window.gsap) {   // a small rock left and right, once
      gsap.timeline({ onUpdate: draw })
        .to(turn, { u: 4, duration: 0.5, ease: 'sine.inOut' })
        .to(turn, { u: -3, duration: 0.7, ease: 'sine.inOut' })
        .to(turn, { u: 0, duration: 0.5, ease: 'sine.inOut' });
    }
  }
  function load() {
    if (!sp || imgs.length) return;
    let n = 0;
    for (let k = 0; k < 60; k++) {
      const im = new Image();
      im.decoding = 'async';
      im.onload = im.onerror = () => {
        if (++n < 60) return;
        ready = true; size(); draw();
        objEl.classList.add('is-turning');
        if (objEl.dataset.seen) showHint();
      };
      im.src = `${sp.path}/${String(k).padStart(2, '0')}.webp`;
      imgs.push(im);
    }
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) load(); }), { rootMargin: '600px 0px' }).observe(sec);
    new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { objEl.dataset.seen = '1'; setTimeout(showHint, 500); }
    }), { threshold: 0.6 }).observe(objEl);
  } else load();
  addEventListener('resize', () => { if (ready) { size(); draw(); } });

  // Sideways drag turns it
  let d = null;
  objEl.addEventListener('pointerdown', (e) => {
    if (!ready || !e.isPrimary) return;
    d = { id: e.pointerId, x0: e.clientX, y0: e.clientY, u0: turn.u, on: false };
    if (window.gsap) gsap.killTweensOf(turn);
  });
  objEl.addEventListener('pointermove', (e) => {
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    if (!d.on) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        d.on = true;
        if (!turned) { turned = true; hint.classList.remove('is-on'); try { localStorage.setItem(TURN_KEY, '1'); } catch (err) { /* fine */ } }
      } else if (Math.abs(dy) > 8) { d = null; return; }
      else return;
    }
    turn.u = d.u0 - dx / SPIN_PX; draw();
  });
  const end = (e) => {
    if (!d || e.pointerId !== d.id) return;
    if (d.on) {
      dragged = performance.now();
      const back = Math.round(turn.u / 60) * 60;      // ease back round to the pose, the short way
      if (window.gsap) gsap.to(turn, { u: back, duration: 0.9, ease: 'power3.out', onUpdate: draw, onComplete: () => { turn.u = 0; } });
      else { turn.u = 0; draw(); }
    }
    d = null;
  };
  objEl.addEventListener('pointerup', end);
  objEl.addEventListener('pointercancel', end);

  // Start fetching the next page when the card gets close, so the tap is quick
  let fetched = false;
  const prefetch = () => {
    if (fetched) return; fetched = true;
    const l = document.createElement('link'); l.rel = 'prefetch'; l.href = next.href; document.head.appendChild(l);
  };
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) prefetch(); }, { rootMargin: '800px 0px' }).observe(sec);

  /* ---------- Tap: the sheet rises from the card ---------- */
  let going = false;
  link.addEventListener('click', (e) => {
    if (performance.now() - dragged < 400) { e.preventDefault(); return; }   // the end of a drag isn't a tap
    if (e.metaKey || e.ctrlKey || e.shiftKey || going) return;
    e.preventDefault();
    going = true;
    const go = () => { try { sessionStorage.setItem('sm-sheet', '1'); } catch (err) { /* storage blocked */ } location.href = next.href; };
    if (!window.gsap) { go(); return; }
    const sheet = document.createElement('div');
    sheet.className = 'm-sheet'; sheet.setAttribute('aria-hidden', 'true');
    document.body.appendChild(sheet);
    if (reduced) { gsap.fromTo(sheet, { top: 0, borderRadius: 0, autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, onComplete: go }); return; }
    gsap.set(sheet, { top: Math.max(0, sec.getBoundingClientRect().top) });
    gsap.timeline({ onComplete: go })
      .to(sheet, { top: 0, borderTopLeftRadius: 0, borderTopRightRadius: 0, duration: 0.6, ease: 'expo.inOut' }, 0)
      .to(objEl, { y: -60, autoAlpha: 0, duration: 0.45, ease: 'power2.in' }, 0);
  });
  // Back to this page from memory: clear the sheet
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    going = false;
    document.querySelectorAll('.m-sheet').forEach((s) => s.remove());
    if (window.gsap) gsap.set(objEl, { clearProps: 'all' });
  });
})();
