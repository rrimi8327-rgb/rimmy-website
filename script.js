(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------- Mouse trail: a red dot with a tail of shrinking dots ---------- */
  const cursor = document.querySelector(".cursor");
  if (cursor && finePointer && !reduceMotion) {
    document.body.classList.add("has-cursor");
    const COUNT = 14;
    const dots = [];
    for (let i = 0; i < COUNT; i++) {
      const el = document.createElement("span");
      el.className = "cursor-dot" + (i === 0 ? " is-head" : "");
      cursor.appendChild(el);
      dots.push({ el, x: -100, y: -100 });
    }
    let mx = -100, my = -100, lastX = -100, lastY = -100, visible = false;

    window.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      if (!visible) {
        visible = true;
        cursor.style.opacity = 1;
        dots.forEach((d) => { d.x = mx; d.y = my; });
      }
    });
    document.addEventListener("mouseleave", () => { visible = false; cursor.style.opacity = 0; });

    // grow on links/buttons
    document.addEventListener("mouseover", (e) => {
      cursor.classList.toggle("is-hover", !!e.target.closest("a, button, .project, .service, .step, .frame, .sticker"));
      cursor.classList.toggle("on-red", !!e.target.closest(".section-red, .menu"));
    });

    const tick = () => {
      // head follows the mouse closely, each dot follows the one before it
      let px = mx, py = my;
      dots.forEach((d, i) => {
        const ease = i === 0 ? 0.55 : 0.42;
        d.x += (px - d.x) * ease;
        d.y += (py - d.y) * ease;
        px = d.x; py = d.y;
      });

      // head stretches in the direction it is moving
      const head = dots[0];
      const vx = head.x - lastX, vy = head.y - lastY;
      lastX = head.x; lastY = head.y;
      const speed = Math.min(Math.hypot(vx, vy), 40);
      const angle = Math.atan2(vy, vx) * 180 / Math.PI;
      const stretch = 1 + speed / 40;
      const squash = 1 - speed / 140;

      dots.forEach((d, i) => {
        if (i === 0) {
          d.el.style.transform = `translate(${d.x}px, ${d.y}px) rotate(${angle}deg) scale(${stretch}, ${squash})`;
        } else {
          const t = 1 - i / COUNT;              // 1 near head → 0 at tail
          const s = 0.15 + t * 0.7;             // dots get smaller
          d.el.style.transform = `translate(${d.x}px, ${d.y}px) scale(${s})`;
          d.el.style.opacity = (t * 0.85).toFixed(2); // and fade out
        }
      });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- Hero: words drift with the mouse ---------- */
  const hero = document.querySelector(".hero");
  const layers = [...document.querySelectorAll(".hero [data-depth]")];
  if (hero && finePointer && !reduceMotion) {
    let tx = 0, ty = 0, cx = 0, cy = 0;
    hero.addEventListener("mousemove", (e) => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
    });
    hero.addEventListener("mouseleave", () => { tx = 0; ty = 0; });
    const drift = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      layers.forEach((el) => {
        const d = +el.dataset.depth;
        el.style.transform = `translate(${-cx * d}px, ${-cy * d}px)`;
      });
      requestAnimationFrame(drift);
    };
    requestAnimationFrame(drift);
  }

  /* ---------- Typewriter: {{ you }} ---------- */
  const typeEl = document.querySelector(".type-text");
  if (typeEl) {
    const words = ["you", "stranger", "friend", "creative", "you there"];
    let w = 0, c = words[0].length, deleting = true;
    const step = () => {
      c += deleting ? -1 : 1;
      typeEl.textContent = words[w].slice(0, c);
      if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; return setTimeout(step, 300); }
      if (!deleting && c === words[w].length) { deleting = true; return setTimeout(step, 1800); }
      setTimeout(step, deleting ? 55 : 95);
    };
    if (!reduceMotion) setTimeout(step, 2200);
  }

  /* ---------- Menu ---------- */
  const menuBtn = document.querySelector(".menu-btn");
  const menu = document.querySelector(".menu");
  const setMenu = (open) => {
    document.body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.setAttribute("aria-hidden", !open);
  };
  menuBtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---------- Header colour over red sections ---------- */
  const redSections = [...document.querySelectorAll(".section-red, .section-ink, .site-footer")];
  let lastScroll = window.scrollY;
  const checkHeader = () => {
    // hide header while scrolling down past the hero, show it again on scroll up
    const now = window.scrollY;
    document.body.classList.toggle("header-hidden", now > window.innerHeight * 0.6 && now > lastScroll);
    lastScroll = now;
    const y = 40;
    const over = redSections.some((s) => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom >= y; });
    document.body.classList.toggle("header-on-red", over);
  };
  window.addEventListener("scroll", checkHeader, { passive: true });
  checkHeader();

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${(i % 3) * 0.08}s`;
    io.observe(el);
  });

  /* ---------- Work filters ---------- */
  const filters = document.querySelectorAll(".filter");
  const projects = document.querySelectorAll(".project");
  filters.forEach((btn) => btn.addEventListener("click", () => {
    filters.forEach((b) => b.classList.toggle("is-active", b === btn));
    const f = btn.dataset.filter;
    projects.forEach((p) => p.classList.toggle("is-hidden", f !== "all" && p.dataset.cat !== f));
  }));

  /* ---------- Links still waiting for a real URL ---------- */
  document.querySelectorAll('[data-todo], .project-link').forEach((a) => {
    if (a.getAttribute("href") === "#") a.addEventListener("click", (e) => e.preventDefault());
  });
})();
