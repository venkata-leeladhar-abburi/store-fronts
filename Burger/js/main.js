/* CRAV — burger landing page clone
 * GSAP + ScrollTrigger + MotionPathPlugin + Lenis (loaded from CDN in index.html)
 */
(() => {
  "use strict";

  gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const rand = gsap.utils.random;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  if (isSafari) document.documentElement.classList.add("simple-effects");

  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ------------------------------------------------------------------ */
  /* Smooth scroll                                                       */
  /* ------------------------------------------------------------------ */
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
  let scrollVelocity = 0;
  lenis.on("scroll", (e) => {
    scrollVelocity = e.velocity || 0;
    ScrollTrigger.update();
  });
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  /* ------------------------------------------------------------------ */
  /* Curved wipe shapes (SVG viewBox 0..100)                             */
  /*  T = top edge y, Tc = top curve control, B = bottom edge, Bc = ctrl */
  /* ------------------------------------------------------------------ */
  const wipe = (T, Tc, B, Bc) => `M -1 ${T} Q 50 ${Tc} 101 ${T} L 101 ${B} Q 50 ${Bc} -1 ${B} Z`;
  const FULL = wipe(-1, -1, 101, 101);

  /* ------------------------------------------------------------------ */
  /* Pop-in words & fade-ups                                             */
  /* ------------------------------------------------------------------ */
  function popIn(group, delay = 0) {
    const words = $$("[data-pop]", group);
    gsap.set(group, { visibility: "visible" });
    if (reduceMotion) return gsap.set(words, { clearProps: "all" });
    return gsap.fromTo(
      words,
      {
        scale: 0,
        yPercent: 60,
        rotation: () => rand(-28, 28),
        skewX: () => rand(-18, 18),
        transformOrigin: "50% 90%",
      },
      {
        scale: 1,
        yPercent: 0,
        rotation: 0,
        skewX: 0,
        duration: 1,
        ease: "elastic.out(1, 0.55)",
        stagger: 0.09,
        delay,
      }
    );
  }

  function fadeIn(el, delay = 0) {
    if (reduceMotion) return gsap.set(el, { opacity: 1 });
    return gsap.fromTo(el, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1, ease: "power3.out", delay });
  }

  function setupScrollReveals() {
    $$("[data-pop-group]:not([data-pop-intro])").forEach((group) => {
      ScrollTrigger.create({
        trigger: group.closest("h1,h2,p") || group,
        start: "top 88%",
        once: true,
        onEnter: () => popIn(group),
      });
    });

    $$("[data-fade]:not([data-fade-intro])").forEach((el) => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 92%",
        once: true,
        onEnter: () => fadeIn(el, 0.05),
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Loader                                                              */
  /* ------------------------------------------------------------------ */
  const loaderMessages = [
    "PREPARING ARTISAN KITCHEN...",
    "TOASTING BRIOCHE BUNS...",
    "SMASHING PRIME PATTIES...",
    "MELTING AGED CHEDDAR...",
    "SLICING SUN-RIPENED TOMATOES...",
    "ADDING CRISPY GARDEN LETTUCE...",
    "CROWNING THE BUN...",
  ];

  function runLoader() {
    return new Promise((resolve) => {
      const loader = $("#loader");
      const layers = $$(".loader-layer");
      const burger = $("#loader-burger");
      const text = $("#loader-text");
      const bar = $("#loader-bar");
      const progressEl = $("#loader-progress");
      const curtains = $$("[data-curtain]");
      curtains.forEach((c) => c.setAttribute("d", FULL));

      // particles for the "done" burst
      const pWrap = $("#loader-particles");
      const colors = ["#ffd750", "#fff", "#60A905"];
      const particles = Array.from({ length: 14 }, (_, i) => {
        const d = document.createElement("div");
        d.className = "absolute rounded-full " + (i % 2 ? "w-3 h-3 md:w-4 md:h-4" : "w-2 h-2 md:w-3 md:h-3");
        d.style.backgroundColor = colors[i % 3];
        d.style.opacity = 0;
        pWrap.appendChild(d);
        return d;
      });

      if (reduceMotion) {
        loader.remove();
        resolve();
        return;
      }

      // Real load progress: images + fonts, with a minimum run time so each layer lands.
      const imgs = $$("img").filter((img) => img.loading !== "lazy");
      let loaded = 0;
      const total = imgs.length + 1;
      const tick = () => loaded++;
      imgs.forEach((img) => {
        if (img.complete) tick();
        else {
          img.addEventListener("load", tick, { once: true });
          img.addEventListener("error", tick, { once: true });
        }
      });
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(tick);

      const MIN_TIME = 3.2; // seconds
      const state = { p: 0 };
      const start = performance.now();
      let dropped = 0;
      let msg = 0;

      function dropLayer(i) {
        const layer = layers[i];
        gsap.fromTo(
          layer,
          { y: -window.innerHeight * 0.55, opacity: 1, rotation: rand(-14, 14) },
          {
            y: 0,
            rotation: 0,
            duration: 0.55,
            ease: "power3.in",
            onComplete: () => {
              // squash the stack on impact
              gsap.fromTo(burger, { scaleY: 0.9, scaleX: 1.06 }, { scaleY: 1, scaleX: 1, duration: 0.6, ease: "elastic.out(1.2, 0.4)" });
            },
          }
        );
      }

      function setMessage(i) {
        if (i === msg) return;
        msg = i;
        gsap.to(text, {
          opacity: 0,
          y: -10,
          duration: 0.15,
          onComplete: () => {
            text.textContent = loaderMessages[i];
            gsap.fromTo(text, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.2 });
          },
        });
      }

      function update() {
        const elapsed = (performance.now() - start) / 1000;
        const real = elapsed > 8 ? 1 : loaded / total; // never hold the page hostage to one slow image
        const timed = Math.min(elapsed / MIN_TIME, 1);
        const target = Math.min(real, timed);
        state.p += (target - state.p) * 0.12;
        if (target >= 1 && state.p > 0.995) state.p = 1;

        const pct = Math.round(state.p * 100);
        bar.style.width = pct + "%";
        progressEl.setAttribute("aria-valuenow", pct);

        const shouldHave = Math.min(layers.length, Math.floor(state.p * (layers.length + 0.6)));
        while (dropped < shouldHave) dropLayer(dropped++);
        setMessage(Math.min(loaderMessages.length - 1, Math.floor(state.p * loaderMessages.length)));

        if (state.p >= 1 && dropped === layers.length) {
          gsap.ticker.remove(update);
          gsap.delayedCall(0.55, finish);
        }
      }
      gsap.ticker.add(update);

      function finish() {
        text.textContent = "READY TO CRAV!";
        const tl = gsap.timeline({
          onComplete: () => {
            loader.remove();
          },
        });
        // particle burst
        tl.to(particles, {
          keyframes: [
            { opacity: 1, duration: 0.01 },
            { x: () => rand(-220, 220), y: () => rand(-220, 60), scale: () => rand(0.6, 1.6), duration: 0.7, ease: "power3.out" },
            { opacity: 0, duration: 0.25 },
          ],
          stagger: 0.01,
        })
          .to(burger, { scale: 1.12, duration: 0.25, ease: "power2.out" }, 0)
          .to(burger, { scale: 0, rotation: -12, y: -60, duration: 0.5, ease: "back.in(1.6)" }, 0.3)
          .to([text, progressEl], { opacity: 0, duration: 0.3 }, 0.35)
          // curtains wipe upward, top colour first
          .to(
            [...curtains].reverse(),
            {
              keyframes: [
                { attr: { d: wipe(-1, -1, 55, 92) }, duration: 0.45, ease: "power2.in" },
                { attr: { d: wipe(-1, -1, -1, -1) }, duration: 0.45, ease: "power2.out" },
              ],
              stagger: 0.12,
            },
            0.65
          )
          .add(resolve, 1.05);
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Hero intro                                                          */
  /* ------------------------------------------------------------------ */
  function heroIntro() {
    document.body.classList.remove("is-loading");
    lenis.start();

    const tl = gsap.timeline();
    const groups = $$("#hero [data-pop-intro]");
    tl.add(popIn(groups[0]), 0) // THE BURGER
      .add(popIn(groups[1]), 0.35)
      .add(popIn(groups[2]), 0.45)
      .add(popIn(groups[3]), 0.55); // CRAV

    const heroBurger = $("#hero-burger");
    const heroImg = $("img", heroBurger);
    if (reduceMotion) {
      gsap.set(heroBurger, { opacity: 1 });
    } else {
      tl.fromTo(
        heroBurger,
        { opacity: 0, scale: 0.2, rotation: -25, y: 120 },
        { opacity: 1, scale: 1, rotation: 0, y: 0, duration: 1.4, ease: "elastic.out(1, 0.6)" },
        0.2
      );
      // idle float
      gsap.to(heroImg, { y: -20, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1 });

      // gentle mouse sway
      if (finePointer) {
        const rx = gsap.quickTo(heroImg, "rotation", { duration: 0.8, ease: "power3.out" });
        const mx = gsap.quickTo(heroImg, "x", { duration: 0.8, ease: "power3.out" });
        window.addEventListener("pointermove", (e) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          rx(nx * 8);
          mx(nx * 30);
        });
      }
    }

    $$("#hero [data-fade-intro]").forEach((el, i) => tl.add(fadeIn(el), 0.7 + i * 0.12));
    return tl;
  }

  /* ------------------------------------------------------------------ */
  /* Nav menu                                                            */
  /* ------------------------------------------------------------------ */
  const nav = $("#nav");
  const menu = $("#main-menu");
  const toggle = $("#menu-toggle");
  const backdrop = $("#menu-backdrop");
  const lines = $$("[data-burger-line]");
  const menuLinks = $$(".menu-link", menu);
  let menuOpen = false;

  function setMenu(open) {
    if (open === menuOpen) return;
    menuOpen = open;
    toggle.setAttribute("aria-expanded", String(open));
    const box = lines[0].parentElement.getBoundingClientRect();
    const lh = lines[0].getBoundingClientRect().height;
    const shift = box.height / 2 - lh / 2;

    if (open) {
      gsap.to(menu, { opacity: 1, scale: 1, duration: 0.55, ease: "back.out(1.7)", pointerEvents: "auto" });
      gsap.fromTo(menuLinks, { y: 24, opacity: 0, rotation: -4 }, { y: 0, opacity: 1, rotation: 0, duration: 0.5, stagger: 0.05, ease: "back.out(2)", delay: 0.08 });
      gsap.to(backdrop, { opacity: 1, duration: 0.35, pointerEvents: "auto" });
      gsap.to(lines[0], { y: shift, rotation: 45, duration: 0.35, ease: "power3.out" });
      gsap.to(lines[1], { scaleX: 0, opacity: 0, duration: 0.25 });
      gsap.to(lines[2], { y: -shift, rotation: -45, duration: 0.35, ease: "power3.out" });
      nav.classList.add("menu-open");
    } else {
      gsap.to(menu, { opacity: 0, scale: 0.3, duration: 0.35, ease: "power3.in", pointerEvents: "none" });
      gsap.to(backdrop, { opacity: 0, duration: 0.3, pointerEvents: "none" });
      gsap.to([lines[0], lines[2]], { y: 0, rotation: 0, duration: 0.35, ease: "power3.out" });
      gsap.to(lines[1], { scaleX: 1, opacity: 1, duration: 0.3, delay: 0.1 });
      nav.classList.remove("menu-open");
    }
  }
  toggle.addEventListener("click", () => setMenu(!menuOpen));
  backdrop.addEventListener("click", () => setMenu(false));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

  // Nav slides away while scrolling down and comes back on the way up
  function setupNavHide() {
    let hidden = false;
    lenis.on("scroll", ({ scroll, direction }) => {
      const hide = scroll > 120 && direction === 1 && !menuOpen;
      if (hide === hidden || (direction === 0 && scroll > 120)) return;
      hidden = hide;
      gsap.to(nav, { y: hide ? -nav.offsetHeight : 0, duration: 0.45, ease: hide ? "power2.in" : "power3.out", overwrite: true });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Links: smooth scroll + "page" transition                            */
  /* ------------------------------------------------------------------ */
  const wipes = $$("[data-wipe]");
  const wipeText = $("#transition-text");
  let transitioning = false;

  function pageTransition(target) {
    if (transitioning) return;
    transitioning = true;
    const startShape = wipe(101, 101, 101, 101);
    wipes.forEach((w) => w.setAttribute("d", startShape));
    $("#transition").style.pointerEvents = "auto";
    lenis.stop();

    const tl = gsap.timeline({
      onComplete: () => {
        transitioning = false;
        $("#transition").style.pointerEvents = "none";
        lenis.start();
      },
    });
    tl.to(wipes, {
      keyframes: [
        { attr: { d: wipe(45, 5, 101, 101) }, duration: 0.4, ease: "power2.in" },
        { attr: { d: FULL }, duration: 0.35, ease: "power2.out" },
      ],
      stagger: 0.1,
    })
      .to(wipeText, { opacity: 1, duration: 0.3 }, 0.55)
      .fromTo(wipeText.firstElementChild, { scale: 0.6, rotation: -6 }, { scale: 1, rotation: 0, duration: 0.6, ease: "back.out(2)" }, 0.55)
      .add(() => {
        lenis.start();
        lenis.scrollTo(target, { immediate: true, force: true });
        lenis.stop();
        ScrollTrigger.refresh();
      }, 1.25)
      .to(wipeText, { opacity: 0, duration: 0.25 }, 1.5)
      .to(
        [...wipes].reverse(),
        {
          keyframes: [
            { attr: { d: wipe(-1, -1, 55, 95) }, duration: 0.4, ease: "power2.in" },
            { attr: { d: wipe(-1, -1, -1, -1) }, duration: 0.35, ease: "power2.out" },
          ],
          stagger: 0.1,
        },
        1.55
      );
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-scroll-to], a[data-transition]");
    if (!a) return;
    e.preventDefault();
    setMenu(false);
    if (a.dataset.transition) pageTransition(a.dataset.transition);
    else lenis.scrollTo(a.dataset.scrollTo, { duration: 1.6 });
  });

  /* ------------------------------------------------------------------ */
  /* Jelly section edges (wobble harder when you scroll fast)            */
  /* ------------------------------------------------------------------ */
  function setupJelly() {
    const paths = $$("[data-jelly]");
    const visible = new Set();
    const io = new IntersectionObserver((entries) =>
      entries.forEach((en) => (en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)))
    );
    paths.forEach((p) => io.observe(p.closest("svg")));

    let amp = 0;
    let t = 0;
    gsap.ticker.add((time, dt) => {
      const target = 7 + Math.min(Math.abs(scrollVelocity) * 1.4, 38);
      amp += (target - amp) * 0.06;
      scrollVelocity *= 0.92;
      t += dt * 0.0022;
      const a = Math.sin(t * 1.7) * amp;
      const b = Math.sin(t * 2.3 + 1.2) * amp * 0.8;
      const c = Math.sin(t * 1.3 + 2.4) * amp * 0.6;
      paths.forEach((p) => {
        if (!visible.has(p.ownerSVGElement)) return;
        const d =
          p.dataset.jelly === "bottom"
            ? `M1536,300 H-1 V${135 - a} S184.32,${235 + a} 460.8,${145 - a} S860.16,${195 + b} 1121.28,${163 - b} S1413.12,${195 + c} 1536,${195 - c} V300`
            : `M1536,0 H-1 V${135 + a} S184.32,${65 - a} 460.8,${155 + a} S860.16,${105 - b} 1121.28,${137 + b} S1413.12,${105 - c} 1536,${105 + c} V0`;
        p.setAttribute("d", d);
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Peel-able stickers                                                  */
  /* ------------------------------------------------------------------ */
  function setupStickers() {
    $$("[data-sticker]").forEach((st) => {
      const s = { base: 1, hover: 0 };
      const apply = () => st.style.setProperty("--peel-amount", Math.max(s.base, s.hover).toFixed(4));
      apply();

      if (st.hasAttribute("data-sticker-scrub")) {
        gsap.to(s, {
          base: 0,
          ease: "none",
          onUpdate: apply,
          scrollTrigger: { trigger: st, start: "top 100%", end: "center 50%", scrub: true },
        });
      } else {
        gsap.set(st, { opacity: 0 });
        ScrollTrigger.create({
          trigger: st,
          start: "top 92%",
          once: true,
          onEnter: () => {
            gsap.fromTo(st, { opacity: 0, scale: 0.6, rotation: -18 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.9, ease: "back.out(1.8)" });
            gsap.fromTo(s, { base: 1 }, { base: 0, duration: 1.3, ease: "power3.out", delay: 0.1, onUpdate: apply });
          },
        });
      }

      const to = (v, ease) => gsap.to(s, { hover: v, duration: 0.6, ease, onUpdate: apply, overwrite: true });
      st.addEventListener("pointerenter", () => to(0.3, "power2.out"));
      st.addEventListener("pointerleave", () => to(0, "power3.out"));
      st.addEventListener("pointerdown", (e) => {
        to(0.4, "power3.out");
        const r = st.getBoundingClientRect();
        const ripple = document.createElement("span");
        ripple.className = "sticker-ripple";
        const size = Math.max(r.width, r.height) * 0.3;
        Object.assign(ripple.style, { width: size + "px", height: size + "px", left: e.clientX - r.left - size / 2 + "px", top: e.clientY - r.top - size / 2 + "px" });
        st.appendChild(ripple);
        gsap.fromTo(ripple, { scale: 0, opacity: 1 }, { scale: 3, opacity: 0, duration: 0.7, ease: "power2.out", onComplete: () => ripple.remove() });
      });
      st.addEventListener("pointerup", () => to(0.3, "power2.out"));
    });
  }

  /* ------------------------------------------------------------------ */
  /* About photos                                                        */
  /* ------------------------------------------------------------------ */
  function setupAboutMedia() {
    const items = $$(".media-item");
    const mm = gsap.matchMedia();
    mm.add({ desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" }, (ctx) => {
      const { desktop } = ctx.conditions;
      items.forEach((el, i) => {
        const rot = Number(desktop ? el.dataset.rot : el.dataset.rotM) || 0;
        const baseY = desktop ? 0 : [3, -6, 3][i] * (window.innerWidth / 100);
        // GSAP owns the transform here, so drop the Tailwind rotate/translate classes' values
        el.style.rotate = "0deg";
        el.style.translate = "none";
        gsap.set(el, { rotation: rot, y: baseY });

        gsap.fromTo(
          el,
          { y: baseY + 160, rotation: 0, opacity: 0 },
          {
            y: baseY,
            rotation: rot,
            opacity: 1,
            duration: 1.1,
            ease: "back.out(1.4)",
            delay: i * 0.12,
            scrollTrigger: { trigger: "#about-media", start: "top 85%", once: true },
          }
        );

        if (finePointer) {
          el.onpointerenter = () => gsap.to(el, { scale: 1.08, rotation: 0, zIndex: 20, duration: 0.5, ease: "back.out(2)", overwrite: "auto" });
          el.onpointerleave = () => gsap.to(el, { scale: 1, rotation: rot, zIndex: 1, duration: 0.6, ease: "power3.out", overwrite: "auto" });
        }
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Experience: eyes follow the pointer                                 */
  /* ------------------------------------------------------------------ */
  function setupEyes() {
    const eyes = $$("#hands-burger .eye");
    const arms = eyes.map((e) => $(".pupil-arm", e));
    const brows = eyes.map((e) => $(".brow", e));
    const current = arms.map(() => 0);
    const target = arms.map(() => 0);
    let pointer = null;

    window.addEventListener("pointermove", (e) => (pointer = { x: e.clientX, y: e.clientY }));

    // without a mouse the eyes glance around on their own
    if (!finePointer) {
      const glance = () => {
        const r = $("#hands-burger").getBoundingClientRect();
        pointer = { x: r.left + rand(0, r.width), y: r.top + rand(-200, r.height) };
        gsap.delayedCall(rand(1.2, 2.4), glance);
      };
      glance();
    }

    gsap.ticker.add(() => {
      if (!pointer) return;
      arms.forEach((arm, i) => {
        const r = eyes[i].querySelector(".eye-ball").getBoundingClientRect();
        if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        let ang = (Math.atan2(pointer.y - cy, pointer.x - cx) * 180) / Math.PI + 180;
        // take the short way round
        let diff = ((ang - current[i] + 540) % 360) - 180;
        target[i] = current[i] + diff;
        current[i] += (target[i] - current[i]) * 0.18;
        arm.style.transform = `translate(-50%,-50%) rotate(${current[i]}deg)`;
      });
    });

    // brows bounce when the burger comes into view
    ScrollTrigger.create({
      trigger: "#hands-burger",
      start: "top 75%",
      once: true,
      onEnter: () => {
        gsap.fromTo(brows, { y: 0 }, { y: -12, duration: 0.25, yoyo: true, repeat: 3, ease: "power2.out", stagger: 0.05 });
      },
    });

    gsap.fromTo(
      "#hands-burger",
      { yPercent: 18, scale: 0.85, opacity: 0 },
      {
        yPercent: 0,
        scale: 1,
        opacity: 1,
        duration: 1.2,
        ease: "elastic.out(1, 0.65)",
        scrollTrigger: { trigger: "#hands-burger", start: "top 90%", once: true },
      }
    );
  }

  /* ------------------------------------------------------------------ */
  /* Parallax pieces                                                     */
  /* ------------------------------------------------------------------ */
  function setupParallax() {
    // cheesy burger banner
    gsap.fromTo(
      "#cheesy-img",
      { scale: 1.25, yPercent: -6 },
      { scale: 1, yPercent: 6, ease: "none", scrollTrigger: { trigger: "#cheesy", start: "top bottom", end: "bottom top", scrub: true } }
    );

    // floating ingredients
    $$(".ingredient").forEach((el, i) => {
      const speed = Number(el.dataset.speed) || 1;
      gsap.fromTo(
        el,
        { y: 45 * speed, rotation: -6 * speed },
        { y: -62 * speed, rotation: 6 * speed, ease: "none", scrollTrigger: { trigger: "#ingredients", start: "top bottom", end: "bottom top", scrub: true } }
      );
      const img = $("img", el);
      gsap.to(img, { y: rand(-14, -24), rotation: rand(-6, 6), duration: rand(2, 3), ease: "sine.inOut", yoyo: true, repeat: -1, delay: i * 0.3 });
    });

    // CTA photo
    gsap.fromTo("#cta-img", { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { trigger: "#cta", start: "top bottom", end: "bottom bottom", scrub: true } });
  }

  /* ------------------------------------------------------------------ */
  /* Map: plane flies the dotted route, city cards pop in                */
  /* ------------------------------------------------------------------ */
  function setupMap() {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      gsap.set("#plane", { xPercent: 0, yPercent: 0 });
      gsap.to("#plane", {
        motionPath: { path: "#map-path", align: "#map-path", alignOrigin: [0.5, 0.5], autoRotate: -90 },
        ease: "none",
        scrollTrigger: { trigger: "#map-desktop", start: "top 85%", end: "bottom 15%", scrub: 1.2 },
      });

      $$("#map-desktop .city").forEach((city, i) => {
        const label = $(".country-label", city);
        gsap.fromTo(
          city,
          { y: 140, opacity: 0, rotation: i % 2 ? 8 : -8, scale: 0.8 },
          { y: 0, opacity: 1, rotation: 0, scale: 1, duration: 1, ease: "back.out(1.6)", scrollTrigger: { trigger: city, start: "top 92%", once: true } }
        );
        gsap.to(city, {
          yPercent: i % 2 ? -18 : -30,
          ease: "none",
          scrollTrigger: { trigger: city, start: "top bottom", end: "bottom top", scrub: true },
        });
        const card = label.nextElementSibling;
        city.addEventListener("pointerenter", () => {
          gsap.to(card, { scale: 1.06, rotation: i % 2 ? -3 : 3, duration: 0.5, ease: "back.out(2)" });
          gsap.fromTo(label, { scale: 1 }, { scale: 1.2, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out" });
        });
        city.addEventListener("pointerleave", () => gsap.to(card, { scale: 1, rotation: 0, duration: 0.5, ease: "power3.out" }));
      });
    });

    mm.add("(max-width: 767px)", () => {
      gsap.fromTo(
        "#plane-mobile",
        { top: "6%" },
        { top: "92%", ease: "none", scrollTrigger: { trigger: "#map-mobile-track", start: "top 60%", end: "bottom 60%", scrub: 1 } }
      );
      $$("#map-mobile .m-city").forEach((city) => {
        gsap.fromTo(city, { y: 80, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, duration: 0.9, ease: "back.out(1.6)", scrollTrigger: { trigger: city, start: "top 88%", once: true } });
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Footer: ingredients juggle above the giant CRAV                     */
  /* ------------------------------------------------------------------ */
  function setupJuggle() {
    const items = $$("#juggle img");
    const tls = items.map((img, i) => {
      const tl = gsap.timeline({ repeat: -1, paused: true, delay: i * 0.35 });
      const h = () => -window.innerWidth * rand(0.14, 0.24);
      tl.set(img, { opacity: 1 })
        .fromTo(img, { y: 0, rotation: 0 }, { y: h, rotation: rand(-200, 200), duration: 0.75, ease: "power2.out" })
        .to(img, { y: 0, rotation: rand(-360, 360), duration: 0.7, ease: "power2.in" })
        .to(img, { scaleY: 0.8, scaleX: 1.15, duration: 0.08, yoyo: true, repeat: 1, transformOrigin: "50% 100%" });
      return tl;
    });
    ScrollTrigger.create({
      trigger: "#juggle",
      start: "top bottom",
      end: "bottom top-=200",
      onToggle: (self) => tls.forEach((tl, i) => (self.isActive ? gsap.delayedCall(i * 0.3, () => tl.play()) : tl.pause())),
    });
  }

  /* ------------------------------------------------------------------ */
  /* Custom cursor: a chain of ingredient bubbles with a trail           */
  /* ------------------------------------------------------------------ */
  function setupCursor() {
    if (!finePointer || reduceMotion) return;
    const layer = $("#cursor");
    const dots = $$(".cursor-dot", layer);
    const trail = $("#cursor-trail");
    const pts = dots.map(() => ({ x: -100, y: -100 }));
    const mouse = { x: -100, y: -100 };
    let shown = false;
    let hidden = false;

    window.addEventListener("pointermove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!shown) {
        shown = true;
        pts.forEach((p) => ((p.x = mouse.x), (p.y = mouse.y)));
        gsap.to(layer, { opacity: 1, duration: 0.4 });
      }
      const hide = !!e.target.closest("[data-cursor-hide], #main-menu");
      if (hide !== hidden) {
        hidden = hide;
        gsap.to(layer, { opacity: hide ? 0 : 1, duration: 0.25 });
      }
    });
    document.addEventListener("pointerleave", () => gsap.to(layer, { opacity: 0, duration: 0.3 }));
    document.addEventListener("pointerenter", () => shown && !hidden && gsap.to(layer, { opacity: 1, duration: 0.3 }));

    gsap.ticker.add(() => {
      if (!shown) return;
      pts.forEach((p, i) => {
        const lead = i === 0 ? mouse : pts[i - 1];
        const k = i === 0 ? 0.35 : 0.28;
        p.x += (lead.x - p.x) * k;
        p.y += (lead.y - p.y) * k;
        dots[i].style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
      });
      let d = `M ${mouse.x} ${mouse.y} L ${pts[0].x} ${pts[0].y}`;
      for (let i = 1; i < pts.length; i++) {
        const mx = (pts[i - 1].x + pts[i].x) / 2;
        const my = (pts[i - 1].y + pts[i].y) / 2;
        d += ` Q ${pts[i - 1].x} ${pts[i - 1].y} ${mx} ${my}`;
      }
      const last = pts[pts.length - 1];
      d += ` L ${last.x} ${last.y}`;
      trail.setAttribute("d", d);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Tab title cycles like a kitchen ticket                              */
  /* ------------------------------------------------------------------ */
  function setupTitle() {
    const words = ["Serving", "Grilling", "Sizzling", "Flipping", "Enjoy"];
    let i = 0;
    setInterval(() => {
      document.title = `CRAV | ${words[i++ % words.length]}`;
    }, 2200);
  }

  /* ------------------------------------------------------------------ */
  /* Boot                                                                */
  /* ------------------------------------------------------------------ */
  setupCursor();
  setupJelly();

  runLoader().then(() => {
    heroIntro();
    setupNavHide();
    setupScrollReveals();
    setupStickers();
    setupAboutMedia();
    setupEyes();
    setupParallax();
    setupMap();
    setupJuggle();
    setupTitle();
    // late layout settle (fonts / lazy images)
    window.addEventListener("load", () => ScrollTrigger.refresh());
    gsap.delayedCall(0.6, () => ScrollTrigger.refresh());
  });
})();
