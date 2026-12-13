// lefto.co — language toggle, works rendering, scroll reveal.
// No build step, no dependencies. Piece data lives in works.js.
//
// The language toggle also switches the shop:
//   zh → Taiwan pieces for sale here (NT$, Stripe Payment Link) + preview + sold
//   en → US pieces on Etsy + preview + sold
// Add ?demo=1 to the URL to preview the Taiwan shop with sample data.

(function () {
  var toggle = document.getElementById("lang-toggle");
  var elements = document.querySelectorAll("[data-en]");
  var demo = /[?&]demo=1/.test(location.search);

  var DEMO_WORKS = [
    {
      id: "demo-plate",
      name: "Plate",
      nameZh: "結晶釉盤（示範）",
      photo: "images/plate.jpg",
      alt: "Plate with crystalline turquoise glaze",
      clay: "Brown stoneware",
      firing: "Cone 10, gas",
      dims: [["Plate", "Ø 8 in (20.3 cm) × H 1 1/2 in (3.8 cm)"]],
      status: "available",
      market: "tw",
      priceTWD: 1200,
      paymentLink: "#",
      etsyUrl: null
    },
    {
      id: "demo-heart-set",
      name: "Heart Pitcher & Cup Set",
      nameZh: "愛心壺杯組（示範）",
      photo: "images/heart-pitcher-cup-set.jpg",
      alt: "Heart pitcher and cup set in dark glaze",
      clay: "Brown stoneware",
      firing: "Cone 10, gas",
      dims: [
        ["Pitcher", "H 2 1/2 in (6.4 cm) × Ø 4 in (10.2 cm)"],
        ["Cup", "H 1 1/2 in (3.8 cm) × Ø 3 3/4 in (9.5 cm)"]
      ],
      status: "available",
      market: "tw",
      priceTWD: 1800,
      paymentLink: "#",
      etsyUrl: null
    },
    {
      id: "demo-bowl-plate",
      name: "Bowl + Plate Set",
      nameZh: "碗盤組（示範）",
      photo: "images/bowl-plate-set.jpg",
      alt: "Green glaze bowl and plate set",
      clay: "Brown stoneware",
      firing: "Cone 10, gas",
      dims: [
        ["Bowl", "H 1 7/8 in (4.8 cm) × Ø 4 1/8 in (10.5 cm)"],
        ["Plate", "H 1 in (2.5 cm) × Ø 6 7/8 in (17.5 cm)"]
      ],
      status: "sold",
      market: "tw",
      priceTWD: 1500,
      paymentLink: null,
      etsyUrl: null
    }
  ];

  function allWorks() {
    var works = window.WORKS || [];
    return demo ? DEMO_WORKS.concat(works) : works;
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function formatTWD(n) {
    return "NT$" + Number(n).toLocaleString("en-US");
  }

  function cardHTML(w, lang) {
    var name = lang === "zh" && w.nameZh ? w.nameZh : w.name;
    var sold = w.status === "sold";
    var spec = '<div><dt>Clay</dt><dd>' + esc(w.clay) + "</dd></div>" +
      '<div><dt>Firing</dt><dd>' + esc(w.firing) + "</dd></div>";
    (w.dims || []).forEach(function (d) {
      spec += "<div><dt>" + esc(d[0]) + "</dt><dd>" + esc(d[1]) + "</dd></div>";
    });

    var foot = "";
    if (sold) {
      foot = '<p class="status status-sold">' + (lang === "zh" ? "已售出" : "Sold") + "</p>";
    } else if (w.status === "available" && w.market === "tw" && lang === "zh") {
      foot = '<div class="price-row"><span class="price">' + formatTWD(w.priceTWD) +
        '</span><span class="ship-note">含運</span></div>' +
        '<a class="btn btn-primary btn-buy" href="' + esc(w.paymentLink || "#") +
        '" target="_blank" rel="noopener">購買</a>';
    } else if (w.status === "available" && w.market === "us" && lang === "en") {
      foot = '<a class="btn btn-primary btn-buy" href="' + esc(w.etsyUrl || "https://glimmerinthebay.etsy.com") +
        '" target="_blank" rel="noopener">Available on Etsy</a>';
    } else {
      foot = '<p class="status">' +
        (lang === "zh" ? "預覽 — 下次開賣" : "Status: Preview — next drop") + "</p>";
    }

    return '<article class="work-card' + (sold ? " is-sold" : "") + '">' +
      '<div class="work-visual"><img src="' + esc(w.photo) + '" alt="' + esc(w.alt) + '">' +
      (sold ? '<span class="sold-badge">' + (lang === "zh" ? "已售出" : "SOLD") + "</span>" : "") +
      "</div>" +
      "<h3>" + esc(name) + "</h3>" +
      '<dl class="spec">' + spec + "</dl>" +
      '<div class="work-foot">' + foot + "</div>" +
      "</article>";
  }

  function groupHTML(title, list, lang) {
    if (!list.length) return "";
    return '<div class="work-group"><h3 class="work-group-title">' + esc(title) + "</h3>" +
      '<div class="work-grid">' +
      list.map(function (w) { return cardHTML(w, lang); }).join("") +
      "</div></div>";
  }

  function renderWorks(lang) {
    var host = document.getElementById("works-groups");
    if (!host) return;
    var works = allWorks();
    var available = works.filter(function (w) {
      return w.status === "available" && w.market === (lang === "zh" ? "tw" : "us");
    });
    var preview = works.filter(function (w) { return w.status === "preview"; });
    var sold = works.filter(function (w) { return w.status === "sold"; });

    var titles = lang === "zh"
      ? { available: "台灣現貨", preview: "預覽", sold: "已售出" }
      : { available: "Available now", preview: "Preview", sold: "Sold" };

    var html = "";
    if (demo) {
      html += '<p class="demo-note">示範模式：價格與購買按鈕為示範資料，正式上架後移除。</p>';
    }
    html += groupHTML(titles.available, available, lang);
    html += groupHTML(titles.preview, preview, lang);
    html += groupHTML(titles.sold, sold, lang);
    host.innerHTML = html;
  }

  function applyLang(lang) {
    document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
    elements.forEach(function (el) {
      var text = el.getAttribute(lang === "zh" ? "data-zh" : "data-en");
      if (text !== null) el.textContent = text;
    });
    toggle.textContent = lang === "zh" ? "EN" : "中文";
    try { localStorage.setItem("lefto-lang", lang); } catch (e) { /* private mode */ }
    renderWorks(lang);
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

  // Fade-in on scroll. Work cards are rendered by JS, so observe after render;
  // cards from a language switch appear immediately (no re-animation).
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  function armReveal() {
    document.querySelectorAll(".work-card, .drop-steps li, .story-inner, .drop-notify")
      .forEach(function (el) {
        if (!el.classList.contains("reveal")) {
          el.classList.add("reveal");
          observer.observe(el);
        }
      });
  }
  armReveal();
  toggle.addEventListener("click", function () {
    document.querySelectorAll(".work-card").forEach(function (el) {
      el.classList.add("reveal", "visible");
    });
  });
})();
