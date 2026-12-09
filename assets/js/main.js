/* ==========================================================================
   NEOSHERINE INDIA PRIVATE LIMITED — UNIFIED INTERACTION ENGINE
   ========================================================================== */

(function () {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* 1. Sticky Header Elevation */
  const header = document.querySelector("[data-header]");
  if (header) {
    const syncHeaderState = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    syncHeaderState();
    window.addEventListener("scroll", syncHeaderState, { passive: true });
  }

  /* 2. Full-Viewport Opaque Toggle Menu + Scroll Lock + Live Preview */
  const navToggle = document.querySelector(".nav-toggle");
  const primaryNav = document.getElementById("primary-navigation");

  if (navToggle && primaryNav) {
    const setNavState = (isOpen) => {
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
      );
      primaryNav.classList.toggle("is-open", isOpen);
      document.body.classList.toggle("is-nav-open", isOpen);
    };

    navToggle.addEventListener("click", () => {
      const currentlyOpen = navToggle.getAttribute("aria-expanded") === "true";
      setNavState(!currentlyOpen);
    });

    primaryNav.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => setNavState(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
        setNavState(false);
        navToggle.focus();
      }
    });

    /* Desktop Live Editorial Preview inside Drawer */
    const previewCard = document.getElementById("drawer-preview");
    if (previewCard) {
      const kickerEl = previewCard.querySelector('[data-preview-target="kicker"]');
      const titleEl = previewCard.querySelector('[data-preview-target="title"]');
      const bodyEl = previewCard.querySelector('[data-preview-target="body"]');

      const updatePreview = (link) => {
        const kicker = link.getAttribute("data-preview-kicker");
        const title = link.getAttribute("data-preview-title");
        const body = link.getAttribute("data-preview-body");
        if (!kicker || !title || !body) return;

        previewCard.classList.add("is-swapping");
        window.setTimeout(() => {
          kickerEl.textContent = kicker;
          titleEl.textContent = title;
          bodyEl.textContent = body;
          previewCard.classList.remove("is-swapping");
        }, 105);
      };

      primaryNav.querySelectorAll(".nav-item-link").forEach((link) => {
        link.addEventListener("mouseenter", () => updatePreview(link));
        link.addEventListener("focus", () => updatePreview(link));
      });
    }
  }

  /* 3. Interactive 3D Backlight Parallax on Header & Brand Hero Frames (Desktop) */
  if (!reducedMotion && finePointer) {
    const lockup = document.getElementById("brand-lockup");
    if (header && lockup) {
      header.addEventListener("mousemove", (event) => {
        const rect = header.getBoundingClientRect();
        const relX = (event.clientX - rect.left) / rect.width - 0.5;
        const relY = (event.clientY - rect.top) / rect.height - 0.5;

        lockup.style.setProperty("--ry", (relX * 8).toFixed(2) + "deg");
        lockup.style.setProperty("--rx", (-relY * 6.5).toFixed(2) + "deg");
        lockup.style.setProperty("--gx", (-relX * 10).toFixed(1) + "px");
        lockup.style.setProperty("--gy", (-relY * 6).toFixed(1) + "px");
      });

      header.addEventListener("mouseleave", () => {
        lockup.style.setProperty("--rx", "0deg");
        lockup.style.setProperty("--ry", "0deg");
        lockup.style.setProperty("--gx", "0px");
        lockup.style.setProperty("--gy", "0px");
      });
    }

    document.querySelectorAll(".tilt-3d").forEach((frame) => {
      frame.addEventListener("mousemove", (event) => {
        const rect = frame.getBoundingClientRect();
        const relX = (event.clientX - rect.left) / rect.width - 0.5;
        const relY = (event.clientY - rect.top) / rect.height - 0.5;

        frame.style.setProperty("--card-ry", (relX * 3.8).toFixed(2) + "deg");
        frame.style.setProperty("--card-rx", (-relY * 3.2).toFixed(2) + "deg");
      });

      frame.addEventListener("mouseleave", () => {
        frame.style.setProperty("--card-rx", "0deg");
        frame.style.setProperty("--card-ry", "0deg");
      });
    });
  }

  /* 4. Race-Condition-Proof Image Fallback Handler */
  document.querySelectorAll("img[data-fallback-img]").forEach((img) => {
    const parent = img.parentElement;
    const fallback = parent ? parent.querySelector(":scope > [data-fallback-text]") : null;

    const showImage = () => {
      img.classList.remove("is-hidden");
      if (fallback) fallback.classList.add("is-hidden");
    };

    const showFallback = () => {
      img.classList.add("is-hidden");
      if (fallback) fallback.classList.remove("is-hidden");
    };

    img.addEventListener("load", showImage);
    img.addEventListener("error", showFallback);

    if (img.complete) {
      if (img.naturalWidth > 0) {
        showImage();
      } else {
        showFallback();
      }
    }
  });

  /* 5. Safe 3D Progressive Scroll Reveal (Guaranteed Zero Stuck Opacity) */
  const revealEls = document.querySelectorAll(".reveal");
  if (!reducedMotion && "IntersectionObserver" in window && revealEls.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.92) {
        el.classList.add("reveal-ready");
        observer.observe(el);
      } else {
        el.classList.add("is-revealed");
      }
    });

    window.setTimeout(() => {
      revealEls.forEach((el) => el.classList.add("is-revealed"));
    }, 1500);
  }

  /* 6. Current Year Stamp */
  const yearNow = String(new Date().getFullYear());
  document.querySelectorAll("[data-current-year]").forEach((el) => {
    el.textContent = yearNow;
  });

  /* 7. Subpage Catalog Filter & Modal Support (cambrook.html / vitasta.html) */
  const filterButtons = document.querySelectorAll("[data-filter]");
  const catalogCards = document.querySelectorAll("[data-category]");

  if (filterButtons.length && catalogCards.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-filter");
        filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
        catalogCards.forEach((card) => {
          const match = target === "all" || card.getAttribute("data-category") === target;
          card.classList.toggle("is-hidden", !match);
        });
      });
    });
  }

  const modal = document.querySelector("[data-catalog-modal]");
  if (modal) {
    const modalTitle = modal.querySelector("[data-modal-title]");
    const modalDesc = modal.querySelector("[data-modal-desc]");
    const modalMeta = modal.querySelector("[data-modal-meta]");

    const closeModal = () => {
      modal.hidden = true;
      document.body.classList.remove("is-modal-open");
    };

    document.querySelectorAll("[data-inspect-item]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        if (modalTitle) modalTitle.textContent = trigger.getAttribute("data-title") || "";
        if (modalDesc) modalDesc.textContent = trigger.getAttribute("data-desc") || "";
        if (modalMeta) modalMeta.textContent = trigger.getAttribute("data-meta") || "";
        modal.hidden = false;
        document.body.classList.add("is-modal-open");
      });
    });

    modal.querySelectorAll("[data-modal-close]").forEach((el) => {
      el.addEventListener("click", closeModal);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) closeModal();
    });
  }
})();
