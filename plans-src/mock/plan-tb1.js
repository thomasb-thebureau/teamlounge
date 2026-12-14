/* TB I · 28 cours Albert 1er. Coordonnées = points de la page du plan archi (A3 paysage), cadre du R+1. */
(function () {
  function shift(P, dx, dy) {
    function o(a) { return a.map(function (p) { return [p[0] + dx, p[1] + dy]; }); }
    function s(z) { var r = Object.assign({}, z); if (z.poly) r.poly = o(z.poly); else if (z.x != null) { r.x = z.x + dx; r.y = z.y + dy; } return r; }
    return Object.assign({}, P, { box: [P.box[0] + dx, P.box[1] + dy, P.box[2] + dx, P.box[3] + dy], outline: o(P.outline),
      courts: P.courts.map(s), zones: P.zones.map(s), rooms: P.rooms.map(s) });
  }
  var OUT = [[57, 158], [415, 158], [415, 150], [1078, 150], [1078, 275], [1147, 608], [48, 608], [40, 505], [57, 500]];
  var EAST = [[915, 326], [1045, 316], [1076, 280], [1142, 602], [982, 604]];
  var common = [
    { kind: 'wc', label: 'WC', x: 225, y: 200, w: 92, h: 52 },
    { kind: 'wc', label: 'WC', x: 318, y: 200, w: 82, h: 52 },
    { kind: 'circ', label: 'PALIER', x: 190, y: 255, w: 72, h: 140 },
    { kind: 'circ', label: 'HALL', small: 1, x: 265, y: 255, w: 92, h: 138 },
    { kind: 'stair', label: 'ESC.', small: 1, x: 358, y: 285, w: 42, h: 62 },
    { kind: 'tis', label: 'TISANERIE', small: 1, x: 197, y: 424, w: 57, h: 22 },
    { kind: 'circ', x: 190, y: 417, w: 72, h: 189 },
    { kind: 'stair', label: 'ESCALIER', small: 1, x: 948, y: 155, w: 128, h: 74 },
    { kind: 'circ', label: 'PALIER', small: 1, x: 908, y: 230, w: 66, h: 80 },
    { kind: 'lift', label: 'ASC.', small: 1, x: 976, y: 232, w: 46, h: 42 }
  ];
  var TERR = { label: 'TERRASSE', open: 1, poly: [[405, 326], [915, 326], [982, 604], [372, 604], [372, 396]] };
  function west(n, top) {
    var p = 'A' + n, y = [160, 275, 383, 492, 606];
    return [{ ref: p + '07', x: 62, y: y[0], w: 126, h: y[1] - y[0] }, { ref: p + '06', x: 62, y: y[1], w: 126, h: y[2] - y[1] },
      { ref: p + '05', x: 62, y: y[2], w: 126, h: y[3] - y[2] }, { ref: p + '04', x: 62, y: y[3], w: 126, h: y[4] - y[3] },
      { ref: p + '01', x: 262, y: 398, w: 100, h: 56 }, { ref: p + '02', x: 262, y: 454, w: 100, h: 70 }, { ref: p + '03', x: 262, y: 524, w: 100, h: 82 }];
  }
  var box = [40, 150, 1147, 608];
  /* R+1 : bureaux ouest, open space central (réunions, tisanerie), terrasse, grand plateau est A110 */
  var R1 = { box: box, outline: OUT, courts: [TERR],
    zones: common.concat([
      { kind: 'circ', label: 'ESPACE COMMUN', small: 1, x: 400, y: 160, w: 508, h: 165 },
      { kind: 'wc', label: 'WC', small: 1, x: 440, y: 200, w: 80, h: 42 },
      { kind: 'tis', label: 'TISANERIE', small: 1, x: 440, y: 244, w: 80, h: 30 },
      { kind: 'meet', label: 'SALLE A108', small: 1, x: 695, y: 205, w: 80, h: 57 },
      { kind: 'meet', label: 'SALLE A109', small: 1, x: 695, y: 262, w: 80, h: 58 }]),
    rooms: west(1).concat([{ ref: 'A110', poly: EAST }])
  };
  /* R+2 à R+4 : rangée de 4 bureaux au nord, cabines et tisanerie, plateau est */
  function typical(n) {
    var p = 'A' + n;
    return { box: box, outline: OUT, courts: [TERR],
      zones: common.concat([
        { kind: 'circ', x: 400, y: 160, w: 508, h: 80 },
        { kind: 'circ', label: 'LOCAL', small: 1, vert: 1, x: 405, y: 256, w: 40, h: 72 },
        { kind: 'meet', label: 'SALLE ' + p + '08', small: 1, x: 445, y: 245, w: 85, h: 80 },
        { kind: 'booth', label: 'CABINE', small: 1, x: 580, y: 170, w: 75, h: 45 },
        { kind: 'tis', label: 'TISANERIE', small: 1, x: 685, y: 170, w: 75, h: 32 },
        { kind: 'booth', label: 'CABINE', small: 1, x: 790, y: 170, w: 75, h: 45 }]),
      rooms: west(n).concat([
        { ref: p + '09', x: 530, y: 241, w: 85, h: 85 }, { ref: p + '10', x: 615, y: 241, w: 85, h: 85 },
        { ref: p + '11', x: 700, y: 241, w: 85, h: 85 }, { ref: p + '12', x: 785, y: 241, w: 123, h: 85 },
        ].concat(n === 4 ? [
        /* A413 découpé en tête du plateau est (tracé de Thomas), le reste en co-résident */
        { ref: 'A413', poly: [[915, 326], [1045, 315], [1065, 389], [933, 405]] },
        { ref: 'CORES4', label: 'CO-RÉSIDENT', poly: [[933, 405], [1065, 389], [1098, 385], [1142, 602], [982, 604]] }]
        : [{ ref: p + '13', poly: EAST }]))
    };
  }
  window.TB1R1F = R1;
  window.TB1R2F = shift(typical(2), 0, 44);
  window.TB1R3F = shift(typical(3), 0, -2);
  window.TB1R4F = shift(typical(4), 0, -2);
  /* RDC : hall et ascenseurs, lounge et cuisine entre deux cours, plateau A000 à l'est */
  window.TB1R0F = { box: [40, 145, 1160, 606],
    outline: [[62, 155], [428, 155], [428, 145], [1090, 145], [1090, 270], [1160, 606], [52, 606], [62, 500]],
    courts: [{ label: 'COUR', open: 1, x: 380, y: 330, w: 75, h: 274 }, { label: 'COUR', open: 1, poly: [[790, 320], [925, 320], [980, 604], [790, 604]] }],
    zones: [
      { kind: 'acc', label: 'ENTRÉE', small: 1, vert: 1, x: 64, y: 160, w: 70, h: 440 },
      { kind: 'acc', label: 'HALL', x: 135, y: 205, w: 140, h: 240 },
      { kind: 'lift', label: 'ASC.', small: 1, x: 275, y: 245, w: 60, h: 52 },
      { kind: 'lift', label: 'ASC.', small: 1, x: 275, y: 300, w: 60, h: 52 },
      { kind: 'lift', label: 'ASC.', small: 1, x: 275, y: 355, w: 60, h: 52 },
      { kind: 'stair', label: 'ESC.', small: 1, x: 336, y: 280, w: 38, h: 125 },
      { kind: 'round', round: 1, x: 148, y: 478, w: 58, h: 58 },
      { kind: 'circ', label: 'PALIER', small: 1, x: 430, y: 150, w: 480, h: 50 },
      { kind: 'wc', label: 'WC', x: 410, y: 200, w: 135, h: 125 },
      { kind: 'meet', label: 'SALLE', x: 545, y: 200, w: 200, h: 130 },
      { kind: 'acc', label: 'THE CAFE', x: 455, y: 330, w: 335, h: 200 },
      { kind: 'tis', label: 'CUISINE', x: 580, y: 530, w: 210, h: 72 },
      { kind: 'stair', label: 'ESCALIER', small: 1, x: 910, y: 150, w: 120, h: 75 },
      { kind: 'circ', label: 'PALIER', small: 1, x: 870, y: 225, w: 115, h: 45 },
      { kind: 'lift', label: 'ASC.', small: 1, x: 988, y: 226, w: 46, h: 44 }],
    rooms: [{ ref: 'A001', x: 785, y: 200, w: 87, h: 130 }, { ref: 'A000', poly: [[930, 306], [1055, 306], [1090, 275], [1155, 602], [985, 604]] }]
  };
})();

// tisanerie gauche dessinée au premier plan (au-dessus du couloir)
['TB1R1F', 'TB1R2F', 'TB1R3F', 'TB1R4F'].forEach(function (k) {
  var P = window[k]; if (!P) return;
  var t = P.zones.filter(function (z) { return z.kind === 'tis' && z.x === 197; });
  P.zones = P.zones.filter(function (z) { return t.indexOf(z) < 0; }).concat(t);
});

// tisanerie gauche : toute la hauteur entre x01 et x03
['TB1R1F', 'TB1R2F', 'TB1R3F', 'TB1R4F'].forEach(function (k, i) {
  var P = window[k]; if (!P) return; var n = String(i + 1);
  var r1 = P.rooms.filter(function (r) { return r.ref === 'A' + n + '01'; })[0], r3 = P.rooms.filter(function (r) { return r.ref === 'A' + n + '03'; })[0];
  P.zones.forEach(function (z) { if (z.kind === 'tis' && z.x === 197) { z.y = r1.y; z.h = r3.y + r3.h - r1.y; z.vert = 1; } });
});
