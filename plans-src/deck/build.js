const pptxgen = require('pptxgenjs');
const fs = require('fs');
const FL = JSON.parse(fs.readFileSync('../mock/floors.json', 'utf8')), FLR = FL;
const D = JSON.parse(fs.readFileSync('data.json', 'utf8'));
const L = Array.isArray(D) ? D : (D.offices || D.bureaux || Object.values(D)[0]);
const pres = new pptxgen(); pres.layout = 'LAYOUT_WIDE'; pres.author = 'The Bureau'; pres.title = 'Plans d’étage stylisés';
pres.theme = { headFontFace: 'Arial', bodyFontFace: 'Arial' };
const DARK = '1E4035', GOLD = 'B09438', FONT = 'Plus Jakarta Sans';
const FLOOR = 'EFEDE7';
const STC = { occupied: 'EF8080', future: 'F8B4A0', signed: 'C4EDB0', immediate: '7CCF8E' }, MEET = 'DCE6F1';
const CAT = {}; L.forEach(o => { CAT[o.ref] = o; });
Object.entries(JSON.parse(fs.readFileSync('statuts.json', 'utf8'))).forEach(([k, v]) => { if (!CAT[k] && v.cap && v.m2 && /^[A-D]\d{3}$/.test(k)) CAT[k] = { cap: Math.round(v.cap), surface: v.m2 }; });
// statuts : tableau de bord (onglet DATA) en priorité, catalogue Team Lounge en secours
const DASH = JSON.parse(fs.readFileSync('statuts.json', 'utf8'));
const MAPST = { 'Occupé': 'occupied', 'Sur le départ': 'future', 'Signé': 'signed', 'Libre': 'immediate' };
const DT = {};
function status(site) {
  const S = {}, tb = 'TB' + { I: 1, II: 2, III: 3, IV: 4 }[site];
  L.filter(o => String(o.site) === site).forEach(o => {
    const m = o.ref.match(/^([A-D])(\d+) ?(?:-|à) ?[A-D]?(\d+)$/);
    const ab = o.ref.match(/^([A-D]\d+)A\+B$/); if (ab) S[ab[1]] = o.dispo;
    if (m) for (let k = +m[2]; k <= +m[3]; k++) S[m[1] + String(k).padStart(3, '0')] = o.dispo;
    if (/^Co-r/.test(o.ref) && o.dispo !== 'occupied') S['CORES' + o.etage] = 'immediate';
    S[o.ref] = o.dispo; if (o.date) DT[o.ref] = o.date;
  });
  const put = (k, v) => { if (!S.__d) S.__d = {}; if (!S.__d[k]) { S[k] = MAPST[v.st] || 'occupied'; S.__d[k] = 1; if (v.date) DT[k] = v.date; } };
  Object.entries(DASH).filter(([k, v]) => v.b === tb && v.type !== 'Parking').forEach(([k, v]) => {
    const m = k.match(/^([A-D])(\d{3})-(\d{3})$/);
    if (m) { const base = +m[2], end = +String(m[2]).slice(0, 3 - m[3].length).concat(m[3]); for (let n = base; n <= end; n++) put(m[1] + String(n).padStart(3, '0'), v); }
    else if (/^[A-D]\d{3}[AB]$/.test(k)) put(k.slice(0, 4), v);
    else put(k, v);
  });
  if (tb === 'TB1') { const P = Object.entries(DASH).filter(([k, v]) => v.type === 'Co-résident' && v.b === 'TB1'); if (P.length) S.CORES4 = P.some(([, v]) => v.st === 'Libre') ? 'immediate' : 'occupied'; }
  if (tb === 'TB4' && S.D600) ['D601', 'D602', 'D603', 'D604', 'D605', 'D606'].forEach(k => { if (!DASH[k]) S[k] = S.D600; });
  // regroupements du plan (B209-B210…) : statut du premier bureau
  Object.keys(FLR).forEach(f => FLR[f].rooms.forEach(r => { const g = r.ref && r.ref.match(/^([A-D]\d{3})-[A-D]?\d{3}$/); if (g && (!S[r.ref] || DASH[g[1]]) && S[g[1]]) { S[r.ref] = S[g[1]]; if (DT[g[1]]) DT[r.ref] = DT[g[1]]; } }));
  delete S.__d; return S;
}
const BLD = [
  { site: 'I', name: 'TB I', addr: '28 cours Albert 1er', fl: [['TB1R0F', 'Rez-de-chaussée'], ['TB1R1F', '1er étage'], ['TB1R2F', '2e étage'], ['TB1R3F', '3e étage'], ['TB1R4F', '4e étage']] },
  { site: 'II', name: 'TB II', addr: '16 cours Albert 1er', rot: true, fl: [['TB2R0F', 'Rez-de-chaussée'], ['TB2R1F', '1er étage'], ['TB2R2F', '2e étage'], ['TB2R3F', '3e étage'], ['TB2R4F', '4e étage'], ['TB2R5F', '5e étage']] },
  { site: 'III', name: 'TB III', addr: '25 rue du 4 Septembre', fl: [['TB3R1F', '1er étage'], ['TB3R2F', '2e étage'], ['TB3R3F', '3e étage'], ['TB3R4F', '4e étage'], ['TB3R5F', '5e étage'], ['TB3R6F', '6e étage']] },
  { site: 'IV', name: 'TB IV', addr: '42 rue Notre-Dame des Victoires', fl: [['TB4R0F', 'Rez-de-chaussée'], ['TB4R1F', '1er étage'], ['TB4R2F', '2e étage'], ['TB4R3F', '3e étage'], ['TB4R4F', '4e étage'], ['TB4R5F', '5e étage'], ['TB4R6F', '6e étage']] }
];
const ZF = { tis: 'F1E6CC', wc: 'E3ECF1', lift: 'DEDBD3', booth: 'F1E6CC', circ: 'EFEDE7', meet: MEET, stair: 'FAF9F6', terr: 'EEF2E6', acc: 'F5EEDD' };
const ZT = { wc: '4F7184', booth: '8A6A18', meet: '1E3A5F', tis: '8A6A18', acc: '8A6A18' };
const pts = o => o.poly ? o.poly : [[o.x, o.y], [o.x + o.w, o.y], [o.x + o.w, o.y + o.h], [o.x, o.y + o.h]];
function centroid(p) { let a = 0, cx = 0, cy = 0; for (let i = 0; i < p.length; i++) { const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length], f = x0 * y1 - x1 * y0; a += f; cx += (x0 + x1) * f; cy += (y0 + y1) * f; } a /= 2; return Math.abs(a) < 1 ? p[0] : [cx / (6 * a), cy / (6 * a)]; }

