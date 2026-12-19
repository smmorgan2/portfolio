/* Always-visible nav, desktop (Sam, Dec 18; Figma "Feedback mockups: Carlos, Dec 18", Option B).
   Replaces the hiding glass header (js/header.js keeps running but css/nav.css hides it).
   - A thin row at the top of every page: S-M logo (home), Projects, About, Contact, the Pacific clock
     and the light/dark switch. Same size as the "Sam Morgan" name line.
   - Home: on first landing only the name, the object and the title show (html.ui-calm, index.html).
     On the first pointer move the whole row pops in at once, with the intro words' pop: rises,
     flashes the accent colour, settles.
   - Hovering Projects pops a small glass panel out of the link, like Apple's Liquid Glass menus:
     it scales up from the link with a little spring and shrinks back into it on the way out.
     It lists the live projects (thumb, name, client | tags) and "See all projects".
   Phones keep their own header (js/mobile-menu.js). */
(() => {
  if (matchMedia('(hover: none)').matches) return;
  const projects = (window.PROJECTS || []).filter((p) => p.live);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isHome = document.body.dataset.page === 'home';
  const here = location.pathname.split('/').pop() || 'index.html';
  const WII = 'M4980 1356C4980 1060.68 4974.01 730.17 4950.74 453.66 4937.1 291.61 4920.91 194.69 4853.51 123.18 4774.5 39.34 4660.68 31.52 4494.7 24.16 3896.01-2.39 3153.43 0 2490 0 1826.57 0 1083.99-2.39 485.3 24.16 319.32 31.52 205.5 39.34 126.49 123.18 59.09 194.69 42.9 291.61 29.26 453.66 5.99 730.17 0 1060.68 0 1356 0 1651.32 5.99 1981.83 29.26 2258.34 42.9 2420.39 59.09 2517.31 126.49 2588.82 205.5 2672.66 319.32 2680.48 485.3 2687.84 1083.99 2714.39 1826.57 2712 2490 2712 3153.43 2712 3896.01 2714.39 4494.7 2687.84 4660.68 2680.48 4774.5 2672.66 4853.51 2588.82 4920.91 2517.31 4937.1 2420.39 4950.74 2258.34 4974.01 1981.83 4980 1651.32 4980 1356Z';
  const cur = (h) => (h === here ? ' aria-current="page"' : '');
  const onProjects = here === 'projects.html' || projects.some((p) => p.href === here);

  const nav = document.createElement('nav');
  nav.className = 'snav';
  nav.setAttribute('aria-label', 'Main');
  nav.innerHTML = `
    <a class="snav-logo" href="index.html" aria-label="Sam Morgan, home"><svg viewBox="0 0 4980 2712" aria-hidden="true"><path d="${WII}"/></svg><span aria-hidden="true">S-M</span></a>
    <ul class="snav-links">
      <li class="snav-has-drop">
        <a class="snav-link" href="projects.html" aria-haspopup="true" aria-expanded="false"${onProjects ? ' aria-current="page"' : ''}>Projects</a>
        <div class="snav-drop" id="snavDrop">
          <div class="snav-drop-in">
            <ul>${projects.map((p) => `
              <li><a href="${p.href}"${cur(p.href)}>
                <span class="snav-thumb"><img src="img/projects-index/${p.id}.webp" alt="" loading="lazy" decoding="async"></span>
                <span class="snav-txt"><b>${p.title}</b><small>${p.client} | ${(p.tags || []).join(', ')}</small></span>
              </a></li>`).join('')}
            </ul>
            <a class="snav-all" href="projects.html">See all projects</a>
          </div>
        </div>
      </li>
      <li><a class="snav-link" href="about.html"${cur('about.html')}>About</a></li>
      <li><a class="snav-link" href="contact.html"${cur('contact.html')}>Contact</a></li>
    </ul>
    <div class="snav-right">
      <p class="snav-clock" aria-label="Sam's local time"><span></span><span></span><span></span></p>
    </div>`;
  document.body.prepend(nav);
  document.documentElement.classList.add('has-snav');
  const toggle = document.getElementById('themeToggle');
  if (toggle) nav.querySelector('.snav-right').appendChild(toggle);

  /* ---------- Clock (Pacific time, like the old header) ---------- */
  const tz = 'America/Los_Angeles';
  const fDay = new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'long' });
  const fMonth = new Intl.DateTimeFormat('en-US', { timeZone: tz, month: 'long' });
  const fDate = new Intl.DateTimeFormat('en-US', { timeZone: tz, day: 'numeric' });
  const fTime = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' });
  const ord = (n) => n + (['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : (n % 10 < 4 ? n % 10 : 0)]);
  const [cDay, cDate, cTime] = nav.querySelectorAll('.snav-clock span');
  let shown = '';
  const tick = () => {
    const now = new Date();
    const key = fTime.format(now) + fDate.format(now);
    if (key === shown) return;
    shown = key;
    cDay.textContent = fDay.format(now);
    cDate.textContent = `${fMonth.format(now)} ${ord(+fDate.format(now))}`;
    cTime.textContent = fTime.format(now).replace(/\s+/g, ' ') + ' PT';
  };
  tick(); setInterval(tick, 1000);

  /* ---------- Home: pop in on the first pointer move ---------- */
  const items = [...nav.querySelectorAll('.snav-logo, .snav-link, .snav-clock, .theme-toggle')];
  const h = document.documentElement;
  function popIn() {
    nav.classList.add('is-in');
    if (reduced || !window.gsap) return;
    const u = Math.min(innerWidth / 1920, innerHeight / 1080);
    gsap.fromTo(items, { y: 56 * u * 0.6 }, { y: 0, duration: 0.45, ease: 'expo.out', clearProps: 'transform' });
    gsap.fromTo(nav.querySelectorAll('.snav-link'), { '--flash': 1 }, { '--flash': 0, duration: 0.35, ease: 'power1.out', delay: 0.15 });
  }
  if (isHome && h.classList.contains('ui-calm')) {
    const mo = new MutationObserver(() => { if (!h.classList.contains('ui-calm')) { mo.disconnect(); popIn(); } });
    mo.observe(h, { attributes: true, attributeFilter: ['class'] });
  } else nav.classList.add('is-in');

  /* ---------- Projects panel: Liquid Glass pop ---------- */
  const li = nav.querySelector('.snav-has-drop');
  const trigger = li.querySelector('.snav-link');
  const drop = li.querySelector('.snav-drop');
  const panel = drop.querySelector('.snav-drop-in');
  const rows = [...drop.querySelectorAll('li, .snav-all')];
  let open = false, closeT = null;
  // Same glass as the header, footers and project strip: refraction at the edges (Chrome / Edge) + liquid surface
  let refr = null;
  if (window.Glass) {
    Glass.surface(panel);
    const u = () => Math.min(innerWidth / 1920, innerHeight / 1080);
    refr = Glass.refract(panel, { edge: () => Glass.PRESET.edge * u(), strength: Glass.PRESET.strength * u(), magnify: 0.25 });
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => refr.rebuild(), 150); });
  }
  let built = false;
  function show() {
    if (refr && !built) { built = true; refr.rebuild(); }
    clearTimeout(closeT);
    if (open) return;
    open = true;
    trigger.setAttribute('aria-expanded', 'true');
    drop.classList.add('is-open');
    if (reduced || !window.gsap) return;
    gsap.killTweensOf([panel, rows]);
    gsap.fromTo(panel, { scale: 0.86, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.6, ease: 'back.out(2.2)' });
    gsap.fromTo(rows, { y: -10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4, ease: 'expo.out', stagger: 0.04, delay: 0.06 });
  }
  function hide() {
    if (!open) return;
    open = false;
    trigger.setAttribute('aria-expanded', 'false');
    const done = () => { if (!open) drop.classList.remove('is-open'); };
    if (reduced || !window.gsap) { done(); return; }
    gsap.killTweensOf([panel, rows]);
    gsap.to(panel, { scale: 0.9, autoAlpha: 0, duration: 0.18, ease: 'power2.in', onComplete: done });
  }
  const later = () => { clearTimeout(closeT); closeT = setTimeout(hide, 160); };
  li.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(); });
  li.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') later(); });
  li.addEventListener('focusin', show);
  li.addEventListener('focusout', (e) => { if (!li.contains(e.relatedTarget)) later(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { hide(); trigger.focus(); } });
  /* ---------- Footer Menu pill (Sam, Dec 18): opens the site menu ----------
     The yellow pill in the glass footer says "Menu" (it used to say Home). Clicking it pops the same
     glass panel up out of the pill, with Home, Projects, About and Contact (window.SITE_MENU, js/projects.js).
     Closes on a second click, Escape, a click outside, or when the footer slides away. */
  const pills = [...document.querySelectorAll('[data-site-menu]')];
  if (pills.length) {
    const list = window.SITE_MENU || [['Home', 'index.html'], ['Projects', 'projects.html'], ['About', 'about.html'], ['Contact', 'contact.html']];
    const fm = document.createElement('div');
    fm.className = 'fmenu'; fm.id = 'siteMenu';
    fm.innerHTML = `<nav class="fmenu-in" aria-label="Site menu"><ul>${list.map(([t, href]) => {
      const isCur = href === here || (t === 'Home' && isHome);
      return `<li><a href="${t === 'Home' && isHome ? '#top' : href}"${isCur ? ' aria-current="page"' : ''}>${t}</a></li>`; }).join('')}</ul></nav>`;
    document.body.appendChild(fm);
    const fin = fm.querySelector('.fmenu-in');
    const links = [...fm.querySelectorAll('a')];
    pills.forEach((b) => b.setAttribute('aria-controls', 'siteMenu'));
    let fOpen = false, owner = null, fRefr = null, fBuilt = false;
    if (window.Glass) {
      Glass.surface(fin);
      const u = () => Math.min(innerWidth / 1920, innerHeight / 1080);
      fRefr = Glass.refract(fin, { edge: () => Glass.PRESET.edge * u(), strength: Glass.PRESET.strength * u(), magnify: 0.25 });
    }
    const placeMenu = () => {
      const r = owner.getBoundingClientRect();
      fm.style.left = (r.left + r.width / 2) + 'px';
      fm.style.bottom = (innerHeight - r.top) + 'px';
    };
    function fShow(b) {
      owner = b; fOpen = true;
      placeMenu();
      fm.classList.add('is-open'); h.classList.add('fmenu-open');
      b.setAttribute('aria-expanded', 'true'); b.setAttribute('aria-label', 'Close menu');
      if (fRefr && !fBuilt) { fBuilt = true; fRefr.rebuild(); }
      if (!reduced && window.gsap) {
        gsap.killTweensOf([fin, links]);
        gsap.fromTo(fin, { scale: 0.86, y: 12, autoAlpha: 0 }, { scale: 1, y: 0, autoAlpha: 1, duration: 0.6, ease: 'back.out(2.2)' });
        gsap.fromTo(links, { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4, ease: 'expo.out', stagger: 0.04, delay: 0.05 });
      }
    }
    function fHide(focusBack) {
      if (!fOpen) return;
      fOpen = false; h.classList.remove('fmenu-open');
      const b = owner;
      b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'Open menu');
      const done = () => { if (!fOpen) fm.classList.remove('is-open'); };
      if (reduced || !window.gsap) done();
      else { gsap.killTweensOf([fin, links]); gsap.to(fin, { scale: 0.9, y: 8, autoAlpha: 0, duration: 0.18, ease: 'power2.in', onComplete: done }); }
      if (focusBack) b.focus();
    }
    pills.forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); if (fOpen && owner === b) fHide(); else fShow(b); }));
    document.addEventListener('pointerdown', (e) => { if (fOpen && !fm.contains(e.target) && !pills.some((b) => b.contains(e.target))) fHide(); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && fOpen) fHide(true); });
    addEventListener('resize', () => { if (fOpen) placeMenu(); });
    links.forEach((a) => a.addEventListener('click', (e) => {
      if (a.getAttribute('href') !== '#top') { fHide(); return; }
      e.preventDefault(); fHide();
      if (window.lenis) window.lenis.scrollTo(0, { duration: 1.6, force: true, lock: true }); else scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    }));
    // The footer sliding away (it turns inert) closes the menu
    const foot = document.getElementById('csFoot');
    if (foot) new MutationObserver(() => { if (foot.inert && fOpen) fHide(); }).observe(foot, { attributes: true, attributeFilter: ['inert'] });
  }
})();
