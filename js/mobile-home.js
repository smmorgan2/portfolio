/* Phones and tablets: home page as one screen with a sideways carousel (Sam, Nov 19).
   Figma: Mobile - Home+ProjectSelection_v2 (688:300 greeting, 633:684 / 688:229 / 688:258 projects).
   - Slide 1 is the greeting ("Hi! I'm Sam.", the portrait, the sentence), which plays on arrival.
   - Then one slide per project: the still over a glass panel with the title and pills. The glass comes
     in with the first project and stays; only the stills move after that, and the caption swaps.
   - Previous / next buttons on the screen edges (Compass Layout > Carousel), plus swiping and arrow keys.
   - Tapping a project slide opens its case study. Contact lives in the S-M menu.
   The previous phone home (projects, then the greeting further down) is in tools/copy-archive/.
   Desktop never runs this (its own intro and project scroll live in intro.js / project-scroll.js). */
(() => {
  if (!matchMedia('(hover: none)').matches) return;
  const root = document.getElementById('mHome');
  if (!root || !window.PROJECTS) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const projects = window.PROJECTS.filter((p) => (p.live || p.home) && p.m);
  // ?debug on the address shows a small status box (Reduce Motion, turntables loaded, errors), for checking phones
  const DEBUG = /[?&]debug\b/.test(location.search);
  let dbg = null; const errs = [];
  if (DEBUG) {
    addEventListener('error', (e) => { errs.push(String(e.message).slice(0, 80)); });
    dbg = document.createElement('pre');
    dbg.style.cssText = 'position:fixed;z-index:9999;left:8px;right:8px;top:8px;margin:0;padding:8px;font:11px/1.35 ui-monospace,monospace;background:rgba(0,0,0,.8);color:#EDFF21;border-radius:8px;pointer-events:none;white-space:pre-wrap';
    document.body.appendChild(dbg);
    setInterval(() => {
      const ready = document.querySelectorAll('.m-spin.is-ready').length / 2;
      dbg.textContent = `build 20261218a\nreduce motion: ${reduced}\nturntables loaded: ${ready} of ${window.PROJECTS.length}\nscreen: ${innerWidth}x${innerHeight} dpr ${devicePixelRatio}\nerrors: ${errs.join(' | ') || 'none'}`;
    }, 500);
  }
  const mu = () => parseFloat(getComputedStyle(root).getPropertyValue('--mu')) || Math.min(innerWidth, 560) / 402;
  const SLIDES = projects.length + 2;      // greeting + projects + the closing slide (About / Contact)
  const LAST = SLIDES - 1;

  /* ---------- Build the project layer ---------- */
  const section = document.getElementById('mProjects');
  const trackEl = document.getElementById('mTrack');
  const introEl = document.getElementById('mIntro');
  const prevBtn = document.getElementById('mPrev');
  const nextBtn = document.getElementById('mNext');
  // Stills are placed in Figma px on the 402 x 821 artboard, which sits on the bottom edge of the screen
  const place = (m) => `left:calc(50% + ${m.x - 201} * var(--mu));top:calc(100svh + ${m.y - 821} * var(--mu));width:calc(${m.w} * var(--mu));height:calc(${m.h} * var(--mu))`;
  trackEl.innerHTML = `
    <a class="m-card" id="mCard">
      <div class="m-objs" aria-hidden="true"><div class="m-objs-in">${projects.map((p) =>
        `<img class="m-still" data-src="${p.m.src}" alt="" decoding="async" data-rot="${p.m.rot || 0}" style="${place(p.m)}">`).join('')}</div></div>
      <div class="m-glass"><div class="m-glass-objs" aria-hidden="true"><div class="m-glass-shift">${projects.map((p) =>
        `<img class="m-still" data-src="${p.m.src}" alt="" decoding="async" data-rot="${p.m.rot || 0}" style="${place(p.m)}">`).join('')}</div></div></div>
      <div class="m-fade" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="m-cap" aria-hidden="true">
        <p class="m-name"></p>
        <ul class="m-tags"><li></li><li></li><li></li></ul>
      </div>
    </a>
    <div class="m-end" id="mEnd">
      <p class="m-end-line">Let’s work together</p>
      <ul class="m-end-links"><li><a href="about.html">About</a></li><li><a href="contact.html">Contact</a></li></ul>
    </div>
    <p class="m-gesture" id="mGesture" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="m9 8 3-3 3 3"/><path d="m9 16 3 3 3-3"/></svg>
      <span>Drag to turn</span>
      <svg class="m-gesture-orbit" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 12c0 2.5-3.8 4.5-8.5 4.5S3.5 14.5 3.5 12 7.3 7.5 12 7.5c2.2 0 4.2.4 5.7 1.2"/><path d="m16.2 6.4 1.6 2.3-2.6.9"/></svg>
    </p>
    <div class="m-dots" role="group" aria-label="Projects">${projects.map((p, i) =>
      `<button type="button" class="m-dot" aria-label="${p.title}"></button>`).join('')}</div>`;
  const card = document.getElementById('mCard');
  const endEl = document.getElementById('mEnd');
  const endLinks = [...endEl.querySelectorAll('a')];
  const stills = [...trackEl.querySelectorAll('.m-objs .m-still')];
  const glassStills = [...trackEl.querySelectorAll('.m-glass-objs .m-still')];
  const glassEls = [...trackEl.querySelectorAll('.m-glass, .m-fade, .m-cap, .m-dots')];
  const dots = [...trackEl.querySelectorAll('.m-dot')];
  const dotsEl = trackEl.querySelector('.m-dots');
  const glassObjs = trackEl.querySelector('.m-glass-shift');   // Dec 18: inner layer carries the Option B object placement (css/nav.css)
  const gestureEl = document.getElementById('mGesture');
  const objsIn = trackEl.querySelector('.m-objs-in');

  /* ---------- Swipe-spin (Sam, Nov 28): the objects are turntables on phones too ----------
     Each project has a lighter 60-frame turntable (m.spin in projects.js, every 3rd desktop frame,
     starting at its resting pose). While a slide moves, its object turns with it: SPIN_PER_SLIDE
     frames (90 degrees) over one slide's travel, so a swipe spins the leaving object out and the
     arriving one into its pose. Dragging up or down on the screen turns the current object freely;
     let go and it eases back to its pose. Until a turntable has loaded, the still shows instead.
     Frames load only for the project on screen and its neighbours. */
  const SPIN_PER_SLIDE = 15, SPIN_PX = 7;   // frames per slide (90 degrees); px of vertical drag per frame
  const DPR = Math.min(devicePixelRatio || 1, 1.5);   // frames are stored at 1.5x; more would only cost phone memory
  const spins = projects.map((p, i) => {
    const sp = p.m.spin;
    if (!sp) return null;   // on even with Reduce Motion: it only turns when a finger moves it
    const L = Math.max(sp.fw, sp.fh) * sp.s * 1.6;              // square canvas around the turn, room for the tallest angle
    const box = { x: sp.cx - L / 2, y: sp.cy - L / 2, w: L, h: L };
    const mk = (layer) => {
      const c = document.createElement('canvas');
      c.className = 'm-spin'; c.setAttribute('aria-hidden', 'true'); c.setAttribute('style', place(box));
      layer.appendChild(c); return c;
    };
    return { sp, L, c: [mk(objsIn), mk(glassObjs)], imgs: [], started: false, ready: false, user: 0, drawn: -1, i };
  });
  function sizeSpin(o) {
    const px = Math.round(o.L * mu() * DPR);
    o.c.forEach((c) => { c.width = px; c.height = px; });
    o.drawn = -1;
  }
  function loadSpin(i) {
    const o = spins[i];
    if (!o || o.started) return;
    o.started = true;
    let n = 0;
    for (let j = 0; j < 60; j++) {
      const im = new Image();
      im.decoding = 'async';
      im.onload = im.onerror = () => {
        if (++n < 60) return;
        o.ready = true; sizeSpin(o);
        stills[i].style.opacity = '0'; glassStills[i].style.opacity = '0';
        o.c.forEach((c) => c.classList.add('is-ready'));
        render();
        if (i === index - 1) gestureCheck();
        if (o.onReady) { const f = o.onReady; o.onReady = null; f(); }
      };
      im.src = `${o.sp.path}/${String(j).padStart(2, '0')}.webp`;
      o.imgs.push(im);
    }
  }
  function drawSpin(o, f) {
    const j = ((Math.round(f) % 60) + 60) % 60;
    if (j === o.drawn) return;
    const im = o.imgs[j];
    if (!im || !im.complete || !im.naturalWidth) return;
    o.drawn = j;
    const sp = o.sp, scale = o.c[0].width / o.L;     // canvas px per Figma px
    const w = sp.fw * sp.s * scale, h = sp.fh * sp.s * scale;
    o.c.forEach((c) => {
      const ctx = c.getContext('2d');
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.translate(c.width / 2, c.height / 2);
      ctx.rotate(sp.rot * Math.PI / 180);
      ctx.drawImage(im, -w / 2, -h / 2, w, h);
    });
  }
  /* Gesture hint (Sam, Nov 29): a small glass pill over the object, "Drag to turn", until the visitor
     has turned an object once (remembered on the phone). The first time it shows, the object also
     rocks a little on its own to show it can move. */
  const TURN_KEY = 'sm-turned';
  let turned = false;
  try { turned = !!localStorage.getItem(TURN_KEY); } catch (e) { /* storage blocked */ }
  let gestureT = null, demoed = false;
  function gestureCheck() {
    clearTimeout(gestureT);
    gestureEl.classList.remove('is-on');
    const o = spins[index - 1];
    if (turned || index === 0 || index === LAST || !o) return;
    gestureT = setTimeout(() => {
      if (!o.ready || drag) return;
      gestureEl.classList.add('is-on');
      if (!demoed && !reduced && window.gsap) {   // a small rock left and right, once
        demoed = true;
        gsap.timeline({ onUpdate: render })
          .to(o, { user: 4, duration: 0.5, ease: 'sine.inOut' })
          .to(o, { user: -3, duration: 0.7, ease: 'sine.inOut' })
          .to(o, { user: 0, duration: 0.5, ease: 'sine.inOut' });
      }
    }, 900);
  }
  function markTurned() {
    if (turned) return;
    turned = true; gestureEl.classList.remove('is-on');
    try { localStorage.setItem(TURN_KEY, '1'); } catch (e) { /* fine */ }
  }

  // The project on screen and its neighbours (slide k shows project k - 1)
  // Speed pass (Sam, Nov 29): stills load only near their slide, and the turntable on screen loads
  // before its neighbours. No turntables when the phone asks to save data.
  const conn = navigator.connection || {};
  const lite = !!conn.saveData || /(^|-)2g|3g/.test(conn.effectiveType || '');
  const loadStill = (i) => [stills[i], glassStills[i]].forEach((im) => { if (im && !im.src) im.src = im.dataset.src; });
  const near = (slide) => [slide - 1, slide - 2, slide].filter((i) => i >= 0 && i < projects.length);
  const loadStillsAround = (slide) => near(slide).forEach(loadStill);
  const loadAround = (slide) => {
    loadStillsAround(slide);
    if (lite) return;
    const [cur, ...rest] = near(slide);
    loadSpin(cur);
    const o = spins[cur];
    const thenRest = () => rest.forEach(loadSpin);
    if (!o || o.ready) thenRest(); else o.onReady = thenRest;
  };
  if (window.Glass) Glass.surface(trackEl.querySelector('.m-glass'), { shine: false });
  const nameEl = trackEl.querySelector('.m-name');
  const tagEls = [...trackEl.querySelectorAll('.m-tags li')];

  // Slide 0 is the greeting; slide k (1..n) is project k-1
  function fill(slide) {
    const p = projects[Math.max(0, Math.min(projects.length - 1, slide - 1))];
    const isProject = slide > 0 && slide < LAST;
    endLinks.forEach((a) => { a.tabIndex = slide === LAST ? 0 : -1; });
    nameEl.textContent = p.title;
    [p.client, ...p.tags].forEach((t, k) => { if (tagEls[k]) tagEls[k].textContent = t; });
    if (isProject && p.href) {
      card.href = p.href;
      card.setAttribute('aria-label', `${p.title}: ${p.client}, ${p.tags.join(', ')}. View the case study. Project ${slide} of ${projects.length}.`);
      card.tabIndex = 0;
    } else {
      card.removeAttribute('href'); card.removeAttribute('aria-label'); card.tabIndex = -1;
    }
    // Position under the pills (Sam, Nov 19): the yellow bar slides to the current project
    dotsEl.style.setProperty('--i', Math.max(0, Math.min(projects.length - 1, slide - 1)));
    dots.forEach((d, k) => { if (k === slide - 1) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    prevBtn.disabled = slide === 0;
    nextBtn.disabled = slide === LAST;
    prevBtn.setAttribute('aria-label', slide === 1 ? 'Previous: hello' : slide > 1 ? `Previous project: ${projects[slide - 2].title}` : 'Previous');
    nextBtn.setAttribute('aria-label', slide < LAST - 1 ? `Next project: ${projects[slide].title}` : slide === LAST - 1 ? 'Next: About and Contact' : 'Next');
  }
  // Same word pop as desktop (js/project-scroll.js): rise, flash the accent colour, settle.
  function popCaption() {
    if (reduced || !window.gsap) return;
    gsap.fromTo(nameEl, { y: 40 * mu(), autoAlpha: 0, '--flash': 1 }, { y: 0, autoAlpha: 1, duration: 0.45, ease: 'expo.out' });
    gsap.to(nameEl, { '--flash': 0, duration: 0.35, ease: 'power1.out', delay: 0.15 });
    tagEls.forEach((el, k) => gsap.fromTo(el, { y: 30 * mu(), autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45, ease: 'expo.out', delay: 0.12 + k * 0.05 }));
  }

  /* ---------- Carousel ---------- */
  let index = 0, x = 0;            // x = scroll offset in px (0 = greeting, -S = first project, ...)
  let drag = null, swipedAt = 0, settle = null;
  // Slides sit this far apart: a screen width plus room for the widest overhang (Google Ads reaches
  // ~130 Figma px past the left edge), so the next still never peeks in at rest.
  const S = () => innerWidth + 160 * mu();
  const SWIPE_START = 10;          // px sideways before a touch counts as a swipe
  const FLICK = 0.35;              // px/ms: a quick flick changes slide even if it's short
  const DISTANCE = 0.22;           // ...otherwise it must be dragged this share of the width

  function render() {
    const sp = S();
    introEl.style.transform = `translate3d(${x}px,0,0)`;
    // The glass, fade and caption come in with the first project, then stay put
    // ...and leave with the last project, for the closing slide
    const gx = Math.max(0, sp + x) + Math.min(0, x + projects.length * sp);
    endEl.style.transform = `translate3d(${LAST * sp + x}px,0,0)`;
    glassEls.forEach((el) => { el.style.transform = gx ? `translate3d(${gx}px,0,0)` : ''; });
    stills.forEach((el, i) => {
      const off = (i + 1) * sp + x;
      const rot = +el.dataset.rot ? ` rotate(${el.dataset.rot}deg)` : '';
      el.style.transform = `translate3d(${off}px,0,0)${rot}`;
      const vis = Math.abs(off) < innerWidth * 1.6 ? 'visible' : 'hidden';
      el.style.visibility = vis;
      const g = glassStills[i];   // the glass's copy, counter to the glass's own move so it stays lined up
      if (g) { g.style.transform = `translate3d(${off - gx}px,0,0)${rot}`; g.style.visibility = vis; }
      const o = spins[i];
      if (o) {
        o.c[0].style.transform = `translate3d(${off}px,0,0)`;
        o.c[1].style.transform = `translate3d(${off - gx}px,0,0)`;
        o.c.forEach((c) => { c.style.visibility = vis; });
        if (o.ready && vis === 'visible') drawSpin(o, -(off / sp) * SPIN_PER_SLIDE + o.user);
      }
    });
  }
  function goTo(i, velocity = 0) {
    const next = Math.max(0, Math.min(SLIDES - 1, i));
    const changed = next !== index;
    index = next;
    const target = -index * S();
    if (changed) { fill(index); loadAround(index); prefetchCase(); gestureCheck(); if (index > 0 && index < LAST) popCaption(); }
    if (settle) settle.kill();
    if (reduced || !window.gsap) { x = target; render(); return; }
    // A faster swipe finishes faster: the slide leaves with the finger's speed.
    const dist = Math.abs(target - x), speed = Math.max(Math.abs(velocity), 0.8);
    const duration = Math.max(0.35, Math.min(0.7, dist / speed / 1000 * 1.6));
    // A little overshoot as it lands, like the S-M menu (Sam, Nov 29: springier controls)
    settle = gsap.to({ v: x }, { v: target, duration: duration + 0.1, ease: changed ? 'back.out(1.1)' : 'power3.out', onUpdate() { x = this.targets()[0].v; render(); } });
  }

  section.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || !e.isPrimary || e.target.closest('.m-arrow')) return;
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, start: x, mode: 'pending', samples: [[e.timeStamp, e.clientX]] };
  });
  section.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (drag.mode === 'pending') {
      if (Math.abs(dx) >= SWIPE_START && Math.abs(dx) > Math.abs(dy) * 1.2) { drag.mode = 'swipe'; if (settle) settle.kill(); gestureEl.classList.remove('is-on'); }
      else if (Math.abs(dy) >= SWIPE_START) {
        const o = spins[index - 1];
        if (!o || !o.ready || index === 0 || index === LAST) { drag = null; return; }
        drag.mode = 'turn'; drag.o = o; drag.u0 = o.user; gsap.killTweensOf(o); markTurned();
      }
      else return;
    }
    if (drag.mode === 'turn') { drag.o.user = drag.u0 - dy / SPIN_PX; swipedAt = performance.now(); render(); return; }
    let nx = drag.start + dx;
    const min = -(SLIDES - 1) * S();
    if (nx > 0) nx *= 0.35;                          // rubber band before the greeting...
    else if (nx < min) nx = min + (nx - min) * 0.35; // ...and after the last project
    x = nx; render();
    drag.samples.push([e.timeStamp, e.clientX]);
    if (drag.samples.length > 6) drag.samples.shift();
    swipedAt = performance.now();
  });
  const end = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (d.mode === 'turn') {   // let go: ease back round to the resting pose, the short way
      const o = d.o, back = Math.round(o.user / 60) * 60;
      gsap.to(o, { user: back, duration: 0.9, ease: 'power3.out', onUpdate: render, onComplete: () => { o.user = 0; render(); } });
      return;
    }
    if (d.mode !== 'swipe') return;
    const [t0, x0] = d.samples[0], [t1, x1] = d.samples[d.samples.length - 1];
    const v = (x1 - x0) / Math.max(1, t1 - t0);     // px per ms, + = moving right
    const moved = x - (-index * S());
    let next = index;
    if (v < -FLICK || moved < -innerWidth * DISTANCE) next = index + 1;
    else if (v > FLICK || moved > innerWidth * DISTANCE) next = index - 1;
    goTo(next, v);
  };
  section.addEventListener('pointerup', end);
  section.addEventListener('pointercancel', end);
  // The tap at the end of a swipe doesn't open the case study.
  card.addEventListener('click', (e) => {
    if (performance.now() - swipedAt < 400 || !card.href) { e.preventDefault(); return; }
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); sheetTo(card.href, true);
  }, true);
  endLinks.forEach((a) => a.addEventListener('click', (e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); sheetTo(a.href, false); } }, true));

  /* ---------- Overlap transition (Sam, Nov 28; after Details.so "Overlap Page Transition") ----------
     Opening a project: the glass card grows up over the screen like a sheet while the object lifts
     away, then the case study arrives on that sheet, its content rising into place (css/mobile.css,
     html.sheet-in, set by the case page's head script). From the closing slide the sheet comes up from
     the bottom edge. Replaces the tile transition for these links on phones only. */
  function prefetchCase() {
    const p = projects[index - 1];
    if (!p || !p.href || document.querySelector(`link[data-pf="${p.href}"]`)) return;
    const l = document.createElement('link'); l.rel = 'prefetch'; l.href = p.href; l.dataset.pf = p.href;
    document.head.appendChild(l);
  }
  let sheetEl = null;
  function sheetTo(url, fromCard) {
    const go = () => { try { sessionStorage.setItem('sm-sheet', '1'); } catch (e) { /* storage blocked */ } location.href = url; };
    if (!window.gsap) { location.href = url; return; }
    if (sheetEl) return;
    if (reduced) {   // Reduce Motion: a quick fade to the page colour instead of the sheet rising
      sheetEl = document.createElement('div'); sheetEl.className = 'm-sheet'; sheetEl.setAttribute('aria-hidden', 'true');
      document.body.appendChild(sheetEl);
      gsap.fromTo(sheetEl, { top: 0, borderRadius: 0, autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, onComplete: () => { location.href = url; } });
      return;
    }
    sheetEl = document.createElement('div');
    sheetEl.className = 'm-sheet'; sheetEl.setAttribute('aria-hidden', 'true');
    document.body.appendChild(sheetEl);
    const top = fromCard ? trackEl.querySelector('.m-glass').getBoundingClientRect().top : innerHeight;
    gsap.set(sheetEl, { top });
    const tl = gsap.timeline({ onComplete: go });
    tl.to(sheetEl, { top: 0, borderTopLeftRadius: 0, borderTopRightRadius: 0, duration: 0.6, ease: 'expo.inOut' }, 0);
    if (fromCard) {
      tl.to(trackEl.querySelector('.m-objs'), { y: -70 * mu(), autoAlpha: 0, duration: 0.5, ease: 'power2.in' }, 0);
      tl.to(trackEl.querySelector('.m-cap'), { autoAlpha: 0, duration: 0.25 }, 0);
    }
  }
  // Back from the case study (page restored from memory): take the sheet away again
  addEventListener('pageshow', (e) => {
    if (!e.persisted || !sheetEl) return;
    sheetEl.remove(); sheetEl = null;
    gsap.set([trackEl.querySelector('.m-objs'), trackEl.querySelector('.m-cap')], { clearProps: 'all' });
  });
  dots.forEach((d, k) => d.addEventListener('click', () => goTo(k + 1)));
  prevBtn.addEventListener('click', () => goTo(index - 1));
  nextBtn.addEventListener('click', () => goTo(index + 1));
  // Keyboard (a tablet with a keyboard): arrow keys anywhere on the page
  addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input, textarea, .m-menu')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(index - 1); }
  });
  addEventListener('resize', () => { if (settle) settle.kill(); spins.forEach((o) => { if (o && o.ready) sizeSpin(o); }); x = -index * S(); render(); });
  // The S-M menu's Home and Projects links: the greeting, and the first project
  const fromHash = () => {
    if (location.hash === '#mProjects') goTo(1);
    else if (location.hash === '#top' || location.hash === '') goTo(0);
  };
  addEventListener('hashchange', fromHash);

  // Coming back from a case study through "Projects": show that project.
  let from = null;
  try { from = sessionStorage.getItem('sm-from-project'); sessionStorage.removeItem('sm-from-project'); } catch (e) { /* storage blocked */ }
  const back = projects.findIndex((p) => p.id === from);
  if (location.hash === '#mProjects') index = back >= 0 ? back + 1 : 1;
  x = -index * S();
  fill(index);
  loadStillsAround(Math.max(1, index));
  render();
  // The first turntables load once the page has settled
  const startLoads = () => setTimeout(() => { loadAround(Math.max(1, index)); prefetchCase(); }, 600);
  if (document.readyState === 'complete') startLoads(); else addEventListener('load', startLoads, { once: true });

  /* ---------- Menu hint (Sam, Nov 19): the S-M logo is the menu button, which nobody guesses.
     On the first visit, once the greeting has played, the logo flickers between its two colours
     (yellow and blue, like the tab icon) with a little bounce, and "Tap for menu" shows under it
     for a few seconds. Never again after that, or after the logo has been tapped once. ---------- */
  const HINT_KEY = 'sm-menu-hint';
  let hinted = false;
  try { hinted = !!localStorage.getItem(HINT_KEY); } catch (e) { /* storage blocked: hint every visit */ }
  const markHinted = () => { hinted = true; try { localStorage.setItem(HINT_KEY, '1'); } catch (e) { /* fine */ } };
  addEventListener('click', (e) => { if (e.target.closest && e.target.closest('.m-logo')) { markHinted(); hideHint(); } }, true);
  let hintEl = null, hintT = null;
  function hideHint() { if (hintEl) hintEl.classList.remove('is-on'); const l = document.querySelector('.m-logo'); if (l) l.classList.remove('is-hinting'); }
  function menuHint() {
    return;   // Dec 18: "Menu" is a labelled button now (Option B header), so no hint is needed
    if (hinted) return;
    const logo = document.querySelector('.m-logo');
    if (!logo || logo.getAttribute('aria-expanded') === 'true') return;
    markHinted();
    hintEl = document.createElement('p');
    hintEl.className = 'm-hint'; hintEl.setAttribute('aria-hidden', 'true'); hintEl.textContent = 'Tap for menu';
    document.body.appendChild(hintEl);
    requestAnimationFrame(() => { hintEl.classList.add('is-on'); if (!reduced) logo.classList.add('is-hinting'); });
    hintT = setTimeout(hideHint, 3600);
  }

  /* ---------- Greeting: plays on arrival ---------- */
  const words = [...introEl.querySelectorAll('.mw')];
  const photo = introEl.querySelector('.m-photo');
  if (reduced || !window.gsap) { setTimeout(menuHint, 1200); return; }
  gsap.set([...words, photo], { autoAlpha: 0 });
  const tl = gsap.timeline({ paused: true });
  const wordIn = (el, at, flash = true) => {
    tl.set(el, { autoAlpha: 1 }, at);
    tl.fromTo(el, { y: 56 * mu() * 0.6 }, { y: 0, duration: 0.45, ease: 'expo.out' }, at);
    if (flash) tl.fromTo(el, { '--flash': 1 }, { '--flash': 0, duration: 0.35, ease: 'power1.out' }, at + 0.15);
  };
  // Timing follows the desktop intro: Hi! / photo / I'm / Sam. / (he/they), then the sentence.
  const greet = words.filter((w) => w.closest('.m-greet'));
  const pron = introEl.querySelector('.m-pron');
  const state = words.filter((w) => w.closest('.m-state'));
  wordIn(greet[0], 0.15);
  tl.set(photo, { autoAlpha: 1 }, 0.45);
  tl.fromTo(photo, { y: 40 * mu() }, { y: 0, duration: 0.6, ease: 'expo.out' }, 0.45);
  wordIn(greet[1], 0.85);
  wordIn(greet[2], 1.15, false);
  wordIn(pron, 1.2);
  state.forEach((w, k) => wordIn(w, 1.6 + k * 0.22));
  // Plays once the page (and any page transition) is ready; already done if you arrived on a project
  tl.eventCallback('onComplete', () => setTimeout(menuHint, 500));
  if (index > 0) { tl.progress(1); setTimeout(menuHint, 1500); }
  else (window.txWait || Promise.resolve()).then(() => setTimeout(() => tl.play(), 150));
})();
