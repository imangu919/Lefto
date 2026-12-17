// lefto.co — language toggle, works rendering, order form, scroll reveal.
// No build step, no dependencies.
//
// Works data: Google Sheet (via Apps Script web app) is the source of truth
// once SHEET_API_URL is set; works.js is the static fallback.
// The language toggle also switches the shop:
//   zh → Taiwan pieces (NT$, order form + bank transfer) + preview + sold
//   en → US pieces on Etsy + preview + sold
// Add ?demo=1 to the URL to preview the Taiwan shop with sample data.

(function () {
  // Apps Script web app URL. Empty = static mode (works.js only).
  var SHEET_API_URL = "";

  var toggle = document.getElementById("lang-toggle");
  var elements = document.querySelectorAll("[data-en]");
  var demo = /[?&]demo=1/.test(location.search);

  // GitHub Pages caches HTML for 10 minutes; version internal links so
  // navigation always fetches the current pages after an update.
  var SITE_VERSION = "11.3";
  document.querySelectorAll('a[href$=".html"], a[href*=".html?"], a[href*=".html#"]').forEach(function (a) {
    var href = a.getAttribute("href");
    if (/^(https?:|mailto:)/.test(href) || href.indexOf("v=") >= 0) return;
    var extra = "v=" + SITE_VERSION + (demo ? "&demo=1" : "");
    a.setAttribute("href", href + (href.indexOf("?") >= 0 ? "&" : "?") + extra);
  });
  var liveWorks = null; // fetched from Sheet

  var DEMO_WORKS = [
    {
      "id": "demo-40",
      "name": "Vase Pair",
      "nameZh": "雙花器",
      "photo": "images/demo/40-1.jpg",
      "photos": [
        "images/demo/40-1.jpg",
        "images/demo/40-2.jpg",
        "images/demo/40-3.jpg",
        "images/demo/40-4.jpg"
      ],
      "alt": "Vase Pair",
      "clay": "",
      "firing": "",
      "dims": [
        [
          "高",
          "8.9 / 7.3 cm"
        ],
        [
          "直徑",
          "7.6 / 6.4 cm"
        ]
      ],
      "status": "available",
      "market": "tw",
      "priceTWD": 1000,
      "paymentLink": null,
      "etsyUrl": null
    },
    {
      "id": "demo-41",
      "name": "Red Sugar Jar",
      "nameZh": "紅糖罐",
      "photo": "images/demo/41-1.jpg",
      "photos": [
        "images/demo/41-1.jpg",
        "images/demo/41-2.jpg",
        "images/demo/41-3.jpg",
        "images/demo/41-4.jpg",
        "images/demo/41-5.jpg"
      ],
      "alt": "Red Sugar Jar",
      "clay": "",
      "firing": "",
      "dims": [
        [
          "高",
          "6.4 cm（不含蓋鈕）"
        ],
        [
          "直徑",
          "9.2 cm"
        ]
      ],
      "status": "reserved",
      "market": "tw",
      "priceTWD": 850,
      "paymentLink": null,
      "etsyUrl": null
    },
    {
      "id": "demo-42",
      "name": "Gummy Bear Jar",
      "nameZh": "小熊軟糖罐",
      "photo": "images/demo/42-1.jpg",
      "photos": [
        "images/demo/42-1.jpg",
        "images/demo/42-2.jpg",
        "images/demo/42-3.jpg",
        "images/demo/42-4.jpg",
        "images/demo/42-5.jpg",
        "images/demo/42-6.jpg"
      ],
      "alt": "Gummy Bear Jar",
      "clay": "",
      "firing": "",
      "dims": [
        [
          "高",
          "6.4 cm（不含小熊）"
        ],
        [
          "直徑",
          "12.4 cm"
        ]
      ],
      "status": "available",
      "market": "tw",
      "priceTWD": 2000,
      "paymentLink": null,
      "etsyUrl": null
    },
    {
      "id": "demo-43",
      "name": "Purple Vase",
      "nameZh": "紫花器",
      "photo": "images/demo/43-1.jpg",
      "photos": [
        "images/demo/43-1.jpg",
        "images/demo/43-2.jpg",
        "images/demo/43-3.jpg",
        "images/demo/43-4.jpg"
      ],
      "alt": "Purple Vase",
      "clay": "",
      "firing": "",
      "dims": [
        [
          "高",
          "13.3 cm"
        ],
        [
          "直徑",
          "12.7 cm"
        ]
      ],
      "status": "preview",
      "market": "tw",
      "priceTWD": 1000,
      "paymentLink": null,
      "etsyUrl": null
    },
    {
      "id": "demo-44",
      "name": "Matcha Bowl",
      "nameZh": "抹茶碗",
      "photo": "images/demo/44-1.jpg",
      "photos": [
        "images/demo/44-1.jpg",
        "images/demo/44-2.jpg",
        "images/demo/44-3.jpg",
        "images/demo/44-4.jpg"
      ],
      "alt": "Matcha Bowl",
      "clay": "",
      "firing": "",
      "dims": [
        [
          "高",
          "5.7 cm"
        ],
        [
          "直徑",
          "13.0 cm"
        ]
      ],
      "status": "available",
      "market": "tw",
      "priceTWD": 1300,
      "paymentLink": null,
      "etsyUrl": null
    },
    {
      "id": "demo-45",
      "name": "Pale Blue Plate",
      "nameZh": "淡藍盤",
      "photo": "images/demo/45-1.jpg",
      "photos": [
        "images/demo/45-1.jpg",
        "images/demo/45-2.jpg",
        "images/demo/45-3.jpg",
        "images/demo/45-4.jpg"
      ],
      "alt": "Pale Blue Plate",
      "clay": "",
      "firing": "",
      "dims": [
        [
          "高",
          "3.2 cm"
        ],
        [
          "直徑",
          "18.1 cm"
        ]
      ],
      "status": "available",
      "market": "tw",
      "priceTWD": 1300,
      "paymentLink": null,
      "etsyUrl": null
    },
    {
      "id": "demo-46",
      "name": "Green Plate",
      "nameZh": "綠釉盤",
      "photo": "images/demo/46-1.jpg",
      "photos": [
        "images/demo/46-1.jpg",
        "images/demo/46-2.jpg",
        "images/demo/46-3.jpg"
      ],
      "alt": "Green Plate",
      "clay": "",
      "firing": "",
      "dims": [
        [
          "高",
          "3.2 cm"
        ],
        [
          "直徑",
          "19.1 cm"
        ]
      ],
      "status": "sold",
      "market": "tw",
      "priceTWD": 1150,
      "paymentLink": null,
      "etsyUrl": null
    },
    {
      "id": "demo-47",
      "name": "Round Vase",
      "nameZh": "圓花瓶",
      "photo": "images/demo/47-1.jpg",
      "photos": [
        "images/demo/47-1.jpg",
        "images/demo/47-2.jpg",
        "images/demo/47-3.jpg",
        "images/demo/47-4.jpg"
      ],
      "alt": "Round Vase",
      "clay": "",
      "firing": "",
      "dims": [
        [
          "高",
          "10.2 cm"
        ],
        [
          "直徑",
          "11.4 cm"
        ]
      ],
      "status": "available",
      "market": "tw",
      "priceTWD": 1300,
      "paymentLink": null,
      "etsyUrl": null
    },
    {
      "id": "demo-48",
      "name": "Turtle Plate",
      "nameZh": "海龜盤",
      "photo": "images/demo/48-1.jpg",
      "photos": [
        "images/demo/48-1.jpg",
        "images/demo/48-2.jpg",
        "images/demo/48-3.jpg"
      ],
      "alt": "Turtle Plate",
      "clay": "",
      "firing": "",
      "dims": [
        [
          "高",
          "2.5 cm"
        ],
        [
          "直徑",
          "21.0 cm"
        ]
      ],
      "status": "preview",
      "market": "tw",
      "priceTWD": 1000,
      "paymentLink": null,
      "etsyUrl": null
    },
    {
      "id": "demo-49",
      "name": "Small Bowl",
      "nameZh": "灰綠小碗",
      "photo": "images/demo/49-1.jpg",
      "photos": [
        "images/demo/49-1.jpg",
        "images/demo/49-2.jpg",
        "images/demo/49-3.jpg",
        "images/demo/49-4.jpg"
      ],
      "alt": "Small Bowl",
      "clay": "",
      "firing": "",
      "dims": [
        [
          "高",
          "5.1 cm"
        ],
        [
          "直徑",
          "12.1 cm"
        ]
      ],
      "status": "available",
      "market": "tw",
      "priceTWD": 850,
      "paymentLink": null,
      "etsyUrl": null
    },
    {
      "id": "demo-50",
      "name": "Small Bowl",
      "nameZh": "米白小碗",
      "photo": "images/demo/50-1.jpg",
      "photos": [
        "images/demo/50-1.jpg",
        "images/demo/50-2.jpg",
        "images/demo/50-3.jpg",
        "images/demo/50-4.jpg"
      ],
      "alt": "Small Bowl",
      "clay": "",
      "firing": "",
      "dims": [
        [
          "高",
          "5.1 cm"
        ],
        [
          "直徑",
          "12.1 cm"
        ]
      ],
      "status": "reserved",
      "market": "tw",
      "priceTWD": 1000,
      "paymentLink": null,
      "etsyUrl": null
    }
  ];

  function allWorks() {
    if (demo) return DEMO_WORKS.concat(window.WORKS || []);
    if (liveWorks) return liveWorks;
    return window.WORKS || [];
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function formatTWD(n) {
    return "NT$" + Number(n).toLocaleString("en-US");
  }

  // dims: array of [label, value] (works.js) or "Label: value; Label: value" (Sheet)
  function dimsRows(dims) {
    var rows = [];
    if (Array.isArray(dims)) {
      rows = dims;
    } else if (typeof dims === "string" && dims.trim()) {
      rows = dims.split(";").map(function (part) {
        var idx = part.indexOf(":");
        if (idx < 0) return ["Size", part.trim()];
        return [part.slice(0, idx).trim(), part.slice(idx + 1).trim()];
      });
    }
    return rows.map(function (d) {
      return "<div><dt>" + esc(d[0]) + "</dt><dd>" + esc(d[1]) + "</dd></div>";
    }).join("");
  }

  // da forma-style card: photo, centered name, small price. Nothing else.
  function cardHTML(w, lang) {
    var name = lang === "zh" && w.nameZh ? w.nameZh : w.name;
    var line = "";
    if (lang === "zh" && w.market === "tw" && w.priceTWD &&
        (w.status === "available" || w.status === "reserved")) {
      line = '<p class="card-line">' + formatTWD(w.priceTWD) + "</p>";
    }
    return '<article class="work-card' + (w.status === "sold" ? " is-sold" : "") +
      '" data-detail="' + esc(w.id) + '" tabindex="0" role="button">' +
      '<div class="work-visual"><img src="' + esc(w.photo) + '" alt="' + esc(w.alt || w.name) + '"></div>' +
      "<h3>" + esc(name) + "</h3>" + line +
      "</article>";
  }

  // Product specs: Chinese labels and cm in zh mode, English otherwise.
  function specHTML(w, lang) {
    if (lang !== "zh") {
      return (w.clay ? '<div><dt>Clay</dt><dd>' + esc(w.clay) + "</dd></div>" : "") +
        (w.firing ? '<div><dt>Firing</dt><dd>' + esc(w.firing) + "</dd></div>" : "") + dimsRows(w.dims);
    }
    var clay = /white/i.test(w.clay || "") ? "白土" : /brown/i.test(w.clay || "") ? "棕土" : w.clay;
    var firing = String(w.firing || "")
      .replace(/Cone\s*(\d+),?\s*gas/i, "Cone $1 瓦斯窯")
      .replace(/Cone\s*(\d+),?\s*electric/i, "Cone $1 電窯");
    return (clay ? '<div><dt>土</dt><dd>' + esc(clay) + "</dd></div>" : "") +
      (firing ? '<div><dt>燒成</dt><dd>' + esc(firing) + "</dd></div>" : "") + dimsRowsZh(w.dims);
  }

  function dimsRowsZh(dims) {
    var rows = [];
    if (Array.isArray(dims)) rows = dims;
    else if (typeof dims === "string" && dims.trim()) {
      rows = dims.split(";").map(function (part) {
        var idx = part.indexOf(":");
        return idx < 0 ? ["尺寸", part.trim()]
          : [part.slice(0, idx).trim(), part.slice(idx + 1).trim()];
      });
    }
    return rows.map(function (d) {
      // "H 1 7/8 in (4.8 cm) × Ø 4 1/8 in (10.5 cm)" -> "高 4.8 cm × 直徑 10.5 cm"
      var v = String(d[1])
        .replace(/H\s*[\d\s\/]+in\s*\(([\d.]+)\s*cm\)/g, "高 $1 cm")
        .replace(/Ø\s*[\d\s\/]+in\s*\(([\d.]+)\s*cm\)/g, "直徑 $1 cm")
        .replace(/L\s*[\d\s\/]+in\s*\(([\d.]+)\s*cm\)/g, "長 $1 cm")
        .replace(/W\s*[\d\s\/]+in\s*\(([\d.]+)\s*cm\)/g, "寬 $1 cm");
      var label = /[\u4e00-\u9fff]/.test(d[0]) ? d[0] : "尺寸";
      return "<div><dt>" + esc(label) + "</dt><dd>" + esc(v) + "</dd></div>";
    }).join("");
  }

  function groupHTML(title, list, lang, id) {
    if (!list.length) return "";
    return '<div class="work-group" id="' + id + '"><h3 class="work-group-title">' + esc(title) + "</h3>" +
      '<div class="work-grid">' +
      list.map(function (w) { return cardHTML(w, lang); }).join("") +
      "</div></div>";
  }

  var currentLang = "en";

  function renderHomeWorks(lang) {
    var host = document.getElementById("home-works-grid");
    if (!host) return;
    var works = allWorks().filter(function (w) {
      return lang === "zh" ? w.market === "tw" || w.status === "preview"
                           : w.market === "us" || w.status === "preview";
    });
    var order = { available: 0, reserved: 1, preview: 2, sold: 3 };
    works.sort(function (a, b) { return order[a.status] - order[b.status]; });
    host.innerHTML = works.slice(0, 4).map(function (w) { return cardHTML(w, lang); }).join("");
  }

  function renderWorks(lang) {
    currentLang = lang;
    renderHomeWorks(lang);
    var host = document.getElementById("works-groups");
    if (!host) return;
    var works = allWorks();
    var market = lang === "zh" ? "tw" : "us";
    var groups = [
      ["sec-available", lang === "zh" ? "現貨" : "Available", works.filter(function (w) {
        return w.status === "available" && w.market === market;
      })],
      ["sec-reserved", lang === "zh" ? "已保留" : "Reserved", works.filter(function (w) {
        return w.status === "reserved" && w.market === market;
      })],
      ["sec-preview", lang === "zh" ? "未開賣" : "Preview", works.filter(function (w) {
        return w.status === "preview";
      })],
      ["sec-sold", lang === "zh" ? "已售出" : "Sold out", works.filter(function (w) {
        return w.status === "sold";
      })]
    ];
    var html = "";
    if (demo) {
      html += '<p class="demo-note">示範模式：價格與購買流程為示範資料，正式上架後移除。</p>';
    }
    var any = groups.some(function (g) { return g[2].length; });
    var anchors = document.getElementById("shop-anchors");
    if (anchors) {
      anchors.innerHTML = groups.filter(function (g) { return g[2].length; })
        .map(function (g) {
          return '<a href="#' + g[0] + '">' + esc(g[1]) + "</a>";
        }).join("");
    }
    if (any) {
      html += groups.map(function (g) { return groupHTML(g[1], g[2], lang, g[0]); }).join("");
    } else {
      html += '<p class="works-empty">' +
        (lang === "zh" ? "目前沒有作品。" : "Nothing here yet.") + "</p>";
    }
    host.innerHTML = html;
    host.querySelectorAll("[data-detail]").forEach(function (card) {
      function go() {
        window.location.href = "product.html?id=" +
          encodeURIComponent(card.getAttribute("data-detail")) + (demo ? "&demo=1" : "") + "&v=" + SITE_VERSION;
      }
      card.addEventListener("click", go);
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); }
      });
    });
  }

  // ---- Product page ----
  function renderProduct(lang) {
    var title = document.getElementById("product-title");
    if (!title) return;
    var id = new URLSearchParams(location.search).get("id");
    var w = allWorks().filter(function (x) { return x.id === id; })[0];
    var missing = document.getElementById("product-missing");
    if (!w) {
      missing.style.display = "";
      missing.textContent = lang === "zh" ? "找不到這件作品。" : "This piece could not be found.";
      return;
    }
    var name = lang === "zh" && w.nameZh ? w.nameZh : w.name;
    document.title = name + " — Glimmers in the Bay";
    title.textContent = name;
    var photos = (w.photos && w.photos.length) ? w.photos : [w.photo];
    var main = document.getElementById("product-photo");
    main.src = photos[0];
    main.alt = w.alt || w.name;
    var thumbs = document.getElementById("product-thumbs");
    thumbs.innerHTML = photos.length > 1 ? photos.map(function (p, i) {
      return '<button type="button" class="thumb' + (i === 0 ? " active" : "") +
        '" data-photo="' + esc(p) + '"><img src="' + esc(p) + '" alt=""></button>';
    }).join("") : "";
    thumbs.querySelectorAll(".thumb").forEach(function (btn) {
      btn.addEventListener("click", function () {
        main.src = btn.getAttribute("data-photo");
        thumbs.querySelectorAll(".thumb").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
      });
    });
    document.getElementById("product-spec").innerHTML = specHTML(w, lang);
    var statusEl = document.getElementById("product-status");
    var action = document.getElementById("product-action");
    if (w.status === "sold") {
      statusEl.textContent = lang === "zh" ? "已售出" : "Sold out";
      action.innerHTML = "";
    } else if (w.market === "tw" && lang === "zh" && w.status === "reserved") {
      statusEl.textContent = "已保留";
      action.innerHTML = '<div class="price-row"><span class="price">' + formatTWD(w.priceTWD) +
        '</span></div><button class="btn btn-buy btn-disabled" type="button" disabled>已保留</button>';
    } else if (w.market === "tw" && lang === "zh" && w.status === "available") {
      statusEl.textContent = "現貨";
      var inCart = getCart().indexOf(w.id) >= 0;
      action.innerHTML = '<div class="price-row"><span class="price">' + formatTWD(w.priceTWD) +
        '</span></div>' +
        (inCart
          ? '<a class="btn btn-primary btn-buy" href="cart.html' + (demo ? "?demo=1" : "") + '">已在購物車 — 去結帳</a>'
          : '<button class="btn btn-primary btn-buy" type="button" id="product-buy">加入購物車</button>');
      var buyBtn = document.getElementById("product-buy");
      if (buyBtn) buyBtn.addEventListener("click", function () {
        addToCart(w.id);
        renderProduct(currentLang);
      });
    } else if (w.status === "available" && w.market === "us" && lang === "en") {
      statusEl.textContent = "Available on Etsy";
      action.innerHTML = '<a class="btn btn-primary btn-buy" href="' +
        esc(w.etsyUrl || "https://glimmerinthebay.etsy.com") +
        '" target="_blank" rel="noopener">Buy on Etsy</a>';
    } else {
      statusEl.textContent = lang === "zh" ? "未開賣" : "Preview — next drop";
      action.innerHTML = "";
    }
    var back = document.getElementById("back-to-shop");
    if (back && demo) back.href = "shop.html?demo=1";
  }

  // ---- Contact form ----
  var contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(contactForm);
      var msg = document.getElementById("contact-msg");
      var payload = {
        action: "contact",
        name: fd.get("name"),
        email: fd.get("email"),
        message: fd.get("message")
      };
      if (SHEET_API_URL) {
        fetch(SHEET_API_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain" },
          body: JSON.stringify(payload)
        }).then(function (r) { return r.json(); }).then(function (res) {
          msg.textContent = res.ok
            ? (currentLang === "zh" ? "送出了，謝謝你。" : "Sent. Thank you.")
            : (currentLang === "zh" ? "送出失敗，請改用 IG 私訊。" : "Failed — please DM on Instagram.");
          if (res.ok) contactForm.reset();
        }).catch(function () {
          msg.textContent = currentLang === "zh" ? "送出失敗，請改用 IG 私訊。" : "Failed — please DM on Instagram.";
        });
      } else {
        // Until the Apps Script backend is deployed, hand off to email.
        var subject = encodeURIComponent("Glimmers in the Bay contact — " + payload.name);
        var body = encodeURIComponent(payload.message + "\n\n— " + payload.name + " (" + payload.email + ")");
        window.location.href = "mailto:a770919w@gmail.com?subject=" + subject + "&body=" + body;
      }
    });
  }


  // ---- Cart ----
  // Adding to the cart does NOT lock a piece. The lock happens at checkout:
  // the backend reserves every item atomically, first completed checkout wins.
  function getCart() {
    try { return JSON.parse(localStorage.getItem("lefto-cart") || "[]"); }
    catch (e) { return []; }
  }
  function setCart(ids) {
    localStorage.setItem("lefto-cart", JSON.stringify(ids));
    updateCartBadge();
  }
  function addToCart(id) {
    var cart = getCart();
    if (cart.indexOf(id) < 0) cart.push(id);
    setCart(cart);
  }
  function updateCartBadge() {
    var badge = document.getElementById("cart-badge");
    if (!badge) return;
    var n = getCart().length;
    badge.textContent = n;
    badge.style.display = n ? "" : "none";
  }
  updateCartBadge();

  function cartWorks() {
    return getCart().map(function (id) {
      return allWorks().filter(function (w) { return w.id === id; })[0];
    }).filter(Boolean);
  }

  function renderCart(lang) {
    var host = document.getElementById("cart-items");
    if (!host) return;
    var items = cartWorks();
    var empty = document.getElementById("cart-empty");
    var note = document.getElementById("cart-note");
    var form = document.getElementById("cart-form");
    if (!items.length) {
      host.innerHTML = "";
      empty.style.display = "";
      empty.innerHTML = (lang === "zh" ? "購物車是空的。" : "Your cart is empty.") +
        ' <a href="shop.html' + (demo ? "?demo=1" : "") + '">' +
        (lang === "zh" ? "去商店看看 →" : "Go to the shop →") + "</a>";
      note.textContent = "";
      form.style.display = "none";
      return;
    }
    empty.style.display = "none";
    host.innerHTML = items.map(function (w) {
      var gone = w.status !== "available";
      return '<div class="cart-item' + (gone ? " is-gone" : "") + '">' +
        '<img src="' + esc(w.photo) + '" alt="">' +
        '<div class="cart-item-info"><h3>' + esc(w.nameZh || w.name) + "</h3>" +
        (gone
          ? '<p class="cart-gone">' + (w.status === "sold" ? "已售出" : "已被保留") + "，結帳時會自動移除</p>"
          : '<p>' + formatTWD(w.priceTWD) + "</p>") +
        "</div>" +
        '<button type="button" class="cart-remove" data-remove="' + esc(w.id) + '">移除</button></div>';
    }).join("");
    host.querySelectorAll("[data-remove]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setCart(getCart().filter(function (id) { return id !== btn.getAttribute("data-remove"); }));
        renderCart(currentLang);
      });
    });
    var available = items.filter(function (w) { return w.status === "available"; });
    note.textContent = available.length
      ? "加入購物車還不算保留，送出結帳後才會為你保留 24 小時。"
      : "";
    form.style.display = available.length ? "" : "none";
    syncCartMethod();
  }

  var cartForm = document.getElementById("cart-form");
  function cartSubtotal() {
    return cartWorks().filter(function (w) { return w.status === "available"; })
      .reduce(function (sum, w) { return sum + (w.priceTWD || 0); }, 0);
  }
  function syncCartMethod() {
    if (!cartForm) return;
    var method = cartForm.querySelector('input[name="deliveryMethod"]:checked').value;
    var isStore = method !== "郵局宅配";
    document.getElementById("cart-field-address").style.display = isStore ? "none" : "";
    document.getElementById("cart-field-store").style.display = isStore ? "" : "none";
    cartForm.querySelector('input[name="address"]').required = !isStore;
    cartForm.querySelector('input[name="storeName"]').required = isStore;
    var hint = document.getElementById("cart-store-hint");
    if (method === "7-11取貨") {
      hint.innerHTML = '不知道門市名稱或店號？到 <a href="https://emap.pcsc.com.tw" target="_blank" rel="noopener">7-ELEVEN 電子地圖</a>查詢。取貨請填真實姓名，門市會核對證件。';
    } else if (method === "全家取貨") {
      hint.innerHTML = '不知道門市名稱或店號？到 <a href="https://www.family.com.tw/Marketing/Map" target="_blank" rel="noopener">全家店舖查詢</a>。取貨請填真實姓名，門市會核對證件。';
    }
    var subtotal = cartSubtotal();
    cartForm.querySelectorAll(".method-fee").forEach(function (span) {
      var fee = shippingFee(subtotal, span.dataset.method);
      span.textContent = fee === 0 ? "免運" : "+ " + formatTWD(fee);
    });
    var fee = shippingFee(subtotal, method);
    document.getElementById("cart-summary").textContent =
      fee === 0
        ? "總計 " + formatTWD(subtotal) + "（含運）"
        : "作品 " + formatTWD(subtotal) + " + 運費 " + formatTWD(fee) + " = 總計 " + formatTWD(subtotal + fee);
  }
  if (cartForm) {
    cartForm.querySelectorAll('input[name="deliveryMethod"]').forEach(function (radio) {
      radio.addEventListener("change", syncCartMethod);
    });
    cartForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(cartForm);
      var method = fd.get("deliveryMethod");
      var store = "";
      if (method !== "郵局宅配") {
        store = fd.get("storeName") + (fd.get("storeCode") ? "（店號 " + fd.get("storeCode") + "）" : "");
      }
      var ids = cartWorks().filter(function (w) { return w.status === "available"; })
        .map(function (w) { return w.id; });
      var payload = {
        items: ids,
        buyerName: fd.get("buyerName"),
        phone: fd.get("phone"),
        email: fd.get("email"),
        deliveryMethod: method,
        address: method === "郵局宅配" ? fd.get("address") : "",
        store: store,
        note: fd.get("note") || ""
      };
      var submit = document.getElementById("cart-submit");
      var msg = document.getElementById("cart-msg");
      submit.disabled = true;
      submit.textContent = "處理中…";
      msg.textContent = "";
      function done(result) {
        if (result.ok) {
          ids.forEach(function (id) {
            var w = allWorks().filter(function (x) { return x.id === id; })[0];
            if (w) w.status = "reserved";
          });
          setCart(getCart().filter(function (id) { return ids.indexOf(id) < 0; }));
          cartForm.style.display = "none";
          document.getElementById("cart-items").innerHTML = "";
          document.getElementById("cart-note").textContent = "";
          msg.className = "order-msg ok";
          msg.textContent = "結帳完成，作品已為你保留。匯款資訊已寄到你的 email，請於 24 小時內匯款，匯完直接回覆那封 email 告訴我們帳號末五碼。逾期保留會自動釋出。";
        } else if (result.reason === "taken") {
          msg.className = "order-msg err";
          msg.textContent = "其中一件剛被別人保留了，購物車已更新，請確認後再結帳一次。";
          submit.disabled = false;
          submit.textContent = "確認結帳";
          refreshLive();
        } else {
          msg.className = "order-msg err";
          msg.textContent = "送出失敗，請檢查資料後再試一次，或私訊 IG @lefto.co。";
          submit.disabled = false;
          submit.textContent = "確認結帳";
        }
      }
      if (SHEET_API_URL) {
        fetch(SHEET_API_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain" },
          body: JSON.stringify(payload)
        }).then(function (r) { return r.json(); }).then(done)
          .catch(function () { done({ ok: false, reason: "network" }); });
      } else {
        // Backend not deployed yet: simulate so the flow can be reviewed.
        setTimeout(function () { done({ ok: true }); }, 600);
      }
    });
  }

  // ---- Order modal ----
  var modal = document.getElementById("order-modal");
  var orderForm = document.getElementById("order-form");
  var orderTitle = document.getElementById("order-title");
  var orderPrice = document.getElementById("order-price");
  var orderMsg = document.getElementById("order-msg");
  var orderSubmit = document.getElementById("order-submit");
  var orderingId = null;
  var orderingPrice = 0;

  // NT$1,000+ ships free; below that, postal NT$80 / store pickup NT$60.
  function shippingFee(price, method) {
    if (price >= 1000) return 0;
    return method === "郵局宅配" ? 80 : 60;
  }

  function openOrder(workId) {
    var w = allWorks().filter(function (x) { return x.id === workId; })[0];
    if (!w) return;
    orderingId = workId;
    orderingPrice = w.priceTWD || 0;
    orderTitle.textContent = (w.nameZh || w.name);
    orderPrice.textContent = formatTWD(w.priceTWD) + (w.priceTWD >= 1000 ? "（含運）" : "（運費另計）");
    orderMsg.textContent = "";
    orderMsg.className = "order-msg";
    orderForm.reset();
    syncMethod();
    orderForm.style.display = "";
    orderSubmit.disabled = false;
    orderSubmit.textContent = "確認保留";
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeOrder() {
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }

  if (modal && orderForm) {
    document.getElementById("order-close").addEventListener("click", closeOrder);
    modal.addEventListener("click", function (e) { if (e.target === modal) closeOrder(); });
  }

  // Delivery method: postal shows address, convenience store shows store fields.
  var fieldAddress = document.getElementById("field-address");
  var fieldStore = document.getElementById("field-store");
  var storeHint = document.getElementById("store-hint");
  function syncMethod() {
    if (!orderForm) return;
    var method = orderForm.querySelector('input[name="deliveryMethod"]:checked').value;
    var isStore = method !== "郵局宅配";
    fieldAddress.style.display = isStore ? "none" : "";
    fieldStore.style.display = isStore ? "" : "none";
    orderForm.querySelector('input[name="address"]').required = !isStore;
    orderForm.querySelector('input[name="storeName"]').required = isStore;
    if (method === "7-11取貨") {
      storeHint.innerHTML = '不知道門市名稱或店號？到 <a href="https://emap.pcsc.com.tw" target="_blank" rel="noopener">7-ELEVEN 電子地圖</a>查詢。取貨請填真實姓名，門市會核對證件。';
    } else if (method === "全家取貨") {
      storeHint.innerHTML = '不知道門市名稱或店號？到 <a href="https://www.family.com.tw/Marketing/Map" target="_blank" rel="noopener">全家店舖查詢</a>。取貨請填真實姓名，門市會核對證件。';
    }
    // Fee labels + total summary follow the piece price and chosen method.
    orderForm.querySelectorAll(".method-fee").forEach(function (span) {
      var fee = shippingFee(orderingPrice, span.dataset.method);
      span.textContent = fee === 0 ? "免運" : "+ " + formatTWD(fee);
    });
    var fee = shippingFee(orderingPrice, method);
    document.getElementById("order-summary").textContent =
      fee === 0
        ? "總計 " + formatTWD(orderingPrice) + "（含運）"
        : "作品 " + formatTWD(orderingPrice) + " + 運費 " + formatTWD(fee) + " = 總計 " + formatTWD(orderingPrice + fee);
  }
  if (orderForm) {
    orderForm.querySelectorAll('input[name="deliveryMethod"]').forEach(function (radio) {
      radio.addEventListener("change", syncMethod);
    });
    syncMethod();
    orderForm.addEventListener("submit", handleOrderSubmit);
  }

  function handleOrderSubmit(e) {
    e.preventDefault();
    var fd = new FormData(orderForm);
    var method = fd.get("deliveryMethod");
    var store = "";
    if (method !== "郵局宅配") {
      store = fd.get("storeName") + (fd.get("storeCode") ? "（店號 " + fd.get("storeCode") + "）" : "");
    }
    var payload = {
      workId: orderingId,
      buyerName: fd.get("buyerName"),
      phone: fd.get("phone"),
      email: fd.get("email"),
      deliveryMethod: method,
      address: method === "郵局宅配" ? fd.get("address") : "",
      store: store,
      note: fd.get("note") || ""
    };
    orderSubmit.disabled = true;
    orderSubmit.textContent = "處理中…";
    orderMsg.textContent = "";

    function done(result) {
      if (result.ok) {
        orderForm.style.display = "none";
        orderMsg.className = "order-msg ok";
        orderMsg.textContent = "已為你保留。匯款資訊已寄到你的 email，請於 24 小時內匯款並回覆末五碼，逾期保留會自動釋出。";
        // Reflect the reservation immediately.
        var w = allWorks().filter(function (x) { return x.id === orderingId; })[0];
        if (w) { w.status = "reserved"; renderWorks(currentLang); }
      } else if (result.reason === "taken") {
        orderMsg.className = "order-msg err";
        orderMsg.textContent = "這件剛被保留了，重新整理頁面看看其他作品。";
        orderSubmit.disabled = false;
        orderSubmit.textContent = "確認保留";
        refreshLive();
      } else {
        orderMsg.className = "order-msg err";
        orderMsg.textContent = "送出失敗，請檢查資料後再試一次，或私訊 IG @lefto.co。";
        orderSubmit.disabled = false;
        orderSubmit.textContent = "確認保留";
      }
    }

    if (demo || !SHEET_API_URL) {
      setTimeout(function () { done({ ok: true }); }, 600);
      return;
    }
    fetch(SHEET_API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.json(); })
      .then(done)
      .catch(function () { done({ ok: false, reason: "network" }); });
  }

  function refreshLive() {
    if (!SHEET_API_URL || demo) return;
    fetch(SHEET_API_URL)
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data && data.works) {
          liveWorks = data.works;
          renderWorks(currentLang);
        }
      })
      .catch(function () { /* keep static fallback */ });
  }

  // ---- Language ----
  function applyLang(lang, persist) {
    document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
    elements.forEach(function (el) {
      var text = el.getAttribute(lang === "zh" ? "data-zh" : "data-en");
      if (text !== null) el.textContent = text;
    });
    toggle.textContent = lang === "zh" ? "EN" : "中文";
    if (persist !== false) {
      try { localStorage.setItem("lefto-lang", lang); } catch (e) { /* private mode */ }
    }
    renderWorks(lang);
    renderProduct(lang);
    renderCart(lang);
  }

  function initialLang() {
    // Demo data is the Taiwan shop, so demo links always open in Chinese
    // without overwriting the visitor's saved language for the real site.
    if (demo) return "zh";
    try {
      var saved = localStorage.getItem("lefto-lang");
      if (saved === "zh" || saved === "en") return saved;
    } catch (e) { /* private mode */ }
    var nav = (navigator.language || "en").toLowerCase();
    return nav.indexOf("zh") === 0 ? "zh" : "en";
  }

  var current = initialLang();
  applyLang(current, !demo);
  refreshLive();
  toggle.addEventListener("click", function () {
    current = demo ? "zh" : (current === "zh" ? "en" : "zh");
    applyLang(current, !demo);
    document.querySelectorAll(".work-card").forEach(function (el) {
      el.classList.add("reveal", "visible");
    });
  });

  // Fade-in on scroll.
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".work-card, .drop-steps li, .story-inner, .drop-notify")
    .forEach(function (el) {
      el.classList.add("reveal");
      observer.observe(el);
    });

  // ---- Portal to the heart-person world ----
  var portal = document.getElementById("heart-portal");
  var portalCanvas = document.getElementById("portal-canvas");
  if (portal && portalCanvas && window.LeftoSprites) {
    var pg = portalCanvas.getContext("2d");
    (function drawPortal(t) {
      pg.clearRect(0, 0, 104, 128);
      // pixel door with a glowing other-world inside
      pg.fillStyle = "#0b0b1e";
      pg.fillRect(52, 8, 46, 112);
      pg.fillStyle = "#151532";
      pg.fillRect(58, 14, 34, 106);
      pg.fillStyle = "#f4f4ff";
      [[64, 26], [80, 40], [68, 58], [84, 78], [64, 96]].forEach(function (s, i) {
        if (Math.sin(t / 500 + i * 1.7) > -0.2) pg.fillRect(s[0], s[1], 3, 3);
      });
      pg.fillStyle = "#ffd21f";
      pg.fillRect(86, 20, 8, 8);
      // door frame
      pg.fillStyle = "#f5231a";
      pg.fillRect(52, 8, 46, 4);
      pg.fillRect(52, 8, 4, 112);
      pg.fillRect(94, 8, 4, 112);
      // ground shadow
      pg.fillStyle = "rgba(60,40,20,0.18)";
      pg.fillRect(6, 120, 92, 5);
      // heart person about to step in
      window.LeftoSprites.drawHeartPerson(pg, 34, 122, t);
      requestAnimationFrame(drawPortal);
    })(0);

    portal.addEventListener("click", function (e) {
      e.preventDefault();
      var warp = document.getElementById("warp-canvas");
      var wg = warp.getContext("2d");
      var cell = 28;
      warp.width = window.innerWidth;
      warp.height = window.innerHeight;
      var cols = Math.ceil(warp.width / cell), rows = Math.ceil(warp.height / cell);
      var blocks = [];
      for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) blocks.push([x, y]);
      blocks.sort(function () { return Math.random() - 0.5; });
      var i = 0, per = Math.ceil(blocks.length / 22);
      (function step() {
        for (var n = 0; n < per && i < blocks.length; n++, i++) {
          wg.fillStyle = ["#0b0b1e", "#151532", "#f5231a"][Math.floor(Math.random() * 3)];
          wg.fillRect(blocks[i][0] * cell, blocks[i][1] * cell, cell, cell);
        }
        if (i < blocks.length) requestAnimationFrame(step);
        else window.location.href = "heart.html";
      })();
    });
  }
})();
