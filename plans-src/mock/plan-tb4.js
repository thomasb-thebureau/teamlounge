/* TB IV · 42 rue Notre-Dame des Victoires. Coordonnées = points de la page du plan archi (A3, 1/100). */
(function () {
  function X(a, b, c, d) { /* intersection des droites ab et cd */
    var x1 = a[0], y1 = a[1], x2 = b[0], y2 = b[1], x3 = c[0], y3 = c[1], x4 = d[0], y4 = d[1];
    var den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4), t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
    return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)];
  }
  function off(P, dx, dy) { return P.map(function (p) { return [p[0] + dx, p[1] + dy]; }); }
  /* aile ouest oblique : façade F, mur intérieur I, cloisons transversales */
  var F = [[267.5, 182.5], [105, 585]], I = [[442.5, 192.5], [287.5, 582.5]];
  var TOP = [[0, 188], [1, 188]], BOT = [[0, 579], [1, 579]];
  function band(a, b) { return [X(F[0], F[1], a[0], a[1]), X(I[0], I[1], a[0], a[1]), X(I[0], I[1], b[0], b[1]), X(F[0], F[1], b[0], b[1])]; }
  var P1 = [[255, 255], [407.5, 312.5]], P2 = [[222.5, 342.5], [365, 400]], P3 = [[182.5, 430], [305, 480]];
  var WEST = [TOP, P1, P2, P3, BOT];

  var OUT = [[268, 180], [606, 180], [606, 440], [832, 440], [832, 185], [1108, 195], [1080, 600], [100, 592]];
  var COUR = { x: 606, y: 180, w: 226, h: 260 };
  var common = [
    { kind: 'circ', poly: [[442, 270], [457, 270], [457, 500], [600, 500], [600, 580], [300, 580], [300, 420], [413, 280]] },
    { kind: 'circ', label: 'PALIER', x: 457, y: 272, w: 48, h: 108 },
    { kind: 'lift', label: 'ASC.', small: 1, x: 506, y: 286, w: 42, h: 46 },
    { kind: 'stair', label: 'ESCALIER', small: 1, vert: 1, x: 549, y: 272, w: 47, h: 110 },
    { kind: 'stair', x: 506, y: 334, w: 43, h: 48 },
    { kind: 'wc', label: 'WC', x: 345, y: 500, w: 102, h: 77 },
    { kind: 'wc', label: 'WC', x: 477, y: 500, w: 103, h: 77 },
    { kind: 'stair', label: 'ESCALIER', small: 1, x: 998, y: 200, w: 100, h: 112 },
    { kind: 'circ', label: 'PALIER', small: 1, x: 958, y: 312, w: 140, h: 40 },
    { kind: 'tis', label: 'TISANERIE', small: 1, vert: 1, x: 457, y: 385, w: 20, h: 75 }
  ];
  var R1rooms = [
    { ref: 'D101', poly: [[442, 188], [597, 188], [597, 270], [408, 280]] },
    { ref: 'D102', poly: band(WEST[0], WEST[1]) },
    { ref: 'D103', poly: band(WEST[1], WEST[2]) },
    { ref: 'D104', poly: band(WEST[2], WEST[3]) },
    { ref: 'D105', poly: band(WEST[3], WEST[4]) },
    { ref: 'D106', x: 477, y: 385, w: 128, h: 75 },
    { ref: 'D107', x: 655, y: 445, w: 90, h: 100 },
    { ref: 'D108', x: 745, y: 445, w: 92, h: 100 },
    { ref: 'D109', x: 840, y: 302, w: 78, h: 150 },
    { ref: 'D110', x: 838, y: 195, w: 157, h: 105 }
  ];
  var base = { box: [100, 180, 1108, 600], outline: OUT, courts: [COUR] };
  window.TB4R1F = Object.assign({}, base, {
    zones: common.concat([
      { kind: 'meet', label: 'SALLE 3', x: 960, y: 392, w: 112, h: 68 },
      { kind: 'booth', label: 'TEL. 2', small: 1, x: 884, y: 490, w: 35, h: 47 },
      { kind: 'booth', label: 'TEL. 1', small: 1, x: 884, y: 537, w: 35, h: 44 },
      { kind: 'meet', label: 'SALLE 4', x: 960, y: 500, w: 108, h: 80 }]),
    rooms: R1rooms
  });

  /* décale tout un étage (le plan archi de chaque niveau n'est pas cadré au même endroit) */
  function shiftObj(o, dx, dy) {
    var r = Object.assign({}, o);
    if (o.poly) r.poly = off(o.poly, dx, dy); else if (o.x != null) { r.x = o.x + dx; r.y = o.y + dy; }
    if (o.lp) r.lp = [o.lp[0] + dx, o.lp[1] + dy];
    return r;
  }
  function shiftFloor(P, dx, dy) {
    return Object.assign({}, P, {
      box: [P.box[0] + dx, P.box[1] + dy, P.box[2] + dx, P.box[3] + dy], outline: off(P.outline, dx, dy),
      courts: P.courts.map(function (c) { return shiftObj(c, dx, dy); }),
      zones: P.zones.map(function (c) { return shiftObj(c, dx, dy); }),
      rooms: P.rooms.map(function (c) { return shiftObj(c, dx, dy); })
    });
  }
  /* R+2 à R+4 : même enveloppe, à droite x11 en haut, x10 étroit, x09 grand bureau à la place des salles */
  function typical(n) {
    var p = 'D' + n;
    return Object.assign({}, base, {
      zones: common.concat([{ kind: 'booth', label: 'TEL. 2', small: 1, x: 847, y: 442, w: 64, h: 53 }, { kind: 'booth', label: 'TEL. 1', small: 1, x: 847, y: 495, w: 64, h: 50 }]),
      rooms: R1rooms.slice(0, 8).map(function (r) { return Object.assign({}, r, { ref: p + r.ref.slice(2) }); }).concat([
        { ref: p + '09', x: 952, y: 390, w: 125, h: 125 },
        { ref: p + '10', x: 842, y: 305, w: 78, h: 140 },
        { ref: p + '11', x: 842, y: 195, w: 153, h: 110 }])
    });
  }
  window.TB4R2F = shiftFloor(typical(2), 3, -10);
  window.TB4R3F = shiftFloor(typical(3), 15, -4);
  window.TB4R4F = shiftFloor(typical(4), -6, -8);

  /* R+5 : aile ouest D501 à D506, D507 plateau au sud de la cour, aile droite en terrasse */
  var R5 = Object.assign({}, base, {
    outline: [[268, 180], [606, 180], [606, 440], [836, 440], [836, 588], [100, 592]],
    courts: [COUR],
    zones: common.filter(function (z) { return !(z.kind === 'wc' && z.x > 400) && z.x < 900; }),
    rooms: R1rooms.slice(0, 6).map(function (r) { return Object.assign({}, r, { ref: 'D5' + r.ref.slice(2) }); }).concat([
      { ref: 'D507', x: 500, y: 462, w: 340, h: 116 }])
  });
  window.TB4R5F = shiftFloor(R5, 0, -40);

  /* R+6 : relevé sur le plan archi R+6 (coordonnées directes de la page) */
  window.TB4R6F = {
    box: [80, 140, 845, 562],
    outline: [[262, 147], [600, 147], [600, 435], [830, 435], [830, 552], [92, 555]],
    courts: [{ label: 'COUR', poly: [[600, 147], [830, 147], [830, 435], [555, 435], [555, 350], [600, 350]] }],
    zones: [
      { kind: 'circ', poly: [[445, 147], [450, 147], [450, 442], [580, 442], [580, 482], [340, 482], [340, 552], [283, 552], [320, 455], [410, 235]] },
      { kind: 'circ', x: 340, y: 482, w: 130, h: 70 },
      { kind: 'circ', x: 497, y: 235, w: 51, h: 115 },
      { kind: 'circ', label: 'PALIER', small: 1, vert: 1, x: 450, y: 235, w: 47, h: 115 },
      { kind: 'lift', label: 'ASC.', small: 1, x: 497, y: 270, w: 50, h: 45 },
      { kind: 'stair', label: 'ESCALIER', small: 1, vert: 1, x: 548, y: 150, w: 49, h: 197 },
      { kind: 'wc', label: 'WC', x: 470, y: 485, w: 90, h: 60 },
      { kind: 'tis', label: 'TISANERIE', small: 1, vert: 1, x: 432, y: 360, w: 18, h: 72 }],
    rooms: [
      { ref: 'D601', x: 450, y: 147, w: 98, h: 88 },
      { ref: 'D602', poly: [[262, 147], [445, 147], [395, 268], [233, 217]] },
      { ref: 'D603', poly: [[233, 217], [395, 268], [365, 352], [197, 302]] },
      { ref: 'D604', poly: [[197, 302], [365, 352], [322, 455], [155, 405]] },
      { ref: 'D605', poly: [[155, 405], [322, 455], [283, 554], [93, 554]] },
      { ref: 'D606', x: 450, y: 350, w: 105, h: 92 },
      { noLabel: 1, x: 580, y: 440, w: 247, h: 110 }]
  };

  /* RDC : accueil et lounge dans l'aile ouest, cour, salles de réunion à droite */
  window.TB4R0F = {
    box: [80, 172, 1085, 592],
    outline: [[245, 175], [635, 172], [805, 178], [1085, 185], [1060, 590], [80, 590]],
    courts: [{ label: 'COUR', x: 585, y: 176, w: 222, h: 250 }],
    zones: [
      { kind: 'acc', label: 'LE FLOOR', poly: [[245, 178], [400, 178], [400, 250], [265, 570], [86, 576]] },
      { kind: 'acc', label: 'ACCUEIL', x: 400, y: 250, w: 88, h: 130 },
      { kind: 'circ', label: 'LOCAL COURRIER', small: 1, x: 490, y: 250, w: 55, h: 35 },
      { kind: 'lift', label: 'ASC.', small: 1, x: 490, y: 302, w: 46, h: 42 },
      { kind: 'stair', label: 'ESCALIER', small: 1, x: 470, y: 348, w: 105, h: 72 },
      { kind: 'wc', label: 'WC', x: 420, y: 505, w: 190, h: 65 },
      { kind: 'stair', label: 'ESCALIER', small: 1, x: 930, y: 195, w: 145, h: 95 },
      { kind: 'circ', label: 'LOCAL', small: 1, x: 830, y: 295, w: 225, h: 60 },
      { kind: 'tis', label: 'KITCHEN', small: 1, x: 975, y: 352, w: 75, h: 26 },
      { kind: 'meet', label: 'SALLE 1', x: 835, y: 365, w: 110, h: 175 },
      { kind: 'meet', label: 'SALLE 2', x: 948, y: 390, w: 102, h: 180 }],
    rooms: [{ ref: 'D001', x: 670, y: 440, w: 160, h: 95 }, { ref: '', noLabel: 1, x: 820, y: 195, w: 108, h: 95 }]
  };
  window.TB4_HELP = { X: X, band: band, off: off, WEST: WEST, common: common, base: base, F: F, I: I, shiftFloor: shiftFloor, R1rooms: R1rooms };
})();
