// V3 « éditorial » : PDF (couverture photo, plans de situation façon maquette, bureaux en images) + mails illustrés.
// Base : les modèles réellement générés par Team Lounge (app-*-d.html), enrichis.
require('./planclean.js');
const { FL, ST, INF } = require('./data.js');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'out3');
const D = {}; require('./data-full.json').forEach(o => D[o.ref] = o);
const BLD = { TB1: ['The Bureau I', 'Paris VIIIᵉ · Triangle d’Or'], TB2: ['The Bureau II', 'Paris VIIIᵉ · Champs-Élysées'], TB3: ['The Bureau III', 'Paris IIᵉ · Opéra'], TB4: ['The Bureau IV', 'Paris IIᵉ · Bourse'] };
const GOLD = '#B09438', GOLDAA = '#8A6A18', GOLDLT = '#D4B870', SLATE = '#1E4035', IVORY = '#F5EFE5', INK = '#0F0F0F';
const SERIF = "font-family:Spectral,Georgia,serif;";
const floorOf = ref => Object.keys(FL).find(k => FL[k].rooms.some(r => r.ref === ref));
const etN = k => +k.match(/R(\d)/)[1];
const ETL = n => n === 0 ? 'rez-de-chaussée' : n === 1 ? '1ᵉʳ étage' : n + 'ᵉ étage';
const ETS = n => n === 0 ? 'RDC' : n === 1 ? '1<sup>er</sup>' : n + '<sup>e</sup>';
const num = v => String(v).replace('.', ',');
const eur = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const dispo = o => o.dispo === 'immediate' ? 'Immédiate' : String(o.date).split('-').reverse().join('/');
const shots = [];
const stat = sel => r => sel.includes(r) ? 'immediate' : (ST[r] || 'occupied');
function svgPlan(name, k, sel, opts, w) {
  const svg = planClean(FL[k], Object.assign({ sel, rot: k.startsWith('TB2'), status: stat(sel), info: r => INF[r] }, opts));
  fs.writeFileSync(path.join(OUT, 'plans', name + '.svg'), svg); shots.push([name, w]); return `plans/${name}.png`;
}
const zoomPlan = (k, sel, w, ar, fit) => svgPlan(`${k.toLowerCase()}-${sel.join('-').toLowerCase()}-zoom${String(ar).replace('.', '')}${fit ? 'f' : ''}`, k, sel, { zoom: true, aspect: ar, fit }, w);
const fullPlan = (k, sel, w) => svgPlan(`${k.toLowerCase()}-${sel.join('-').toLowerCase()}-full`, k, sel, { crop: false, inset: false, frame: planZoomRect(FL[k], sel, k.startsWith('TB2'), 1.25) }, w);
const groups = refs => { const g = {}; refs.forEach(r => { const k = floorOf(r); (g[k] = g[k] || []).push(r); }); return Object.entries(g); };

/* ===================== PDF ===================== */
const head = (t, mt) => `<div style="display:flex; align-items:center; gap:10px; margin:${mt || 0} 0 12px;"><span style="display:block; width:28px; height:1px; background:${GOLD};"></span><span style="font-size:10px; font-weight:600; letter-spacing:0.22em; text-transform:uppercase; color:${GOLDAA};">${t}</span></div>`;
const optTag = o => o ? `<span style="display:inline-block; background:${GOLD}; color:#FAFAFA; letter-spacing:0.06em; padding:2px 7px; margin-right:8px;">${o}</span>` : '';
const LEG = [['#F6EDD3', GOLD, 'Bureau proposé'], ['#E3EEE7', '#A9C2B3', 'Autres bureaux libres'], ['#F5F3EE', '#D6D0C3', 'Occupés', 1], ['#F3EBD9', '#D9D3C4', 'Tisanerie, palier'], ['#E7EEF2', '#C9D6DD', 'Sanitaires'], ['#B7CDD6', '#B7CDD6', 'Fenêtres']]
  .map(([bg, bd, t, h]) => `<span style="display:inline-flex; align-items:center; gap:6px; margin-right:16px; font-size:9.5px; color:rgba(15,15,15,0.75); white-space:nowrap;"><span style="display:block; width:12px; height:${t === 'Fenêtres' ? 4 : 11}px; background:${bg}; border:1px solid ${bd};${h ? 'background-image:repeating-linear-gradient(45deg,#F5F3EE 0 2px,#D3CDBF 2px 3px);' : ''}"></span>${t}</span>`).join('');
