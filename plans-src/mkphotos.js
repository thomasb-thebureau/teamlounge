// PDF avec photos : récap Team Lounge (modèle actuel) + une page par bureau « plan de l'étage + bureau en images »
require('./planclean.js');
const { FL, ST, INF } = require('./data.js');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'out2'); fs.mkdirSync(path.join(OUT, 'plans'), { recursive: true }); fs.mkdirSync(path.join(OUT, 'photos'), { recursive: true });
const D = {}; require('./data-full.json').forEach(o => D[o.ref] = o);
const BLD = { TB1: 'The Bureau I', TB2: 'The Bureau II', TB3: 'The Bureau III', TB4: 'The Bureau IV' };
const ETS = n => n === 0 ? 'RDC' : n === 1 ? '1<sup>er</sup>' : n + '<sup>e</sup>';
const ETL = n => n === 0 ? 'rez-de-chaussée' : n === 1 ? '1ᵉʳ étage' : n + 'ᵉ étage';
const GOLD = '#B09438', GOLDAA = '#8A6A18', SLATE = '#1E4035', IVORY = '#F5EFE5', INK = '#0F0F0F';
const floorOf = ref => Object.keys(FL).find(k => FL[k].rooms.some(r => r.ref === ref));
const num = v => String(v).replace('.', ',');
const shots = [];
const head = t => `<div style="display:flex; align-items:center; gap:10px; margin:0 0 12px;"><span style="display:block; width:28px; height:1px; background:${GOLD};"></span><span style="font-size:10px; font-weight:600; letter-spacing:0.22em; text-transform:uppercase; color:${GOLDAA};">${t}</span></div>`;
const LEG = [['#F6EDD3', GOLD, 'Bureau proposé'], ['#E3EEE7', '#A9C2B3', 'Autres bureaux libres'], ['#F5F3EE', '#D6D0C3', 'Occupés', 1], ['#F3EBD9', '#D9D3C4', 'Tisanerie, palier']]
  .map(([bg, bd, t, h]) => `<span style="display:inline-flex; align-items:center; gap:6px; margin-right:16px; font-size:9.5px; color:rgba(15,15,15,0.75); white-space:nowrap;"><span style="display:block; width:12px; height:11px; background:${bg}; border:1px solid ${bd};${h ? 'background-image:repeating-linear-gradient(45deg,#F5F3EE 0 2px,#D3CDBF 2px 3px);' : ''}"></span>${t}</span>`).join('');
const photo = (ref, a, cap, style) => { const f = `photos/${ref}_${a}.jpg`; fs.copyFileSync(path.join(__dirname, f), path.join(OUT, f));
  return `<div style="position:relative; overflow:hidden; background:#E9E6DF; ${style}"><img src="${f}" style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover;"><span style="position:absolute; left:10px; bottom:10px; background:rgba(15,15,15,0.78); color:#FAFAFA; font-size:8.5px; font-weight:700; letter-spacing:0.14em; text-transform:uppercase; padding:5px 9px;">${cap}</span></div>`; };
const tile = (v, l) => `<div style="background:#FFFFFF; border:1px solid rgba(15,15,15,0.10); padding:12px 16px 11px;"><div style="font-size:21px; font-weight:700; letter-spacing:-0.01em; color:${SLATE}; line-height:1.1;">${v}</div><div style="font-size:8.5px; font-weight:600; letter-spacing:0.14em; text-transform:uppercase; color:rgba(15,15,15,0.55); margin-top:6px;">${l}</div></div>`;

