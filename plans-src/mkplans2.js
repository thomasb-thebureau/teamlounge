// Intègre les plans « maquette » dans les VRAIS modèles Team Lounge (mail + PDF capturés depuis l'app).
require('./planclean.js');
const { FL, ST, INF } = require('./data.js');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(path.join(OUT, 'plans'), { recursive: true });
const D = {}; require('./data-full.json').forEach(o => D[o.ref] = o);
const BLD = { TB1: { nm: 'The Bureau I', rot: false }, TB2: { nm: 'The Bureau II', rot: true }, TB3: { nm: 'The Bureau III', rot: false }, TB4: { nm: 'The Bureau IV', rot: false } };
const ETG = n => n === 0 ? 'Rez-de-chaussée' : n === 1 ? '1er étage' : n + 'e étage';
const F = 'font-family:Plus Jakarta Sans,Arial,sans-serif;';
function floorOf(ref) { for (const k in FL) if (FL[k].rooms.some(r => r.ref === ref)) return k; }
function groups(refs) { const g = {}; refs.forEach(r => { const k = floorOf(r); (g[k] = g[k] || []).push(r); }); return Object.entries(g); }
const shots = [];
function plan(k, sel, aspect, w) {
  const b = k.slice(0, 3), et = +k.match(/R(\d)/)[1];
  const name = `${b.toLowerCase()}-r${et}-${sel.join('-').toLowerCase()}-${String(aspect).replace('.', '')}`;
  const svg = planClean(FL[k], { sel, rot: BLD[b].rot, aspect, crop: false, inset: false, status: r => sel.includes(r) ? 'immediate' : (ST[r] || 'occupied'), info: r => INF[r] });
  fs.writeFileSync(path.join(OUT, 'plans', name + '.svg'), svg); shots.push([name, w]);
  return { name, b, et, nm: BLD[b].nm, adr: (D[sel[0]] || {}).adresse || '' };
}
const badge = r => `<span style="display:inline-block;background:#1E4035;color:#fff;font-size:9px;font-weight:700;letter-spacing:.06em;padding:4px 8px;margin-left:4px;${F}">${r}</span>`;
const sw = (bg, bd, t, hatch) => `<td style="padding:0 12px 0 0;white-space:nowrap;${F}font-size:9.5px;color:#5a5248"><span style="display:inline-block;width:11px;height:9px;vertical-align:-1px;margin-right:5px;background:${bg};border:1px solid ${bd};${hatch ? 'background-image:repeating-linear-gradient(45deg,#F5F3EE 0 2px,#D3CDBF 2px 3px);' : ''}"></span>${t}</td>`;
const legend = `<table cellpadding="0" cellspacing="0" border="0"><tr>${sw('#F6EDD3', '#B09438', 'Bureau proposé')}${sw('#E3EEE7', '#A9C2B3', 'Libre')}${sw('#F5F3EE', '#D6D0C3', 'Occupé', 1)}${sw('#F3EBD9', '#D9D3C4', 'Espaces communs')}</tr></table>`;

// ---------- EMAIL ----------
function mailPlan(k, refs, inCard) {
  const p = plan(k, refs, 1.6, 528);
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:0.5px solid rgba(15,15,15,0.14);margin:0 0 12px;background:#ffffff">`
    + `<tr><td style="padding:10px 14px;border-bottom:0.5px solid rgba(15,15,15,0.10)"><table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td valign="middle" style="${F}font-size:12px;color:#0F0F0F"><b>${p.nm}</b> <span style="color:#8A6A18">· ${ETG(p.et)}</span></td><td align="right" valign="middle" style="white-space:nowrap">${refs.map(badge).join('')}</td></tr></table></td></tr>`
    + `<tr><td style="padding:0;line-height:0"><img src="plans/${p.name}.png" width="${inCard ? 494 : 526}" style="display:block;width:100%;max-width:${inCard ? 494 : 526}px;height:auto;border:0" alt="Plan ${p.nm}, ${ETG(p.et)} : ${refs.join(', ')}"></td></tr>`
    + `<tr><td style="padding:8px 14px 9px;background:#FBF8F1;border-top:0.5px solid rgba(15,15,15,0.08)">${legend}</td></tr></table>`;
}
const secHead = (t, right) => `<table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td valign="middle" style="white-space:nowrap"><span style="display:inline-block;width:22px;height:1px;background:#B09438;vertical-align:middle;margin-right:8px"></span><span style="font-size:9px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#8A6A18;${F}">${t}</span></td>${right ? `<td align="right" valign="middle" style="font-size:8.5px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#5a5248;${F}">${right}</td>` : ''}</tr></table>`;
const CTA = '<tr><td class="ep" style="background:#ffffff;padding:26px 36px;text-align:center">';