const NOTE = `<div style="font-size:8.5px; color:rgba(15,15,15,0.5); margin-top:4px; font-weight:300;">Plan indicatif, non contractuel, réalisé d’après les plans d’architecte. Mobilier à titre d’illustration.</div>`;
const box = inner => `<div style="background:#FFFFFF; border:1px solid rgba(15,15,15,0.10); padding:14px; line-height:0;">${inner}</div>`;

const photo = (src, cap, style) => `<div style="position:relative; overflow:hidden; background:#E9E6DF; ${style}"><img src="${src}" style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover;"><span style="position:absolute; left:10px; bottom:10px; background:rgba(15,15,15,0.78); color:#FAFAFA; font-size:8.5px; font-weight:700; letter-spacing:0.14em; text-transform:uppercase; padding:5px 9px;">${cap}</span></div>`;
const tile = (v, l) => `<div style="background:#FFFFFF; border:1px solid rgba(15,15,15,0.10); padding:11px 12px 10px; white-space:nowrap;"><div style="font-size:18px; font-weight:700; letter-spacing:-0.01em; color:${SLATE}; line-height:1.1;">${v}</div><div style="font-size:8.5px; font-weight:600; letter-spacing:0.14em; text-transform:uppercase; color:rgba(15,15,15,0.55); margin-top:6px;">${l}</div></div>`;
function why(ref, grp) {
  const o = D[ref], k = floorOf(ref), desc = String(o.desc || '').replace(/^Jusqu'à \d+ personnes\/postes\.\s*/, '');
  const near = FL[k].rooms.map(r => r.ref).filter(r => r !== ref && !grp.includes(r) && ST[r] === 'immediate' && D[r] && D[r].cap).slice(0, 2);
  return [`<b>Bureau de ${o.cap} postes, ${num(o.surface)} m²</b>${desc ? ' : ' + desc.charAt(0).toLowerCase() + desc.slice(1) : '.'}`,
    FL[k].zones.some(z => z.kind === 'tis') ? `<b>Tisanerie sur le même étage</b>, à quelques pas du bureau.` : '',
    o.dispo === 'immediate' ? `<b>Disponible immédiatement</b>, emménagement rapide.` : `<b>Disponible à partir du ${dispo(o)}</b>.`,
    near.length ? `Possibilité de s'étendre : <b>${near.map(r => r + ' (' + D[r].cap + ' postes)').join(' et ')}</b> ${near.length > 1 ? 'sont libres' : 'est libre'} sur le même étage.` : ''].filter(Boolean);
}
const CLIENT = 'Camille Martin · Société Exemple';
const fill = (src, pad) => `<div style="position:relative; flex:1; min-height:0; background:#FFFFFF; border:1px solid rgba(15,15,15,0.10);"><img src="${src}" style="position:absolute; left:${pad}px; top:${pad}px; width:calc(100% - ${2 * pad}px); height:calc(100% - ${2 * pad}px); object-fit:contain;"></div>`;
const kicker = t => `<div style="font-size:9px; font-weight:700; letter-spacing:0.22em; text-transform:uppercase; color:${GOLDAA};">${t}</div>`;
const bigT = (t, s) => `<div style="display:flex; align-items:baseline; gap:12px; margin:5px 0 12px;"><span style="font-size:24px; font-weight:200; letter-spacing:-0.02em; line-height:1.1;">${t}</span>${s ? `<span style="font-size:10.5px; font-weight:500; letter-spacing:0.04em; color:rgba(15,15,15,0.5);">${s}</span>` : ''}</div>`;
let PN = 1;
function pg(section, body) {
  PN++;
  return `<section class="pg" style="width:297mm; height:210mm; box-sizing:border-box; padding:9mm 11mm 7mm; display:flex; flex-direction:column; background:#FAFAFA; font-family:'Plus Jakarta Sans',sans-serif; color:${INK}; font-size:11px; line-height:1.5; overflow:hidden;">`
    + `<div style="display:flex; align-items:center; gap:16px; padding-bottom:9px; border-bottom:1px solid ${GOLD};"><img src="http://localhost:8765/logo.svg" style="height:17px; width:auto;"><span style="width:1px; height:14px; background:rgba(15,15,15,0.2);"></span><span style="font-size:9px; font-weight:700; letter-spacing:0.2em; text-transform:uppercase; color:${GOLDAA};">${section}</span><span style="margin-left:auto; font-weight:400; font-size:12px; color:rgba(15,15,15,0.6);">${CLIENT}</span></div>`
    + `<div style="flex:1; min-height:0; display:flex; padding-top:14px;">${body}</div>`
    + `<div style="display:flex; align-items:center; gap:12px; padding-top:7px; margin-top:10px; border-top:0.5px solid rgba(15,15,15,0.15); font-size:8.5px; color:rgba(15,15,15,0.5); letter-spacing:0.04em;"><span>Proposition personnalisée · 15/12/2026</span><span style="margin-left:auto;">thebureau.paris</span><span class="pn" style="font-weight:700; color:${GOLDAA}; letter-spacing:0.1em;"></span></div></section>`;
}
const legend = `<div style="display:flex; align-items:center; flex-wrap:wrap; gap:4px 0; margin-top:10px; padding-top:8px; border-top:0.5px solid rgba(15,15,15,0.10);">${LEG}<span style="margin-left:auto;">${NOTE}</span></div>`;
function reperes2(k, refs) {
  const Z = FL[k].zones, has = t => Z.some(z => z.kind === t), free = FL[k].rooms.map(r => r.ref).filter(r => !refs.includes(r) && ST[r] === 'immediate' && D[r] && D[r].cap);
  const amen = [has('tis') && 'Tisanerie', has('meet') && 'Salle de réunion', has('lift') && 'Ascenseur', has('wc') && 'Sanitaires', has('booth') && 'Cabines téléphoniques'].filter(Boolean);
  return `<div style="background:${IVORY}; border-left:3px solid ${GOLD}; padding:13px 16px 11px;">${kicker('Repères à cet étage')}<div style="height:7px"></div>`
    + refs.map(r => `<div style="display:flex; align-items:center; gap:10px; padding:6px 0; border-bottom:0.5px solid rgba(15,15,15,0.12);"><span style="display:inline-block; background:${SLATE}; color:#FAFAFA; font-size:9px; font-weight:700; letter-spacing:0.06em; padding:3px 8px;">${r}</span><span style="font-size:11px;">${num(D[r].surface)} m² · ${D[r].cap} postes</span><span style="margin-left:auto; font-size:9px; font-weight:700; letter-spacing:0.14em; text-transform:uppercase; color:${GOLDAA};">Proposé</span></div>`).join('')
    + `<div style="font-weight:400; font-size:12.5px; color:rgba(15,15,15,0.7); margin-top:8px; line-height:1.5;">${amen.join(' · ')}${free.length ? `<br>Autres bureaux libres : ${free.slice(0, 4).join(', ')}` : ''}</div></div>`;
}
function floorPage(k, refs, opt) {
  const b = k.slice(0, 3), et = etN(k);
  return pg(optTag(opt) + 'Situation dans l’immeuble', `<div style="flex:1; display:flex; flex-direction:column; min-height:0;"><div style="flex:1; display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.05fr); gap:26px; min-height:0;">`
    + `<div style="display:flex; flex-direction:column; min-height:0;">${kicker(BLD[b][0] + ' · ' + BLD[b][1])}${bigT(`Plan du <b style="font-weight:800">${ETL(et)}</b>`)}${fill(fullPlan(k, refs, 520), 12)}<div style="height:12px"></div>${reperes2(k, refs)}</div>`
    + `<div style="display:flex; flex-direction:column; min-height:0;">${kicker('Zoom')}${bigT(`Autour de <b style="font-weight:800">${refs.join(' et ')}</b>`)}${fill(zoomPlan(k, refs, 560, 0.92, true), 14)}</div></div>${legend}</div>`);
}
function officePage(ref, opt, grp) {
  const o = D[ref], k = floorOf(ref), et = etN(k), b = k.slice(0, 3);
  return pg(optTag(opt) + 'Le bureau ' + ref, `<div style="flex:1; display:flex; flex-direction:column; min-height:0;"><div style="flex:1; display:grid; grid-template-columns:minmax(0,0.95fr) minmax(0,1.05fr); gap:26px; min-height:0;">`
    + `<div style="display:flex; flex-direction:column; min-height:0;">${kicker(BLD[b][0] + ' · ' + ETL(et))}${bigT(`Bureau <b style="font-weight:800">${ref}</b>`, num(o.surface) + ' m² · ' + o.cap + ' postes')}${fill(zoomPlan(k, [ref], 520, 0.9, true), 14)}`
    + `<div style="display:grid; grid-template-columns:repeat(4,1fr); gap:6px; margin-top:8px;">${tile(num(o.surface) + ' m²', 'Surface')}${tile(o.cap, 'Postes')}${tile(ETS(et), 'Étage')}${tile(dispo(o), 'Disponibilité')}</div></div>`
    + `<div style="display:flex; flex-direction:column; min-height:0;">${kicker('En images')}${bigT(`Vues du <b style="font-weight:800">bureau</b>`)}`
    + `<div style="flex:1; min-height:0; display:grid; grid-template-columns:2fr 1fr; grid-template-rows:1fr 1fr; gap:4px;">${photo(`img/${ref}_A1.jpg`, 'Depuis la porte', 'grid-row:1 / span 2;')}${photo(`img/${ref}_A2.jpg`, 'Contrechamp', '')}${photo(`img/${ref}_A3.jpg`, 'Vue fenêtre', '')}</div>`
    + `<div style="margin-top:8px; background:${IVORY}; border-left:3px solid ${GOLD}; padding:12px 16px 9px;">${kicker('Pourquoi ' + ref)}<div style="height:6px"></div>`
    + why(ref, grp).map(t => `<div style="display:grid; grid-template-columns:12px minmax(0,1fr); gap:6px; font-size:10.5px; line-height:1.5; font-weight:300; margin-bottom:2px;"><span style="color:${GOLD}; font-weight:700;">›</span><span>${t}</span></div>`).join('')
    + `</div></div></div>${legend}</div>`);
}
// Bandeau photos en page 1, sous le récapitulatif
function strip(items, h) {
  return `<div class="kt strip" style="margin-top:${h > 30 ? 22 : 8}px;">${head('Vos bureaux en images')}<div style="display:grid; grid-template-columns:repeat(${items.length},1fr); gap:6px;">`
    + items.map(([r, opt]) => `<div style="position:relative; height:${h}mm; overflow:hidden; background:#E9E6DF;"><img src="img/${r}_A1.jpg" style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:center 60%;"><div style="position:absolute; left:0; right:0; bottom:0; height:60%; background:linear-gradient(to top, rgba(15,15,15,0.62), rgba(15,15,15,0));"></div>`
      + (opt ? `<span style="position:absolute; left:7px; top:7px; background:${GOLD}; color:#FAFAFA; font-size:8px; font-weight:700; letter-spacing:0.08em; padding:2px 7px;">${opt}</span>` : '')
      + `<div style="position:absolute; left:9px; right:9px; bottom:6px; display:flex; align-items:baseline; gap:7px; color:#FAFAFA;"><span style="font-weight:700; font-size:11.5px;">${r}</span><span style="font-weight:400; font-size:11px; opacity:.85;">${ETL(etN(floorOf(r)))}</span><span style="margin-left:auto; font-size:9.5px;">${num(D[r].surface)} m² · ${D[r].cap} postes</span></div></div>`).join('')
    + `</div></div>`;
}
const PRINT = `<style>@page{size:297mm 210mm;margin:0}html,body{-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg,.page+.page,.pg+.page{break-before:page}.page{min-height:0!important;box-sizing:border-box;-webkit-box-decoration-break:clone;box-decoration-break:clone}.kt{break-inside:avoid}.annex-1{margin-top:0!important}
@media screen{.pg{margin-top:16px;box-shadow:0 2px 12px rgba(0,0,0,.08)}}</style>`;
function pdf(src, dst, stripHtml, extra) {
  let s = fs.readFileSync(src, 'utf8');
  const A = '<div class="kt" style="display:grid; grid-template-columns:minmax(0,1.6fr) minmax(0,1fr); gap:2px; margin-top';
  if (!s.includes(A)) throw 'annexes';
  const P = s.match(/<div class="page" style="[^"]*">/)[0];
  s = s.replace('</head>', PRINT + '</head>').replace(A, stripHtml + '</div>' + extra + P + A.replace('class="kt"', 'class="kt annex-1"'));
  fs.writeFileSync(path.join(OUT, dst), s);
}
const tot = refs => refs.reduce((a, r) => a + D[r].prix, 0), seats = refs => refs.reduce((a, r) => a + D[r].cap, 0);
{
  PN = 1; const S = ['D302', 'D303', 'D202'];
  const extra = groups(S).map(([k, r]) => floorPage(k, r)).join('') + S.map(r => officePage(r, '', S)).join('');
  pdf('app-pdf-single-d.html', 'pdf-selection.html', '', extra);
}
{
  PN = 1; const O = [['D302', 'D303'], ['D305']];
  let extra = '';
  O.forEach((refs, i) => { groups(refs).forEach(([k, r]) => extra += floorPage(k, r, 'Option ' + (i + 1))); refs.forEach(r => extra += officePage(r, 'Option ' + (i + 1), refs)); });
  pdf('app-pdf-options-d.html', 'pdf-options.html', '', extra);
}

/* ===================== MAIL ===================== */
const F = 'font-family:Plus Jakarta Sans,Arial,sans-serif;';
const FS = 'font-family:Spectral,Georgia,serif;';
const CTA = '<tr><td class="ep" style="background:#ffffff;padding:26px 36px;text-align:center">';
const secHead = (t, r) => `<table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td valign="middle" style="white-space:nowrap"><span style="display:inline-block;width:22px;height:1px;background:${GOLD};vertical-align:middle;margin-right:8px"></span><span style="font-size:9px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:${GOLDAA};${F}">${t}</span></td>${r ? `<td align="right" style="font-size:8.5px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#5a5248;${F}">${r}</td>` : ''}</tr></table>`;
const cap = t => `<div style="${F}font-size:8px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#8a8275;padding:6px 0 0">${t}</div>`;
function mailOffice(ref, W) {
  const o = D[ref], k = floorOf(ref), half = Math.floor((W - 8) / 2);
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 22px">`
    + `<tr><td colspan="2" style="padding:0 0 10px"><table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td valign="bottom" style="${F}"><span style="display:inline-block;background:${SLATE};color:#fff;font-size:10px;font-weight:700;letter-spacing:.06em;padding:4px 9px;vertical-align:middle">${ref}</span> <span style="${F}font-size:16px;color:${INK};vertical-align:middle;padding-left:6px">${BLD[k.slice(0, 3)][0]}, ${ETL(etN(k))}</span></td><td align="right" valign="bottom" style="${F}font-size:11px;color:#5a5248;white-space:nowrap">${num(o.surface)} m² · ${o.cap} postes · <b style="color:${SLATE}">${dispo(o)}</b></td></tr></table></td></tr>`
    + `<tr><td colspan="2" style="padding:0;line-height:0"><img src="img/${ref}_a1.jpg" width="${W}" style="display:block;width:100%;max-width:${W}px;height:auto;border:0" alt="${ref}, vue depuis la porte"></td></tr>`
    + `<tr><td width="${half}" style="padding:8px 4px 0 0;line-height:0;vertical-align:top"><img src="img/${ref}_A2_s.jpg" width="${half}" style="display:block;width:100%;height:auto;border:0" alt="${ref}, contrechamp"></td><td width="${half}" style="padding:8px 0 0 4px;line-height:0;vertical-align:top"><img src="img/${ref}_A3_s.jpg" width="${half}" style="display:block;width:100%;height:auto;border:0" alt="${ref}, vue fenêtre"></td></tr>`
    + `<tr><td colspan="2" style="padding:10px 0 0;${F}font-size:12px;line-height:1.6;color:#3d3830;border-bottom:0.5px solid rgba(15,15,15,0.12);padding-bottom:14px">${why(ref, []).slice(0, 1)[0]}</td></tr></table>`;
}
function mailPhotos(ref, W) {
  const half = Math.floor((W - 8) / 2);
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0">`
    + `<tr><td colspan="2" style="padding:0;line-height:0"><img src="img/${ref}_a1.jpg" width="${W}" style="display:block;width:100%;max-width:${W}px;height:auto;border:0" alt="${ref}, vue depuis la porte"></td></tr>`
    + `<tr><td width="${half}" style="padding:8px 4px 0 0;line-height:0;vertical-align:top"><img src="img/${ref}_A2_s.jpg" width="${half}" style="display:block;width:100%;height:auto;border:0" alt="${ref}, contrechamp"></td><td width="${half}" style="padding:8px 0 0 4px;line-height:0;vertical-align:top"><img src="img/${ref}_A3_s.jpg" width="${half}" style="display:block;width:100%;height:auto;border:0" alt="${ref}, vue fenêtre"></td></tr></table>`;
}
function mailPlan(k, refs, W) {
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:0.5px solid rgba(15,15,15,0.14);margin:0 0 14px;background:#fff">`
    + `<tr><td style="padding:10px 14px;border-bottom:0.5px solid rgba(15,15,15,0.10);${F}font-size:12px"><b>${BLD[k.slice(0, 3)][0]}</b> <span style="color:${GOLDAA}">· ${ETL(etN(k))} · zoom autour de ${refs.join(' et ')}</span></td></tr>`
    + `<tr><td style="padding:10px;line-height:0"><img src="${zoomPlan(k, refs, W, 1.45)}" width="${W - 22}" style="display:block;width:100%;height:auto;border:0" alt="Plan ${refs.join(', ')}"></td></tr>`
    + `<tr><td style="padding:8px 14px 9px;background:#FBF8F1;border-top:0.5px solid rgba(15,15,15,0.08);${F}font-size:9.5px;color:#5a5248">`
    + [['#F6EDD3', GOLD, 'Proposé'], ['#E3EEE7', '#A9C2B3', 'Libre'], ['#F5F3EE', '#D6D0C3', 'Occupé'], ['#F3EBD9', '#D9D3C4', 'Tisanerie, palier']].map(([bg, bd, t]) => `<span style="display:inline-block;width:10px;height:9px;background:${bg};border:1px solid ${bd};vertical-align:-1px;margin-right:5px"></span>${t}&nbsp;&nbsp;&nbsp;&nbsp;`).join('') + `</td></tr></table>`;
}
function hero(ref) {
  const k = floorOf(ref);
  return `<tr><td style="padding:0;line-height:0;background:#ffffff"><img src="img/${ref}_hero.jpg" width="600" style="display:block;width:100%;max-width:600px;height:auto;border:0" alt="${ref}"></td></tr>`
    + `<tr><td class="ep" style="background:#ffffff;padding:8px 36px 0;${F}font-size:8.5px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#8a8275">${ref} · ${BLD[k.slice(0, 3)][0]} · ${ETL(etN(k))} · <span style="${F}text-transform:none;letter-spacing:0;font-size:11px;font-weight:400">${D[ref].adresse}</span></td></tr>`;
}
const NOTEM = `<p style="margin:0;font-size:9.5px;color:#8a8275;${F}">Plans indicatifs, non contractuels. Mobilier à titre d’illustration.</p>`;
function insertHero(s, ref) { const i = s.indexOf('<tr><td class="ep" style="background:#ffffff;padding:24px 36px 6px">'); if (i < 0) throw 'intro'; return s.slice(0, i) + hero(ref) + s.slice(i); }
// Mail sélection
{
  const S = ['D302', 'D303', 'D202'];
  let s = insertHero(fs.readFileSync('app-mail-single-d.html', 'utf8'), 'D302');
  const sec = `<tr><td class="ep" style="background:#ffffff;padding:30px 36px 0">${secHead('Vos bureaux en images', S.length + ' bureaux')}<div style="height:14px;line-height:14px">&nbsp;</div>${S.map(r => mailOffice(r, 528)).join('')}</td></tr>`
    + `<tr><td class="ep" style="background:#ffffff;padding:8px 36px 0">${secHead('Où se situent vos bureaux', 'Plans de situation')}<div style="height:14px;line-height:14px">&nbsp;</div>${groups(S).map(([k, r]) => mailPlan(k, r, 528)).join('')}${NOTEM}</td></tr>`;
  s = s.replace(CTA, sec + CTA);
  fs.writeFileSync(path.join(OUT, 'mail-selection.html'), s);
}
// Mail options : images + plan dans chaque carte
{
  const O = [['D302', 'D303'], ['D305']];
  let s = insertHero(fs.readFileSync('app-mail-options-d.html', 'utf8'), 'D302');
  const re = /<tr><td style="padding:0 0 \d+px"><table width="100%"[^>]*border:0\.5px solid rgba\(176,148,56,0\.45\)/g;
  const st = []; let m; while ((m = re.exec(s))) st.push(m.index);
  if (st.length !== O.length) throw 'cards';
  const ends = st.map(a => { const t = /<(\/?)table\b/g; t.lastIndex = s.indexOf('<table', a); let d = 0, x; while ((x = t.exec(s))) { d += x[1] ? -1 : 1; if (!d) return x.index; } });
  for (let i = O.length - 1; i >= 0; i--) {
    // Plan de situation en bas de la carte
    s = s.slice(0, ends[i]) + `<tr><td style="padding:6px 16px 4px;background:#ffffff">${groups(O[i]).map(([k, r]) => mailPlan(k, r, 494)).join('')}</td></tr>` + s.slice(ends[i]);
    // Photos juste sous la ligne de chaque bureau (même tableau, pas de nouvel encadré)
    for (const r of [...O[i]].reverse()) {
      const a = s.indexOf(`>${r}</span></td>`, st[i]); if (a < 0 || a > ends[i]) throw 'row ' + r;
      const e = s.indexOf('</tr>', a) + 5;
      s = s.slice(0, e) + `<tr><td colspan="7" style="background:#ffffff;padding:0 10px 16px">${mailPhotos(r, 470)}</td></tr>` + s.slice(e);
    }
  }
  s = s.replace(CTA, `<tr><td class="ep" style="background:#ffffff;padding:8px 36px 0">${NOTEM}</td></tr>` + CTA);
  fs.writeFileSync(path.join(OUT, 'mail-options.html'), s);
}
fs.writeFileSync(path.join(OUT, 'shots.json'), JSON.stringify([...new Map(shots.map(x => [x[0], x])).values()]));
console.log('ok', shots.length);
