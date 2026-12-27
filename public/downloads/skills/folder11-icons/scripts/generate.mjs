import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
function option(name, fallback) {
  const i = args.indexOf(name);
  if (i < 0) return fallback;
  if (!args[i + 1] || args[i + 1].startsWith('--')) throw Error(`Missing value for ${name}`);
  return args[i + 1];
}
const manifest = path.resolve(option('--manifest', path.join(here, '../assets/examples.json')));
const out = path.resolve(option('--out', '.folder11-preview'));
const data = JSON.parse(fs.readFileSync(manifest, 'utf8'));
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const backPath = 'M104.425 42.378C100.056 37.073 93.544 34 86.671 34H29C22.373 34 17 39.373 17 46V58.137V68.2V160C17 166.627 22.373 172 29 172H229C235.627 172 241 166.627 241 160V70.137C241 63.51 235.627 58.137 229 58.137H117.404L104.425 42.378Z';
const frontPath = 'M92.789 74C97.764 74 102.605 72.387 106.586 69.402C113.002 64.594 120.782 62 128.778 62H229C235.627 62 241 67.373 241 74V108V198C241 204.627 235.627 210 229 210H29C22.373 210 17 204.627 17 198V108V86C17 79.373 22.373 74 29 74H87H92.789Z';
const topPath = 'M106.586 69.402C102.602 72.383 97.766 74 92.79 74H29C22.37 74 17 79.37 17 86V90C17 83.37 22.37 78 29 78H92.79C97.764 78 102.599 76.394 106.576 73.411C113.002 68.593 120.782 66 128.778 66H229C235.63 66 241 71.37 241 78V74C241 67.37 235.63 62 229 62H128.783C120.782 62 113.002 64.594 106.586 69.402Z';
const bottomPath = 'M17 194V198C17 204.63 22.37 210 29 210H229C235.63 210 241 204.63 241 198V194C241 200.63 235.63 206 229 206H29C22.37 206 17 200.63 17 194Z';
const white = { back: '#D7DDE6', front: ['#FFFFFF','#EEF1F5'], top: ['#FFFFFF','#F8FAFC'], rim: '#E3E8EF' };
const windows = { back: '#FCBC19', front: ['#FFE7A2','#FFCB3D'], top: ['#FFCF4E','#FFB504'], rim: '#F5B404' };
const named = { white: '#FFFFFF', black: '#000000' };
function tone(paint, icon) {
  const c = (named[paint.toLowerCase()] || paint).toUpperCase();
  const explicit = Object.entries(icon.tones || {}).find(([k]) => k.toUpperCase() === c);
  let v = explicit ? explicit[1] : icon.mode === 'solid' ? 1 : undefined;
  if (v === undefined && /^#[0-9A-F]{6}$/.test(c)) {
    const rgb = [1,3,5].map(i => parseInt(c.slice(i,i+2),16));
    const l = (0.2126*rgb[0] + 0.7152*rgb[1] + 0.0722*rgb[2])/255;
    v = 1 - 0.4*l;
  }
  if (v === undefined) return paint;
  if (!Number.isFinite(v) || v < 0 || v > 1) throw Error(`Invalid tone for ${c}`);
  const n = Math.round(v*255).toString(16).padStart(2,'0');
  return `#${n}${n}${n}`;
}
function parseLogo(raw, id, icon, recolor) {
  raw = raw.replace(/<\?xml[\s\S]*?\?>/gi,'').replace(/<!DOCTYPE[^>]*>/gi,'').trim();
  if (recolor && icon.mode === 'tonal') {
    for (const [gradient, paint] of Object.entries(icon.flatGradients || {})) {
      if (!/^[\w-]+$/.test(gradient) || !/^#[\da-f]{6}$/i.test(paint)) throw Error('Invalid flat gradient mapping');
      raw = raw.replaceAll(`url(#${gradient})`, paint);
    }
  }
  if (/<(?:script|foreignObject|image)\b|\bon\w+\s*=|(?:href\s*=\s*["'])(?!#)|url\(\s*["']?(?!#)/i.test(raw)) throw Error(`${icon.name}: external or raster content is unsupported`);
  const m = raw.match(/^<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/i);
  if (!m) throw Error(`${icon.name}: expected a complete SVG`);
  let attrs = m[1];
  const attr = n => attrs.match(new RegExp(`(?:^|\\s)${n}\\s*=\\s*["']([^"']+)["']`, 'i'))?.[1];
  const vb = (recolor && icon.markViewBox) || attr('viewBox') || `0 0 ${parseFloat(attr('width'))} ${parseFloat(attr('height'))}`;
  if (/NaN/.test(vb)) throw Error(`${icon.name}: missing viewBox or dimensions`);
  attrs = attrs.replace(/\s+(?:xmlns(?::\w+)?|x|y|width|height|viewBox|version)\s*=\s*(["'])[\s\S]*?\1/gi,'');
  const box = recolor && icon.markBox ? icon.markBox : [80,88,96,96];
  let svg = `<svg x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" viewBox="${esc(vb)}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ${attrs}>${m[2]}</svg>`;
  const ids = [...svg.matchAll(/\bid=["']([^"']+)["']/g)].map(x => x[1]);
  for (const old of ids) {
    const escaped = old.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    svg = svg.replace(new RegExp(`(\\bid=["'])${escaped}(["'])`, 'g'), `$1${id}_${old}$2`)
      .replace(new RegExp(`(url\\(\\s*#|["']#)${escaped}(?=[)"'])`, 'g'), `$1${id}_${old}`);
  }
  if (recolor) svg = svg.replace(/(\b(?:fill|stroke|stop-color)\s*=\s*["']|(?:fill|stroke|stop-color)\s*:\s*)(#[\da-f]{6}\b|white\b|black\b)/gi, (_, pre, paint) => pre + tone(paint, icon));
  if (recolor && icon.defaultTone !== undefined) {
    const n = Math.round(icon.defaultTone*255).toString(16).padStart(2,'0');
    svg = svg.replace('<svg ', `<svg fill="#${n}${n}${n}" `);
  }
  return svg;
}
function folder(p, logo) {
  const gradient = (id, coords, a, b) => `<linearGradient id="${id}" ${coords} gradientUnits="userSpaceOnUse"><stop stop-color="${esc(a)}"/><stop offset="1" stop-color="${esc(b)}"/></linearGradient>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><defs>${gradient('folderFront','x1="17" y1="62" x2="241" y2="210"',...p.front)}${gradient('folderTop','x1="17" y1="62" x2="241" y2="90"',...p.top)}${gradient('folderBottom','x1="17" y1="194" x2="241" y2="210"',p.back,p.rim)}</defs><path d="${backPath}" fill="${esc(p.back)}"/><path d="${frontPath}" fill="url(#folderFront)"/><path d="${topPath}" fill="url(#folderTop)"/><path d="${bottomPath}" fill="url(#folderBottom)"/>${logo}</svg>`;
}
function marked(logo, color, fade) {
  const fadeDef = fade === undefined ? '' : `<linearGradient id="markFade" x1="0" y1="80" x2="0" y2="192" gradientUnits="userSpaceOnUse"><stop stop-color="white"/><stop offset="0.35" stop-color="white" stop-opacity="0.96"/><stop offset="1" stop-color="white" stop-opacity="${fade}"/></linearGradient><mask id="fadeMask" maskUnits="userSpaceOnUse" x="0" y="0" width="256" height="256"><rect width="256" height="256" fill="url(#markFade)"/></mask>`;
  return `<svg x="0" y="0" width="256" height="256" viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg"><defs>${fadeDef}<mask id="markMask" style="mask-type:luminance" maskUnits="userSpaceOnUse" x="0" y="0" width="256" height="256">${logo}</mask></defs><g ${fade === undefined ? '' : 'mask="url(#fadeMask)"'}><rect width="256" height="256" fill="${color}" mask="url(#markMask)"/></g></svg>`;
}
fs.mkdirSync(out, { recursive: true });
const rows = [];
for (const icon of data.icons) {
  if (!/^[a-z0-9_-]+$/.test(icon.name) || !['solid','tonal','gradient'].includes(icon.mode)) throw Error('Invalid icon name or mode');
  if (icon.fadeBottom !== undefined && (icon.mode !== 'gradient' || icon.fadeBottom < 0 || icon.fadeBottom > 1)) throw Error(`${icon.name}: fadeBottom requires gradient mode and a value from 0 to 1`);
  const raw = fs.readFileSync(path.resolve(path.dirname(manifest), icon.logo), 'utf8');
  const logo = parseLogo(raw, 'original', icon, false);
  const mono = parseLogo(raw, 'mono', icon, true);
  const variants = [folder(white, logo), folder(icon.brand, marked(mono, '#FFFFFF', icon.fadeBottom)), folder(windows, marked(mono, '#B18412', icon.fadeBottom))];
  variants.forEach((svg, i) => fs.writeFileSync(path.join(out, `${icon.name}${i ? `-${i}` : ''}.svg`), svg));
  rows.push(`<section><h2>${esc(icon.label)}</h2><div class="variants">${variants.map((_, i) => `<figure><img src="${icon.name}${i ? `-${i}` : ''}.svg" alt="${esc(icon.label)}"><figcaption>${['原色','品牌色','Windows 黄色'][i]}</figcaption></figure>`).join('')}</div></section>`);
}
fs.writeFileSync(path.join(out, 'preview.html'), `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Folder11 预览</title><style>body{font:16px system-ui,sans-serif;background:#f3f3f4;color:#222;max-width:900px;margin:32px auto;padding:0 16px}section{background:white;border-radius:16px;padding:16px;margin:16px 0}h2{font-size:18px;margin:0 0 12px}.variants{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}figure{margin:0;text-align:center;background:#f8f8f8;border-radius:12px;padding:12px 4px}img{width:100%;max-width:160px}figcaption{font-size:13px}</style><h1>Folder11 预览</h1>${rows.join('')}</html>`);
console.log(`Wrote ${data.icons.length * 3} SVGs and preview to ${out}`);
