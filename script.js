(() => {
  // Conditional Popover polyfill only for browsers lacking native Popover API
  if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
    import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {
      // Gracefully degrade if offline
    });
  }

  // Responsive navigation bar (inline when it fits, native popover when collapsed)
  const siteHeader = document.querySelector(".site-header");
  const headerInner = siteHeader?.querySelector(".header-inner");
  const siteMenu = document.getElementById("site-menu");

  if (siteHeader && headerInner && siteMenu) {
    let lastHeaderWidth = 0;

    function syncNavLayout() {
      const wasWide = siteHeader.classList.contains("is-wide");
      const currentWidth = headerInner.clientWidth;

      // Avoid layout thrash while collapsed unless width grew or first run
      if (!wasWide && lastHeaderWidth > 0 && currentWidth <= lastHeaderWidth) {
        return;
      }

      const wasOpen = !wasWide && siteMenu.matches(":popover-open");

      siteHeader.classList.add("is-measuring", "is-wide");
      siteMenu.removeAttribute("popover");

      const fitsInline = headerInner.scrollWidth <= headerInner.clientWidth;

      if (!fitsInline) {
        siteHeader.classList.remove("is-wide");
        siteMenu.setAttribute("popover", "auto");
        if (wasOpen && typeof siteMenu.showPopover === "function") {
          try {
            siteMenu.showPopover();
          } catch {
            // Ignore if already open or unsupported
          }
        }
      }

      lastHeaderWidth = currentWidth;
      window.requestAnimationFrame(() => {
        siteHeader.classList.remove("is-measuring");
      });
    }

    syncNavLayout();

    if ("ResizeObserver" in window) {
      const navResizeObserver = new ResizeObserver(() => syncNavLayout());
      navResizeObserver.observe(headerInner);
      navResizeObserver.observe(siteMenu);
    } else {
      window.addEventListener("resize", syncNavLayout);
    }
  }

  // Color theme toggle
  const STORAGE_KEY = "color-scheme";
  const themeMeta = document.querySelector('meta[name="color-scheme"]');
  const themeToggle = document.getElementById("theme-toggle");
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function getStoredTheme() {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value === "light" || value === "dark" ? value : null;
    } catch {
      return null;
    }
  }

  function applyTheme(theme) {
    if (!themeMeta) return;
    themeMeta.content = theme ?? "light dark";
  }

  function getRenderedTheme() {
    const stored = getStoredTheme();
    if (stored) return stored;
    return darkQuery.matches ? "dark" : "light";
  }

  if (themeToggle && themeMeta) {
    themeToggle.addEventListener("click", () => {
      const current = getRenderedTheme();
      const target = current === "dark" ? "light" : "dark";
      const system = darkQuery.matches ? "dark" : "light";

      try {
        if (target === system) {
          localStorage.removeItem(STORAGE_KEY);
          applyTheme(null);
        } else {
          localStorage.setItem(STORAGE_KEY, target);
          applyTheme(target);
        }
      } catch {
        applyTheme(target);
      }
    });

    window.addEventListener("storage", (event) => {
      if (event.key === STORAGE_KEY) {
        applyTheme(getStoredTheme());
      }
    });
  }

  // Print CV button
  const printBtn = document.getElementById("print-cv-btn");
  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  // Project category filtering
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const projectCards = Array.from(document.querySelectorAll(".project-card"));
  const countStatus = document.getElementById("project-count-status");

  if (filterButtons.length > 0 && projectCards.length > 0) {
    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const filter = button.dataset.filter || "all";

        filterButtons.forEach((btn) => {
          btn.setAttribute("aria-pressed", String(btn === button));
        });

        let visibleCount = 0;
        projectCards.forEach((card) => {
          const matches = filter === "all" || card.dataset.category === filter;
          card.hidden = !matches;
          if (matches) visibleCount += 1;
        });

        if (countStatus) {
          countStatus.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? "project" : "projects"}.`;
        }
      });
    });
  }

  // Copy contact details
  const copyButtons = Array.from(document.querySelectorAll(".copy-btn"));
  const copyStatus = document.getElementById("copy-status");

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    document.execCommand("copy");
    document.body.removeChild(helper);
  }

  copyButtons.forEach((button) => {
    let resetTimer = null;
    button.addEventListener("click", async () => {
      const value = button.dataset.copy;
      if (!value) return;

      try {
        await copyText(value);
        button.textContent = "Copied";
        if (copyStatus) {
          copyStatus.textContent = `Copied ${value} to clipboard.`;
        }
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          button.textContent = "Copy";
        }, 1800);
      } catch {
        if (copyStatus) {
          copyStatus.textContent = "Unable to copy automatically.";
        }
      }
    });
  });

  // Subtle progressive reveal respecting reduced motion
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealTargets = Array.from(
    document.querySelectorAll(
      ".division-card, .timeline-item, .feature-box, .project-card, .oss-card, .showcase-card, .edu-item, .info-card"
    )
  );

  if (!prefersReducedMotion && "IntersectionObserver" in window && revealTargets.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
    );

    revealTargets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.95) {
        el.classList.add("reveal-ready");
        revealObserver.observe(el);
      }
    });
  }

  // Photo Lightbox Modal (<dialog>)
  const lightbox = document.getElementById("photo-lightbox");
  const lightboxImg = document.getElementById("lightbox-image");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  const photoTriggers = Array.from(document.querySelectorAll(".photo-trigger[data-lightbox-group]"));

  if (lightbox && lightboxImg && lightboxCaption && photoTriggers.length > 0) {
    const groups = new Map();
    photoTriggers.forEach((btn) => {
      const groupId = btn.dataset.lightboxGroup;
      if (!groups.has(groupId)) groups.set(groupId, []);
      groups.get(groupId).push(btn);
    });

    let activeGroup = [];
    let activeIndex = 0;

    function renderSlide(index) {
      if (activeGroup.length === 0) return;
      activeIndex = (index + activeGroup.length) % activeGroup.length;
      const trigger = activeGroup[activeIndex];
      const img = trigger.querySelector("img");
      const cardTitle = trigger.closest(".showcase-card")?.querySelector("h3")?.textContent?.trim() || "Photo Preview";

      lightboxImg.src = trigger.dataset.full || img?.getAttribute("src") || "";
      lightboxImg.alt = img?.getAttribute("alt") || "";
      lightboxCaption.textContent = trigger.dataset.caption || "";
      if (lightboxTitle) lightboxTitle.textContent = cardTitle;
      if (lightboxCounter) lightboxCounter.textContent = `Photo ${activeIndex + 1} of ${activeGroup.length}`;
      if (lightboxPrev && lightboxNext) {
        const single = activeGroup.length <= 1;
        lightboxPrev.hidden = single;
        lightboxNext.hidden = single;
      }
    }

    photoTriggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const groupId = trigger.dataset.lightboxGroup;
        activeGroup = groups.get(groupId) || [trigger];
        const idx = activeGroup.indexOf(trigger);
        renderSlide(idx >= 0 ? idx : 0);
        lightbox.showModal();
      });
    });

    lightboxPrev?.addEventListener("click", () => renderSlide(activeIndex - 1));
    lightboxNext?.addEventListener("click", () => renderSlide(activeIndex + 1));
    lightboxClose?.addEventListener("click", () => lightbox.close());

    lightbox.addEventListener("keydown", (event) => {
      if (!lightbox.open || activeGroup.length <= 1) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        renderSlide(activeIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        renderSlide(activeIndex + 1);
      }
    });

    lightbox.addEventListener("close", () => {
      lightbox.returnValue = "";
    });

    // Fallback light-dismiss for browsers without closedby="any"
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = lightbox.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      lightbox.addEventListener("pointerdown", (e) => {
        pressedOutside = outside(e);
      });
      lightbox.addEventListener("pointerup", (e) => {
        if (pressedOutside && outside(e)) lightbox.close();
      });
    }
  }

  // Current year in footer
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