function officePage(ref, opt, grp) {
  const o = D[ref], I = INF[ref] || { cap: o.cap, m2: o.surface }, k = floorOf(ref), et = +k.match(/R(\d)/)[1], b = k.slice(0, 3);
  const name = `${ref.toLowerCase()}-zoom`;
  fs.writeFileSync(path.join(OUT, 'plans', name + '.svg'), planClean(FL[k], { sel: [ref], rot: b === 'TB2', aspect: 1.18, status: r => r === ref ? 'immediate' : (ST[r] || 'occupied'), info: r => INF[r] }));
  shots.push([name, 470]);
  // Pourquoi : uniquement des faits issus des données (description, étage, bureaux libres voisins)
  const desc = String(o.desc || '').replace(/^Jusqu'à \d+ personnes\/postes\.\s*/, '');
  const near = FL[k].rooms.map(r => r.ref).filter(r => r !== ref && !(grp || []).includes(r) && ST[r] === 'immediate' && D[r] && D[r].cap).slice(0, 2);
  const hasTis = FL[k].zones.some(z => z.kind === 'tis');
  const why = [`<b>Bureau de ${o.cap} postes, ${num(o.surface)} m²</b>${desc ? ' : ' + desc.charAt(0).toLowerCase() + desc.slice(1) : '.'}`,
    hasTis ? `<b>Tisanerie sur le même étage</b>, à quelques pas du bureau.` : '',
    o.dispo === 'immediate' ? `<b>Disponible immédiatement</b>, emménagement rapide.` : `<b>Disponible à partir du ${String(o.date).split('-').reverse().join('/')}</b>.`,
    near.length ? `Possibilité de s'étendre : <b>${near.map(r => r + ' (' + D[r].cap + ' postes)').join(' et ')}</b> ${near.length > 1 ? 'sont libres' : 'est libre'} sur le même étage.` : ''].filter(Boolean);
  return `<div class="kt office-pg" style="display:grid; grid-template-columns:minmax(0,0.92fr) minmax(0,1.08fr); gap:28px; margin-top:28px;">`
    + `<div>${head(`Plan de l'étage · ${ETL(et)}`)}<div style="background:#FFFFFF; border:1px solid rgba(15,15,15,0.10); padding:10px; line-height:0;"><img src="plans/${name}.png" style="display:block; width:100%; height:auto;"></div>`
    + `<div style="margin-top:10px; line-height:1.6;">${LEG}</div><div style="font-size:8.5px; color:rgba(15,15,15,0.5); margin-top:4px; font-weight:300;">Plan indicatif, non contractuel. Mobilier à titre d'illustration.</div></div>`
    + `<div>${head((opt ? `<span style="display:inline-block; background:${GOLD}; color:#FAFAFA; letter-spacing:0.06em; padding:2px 7px; margin-right:8px;">${opt}</span>` : '') + `${ref} en images`)}`
    + `<div style="display:grid; grid-template-columns:2fr 1fr; grid-template-rows:1fr 1fr; gap:4px; height:300px;">${photo(ref, 'A1', 'Depuis la porte', 'grid-row:1 / span 2;')}${photo(ref, 'A2', 'Contrechamp', '')}${photo(ref, 'A3', 'Vue fenêtre', '')}</div>`
    + `<div style="display:grid; grid-template-columns:repeat(4,1fr); gap:6px; margin-top:10px;">${tile(num(o.surface) + ' m²', 'Surface')}${tile(o.cap, 'Postes')}${tile(ETS(et), et ? 'Étage' : 'Rez-de-chaussée')}${tile(o.dispo === 'immediate' ? 'Immédiate' : String(o.date).split('-').reverse().join('/'), 'Disponibilité')}</div>`
    + `<div style="margin-top:10px; background:${IVORY}; border-left:3px solid ${GOLD}; padding:14px 18px 12px;"><div style="font-size:10px; font-weight:600; letter-spacing:0.22em; text-transform:uppercase; color:${GOLDAA}; margin-bottom:8px;">Pourquoi ${ref}</div>`
    + why.map(t => `<div style="display:grid; grid-template-columns:12px minmax(0,1fr); gap:6px; font-size:11px; line-height:1.55; color:${INK}; font-weight:300; margin-bottom:3px;"><span style="color:${GOLD}; font-weight:700;">›</span><span>${t}</span></div>`).join('')
    + `</div></div></div>`;
}
function build(src, dst, items) {
  let s = fs.readFileSync(src, 'utf8');
  const A = '<div class="kt" style="display:grid; grid-template-columns:minmax(0,1.6fr) minmax(0,1fr); gap:2px; margin-top';
  if (!s.includes(A)) throw 'annexes';
  s = s.replace(A, items.map(([r, o, g]) => officePage(r, o, g)).join('') + A.replace('class="kt"', 'class="kt annex-1"'));
  fs.writeFileSync(path.join(OUT, dst), s);
}
build('app-pdf-single-d.html', 'pdf-photos-selection.html', [['D302', '', ['D303', 'D202']], ['D303', '', ['D302', 'D202']], ['D202', '', ['D302', 'D303']]]);
build('app-pdf-options-d.html', 'pdf-photos-options.html', [['D302', 'Option 1', ['D303']], ['D303', 'Option 1', ['D302']], ['D305', 'Option 2', []]]);
fs.writeFileSync(path.join(OUT, 'shots.json'), JSON.stringify(shots));
console.log('ok', shots.length);
