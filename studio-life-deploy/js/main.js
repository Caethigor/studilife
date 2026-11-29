/* Dra. Karine Araújo | motion design no scroll (GSAP + ScrollTrigger + Lenis) */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  // Header muda ao rolar
  const header = $('[data-header]');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Vídeos tocam só quando aparecem na tela
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting) { const p = v.play(); if (p) p.catch(() => {}); } else { v.pause(); }
    });
  }, { threshold: 0.25 });
  $$('video').forEach((v) => io.observe(v));

  // Quebra o manifesto em palavras
  const words = $('[data-words]');
  if (words) {
    words.innerHTML = words.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
  }

  const showAll = () => {
    $$('.manifesto__text .w').forEach((w) => (w.style.opacity = 1));
    const line = $('.steps__line path');
    if (line) line.style.strokeDashoffset = 0;
  };

  if (reduce || !window.gsap || !window.ScrollTrigger) { showAll(); return; }

  gsap.registerPlugin(ScrollTrigger);

  // Rolagem suave
  if (window.Lenis) {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const target = $(a.getAttribute('href'));
      if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -60 }); }
    }));
  }

  // Barra de progresso
  gsap.to('[data-progress]', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });

  // HERO: entrada
  const intro = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.3 } });
  intro
    .from('.hero .eyebrow', { y: 20, opacity: 0, duration: .9 })
    .from('.hero__title .line > *', { yPercent: 110, stagger: .12 }, '-=.6')
    .from('[data-hero-arch]', { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 22px 22px)', duration: 1.6 }, '-=1.2')
    .from('[data-hero-arch] img', { scale: 1.25, duration: 2 }, '<')
    .from('.spine__arc', { strokeDasharray: 1, strokeDashoffset: 1, duration: 2, ease: 'power2.inOut' }, '<.2')
    .from('.spine__dots circle', { scale: 0, transformOrigin: 'center', stagger: .06, duration: .6, ease: 'back.out(3)' }, '<.3')
    .from('.hero [data-fade]', { y: 30, opacity: 0, stagger: .12, duration: 1 }, '-=1.4');

  gsap.to('.spine__dots circle', { opacity: .8, stagger: { each: .12, repeat: -1, yoyo: true }, duration: .9, ease: 'sine.inOut', delay: 2.2 });

  // HERO: ao rolar, a foto sobe e o texto sai
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    .to('.hero__text', { y: -120, opacity: 0, ease: 'none' }, 0)
    .to('[data-hero-arch]', { y: -80, scale: .92, ease: 'none' }, 0)
    .to('.spine', { y: -160, rotate: 8, ease: 'none' }, 0)
    .to('.badge', { y: -200, ease: 'none' }, 0);

  // Elementos que surgem
  $$('[data-fade]').forEach((el) => {
    if (el.closest('.hero')) return;
    gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  $$('[data-stagger]').forEach((list) => {
    gsap.from(list.children, { y: 40, opacity: 0, stagger: .12, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: list, start: 'top 85%' } });
  });

  // MANIFESTO: palavras acendem conforme rola
  gsap.to('.manifesto__text .w', {
    opacity: 1, stagger: .1, ease: 'none',
    scrollTrigger: { trigger: '.manifesto', start: 'top 70%', end: 'bottom 70%', scrub: true }
  });
  gsap.fromTo('.manifesto__mark', { scale: .8, rotate: -10 }, { scale: 1.15, rotate: 6, ease: 'none', scrollTrigger: { trigger: '.manifesto', start: 'top bottom', end: 'bottom top', scrub: true } });

  const mm = gsap.matchMedia();

  // TRATAMENTOS: rolagem horizontal fixada (desktop)
  mm.add('(min-width: 901px)', () => {
    const track = $('[data-track]');
    const distance = () => track.scrollWidth - window.innerWidth;
    gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: { trigger: '.treatments__pin', start: 'top top', end: () => '+=' + distance(), pin: true, scrub: 1, invalidateOnRefresh: true }
    });
    gsap.from('.card', { y: 60, opacity: 0, stagger: .08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.treatments', start: 'top 70%' } });
  });
  mm.add('(max-width: 900px)', () => {
    gsap.from('.treatments__head > *', { y: 30, opacity: 0, stagger: .1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.treatments', start: 'top 80%' } });
  });

  // Parallax nas fotos e vídeos
  $$('[data-parallax]').forEach((el) => {
    const media = el.querySelector('img, video') || el;
    gsap.fromTo(media, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.from('.about .portrait', { clipPath: 'inset(20% 20% 20% 20% round 22px)', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.about', start: 'top 75%' } });

  // COMO FUNCIONA: linha desenha
  gsap.to('.steps__line path', { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.steps__wrap', start: 'top 80%', end: 'bottom 55%', scrub: true } });

  // STUDIO LIFE+: o vídeo cresce até ocupar a tela
  mm.add({ desktop: '(min-width: 901px)', mobile: '(max-width: 900px)' }, (ctx) => {
    const { desktop } = ctx.conditions;
    gsap.set('.studio__overlay > *', { opacity: 0, y: 30 });
    gsap.timeline({ scrollTrigger: { trigger: '.studio__pin', start: 'top top', end: '+=160%', pin: true, scrub: 1 } })
      .fromTo('[data-studio-frame]',
        { width: desktop ? '34vw' : '78vw', height: desktop ? '70vh' : '62vh', borderRadius: 32 },
        { width: '100vw', height: '100vh', borderRadius: 0, ease: 'power2.inOut', duration: 1 })
      .to('.studio__overlay > *', { opacity: 1, y: 0, stagger: .12, duration: .5, ease: 'power2.out' }, '-=.15');
  });

  // CONVITE: título cresce
  gsap.fromTo('[data-scale]', { scale: .86, opacity: .3 }, { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.invite', start: 'top 85%', end: 'top 30%', scrub: true } });
  gsap.fromTo('.invite__mark', { rotate: -20, scale: .8 }, { rotate: 10, scale: 1.1, ease: 'none', scrollTrigger: { trigger: '.invite', start: 'top bottom', end: 'bottom top', scrub: true } });

  // Botões magnéticos (só com mouse)
  if (window.matchMedia('(hover: hover)').matches) {
    $$('[data-magnetic]').forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: .5, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: .5, ease: 'power3.out' });
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * .25);
        yTo((e.clientY - r.top - r.height / 2) * .35);
      });
      btn.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
    });
  }

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
