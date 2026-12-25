(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- Mouse trail + spotlight ---------- */
  const cursor = document.querySelector(".cursor");
  const root = document.documentElement;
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
      root.style.setProperty("--mx", mx + "px");
      root.style.setProperty("--my", my + "px");
      if (!visible) {
        visible = true;
        cursor.style.opacity = 1;
        dots.forEach((d) => { d.x = mx; d.y = my; });
      }
    });
    document.addEventListener("mouseleave", () => { visible = false; cursor.style.opacity = 0; });
    document.addEventListener("mouseover", (e) => {
      cursor.classList.toggle("is-hover", !!e.target.closest("a, button, .project, .card, .step, .frame, .sticker, .tool"));
    });

    const tick = () => {
      let px = mx, py = my;
      dots.forEach((d, i) => {
        const ease = i === 0 ? 0.55 : 0.42;
        d.x += (px - d.x) * ease;
        d.y += (py - d.y) * ease;
        px = d.x; py = d.y;
      });
      const head = dots[0];
      const vx = head.x - lastX, vy = head.y - lastY;
      lastX = head.x; lastY = head.y;
      const speed = Math.min(Math.hypot(vx, vy), 40);
      const angle = Math.atan2(vy, vx) * 180 / Math.PI;
      dots.forEach((d, i) => {
        if (i === 0) {
          d.el.style.transform = `translate(${d.x}px, ${d.y}px) rotate(${angle}deg) scale(${1 + speed / 40}, ${1 - speed / 140})`;
        } else {
          const t = 1 - i / COUNT;
          d.el.style.transform = `translate(${d.x}px, ${d.y}px) scale(${0.15 + t * 0.7})`;
          d.el.style.opacity = (t * 0.85).toFixed(2);
        }
      });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- Card glow follows the mouse ---------- */
  document.querySelectorAll(".service").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--cx", `${e.clientX - r.left}px`);
      card.style.setProperty("--cy", `${e.clientY - r.top}px`);
    });
  });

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
  if (typeEl && !reduceMotion) {
    const words = ["you", "stranger", "friend", "creative", "you there"];
    let w = 0, c = words[0].length, deleting = true;
    const step = () => {
      c += deleting ? -1 : 1;
      typeEl.textContent = words[w].slice(0, c);
      if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; return setTimeout(step, 300); }
      if (!deleting && c === words[w].length) { deleting = true; return setTimeout(step, 1800); }
      setTimeout(step, deleting ? 55 : 95);
    };
    setTimeout(step, 2200);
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
  /* ---------- Work: category cards → full-screen work page ---------- */
  const panel = document.querySelector(".work-panel");
  if (panel) document.body.appendChild(panel); // keep it clear of section stacking
  const filters = panel ? panel.querySelectorAll(".filter") : [];
  const projects = [...document.querySelectorAll(".project")];
  const emptyMsg = panel?.querySelector(".work-empty");
  const workGrid = panel?.querySelector(".work-grid");
  const galleryTitle = panel?.querySelector(".gallery-title .grad");
  const galleryCount = panel?.querySelector(".gallery-title small");
  const inCat = (p, f) => p.dataset.cat === f;
  const plural = (n) => `${n} ${n === 1 ? "work" : "works"}`;
  let openerCard = null;

  // count per category + glow that follows the mouse
  document.querySelectorAll(".cat-card").forEach((card) => {
    const items = projects.filter((p) => inCat(p, card.dataset.filter));
    card.querySelector(".cat-count").textContent = items.length ? plural(items.length) : "Coming soon";
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--gx", `${e.clientX - r.left}px`);
      card.style.setProperty("--gy", `${e.clientY - r.top}px`);
    });
  });

  // One card is "on" at a time: the light walks 01 to 04 on its own, and goes to whichever card is hovered or focused.
  const cats = document.querySelector(".work-cats");
  if (cats && !reduceMotion && "IntersectionObserver" in window) {
    const cards = [...cats.querySelectorAll(".cat-card")];
    const STEP = 5200;
    let current = -1, timer = 0, held = false, visible = false;
    const play = (i) => {
      cards.forEach((c) => c.classList.remove("is-on"));
      void cats.offsetWidth; // restart the picture from its first frame
      current = i;
      cards[i].classList.add("is-on");
      cards[i].querySelectorAll("animateMotion").forEach((m) => m.beginElement?.());
      clearInterval(timer);
      timer = setInterval(() => {
        if (root.classList.contains("panel-open")) return;
        play(held ? current : (current + 1) % cards.length);
      }, STEP);
    };
    const hold = (i) => { held = true; if (i !== current) play(i); };
    cards.forEach((c, i) => {
      c.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hold(i); });
      c.addEventListener("pointerleave", () => { held = false; });
      c.addEventListener("focus", () => { if (c.matches(":focus-visible")) hold(i); });
      c.addEventListener("blur", () => { held = false; });
    });
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting === visible) return;
      visible = en.isIntersecting;
      cats.classList.toggle("is-live", visible);
      if (visible) play(Math.max(current, 0)); else clearInterval(timer);
    }, { threshold: 0.35 }).observe(cats);
  }

  const showCategory = (f) => {
    filters.forEach((b) => b.classList.toggle("is-active", b.dataset.filter === f));
    let shown = 0;
    projects.forEach((p) => {
      const hide = !inCat(p, f);
      p.classList.toggle("is-hidden", hide);
      if (!hide) shown++;
    });
    document.querySelectorAll(".design-wall").forEach((w) => { w.hidden = w.dataset.cat !== f; });
    if (emptyMsg) emptyMsg.hidden = shown > 0;
    const label = [...filters].find((b) => b.dataset.filter === f)?.textContent || "";
    if (galleryTitle) galleryTitle.textContent = label;
    if (galleryCount) galleryCount.textContent = shown ? plural(shown) : "";
    if (workGrid) { workGrid.dataset.view = f; workGrid.classList.remove("is-switching"); void workGrid.offsetWidth; workGrid.classList.add("is-switching"); }
    if (panel) panel.scrollTop = 0;
  };

  const openPanel = (f, card) => {
    openerCard = card || null;
    showCategory(f);
    panel.classList.remove("is-closing");
    panel.hidden = false;
    root.classList.add("panel-open");
    history.pushState({ workPanel: f }, "", `#work-${f}`);
    panel.querySelector(".panel-close").focus({ preventScroll: true });
  };
  const closePanel = (fromHistory) => {
    if (!panel || panel.hidden) return;
    panel.classList.add("is-closing");
    setTimeout(() => {
      panel.hidden = true;
      panel.classList.remove("is-closing");
      root.classList.remove("panel-open");
      openerCard?.focus({ preventScroll: true });
    }, reduceMotion ? 0 : 320);
    if (!fromHistory && history.state && history.state.workPanel) history.back();
  };

  document.querySelectorAll(".cat-card").forEach((c) => c.addEventListener("click", () => openPanel(c.dataset.filter, c)));
  filters.forEach((btn) => btn.addEventListener("click", () => {
    showCategory(btn.dataset.filter);
    history.replaceState({ workPanel: btn.dataset.filter }, "", `#work-${btn.dataset.filter}`);
  }));
  panel?.querySelector(".panel-close").addEventListener("click", () => closePanel(false));
  window.addEventListener("popstate", () => { closeDesign(); closePanel(true); }); // phone/browser back button closes it too

  /* ---------- Design viewer: full size, arrows, keyboard and swipe ---------- */
  const lbox = document.querySelector(".lbox");
  const designs = [...document.querySelectorAll(".dthumb")];
  let designAt = 0, designOpener = null;
  const showDesign = (i) => {
    designAt = (i + designs.length) % designs.length;
    const src = designs[designAt].querySelector("img"), img = lbox.querySelector("img");
    img.setAttribute("width", src.getAttribute("width")); img.setAttribute("height", src.getAttribute("height"));
    img.src = src.src; img.alt = src.alt;
    const card = designs[designAt].closest(".design");
    lbox.querySelector(".lbox-title").textContent = card.querySelector(".vtitle").textContent;
    lbox.querySelector(".lbox-count").textContent = `${designAt + 1} / ${designs.length}`;
  };
  const closeDesign = () => {
    if (!lbox || lbox.hidden) return false;
    lbox.hidden = true;
    root.classList.remove("modal-open");
    designOpener?.focus({ preventScroll: true });
    return true;
  };
  if (lbox) {
    designs.forEach((b, i) => b.addEventListener("click", () => {
      designOpener = b;
      showDesign(i);
      lbox.hidden = false;
      root.classList.add("modal-open");
      lbox.querySelector(".lbox-close").focus();
    }));
    lbox.querySelector(".lbox-prev").addEventListener("click", () => showDesign(designAt - 1));
    lbox.querySelector(".lbox-next").addEventListener("click", () => showDesign(designAt + 1));
    lbox.querySelectorAll("[data-lclose]").forEach((el) => el.addEventListener("click", closeDesign));
    document.addEventListener("keydown", (e) => {
      if (lbox.hidden) return;
      if (e.key === "ArrowLeft") showDesign(designAt - 1);
      if (e.key === "ArrowRight") showDesign(designAt + 1);
    });
    let sx = null, sy = 0;
    lbox.addEventListener("touchstart", (e) => { sx = e.touches.length === 1 ? e.touches[0].clientX : null; sy = e.touches[0].clientY; }, { passive: true });
    lbox.addEventListener("touchend", (e) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) showDesign(designAt + (dx < 0 ? 1 : -1));
      sx = null;
    }, { passive: true });
  }

  /* ---------- Video popup ---------- */
  const modal = document.querySelector(".vmodal");
  const frame = modal?.querySelector(".vframe");
  let lastFocus = null;
  const openVideo = (btn) => {
    const yt = btn.dataset.yt, ig = btn.dataset.ig;
    const src = yt
      ? `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0&playsinline=1&modestbranding=1`
      : `https://www.instagram.com/reel/${ig}/embed/`;
    frame.innerHTML = `<iframe src="${src}" title="${btn.getAttribute("aria-label")}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    modal.classList.toggle("is-wide", "wide" in btn.dataset);
    lastFocus = btn;
    modal.hidden = false;
    root.classList.add("modal-open");
    modal.querySelector(".vmodal-close").focus();
  };
  const closeVideo = () => {
    if (!modal || modal.hidden) return false;
    modal.hidden = true;
    frame.innerHTML = "";
    root.classList.remove("modal-open");
    lastFocus?.focus();
    return true;
  };
  document.querySelectorAll("button.vthumb").forEach((b) => b.addEventListener("click", () => openVideo(b)));
  modal?.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", closeVideo));

  // Esc closes the video first, then the work page
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!closeDesign() && !closeVideo()) closePanel(false);
  });

  /* ---------- Contact me: Gmail in a new tab on computers, the phone's own mail app on phones ---------- */
  if (matchMedia("(hover: none) and (pointer: coarse)").matches) {
    document.querySelectorAll("[data-mail]").forEach((a) => {
      const q = new URL(a.href).searchParams;
      a.href = `mailto:${q.get("to")}?subject=${encodeURIComponent(q.get("su"))}`;
      a.removeAttribute("target");
    });
  }

  /* ---------- Links still waiting for a real URL ---------- */
  document.querySelectorAll("[data-todo], .project-link").forEach((a) => {
    if (a.getAttribute("href") === "#") a.addEventListener("click", (e) => e.preventDefault());
  });

  /* =========================================================
     Pinned sections: vertical scroll drives horizontal movement.
     The page stays on the section until the last card is shown.
     ========================================================= */

  // --- Build the Premiere Pro style timeline from the step cards ---
  const process = document.querySelector(".process");
  const steps = process ? [...process.querySelectorAll(".step")] : [];
  const ppTracks = process?.querySelector(".pp-tracks");
  const ppContent = process?.querySelector(".pp-content");
  const ppPlayhead = process?.querySelector(".pp-playhead");
  const ppTc = process?.querySelector(".pp-tc");
  const N = steps.length;
  let clipW = 260, playX = 0, v1Clips = [], v2Clips = [];

  const wave = (bars, seed) => {
    let s = seed, out = "";
    for (let i = 0; i < bars; i++) {
      s = (s * 9301 + 49297) % 233280;
      const h = 3 + (s / 233280) * 20 * (0.6 + 0.4 * Math.sin(i / 5));
      out += `<rect x="${i * 3}" y="${(26 - h) / 2}" width="2" height="${h.toFixed(1)}"/>`;
    }
    return `<svg viewBox="0 0 ${bars * 3} 26" preserveAspectRatio="none">${out}</svg>`;
  };

  const buildTimeline = () => {
    if (!ppContent) return;
    const tw = ppTracks.clientWidth;
    clipW = Math.max(200, Math.round(tw * 0.34));
    playX = Math.round(tw * 0.24);
    ppPlayhead.style.left = playX + "px";
    const names = steps.map((s) => s.querySelector("h3").textContent.replace(/\.$/, ""));
    const file = (n, i) => `0${i + 1}_${n.replace(/[^a-z0-9]+/gi, "_").replace(/_$/, "")}.mp4`;
    const total = playX + N * clipW + tw;

    let ruler = `<div class="pp-ruler" style="width:${total}px">`;
    for (let i = 0; i <= N; i++) ruler += `<span style="left:${playX + i * clipW}px">00:00:0${i}:00</span>`;
    ruler += "</div>";

    let v2 = `<div class="pp-row v2" style="width:${total}px">`;
    let v1 = `<div class="pp-row v1" style="width:${total}px">`;
    let a1 = `<div class="pp-row a1" style="width:${total}px">`;
    names.forEach((n, i) => {
      const x = playX + i * clipW;
      v2 += `<div class="pp-clip" style="left:${x + 2}px;width:${Math.round(clipW * 0.55)}px">fx Title_0${i + 1}</div>`;
      v1 += `<div class="pp-clip" style="left:${x + 1}px;width:${clipW - 2}px">${file(n, i)}</div>`;
      a1 += `<div class="pp-clip" style="left:${x + 1}px;width:${clipW - 2}px">${wave(60, i * 7 + 3)}</div>`;
    });
    v2 += "</div>"; v1 += "</div>"; a1 += "</div>";
    const a2 = `<div class="pp-row a2" style="width:${total}px"><div class="pp-clip" style="left:${playX + 1}px;width:${N * clipW - 2}px">${wave(200, 42)}</div></div>`;

    ppContent.innerHTML = ruler + v2 + v1 + a1 + a2;
    v1Clips = [...ppContent.querySelectorAll(".v1 .pp-clip")];
    v2Clips = [...ppContent.querySelectorAll(".v2 .pp-clip")];
  };

  const pins = [...document.querySelectorAll(".pin-section")].map((sec) => ({
    sec,
    track: sec.querySelector("[data-track]"),
    minScroll: parseFloat(sec.dataset.minScroll || "0"),
    distance: 0,
    bar: sec.querySelector(".film-bar"),
  }));

  const layout = () => {
    buildTimeline();
    const vh = window.innerHeight;
    pins.forEach((p) => {
      p.distance = Math.max(0, p.track.scrollWidth - p.track.parentElement.clientWidth);
      const scrollLen = Math.max(p.distance * 1.1, p.minScroll * vh, vh * 0.6);
      p.sec.style.height = `${vh + scrollLen}px`;
    });
    update();
  };

  let lastIdx = -1;
  const update = () => {
    const vh = window.innerHeight;
    pins.forEach((p) => {
      const r = p.sec.getBoundingClientRect();
      const len = p.sec.offsetHeight - vh;
      const prog = len > 0 ? clamp(-r.top / len, 0, 1) : 0;
      p.track.style.transform = `translate3d(${-prog * p.distance}px,0,0)`;
      if (p.bar) p.bar.style.transform = `scaleX(${prog})`;

      if (p.sec === process && ppContent) {
        ppContent.style.transform = `translate3d(${-prog * N * clipW}px,0,0)`;
        const secs = prog * N;
        const ss = Math.min(Math.floor(secs), N);
        const ff = Math.floor((secs - Math.floor(secs)) * 24);
        ppTc.textContent = `00:00:${String(ss).padStart(2, "0")}:${String(prog >= 1 ? 0 : ff).padStart(2, "0")}`;
        const idx = Math.min(N - 1, Math.floor(prog * N));
        if (idx !== lastIdx) {
          steps.forEach((s, i) => s.classList.toggle("is-active", i === idx));
          v1Clips.forEach((c, i) => c.classList.toggle("is-active", i === idx));
          v2Clips.forEach((c, i) => c.classList.toggle("is-active", i === idx));
          lastIdx = idx;
        }
      }
    });
  };

  /* ---------- Header: hide on scroll down, show on scroll up ---------- */
  let lastScroll = window.scrollY;
  const checkHeader = () => {
    const now = window.scrollY;
    document.body.classList.toggle("header-hidden", now > window.innerHeight * 0.6 && now > lastScroll);
    lastScroll = now;
  };

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { update(); checkHeader(); ticking = false; });
  }, { passive: true });

  let resizeT;
  window.addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(layout, 150); });
  layout();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  window.addEventListener("load", layout);
})();
