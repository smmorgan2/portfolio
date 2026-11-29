/* Next project card (Sam, Nov 29), phones only.
   The end of each case study shows the next project's 3D object turning slowly, with its name and
   pills. Tap it and the glass sheet rises from the card into that case study (the same overlap
   transition as the home carousel; css/mobile.css .m-sheet and html.sheet-in).
   The object starts as its phone still, then switches to the 60-frame turntable (m.spin in
   projects.js) once that has loaded, which only begins when the card comes near the screen.
   It turns only while it's on screen. With Reduce Motion it still turns (Sam, Nov 29), just slower. */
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

  /* ---------- Turntable ---------- */
  const sp = next.m.spin;
  const FRAME_MS = reduced ? 180 : 110;   // 60 frames: one slow turn about every 6.6s (11s with Reduce Motion)
  const imgs = [];
  let ready = false, onScreen = false, j = 0, last = 0, raf = 0;
  function size() {
    const r = objEl.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  }
  function draw() {
    const im = imgs[j];
    if (!im || !im.naturalWidth) return;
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
  function tick(t) {
    raf = 0;
    if (!onScreen) return;
    if (t - last >= FRAME_MS) { last = t; j = (j + 1) % 60; draw(); }
    raf = requestAnimationFrame(tick);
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
        if (onScreen && !raf) raf = requestAnimationFrame(tick);
      };
      im.src = `${sp.path}/${String(k).padStart(2, '0')}.webp`;
      imgs.push(im);
    }
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) load(); }), { rootMargin: '600px 0px' }).observe(sec);
    new IntersectionObserver((es) => es.forEach((e) => {
      onScreen = e.isIntersecting;
      if (onScreen && ready && !raf) raf = requestAnimationFrame(tick);
    })).observe(objEl);
  } else { load(); onScreen = true; }
  addEventListener('resize', () => { if (ready) { size(); draw(); } });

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
