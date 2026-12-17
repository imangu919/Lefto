// Pixel characters from TAI's games, reused for the heart-person world.
// Each draw function takes a canvas 2d context; coordinates are in the
// original game units (heart person is ~115 tall, girl ~62, superman ~70 wide).
(function () {
  function makeR(g) {
    return function (x, y, w, h, color) {
      g.fillStyle = color;
      g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };
  }

  function drawHeartShape(g, cx, cy, color, u) {
    var R = makeR(g);
    R(cx - 3 * u, cy - 2 * u, 2 * u, 2 * u, color);
    R(cx + 1 * u, cy - 2 * u, 2 * u, 2 * u, color);
    R(cx - 3 * u, cy, 6 * u, 2 * u, color);
    R(cx - 2 * u, cy + 2 * u, 4 * u, u, color);
    R(cx - u, cy + 3 * u, 2 * u, u, color);
  }

  var HEART_HEAD = [
    ".XXXX...XXXX.",
    "XXXXX...XXXXX",
    "XXXXXXXXXXXXX",
    "XXXXXXXXXXXXX",
    "XXXXXXXXXXXXX",
    ".XXXXXXXXXXX.",
    ".XXXXXXXXXXX.",
    "..XXXXXXXXX..",
    "...XXXXXXX...",
    "....XXXXX....",
    ".....XXX.....",
    "......X......"
  ];

  function drawHeartPerson(g, cx, feetY, t) {
    var R = makeR(g);
    cx = Math.round(cx);
    var GRAY = "#8a8f96", GRAYD = "#6e7278", RED = "#f5231a";
    var hy = feetY - 88;
    var bobF = Math.round(Math.sin(t / 520) * 1);
    /* flower over his head */
    R(cx - 1, hy - 14 + bobF, 2, 14, "#3f9e4d");
    R(cx - 8, hy - 7 + bobF, 7, 3, "#3f9e4d");
    R(cx + 2, hy - 10 + bobF, 7, 3, "#3f9e4d");
    R(cx - 3, hy - 27 + bobF, 6, 6, "#e33224");
    R(cx - 10, hy - 20 + bobF, 6, 6, "#e33224");
    R(cx + 4, hy - 20 + bobF, 6, 6, "#e33224");
    R(cx - 7, hy - 13 + bobF, 6, 5, "#e33224");
    R(cx + 2, hy - 13 + bobF, 6, 5, "#e33224");
    R(cx - 3, hy - 21 + bobF, 6, 6, "#ffd21f");
    /* heart head */
    g.fillStyle = RED;
    for (var r = 0; r < HEART_HEAD.length; r++) {
      for (var c = 0; c < 13; c++) {
        if (HEART_HEAD[r][c] === "X") g.fillRect(cx - 26 + c * 4, hy + r * 4, 4, 4);
      }
    }
    R(cx - 18, hy + 6, 4, 4, "rgba(255,255,255,0.35)");
    R(cx - 14, hy + 10, 4, 4, "rgba(255,255,255,0.35)");
    R(cx - 14, hy + 19, 5, 6, "#1c1c1c");
    R(cx + 9, hy + 19, 5, 6, "#1c1c1c");
    R(cx - 4, hy + 24, 9, 4, "#f5a56b");
    R(cx - 3, hy + 28, 7, 3, "#f5a56b");
    /* grey arms, akimbo */
    R(cx - 20, feetY - 40, 6, 16, GRAY); R(cx - 20, feetY - 27, 10, 5, GRAY);
    R(cx + 14, feetY - 40, 6, 16, GRAY); R(cx + 10, feetY - 27, 10, 5, GRAY);
    /* white body, small red heart on chest */
    R(cx - 14, feetY - 42, 28, 30, GRAY);
    R(cx - 12, feetY - 40, 24, 26, "#fdfdf8");
    drawHeartShape(g, cx, feetY - 29, "#e33224", 2);
    /* grey legs + big feet */
    R(cx - 10, feetY - 14, 6, 11, GRAY);
    R(cx + 4, feetY - 14, 6, 11, GRAY);
    R(cx - 19, feetY - 4, 17, 4, GRAYD);
    R(cx + 2, feetY - 4, 17, 4, GRAYD);
  }

  function drawGirl(g, cx, feetY, phase, movingNow, faceDir) {
    var R = makeR(g);
    var bob = movingNow ? Math.round(Math.abs(Math.sin(phase)) * 1.6) : 0;
    var swing = movingNow ? Math.round(Math.sin(phase) * 3) : 0;
    var top = feetY - 44 - bob;
    var HAIR = "#26232b", FACE = "#fff6ec", BLUE = "#7fb2e5", HEART = "#f0568c",
        SKIRT = "#f6d94c", SHOE = "#e58bb1";
    g.save();
    g.translate(Math.round(cx), 0);
    if (faceDir < 0) g.scale(-1, 1);
    R(-5 + swing, top + 34, 4, 7, "#fdfdf6");
    R(2 - swing, top + 34, 4, 7, "#f0efe4");
    R(-6 + swing, top + 41, 7, 3, SHOE);
    R(1 - swing, top + 41, 7, 3, SHOE);
    R(-13, top + 16 - swing, 4, 6, BLUE);
    R(-13, top + 22 - swing, 3, 7, FACE);
    R(10, top + 16 + swing, 4, 6, BLUE);
    R(11, top + 22 + swing, 3, 7, FACE);
    R(-8, top + 26, 17, 3, SKIRT);
    R(-10, top + 29, 21, 3, SKIRT);
    R(-11, top + 32, 23, 3, SKIRT);
    R(-11, top + 34, 23, 1, "#d9b93a");
    R(-8, top + 15, 17, 11, BLUE);
    R(-8, top + 15, 17, 2, "#a8cbf2");
    R(-4, top + 19, 3, 2, HEART); R(2, top + 19, 3, 2, HEART);
    R(-4, top + 21, 9, 2, HEART);
    R(-2, top + 23, 5, 2, HEART);
    R(-1, top + 25, 3, 1, HEART);
    R(-6, top + 5, 13, 12, FACE);
    R(-7, top + 7, 15, 8, FACE);
    R(-7, top + 1, 15, 5, HAIR);
    R(-5, top, 11, 1, HAIR);
    R(-6, top + 6, 2, 2, HAIR); R(-2, top + 6, 2, 2, HAIR);
    R(2, top + 6, 2, 2, HAIR); R(5, top + 6, 2, 1, HAIR);
    R(-4, top + 10, 2, 3, HAIR);
    R(3, top + 10, 2, 3, HAIR);
    g.strokeStyle = HAIR; g.lineWidth = 0.8;
    g.beginPath(); g.arc(0, top + 11, 2.4, Math.PI * 0.18, Math.PI * 0.82); g.stroke();
    R(-7, top + 12, 2, 2, "rgba(240,86,140,0.45)");
    R(6, top + 12, 2, 2, "rgba(240,86,140,0.45)");
    /* red bow */
    R(-1, top - 3, 5, 4, "#e33224");
    R(5, top - 3, 5, 4, "#e33224");
    R(3, top - 2, 3, 2, "#b81f14");
    R(0, top - 4, 3, 2, "#f0564a");
    g.restore();
  }

  function drawSuperman(g, cx, cy, faceDir, t) {
    var R = makeR(g);
    g.save();
    g.translate(Math.round(cx), Math.round(cy));
    if (faceDir < 0) g.scale(-1, 1);
    var RED = "#e33224", BLUE = "#2e6db0", DK = "#26232b";
    var BROWN = "#8a5a34", BROWND = "#6f4525";
    var wave = Math.round(Math.sin(t / 280) * 1);
    R(-38, -13 + wave, 15, 4, BROWND);
    R(-34, -10 + wave, 23, 5, BROWN);
    R(-27, -6, 25, 5, BROWN);
    R(-19, -2 + wave, 19, 4, BROWND);
    R(-8, -11, 14, 9, BROWN);
    R(-26, 1, 13, 5, RED);
    R(-26, 8, 13, 5, RED);
    R(-32, 0, 6, 6, "#ffd21f");
    R(-32, 8, 6, 6, "#ffd21f");
    R(-14, -6, 26, 14, BLUE);
    R(-14, -6, 26, 3, "#4d94c6");
    drawHeartShape(g, 1, 1, "#f2261c", 2);
    R(10, 4, 15, 5, RED);
    R(24, 3, 6, 6, "#ffd21f");
    R(-3, 7, 12, 4, RED);
    R(13, -11, 19, 17, "#fff6ec");
    R(16, 6, 13, 3, "#fff6ec");
    for (var hc = 0; hc < 6; hc++) R(13 + hc * 3, -11, 3, 6, hc % 2 ? "#f4f4f4" : DK);
    R(15, -5, 3, 3, DK); R(21, -5, 3, 3, DK); R(27, -5, 3, 3, DK);
    R(13, -4, 19, 6, "#1c1c1c");
    R(17, -3, 4, 4, "#ffffff"); R(25, -3, 4, 4, "#ffffff");
    R(18, -2, 2, 2, "#1c1c1c"); R(26, -2, 2, 2, "#1c1c1c");
    R(30, 2, 2, 3, DK);
    g.fillStyle = "#1c1c1c";
    g.beginPath(); g.arc(23, 3, 6, 0, Math.PI); g.fill();
    R(18, 3, 11, 2, "#ffffff");
    R(20, 3, 1, 2, "#1c1c1c"); R(24, 3, 1, 2, "#1c1c1c"); R(27, 3, 1, 2, "#1c1c1c");
    var bobF2 = Math.round(Math.sin(t / 470) * 1);
    R(21, -21 + bobF2, 2, 10, "#3f9e4d");
    R(16, -16 + bobF2, 5, 3, "#3f9e4d"); R(23, -18 + bobF2, 5, 3, "#3f9e4d");
    R(20, -28 + bobF2, 5, 5, RED);
    R(15, -23 + bobF2, 5, 5, RED); R(24, -23 + bobF2, 5, 5, RED);
    R(17, -18 + bobF2, 4, 4, RED); R(23, -18 + bobF2, 4, 4, RED);
    R(20, -23 + bobF2, 5, 5, "#ffd21f");
    g.restore();
  }

  window.LeftoSprites = {
    drawHeartPerson: drawHeartPerson,
    drawGirl: drawGirl,
    drawSuperman: drawSuperman,
    drawHeartShape: drawHeartShape
  };
})();