// Mail · sélection (une proposition) : section dédiée avant « Réserver une visite »
{
  const SEL = ['A304', 'A212', 'A000'];
  let s = fs.readFileSync('app-mail-single.html', 'utf8');
  const blocks = groups(SEL).map(([k, r]) => mailPlan(k, r)).join('');
  const sec = `<tr><td class="ep" style="background:#ffffff;padding:26px 36px 0">${secHead('Où se situent vos bureaux', 'Plans de situation')}<div style="height:12px;line-height:12px">&nbsp;</div>${blocks}<p style="margin:2px 0 0;font-size:9.5px;color:#8a8275;${F}">Plans stylisés non contractuels, mobilier indicatif selon la capacité du bureau.</p></td></tr>`;
  if (!s.includes(CTA)) throw 'CTA single';
  s = s.replace(CTA, sec + CTA);
  fs.writeFileSync(path.join(OUT, 'mail-selection.html'), s);
}
// Mail · options : plan(s) dans chaque carte option
{
  const OPTS = [['A304', 'A212'], ['A000']];
  let s = fs.readFileSync('app-mail-options.html', 'utf8');
  const re = /<tr><td style="padding:0 0 \d+px"><table width="100%"[^>]*border:0\.5px solid rgba\(176,148,56,0\.45\)/g;
  const starts = []; let m; while ((m = re.exec(s))) starts.push(m.index);
  if (starts.length !== OPTS.length) throw 'cards ' + starts.length;
  // fin de chaque carte : on suit la profondeur des <table>
  const ends = starts.map(st => { const tre = /<(\/?)table\b/g; tre.lastIndex = s.indexOf('<table', st); let d = 0, mm; while ((mm = tre.exec(s))) { d += mm[1] ? -1 : 1; if (!d) return mm.index; } });
  for (let i = OPTS.length - 1; i >= 0; i--) {
    const add = `<tr><td style="padding:4px 16px 4px;background:#ffffff"><div style="padding:10px 0 2px;${F}font-size:8px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#8A6A18">Situation sur ${groups(OPTS[i]).length > 1 ? 'les étages' : "l'étage"}</div>${groups(OPTS[i]).map(([k, r]) => mailPlan(k, r, 1)).join('')}</td></tr>`;
    s = s.slice(0, ends[i]) + add + s.slice(ends[i]);
  }
  s = s.replace(CTA, `<tr><td class="ep" style="background:#ffffff;padding:8px 36px 0"><p style="margin:0;font-size:9.5px;color:#8a8275;${F}">Plans stylisés non contractuels, mobilier indicatif selon la capacité du bureau.</p></td></tr>` + CTA);
  fs.writeFileSync(path.join(OUT, 'mail-options.html'), s);
}

// ---------- PDF ----------
const pdfSec = t => `<div style="display:flex; align-items:center; gap:10px; margin:0 0 10px;"><span style="display:block; width:28px; height:1px; background:#B09438;"></span><span style="font-size:10px; font-weight:600; letter-spacing:0.22em; text-transform:uppercase; color:#8A6A18;">${t}</span></div>`;
const pdfLegend = [['#F6EDD3', '#B09438', 'Bureau proposé'], ['#E3EEE7', '#A9C2B3', 'Libre'], ['#F5F3EE', '#D6D0C3', 'Occupé', 1], ['#F3EBD9', '#D9D3C4', 'Espaces communs']]
  .map(([bg, bd, t, h]) => `<div style="display:flex; align-items:center; gap:7px; font-size:9px; color:rgba(15,15,15,0.7);"><span style="display:block; width:12px; height:10px; background:${bg}; border:1px solid ${bd};${h ? 'background-image:repeating-linear-gradient(45deg,#F5F3EE 0 2px,#D3CDBF 2px 3px);' : ''}"></span>${t}</div>`).join('');
