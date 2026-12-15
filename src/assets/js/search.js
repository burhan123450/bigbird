/* ==========================================================================
   BigBird Reviews — Lightweight Client-Side Search Overlay
   Reads /data/search-index.json generated at build time (zero backend)
   ========================================================================== */

(function () {
  "use strict";

  const modal = document.getElementById("search-modal");
  const openBtns = document.querySelectorAll("[data-search-open]");
  const closeBtns = document.querySelectorAll("[data-search-close]");
  const input = document.getElementById("search-input");
  const resultsEl = document.getElementById("search-results");

  if (!modal || !input || !resultsEl) return;

  let indexData = null;
  let loadFailed = false;
  let lastFocused = null;

  async function ensureIndex() {
    if (indexData || loadFailed) return;
    try {
      const response = await fetch("/data/search-index.json", {
        headers: { Accept: "application/json" }
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      indexData = await response.json();
    } catch (_err) {
      loadFailed = true;
      resultsEl.innerHTML =
        '<p class="search-empty">Search index is unavailable right now. Browse <a href="/categories/">Categories</a>, <a href="/compare/">Comparisons</a>, or <a href="/guides/">Buying Guides</a> instead.</p>';
    }
  }

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderResults(query) {
    if (!indexData) return;
    const trimmed = query.trim().toLowerCase();

    if (!trimmed) {
      const featured = indexData.slice(0, 6);
      resultsEl.innerHTML = featured
        .map(
          (item) => `
          <a class="search-result" href="${escapeHtml(item.url)}">
            <span class="search-result__type">${escapeHtml(item.type)}${item.isSample ? " · Sample Data" : ""}</span>
            <p class="search-result__title">${escapeHtml(item.title)}</p>
            <p class="search-result__desc">${escapeHtml(item.description)}</p>
          </a>`
        )
        .join("");
      return;
    }

    const terms = trimmed.split(/\s+/).filter(Boolean);
    const matches = indexData.filter((item) => {
      const haystack = `${item.title} ${item.description} ${item.category || ""} ${item.brand || ""} ${item.keywords || ""}`.toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });

    if (matches.length === 0) {
      resultsEl.innerHTML = `<p class="search-empty">No matches for “${escapeHtml(query.trim())}”. Try searching by category like <em>kitchen</em>, <em>fashion</em>, <em>electronics</em>, or <em>travel</em>.</p>`;
      return;
    }

    resultsEl.innerHTML = matches
      .slice(0, 12)
      .map(
        (item) => `
        <a class="search-result" href="${escapeHtml(item.url)}">
          <span class="search-result__type">${escapeHtml(item.type)}${item.isSample ? " · Sample Data" : ""}</span>
          <p class="search-result__title">${escapeHtml(item.title)}</p>
          <p class="search-result__desc">${escapeHtml(item.description)}</p>
        </a>`
      )
      .join("");
  }

  async function openSearch() {
    lastFocused = document.activeElement;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    input.focus();
    await ensureIndex();
    renderResults(input.value);
  }

  function closeSearch() {
    if (!modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  openBtns.forEach((btn) => btn.addEventListener("click", openSearch));
  closeBtns.forEach((btn) => btn.addEventListener("click", closeSearch));
  input.addEventListener("input", () => renderResults(input.value));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeSearch();
    if ((event.key === "/" || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k")) && !modal.classList.contains("is-open")) {
      const tag = (document.activeElement && document.activeElement.tagName) || "";
      if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
        event.preventDefault();
        openSearch();
      }
    }
  });
})();
