/* Dra. Karine Araújo | Versão 3: motion pensado para o celular */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const loader = $('[data-loader]');

  const finishLoading = () => {
    document.body.classList.remove('is-loading');
    if (loader) { loader.classList.add('done'); loader.style.display = 'none'; }
  };

  // Topo muda ao rolar
  const header = $('[data-header]');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > window.innerHeight * 0.9);
  window.addEventListener('scroll', onScroll, { passive: true });

  // Vídeos tocam só quando visíveis
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { const p = e.target.play(); if (p) p.catch(() => {}); } else e.target.pause();
  }), { threshold: 0.2 });
  $$('video').forEach((v) => io.observe(v));

  // Palavras do manifesto
  const words = $('[data-words]');
  const highlight = ['incapacidades', 'possibilidades.', 'confiança.'];
  if (words) {
    words.innerHTML = words.textContent.trim().split(/\s+/)
      .map((w) => `<span class="w${highlight.includes(w) ? ' hl' : ''}">${w}</span>`).join(' ');
  }

  if (reduce || !window.gsap || !window.ScrollTrigger) {
    finishLoading();
    $$('.manifesto__text .w').forEach((w) => (w.style.opacity = 1));
    ['[data-hero-next]', '[data-studio-info]'].forEach((s) => { const el = $(s); if (el) { el.style.opacity = 1; el.style.visibility = 'visible'; } });
    $('[data-dock]')?.classList.add('is-visible');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenis.stop();
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const t = $(a.getAttribute('href')); if (t) { e.preventDefault(); lenis.scrollTo(t); }
    }));
  }

  gsap.to('[data-progress]', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });

  // 1. ABERTURA: monograma se desenha e a cortina sobe
  gsap.set('[data-hero-in]', { yPercent: 115 });
  const intro = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => { finishLoading(); lenis && lenis.start(); } });
  intro
    .from('.loader__arc', { strokeDashoffset: 1, duration: 1.1, ease: 'power2.inOut' })
    .from('.loader__dots circle', { scale: 0, transformOrigin: 'center', stagger: .05, duration: .5, ease: 'back.out(3)' }, '-=.8')
    .from('.loader__k', { x: -30, opacity: 0, duration: .8 }, '-=.6')
    .from('.loader__a', { y: 30, opacity: 0, duration: .8 }, '<.1')
    .to('.loader__mark', { scale: .85, opacity: 0, duration: .5, ease: 'power2.in' }, '+=.2')
    .to(loader, { yPercent: -100, duration: .9, ease: 'expo.inOut' }, '-=.15')
    .from('[data-hero-photo] img', { scale: 1.3, duration: 1.8 }, '-=.7')
    .to('[data-hero-in]', { yPercent: 0, stagger: .1, duration: 1.1 }, '-=1.5')
    .from('[data-hero-hint]', { opacity: 0, y: 20, duration: .8 }, '-=.6');

  // 2. HERO fixado: a foto vira cartão e o texto de apoio aparece
  // O cartão da foto termina sempre ACIMA do texto: a altura é calculada pelo tamanho real do texto em cada celular
  let heroApertado = false;
  const heroClip = () => {
    const pin = $('.hero__pin'), next = $('[data-hero-next]');
    const H = pin.offsetHeight, W = pin.offsetWidth;
    const textoTopo = next.offsetTop;               // onde o texto começa
    const topo = Math.max(72, H * 0.09);            // abaixo do cabeçalho
    let base = H - textoTopo + 20;                  // 20px de respiro entre foto e texto
    const minCard = 140;                            // a foto nunca fica menor que isso
    heroApertado = H - topo - base < minCard;      // tela pequena + letra grande: não cabe foto e texto
    if (heroApertado) base = H - topo - minCard;
    const lado = W >= 900 ? W * 0.34 : W * 0.07;
    return `inset(${Math.round(topo)}px ${Math.round(lado)}px ${Math.round(base)}px ${Math.round(lado)}px round 28px)`;
  };
  gsap.timeline({ scrollTrigger: { trigger: '.hero__pin', start: 'top top', end: '+=140%', pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true } })
    .to('[data-hero-hint]', { opacity: 0, duration: .1 }, 0)
    .to('.hero__copy', { y: -60, opacity: 0, duration: .35 }, 0)
    .to('.hero__shade', { opacity: 0, duration: .4 }, .1)
    .to('[data-hero-photo]', { clipPath: heroClip, duration: .7, ease: 'power2.inOut' }, .1)
    .to('[data-hero-photo] img', { scale: 1.08, duration: .7 }, .1)
    .to('[data-hero-photo]', { opacity: () => (heroApertado ? 0 : 1), duration: .2 }, .5)
    .to('[data-hero-next]', { autoAlpha: 1, duration: .01 }, .55)
    .fromTo('[data-hero-next] > *', { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: .08, duration: .3 }, .55);

  // 3. FAIXAS: andam sozinhas e aceleram com a rolagem
  $$('[data-marquee]').forEach((row) => {
    const dir = Number(row.dataset.marquee);
    const tween = gsap.fromTo(row, { xPercent: dir > 0 ? 0 : -50 }, { xPercent: dir > 0 ? -50 : 0, ease: 'none', duration: 22, repeat: -1 });
    ScrollTrigger.create({
      trigger: '.marquee', start: 'top bottom', end: 'bottom top',
      onUpdate: (self) => {
        const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 300, 5);
        gsap.to(tween, { timeScale: (self.direction > 0 ? 1 : -1) * boost, duration: .2, overwrite: true });
        gsap.to(tween, { timeScale: self.direction > 0 ? 1 : -1, duration: 1, delay: .25 });
      }
    });
  });

  // 4. MANIFESTO fixado: palavras acendem uma a uma
  gsap.timeline({ scrollTrigger: { trigger: '.manifesto__pin', start: 'top top', end: '+=120%', pin: true, scrub: true } })
    .to('.manifesto__text .w', { opacity: 1, stagger: .1, ease: 'none' }, 0)
    .fromTo('.manifesto__mark', { scale: .7, rotate: -15 }, { scale: 1.1, rotate: 5, ease: 'none' }, 0);

  // 5. CARTÕES EMPILHADOS: o de baixo encolhe quando o próximo chega
  const cards = $$('.scard');
  gsap.from('.stack__head > *', { y: 40, opacity: 0, stagger: .1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.stack', start: 'top 80%' } });
  cards.forEach((card, i) => {
    gsap.from(card, { y: 80, rotate: i % 2 ? 3 : -3, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 95%' } });
    const next = cards[i + 1];
    if (!next) return;
    gsap.to(card, {
      scale: 0.9 + i * 0.008, y: -10, ease: 'none',
      scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 30%', scrub: true }
    });
  });

  // 6. SOBRE: foto revelada por máscara, credenciais entram dos lados
  gsap.timeline({ scrollTrigger: { trigger: '[data-about-photo]', start: 'top 85%', end: 'center 45%', scrub: 1 } })
    .fromTo('[data-about-photo]', { clipPath: 'inset(100% 0% 0% 0% round 26px)' }, { clipPath: 'inset(0% 0% 0% 0% round 26px)', ease: 'none' }, 0)
    .fromTo('[data-about-photo] img', { scale: 1.35, yPercent: 8 }, { scale: 1, yPercent: 0, ease: 'none' }, 0);
  gsap.from('[data-pop]', { scale: 0, opacity: 0, duration: .8, ease: 'back.out(2.5)', scrollTrigger: { trigger: '[data-about-photo]', start: 'center 60%' } });
  $$('[data-slide]').forEach((el) => {
    gsap.from(el, { x: el.dataset.slide === 'left' ? -80 : 80, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });

  // Títulos e textos que sobem
  $$('[data-rise]').forEach((el) => {
    gsap.from(el, { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });

  // 7. LINHA DO TEMPO: trilho preenche e as etapas acendem
  gsap.to('[data-rail]', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.timeline__list', start: 'top 70%', end: 'bottom 60%', scrub: true } });
  $$('[data-step]').forEach((li) => {
    ScrollTrigger.create({ trigger: li, start: 'top 65%', onEnter: () => li.classList.add('is-on'), onLeaveBack: () => li.classList.remove('is-on') });
    gsap.from(li.querySelector('div'), { x: 40, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: li, start: 'top 80%' } });
  });

  // 8. STUDIO LIFE+: vídeo cresce até a tela inteira
  gsap.timeline({ scrollTrigger: { trigger: '.studio__pin', start: 'top top', end: '+=170%', pin: true, scrub: 1, anticipatePin: 1 } })
    .from('[data-studio-kicker]', { y: 40, opacity: 0, duration: .15 }, 0)
    .to('[data-studio-kicker]', { y: -60, opacity: 0, duration: .2 }, .3)
    .to('[data-studio-frame]', { width: '100vw', height: '100svh', borderRadius: 0, duration: .6, ease: 'power2.inOut' }, .25)
    .to('[data-studio-info]', { autoAlpha: 1, duration: .01 }, .8)
    .from('[data-studio-info] > *', { y: 40, opacity: 0, stagger: .06, duration: .2 }, .8);

  // 9. PILATES: vídeo endireita e os chips saltam
  gsap.fromTo('[data-tilt]', { rotate: -8, scale: .85, y: 60 }, { rotate: 0, scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: '[data-tilt]', start: 'top bottom', end: 'center 55%', scrub: true } });
  gsap.from('[data-chip]', { scale: 0, opacity: 0, stagger: .07, duration: .6, ease: 'back.out(2.5)', scrollTrigger: { trigger: '.chips', start: 'top 92%' } });

  // 10. CONVITE: linhas sobem e o monograma gira
  gsap.from('[data-invite]', { yPercent: 115, stagger: .12, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.invite', start: 'top 70%' } });
  gsap.fromTo('.invite__mark', { rotate: -30, scale: .7 }, { rotate: 15, scale: 1.1, ease: 'none', scrollTrigger: { trigger: '.invite', start: 'top bottom', end: 'bottom top', scrub: true } });

  // Barra fixa: aparece depois do hero e some no convite final
  const dock = $('[data-dock]');
  ScrollTrigger.create({
    trigger: '.marquee', start: 'top 80%', endTrigger: '.invite', end: 'top 60%',
    onToggle: (self) => dock.classList.toggle('is-visible', self.isActive)
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
