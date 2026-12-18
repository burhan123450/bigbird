/* BigBird Curation — Navigation, Inline Search, Subcategory Filters, 3-Photo Gallery & Hash Spotlight */
(function () {
  /* 1. Mobile navigation drawer */
  var mBtn = document.querySelector("[data-mobile-toggle]");
  var mDrawer = document.querySelector("[data-mobile-drawer]");

  function closeMobileNav() {
    if (!mBtn || !mDrawer) return;
    mDrawer.classList.remove("is-open");
    mBtn.setAttribute("aria-expanded", "false");
  }

  if (mBtn && mDrawer) {
    mBtn.addEventListener("click", function () {
      var open = mDrawer.classList.toggle("is-open");
      mBtn.setAttribute("aria-expanded", String(open));
    });
  }

  /* 2. Inline header search (filters on-page product cards or displays instant site directory matches) */
  var sBtn = document.querySelector("[data-search-toggle]");
  var sStrip = document.querySelector("[data-search-strip]");
  var sInput = document.querySelector("[data-search-input]");
  var sClose = document.querySelector("[data-search-close]");
  var sQuick = document.querySelector("[data-search-quick]");
  var searchCards = document.querySelectorAll("[data-pick-title]");
  var searchEmpty = document.querySelector("[data-search-empty]");

  var DIRECTORY = [
    { title: "Top-Grain Leather Tote", kind: "Women's Fashion", href: "/picks/handcrafted-top-grain-leather-tote-bag/", kw: "handcrafted top-grain leather tote bag womens fashion handbags purse carryall" },
    { title: "Revlon Rum Raisin 3-Step Lip Kit", kind: "Cosmetics & Beauty", href: "/picks/revlon-rum-raisin-3-step-lip-kit/", kw: "revlon rum raisin lip kit liner lipstick glass shine balm cosmetics beauty" },
    { title: "Olay Regenerist Face Cream (Fragrance-Free)", kind: "Cosmetics & Beauty", href: "/picks/olay-regenerist-micro-sculpting-face-cream/", kw: "olay regenerist micro-sculpting face cream fragrance-free peptide niacinamide skincare" },
    { title: "Luxe Color Changing Foundation (Medium)", kind: "Cosmetics & Beauty", href: "/picks/luxe-color-changing-foundation-medium/", kw: "luxe color changing adaptive foundation medium matte complexion" },
    { title: "5-Minute Neutral Beauty Routine Guide", kind: "Blog", href: "/guides/everyday-5-minute-neutral-beauty-routine/", kw: "5-minute neutral beauty routine guide skincare lip makeup" },
    { title: "Top-Grain Leather Tote Buying Guide", kind: "Blog", href: "/guides/everyday-leather-tote-buying-guide/", kw: "everyday top-grain leather tote buying guide sizing handbag" }
  ];

  function runSearch(q) {
    var term = (q || "").trim().toLowerCase();

    if (searchCards.length) {
      var shown = 0;
      searchCards.forEach(function (c) {
        var hay = (c.getAttribute("data-pick-title") || "").toLowerCase();
        var match = !term || hay.indexOf(term) !== -1;
        c.hidden = !match;
        if (match) shown += 1;
      });
      if (searchEmpty) searchEmpty.hidden = shown > 0;
    }

    if (sQuick) {
      if (!term) {
        sQuick.hidden = true;
        sQuick.innerHTML = "";
        return;
      }
      var hits = DIRECTORY.filter(function (item) {
        return item.title.toLowerCase().indexOf(term) !== -1 || item.kw.indexOf(term) !== -1;
      });
      if (!hits.length) {
        sQuick.innerHTML = '<li><a href="/cosmetics-beauty/"><span>No exact match — browse Cosmetics &amp; Beauty</span><span class="search-quick-kind">Explore</span></a></li>';
        sQuick.hidden = false;
        return;
      }
      sQuick.innerHTML = hits
        .map(function (it) {
          return '<li><a href="' + it.href + '"><span>' + it.title + '</span><span class="search-quick-kind">' + it.kind + "</span></a></li>";
        })
        .join("");
      sQuick.hidden = false;
    }
  }

  function closeSearch() {
    if (!sStrip || !sBtn) return;
    sStrip.classList.remove("is-open");
    sBtn.setAttribute("aria-expanded", "false");
    if (sInput) sInput.value = "";
    runSearch("");
  }

  if (sBtn && sStrip) {
    sBtn.addEventListener("click", function () {
      var open = sStrip.classList.toggle("is-open");
      sBtn.setAttribute("aria-expanded", String(open));
      if (open && sInput) {
        sInput.focus();
      } else {
        closeSearch();
      }
    });
  }

  if (sClose) {
    sClose.addEventListener("click", closeSearch);
  }

  if (sInput) {
    sInput.addEventListener("input", function () {
      runSearch(sInput.value);
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeMobileNav();
      closeSearch();
    }
  });

  /* 3. Subcategory filter pills + deep-link #sub-<slug> support */
  var pills = document.querySelectorAll("[data-filter-pill]");
  var cards = document.querySelectorAll("[data-product-subcat]");
  var emptyBox = document.querySelector("[data-subcat-empty]");
  var emptyName = document.querySelector("[data-subcat-empty-name]");
  var resetBtn = document.querySelector("[data-subcat-reset]");

  function slugifySub(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function applySubcategoryFilter(targetValue) {
    if (!pills.length) return false;
    var matchedPill = null;
    pills.forEach(function (p) {
      var val = p.getAttribute("data-filter-pill");
      if (val === targetValue || "sub-" + slugifySub(val) === targetValue) {
        matchedPill = p;
      }
    });
    if (!matchedPill) return false;

    var selectedSub = matchedPill.getAttribute("data-filter-pill");
    pills.forEach(function (p) {
      var active = p === matchedPill;
      p.classList.toggle("is-active", active);
      p.setAttribute("aria-pressed", String(active));
    });

    var visibleCount = 0;
    cards.forEach(function (card) {
      var sub = card.getAttribute("data-product-subcat");
      var show = selectedSub === "all" || sub === selectedSub;
      card.hidden = !show;
      if (show) visibleCount += 1;
    });

    if (emptyBox) {
      if (visibleCount === 0 && selectedSub !== "all") {
        if (emptyName) emptyName.textContent = selectedSub;
        emptyBox.hidden = false;
      } else {
        emptyBox.hidden = true;
      }
    }
    return true;
  }

  if (pills.length) {
    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        var target = pill.getAttribute("data-filter-pill");
        applySubcategoryFilter(target);
        if (history.replaceState) {
          var newHash = target === "all" ? window.location.pathname : "#sub-" + slugifySub(target);
          history.replaceState(null, "", newHash);
        }
      });
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      applySubcategoryFilter("all");
      if (history.replaceState) {
        history.replaceState(null, "", window.location.pathname);
      }
    });
  }

  /* 4. Interactive 3-photo gallery on Product Brief pages */
  var stageImg = document.querySelector("[data-gallery-main-img]");
  var stageWebp = document.querySelector("[data-gallery-main-webp]");
  var stageCaption = document.querySelector("[data-gallery-caption]");
  var stagePin = document.querySelector("[data-gallery-pin]");
  var thumbs = document.querySelectorAll("[data-gallery-thumb]");

  if (stageImg && thumbs.length) {
    thumbs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var jpg = btn.getAttribute("data-src-jpg");
        var webp = btn.getAttribute("data-src-webp");
        var alt = btn.getAttribute("data-alt") || "";
        var label = btn.getAttribute("data-label") || "";
        var pinHref = btn.getAttribute("data-pin-href");

        if (stageWebp && webp) stageWebp.setAttribute("srcset", webp);
        if (jpg) stageImg.setAttribute("src", jpg);
        stageImg.setAttribute("alt", alt);
        if (stageCaption) stageCaption.textContent = label;
        if (stagePin && pinHref) stagePin.setAttribute("href", pinHref);

        thumbs.forEach(function (t) {
          var active = t === btn;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-current", active ? "true" : "false");
        });
      });
    });
  }

  /* 5. Hash router: #sub-<subcategory> filter OR Pinterest product hash spotlight */
  function handleHashRoute() {
    var raw = (window.location.hash || "").replace(/^#/, "").trim().toLowerCase();
    if (!raw) return;

    if (raw.indexOf("sub-") === 0 && applySubcategoryFilter(raw)) {
      closeMobileNav();
      return;
    }

    var allCards = document.querySelectorAll(".product-card[id]");
    var matched = null;
    allCards.forEach(function (card) {
      card.classList.remove("is-highlighted");
      var cid = (card.id || "").toLowerCase();
      var aliases = (card.getAttribute("data-hash-aliases") || "").toLowerCase().split(",");
      if (cid === raw || aliases.indexOf(raw) !== -1) {
        matched = card;
      }
    });
    if (matched) {
      applySubcategoryFilter("all");
      matched.hidden = false;
      matched.classList.add("is-highlighted");
      setTimeout(function () {
        matched.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 60);
    }
  }

  handleHashRoute();
  window.addEventListener("hashchange", handleHashRoute);

  /* 6. Contact form mailto handler */
  var form = document.querySelector("[data-contact-form]");
  var status = document.querySelector("[data-form-status]");
  if (form && status) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = (form.querySelector("#contact-name").value || "").trim();
      var email = (form.querySelector("#contact-email").value || "").trim();
      var message = (form.querySelector("#contact-message").value || "").trim();
      if (!name || !email || !message) {
        status.textContent = "Please complete all fields before sending.";
        return;
      }
      var subject = encodeURIComponent("BigBird Curation inquiry from " + name);
      var body = encodeURIComponent("Name: " + name + "\nEmail: " + email + "\n\n" + message);
      window.location.href = "mailto:hello@bigbirdcuration.com?subject=" + subject + "&body=" + body;
      status.textContent = "Opening your email app to send your message to hello@bigbirdcuration.com.";
    });
  }
})();
