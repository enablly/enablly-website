/* Enablly — shared vanilla JS. No libraries. Every block is guarded so the
   same file can load on every page. */
(function () {
  "use strict";

  /* Footer year */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Scroll reveal */
  var revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
        });
      }, { threshold: 0.15 });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add("in"); });
    }
  }

  /* Pricing US/AU toggle */
  var toggleBtns = document.querySelectorAll("[data-region-btn]");
  if (toggleBtns.length) {
    var setRegion = function (region) {
      toggleBtns.forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-region-btn") === region ? "true" : "false");
      });
      document.querySelectorAll("[data-price-setup]").forEach(function (el) {
        el.textContent = region === "au" ? el.getAttribute("data-au") : el.getAttribute("data-us");
      });
      document.querySelectorAll("[data-region-note]").forEach(function (el) {
        el.textContent = region === "au"
          ? "Prices in Australian dollars (A$), for Australian businesses."
          : "Prices in US dollars (US$), for US businesses.";
      });
    };
    toggleBtns.forEach(function (b) {
      b.addEventListener("click", function () { setRegion(b.getAttribute("data-region-btn")); });
    });
    setRegion("us");
  }

  /* Missed-call cost calculator */
  var calc = document.getElementById("calc");
  if (calc) {
    var callsEl = document.getElementById("calc-calls");
    var valueEl = document.getElementById("calc-value");
    var rateEl = document.getElementById("calc-rate");
    var rateOut = document.getElementById("calc-rate-out");
    var outMonth = document.getElementById("calc-month");
    var outYear = document.getElementById("calc-year");
    var fmt = function (n) {
      return "$" + Math.round(n).toLocaleString("en-US");
    };
    var runCalc = function () {
      var calls = Math.max(0, parseFloat(callsEl.value) || 0);
      var value = Math.max(0, parseFloat(valueEl.value) || 0);
      var rate = (parseFloat(rateEl.value) || 0) / 100;
      var weekly = calls * value * rate;
      if (rateOut) rateOut.textContent = rateEl.value + "%";
      if (outMonth) outMonth.textContent = fmt(weekly * 52 / 12);
      if (outYear) outYear.textContent = fmt(weekly * 52);
    };
    [callsEl, valueEl, rateEl].forEach(function (el) {
      if (el) { el.addEventListener("input", runCalc); el.addEventListener("change", runCalc); }
    });
    runCalc();
  }

  /* FAQ accordion */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var btn = item.querySelector(".faq-q");
    var panel = item.querySelector(".faq-a");
    if (!btn || !panel) return;
    btn.setAttribute("aria-expanded", "false");
    btn.addEventListener("click", function () {
      var open = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      panel.style.maxHeight = open ? panel.scrollHeight + "px" : "0px";
    });
  });

  /* Contact form → opens the visitor's mail client, prefilled.
     A static site has no server to receive a form, so this is the honest route. */
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var get = function (id) {
        var el = document.getElementById(id);
        return el ? el.value.trim() : "";
      };
      var name = get("cf-name"), business = get("cf-business"),
          phone = get("cf-phone"), msg = get("cf-message");
      var subject = "Missed-call text-back enquiry — " + (business || name || "new enquiry");
      var lines = [
        "Name: " + name,
        "Business: " + business,
        "Phone: " + phone,
        "",
        msg
      ];
      window.location.href = "mailto:chris@sales.enablly.com"
        + "?subject=" + encodeURIComponent(subject)
        + "&body=" + encodeURIComponent(lines.join("\n"));
    });
  }
})();