// couverture
let s = pres.addSlide(); s.background = { color: 'FFFFFF' };
s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.25, h: 7.5, fill: { color: GOLD }, line: { color: GOLD } });
s.addImage({ path: 'picto.png', x: 0.8, y: 0.8, w: 1.2, h: 1.2 * 1620 / 2000 });
s.addImage({ path: 'wordmark.png', x: 0.8, y: 5.7, w: 3.2, h: 3.2 * 291 / 1884 });
s.addText('Plans d’étage', { fontFace: FONT, x: 0.8, y: 2.6, w: 11.7, h: 1, fontSize: 44, bold: true, color: DARK, isTextBox: true, margin: 0 });
s.addText('TB I · TB II · TB III · TB IV  ·  un étage par diapositive, formes modifiables', { fontFace: FONT, x: 0.8, y: 3.6, w: 11.7, h: 0.5, fontSize: 18, color: GOLD, isTextBox: true, margin: 0 });
s.addText('Version de travail · statuts issus du tableau de bord du 14/12/2026', { fontFace: FONT, x: 0.8, y: 6.5, w: 11.7, h: 0.4, fontSize: 12, color: '8C8578', isTextBox: true, margin: 0 });

BLD.forEach(B => {
  const S = status(B.site);
  pres.addSection({ title: B.name });
  B.fl.forEach(([k, label]) => {
    const P = FL[k]; const sl = pres.addSlide({ sectionTitle: B.name }); sl.background = { color: 'FFFFFF' };
    sl.addImage({ path: 'wordmark.png', x: 11.53, y: 7.08, w: 1.3, h: 1.3 * 291 / 1884, objectName: 'Logo' });
    // transformation page → diapositive (TB II tourné d'un quart de tour pour passer en paysage)
    let b = P.box, T;
    const rot = B.rot;
    const bw = rot ? b[3] - b[1] : b[2] - b[0], bh = rot ? b[2] - b[0] : b[3] - b[1];
    const AX = 0.6, AY = 1.5, AW = 12.13, AH = 5.45, sc = Math.min(AW / bw, AH / bh);
    const ox = AX + (AW - bw * sc) / 2, oy = AY + (AH - bh * sc) / 2;
    T = rot ? ([x, y]) => [ox + (b[3] - y) * sc, oy + (x - b[0]) * sc] : ([x, y]) => [ox + (x - b[0]) * sc, oy + (y - b[1]) * sc];
    function poly(p, opt, name, text) {
      const q = p.map(T), xs = q.map(v => v[0]), ys = q.map(v => v[1]);
      const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 || 0.01, h = Math.max(...ys) - y0 || 0.01;
      const points = q.map((v, i) => i ? { x: v[0] - x0, y: v[1] - y0 } : { x: v[0] - x0, y: v[1] - y0, moveTo: true });
      points.push({ close: true });
      const o = Object.assign({ x: x0, y: y0, w, h, points, objectName: name }, opt);
      if (text) { const vt = text.auto && h > 1.8 * w && w < text.t.length * 0.0105 * text.fs; const W = vt ? h : w, H = vt ? w : h; if (vt) o.vert = 'vert270'; if (text.fit) text.fs = Math.min(text.fs, Math.max(5.5, Math.min(W / (text.t.length * 0.0105), H / 0.03))); sl.addText(text.runs ? text.runs(text.fs) : text.t, Object.assign(o, { shape: pres.shapes.CUSTOM_GEOMETRY, fontFace: FONT, fontSize: text.fs, bold: true, color: text.c, align: 'center', valign: 'middle', margin: 0 })); }
      else sl.addShape(pres.shapes.CUSTOM_GEOMETRY, o);
      return [x0, y0, w, h];
    }
    sl.addText([{ text: B.name + ' · ', options: { color: GOLD } }, { text: label, options: { color: DARK } }], { fontFace: FONT, x: 0.5, y: 0.35, w: 8, h: 0.6, fontSize: 28, bold: true, isTextBox: true, margin: 0, objectName: 'Titre' });
    sl.addText(B.addr.toUpperCase(), { fontFace: FONT, x: 0.5, y: 0.92, w: 8, h: 0.3, fontSize: 11, bold: true, color: '8A6A18', charSpacing: 1.5, isTextBox: true, margin: 0 });
    const lst = st => P.rooms.filter(r => r.ref && !r.noLabel && S[r.ref] === st).map(r => (r.label || r.ref) + ((st === 'future' || st === 'signed') && DT[r.ref] ? ' (' + DT[r.ref].slice(8, 10) + '/' + DT[r.ref].slice(5, 7) + ')' : ''));
    const li = lst('immediate'), lf = lst('future'), lsg = lst('signed');
    const head = [li.length ? 'Libres : ' + li.join(', ') : '', lf.length ? 'Sur le départ : ' + lf.join(', ') : '', lsg.length ? 'Signé : ' + lsg.join(', ') : ''].filter(Boolean).join('   ·   ') || 'Étage complet';
    sl.addText(head, { fontFace: FONT, x: 5.0, y: 0.35, w: 7.83, h: 0.45, fontSize: head.length > 110 ? 9 : 11, bold: true, color: '3F5A4C', align: 'right', valign: 'top', isTextBox: true, margin: 0 });
sl.addShape(pres.shapes.LINE, { x: 0.5, y: 1.3, w: 12.33, h: 0, line: { color: 'E4D9B8', width: 0.75 } });
    // légende
    [[STC.occupied, 'Occupé'], [STC.future, 'Sur le départ'], [STC.signed, 'Signé'], [STC.immediate, 'Libre'], [MEET, 'Salle de réunion']].forEach(([f, t], i) => {
      const l = f; const lx = 5.75 + [0, 1.0, 2.25, 3.1, 3.9][i];
      sl.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: lx, y: 0.93, w: 0.22, h: 0.15, rectRadius: 0.03, fill: { color: f }, line: { color: l, width: 0.75 } });
      sl.addText(t, { fontFace: FONT, x: lx + 0.28, y: 0.88, w: 1.2, h: 0.25, fontSize: 10, color: '5A5248', isTextBox: true, margin: 0 });
    });
    // enveloppe, cours, zones, bureaux : un objet par élément, nommé pour le volet Sélection
    poly(P.outline, { fill: { color: FLOOR }, line: { color: DARK, width: 4, join: 'miter' }, shadow: { type: 'outer', blur: 8, offset: 3, angle: 90, color: '1E4035', opacity: 0.18 } }, 'Enveloppe');
    (P.courts || []).forEach((c, i) => poly(pts(c), { fill: { color: 'F8F5EC' }, line: { color: DARK, width: 2.5 } }, 'Cour ' + (i + 1), { t: c.label || 'COUR', fs: 9, c: 'B09438' }));
    (P.zones || []).forEach((z, i) => {
      const p = pts(z);
      if (z.round || z.oct) {
        const q = p.map(T), xs = q.map(v => v[0]), ys = q.map(v => v[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, d = Math.min(w, h) * 0.92;
        sl.addShape(pres.shapes.OVAL, { x: x0 + (w - d) / 2, y: y0 + (h - d) / 2, w: d, h: d, fill: { color: 'FFFFFF' }, line: { color: 'B5AE9E', width: 1 }, objectName: 'Escalier ' + (i + 1) });
        return;
      }
      const lbl = z.label ? { t: z.kind === 'lift' ? 'ASC.' : z.label, fs: z.small ? 6.5 : 8, c: ZT[z.kind] || '8B8676', fit: 1, auto: 1 } : null;
      const o = { fill: { color: ZF[z.kind] || FLOOR }, line: { color: 'FFFFFF', width: 1.5 } };
      if (lbl && z.vert && !B.rot) o.rotate = 0;
      poly(p, o, (z.label || z.kind) + ' ' + (i + 1), lbl);
    });
    P.rooms.forEach((r, i) => {
      const st = S[r.ref] || 'occupied', occ = st === 'occupied', it = CAT[r.ref];
      const t = r.label || r.ref, c = DARK;
      const q = pts(r).map(T), w = Math.max(...q.map(v => v[0])) - Math.min(...q.map(v => v[0])), h = Math.max(...q.map(v => v[1])) - Math.min(...q.map(v => v[1]));
      const sub = it && it.cap && w > 0.62 && h > 0.5 ? it.cap + ' postes · ' + String(Math.round(it.surface)) + ' m²' : null;
      poly(pts(r), { fill: { color: STC[st] || STC.occupied }, line: { color: 'FFFFFF', width: 2 } }, r.ref || 'Pièce ' + (i + 1),
        r.noLabel || !r.ref ? null : { t, fs: 11, c, fit: 1, runs: sub ? fs => [{ text: t, options: { fontSize: fs, bold: true, color: c, breakLine: true } }, { text: sub, options: { fontSize: Math.min(7.5, Math.max(5.5, w / (sub.length * 0.0085))), bold: false, color: '2E3B35' } }] : null });
    });
    sl.addNotes('Plan stylisé redessiné d’après le plan archi. Chaque pièce est une forme libre nommée (volet Sélection) : déplacer, redimensionner ou modifier les points (clic droit > Modifier les points). Couleur : vert = disponible, gris = occupé, d’après le catalogue au moment de l’export.');
  });
});
pres.writeFile({ fileName: 'The_Bureau_-_Plans_etages.pptx' }).then(f => console.log('ok', f));
