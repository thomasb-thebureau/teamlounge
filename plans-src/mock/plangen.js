/* Rendu générique d'un plan d'étage stylisé (charte The Bureau).
   P = { W, H, box:[x0,y0,x1,y1], outline:[[x,y]...], courts:[{poly|x,y,w,h,label}], zones:[{kind,label,poly|x,y,w,h,round,oct,small,vert}],
         rooms:[{ref, poly|x,y,w,h}], street:{text,x,y,rot} }  */
function planGen(P, sel, statusOf, opt) {
  opt = opt || {};
  var dark = '#1E4035', gold = '#B09438', s = '', b = P.box, pad = 30;
  function pts(o) { return o.poly ? o.poly : [[o.x, o.y], [o.x + o.w, o.y], [o.x + o.w, o.y + o.h], [o.x, o.y + o.h]]; }
  function d(o) { return 'M' + pts(o).map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' L') + ' Z'; }
  function ctr(o) { var p = pts(o), n = p.length, a = 0, cx = 0, cy = 0;
    for (var i = 0; i < n; i++) { var x0 = p[i][0], y0 = p[i][1], x1 = p[(i + 1) % n][0], y1 = p[(i + 1) % n][1], f = x0 * y1 - x1 * y0; a += f; cx += (x0 + x1) * f; cy += (y0 + y1) * f; }
    a /= 2; return Math.abs(a) < 1 ? [p[0][0], p[0][1]] : [cx / (6 * a), cy / (6 * a)]; }
  function ext(o) { var p = pts(o), xs = p.map(function (q) { return q[0]; }), ys = p.map(function (q) { return q[1]; });
    return [Math.min.apply(0, xs), Math.min.apply(0, ys), Math.max.apply(0, xs), Math.max.apply(0, ys)]; }
  var sc = (P.k || 1) * (b[2] - b[0]) / 1000;   /* tailles de texte et traits proportionnelles au bâtiment */
  s += '<svg viewBox="' + (opt.viewBox || [b[0] - pad * sc, b[1] - pad * sc, b[2] - b[0] + 2 * pad * sc, b[3] - b[1] + 2 * pad * sc]).join(' ') + '" xmlns="http://www.w3.org/2000/svg" font-family="Plus Jakarta Sans,Arial,sans-serif">';
  s += '<defs><pattern id="hatG" width="' + 7 * sc + '" height="' + 7 * sc + '" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="' + 7 * sc + '" stroke="#d6d2c8" stroke-width="' + 2 * sc + '"/></pattern>'
     + '<pattern id="courG" width="' + 12 * sc + '" height="' + 12 * sc + '" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="' + 12 * sc + '" stroke="#e4ddcd" stroke-width="' + 2 * sc + '"/></pattern></defs>';
  s += '<path d="' + d({ poly: P.outline }) + '" fill="#f1f0ec" stroke="' + dark + '" stroke-width="' + 7 * sc + '" stroke-linejoin="round"/>';
  (P.courts || []).forEach(function (c) {
    s += '<path d="' + d(c) + '" fill="url(#courG)" stroke="' + (c.open ? '#c9c3b5' : dark) + '" stroke-width="' + (c.open ? 2 : 5) * sc + '"/>';
    var k = ctr(c); s += '<text x="' + k[0] + '" y="' + k[1] + '" text-anchor="middle" font-size="' + 13 * sc + '" font-weight="700" letter-spacing="' + 2 * sc + '" fill="#8A6A18">' + (c.label || 'COUR') + '</text>';
  });
  if (P.street) s += '<text transform="translate(' + P.street.x + ' ' + P.street.y + ') rotate(' + (P.street.rot || 0) + ')" text-anchor="middle" font-size="' + 12 * sc + '" font-weight="700" letter-spacing="' + 2 * sc + '" fill="#8A6A18">' + P.street.text + '</text>';
  var FILL = { tis: '#f3ead8', wc: '#e6eef2', lift: '#e4e2dc', booth: '#f4ead0', circ: '#f1f0ec', meet: '#e8efe9', stair: '#ffffff', terr: '#eef2e6', acc: '#f3ead8' };
  (P.zones || []).forEach(function (z) {
    var e = ext(z), cx = (e[0] + e[2]) / 2, cy = (e[1] + e[3]) / 2;
    if (z.round || z.oct) {
      var r = Math.min(e[2] - e[0], e[3] - e[1]) / 2 - 3 * sc;
      if (z.oct) { var q = []; for (var i = 0; i < 8; i++) { var t = Math.PI / 8 + i * Math.PI / 4; q.push((cx + Math.cos(t) * r) + ' ' + (cy + Math.sin(t) * r)); } s += '<path d="M' + q.join(' L') + ' Z" fill="#fff" stroke="#8b8676" stroke-width="' + 2 * sc + '"/>'; }
      else s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fff" stroke="#8b8676" stroke-width="' + 2 * sc + '"/>';
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r * .3 + '" fill="#f1f0ec" stroke="#8b8676" stroke-width="' + 1.5 * sc + '"/>';
      for (var a = 0; a < 12; a++) { var t2 = a / 12 * Math.PI * 2; s += '<line x1="' + (cx + Math.cos(t2) * r * .3) + '" y1="' + (cy + Math.sin(t2) * r * .3) + '" x2="' + (cx + Math.cos(t2) * r) + '" y2="' + (cy + Math.sin(t2) * r) + '" stroke="#c2bdb0" stroke-width="' + sc + '"/>'; }
      return;
    }
    s += '<path d="' + d(z) + '" fill="' + (FILL[z.kind] || '#ebe9e3') + '" stroke="#c9c3b5" stroke-width="' + 1.5 * sc + '"/>';
    if (z.kind === 'stair') { var n = 7, w = e[2] - e[0], h = e[3] - e[1], v = h > w;
      for (var k2 = 1; k2 < n; k2++) s += v ? '<line x1="' + e[0] + '" y1="' + (e[1] + h * k2 / n) + '" x2="' + e[2] + '" y2="' + (e[1] + h * k2 / n) + '" stroke="#c2bdb0" stroke-width="' + sc + '"/>'
        : '<line x1="' + (e[0] + w * k2 / n) + '" y1="' + e[1] + '" x2="' + (e[0] + w * k2 / n) + '" y2="' + e[3] + '" stroke="#c2bdb0" stroke-width="' + sc + '"/>'; }
    if (z.kind === 'lift') s += '<line x1="' + e[0] + '" y1="' + e[1] + '" x2="' + e[2] + '" y2="' + e[3] + '" stroke="#c2bdb0" stroke-width="' + sc + '"/><line x1="' + e[2] + '" y1="' + e[1] + '" x2="' + e[0] + '" y2="' + e[3] + '" stroke="#c2bdb0" stroke-width="' + sc + '"/>';
    if (!z.label) return;
    var fz = (z.small ? 8.5 : 11) * sc, tc = z.kind === 'wc' ? '#4f7184' : (z.kind === 'booth' ? '#8A6A18' : (z.kind === 'meet' ? '#5a7466' : '#8b8676'));
    var lines = z.label.indexOf(' ') > 0 && (e[2] - e[0]) < 90 * sc ? z.label.split(' ') : [z.label];
    if (z.vert) s += '<text transform="translate(' + (cx + 3 * sc) + ' ' + cy + ') rotate(-90)" text-anchor="middle" font-size="' + fz + '" font-weight="700" letter-spacing="' + sc + '" fill="' + tc + '">' + z.label + '</text>';
    else lines.forEach(function (ln, i) { s += '<text x="' + cx + '" y="' + (cy + 3 * sc + (i - (lines.length - 1) / 2) * (fz + 2 * sc)) + '" text-anchor="middle" font-size="' + fz + '" font-weight="700" letter-spacing="' + sc + '" fill="' + tc + '">' + ln + '</text>'; });
  });
  (P.rooms || []).forEach(function (r) {
    var isSel = sel.indexOf(r.ref) >= 0, st = statusOf(r.ref), occ = st === 'occupied';
    s += '<path d="' + d(r) + '" fill="' + (isSel ? '#f4ead0' : (occ ? 'url(#hatG)' : '#dfe9e3')) + '" stroke="' + (isSel ? gold : (occ ? '#c9c4b8' : '#9fb5a8')) + '" stroke-width="' + (isSel ? 5 : 1.5) * sc + '" stroke-linejoin="round"/>';
    if (occ && !isSel) s += '<path d="' + d(r) + '" fill="#f4f2ed" opacity=".55"/>';
    if (r.ref && !r.noLabel) { var k3 = r.lp || ctr(r), e3 = ext(r), fs = ((e3[2] - e3[0]) < 70 * sc || (e3[3] - e3[1]) < 50 * sc ? 12 : 15) * sc;
      s += '<text x="' + k3[0] + '" y="' + (k3[1] + fs / 3) + '" text-anchor="middle" font-size="' + (isSel ? fs + 3 * sc : fs) + '" font-weight="800" fill="' + (isSel ? dark : (occ ? '#a8a397' : dark)) + '">' + (r.label || r.ref) + '</text>'; }
  });
  if (opt.zoomBox) { var zb = opt.zoomBox; s += '<rect x="' + zb[0] + '" y="' + zb[1] + '" width="' + zb[2] + '" height="' + zb[3] + '" fill="none" stroke="#8A6A18" stroke-width="' + 3 * sc + '" stroke-dasharray="' + 10 * sc + ' ' + 7 * sc + '"/>'; }
  s += '</svg>';
  return s;
}
