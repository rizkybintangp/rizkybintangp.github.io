/* =========================================
   RIZKY BINTANG PORTFOLIO
   Motion Canvas, 3D Glass Tilt, Parallax, Lightbox, Dark Mode
========================================= */

document.addEventListener("DOMContentLoaded", () => {

  const root = document.documentElement;
  const header = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  const progressBar = document.getElementById("scrollProgress");
  const themeToggle = document.getElementById("themeToggle");
  const metaTheme = document.getElementById("metaThemeColor");
  const toastEl = document.getElementById("toast");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* 0. Toast helper */
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 2600);
  };

  /* 1. Pilihan bahasa ID / EN */
  const langBtns = document.querySelectorAll(".lang-switch [data-lang]");
  const getLang = () => (root.lang === "en" ? "en" : "id");
  const syncLang = () => {
    const cur = getLang();
    langBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === cur)));
    if (menuToggle) {
      const open = document.body.classList.contains("menu-open");
      menuToggle.setAttribute("aria-label",
        cur === "en" ? (open ? "Close navigation menu" : "Open navigation menu") : (open ? "Tutup menu navigasi" : "Buka menu navigasi"));
    }
    document.dispatchEvent(new CustomEvent("langchange"));
  };
  langBtns.forEach((b) => b.addEventListener("click", () => {
    root.lang = b.dataset.lang;
    try { localStorage.setItem("rb-lang", root.lang); } catch (e) {}
    syncLang();
  }));
  syncLang();

  /* 2. Light / Dark Mode Toggle */
  const applyTheme = (mode) => {
    const dark = mode === "dark";
    if (dark) root.dataset.theme = "dark";
    else delete root.dataset.theme;
    if (metaTheme) metaTheme.setAttribute("content", dark ? "#0e1116" : "#f2f3f5");
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(dark));
      themeToggle.setAttribute("aria-label",
        getLang() === "en" ? (dark ? "Switch to light mode" : "Switch to dark mode") : (dark ? "Ganti ke mode terang" : "Ganti ke mode gelap"));
    }
  };
  if (themeToggle) {
    applyTheme(root.dataset.theme === "dark" ? "dark" : "light");
    themeToggle.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem("rb-theme", next); } catch (e) {}
    });
    document.addEventListener("langchange", () => applyTheme(root.dataset.theme === "dark" ? "dark" : "light"));
  }

  /* 3. Navbar scroll state + Scroll Progress Bar + Timeline Fill */
  const timeline = document.querySelector("[data-timeline]");
  const timelineProgress = timeline ? timeline.querySelector(".timeline-progress") : null;

  const onScroll = () => {
    const sy = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", sy > 24);
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, sy / max)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
    if (timeline && timelineProgress) {
      const r = timeline.getBoundingClientRect();
      const total = Math.max(1, r.height - 28);
      const passed = Math.min(total, Math.max(0, window.innerHeight * 0.62 - r.top));
      timelineProgress.style.height = `${passed}px`;
    }
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* 4. Menu HP */
  if (header && menuToggle && mainNav) {
    const setOpen = (open) => {
      document.body.classList.toggle("menu-open", open);
      menuToggle.setAttribute("aria-expanded", String(open));
      syncLang();
    };

    menuToggle.addEventListener("click", () =>
      setOpen(!document.body.classList.contains("menu-open")));

    mainNav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => setOpen(false)));

    document.addEventListener("click", (e) => {
      if (document.body.classList.contains("menu-open") && !header.contains(e.target)) setOpen(false);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && document.body.classList.contains("menu-open")) {
        setOpen(false);
        menuToggle.focus();
      }
    });

    window.matchMedia("(min-width: 761px)").addEventListener("change", (e) => {
      if (e.matches) setOpen(false);
    });
  }

  /* 5. Scroll-spy & pill penanda aktif desktop */
  const indicator = mainNav ? mainNav.querySelector(".nav-indicator") : null;
  const desktop = window.matchMedia("(min-width: 761px)");

  const placeIndicator = () => {
    if (!mainNav || !indicator) return;
    const active = mainNav.querySelector('a[aria-current="true"]:not(.nav-cta)');
    if (!active || !desktop.matches) {
      mainNav.classList.remove("has-indicator");
      indicator.style.opacity = "0";
      return;
    }
    mainNav.classList.add("has-indicator");
    indicator.style.width = active.offsetWidth + "px";
    indicator.style.transform = `translateX(${active.offsetLeft}px)`;
    indicator.style.opacity = "1";
  };

  if (mainNav && "IntersectionObserver" in window) {
    const links = new Map();
    mainNav.querySelectorAll('a[href*="#"]:not(.nav-cta)').forEach((a) => {
      const id = a.hash.slice(1);
      if (id && document.getElementById(id)) links.set(id, a);
    });

    if (links.size) {
      const spy = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((a, id) => {
            if (id === entry.target.id) a.setAttribute("aria-current", "true");
            else a.removeAttribute("aria-current");
          });
          placeIndicator();
        });
      }, { rootMargin: "-45% 0px -50% 0px" });

      links.forEach((_, id) => spy.observe(document.getElementById(id)));

      ["home"].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        new IntersectionObserver((entries) => {
          if (entries[0].isIntersecting) {
            links.forEach((a) => a.removeAttribute("aria-current"));
            placeIndicator();
          }
        }, { rootMargin: "-45% 0px -50% 0px" }).observe(el);
      });
    }
  }

  window.addEventListener("resize", placeIndicator, { passive: true });
  document.addEventListener("langchange", () => requestAnimationFrame(placeIndicator));
  desktop.addEventListener("change", placeIndicator);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeIndicator);

  /* 6. Reveal saat scroll */
  const revealEls = document.querySelectorAll(".reveal");
  const showAll = () => revealEls.forEach((el) => el.classList.add("is-visible"));

  if (reducedMotion || !("IntersectionObserver" in window)) {
    showAll();
  } else {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });

    revealEls.forEach((el) => io.observe(el));
    setTimeout(showAll, 4000);
  }

  /* 7. Hero 3D Mouse Depth Parallax */
  const stage = document.querySelector("[data-parallax-stage]");
  if (stage && finePointer && !reducedMotion) {
    const layers = Array.from(stage.querySelectorAll("[data-depth]"));
    let tx = 0, ty = 0, cx = 0, cy = 0, active = false;

    const tick = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      layers.forEach((el) => {
        const d = parseFloat(el.dataset.depth || "0.2");
        el.style.transform = `translate3d(${(cx * d * 24).toFixed(2)}px, ${(cy * d * 18).toFixed(2)}px, 0)`;
      });
      if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002 || active) {
        requestAnimationFrame(tick);
      }
    };

    stage.addEventListener("pointerenter", () => { active = true; requestAnimationFrame(tick); });
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    });
    stage.addEventListener("pointerleave", () => { active = false; tx = 0; ty = 0; });
  }

  /* 8. Interactive 3D Liquid Glass Tilt & Specular Sheen */
  if (finePointer && !reducedMotion) {
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      const max = parseFloat(card.dataset.tiltMax || "4.5");

      card.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (0.5 - py) * max * 2;
        const ry = (px - 0.5) * max * 2;
        card.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });

    /* Magnetic hover untuk tombol utama */
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${(dy - 2).toFixed(1)}px, 0)`;
      });
      btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
    });
  }

  /* 9. Kilau cahaya mengikuti kursor pada kartu proyek */
  document.querySelectorAll(".project-card").forEach((card) => {
    const art = card.querySelector(".project-art");
    if (!art) return;
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = art.getBoundingClientRect();
      art.style.setProperty("--mouse-x", `${((e.clientX - r.left) / r.width) * 100}%`);
      art.style.setProperty("--mouse-y", `${((e.clientY - r.top) / r.height) * 100}%`);
    });
    card.addEventListener("pointerleave", () => {
      art.style.setProperty("--mouse-x", "50%");
      art.style.setProperty("--mouse-y", "50%");
    });
  });

  /* 10. Kinetic Scroll-Linked Quote Highlight */
  const kQuote = document.querySelector("[data-kinetic-text]");
  if (kQuote && !reducedMotion) {
    const wrapNodes = (node) => {
      if (node.nodeType === 3) {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
          else {
            const span = document.createElement("span");
            span.className = "kinetic-word";
            span.textContent = part;
            frag.appendChild(span);
          }
        });
        node.replaceWith(frag);
      } else if (node.nodeType === 1) {
        Array.from(node.childNodes).forEach(wrapNodes);
      }
    };
    wrapNodes(kQuote);
    const activeWords = () => Array.from(kQuote.querySelectorAll(".kinetic-word")).filter((w) => {
      const l = w.closest("[data-l]");
      return !l || l.dataset.l === getLang();
    });
    const updateQuote = () => {
      const r = kQuote.getBoundingClientRect();
      const start = window.innerHeight * 0.88;
      const end = window.innerHeight * 0.35;
      const prog = Math.min(1, Math.max(0, (start - r.top) / (start - end)));
      const words = activeWords();
      const litCount = Math.round(prog * words.length);
      words.forEach((w, i) => w.classList.toggle("is-lit", i < litCount));
    };
    updateQuote();
    window.addEventListener("scroll", updateQuote, { passive: true });
    document.addEventListener("langchange", updateQuote);
  }

  /* 12. Salin Email sekali klik */
  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const email = btn.dataset.copyEmail;
      if (!email) return;
      try {
        await navigator.clipboard.writeText(email);
        showToast(getLang() === "en" ? `Email copied: ${email}` : `Email disalin: ${email}`);
      } catch (e) {
        showToast(email);
      }
    });
  });

  /* 12b. Unified Works filter & Grid/List view toggle */
  const worksGrid = document.getElementById("worksGrid");
  const segBtns = document.querySelectorAll("[data-works-filter]");
  const viewBtns = document.querySelectorAll("[data-works-view]");
  if (worksGrid && segBtns.length) {
    const cards = worksGrid.querySelectorAll(".u-card");
    segBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.worksFilter || "all";
        segBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        let firstVisible = true;
        cards.forEach((card) => {
          const match = target === "all" || card.dataset.kind === target;
          card.classList.toggle("is-filtered-out", !match);
          card.classList.toggle("u-card-feature", match && firstVisible);
          if (match) {
            firstVisible = false;
            card.classList.add("is-visible");
          }
        });
      });
    });
  }
  if (worksGrid && viewBtns.length) {
    viewBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.worksView || "grid";
        viewBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        worksGrid.classList.toggle("is-list", mode === "list");
      });
    });
  }

  /* 13. Rich Work Modal + Fullscreen Lightbox */
  const wm = document.getElementById("workModal");
  if (wm && typeof wm.showModal === "function") {
    const wmIdx = wm.querySelector("#wmIdx");
    const wmCat = wm.querySelector("#wmCat");
    const wmTitle = wm.querySelector("#wmTitle");
    const wmSummary = wm.querySelector("#wmSummary");
    const wmSpecs = wm.querySelector("#wmSpecs");
    const wmMainMedia = wm.querySelector("#wmMainMedia");
    const wmMainBtn = wm.querySelector("#wmMainBtn");
    const wmMainImg = wm.querySelector("#wmMainImg");
    const wmMainCaption = wm.querySelector("#wmMainCaption");
    const wmGalleryWrap = wm.querySelector("#wmGalleryWrap");
    const wmGallery = wm.querySelector("#wmGallery");
    const wmDetails = wm.querySelector("#wmDetails");
    const wmBody = wm.querySelector(".wm-body");
    const wmFullPageLink = wm.querySelector("#wmFullPageLink");
    const wmContactBtn = wm.querySelector(".wm-contact-btn");
    const wmCloseBtns = wm.querySelectorAll(".wm-close");

    const lightbox = document.getElementById("dmLightbox");
    const lbImg = document.getElementById("lbImg");
    const lbCaption = document.getElementById("lbCaption");
    const lbPrev = lightbox ? lightbox.querySelector(".lb-prev") : null;
    const lbNext = lightbox ? lightbox.querySelector(".lb-next") : null;
    const lbClose = lightbox ? lightbox.querySelector(".lb-close") : null;

    let closing = false;
    let currentImgs = [];
    let lbIndex = 0;
    let activeCard = null;

    const showLightbox = (idx) => {
      if (!lightbox || !currentImgs.length) return;
      lbIndex = (idx + currentImgs.length) % currentImgs.length;
      const item = currentImgs[lbIndex];
      lbImg.src = item.src;
      lbImg.alt = item.alt || wmTitle.textContent;
      const cap = item.caption || `${wmTitle.textContent} #${lbIndex + 1}`;
      lbCaption.textContent = `${cap} (${lbIndex + 1} / ${currentImgs.length})`;
      lightbox.hidden = false;
    };

    const closeLightbox = () => {
      if (lightbox) lightbox.hidden = true;
    };

    if (lbPrev) lbPrev.addEventListener("click", (e) => { e.stopPropagation(); showLightbox(lbIndex - 1); });
    if (lbNext) lbNext.addEventListener("click", (e) => { e.stopPropagation(); showLightbox(lbIndex + 1); });
    if (lbClose) lbClose.addEventListener("click", (e) => { e.stopPropagation(); closeLightbox(); });
    if (lightbox) {
      lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox || e.target.classList.contains("lb-stage")) closeLightbox();
      });
      let touchStartX = 0;
      lightbox.addEventListener("touchstart", (e) => {
        if (e.touches && e.touches.length === 1) touchStartX = e.touches[0].clientX;
      }, { passive: true });
      lightbox.addEventListener("touchend", (e) => {
        if (!e.changedTouches || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 48) showLightbox(dx > 0 ? lbIndex - 1 : lbIndex + 1);
      }, { passive: true });
    }

    const populateModal = (card) => {
      const en = getLang() === "en";
      const title = (en ? card.dataset.titleEn : card.dataset.title) || card.dataset.title || "";
      const cat = (en ? card.dataset.categoryEn : card.dataset.category) || card.dataset.category || "";
      const summary = (en ? card.dataset.summaryEn : card.dataset.summary) || card.dataset.summary || "";
      const role = (en ? card.dataset.roleEn : card.dataset.role) || card.dataset.role || "";
      const year = card.dataset.year || "";
      const tools = card.dataset.tools || "";
      const url = card.dataset.url || "";

      wmIdx.textContent = card.dataset.index || "";
      wmCat.textContent = cat;
      wmTitle.textContent = title;
      wmSummary.textContent = summary;

      /* Spec bar */
      wmSpecs.textContent = "";
      const specs = [
        { k: en ? "Category" : "Kategori", v: cat },
        { k: en ? "Role" : "Peran", v: role },
        { k: en ? "Year / Items" : "Tahun / Jumlah", v: year },
        { k: en ? "Tools & Focus" : "Tools & Fokus", v: tools },
      ].filter((s) => s.v);

      specs.forEach((s) => {
        const div = document.createElement("div");
        div.className = "wm-spec-item";
        div.innerHTML = `<small>${s.k}</small><strong>${s.v}</strong>`;
        wmSpecs.appendChild(div);
      });
      wmSpecs.hidden = specs.length === 0;

      /* Images & Thumbnails */
      wmGallery.textContent = "";
      currentImgs = [];
      const tpl = card.querySelector(".tpl-images");
      const srcs = tpl ? Array.from(tpl.content.querySelectorAll("img")) : [];

      if (srcs.length) {
        currentImgs = srcs.map((node, i) => ({
          src: node.getAttribute("src"),
          alt: node.getAttribute("alt") || title,
          caption: node.dataset.caption || `${en ? "Image" : "Gambar"} #${i + 1}`,
        }));

        wmMainImg.src = currentImgs[0].src;
        wmMainImg.alt = currentImgs[0].alt;
        wmMainCaption.textContent = currentImgs[0].caption;
        wmMainMedia.hidden = false;

        wmGalleryWrap.hidden = false;
        currentImgs.forEach((item, i) => {
          const fig = document.createElement("figure");
          fig.className = "wm-thumb";
          fig.innerHTML = `
            <div class="wm-thumb-img-wrap"><img src="${item.src}" alt="${item.alt}" loading="lazy" decoding="async"></div>
            <figcaption><strong>${en ? "Image" : "Gambar"} #${i + 1}</strong><span>${en ? "Zoom ↗" : "Perbesar ↗"}</span></figcaption>
          `;
          fig.addEventListener("click", () => showLightbox(i));
          wmGallery.appendChild(fig);
        });
      } else {
        wmMainMedia.hidden = true;
        wmGalleryWrap.hidden = false;
        const p = document.createElement("p");
        p.className = "dm-empty";
        p.textContent = en
          ? "Visual gallery for this work will be added soon."
          : "Galeri visual untuk karya ini akan segera ditambahkan.";
        wmGallery.appendChild(p);
      }

      /* Details */
      wmDetails.textContent = "";
      const detailTpl = card.querySelector(".tpl-details");
      if (detailTpl && detailTpl.innerHTML.trim()) {
        wmDetails.appendChild(detailTpl.content.cloneNode(true));
        wmDetails.hidden = false;
      } else {
        wmDetails.hidden = true;
      }

      if (wmFullPageLink) {
        if (card.dataset.kind === "engineering" && url) {
          wmFullPageLink.href = url;
          wmFullPageLink.hidden = false;
        } else {
          wmFullPageLink.removeAttribute("href");
          wmFullPageLink.hidden = true;
        }
      }
    };

    if (wmMainBtn) {
      wmMainBtn.addEventListener("click", () => showLightbox(0));
    }

    const openModal = (card) => {
      closing = false;
      activeCard = card;
      closeLightbox();
      populateModal(card);
      root.classList.add("modal-open");
      wm.showModal();
      wmBody.scrollTop = 0;
      requestAnimationFrame(() => wm.classList.add("is-in"));
    };

    const closeModal = () => {
      if (lightbox && !lightbox.hidden) { closeLightbox(); return; }
      if (closing || !wm.open) return;
      closing = true;
      wm.classList.remove("is-in");
      setTimeout(() => wm.close(), reducedMotion ? 0 : 240);
    };

    wm.addEventListener("cancel", (e) => { e.preventDefault(); closeModal(); });
    wm.addEventListener("click", (e) => { if (e.target === wm) closeModal(); });
    wmCloseBtns.forEach((b) => b.addEventListener("click", closeModal));
    if (wmContactBtn) {
      wmContactBtn.addEventListener("click", (e) => {
        e.preventDefault();
        closeModal();
        const contactEl = document.getElementById("contact");
        if (contactEl) {
          setTimeout(() => contactEl.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" }), reducedMotion ? 0 : 260);
        }
      });
    }
    wm.addEventListener("close", () => {
      root.classList.remove("modal-open");
      closeLightbox();
      wmGallery.textContent = "";
      wmDetails.textContent = "";
      activeCard = null;
      closing = false;
    });

    document.addEventListener("langchange", () => {
      if (wm.open && activeCard) populateModal(activeCard);
    });

    document.addEventListener("keydown", (e) => {
      if (!lightbox || lightbox.hidden) return;
      if (e.key === "ArrowLeft") showLightbox(lbIndex - 1);
      if (e.key === "ArrowRight") showLightbox(lbIndex + 1);
    });

    document.querySelectorAll("#worksGrid .u-card").forEach((card) => {
      card.addEventListener("click", () => openModal(card));
    });
  }

});