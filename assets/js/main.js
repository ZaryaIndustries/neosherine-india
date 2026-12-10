/* ==========================================================================
   NEOSHERINE INDIA — HEADER CURTAIN CONTROLLER & CATALOG RENDERER
   ========================================================================== */

(() => {
  /* 1. CURTAIN DROPDOWN TOGGLE MENU */
  const toggleBtn = document.getElementById("neoMenuToggle");
  const drawer = document.getElementById("neoNavDrawer");
  const backdrop = document.getElementById("neoDrawerBackdrop");

  if (toggleBtn && drawer && backdrop) {
    const setMenu = (open) => {
      toggleBtn.setAttribute("aria-expanded", String(open));
      toggleBtn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      backdrop.classList.toggle("is-open", open);
    };

    toggleBtn.addEventListener("click", () => {
      setMenu(toggleBtn.getAttribute("aria-expanded") !== "true");
    });

    backdrop.addEventListener("click", () => setMenu(false));
    drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && toggleBtn.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        toggleBtn.focus();
      }
    });
  }

  /* 2. SHARED PRODUCT CARD FACTORY (WITH LUXURY FALLBACK IF IMAGE MISSING) */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function createCardHTML(item, brandLabel, defaultWeight, badgeText) {
    const weightLabel = item.weights ? item.weights.join(" · ") : (item.weight || defaultWeight || "");
    const badge = item.badge || badgeText || "";

    const pillsHTML = item.weights
      ? `<div class="weight-pills" role="group" aria-label="Pack sizes">
          ${item.weights
            .map(
              (w, i) =>
                `<button type="button" class="weight-pill ${i === 0 ? "is-selected" : ""}">${escapeHtml(w)}</button>`
            )
            .join("")}
        </div>`
      : `<div class="format-note">Net Weight: ${escapeHtml(weightLabel)}</div>`;

    return `
      <article class="product-card">
        <div class="product-media">
          <div class="product-placeholder" aria-hidden="true">
            <span class="product-placeholder-brand">${escapeHtml(brandLabel)}</span>
            <span class="product-placeholder-name">${escapeHtml(item.name)}</span>
            <span class="product-placeholder-weight">${escapeHtml(weightLabel)}</span>
          </div>
          <img
            src="${escapeHtml(item.img)}"
            alt="${escapeHtml(brandLabel)} ${escapeHtml(item.name)}"
            loading="lazy"
            decoding="async"
            onerror="this.style.display='none'"
          >
          ${badge ? `<span class="product-badge">${escapeHtml(badge)}</span>` : ""}
        </div>
        <div class="product-body">
          <div class="product-meta">
            <span>${escapeHtml(brandLabel)}</span>
            <span>${escapeHtml(item.weights ? item.weights[0] : weightLabel)}</span>
          </div>
          <h3 class="product-name">${escapeHtml(item.name)}</h3>
          <p class="product-desc">${escapeHtml(item.desc)}</p>
          ${pillsHTML}
        </div>
      </article>
    `;
  }

  function bindWeightPills(root) {
    root.querySelectorAll(".weight-pills").forEach((group) => {
      group.addEventListener("click", (e) => {
        const btn = e.target.closest(".weight-pill");
        if (!btn) return;
        group.querySelectorAll(".weight-pill").forEach((b) => b.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        const metaWeight = group.closest(".product-body")?.querySelector(".product-meta span:last-child");
        if (metaWeight) metaWeight.textContent = btn.textContent;
      });
    });
  }

  function mountTabbedCollection(tabsElId, gridElId, groups, brandLabel) {
    const tabsEl = document.getElementById(tabsElId);
    const gridEl = document.getElementById(gridElId);
    if (!tabsEl || !gridEl || !Array.isArray(groups)) return;

    function renderGroup(groupId) {
      const group = groups.find((g) => g.id === groupId) || groups[0];
      tabsEl.querySelectorAll(".tab-btn").forEach((btn) => {
        const active = btn.dataset.group === group.id;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });
      gridEl.innerHTML = group.items
        .map((item) => createCardHTML(item, brandLabel, group.weight, group.badge))
        .join("");
      bindWeightPills(gridEl);
    }

    tabsEl.innerHTML = groups
      .map(
        (g, idx) =>
          `<button type="button" class="tab-btn ${idx === 0 ? "is-active" : ""}" role="tab" aria-selected="${
            idx === 0 ? "true" : "false"
          }" data-group="${escapeHtml(g.id)}">${escapeHtml(g.label)}<span class="tab-count">(${g.items.length})</span></button>`
      )
      .join("");

    tabsEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".tab-btn");
      if (btn) renderGroup(btn.dataset.group);
    });

    renderGroup(groups[0].id);
  }

  /* 3. MOUNT CAMBROOK CATALOG (IF ON CAMBROOK.HTML) */
  const data = window.NEOSHERINE_CATALOG;
  if (data) {
    const honeyGrid = document.getElementById("cambrookHoneyGrid");
    if (honeyGrid) {
      honeyGrid.innerHTML = data.cambrook.honey
        .map((item) => createCardHTML(item, "Cambrook Apiary"))
        .join("");
      bindWeightPills(honeyGrid);
    }

    mountTabbedCollection(
      "cambrookConfectioneryTabs",
      "cambrookConfectioneryGrid",
      data.cambrook.confectionery,
      "Cambrook"
    );

    mountTabbedCollection(
      "cambrookSpicesTabs",
      "cambrookSpicesGrid",
      data.cambrook.spices,
      "Cambrook"
    );

    /* 4. MOUNT VITASTA CATALOG (IF ON VITASTA.HTML) */
    const vitastaEssentials = document.getElementById("vitastaEssentialsGrid");
    if (vitastaEssentials) {
      vitastaEssentials.innerHTML = data.vitasta.essentials
        .map((item) => createCardHTML(item, "Vitasta"))
        .join("");
      bindWeightPills(vitastaEssentials);
    }

    mountTabbedCollection(
      "vitastaFormatsTabs",
      "vitastaFormatsGrid",
      data.vitasta.multiFormatSpices,
      "Vitasta"
    );

    mountTabbedCollection(
      "vitastaBoxesTabs",
      "vitastaBoxesGrid",
      data.vitasta.boxRange50g,
      "Vitasta"
    );
  }

  /* 5. TRADE & CONCIERGE ENQUIRY ROUTER (MAILTO FALLBACK) */
  document.querySelectorAll(".js-enquiry-form").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const desk = form.dataset.desk || "Neosherine India Trade Desk";
      const email = form.dataset.email || "enquiries@neosherineindia.com";
      const lines = [];
      fd.forEach((val, key) => {
        if (String(val).trim()) lines.push(`${key}: ${val}`);
      });

      const subject = encodeURIComponent(`[${desk}] New Enquiry`);
      const body = encodeURIComponent(lines.join("\n"));
      const status = form.querySelector(".form-status");
      if (status) {
        status.textContent = "Opening your email draft with enquiry details...";
      }
      window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    });
  });
})();
