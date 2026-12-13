// 作品資料 — 上架、改價、標售出都改這個檔案，不用動版面。
//
// status: "preview"（預覽）| "available"（可購買）| "sold"（已售出）
// market: "tw"（台灣，網站結帳 NT$）| "us"（美國，Etsy 結帳）| null（預覽，兩邊都顯示）
// 台灣件要填 priceTWD 和 paymentLink（Stripe Payment Link）；美國件填 etsyUrl。
// 一件作品只掛一個購買入口：在台灣的件 market 填 "tw"，在美國的填 "us"。

window.WORKS = [
  {
    id: "bowl-plate-set",
    name: "Bowl + Plate Set",
    nameZh: "",
    photo: "images/bowl-plate-set.jpg",
    alt: "Green glaze bowl and plate set",
    clay: "Brown stoneware",
    firing: "Cone 10, gas",
    dims: [
      ["Bowl", "H 1 7/8 in (4.8 cm) × Ø 4 1/8 in (10.5 cm)"],
      ["Plate", "H 1 in (2.5 cm) × Ø 6 7/8 in (17.5 cm)"]
    ],
    status: "preview",
    market: null,
    priceTWD: null,
    paymentLink: null,
    etsyUrl: null
  },
  {
    id: "plate",
    name: "Plate",
    nameZh: "",
    photo: "images/plate.jpg",
    alt: "Plate with crystalline turquoise glaze",
    clay: "Brown stoneware",
    firing: "Cone 10, gas",
    dims: [
      ["Plate", "Ø 8 in (20.3 cm) × H 1 1/2 in (3.8 cm)"]
    ],
    status: "preview",
    market: null,
    priceTWD: null,
    paymentLink: null,
    etsyUrl: null
  },
  {
    id: "heart-pitcher-cup-set",
    name: "Heart Pitcher & Cup Set",
    nameZh: "",
    photo: "images/heart-pitcher-cup-set.jpg",
    alt: "Heart pitcher and cup set in dark glaze",
    clay: "Brown stoneware",
    firing: "Cone 10, gas",
    dims: [
      ["Pitcher", "H 2 1/2 in (6.4 cm) × Ø 4 in (10.2 cm)"],
      ["Cup", "H 1 1/2 in (3.8 cm) × Ø 3 3/4 in (9.5 cm)"]
    ],
    status: "preview",
    market: null,
    priceTWD: null,
    paymentLink: null,
    etsyUrl: null
  }
];
