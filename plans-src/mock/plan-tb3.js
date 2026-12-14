/* TB III · Monsigny. Coordonnées = rendu à 0,4 du plan archi A0 (cadre du R+2), décalage vertical par étage. */
(function () {
  function sh(o, dy) { var r = Object.assign({}, o); if (o.poly) r.poly = o.poly.map(function (p) { return [p[0], p[1] + dy]; }); else r.y = o.y + dy; return r; }
  function outline(dy, r1) {
    var p = [[727, 107], [1077, 137], [1040, 400], [1032, 705], [1047, 712], [690, 852], [230, 852], [230, 520]];
    p = p.concat(r1 ? [[557, 520], [697, 522], [700, 615], [712, 405]] : [[557, 520], [557, 705], [697, 705], [700, 615], [712, 405]]);
    return p.map(function (q) { return [q[0], q[1] + dy]; });
  }
  var COMMON = [
    { kind: 'circ', poly: [[730, 240], [1012, 240], [1012, 330], [925, 330], [917, 315], [712, 312]] },
    { kind: 'wc', label: 'WC', small: 1, x: 730, y: 241, w: 40, h: 29 },
    { kind: 'wc', label: 'WC', small: 1, x: 730, y: 271, w: 40, h: 37 },
    { kind: 'tis', label: 'TISANERIE', small: 1, x: 805, y: 255, w: 110, h: 18 },
    { kind: 'circ', label: 'PALIER', small: 1, x: 925, y: 282, w: 85, h: 40 },
    { kind: 'lift', label: 'ASC.', small: 1, x: 1012, y: 247, w: 40, h: 35 },
    { kind: 'lift', label: 'ASC.', small: 1, x: 1012, y: 285, w: 40, h: 35 },
    { kind: 'stair', oct: 1, x: 917, y: 322, w: 83, h: 88 },
    { kind: 'circ', x: 1002, y: 410, w: 30, h: 245 },
    { kind: 'stair', oct: 1, x: 882, y: 652, w: 65, h: 78 },
    { kind: 'circ', poly: [[697, 740], [1030, 712], [1047, 712], [690, 852], [680, 852], [680, 740]] },
    { kind: 'wc', label: 'WC', small: 1, x: 700, y: 765, w: 62, h: 60 },
    { kind: 'circ', label: 'PALIER', x: 555, y: 708, w: 125, h: 92 },
    { kind: 'lift', label: 'ASC.', small: 1, x: 560, y: 802, w: 37, h: 34 },
    { kind: 'wc', label: 'WC', small: 1, x: 602, y: 802, w: 76, h: 44 },
    { kind: 'stair', round: 1, x: 437, y: 737, w: 113, h: 108 },
    { kind: 'tis', label: 'TISANERIE', small: 1, x: 425, y: 652, w: 128, h: 58 }
  ];
  var COUR = { label: 'COUR', poly: [[712, 405], [908, 410], [902, 622], [700, 615]] };
  var PATIO = { label: 'PATIO', x: 365, y: 652, w: 60, h: 85 };
  var COURETTE = { label: 'COUR', x: 975, y: 682, w: 55, h: 38 };
  function floor(dy, rooms, extra, r1) {
    return { box: [230, 107 + dy, 1077, 852 + dy], outline: outline(dy, r1),
      courts: [COUR].map(function (c) { return sh(c, dy); }),
      zones: COMMON.map(function (z) { return sh(z, dy); }).concat(extra || []), rooms: rooms };
  }
  /* R+1 : C107 occupe toute l'aile est, escalier sous verrière entre les deux ailes */
  window.TB3R1F = floor(15, [
    { ref: 'C104', x: 732, y: 128, w: 73, h: 122 }, { ref: 'C105', x: 805, y: 135, w: 107, h: 115 }, { ref: 'C106', x: 912, y: 140, w: 150, h: 105 },
    { ref: 'C103', x: 720, y: 327, w: 80, h: 78 }, { ref: 'C102', x: 800, y: 330, w: 60, h: 80 }, { ref: 'C101', x: 860, y: 333, w: 55, h: 77 },
    { ref: 'C107', poly: [[917, 425], [1017, 425], [1012, 650], [905, 650]] },
    { ref: 'C109', x: 700, y: 637, w: 65, h: 108 }, { ref: 'C108', x: 765, y: 642, w: 115, h: 108 },
    { ref: 'C112', x: 240, y: 550, w: 165, h: 85 }, { ref: 'C111', x: 405, y: 550, w: 150, h: 60 }, { ref: 'C110', x: 445, y: 610, w: 110, h: 55 },
    { ref: 'C113', x: 240, y: 635, w: 115, h: 135 }, { ref: 'C114', x: 240, y: 770, w: 115, h: 90 }],
    [{ kind: 'booth', label: 'CABINE', small: 1, x: 915, y: 255, w: 45, h: 28 },
     { kind: 'circ', label: 'VIDE / VUE SUR LES TOITS', small: 1, x: 562, y: 540, w: 130, h: 180 },
     { kind: 'booth', label: 'CABINE', small: 1, x: 355, y: 805, w: 80, h: 50 }], true);
  /* R+2 : C214 en L, C213 */
  window.TB3R2F = floor(0, [
    { ref: 'C204', x: 732, y: 125, w: 90, h: 115 }, { ref: 'C205', x: 822, y: 127, w: 145, h: 123 }, { ref: 'C206', x: 967, y: 132, w: 95, h: 110 },
    { ref: 'C203', x: 712, y: 315, w: 78, h: 75 }, { ref: 'C202', x: 790, y: 317, w: 67, h: 78 }, { ref: 'C201', x: 857, y: 320, w: 55, h: 80 },
    { ref: 'C207', x: 920, y: 410, w: 85, h: 42 }, { ref: 'C208', x: 917, y: 452, w: 87, h: 68 }, { ref: 'C209', x: 910, y: 520, w: 92, h: 45 }, { ref: 'C210', x: 903, y: 565, w: 97, h: 88 },
    { ref: 'C212', x: 697, y: 620, w: 68, h: 110 }, { ref: 'C211', x: 765, y: 627, w: 117, h: 108 },
    { ref: 'C213', x: 397, y: 537, w: 153, h: 115 }, { ref: 'C214', poly: [[240, 537], [397, 537], [397, 652], [375, 652], [375, 620], [240, 620]], lp: [310, 580] },
    { ref: 'C215', x: 240, y: 620, w: 135, h: 137 }, { ref: 'C216', x: 240, y: 757, w: 125, h: 88 }],
    [{ kind: 'booth', label: 'CABINE', small: 1, x: 365, y: 795, w: 72, h: 50 }]);
  /* R+3 */
  window.TB3R3F = floor(3, [
    { ref: 'C304', x: 732, y: 122, w: 93, h: 123 }, { ref: 'C305', x: 825, y: 125, w: 87, h: 120 }, { ref: 'C306', x: 912, y: 130, w: 150, h: 112 },
    { ref: 'C303', x: 720, y: 317, w: 80, h: 78 }, { ref: 'C302', x: 800, y: 320, w: 70, h: 78 }, { ref: 'C301', x: 870, y: 322, w: 45, h: 78 },
    { ref: 'C307', poly: [[917, 413], [1017, 413], [1012, 642], [905, 642]] },
    { ref: 'C309', x: 697, y: 632, w: 68, h: 108 }, { ref: 'C308', label: 'C308 A+B', x: 765, y: 637, w: 117, h: 108 },
    { ref: 'C311', x: 240, y: 537, w: 165, h: 103 }, { ref: 'C310', x: 405, y: 537, w: 148, h: 113 },
    { ref: 'C312', x: 240, y: 640, w: 120, h: 120 }, { ref: 'C313', x: 240, y: 760, w: 120, h: 87 }],
    [{ kind: 'booth', label: 'CABINE', small: 1, x: 915, y: 245, w: 70, h: 20 }, { kind: 'booth', label: 'CABINE', small: 1, x: 362, y: 793, w: 74, h: 52 }]);
  /* R+4 : aile est découpée en C407 à C410 */
  window.TB3R4F = floor(20, [
    { ref: 'C404', x: 732, y: 145, w: 93, h: 112 }, { ref: 'C405', x: 825, y: 148, w: 87, h: 110 }, { ref: 'C406', x: 912, y: 152, w: 150, h: 102 },
    { ref: 'C403', x: 720, y: 335, w: 80, h: 78 }, { ref: 'C402', x: 800, y: 338, w: 60, h: 78 }, { ref: 'C401', x: 860, y: 340, w: 55, h: 78 },
    { ref: 'C407', x: 914, y: 432, w: 92, h: 43 }, { ref: 'C408', x: 911, y: 475, w: 94, h: 55 }, { ref: 'C409', x: 908, y: 530, w: 96, h: 60 }, { ref: 'C410', x: 904, y: 590, w: 99, h: 70 },
    { ref: 'C412', x: 697, y: 652, w: 68, h: 110 }, { ref: 'C411', x: 765, y: 657, w: 117, h: 108 },
    { ref: 'C414', x: 240, y: 557, w: 165, h: 93 }, { ref: 'C413', x: 405, y: 557, w: 148, h: 108 },
    { ref: 'C415', x: 240, y: 650, w: 120, h: 110 }, { ref: 'C416', x: 240, y: 760, w: 120, h: 105 }],
    [{ kind: 'booth', label: 'CABINE', small: 1, x: 915, y: 265, w: 70, h: 20 }, { kind: 'booth', label: 'CABINE', small: 1, x: 362, y: 737, w: 74, h: 28 }]);
  /* R+5 */
  window.TB3R5F = floor(13, [
    { ref: 'C504', x: 732, y: 140, w: 93, h: 112 }, { ref: 'C505', x: 825, y: 143, w: 87, h: 110 }, { ref: 'C506', x: 912, y: 147, w: 150, h: 102 },
    { ref: 'C503', x: 720, y: 325, w: 80, h: 80 }, { ref: 'C502', x: 800, y: 328, w: 70, h: 78 }, { ref: 'C501', x: 870, y: 330, w: 45, h: 78 },
    { ref: 'C507', poly: [[917, 420], [1017, 420], [1012, 650], [905, 650]] },
    { ref: 'C509', x: 697, y: 645, w: 68, h: 108 }, { ref: 'C508', x: 765, y: 650, w: 117, h: 108 },
    { ref: 'C511', x: 240, y: 550, w: 155, h: 90 }, { ref: 'C510', x: 395, y: 550, w: 158, h: 110 },
    { ref: 'C512', x: 240, y: 640, w: 120, h: 130 }, { ref: 'C513', x: 240, y: 770, w: 120, h: 90 }],
    [{ kind: 'booth', label: 'CABINE', small: 1, x: 915, y: 258, w: 70, h: 20 }, { kind: 'booth', label: 'CABINE', small: 1, x: 362, y: 728, w: 74, h: 28 }]);
  /* R+6 (plan au 1/75, cadre propre) : deux plateaux C601 au nord et C602 à l'ouest */
  window.TB3R6F = {
    box: [88, 110, 640, 598],
    outline: [[408, 110], [640, 128], [612, 515], [400, 598], [88, 598], [88, 375], [280, 375], [282, 455], [380, 455], [390, 285], [405, 285]],
    courts: [{ label: 'COUR', poly: [[405, 287], [540, 290], [538, 455], [385, 455]] }],
    zones: [
      { kind: 'booth', label: 'CABINE', small: 1, x: 542, y: 196, w: 46, h: 18 },
      { kind: 'circ', label: 'PALIER', small: 1, x: 542, y: 214, w: 46, h: 30 },
      { kind: 'lift', label: 'ASC.', small: 1, x: 590, y: 196, w: 33, h: 22 },
      { kind: 'lift', label: 'ASC.', small: 1, x: 590, y: 220, w: 33, h: 22 },
      { kind: 'stair', oct: 1, x: 542, y: 245, w: 58, h: 55 },
      { kind: 'tis', label: 'TISANERIE', small: 1, vert: 1, poly: [[540, 300], [616, 300], [610, 462], [538, 462]] },
      { kind: 'meet', label: 'RÉUNION', small: 1, x: 385, y: 460, w: 118, h: 55 },
      { kind: 'stair', oct: 1, x: 508, y: 463, w: 52, h: 45 },
      { kind: 'booth', label: 'CABINE', small: 1, x: 562, y: 470, w: 42, h: 22 },
      { kind: 'wc', label: 'WC', small: 1, x: 385, y: 520, w: 48, h: 58 },
      { kind: 'circ', label: 'LOCAL', small: 1, x: 440, y: 538, w: 60, h: 38 },
      { kind: 'wc', label: 'WC', small: 1, x: 330, y: 520, w: 50, h: 70 },
      { kind: 'stair', round: 1, x: 215, y: 520, w: 75, h: 75 },
      { kind: 'tis', label: 'TISANERIE', small: 1, x: 98, y: 555, w: 55, h: 30 },
      { kind: 'booth', label: 'CABINE', small: 1, x: 153, y: 555, w: 50, h: 35 }],
    rooms: [
      { ref: 'C601', poly: [[410, 115], [636, 132], [632, 195], [540, 195], [540, 285], [410, 283]], lp: [475, 205] },
      { ref: 'C602', x: 95, y: 382, w: 182, h: 170 }]
  };
})();
