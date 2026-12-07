/* Darsenne lightweight progressive navigation & accessibility enhancements.
   All core content, links, and forms work fully without JavaScript. */
(function () {
  "use strict";

  document.documentElement.classList.remove("no-js");
  document.documentElement.classList.add("js");

  // Desktop dropdown menus (click, hover-safe, Escape, outside click)
  var dropdownItems = Array.prototype.slice.call(
    document.querySelectorAll("[data-dropdown-item]")
  );

  function closeAllDropdowns(exceptItem) {
    dropdownItems.forEach(function (item) {
      if (item === exceptItem) return;
      item.classList.remove("is-open");
      var btn = item.querySelector("[data-dropdown-trigger]");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  }

  dropdownItems.forEach(function (item) {
    var trigger = item.querySelector("[data-dropdown-trigger]");
    if (!trigger) return;

    trigger.addEventListener("click", function (e) {
      e.preventDefault();
      var isOpen = item.classList.contains("is-open");
      closeAllDropdowns(item);
      if (!isOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      } else {
        item.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
      }
    });

    item.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        item.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
        trigger.focus();
      }
    });
  });

  document.addEventListener("click", function (e) {
    var clickedInside = dropdownItems.some(function (item) {
      return item.contains(e.target);
    });
    if (!clickedInside) {
      closeAllDropdowns(null);
    }
  });

  // Mobile drawer with keyboard focus management
  var toggleBtn = document.querySelector("[data-mobile-toggle]");
  var drawer = document.getElementById("mobile-drawer");
  var closeBtn = drawer ? drawer.querySelector("[data-mobile-close]") : null;
  var backdrop = drawer ? drawer.querySelector("[data-mobile-backdrop]") : null;
  var pageMain = document.getElementById("main-content");
  var pageFooter = document.querySelector(".site-footer");

  function getFocusable(container) {
    return Array.prototype.slice.call(
      container.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );
  }

  function openDrawer() {
    if (!drawer || !toggleBtn) return;
    drawer.classList.add("is-open");
    drawer.removeAttribute("hidden");
    toggleBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    if (pageMain) pageMain.setAttribute("inert", "");
    if (pageFooter) pageFooter.setAttribute("inert", "");
    if (closeBtn) closeBtn.focus();
  }

  function closeDrawer(restoreFocus) {
    if (!drawer || !toggleBtn) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("hidden", "");
    toggleBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    if (pageMain) pageMain.removeAttribute("inert");
    if (pageFooter) pageFooter.removeAttribute("inert");
    if (restoreFocus) toggleBtn.focus();
  }

  if (toggleBtn && drawer) {
    toggleBtn.addEventListener("click", function () {
      if (drawer.classList.contains("is-open")) {
        closeDrawer(true);
      } else {
        openDrawer();
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        closeDrawer(true);
      });
    }

    if (backdrop) {
      backdrop.addEventListener("click", function () {
        closeDrawer(true);
      });
    }

    drawer.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeDrawer(true);
        return;
      }
      if (e.key === "Tab" && drawer.classList.contains("is-open")) {
        var focusables = getFocusable(drawer);
        if (focusables.length === 0) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  // Prevent double-clicking submit on valid client-side inquiry forms
  var forms = Array.prototype.slice.call(
    document.querySelectorAll("form[data-inquiry-form]")
  );
  forms.forEach(function (form) {
    form.addEventListener("submit", function () {
      var btn = form.querySelector('button[type="submit"]');
      if (btn && !btn.disabled) {
        btn.setAttribute("aria-busy", "true");
      }
    });
  });

  // Static GitHub Pages interactive contact tabs, query prefill & mailto inquiry builder
  var staticForm = document.querySelector("form[data-static-form]");
  if (staticForm) {
    var tabButtons = Array.prototype.slice.call(
      document.querySelectorAll("[data-contact-tab]")
    );
    var tabIntroEl = document.getElementById("contact-tab-intro");
    var typeInput = staticForm.querySelector('input[name="inquiry_type"]');
    var companyRow = staticForm.querySelector("[data-company-field]");
    var projectSelects = staticForm.querySelector("[data-project-selects]");
    var projectRefRow = staticForm.querySelector("[data-project-ref-field]");
    var statusBox = document.getElementById("static-form-status");

    var tabMeta = {
      project: {
        to: "hello@darsenne.co.in",
        subjectPrefix: "[Darsenne Project Inquiry]",
        intro: "Tell us which stores, distributor feeds, or planning decisions you want to improve. Selecting a service or industry is optional and editable."
      },
      partnership: {
        to: "partnerships@darsenne.co.in",
        subjectPrefix: "[Darsenne Partnership]",
        intro: "Reach out regarding technology collaborations, ecosystem introductions, or general commercial inquiries."
      },
      recruiting: {
        to: "ananya@darsenne.co.in",
        subjectPrefix: "[Darsenne Recruiting Question]",
        intro: "Questions about Darsenne competitions or early-career opportunities route directly to Ananya Singh (ananya@darsenne.co.in)."
      },
      privacy: {
        to: "privacy@darsenne.co.in",
        subjectPrefix: "[Darsenne Privacy Request]",
        intro: "Request access, correction, or deletion of personal information submitted through this website."
      },
      support: {
        to: "support@darsenne.co.in",
        subjectPrefix: "[Darsenne Client Support]",
        intro: "Use your agreed project channel first, or send a structured support summary below."
      }
    };

    function activateTab(tab) {
      if (!tabMeta[tab]) tab = "project";
      if (typeInput) typeInput.value = tab;
      if (tabIntroEl) tabIntroEl.textContent = tabMeta[tab].intro;

      tabButtons.forEach(function (btn) {
        var isMatch = btn.getAttribute("data-contact-tab") === tab;
        btn.classList.toggle("is-active", isMatch);
        if (isMatch) {
          btn.setAttribute("aria-current", "page");
        } else {
          btn.removeAttribute("aria-current");
        }
      });

      if (companyRow) {
        companyRow.style.display = (tab === "project" || tab === "partnership") ? "" : "none";
      }
      if (projectSelects) {
        projectSelects.style.display = (tab === "project") ? "" : "none";
      }
      if (projectRefRow) {
        projectRefRow.style.display = (tab === "support") ? "" : "none";
      }
    }

    tabButtons.forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        activateTab(btn.getAttribute("data-contact-tab"));
      });
    });

    // Apply URL query parameters (?tab=, ?service=, ?industry=)
    try {
      var params = new URLSearchParams(window.location.search);
      var qTab = params.get("tab");
      var qSvc = params.get("service");
      var qInd = params.get("industry");
      if (qTab && tabMeta[qTab]) activateTab(qTab);
      if (qSvc) {
        var svcSel = staticForm.querySelector('select[name="service"]');
        if (svcSel) svcSel.value = qSvc;
      }
      if (qInd) {
        var indSel = staticForm.querySelector('select[name="industry"]');
        if (indSel) indSel.value = qInd;
      }
    } catch (err) {}

    staticForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var tab = typeInput ? typeInput.value : "project";
      var cfg = tabMeta[tab] || tabMeta.project;
      var nameEl = staticForm.querySelector('input[name="full_name"]');
      var emailEl = staticForm.querySelector('input[name="email"]');
      var companyEl = staticForm.querySelector('input[name="company"]');
      var refEl = staticForm.querySelector('input[name="project_ref"]');
      var svcEl = staticForm.querySelector('select[name="service"]');
      var indEl = staticForm.querySelector('select[name="industry"]');
      var msgEl = staticForm.querySelector('textarea[name="message"]');

      var name = nameEl ? nameEl.value.trim() : "";
      var email = emailEl ? emailEl.value.trim() : "";
      var msg = msgEl ? msgEl.value.trim() : "";

      if (name.length < 2 || email.indexOf("@") < 1 || msg.length < 10) {
        if (statusBox) {
          statusBox.className = "alert alert--error";
          statusBox.hidden = false;
          statusBox.innerHTML = "<h3>Please check your details</h3><p>Enter your name, a valid email address, and a brief description (at least 10 characters).</p>";
        }
        return;
      }

      var lines = [
        "Name: " + name,
        "Email: " + email
      ];
      if (companyEl && companyEl.value.trim() && (tab === "project" || tab === "partnership")) {
        lines.push("Company: " + companyEl.value.trim());
      }
      if (tab === "project" && svcEl && svcEl.value) {
        lines.push("Service Focus: " + svcEl.options[svcEl.selectedIndex].text);
      }
      if (tab === "project" && indEl && indEl.value) {
        lines.push("Industry: " + indEl.options[indEl.selectedIndex].text);
      }
      if (tab === "support" && refEl && refEl.value.trim()) {
        lines.push("Project Reference: " + refEl.value.trim());
      }
      lines.push("", "Message:", msg);

      var subject = cfg.subjectPrefix + " " + name;
      var body = lines.join("\n");
      var mailtoUrl = "mailto:" + cfg.to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);

      if (statusBox) {
        statusBox.className = "alert alert--success";
        statusBox.hidden = false;
        statusBox.innerHTML =
          '<h2>Inquiry draft prepared</h2>' +
          '<p>Your email client should open a prefilled message to <strong>' + cfg.to + '</strong>. ' +
          'If it did not open automatically, use the button below or email <span class="code-chip">' + cfg.to + '</span> directly.</p>' +
          '<p style="margin-top:0.75rem;"><a class="btn btn--primary btn--sm" href="' + mailtoUrl + '">Open email draft</a></p>';
      }
      window.location.href = mailtoUrl;
    });
  }
})();
