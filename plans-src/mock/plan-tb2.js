/* TB II · 16 cours Albert 1er. Coordonnées = points de la page du plan archi (A3 portrait). */
(function () {
  /* angle arrondi sud-ouest */
  function arc(cx, cy, r, a0, a1, n) { var p = []; for (var i = 0; i <= n; i++) { var t = (a0 + (a1 - a0) * i / n) * Math.PI / 180; p.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } return p; }
  var CURVE = arc(300, 900, 160, 180, 90, 8);            /* de (140,900) à (300,1060) */
  var OUT = [[398, 88], [605, 88], [605, 492], [714, 496], [718, 1072]].concat(CURVE.slice().reverse().map(function (p) { return [p[0], p[1] + 10]; }).reverse().reverse()).concat([[138, 680], [398, 680]]);
  OUT = [[398, 88], [605, 88], [605, 492], [714, 496], [718, 1072], [300, 1072]].concat(arc(300, 912, 160, 90, 180, 8).slice(1)).concat([[138, 680], [398, 680]]);
  var core = [
    { kind: 'circ', poly: [[555, 205], [605, 205], [605, 640], [555, 640]] },
    { kind: 'stair', label: 'ESCALIER', small: 1, x: 540, y: 92, w: 64, h: 110 },
    { kind: 'oct', round: 1, x: 450, y: 640, w: 115, h: 92 },
    { kind: 'circ', label: 'PALIER', small: 1, x: 450, y: 732, w: 115, h: 40 },
    { kind: 'lift', label: 'ASC.', small: 1, x: 452, y: 774, w: 54, h: 42 },
    { kind: 'lift', label: 'ASC.', small: 1, x: 508, y: 774, w: 54, h: 42 },
    { kind: 'tis', label: 'TISANERIE', small: 1, x: 462, y: 818, w: 100, h: 22 },
    { kind: 'tis', label: 'TISANERIE', small: 1, x: 605, y: 575, w: 100, h: 55 },
    { kind: 'wc', label: 'SANITAIRES', small: 1, vert: 1, x: 605, y: 630, w: 100, h: 272 }
  ];
  var TERR = { kind: 'terr', label: 'TERRASSE', small: 1, vert: 1, x: 607, y: 90, w: 95, h: 400 };
  function north(n, cuts) {
    var r = [], y = [95].concat(cuts).concat([638]);
    for (var i = 0; i < 6; i++) r.push({ ref: 'B' + n + '0' + (i + 1), x: 405, y: y[i], w: 150, h: y[i + 1] - y[i] });
    return r;
  }
  var box = [138, 88, 718, 1072];
  /* R+1 : B101 à B106 au nord, B107 à B109 au sud-ouest, grand open space et salle au sud */
  window.TB2R1F = {
    box: box, outline: OUT, courts: [],
    zones: core.filter(function (z) { return !(z.kind === 'tis' && z.y === 818); }).concat([
      { kind: 'acc', label: 'ESPACE CO-RÉSIDENT', poly: [[140, 828], [388, 828], [388, 1072], [300, 1072]].concat(arc(300, 912, 160, 90, 180, 8).slice(1)) },
      { kind: 'tis', label: 'LOUNGE', small: 1, x: 388, y: 842, w: 217, h: 62 },
      { kind: 'circ', label: 'VIDE', small: 1, x: 388, y: 905, w: 174, h: 167 },
      { kind: 'meet', label: 'SALLE B110', x: 562, y: 905, w: 154, h: 167 }]),
    rooms: north(1, [195, 282, 370, 458, 545]).filter(function (r) { return !/B10[2-5]/.test(r.ref); }).concat([
      { ref: 'B102', label: 'B102 à B105', x: 405, y: 195, w: 150, h: 350 },
      { ref: 'B109', x: 148, y: 688, w: 114, h: 128 },
      { ref: 'B108', x: 262, y: 688, w: 86, h: 128 },
      { ref: 'B107', x: 348, y: 688, w: 102, h: 128 },
      { ref: 'B111', x: 605, y: 497, w: 100, h: 78 }])
  };
  /* R+2 à R+5 : rangée sud de 5 bureaux, x09 et x10 superposés à l'ouest */
  function typical(n) {
    var p = 'B' + n;
    var south = arc(300, 912, 160, 90, 180, 8).slice(1);
    return {
      box: box, outline: OUT, courts: [],
      zones: core.concat([
        { kind: 'circ', label: 'CIRCULATION', small: 1, x: 232, y: 818, w: 373, h: 87 },
        { kind: 'circ', x: 605, y: 902, w: 113, h: 3 }]),
      rooms: north(n, [190, 278, 365, 453, 542]).concat([
        { ref: p + '09', x: 148, y: 688, w: 84, h: 112 },
        { ref: p + '10', x: 148, y: 800, w: 84, h: 98 },
        { ref: p + '08', x: 232, y: 688, w: 118, h: 130 },
        { ref: p + '07', x: 350, y: 688, w: 100, h: 130 },
        { ref: p + '11', poly: [[148, 905], [300, 905], [300, 1072]].concat(south.filter(function (q) { return q[1] > 905; })) },
        { ref: p + '12', x: 300, y: 905, w: 98, h: 167 },
        { ref: p + '13', x: 398, y: 905, w: 97, h: 167 },
        { ref: p + '14', x: 495, y: 905, w: 95, h: 167 },
        { ref: p + '15', x: 590, y: 905, w: 128, h: 167 },
        { ref: p + '16', x: 605, y: 497, w: 100, h: 78 }])
    };
  }
  ['R0F','R1F'].forEach(function(k){});
  /* fusion de pièces voisines (bureaux décloisonnés) : boîte englobante, ou forme fournie */
  function merge(P, a, b, label, ref, poly) {
    var A = P.rooms.filter(function (r) { return r.ref === a; })[0], B = P.rooms.filter(function (r) { return r.ref === b; })[0];
    var m = { ref: ref || a, label: label };
    if (poly) m.poly = poly; else { var x0 = Math.min(A.x, B.x), y0 = Math.min(A.y, B.y); m.x = x0; m.y = y0; m.w = Math.max(A.x + A.w, B.x + B.w) - x0; m.h = Math.max(A.y + A.h, B.y + B.h) - y0; }
    P.rooms = P.rooms.filter(function (r) { return r !== A && r !== B; }).concat([m]);
    return P;
  }
  function cornerMerge(n) { /* x11 (angle arrondi) + x12 */
    return [[148, 905], [398, 905], [398, 1072], [300, 1072]].concat(arc(300, 912, 160, 90, 180, 8).slice(1).filter(function (q) { return q[1] > 905; }));
  }
  window.TB2R2F = typical(2); window.TB2R3F = typical(3); window.TB2R4F = typical(4); window.TB2R5F = typical(5);
  merge(TB2R2F, 'B209', 'B210', 'B209-B210', 'B209-B210'); merge(TB2R2F, 'B205', 'B206', 'B205-B206', 'B205-B206');
  merge(TB2R3F, 'B311', 'B312', 'B311-B312', 'B311', cornerMerge(3));
  merge(TB2R5F, 'B507', 'B508', 'B507-B508', 'B507-B508'); merge(TB2R5F, 'B505', 'B506', 'B505-B506', 'B505-B506');
  merge(TB2R5F, 'B514', 'B515', 'B514-B515', 'B514'); merge(TB2R5F, 'B511', 'B512', 'B511-B512', 'B511-B512', cornerMerge(5));
  /* RDC : salles de réunion et board au nord, B001 à B003, B004, accueil au sud, cour à l'ouest */
  window.TB2R0F = {
    box: [138, 60, 726, 1055],
    outline: [[400, 66], [712, 60], [726, 1052], [300, 1052]].concat(arc(300, 892, 160, 90, 180, 8).slice(1)).concat([[142, 655], [400, 655]]),
    courts: [{ label: 'COUR', x: 142, y: 365, w: 258, h: 290, open: 1 }],
    zones: [
      { kind: 'meet', label: 'RÉUNION 009', x: 412, y: 74, w: 134, h: 96 },
      { kind: 'meet', label: 'RÉUNION 008', x: 412, y: 170, w: 134, h: 75 },
      { kind: 'stair', label: 'ESCALIER', small: 1, x: 548, y: 74, w: 58, h: 132 },
      { kind: 'meet', label: 'BOARD 007', x: 612, y: 72, w: 94, h: 168 },
      { kind: 'meet', label: 'RÉUNION 006', small: 1, x: 607, y: 245, w: 96, h: 90 },
      { kind: 'meet', label: 'RÉUNION 005', small: 1, x: 607, y: 335, w: 96, h: 85 },
      { kind: 'circ', x: 565, y: 206, w: 42, h: 330 },
      { kind: 'lift', label: 'ASC.', small: 1, x: 650, y: 448, w: 55, h: 52 },
      { kind: 'tis', label: 'TISANERIE', x: 412, y: 540, w: 195, h: 70 },
      { kind: 'wc', label: 'WC', x: 612, y: 515, w: 95, h: 95 },
      { kind: 'wc', label: 'WC', x: 612, y: 610, w: 95, h: 90 },
      { kind: 'wc', label: 'SANIT.', small: 1, x: 615, y: 702, w: 95, h: 103 },
      { kind: 'oct', round: 1, x: 455, y: 615, w: 95, h: 88 },
      { kind: 'circ', label: 'LOCAL', small: 1, x: 520, y: 640, w: 50, h: 60 },
      { kind: 'booth', label: 'CABINE', small: 1, vert: 1, x: 410, y: 655, w: 40, h: 90 },
      { kind: 'circ', label: 'PALIER', small: 1, x: 450, y: 702, w: 120, h: 44 },
      { kind: 'lift', label: 'ASC.', small: 1, x: 452, y: 748, w: 38, h: 46 },
      { kind: 'lift', label: 'ASC.', small: 1, x: 492, y: 748, w: 38, h: 46 },
      { kind: 'lift', label: 'ASC.', small: 1, x: 532, y: 748, w: 38, h: 46 },
      { kind: 'acc', label: 'ACCUEIL', poly: [[150, 768], [400, 768], [400, 800], [612, 800], [612, 808], [712, 808], [720, 1048], [300, 1048]].concat(arc(300, 892, 156, 90, 180, 8).slice(1, 6)) }],
    rooms: [
      { ref: 'B001', x: 410, y: 245, w: 155, h: 95 },
      { ref: 'B002', x: 410, y: 340, w: 155, h: 85 },
      { ref: 'B003', x: 410, y: 425, w: 155, h: 112 },
      { ref: 'B004', x: 150, y: 665, w: 260, h: 102 }]
  };
  ['TB2R0F','TB2R1F','TB2R2F','TB2R3F','TB2R4F','TB2R5F'].forEach(function (k) { window[k].k = 1.45; });
})();

// pas de tisanerie près des ascenseurs, à aucun étage
['TB2R0F', 'TB2R1F', 'TB2R2F', 'TB2R3F', 'TB2R4F', 'TB2R5F'].forEach(function (k) {
  var P = window[k]; if (P) P.zones = P.zones.filter(function (z) { return !(z.kind === 'tis' && z.x === 462); });
});
