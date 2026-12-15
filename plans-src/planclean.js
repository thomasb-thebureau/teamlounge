/* Plan d'étage « maquette » (charte The Bureau) : SVG épuré, mobilier, bureau(x) proposé(s) en or,
   cadrage automatique sur la sélection et vignette de l'étage complet.
   planClean(P, { sel:[refs], status: ref => 'immediate'|'occupied'|..., info: ref => {cap, m2}, rot:bool, inset:true, title }) */
(function (G) {
  var DARK = '#1E4035', GOLD = '#B09438', GOLD_D = '#8A6A18';
  function rect(o) { return o.poly ? o.poly : [[o.x, o.y], [o.x + o.w, o.y], [o.x + o.w, o.y + o.h], [o.x, o.y + o.h]]; }
  function ext(p) { var xs = p.map(function (q) { return q[0]; }), ys = p.map(function (q) { return q[1]; }); return [Math.min.apply(0, xs), Math.min.apply(0, ys), Math.max.apply(0, xs), Math.max.apply(0, ys)]; }
  function area(p) { var a = 0; for (var i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j][0] + p[i][0]) * (p[j][1] - p[i][1]); return Math.abs(a / 2); }
  function inside(x, y, p) { var c = false; for (var i = 0, j = p.length - 1; i < p.length; j = i++) { var xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c; } return c; }
  function cen(p) { var a = 0, cx = 0, cy = 0, n = p.length; for (var i = 0; i < n; i++) { var x0 = p[i][0], y0 = p[i][1], x1 = p[(i + 1) % n][0], y1 = p[(i + 1) % n][1], f = x0 * y1 - x1 * y0; a += f; cx += (x0 + x1) * f; cy += (y0 + y1) * f; } a /= 2; return Math.abs(a) < 1 ? p[0] : [cx / (6 * a), cy / (6 * a)]; }
  function path(p) { return 'M' + p.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z'; }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  /* quart de tour (TB II portrait → paysage) : on transforme la géométrie, le texte reste droit */
  function rotate(P) {
    var b = P.box, f = function (q) { return [b[3] - q[1], q[0] - b[0]]; };
    var mp = function (o) { var r = Object.assign({}, o); r.poly = rect(o).map(f); delete r.x; delete r.y; delete r.w; delete r.h; if (o.vert) r.vert = 0; if (o.lp) r.lp = f(o.lp); return r; };
    return { box: [0, 0, b[3] - b[1], b[2] - b[0]], outline: P.outline.map(f), courts: (P.courts || []).map(mp), zones: (P.zones || []).map(function (z) { var r = mp(z); if (z.round || z.oct) { r.round = z.round; r.oct = z.oct; } return r; }), rooms: P.rooms.map(mp) };
  }

  /* postes : bureau + chaise, nombre = capacité, taille d'après la surface */
  function desks(p, n, m2, top, sc) {
    if (!n) return [];
    var e = ext(p), X0 = e[0], X1 = e[2], Y0 = e[1] + top, Y1 = e[3], mpu = m2 ? Math.sqrt(m2 / area(p)) : 0.06;
    for (var f = 1; f >= 0.45; f -= 0.05) {
      var dw = 1.25 / mpu * f, dd = 0.62 / mpu * f, mw = 1.5 / mpu * f, mh = 1.7 / mpu * f;
      var cols = Math.floor((X1 - X0 - 6 * sc) / mw), rows = Math.floor((Y1 - Y0 - 4 * sc) / mh);
      if (cols < 1 || rows < 1) continue;
      var ox = X0 + (X1 - X0 - cols * mw) / 2, oy = Y0 + (Y1 - Y0 - rows * mh) / 2, out = [];
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
        var x = ox + c * mw + (mw - dw) / 2, y = oy + r * mh + 0.1 * mh, cr = Math.min(dd * 0.32, 4.2 * sc), cx = x + dw / 2, cy = y + dd + cr * 1.7;
        if ([[x, y], [x + dw, y], [x, y + dd], [x + dw, y + dd], [cx, cy + cr]].every(function (q) { return inside(q[0], q[1], p); })) out.push({ x: x, y: y, w: dw, h: dd, cx: cx, cy: cy, cr: cr });
      }
      if (out.length >= n || f <= 0.5) {
        var mx = (X0 + X1) / 2, my = (Y0 + Y1) / 2;
        return out.sort(function (a, b) { return Math.hypot(a.cx - mx, a.cy - my) - Math.hypot(b.cx - mx, b.cy - my); }).slice(0, n);
      }
    }
    return [];
  }

  /* zoom « aile » : pièces voisines de la sélection, cadrage aligné sur leurs murs */
  function zoomVB(P, sp, ar, fit) {
    var b = P.box, BW = b[2] - b[0], BH = b[3] - b[1], e = ext(sp), pad = Math.max(BW, BH) * .17, tol = Math.max(BW, BH) * .04;
    var W = [e[0] - pad, e[1] - pad, e[2] + pad, e[3] + pad], u = e.slice();
    P.rooms.concat((P.zones || []).filter(function (z) { return z.kind !== 'terr' && z.kind !== 'circ'; })).forEach(function (r) { var p = rect(r), q = ext(p);
      if (q[0] > W[0] - tol && q[2] < W[2] + tol && q[1] > W[1] - tol && q[3] < W[3] + tol) { u[0] = Math.min(u[0], q[0]); u[1] = Math.min(u[1], q[1]); u[2] = Math.max(u[2], q[2]); u[3] = Math.max(u[3], q[3]); } });
    u = [Math.max(u[0], b[0]), Math.max(u[1], b[1]), Math.min(u[2], b[2]), Math.min(u[3], b[3])];
    var m = Math.max(BW, BH) * .03, w = u[2] - u[0] + 2 * m, h = u[3] - u[1] + 2 * m;
    w = Math.max(w, BW * .4); h = Math.max(h, BH * .4);
    if (w / h < ar) w = h * ar; else h = w / ar;
    var cx = (u[0] + u[2]) / 2, cy = (u[1] + u[3]) / 2;
    var x = Math.max(b[0] - m, Math.min(cx - w / 2, b[2] + m - w)), y = Math.max(b[1] - m, Math.min(cy - h / 2, b[3] + m - h));
    if (w > BW + 2 * m) x = cx - w / 2; if (h > BH + 2 * m) y = cy - h / 2;
    if (fit) { if (h > BH + 2 * m) { h = BH + 2 * m; y = b[1] - m; } if (w > BW + 2 * m) { w = BW + 2 * m; x = b[0] - m; } }
    return [x, y, w, h];
  }
  G.planZoomRect = function (P0, sel, rot, ar) { var P = rot ? rotate(P0) : P0, sp = [].concat.apply([], P.rooms.filter(function (r) { return sel.indexOf(r.ref) >= 0; }).map(rect)); return zoomVB(P, sp, ar || 1.3); };
  /* fenêtres : sur les murs de façade qui bordent un bureau ou une salle */
  function windows(P, k) {
    var g = '', o = P.outline, sp = 46 * k, L = 20 * k;
    var spaces = P.rooms.map(rect).concat((P.zones || []).filter(function (z) { return z.kind === 'meet'; }).map(rect));
    var inCourt = function (x, y) { return (P.courts || []).some(function (c) { return inside(x, y, rect(c)); }); };
    for (var i = 0; i < o.length; i++) {
      var a = o[i], c = o[(i + 1) % o.length], dx = c[0] - a[0], dy = c[1] - a[1], len = Math.hypot(dx, dy); if (len < L * 1.6) continue;
      var ux = dx / len, uy = dy / len, nx = -uy, ny = ux, n = Math.floor((len - 10 * k) / sp);
      if (!inside(a[0] + dx / 2 + nx * 6 * k, a[1] + dy / 2 + ny * 6 * k, o)) { nx = -nx; ny = -ny; }
      for (var j = 0; j < n; j++) { var t = (len - n * sp) / 2 + sp * (j + .5), px = a[0] + ux * t, py = a[1] + uy * t, qx = px + nx * 9 * k, qy = py + ny * 9 * k;
        if (inCourt(qx, qy) || !spaces.some(function (p) { return inside(qx, qy, p); })) continue;
        g += '<line x1="' + (px - ux * L / 2) + '" y1="' + (py - uy * L / 2) + '" x2="' + (px + ux * L / 2) + '" y2="' + (py + uy * L / 2) + '" stroke="#B7CDD6" stroke-width="' + 5.2 * k + '"/>'; }
    }
    return g;
  }


  /* façade la mieux couverte par un groupe de bureaux (rue d'après les descriptions) */
  function facade(P, k, refs) {
    var o = P.outline, ps = P.rooms.filter(function (r) { return refs.indexOf(r.ref) >= 0; }).map(rect), best = null;
    if (!ps.length) return null;
    for (var i = 0; i < o.length; i++) {
      var a = o[i], c = o[(i + 1) % o.length], dx = c[0] - a[0], dy = c[1] - a[1], len = Math.hypot(dx, dy); if (len < 30 * k) continue;
      var ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      if (!inside(a[0] + dx / 2 + nx * 6 * k, a[1] + dy / 2 + ny * 6 * k, o)) { nx = -nx; ny = -ny; }
      var hit = [];
      for (var t = .05; t < 1; t += .05) { var px = a[0] + dx * t + nx * 9 * k, py = a[1] + dy * t + ny * 9 * k; if (ps.some(function (p) { return inside(px, py, p); })) hit.push(t); }
      var cov = hit.length * .05 * len;
      if (cov > 0 && (!best || cov > best.cov)) best = { a: a, dx: dx, dy: dy, len: len, ux: ux, uy: uy, nx: -nx, ny: -ny, cov: cov, t0: hit[0], t1: hit[hit.length - 1] };
    }
    return best; /* nx, ny : normale vers l'extérieur */
  }
  function streetLabel(F, k, name, vb) {
    var x0 = vb[0], y0 = vb[1], x1 = vb[0] + vb[2], y1 = vb[1] + vb[3], ts = [];
    for (var t = 0; t <= 1; t += .02) { var px = F.a[0] + F.dx * t, py = F.a[1] + F.dy * t; if (px > x0 + 30 * k && px < x1 - 30 * k && py > y0 + 14 * k && py < y1 - 14 * k) ts.push(t); }
    if (!ts.length) return '';
    var lo = Math.max(ts[0], F.t0 - .1), hi = Math.min(ts[ts.length - 1], F.t1 + .1); if (hi < lo) { lo = ts[0]; hi = ts[ts.length - 1]; }
    var t = (lo + hi) / 2, fs = 7.6 * k, off = 13 * k, px = F.a[0] + F.dx * t + F.nx * off, py = F.a[1] + F.dy * t + F.ny * off;
    if (px < x0 + 4 * k || px > x1 - 4 * k || py < y0 + fs || py > y1 - 4 * k) return '';
    var ang = Math.atan2(F.dy, F.dx) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang <= -90) ang += 180;
    var room = (hi - lo) * F.len, txt = name.toUpperCase(), fit = Math.min(fs, room * .95 / (txt.length * .78));
    return '<text transform="translate(' + px.toFixed(1) + ' ' + py.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')" text-anchor="middle" dominant-baseline="middle" font-size="' + fit + '" font-weight="700" letter-spacing="' + 1.6 * k + '" fill="#8A8275">' + esc(txt) + '</text>';
  }
  /* échelle (d'après les surfaces) + nord (d'après la façade plein Sud) */
  function mpuOf(P, inf) {
    var v = P.rooms.map(function (r) { var I = inf(r.ref) || {}; return I.m2 ? Math.sqrt(I.m2 / area(rect(r))) : 0; }).filter(function (x) { return x > 0; }).sort(function (a, b) { return a - b; });
    return v.length ? v[Math.floor(v.length / 2)] : 0;
  }
  function cartouche(P, k, vb, mpu, north) {
    var M = 5; if (mpu) { var tg = vb[2] * .11 * mpu; M = [1, 2, 5, 10, 20].reduce(function (a, b) { return Math.abs(b - tg) < Math.abs(a - tg) ? b : a; }); } var L = mpu ? M / mpu : 0, cw = Math.max(L, 0) + (north ? 34 * k : 0) + 8 * k, ch = 30 * k, g = '';
    if (!L && !north) return '';
    var cs = [[vb[0] + vb[2] - cw - 8 * k, vb[1] + vb[3] - ch - 6 * k], [vb[0] + 8 * k, vb[1] + vb[3] - ch - 6 * k], [vb[0] + vb[2] - cw - 8 * k, vb[1] + 6 * k], [vb[0] + 8 * k, vb[1] + 6 * k]];
    var outA = function (c) { var n = 0; for (var i = 0; i <= 6; i++) for (var j = 0; j <= 3; j++) if (!inside(c[0] + cw * i / 6, c[1] + ch * j / 3, P.outline)) n++; return n; };
    cs.sort(function (a, b) { return outA(b) - outA(a); });
    var x = cs[0][0], y = cs[0][1], cx = x + 4 * k;
    if (L) { var by = y + ch - 9 * k;
      g += '<rect x="' + cx + '" y="' + (by - 3 * k) + '" width="' + L / 2 + '" height="' + 3 * k + '" fill="#4A463E"/><rect x="' + (cx + L / 2) + '" y="' + (by - 3 * k) + '" width="' + L / 2 + '" height="' + 3 * k + '" fill="#fff" stroke="#4A463E" stroke-width="' + .7 * k + '"/>'
        + '<text x="' + cx + '" y="' + (by + 7 * k) + '" font-size="' + 6 * k + '" font-weight="600" fill="#6E685C">0</text><text x="' + (cx + L) + '" y="' + (by + 7 * k) + '" text-anchor="end" font-size="' + 6 * k + '" font-weight="600" fill="#6E685C">' + M + ' m</text>';
      cx += L + 12 * k; }
    if (north) { var r = 11 * k, ox = cx + r, oy = y + ch / 2, a = Math.atan2(north[1], north[0]), c = Math.cos(a), s = Math.sin(a), px = -s, py = c;
      g += '<circle cx="' + ox + '" cy="' + oy + '" r="' + r + '" fill="#fff" stroke="#CFC6B2" stroke-width="' + .8 * k + '"/>'
        + '<path d="M' + (ox + c * r * .82) + ' ' + (oy + s * r * .82) + 'L' + (ox + px * r * .3) + ' ' + (oy + py * r * .3) + 'L' + (ox - px * r * .3) + ' ' + (oy - py * r * .3) + 'Z" fill="' + GOLD + '"/>'
        + '<path d="M' + (ox - c * r * .82) + ' ' + (oy - s * r * .82) + 'L' + (ox + px * r * .3) + ' ' + (oy + py * r * .3) + 'L' + (ox - px * r * .3) + ' ' + (oy - py * r * .3) + 'Z" fill="#D9D3C4"/>'
        + '<text x="' + (ox + c * (r + 6 * k)) + '" y="' + (oy + s * (r + 6 * k)) + '" text-anchor="middle" dominant-baseline="middle" font-size="' + 6.5 * k + '" font-weight="800" fill="' + GOLD_D + '">N</text>'; }
    return g;
  }
  /* pictogrammes : ascenseur, tisanerie */
  function picto(kind, x, y, k) {
    var r = 6.5 * k;
    if (kind === 'lift') return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff" stroke="#A39D90" stroke-width="' + .7 * k + '"/><path d="M' + (x - 2.6 * k) + ' ' + (y - .8 * k) + 'L' + x + ' ' + (y - 3.8 * k) + 'L' + (x + 2.6 * k) + ' ' + (y - .8 * k) + 'ZM' + (x - 2.6 * k) + ' ' + (y + .8 * k) + 'L' + x + ' ' + (y + 3.8 * k) + 'L' + (x + 2.6 * k) + ' ' + (y + .8 * k) + 'Z" fill="#6E685C"/>';
    if (kind === 'tis') return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff" stroke="#C9B88A" stroke-width="' + .7 * k + '"/><path d="M' + (x - 3 * k) + ' ' + (y - 2.2 * k) + 'h' + 4.6 * k + 'v' + 3 * k + 'a' + 2.3 * k + ' ' + 2.3 * k + ' 0 0 1 -' + 4.6 * k + ' 0z" fill="' + GOLD + '"/><path d="M' + (x + 1.6 * k) + ' ' + (y - 1.2 * k) + 'a' + 1.4 * k + ' ' + 1.4 * k + ' 0 0 1 0 ' + 2.8 * k + '" fill="none" stroke="' + GOLD + '" stroke-width="' + .8 * k + '"/><line x1="' + (x - 3.6 * k) + '" y1="' + (y + 3.6 * k) + '" x2="' + (x + 2.2 * k) + '" y2="' + (y + 3.6 * k) + '" stroke="' + GOLD + '" stroke-width="' + .8 * k + '"/>';
    return '';
  }

  var UID = 0;
  /* portes : sur le mur du bureau qui donne sur une circulation (couloir, palier), arc en pointillés + battant */
  function doors(P, k) {
    var g = '', dw = 13 * k, rooms = P.rooms.map(rect), Z = P.zones || [];
    var free = function (x, y) {
      if (!inside(x, y, P.outline)) return false;
      if (rooms.some(function (p) { return inside(x, y, p); })) return false;
      if ((P.courts || []).some(function (c) { return inside(x, y, rect(c)); })) return false;
      return !Z.some(function (z) { return z.kind !== 'circ' && z.kind !== 'acc' && inside(x, y, rect(z)); });
    };
    P.rooms.forEach(function (r) {
      if (r.noLabel) return;
      var p = rect(r), best = null;
      for (var i = 0; i < p.length; i++) {
        var a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < dw * 2.2) continue;
        var ux = dx / L, uy = dy / L, nx = -uy, ny = ux, mx = a[0] + dx / 2, my = a[1] + dy / 2;
        if (inside(mx + nx * 3 * k, my + ny * 3 * k, p)) { nx = -nx; ny = -ny; }
        var ok = [0.15, 0.3, 0.5].filter(function (t) { return free(a[0] + dx * t + nx * 8 * k, a[1] + dy * t + ny * 8 * k); }).length;
        if (ok >= 2 && (!best || L > best.L)) best = { a: a, ux: ux, uy: uy, nx: nx, ny: ny, L: L };
      }
      if (!best) return;
      var B = best, t0 = Math.min(B.L * .12, 10 * k), hx = B.a[0] + B.ux * t0, hy = B.a[1] + B.uy * t0, pts = [];
      for (var q = 0; q <= 12; q++) { var th = q / 12 * Math.PI / 2, cx = Math.cos(th), sx = Math.sin(th); pts.push((hx + dw * (cx * B.ux - sx * B.nx)).toFixed(1) + ' ' + (hy + dw * (cx * B.uy - sx * B.ny)).toFixed(1)); }
      g += '<line x1="' + hx + '" y1="' + hy + '" x2="' + (hx + B.ux * dw) + '" y2="' + (hy + B.uy * dw) + '" stroke="#FFFFFF" stroke-width="' + 3.4 * k + '"/>'
        + '<path d="M' + pts.join('L') + '" fill="none" stroke="#7A7466" stroke-width="' + .8 * k + '" stroke-dasharray="' + 2 * k + ' ' + 1.6 * k + '"/>'
        + '<line x1="' + hx + '" y1="' + hy + '" x2="' + (hx - B.nx * dw) + '" y2="' + (hy - B.ny * dw) + '" stroke="#4A463E" stroke-width="' + 1.1 * k + '"/>';
    });
    return g;
  }
  function planClean(P0, o) {
    o = o || {}; var U = 'p' + (++UID) + '_';
    var P = o.rot ? rotate(P0) : P0, sel = o.sel || [], st = o.status || function () { return 'occupied'; }, inf = o.info || function () { return null; };
    var b = P.box, BW = b[2] - b[0], BH = b[3] - b[1];
    /* cadrage : autour de la sélection, élargi ; étage entier si la sélection couvre déjà l'essentiel */
    var sp = [].concat.apply([], P.rooms.filter(function (r) { return sel.indexOf(r.ref) >= 0; }).map(rect));
    var vb = [b[0], b[1], BW, BH];
    if (sp.length && o.zoom) vb = zoomVB(P, sp, o.aspect || 1.3, o.fit);
    else if (sp.length && o.crop !== false) {
      var e = ext(sp), cx = (e[0] + e[2]) / 2, cy = (e[1] + e[3]) / 2;
      var w = Math.max((e[2] - e[0]) * 2.6, BW * 0.42), h = Math.max((e[3] - e[1]) * 2.4, BH * 0.5);
      var ar = o.aspect || 1.55; if (w / h < ar) w = h * ar; else h = w / ar;
      if (w < BW * 0.82 || h < BH * 0.82) { w = Math.min(w, BW + 60); h = Math.min(h, BH + 60);
        vb = [Math.max(b[0] - 30, Math.min(cx - w / 2, b[2] + 30 - w)), Math.max(b[1] - 30, Math.min(cy - h / 2, b[3] + 30 - h)), w, h]; }
    }
    if (vb[2] === BW) { var pad = BW * 0.04; vb = [b[0] - pad, b[1] - pad, BW + 2 * pad, BH + 2 * pad]; }
    var sc = vb[2] / (o.zoom ? 720 : 900), s = '';
    s += '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb.map(function (v) { return v.toFixed(1); }).join(' ') + '" font-family="Plus Jakarta Sans,Helvetica,Arial,sans-serif">';
    s += '<defs><clipPath id="' + U + 'cv"><rect x="' + vb[0] + '" y="' + vb[1] + '" width="' + vb[2] + '" height="' + vb[3] + '"/></clipPath>'
      + '<pattern id="' + U + 'hO" width="' + 6 * sc + '" height="' + 6 * sc + '" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="' + 6 * sc + '" height="' + 6 * sc + '" fill="#F5F3EE"/><line x1="0" y1="0" x2="0" y2="' + 6 * sc + '" stroke="#DCD7CC" stroke-width="' + 1.6 * sc + '"/></pattern>'
      + '<pattern id="' + U + 'hC" width="' + 9 * sc + '" height="' + 9 * sc + '" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="' + 9 * sc + '" height="' + 9 * sc + '" fill="#FBF8F1"/><line x1="0" y1="0" x2="0" y2="' + 9 * sc + '" stroke="#ECE3CF" stroke-width="' + 1.6 * sc + '"/></pattern></defs>';
    s += '<rect x="' + vb[0] + '" y="' + vb[1] + '" width="' + vb[2] + '" height="' + vb[3] + '" fill="#fff"/>';

    var PI = '';
    function floor(full) {
      var g = '', k = full ? sc : BW / 900; PI = '';
      g += '<path d="' + path(P.outline) + '" fill="#F4F2EC"/>';
      (P.courts || []).forEach(function (c) { var p = rect(c); g += '<path d="' + path(p) + '" fill="url(#' + U + 'hC)" stroke="' + DARK + '" stroke-width="' + 3 * k + '"/>';
        if (full) { var q = cen(p); g += '<text x="' + q[0] + '" y="' + (q[1] + 3 * k) + '" text-anchor="middle" font-size="' + 9 * k + '" font-weight="700" letter-spacing="' + 2.2 * k + '" fill="' + GOLD_D + '">' + esc(c.label || o.courtLabel || 'COUR') + '</text>'; } });
      var FILL = { tis: '#F3EBD9', acc: '#F3EBD9', wc: '#E7EEF2', lift: '#E9E6DF', booth: '#F3EBD9', circ: '#F4F2EC', meet: '#E7EEF4', stair: '#FFFFFF', terr: '#EEF2E6' };
      (P.zones || []).forEach(function (z) {
        var p = rect(z), e = ext(p), cx = (e[0] + e[2]) / 2, cy = (e[1] + e[3]) / 2, w = e[2] - e[0], h = e[3] - e[1];
        if (z.round || z.oct) { var r = Math.min(w, h) / 2 - 2 * k;
          g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fff" stroke="#BDB6A6" stroke-width="' + 1.2 * k + '"/>';
          for (var a = 0; a < 16; a++) { var t = a / 16 * Math.PI * 2; g += '<line x1="' + (cx + Math.cos(t) * r * .22) + '" y1="' + (cy + Math.sin(t) * r * .22) + '" x2="' + (cx + Math.cos(t) * r) + '" y2="' + (cy + Math.sin(t) * r) + '" stroke="#D3CDBF" stroke-width="' + .8 * k + '"/>'; }
          g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r * .22 + '" fill="#F4F2EC" stroke="#BDB6A6" stroke-width="' + .8 * k + '"/>'; return; }
        if (z.kind === 'circ' && !z.label) return;
        g += '<path d="' + path(p) + '" fill="' + (FILL[z.kind] || '#F4F2EC') + '" stroke="#D9D3C4" stroke-width="' + 1.1 * k + '"/>';
        if (z.kind === 'stair') { var v = h > w, n = Math.max(5, Math.round((v ? h : w) / (9 * k)));
          for (var i = 1; i < n; i++) g += v ? '<line x1="' + e[0] + '" y1="' + (e[1] + h * i / n) + '" x2="' + e[2] + '" y2="' + (e[1] + h * i / n) + '" stroke="#DDD7CA" stroke-width="' + .8 * k + '"/>' : '<line x1="' + (e[0] + w * i / n) + '" y1="' + e[1] + '" x2="' + (e[0] + w * i / n) + '" y2="' + e[3] + '" stroke="#DDD7CA" stroke-width="' + .8 * k + '"/>'; }
        if (z.kind === 'lift') g += '<path d="M' + e[0] + ' ' + e[1] + 'L' + e[2] + ' ' + e[3] + 'M' + e[2] + ' ' + e[1] + 'L' + e[0] + ' ' + e[3] + '" stroke="#CFC9BB" stroke-width="' + .8 * k + '"/>';
        if (!full) return;
        if (z.kind === 'lift' && w > 14 * k && h > 14 * k) PI += picto('lift', cx, cy, k);
        if (z.kind === 'tis' && ((w > 60 * k && h > 34 * k) || (h > 60 * k && w > 34 * k))) { /* grande table + tabourets, dans le sens de la pièce */
          var V = h > w, L = (V ? h : w) * .6, T = Math.min((V ? w : h) * .22, 12 * k), ns = Math.max(3, Math.min(7, Math.floor(L / (14 * k))));
          var tx = V ? cx - T / 2 + (z.label ? w * .14 : 0) : cx - L / 2, ty = V ? cy - L / 2 : cy + 4 * k;
          g += '<rect x="' + tx + '" y="' + ty + '" width="' + (V ? T : L) + '" height="' + (V ? L : T) + '" rx="' + T / 2 + '" fill="#fff" stroke="#BDB6A6" stroke-width="' + .9 * k + '"/>';
          for (var s2 = 0; s2 < ns; s2++) { var u = (V ? ty : tx) + L * (s2 + .5) / ns;
            g += V ? '<circle cx="' + (tx - 4 * k) + '" cy="' + u + '" r="' + 2.6 * k + '" fill="#B9A15A"/><circle cx="' + (tx + T + 4 * k) + '" cy="' + u + '" r="' + 2.6 * k + '" fill="#B9A15A"/>'
              : '<circle cx="' + u + '" cy="' + (ty - 4 * k) + '" r="' + 2.6 * k + '" fill="#B9A15A"/><circle cx="' + u + '" cy="' + (ty + T + 4 * k) + '" r="' + 2.6 * k + '" fill="#B9A15A"/>'; } }
        if (z.kind === 'meet' && w > 50 * k && h > 40 * k) {
          var mw = w * .55, mh = Math.min(h * .3, mw * .5), mx = cx - mw / 2, my = cy + 2 * k;
          g += '<rect x="' + mx + '" y="' + my + '" width="' + mw + '" height="' + mh + '" rx="' + mh / 2 + '" fill="#fff" stroke="#A9B8C9" stroke-width="' + .9 * k + '"/>';
          var nm = Math.max(2, Math.min(5, Math.floor(mw / (13 * k)))); for (var m = 0; m < nm; m++) { var qx = mx + mw * (m + .5) / nm; g += '<circle cx="' + qx + '" cy="' + (my - 4 * k) + '" r="' + 2.6 * k + '" fill="#5E7590"/><circle cx="' + qx + '" cy="' + (my + mh + 4 * k) + '" r="' + 2.6 * k + '" fill="#5E7590"/>'; } }
        if (z.label && z.kind !== 'stair' && z.kind !== 'lift') {
          var fs = (z.small ? 6.5 : 7.5) * k, lbl = z.label.toUpperCase(), tc = z.kind === 'wc' ? '#5B7C8D' : (z.kind === 'meet' ? '#3E5872' : '#8C8677');
          var ty2 = (z.kind === 'tis' || z.kind === 'meet') && h > 34 * k ? cy - 8 * k : cy + fs / 3;
          var fit = Math.min(fs, (z.vert ? h : w) * .9 / (lbl.length * .62));
          if (z.kind === 'tis' && !z.vert && h > 40 * k && w > 30 * k && ty2 - fit - 9 * k > e[1] + 7 * k) PI += picto('tis', cx, ty2 - fit - 8 * k, k);
          g += z.vert ? '<text transform="translate(' + (cx - (z.kind === 'tis' && w > 34 * k ? w * .2 : 0) + fit / 3) + ' ' + cy + ') rotate(-90)" text-anchor="middle" font-size="' + fit + '" font-weight="700" letter-spacing="' + .8 * k + '" fill="' + tc + '">' + esc(lbl) + '</text>'
            : '<text x="' + cx + '" y="' + ty2 + '" text-anchor="middle" font-size="' + fit + '" font-weight="700" letter-spacing="' + .8 * k + '" fill="' + tc + '">' + esc(lbl) + '</text>';
        }
      });
      var TX = '';
      P.rooms.forEach(function (r) {
        var p = rect(r), isSel = sel.indexOf(r.ref) >= 0, sv = st(r.ref), free = sv === 'immediate', I = inf(r.ref) || {};
        var fill = isSel ? '#F6EDD3' : (free ? '#E3EEE7' : 'url(#' + U + 'hO)'), stroke = isSel ? GOLD : (free ? '#A9C2B3' : '#D6D0C3');
        g += '<path d="' + path(p) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (isSel ? 3.2 : 1.1) * k + '" stroke-linejoin="round"/>';
        if (!full || !r.ref || r.noLabel) { if (!full && isSel) g += '<path d="' + path(p) + '" fill="' + GOLD + '" opacity=".85"/>'; return; }
        var e = ext(p), w = e[2] - e[0], h = e[3] - e[1], c = r.lp || cen(p), t = r.label || r.ref;
        var sub = I.cap ? (String(Math.round(I.m2 || 0)) + ' m² · ' + I.cap + ' postes' + (isSel || free ? '' : ' · occupé')) : '';
        /* largeur utile réelle de la pièce à une hauteur donnée (pièces en biais) */
        var span = function (y) { var xs = []; for (var i = 0, j = p.length - 1; i < p.length; j = i++) { var a = p[j], q = p[i]; if ((a[1] > y) !== (q[1] > y)) xs.push(a[0] + (y - a[1]) * (q[0] - a[0]) / (q[1] - a[1])); } xs.sort(function (m, n) { return m - n; }); return xs.length >= 2 ? [xs[0], xs[xs.length - 1]] : null; };
        var both = function (y0, y1) { var s0 = span(y0), s1 = span(y1); return s0 && s1 ? [Math.max(s0[0], s1[0]), Math.min(s0[1], s1[1])] : null; };
        var pad = 5 * k, fs = Math.min(isSel ? 13 : 11, w * .85 / (t.length * .62) / k) * k, fs2 = Math.min(6.4 * k, w * .9 / Math.max(1, sub.length * .55));
        var lh = fs + (sub ? fs2 + 4 * k : 0), ly = null, sp = null;
        for (var y = e[1] + pad + fs * .85; y < e[3] - 4 * k; y += 2 * k) {
          var sp2 = both(y - fs * .85, y + (sub ? fs2 + 4 * k : 2 * k)); if (!sp2) continue;
          var need = Math.max(t.length * .62 * fs, sub.length * .55 * fs2) + 2 * pad;
          if (sp2[1] - sp2[0] >= need) { ly = y; sp = sp2; break; }
        }
        if (ly === null) { /* pièce trop étroite : titre réduit au centre */ ly = c[1]; sp = span(ly) || [e[0], e[2]]; fs = Math.min(fs, (sp[1] - sp[0]) * .85 / (t.length * .62)); sub = ''; }
        var lx = (sp[0] + sp[1]) / 2, top = (ly - e[1]) + (sub ? fs2 + 6 * k : 3 * k);
        var dk = w > 40 * k && h > 46 * k ? desks(p, I.cap || 0, I.m2, top, k) : [];
        if (!dk.length && ly < c[1] - lh) { ly = c[1] - lh / 2 + fs * .7; var s3 = both(ly - fs * .85, ly + (sub ? fs2 + 4 * k : 0)); if (s3) lx = (s3[0] + s3[1]) / 2; }
        var tc = isSel ? DARK : (free ? DARK : '#A39D90');
        dk.forEach(function (d) { g += '<rect x="' + d.x + '" y="' + d.y + '" width="' + d.w + '" height="' + d.h + '" rx="' + .8 * k + '" fill="#fff" stroke="' + (isSel ? '#B8A46A' : (free ? '#9DB3A5' : '#CFC9BC')) + '" stroke-width="' + .7 * k + '"/><circle cx="' + d.cx + '" cy="' + d.cy + '" r="' + d.cr + '" fill="' + (isSel ? '#8A6A18' : (free ? '#5E7D6B' : '#CFC9BC')) + '"/>'; });
        TX += '<text x="' + lx + '" y="' + ly + '" text-anchor="middle" font-size="' + fs + '" font-weight="800" fill="' + tc + '">' + esc(t) + '</text>';
        if (sub) TX += '<text x="' + lx + '" y="' + (ly + fs2 + 4 * k) + '" text-anchor="middle" font-size="' + fs2 + '" font-weight="500" fill="' + (isSel || free ? '#4C5D55' : '#ABA597') + '">' + esc(sub) + '</text>';
        if (isSel && w > 60 * k && h > 40 * k) { /* pastille PROPOSÉ : en bas, calée dans la largeur réelle */
          var pw = 46 * k, ph = 12 * k, px = null, py;
          for (py = e[3] - ph - 6 * k; py > ly + 8 * k; py -= 3 * k) { var s4 = both(py, py + ph); if (s4 && s4[1] - s4[0] > pw + 12 * k) { px = s4[1] - pw - 6 * k; break; } }
          if (px === null) { px = c[0] - pw / 2; py = c[1] + h * .25; }
          TX += '<rect x="' + px + '" y="' + py + '" width="' + pw + '" height="' + ph + '" rx="' + ph / 2 + '" fill="' + GOLD + '"/><text x="' + (px + pw / 2) + '" y="' + (py + ph * .7) + '" text-anchor="middle" font-size="' + 6.5 * k + '" font-weight="800" letter-spacing="' + 1 * k + '" fill="#fff">PROPOSÉ</text>'; }
      });
      g += '<path d="' + path(P.outline) + '" fill="none" stroke="' + DARK + '" stroke-width="' + (full ? 5 : 4) * k + '" stroke-linejoin="miter"/>';
      if (full && o.windows !== false) g += windows(P, k);
      if (full && o.doors === true) g += doors(P, k);
      g += PI + TX;
      if (full && o.streets) o.streets.forEach(function (st2) { var F = facade(P, k, st2.refs); if (F) g += streetLabel(F, k, st2.name, vb); });
      if (full && o.frame) { var f = o.frame; g += '<rect x="' + f[0] + '" y="' + f[1] + '" width="' + f[2] + '" height="' + f[3] + '" fill="none" stroke="' + GOLD + '" stroke-width="' + 2 * k + '" stroke-dasharray="' + 7 * k + ' ' + 5 * k + '"/>'
        + '<rect x="' + f[0] + '" y="' + f[1] + '" width="' + 74 * k + '" height="' + 13 * k + '" fill="' + GOLD_D + '"/><text x="' + (f[0] + 37 * k) + '" y="' + (f[1] + 9 * k) + '" text-anchor="middle" font-size="' + 6.6 * k + '" font-weight="800" letter-spacing="' + .9 * k + '" fill="#fff">' + esc(o.frameLabel || 'ZOOM CI-CONTRE') + '</text>'; }
      return g;
    }
    s += '<g clip-path="url(#' + U + 'cv)">' + floor(true) + '</g>';
    if (o.zoom) { var fw = 26 * sc, X0 = vb[0], Y0 = vb[1], X1 = vb[0] + vb[2], Y1 = vb[1] + vb[3];
      s += '<defs><linearGradient id="' + U + 'fl" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="' + U + 'fr" x1="1" x2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="' + U + 'ft" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="' + U + 'fb" x1="0" x2="0" y1="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>';
      if (X0 > b[0]) s += '<rect x="' + X0 + '" y="' + Y0 + '" width="' + fw + '" height="' + vb[3] + '" fill="url(#' + U + 'fl)"/>';
      if (X1 < b[2]) s += '<rect x="' + (X1 - fw) + '" y="' + Y0 + '" width="' + fw + '" height="' + vb[3] + '" fill="url(#' + U + 'fr)"/>';
      if (Y0 > b[1]) s += '<rect x="' + X0 + '" y="' + Y0 + '" width="' + vb[2] + '" height="' + fw + '" fill="url(#' + U + 'ft)"/>';
      if (Y1 < b[3]) s += '<rect x="' + X0 + '" y="' + (Y1 - fw) + '" width="' + vb[2] + '" height="' + fw + '" fill="url(#' + U + 'fb)"/>'; }
    if (o.scale !== false || o.south) {
      var N = null; if (o.south && o.south.length) { var FS = facade(P, sc, o.south); if (FS) N = [-FS.nx, -FS.ny]; }
      s += cartouche(P, sc, vb, o.scale !== false ? mpuOf(P, inf) : 0, N);
    }
    /* vignette : étage complet + cadre de la zone zoomée */
    if (o.inset !== false && !o.zoom && vb[2] < BW * 0.95) {
      var iw = vb[2] * .24, ih = iw * BH / BW, kk = iw / BW, se = ext(sp);
      /* coin le plus éloigné de la sélection */
      var cs = [[vb[0] + 10 * sc, vb[1] + 10 * sc], [vb[0] + vb[2] - iw - 10 * sc, vb[1] + 10 * sc], [vb[0] + 10 * sc, vb[1] + vb[3] - ih - 22 * sc], [vb[0] + vb[2] - iw - 10 * sc, vb[1] + vb[3] - ih - 22 * sc]];
      var ov = function (c) { var x0 = Math.max(c[0], se[0]), x1 = Math.min(c[0] + iw, se[2]), y0 = Math.max(c[1], se[1]), y1 = Math.min(c[1] + ih + 16 * sc, se[3]); return Math.max(0, x1 - x0) * Math.max(0, y1 - y0); };
      var outA = function (c) { var n = 0; for (var i = 0; i <= 4; i++) for (var j = 0; j <= 4; j++) if (!inside(c[0] + iw * i / 4, c[1] + ih * j / 4, P.outline)) n++; return n; };
      cs.sort(function (a, b2) { return (ov(a) - ov(b2)) * 1e6 - (outA(a) - outA(b2)) || (b2[0] - a[0]) || (b2[1] - a[1]); });
      var ix = cs[0][0], iy = cs[0][1];
      s += '<rect x="' + (ix - 6 * sc) + '" y="' + (iy - 6 * sc) + '" width="' + (iw + 12 * sc) + '" height="' + (ih + 20 * sc) + '" rx="' + 4 * sc + '" fill="#fff" stroke="#E2DCCD" stroke-width="' + sc + '"/>';
      s += '<g transform="translate(' + ix + ' ' + iy + ') scale(' + kk + ') translate(' + (-b[0]) + ' ' + (-b[1]) + ')">' + floor(false)
        + '<rect x="' + vb[0] + '" y="' + vb[1] + '" width="' + vb[2] + '" height="' + vb[3] + '" fill="none" stroke="' + GOLD_D + '" stroke-width="' + 5 * BW / 900 + '" stroke-dasharray="' + 12 * BW / 900 + ' ' + 8 * BW / 900 + '"/></g>';
      s += '<text x="' + (ix + iw / 2) + '" y="' + (iy + ih + 10 * sc) + '" text-anchor="middle" font-size="' + 6 * sc + '" font-weight="700" letter-spacing="' + 1.2 * sc + '" fill="' + GOLD_D + '">' + esc(o.insetLabel || 'ÉTAGE COMPLET') + '</text>';
    }
    s += '</svg>';
    return s;
  }
  G.planClean = planClean;
})(typeof window !== 'undefined' ? window : globalThis);
