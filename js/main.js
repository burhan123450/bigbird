/* bigbirdcuration — Accessible Menu, Submenu, Subcategory Filter Pills, 3-Angle Gallery & Hash Spotlight */
(function () {
  /* 1. Mobile navigation & Women's Fashion submenu */
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-site-nav]");
  var subParents = document.querySelectorAll("[data-has-submenu]");

  function closeSubmenus() {
    subParents.forEach(function (item) {
      item.classList.remove("is-sub-open");
      var btn = item.querySelector("[data-submenu-toggle]");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  }

  function closeNav() {
    closeSubmenus();
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
  }

  subParents.forEach(function (item) {
    var btn = item.querySelector("[data-submenu-toggle]");
    if (!btn) return;
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var isOpen = item.classList.contains("is-sub-open");
      closeSubmenus();
      item.classList.toggle("is-sub-open", !isOpen);
      btn.setAttribute("aria-expanded", String(!isOpen));
    });
  });

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("is-open", !expanded);
      if (expanded) closeSubmenus();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeNav();
  });

  document.addEventListener("click", function (e) {
    if (nav && nav.classList.contains("is-open") && !nav.contains(e.target) && toggle && !toggle.contains(e.target)) {
      closeNav();
    }
    subParents.forEach(function (item) {
      if (item.classList.contains("is-sub-open") && !item.contains(e.target)) {
        item.classList.remove("is-sub-open");
        var btn = item.querySelector("[data-submenu-toggle]");
        if (btn) btn.setAttribute("aria-expanded", "false");
      }
    });
  });

  /* 2. Subcategory filter pills + deep-link #sub-<slug> support */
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

  /* 3. Interactive 3-photo gallery on Product Brief pages */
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

  /* 4. Hash router: #sub-<subcategory> filter OR Pinterest product hash spotlight */
  function handleHashRoute() {
    var raw = (window.location.hash || "").replace(/^#/, "").trim().toLowerCase();
    if (!raw) return;

    if (raw.indexOf("sub-") === 0 && applySubcategoryFilter(raw)) {
      closeNav();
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

  /* 5. Contact form mailto handler */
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
      var subject = encodeURIComponent("bigbirdcuration inquiry from " + name);
      var body = encodeURIComponent("Name: " + name + "\nEmail: " + email + "\n\n" + message);
      window.location.href = "mailto:hello@bigbirdcuration.com?subject=" + subject + "&body=" + body;
      status.textContent = "Opening your email app to send your message to hello@bigbirdcuration.com.";
    });
  }
})();
