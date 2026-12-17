/* Minimal mobile menu + graceful contact form handler (zero dependencies) */
(function () {
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-site-nav]");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("is-open", !expanded);
    });
  }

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
