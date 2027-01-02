/* ==========================================================================
   EMAIL LEAD CAPTURE CONFIGURATION
   Paste your email provider's form endpoint URL below (e.g. ConvertKit,
   MailerLite, Beehiiv, Formspree). Leave empty ("") to show the built-in
   confirmation message without leaving the page.
   ========================================================================== */
var EMAIL_FORM_ACTION = "https://assets.mailerlite.com/jsonp/2878225/forms/207315557138039954/subscribe";
document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll("[data-lead-form]").forEach(function (f) {
    var i = f.querySelector("input[type='email']");
    if (i) i.name = "fields[email]";
    [["ml-submit","1"],["anticsrf","true"]].forEach(function (p) {
      var h = document.createElement("input");
      h.type = "hidden"; h.name = p[0]; h.value = p[1];
      f.appendChild(h);
    });
  });
});

/* BigBird Curation — Navigation, Inline Search, Lead Capture, Subcategory Filters, 3-Photo Gallery & Hash Spotlight */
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
    { title: "SUUKSESS Cashmere Blend Sweater (Sand)", kind: "Women's Fashion", href: "/picks/suuksess-cashmere-blend-crew-neck-sweater-sand/", kw: "suuksess cashmere blend oversized crew neck sweater sand knit clothing" },
    { title: "PRETTYGARDEN Wide Leg Work Pants (Coffee)", kind: "Women's Fashion", href: "/picks/prettygarden-tailored-wide-leg-work-pants-coffee/", kw: "prettygarden tailored wide leg work dress pants coffee trousers clothing" },
    { title: "Paula's Choice 2% BHA Liquid Exfoliant", kind: "Cosmetics & Beauty", href: "/picks/paulas-choice-2-bha-liquid-exfoliant/", kw: "paulas choice skin perfecting 2 bha liquid exfoliant salicylic skincare" },
    { title: "L'Oreal True Match Lumi Liquid Blush", kind: "Cosmetics & Beauty", href: "/picks/loreal-true-match-lumi-liquid-blush-dewy-worth-it/", kw: "loreal paris true match lumi le liquid blush dewy worth it makeup" },
    { title: "JW PEI Gabbi Ruched Hobo Handbag", kind: "Women's Fashion", href: "/picks/jw-pei-gabbi-ruched-hobo-bag/", kw: "jw pei gabbi ruched hobo handbag ivory black bag handbags" },
    { title: "Michael Kors Jet Set Packable Tote", kind: "Women's Fashion", href: "/picks/michael-kors-jet-set-large-packable-tote-brown/", kw: "michael kors jet set travel large packable tote bag brown acorn handbags" },
    { title: "Charlotte Tilbury Pillow Talk Lipstick", kind: "Cosmetics & Beauty", href: "/picks/charlotte-tilbury-matte-revolution-pillow-talk/", kw: "charlotte tilbury matte revolution lipstick pillow talk nude pink makeup" },
    { title: "e.l.f. Halo Glow Liquid Filter", kind: "Cosmetics & Beauty", href: "/picks/elf-halo-glow-liquid-filter/", kw: "elf cosmetics halo glow liquid filter primer complexion makeup" },
    { title: "COSRX Snail 96 Mucin Power Essence", kind: "Cosmetics & Beauty", href: "/picks/cosrx-advanced-snail-96-essence/", kw: "cosrx advanced snail 96 mucin power essence hydration skincare" },
    { title: "Sam Edelman Loraine Bit Loafer", kind: "Women's Fashion", href: "/picks/sam-edelman-loraine-bit-loafer/", kw: "sam edelman loraine bit loafer flat shoes work" },
    { title: "CeraVe Moisturizing Cream 19 oz", kind: "Cosmetics & Beauty", href: "/picks/cerave-moisturizing-cream-19oz/", kw: "cerave moisturizing cream 19 oz fragrance-free ceramide skincare" },
    { title: "Supergoop! Unseen Sunscreen SPF 50", kind: "Cosmetics & Beauty", href: "/picks/supergoop-unseen-sunscreen-spf-50/", kw: "supergoop unseen sunscreen spf 50 clear gel primer sun care" },
    { title: "G4Free Pleated Wide Leg Work Pants", kind: "Women's Fashion", href: "/picks/g4free-front-pleated-wide-leg-work-pants-light-khaki/", kw: "g4free front pleated wide leg work pants light khaki trousers clothing" },
    { title: "La Roche-Posay Anthelios SPF 60", kind: "Cosmetics & Beauty", href: "/picks/la-roche-posay-anthelios-melt-in-milk-spf-60/", kw: "la roche-posay anthelios melt-in milk sunscreen spf 60 sun care" },
    { title: "Levi's 724 High Rise Straight Jeans", kind: "Women's Fashion", href: "/picks/levis-724-high-rise-straight-jeans/", kw: "levis 724 high rise straight jeans denim clothing" },
    { title: "IT Cosmetics CC+ Cream SPF 50+", kind: "Cosmetics & Beauty", href: "/picks/it-cosmetics-cc-cream-spf-50/", kw: "it cosmetics cc cream natural full coverage foundation spf 50 makeup" },
    { title: "Levi's Ribcage Wide Leg Jeans", kind: "Women's Fashion", href: "/picks/levis-ribcage-wide-leg-jeans/", kw: "levis ribcage wide leg jeans far and wide denim clothing" },
    { title: "Olaplex No.3PLUS Repair Treatment", kind: "Cosmetics & Beauty", href: "/picks/olaplex-no3plus-complete-repair-treatment/", kw: "olaplex no3plus complete repair treatment hair care" },
    { title: "Petal & Pup Annette Midi Dress", kind: "Women's Fashion", href: "/picks/petal-pup-annette-puff-sleeve-midi-dress-cream/", kw: "petal pup annette puff sleeve shirred midi dress white cream clothing" },
    { title: "PAVOI 14K Gold Chunky Hoops 30mm", kind: "Women's Fashion", href: "/picks/pavoi-14k-gold-chunky-hoop-earrings-30mm/", kw: "pavoi 14k gold plated chunky open hoop earrings 30mm jewelry" },
    { title: "5-Minute Neutral Beauty Routine Guide", kind: "Blog", href: "/guides/everyday-5-minute-neutral-beauty-routine/", kw: "5-minute neutral beauty routine guide skincare spf makeup" },
    { title: "Neutral Work & Weekend Capsule Guide", kind: "Blog", href: "/guides/everyday-leather-tote-buying-guide/", kw: "neutral work weekend capsule wardrobe guide sweater trousers bags" },
{ title: "7 Modest Work Outfits With Wide-Leg Trousers", kind: "Blog", href: "/guides/modest-work-outfits-wide-leg-trousers/", kw: "modest work outfits wide leg trousers office capsule wardrobe guide" },
    { title: "Amazon Capsule Wardrobe 2027: 12 Everyday Neutral Pieces", kind: "Blog", href: "/guides/amazon-capsule-wardrobe-2027/", kw: "amazon capsule wardrobe 2027 budget neutral staples outfits guide" },
    { title: "Deep Winter Capsule Wardrobe 2027: 25 Essentials", kind: "Blog", href: "/guides/deep-winter-capsule-wardrobe-2027/", kw: "deep winter dark winter capsule wardrobe 2027 jewel tones emerald sapphire burgundy outfits guide" },
    { title: "Winter Capsule Wardrobe 2027: Checklist & Outfits", kind: "Blog", href: "/guides/winter-capsule-wardrobe-2027/", kw: "winter capsule wardrobe 2027 checklist wool coat puffer boots layering outfits guide" },
    { title: "How to Build a Capsule Wardrobe in 7 Steps (2027)", kind: "Blog", href: "/guides/how-to-build-a-capsule-wardrobe-2027/", kw: "how to build capsule wardrobe 7 steps wear first method declutter color palette outfit formulas guide" },
    { title: "Handcrafted Top-Grain Leather Tote Bag", kind: "Women's Fashion", href: "/picks/handcrafted-top-grain-leather-tote-bag/", kw: "handcrafted top-grain leather tote bag espresso brown handbag carryall" },
    { title: "Revlon Rum Raisin 3-Step Lip Kit", kind: "Cosmetics & Beauty", href: "/picks/revlon-rum-raisin-3-step-lip-kit/", kw: "revlon rum raisin 3-step lip kit liner lipstick glass shine balm makeup" },
    { title: "Olay Regenerist Micro-Sculpting Face Cream", kind: "Cosmetics & Beauty", href: "/picks/olay-regenerist-micro-sculpting-face-cream/", kw: "olay regenerist micro-sculpting face cream fragrance-free peptide niacinamide skincare" },
    { title: "Luxe Color Changing Foundation (Medium)", kind: "Cosmetics & Beauty", href: "/picks/luxe-color-changing-foundation-medium/", kw: "luxe color changing adaptive foundation medium hyaluronic acid peptides makeup" },
    { title: "Free 5-Minute Beauty Routine Checklist", kind: "Free Guide", href: "/free-checklist/", kw: "free 5-minute neutral beauty routine checklist printable signup guide" },
    { title: "The January Skin Reset: A Simple 4-Week Routine for Beginners", kind: "Blog", href: "/guides/january-skin-reset-routine/", kw: "january skin reset routine 4 week beginners cerave spf cosrx snail bha skincare guide" },
    { title: "How to Choose the Right Shade of Neutral Lipstick", kind: "Blog", href: "/guides/how-to-choose-neutral-lipstick-shade/", kw: "how to choose neutral lipstick shade nude lipstick undertone cool warm olive lip liner guide" },
    { title: "The Complete Capsule Wardrobe Checklist (2027)", kind: "Blog", href: "/guides/capsule-wardrobe-checklist-2027/", kw: "complete capsule wardrobe checklist 2027 essentials basics 25 35 50 piece minimalist closet guide" },
    { title: "Best Wide-Leg Work Pants on Amazon: 3 Picks Compared", kind: "Blog", href: "/guides/best-wide-leg-work-pants-amazon/", kw: "best wide leg work pants amazon prettygarden g4free shiftready btfbm trousers fit length comparison guide" }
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

  /* 3. Reusable email lead-capture forms (configured via EMAIL_FORM_ACTION at top of file) */
  var leadForms = document.querySelectorAll("[data-lead-form]");
  leadForms.forEach(function (leadForm) {
    var emailInput = leadForm.querySelector('input[type="email"]');
    var statusEl = leadForm.querySelector("[data-lead-status]");

    if (EMAIL_FORM_ACTION) {
      leadForm.setAttribute("action", EMAIL_FORM_ACTION);
      leadForm.setAttribute("method", "POST");
    }

    leadForm.addEventListener("submit", function (e) {
      var email = (emailInput && emailInput.value ? emailInput.value : "").trim();
      var valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!valid) {
        e.preventDefault();
        if (statusEl) {
          statusEl.textContent = "Please enter a valid email address.";
          statusEl.classList.add("is-error");
        }
        if (emailInput) emailInput.focus();
        return;
      }

 e.preventDefault();
if (!EMAIL_FORM_ACTION) {
  if (statusEl) {
    statusEl.textContent = "You're in! Check your inbox for your checklist.";
    statusEl.classList.remove("is-error");
  }
  leadForm.reset();
  return;
}
var submitBtn = leadForm.querySelector("[type='submit']");
if (submitBtn) submitBtn.disabled = true;
if (statusEl) {
  statusEl.textContent = "Sending...";
  statusEl.classList.remove("is-error");
}
fetch(EMAIL_FORM_ACTION, {
  method: "POST",
  body: new FormData(leadForm),
  mode: "no-cors"
}).then(function () {
  if (statusEl) {
    statusEl.textContent = "Thank you! Please check your inbox to confirm and get your checklist.";
    statusEl.classList.remove("is-error");
  }
  leadForm.reset();
}).catch(function () {
  if (statusEl) {
    statusEl.textContent = "Something went wrong. Please try again.";
    statusEl.classList.add("is-error");
  }
}).finally(function () {
  if (submitBtn) submitBtn.disabled = false;
});
    });
  });

  /* 4. Subcategory filter pills + deep-link #sub-<slug> support */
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

  /* 5. Interactive 3-photo gallery on Product Brief pages */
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

  /* 6. Hash router: #sub-<subcategory> filter OR Pinterest product hash spotlight */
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

  /* 7. Contact form mailto handler */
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