function pdfPlan(k, refs, opt) {
  const p = plan(k, refs, 1.5, 830);
  const rows = refs.map(r => { const o = D[r] || {}; return `<div style="display:flex; align-items:center; gap:10px; padding:8px 0; border-top:0.5px solid rgba(15,15,15,0.12);"><span style="display:inline-block; background:#1E4035; color:#FAFAFA; font-size:9px; font-weight:700; letter-spacing:0.06em; padding:4px 8px;">${r}</span><span style="font-size:10px; color:#0F0F0F;">${String(o.surface).replace('.', ',')} m² · ${o.cap} postes</span><span style="margin-left:auto; font-size:9.5px; font-weight:300;">${o.dispo === 'immediate' ? 'Immédiate' : 'À venir'}</span></div>`; }).join('');
  return `<div class="kt plan-pg" style="display:grid; grid-template-columns:minmax(0,1fr) 236px; border:0.5px solid rgba(176,148,56,0.45); border-left:3px solid #B09438; background:#FFFFFF; margin-bottom:14px;">`
    + `<div style="line-height:0; border-right:0.5px solid rgba(15,15,15,0.10);"><img src="plans/${p.name}.png" style="display:block; width:100%; height:auto;"></div>`
    + `<div style="display:flex; flex-direction:column; padding:16px 16px 14px; background:#F5EFE5;">`
    + `<div style="font-size:8px; font-weight:700; letter-spacing:0.18em; text-transform:uppercase; color:#8A6A18; margin-bottom:12px;">Plan de situation</div>` + (opt ? `<div style="margin-bottom:10px;"><span style="display:inline-block; background:#B09438; color:#FAFAFA; font-size:9px; font-weight:700; letter-spacing:0.06em; padding:3px 8px;">${opt}</span></div>` : '')
    + `<div style="font-size:15px; font-weight:700; letter-spacing:-0.01em; color:#0F0F0F;">${p.nm}</div><div style="font-size:10px; color:#8A6A18; margin:3px 0 2px; font-weight:600; letter-spacing:0.08em; text-transform:uppercase;">${ETG(p.et)}</div><div style="font-size:9.5px; color:rgba(15,15,15,0.55); margin-bottom:12px;">${p.adr}</div>`
    + `<div style="font-size:8px; font-weight:700; letter-spacing:0.16em; text-transform:uppercase; color:#8A6A18; margin-bottom:2px;">${refs.length > 1 ? 'Bureaux proposés' : 'Bureau proposé'}</div>${rows}`
    + `<div style="margin-top:auto; padding-top:14px; display:grid; gap:6px;">${pdfLegend}<div style="font-size:8px; color:rgba(15,15,15,0.45); margin-top:6px; line-height:1.45;">Plan stylisé non contractuel. Encadré : situation sur l'étage complet.</div></div></div></div>`;
}
function pdfBuild(src, dst, items) {
  let s = fs.readFileSync(src, 'utf8');
  const A = '<div class="kt" style="display:grid; grid-template-columns:minmax(0,1.6fr) minmax(0,1fr); gap:2px; margin-top';
  if (!s.includes(A)) throw 'annexes ' + src;
  const sec = `<div class="kt plans-hd" style="margin-top:28px;"></div>` + items.map(([k, r, o]) => pdfPlan(k, r, o)).join('');
  s = s.replace(A, sec + A);
  fs.writeFileSync(path.join(OUT, dst), s);
}
pdfBuild('app-pdf-single.html', 'pdf-selection.html', groups(['A304', 'A212', 'A000']).map(([k, r]) => [k, r]));
const it = []; [['A304', 'A212'], ['A000']].forEach((refs, i) => groups(refs).forEach(([k, r]) => it.push([k, r, 'Option ' + (i + 1)])));
pdfBuild('app-pdf-options.html', 'pdf-options.html', it);
fs.writeFileSync(path.join(OUT, 'shots.json'), JSON.stringify(shots));
console.log('ok', shots.length);
