/**
 * Neosherine India Private Limited — Upgraded Front-End Engine
 * Features:
 * 1. Graceful Image & Logo Auto-Fallback (Zero broken-image icons)
 * 2. Elevated Sticky Header on Scroll
 * 3. Accessible Mobile Navigation Drawer
 * 4. Interactive Digital Catalog Category Filtering
 * 5. Accessible Informational Catalog Detail Modal
 * 6. Progressive Scroll Reveal & Dynamic Copyright Year
 */

(function () {
  "use strict";

  document.documentElement.classList.add("js-enabled");

  /* 1. Dynamic Copyright Year */
  const currentYear = String(new Date().getFullYear());
  document.querySelectorAll("[data-current-year]").forEach(function (el) {
    el.textContent = currentYear;
  });

  /* 2. Smart Image & Logo Auto-Fallback
        Displays uploaded logos/photos seamlessly when present;
        automatically reveals the architectural monogram/placeholder if not yet uploaded. */
  document.querySelectorAll("[data-fallback-img]").forEach(function (img) {
    const parent = img.parentElement;
    const fallbackEl = parent ? parent.querySelector("[data-fallback-text]") : null;

    const showFallback = function () {
      img.classList.add("is-hidden");
      if (fallbackEl) fallbackEl.classList.remove("is-hidden");
    };

    const showImage = function () {
      img.classList.remove("is-hidden");
      if (fallbackEl) fallbackEl.classList.add("is-hidden");
    };

    // Hide fallback while checking image; immediately swap if broken/missing
    img.addEventListener("load", function () {
      if (img.naturalWidth > 0) {
        showImage();
      } else {
        showFallback();
      }
    });

    img.addEventListener("error", showFallback);

    // Handle images already resolved from cache before script ran
    if (img.complete) {
      if (img.naturalWidth > 0) {
        showImage();
      } else {
        showFallback();
      }
    } else {
      showFallback();
    }
  });

  /* 3. Elevated Sticky Header on Scroll */
  const header = document.querySelector("[data-header]");
  if (header) {
    const updateHeaderState = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    updateHeaderState();
    window.addEventListener("scroll", updateHeaderState, { passive: true });
  }

  /* 4. Accessible Mobile Navigation */
  const navToggle = document.querySelector(".nav-toggle");
  const siteNav = document.querySelector(".site-nav");

  if (navToggle && siteNav) {
    const closeMenu = function () {
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open navigation menu");
      siteNav.classList.remove("is-open");
    };

    navToggle.addEventListener("click", function () {
      const willOpen = navToggle.getAttribute("aria-expanded") !== "true";
      navToggle.setAttribute("aria-expanded", String(willOpen));
      navToggle.setAttribute("aria-label", willOpen ? "Close navigation menu" : "Open navigation menu");
      siteNav.classList.toggle("is-open", willOpen);
    });

    siteNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
        closeMenu();
        navToggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 768 && siteNav.classList.contains("is-open")) {
        closeMenu();
      }
    });
  }

  /* 5. Interactive Digital Catalog Category Filtering */
  const filterGroup = document.querySelector("[data-filter-group]");
  const catalogGrid = document.querySelector("[data-catalog-grid]");

  if (filterGroup && catalogGrid) {
    const buttons = filterGroup.querySelectorAll("[data-filter]");
    const cards = catalogGrid.querySelectorAll("[data-category]");

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        const selected = button.getAttribute("data-filter");

        buttons.forEach(function (btn) {
          const isMatch = btn === button;
          btn.classList.toggle("is-active", isMatch);
          btn.setAttribute("aria-pressed", String(isMatch));
        });

        cards.forEach(function (card) {
          const category = card.getAttribute("data-category");
          const shouldShow = selected === "all" || category === selected;
          card.classList.toggle("is-hidden", !shouldShow);
        });
      });
    });
  }

  /* 6. Accessible Catalog Detail Lightbox Modal */
  const modal = document.getElementById("catalog-modal");
  if (modal) {
    const modalKicker = document.getElementById("modal-kicker");
    const modalTitle = document.getElementById("modal-title");
    const modalDesc = document.getElementById("modal-desc");
    const modalMeta = document.getElementById("modal-meta");
    const closeBtn = modal.querySelector(".modal-close-btn");
    let lastFocusedTrigger = null;

    const openModal = function (trigger) {
      lastFocusedTrigger = trigger;
      if (modalKicker) modalKicker.textContent = trigger.getAttribute("data-modal-kicker") || "";
      if (modalTitle) modalTitle.textContent = trigger.getAttribute("data-modal-title") || "";
      if (modalDesc) modalDesc.textContent = trigger.getAttribute("data-modal-desc") || "";
      if (modalMeta) modalMeta.textContent = trigger.getAttribute("data-modal-meta") || "";

      modal.hidden = false;
      document.body.classList.add("is-modal-open");
      if (closeBtn) closeBtn.focus();
    };

    const closeModal = function () {
      if (modal.hidden) return;
      modal.hidden = true;
      document.body.classList.remove("is-modal-open");
      if (lastFocusedTrigger) lastFocusedTrigger.focus();
    };

    document.querySelectorAll("[data-modal-open]").forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        openModal(trigger);
      });
    });

    modal.querySelectorAll("[data-modal-close]").forEach(function (closer) {
      closer.addEventListener("click", closeModal);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !modal.hidden) {
        closeModal();
      }
    });
  }

  /* 7. Subtle Scroll Reveal (Respects prefers-reduced-motion) */
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealElements = document.querySelectorAll(".reveal");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else {
    const observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -24px 0px"
      }
    );

    revealElements.forEach(function (el) {
      observer.observe(el);
    });
  }
})();
