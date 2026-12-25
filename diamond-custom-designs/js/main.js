/* Diamond Custom Designs: site behaviour (no libraries). */
(function () {
  "use strict";
  document.documentElement.classList.remove("no-js");

  var PHONE = "+16479752998";
  var IG_DM = "https://ig.me/m/diamond_custom_designs";

  /* ---------- header + mobile menu ---------- */
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");

  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 10);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    document.body.classList.toggle("nav-open", open);
    if (toggle) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
  }
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      setMenu(!document.body.classList.contains("nav-open"));
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
        setMenu(false);
        toggle.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 960) setMenu(false);
    });
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- gallery: filters + lightbox ---------- */
  var gallery = document.querySelector(".gallery");
  if (gallery) {
    var items = Array.prototype.slice.call(gallery.querySelectorAll("li"));
    var filterBtns = document.querySelectorAll(".filter-btn");

    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = btn.getAttribute("data-filter");
        filterBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        items.forEach(function (li) {
          var cats = (li.getAttribute("data-cat") || "").split(" ");
          li.hidden = !(f === "all" || cats.indexOf(f) !== -1);
        });
      });
    });

    var lb = document.getElementById("lightbox");
    var lbImg = lb.querySelector("img");
    var lbCap = lb.querySelector("figcaption");
    var current = 0;
    var lastFocus = null;

    function visibleItems() { return items.filter(function (li) { return !li.hidden; }); }

    function show(index) {
      var list = visibleItems();
      if (!list.length) return;
      current = (index + list.length) % list.length;
      var img = list[current].querySelector("img");
      lbImg.src = img.getAttribute("src");
      lbImg.alt = img.getAttribute("alt");
      lbCap.innerHTML = "";
      lbCap.appendChild(document.createTextNode(img.getAttribute("data-title") || ""));
      var count = document.createElement("span");
      count.textContent = (current + 1) + " / " + list.length;
      lbCap.appendChild(count);
    }

    function open(li) {
      lastFocus = document.activeElement;
      show(visibleItems().indexOf(li));
      lb.classList.add("open");
      lb.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      lb.querySelector(".lb-close").focus();
    }

    function close() {
      lb.classList.remove("open");
      lb.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    }

    gallery.addEventListener("click", function (e) {
      var btn = e.target.closest("button");
      if (btn) open(btn.closest("li"));
    });
    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-prev").addEventListener("click", function () { show(current - 1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { show(current + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });

    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(current - 1);
      else if (e.key === "ArrowRight") show(current + 1);
      else if (e.key === "Tab") {
        var f = lb.querySelectorAll("button");
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    var touchX = null;
    lb.addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 45) show(current + (dx < 0 ? 1 : -1));
      touchX = null;
    });
  }

  /* ---------- contact form ----------
     There is no server behind this static site, so instead of pretending to
     "send", the form builds the message and hands it to the customer's own
     text messages app (phones) or lets them copy it into an Instagram DM. */
  var form = document.getElementById("contact-form");
  if (form) {
    var result = document.getElementById("form-result");
    var preview = document.getElementById("form-preview");
    var smsLink = document.getElementById("send-sms");
    var copyBtn = document.getElementById("copy-message");

    function check(field) {
      var input = field.querySelector("input, textarea");
      var ok = input.value.trim().length > 0;
      field.classList.toggle("invalid", !ok);
      input.setAttribute("aria-invalid", String(!ok));
      return ok;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var required = form.querySelectorAll(".field[data-required]");
      var allOk = true, firstBad = null;
      required.forEach(function (f) {
        if (!check(f)) { allOk = false; if (!firstBad) firstBad = f; }
      });
      if (!allOk) { firstBad.querySelector("input, textarea").focus(); return; }

      var d = new FormData(form);
      var lines = [
        "Hi Diamond Custom Designs!",
        "",
        "Name: " + d.get("name").trim(),
        "Contact: " + d.get("contact").trim()
      ];
      var occasion = (d.get("occasion") || "").trim();
      var date = (d.get("date") || "").trim();
      if (occasion) lines.push("Occasion: " + occasion);
      if (date) lines.push("Event date: " + date);
      lines.push("", d.get("message").trim());
      var text = lines.join("\n");

      preview.textContent = text;
      smsLink.href = "sms:" + PHONE + "?&body=" + encodeURIComponent(text);
      result.classList.add("show");
      result.setAttribute("tabindex", "-1");
      result.focus();
    });

    form.querySelectorAll(".field[data-required] input, .field[data-required] textarea").forEach(function (input) {
      input.addEventListener("input", function () {
        var field = input.closest(".field");
        if (field.classList.contains("invalid")) check(field);
      });
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var text = preview.textContent;
        var done = function () {
          copyBtn.textContent = "Copied";
          setTimeout(function () { copyBtn.textContent = "Copy message"; }, 2200);
        };
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(text).then(done, function () { window.prompt("Copy your message:", text); });
        } else {
          window.prompt("Copy your message:", text);
        }
      });
    }
  }

  /* footer year */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
