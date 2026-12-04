// Robert · portfolio. No dependencies, no storage, no service worker (this origin also serves the games).
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const GAME = local ? 'https://algoryhmes.github.io/marble-rogue-preview/' : '/marble-rogue-preview/';

  // Nav: transparent over the hero, frosted once you scroll.
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Reveal on scroll.
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add('in'));

  // Videos play only while on screen (battery, and the hero stops when you scroll past it).
  const hero = document.querySelector('.hero-video');
  if (hero && reduce) hero.pause();
  const vids = [...document.querySelectorAll('video[data-inview]'), ...(hero && !reduce ? [hero] : [])];
  if ('IntersectionObserver' in window) {
    const vio = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const v = e.target;
          if (e.isIntersecting && !reduce) v.play().catch(() => {});
          else v.pause();
        }
      },
      { threshold: 0.25 }
    );
    vids.forEach((v) => vio.observe(v));
  }

  // Figures count up once, when first seen (the real number is already in the HTML).
  const nums = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    const fmt = (n) => n.toLocaleString('en-US');
    const cio = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        cio.unobserve(e.target);
        const el = e.target, to = Number(el.dataset.count), t0 = performance.now(), dur = 1600;
        const tick = (now) => {
          const k = Math.min(1, (now - t0) / dur), eased = 1 - Math.pow(1 - k, 4);
          el.textContent = fmt(Math.round(to * eased));
          if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }, { threshold: 0.6 });
    nums.forEach((n) => cio.observe(n));
  }

  // Play: the game (~3 MB) loads only on request. Touch devices get the full page: dragging to roll
  // inside an iframe would fight the page's own scrolling.
  const btn = document.getElementById('play-btn');
  const screen = document.getElementById('cabinet-screen');
  const fs = document.getElementById('fs-btn');
  btn.addEventListener('click', () => {
    if (coarse) { location.href = GAME; return; }
    const f = document.createElement('iframe');
    f.src = GAME;
    f.title = 'ORBITAL PROOF, free edition';
    f.allow = 'fullscreen; autoplay; gamepad';
    f.setAttribute('allowfullscreen', '');
    screen.replaceChildren(f);
    f.addEventListener('load', () => f.focus());
    if (screen.requestFullscreen) {
      fs.hidden = false;
      fs.addEventListener('click', () => screen.requestFullscreen().catch(() => {}));
    }
  });
})();
