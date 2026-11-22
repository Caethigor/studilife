/* ==========================================================================
   StudiLife+ — interações
   Dependências opcionais (carregadas por CDN): GSAP, ScrollTrigger, Lenis.
   Se alguma não carregar, a página continua funcionando sem a animação.
   ========================================================================== */

(function () {
  "use strict";

  document.documentElement.classList.add("js");

  const hasGSAP = typeof window.gsap !== "undefined";
  const hasST = hasGSAP && typeof window.ScrollTrigger !== "undefined";
  const hasLenis = typeof window.Lenis !== "undefined";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isDesktop = window.matchMedia("(min-width: 820px)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ------------------------------------------------------------------
     1. Scroll suave (Lenis) sincronizado com o GSAP
     ------------------------------------------------------------------ */
  let lenis = null;
  if (hasLenis && !reduceMotion) {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.9,
    });

    if (hasST) {
      lenis.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }

    // âncoras internas com o scroll suave
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      a.addEventListener("click", (e) => {
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: -10 });
      });
    });
  }

  /* ------------------------------------------------------------------
     2. Cabeçalho que ganha fundo ao rolar
     ------------------------------------------------------------------ */
  const header = document.querySelector("[data-header]");
  const onScrollHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 40);
  };
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* ------------------------------------------------------------------
     3. Vídeos: tocam só quando visíveis + loop do vídeo 1 antes do
        cartão final do CapCut (corte em 63.0 s).
     ------------------------------------------------------------------ */
  const video1 = document.getElementById("video-metodo");
  const video2 = document.getElementById("video-equipamentos");
  const LOOP_AT = 63.0; // segundos — antes da tela final do CapCut (~63–66 s)

  if (video1) {
    video1.addEventListener("timeupdate", () => {
      if (video1.currentTime >= LOOP_AT - 0.05) {
        video1.currentTime = 0;
        video1.play().catch(() => {});
      }
    });
  }

  if ("IntersectionObserver" in window) {
    const playObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const v = entry.target;
          if (entry.isIntersecting) {
            v.play().catch(() => {});
          } else {
            v.pause();
          }
        });
      },
      { threshold: 0.35 }
    );
    [video1, video2].forEach((v) => v && playObserver.observe(v));
  } else {
    [video1, video2].forEach((v) => v && v.play().catch(() => {}));
  }

  if (reduceMotion) {
    [video1, video2].forEach((v) => v && v.pause());
  }

  /* ------------------------------------------------------------------
     4. Animações de entrada (GSAP)
     ------------------------------------------------------------------ */
  if (hasGSAP && !reduceMotion) {
    if (hasST) window.gsap.registerPlugin(window.ScrollTrigger);

    // título do hero: cada linha sobe a partir da máscara
    const heroLines = document.querySelectorAll(".hero__title .line");
    window.gsap.from(heroLines, {
      yPercent: 110,
      duration: 1.3,
      ease: "power4.out",
      stagger: 0.12,
      delay: 0.15,
    });

    // demais elementos marcados com data-reveal (exceto linhas do hero)
    document.querySelectorAll("[data-reveal]").forEach((el) => {
      if (el.closest(".hero__title")) return;
      const fromHero = el.closest(".hero") !== null;
      window.gsap.from(el, {
        opacity: 0,
        y: 36,
        duration: 1.2,
        ease: "power3.out",
        delay: fromHero ? 0.5 : 0,
        scrollTrigger: fromHero
          ? undefined
          : { trigger: el, start: "top 88%", toggleActions: "play none none none" },
      });
    });

    // arco do hero: revela com um leve "respirar" de escala
    const arch = document.querySelector(".hero__media .arch");
    if (arch) {
      window.gsap.fromTo(
        arch,
        { clipPath: "inset(18% 12% 8% 12% round 999px 999px 28px 28px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 999px 999px 28px 28px)",
          duration: 1.8,
          ease: "power3.inOut",
          delay: 0.25,
        }
      );
    }

    if (hasST) {
      // parallax suave dos vídeos dentro das molduras
      window.gsap.utils.toArray(".arch__video").forEach((v) => {
        window.gsap.to(v, {
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: v.closest(".arch"),
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });
    }
  }

  /* ------------------------------------------------------------------
     5. Seção 2 — scrollytelling: linhas-mola, respiração e pilares
     ------------------------------------------------------------------ */
  const method = document.querySelector('[data-section="method"]');
  const pillars = Array.from(document.querySelectorAll("[data-pillar]"));

  const setActivePillar = (idx) => {
    pillars.forEach((p, i) => p.classList.toggle("is-active", i === idx));
  };

  if (!isDesktop || reduceMotion) {
    // mobile e movimento reduzido: todos os pilares visíveis, sem pin
    pillars.forEach((p) => p.classList.add("is-active"));
  } else if (hasGSAP && hasST && method) {
    setActivePillar(0);

    const springs = document.querySelectorAll(".spring");
    const breaths = document.querySelectorAll(".breath");

    // linhas-mola se desenham conforme o usuário rola
    window.gsap.fromTo(
      springs,
      { strokeDashoffset: 1 },
      {
        strokeDashoffset: 0,
        ease: "none",
        stagger: 0.08,
        scrollTrigger: { trigger: method, start: "top top", end: "bottom bottom", scrub: 1.2 },
      }
    );

    // as linhas deslizam em direções opostas, como o alongamento de uma mola
    window.gsap.to(".spring--a", {
      x: -90,
      ease: "none",
      scrollTrigger: { trigger: method, start: "top top", end: "bottom bottom", scrub: 1.5 },
    });
    window.gsap.to(".spring--b", {
      x: 110,
      ease: "none",
      scrollTrigger: { trigger: method, start: "top top", end: "bottom bottom", scrub: 1.5 },
    });

    // círculos de "respiração": expandem e contraem em loop suave
    window.gsap.to(breaths, {
      scale: 1.22,
      transformOrigin: "50% 50%",
      duration: 4.5,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
      stagger: 0.6,
    });

    // progresso da seção decide o pilar ativo (4 faixas iguais)
    window.ScrollTrigger.create({
      trigger: method,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const idx = Math.min(pillars.length - 1, Math.floor(self.progress * pillars.length));
        setActivePillar(idx);
      },
    });
  }

  /* ------------------------------------------------------------------
     6. Botões magnéticos (apenas com ponteiro fino)
     ------------------------------------------------------------------ */
  if (hasGSAP && finePointer && !reduceMotion) {
    document.querySelectorAll("[data-magnetic]").forEach((btn) => {
      const strength = 0.28;
      const xTo = window.gsap.quickTo(btn, "x", { duration: 0.6, ease: "power3.out" });
      const yTo = window.gsap.quickTo(btn, "y", { duration: 0.6, ease: "power3.out" });

      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        xTo(dx * strength);
        yTo(dy * strength);
      });
      btn.addEventListener("mouseleave", () => {
        xTo(0);
        yTo(0);
      });
    });
  }

  // recalcula as posições do ScrollTrigger quando as fontes/vídeos carregam
  if (hasST) {
    window.addEventListener("load", () => window.ScrollTrigger.refresh());
  }
})();
