/* ==========================================================================
   BigBird Reviews — Vanilla JS Enhancements
   Mobile drawer, scrolled header rule, review TOC spy, copy email/link
   ========================================================================== */

(function () {
  "use strict";

  // 1. Subtle sticky header border enhancement on scroll
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // 2. Accessible Mobile Navigation Drawer
  const drawer = document.getElementById("mobile-drawer");
  const openMenuBtn = document.querySelector("[data-menu-open]");
  const closeMenuBtns = document.querySelectorAll("[data-menu-close]");
  let lastFocused = null;

  function openDrawer() {
    if (!drawer) return;
    lastFocused = document.activeElement;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    if (openMenuBtn) openMenuBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    const firstClose = drawer.querySelector("[data-menu-close]");
    if (firstClose) firstClose.focus();
  }

  function closeDrawer() {
    if (!drawer || !drawer.classList.contains("is-open")) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    if (openMenuBtn) openMenuBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  if (openMenuBtn) openMenuBtn.addEventListener("click", openDrawer);
  closeMenuBtns.forEach((btn) => btn.addEventListener("click", closeDrawer));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeDrawer();
    }
  });

  // 3. Active Table of Contents highlighting on Review & Guide pages
  const tocLinks = Array.from(document.querySelectorAll(".toc-list a[href^='#']"));
  if (tocLinks.length > 0 && "IntersectionObserver" in window) {
    const sections = tocLinks
      .map((link) => {
        const id = link.getAttribute("href").slice(1);
        return document.getElementById(id);
      })
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (!visible) return;
        const activeId = visible.target.id;
        tocLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${activeId}`);
        });
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0.05 }
    );

    sections.forEach((sec) => observer.observe(sec));
  }

  // 4. Copy-to-clipboard buttons (e.g., Contact email, Share URL)
  document.querySelectorAll("[data-copy-text]").forEach((btn) => {
    const originalLabel = btn.textContent;
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy-text");
      if (!value) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(value);
        } else {
          const temp = document.createElement("textarea");
          temp.value = value;
          temp.setAttribute("readonly", "");
          temp.style.position = "absolute";
          temp.style.left = "-9999px";
          document.body.appendChild(temp);
          temp.select();
          document.execCommand("copy");
          document.body.removeChild(temp);
        }
        btn.textContent = "Copied";
        window.setTimeout(() => {
          btn.textContent = originalLabel;
        }, 2000);
      } catch (_err) {
        btn.textContent = "Copy manually";
        window.setTimeout(() => {
          btn.textContent = originalLabel;
        }, 2200);
      }
    });
  });

  // 5. Category / Product Grid Filter & Sort (Progressive Enhancement)
  const filterGroup = document.querySelector("[data-filter-grid]");
  if (filterGroup) {
    const cards = Array.from(filterGroup.querySelectorAll("[data-item-card]"));
    const pills = Array.from(document.querySelectorAll("[data-filter-btn]"));
    const sortSelect = document.querySelector("[data-sort-select]");
    const emptyMsg = document.querySelector("[data-filter-empty]");
    let activeCategory = "all";

    function applyFilterAndSort() {
      let visibleCount = 0;
      const sortValue = sortSelect ? sortSelect.value : "updated-desc";

      const ordered = [...cards].sort((a, b) => {
        if (sortValue === "title-asc") {
          return (a.dataset.title || "").localeCompare(b.dataset.title || "");
        }
        if (sortValue === "updated-asc") {
          return (a.dataset.updated || "").localeCompare(b.dataset.updated || "");
        }
        return (b.dataset.updated || "").localeCompare(a.dataset.updated || "");
      });

      ordered.forEach((card) => {
        filterGroup.appendChild(card);
        const match =
          activeCategory === "all" || card.dataset.category === activeCategory;
        card.hidden = !match;
        if (match) visibleCount += 1;
      });

      if (emptyMsg) {
        emptyMsg.hidden = visibleCount > 0;
      }
    }

    pills.forEach((pill) => {
      pill.addEventListener("click", () => {
        activeCategory = pill.dataset.filterBtn || "all";
        pills.forEach((p) => {
          const isActive = p === pill;
          p.classList.toggle("is-active", isActive);
          p.setAttribute("aria-pressed", String(isActive));
        });
        applyFilterAndSort();
      });
    });

    if (sortSelect) {
      sortSelect.addEventListener("change", applyFilterAndSort);
    }
  }
})();
