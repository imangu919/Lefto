// lefto.co — language toggle + scroll reveal. No build step, no dependencies.

(function () {
  var toggle = document.getElementById("lang-toggle");
  var elements = document.querySelectorAll("[data-en]");

  function applyLang(lang) {
    document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
    elements.forEach(function (el) {
      var text = el.getAttribute(lang === "zh" ? "data-zh" : "data-en");
      if (text !== null) el.textContent = text;
    });
    toggle.textContent = lang === "zh" ? "EN" : "中文";
    try { localStorage.setItem("lefto-lang", lang); } catch (e) { /* private mode */ }
  }

  function initialLang() {
    try {
      var saved = localStorage.getItem("lefto-lang");
      if (saved === "zh" || saved === "en") return saved;
    } catch (e) { /* private mode */ }
    var nav = (navigator.language || "en").toLowerCase();
    return nav.indexOf("zh") === 0 ? "zh" : "en";
  }

  var current = initialLang();
  applyLang(current);
  toggle.addEventListener("click", function () {
    current = current === "zh" ? "en" : "zh";
    applyLang(current);
  });

  // Fade-in on scroll.
  var revealTargets = document.querySelectorAll(".work-card, .drop-steps li, .story-inner, .drop-notify");
  revealTargets.forEach(function (el) { el.classList.add("reveal"); });
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach(function (el) { observer.observe(el); });
})();
