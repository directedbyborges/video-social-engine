#!/usr/bin/env node
// Gera as versões do logo a partir de SVGs mestres com marcadores {{c1}}, {{c2}}...
// Uso: node logo_kit.js logo.json pasta-de-saida
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const LARGURAS = [1000, 4000];

function erro(m) { console.error('ERRO: ' + m); process.exit(1); }
function ico(pngs) { // [{t, buf}]
  const cab = Buffer.alloc(6 + 16 * pngs.length);
  cab.writeUInt16LE(1, 2); cab.writeUInt16LE(pngs.length, 4);
  let pos = cab.length;
  pngs.forEach(({ t, buf }, i) => {
    const o = 6 + 16 * i;
    cab[o] = cab[o + 1] = t >= 256 ? 0 : t;
    cab.writeUInt16LE(1, o + 4); cab.writeUInt16LE(32, o + 6);
    cab.writeUInt32LE(buf.length, o + 8); cab.writeUInt32LE(pos, o + 12);
    pos += buf.length;
  });
  return Buffer.concat([cab, ...pngs.map(p => p.buf)]);
}

(async () => {
  const [cfgPath, out] = process.argv.slice(2);
  if (!cfgPath || !out) erro('uso: logo_kit.js logo.json saida');
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8')), dir = path.dirname(cfgPath);
  const ler = arq => {
    const s = fs.readFileSync(path.join(dir, arq), 'utf8').replace(/<\?xml[^>]*>/, '');
    const vb = s.match(/viewBox="([^"]+)"/);
    if (!vb) erro(`${arq} sem viewBox`);
    for (const t of ['text', 'image', 'filter', 'linearGradient', 'radialGradient', 'foreignObject'])
      if (new RegExp(`<${t}[\\s>]`).test(s)) erro(`${arq} tem <${t}>. O mestre leva só curvas em cor chapada.`);
    if (!/\{\{c\d+\}\}/.test(s)) console.warn(`AVISO: ${arq} sem marcador {{c1}}; não vai trocar de cor`);
    const fixas = [...new Set((s.match(/(?:fill|stroke)[=:]\s*"?\s*#[0-9a-fA-F]{3,8}/g) || []))];
    if (fixas.length) console.warn(`AVISO: ${arq} tem cor fixa (${fixas.join(', ')}); troque por {{cN}}`);
    const [, , w, h] = vb[1].trim().split(/[\s,]+/).map(Number);
    return { s, w, h };
  };
  const mestres = {}, mestresMono = {}; // "mono": desenho próprio para uma cor, opcional
  for (const [v, arq] of Object.entries(cfg.versoes)) mestres[v] = ler(arq);
  for (const [v, arq] of Object.entries(cfg.mono || {})) mestresMono[v] = ler(arq);
  const mestre = (v, n) => (n.startsWith('mono-') && mestresMono[v]) || mestres[v];
  const tokens = [...new Set([...Object.values(mestres), ...Object.values(mestresMono)].flatMap(m => m.s.match(/\{\{c\d+\}\}/g) || []))].map(t => t.slice(2, -2));
  const mono = c => Object.fromEntries(tokens.map(t => [t, c]));
  const variantes = { ...cfg.variantes, 'mono-preta': { ...mono('#000000'), fundo: '#FFFFFF' }, 'mono-branca': { ...mono('#FFFFFF'), fundo: '#000000' } };
  const pintar = (m, v, nome) => m.s.replace(/\{\{(c\d+)\}\}/g, (_, t) => v[t] || erro(`variante "${nome}" sem a cor ${t}`));
  const uri = s => 'data:image/svg+xml;base64,' + Buffer.from(s).toString('base64');

  const nav = await chromium.launch();
  const pag = await nav.newPage();
  const png = async (svg, w, h, { fundo = 'transparent', escala = 1 } = {}) => {
    await pag.setViewportSize({ width: w, height: h });
    await pag.setContent(`<style>*{margin:0}body{width:${w}px;height:${h}px;background:${fundo};display:flex;align-items:center;justify-content:center}img{display:block;width:${escala * 100}%;height:${escala * 100}%;object-fit:contain}</style><img src="${uri(svg)}">`, { waitUntil: 'load' });
    return pag.screenshot({ omitBackground: true });
  };
  for (const f of ['SVG', 'PNG', 'PDF', 'Favicon']) fs.mkdirSync(path.join(out, f), { recursive: true });
  const celas = [];
  // Em uma cor, forma sobre forma some. Se tirar uma cor não muda a imagem, aquela parte está invisível.
  let perdas = 0;
  for (const v of Object.keys(mestres)) {
    const m = mestre(v, 'mono-preta'), usados = tokens.filter(t => m.s.includes(`{{${t}}}`));
    if (usados.length < 2) continue;
    const h = Math.max(1, Math.round(800 * m.h / m.w)), cheia = await png(pintar(m, mono('#000000'), 'mono'), 800, h);
    for (const t of usados) if (cheia.equals(await png(pintar(m, { ...mono('#000000'), [t]: 'none' }, 'mono'), 800, h))) {
      perdas++;
      console.error(`ERRO: em uma cor, a parte ${t} de "${v}" desaparece. Use vazado no mestre ou aponte um desenho próprio em "mono": {"${v}": "arquivo.svg"}`);
    }
  }
  for (const v of Object.keys(mestres)) for (const [n, cor] of Object.entries(variantes)) {
    const m = mestre(v, n);
    const svg = pintar(m, cor, n), nome = `${cfg.marca}_${v}_${n}`;
    fs.writeFileSync(path.join(out, 'SVG', nome + '.svg'), svg);
    for (const w of LARGURAS) {
      const h = Math.max(1, Math.round(w * m.h / m.w)), k = Math.min(1, 4096 / h);
      fs.writeFileSync(path.join(out, 'PNG', `${nome}_${w}px.png`), await png(svg, Math.round(w * k), Math.round(h * k)));
    }
    const pw = 800, ph = Math.ceil(800 * m.h / m.w);
    await pag.setContent(`<style>@page{size:${pw}px ${ph}px;margin:0}*{margin:0}svg{display:block;width:${pw}px;height:${ph - 1}px}</style>${svg}`);
    await pag.pdf({ path: path.join(out, 'PDF', nome + '.pdf'), width: pw + 'px', height: ph + 'px', printBackground: true, pageRanges: '1' });
    celas.push({ v, n, svg, fundo: cor.fundo || '#FFFFFF' });
  }
  // Favicon e avatar: usa o símbolo na primeira variante, com respiro
  const chave = cfg.favicon || (mestres.simbolo ? 'simbolo' : Object.keys(mestres)[0]);
  if (!mestres[chave]) erro(`favicon aponta para "${chave}", que não está em versoes`);
  const nv = cfg.favicon_variante || Object.keys(cfg.variantes)[0], cv = variantes[nv], fav = pintar(mestres[chave], cv, nv);
  const peq = [];
  for (const t of [16, 32, 48, 180, 192, 512]) {
    const buf = await png(fav, t, t, { fundo: t >= 180 ? cv.fundo || '#FFFFFF' : 'transparent', escala: t >= 180 ? .66 : 1 });
    fs.writeFileSync(path.join(out, 'Favicon', `favicon-${t}.png`), buf);
    if (t <= 48) peq.push({ t, buf });
  }
  fs.writeFileSync(path.join(out, 'Favicon', 'favicon.ico'), ico(peq));
  fs.writeFileSync(path.join(out, 'Favicon', 'favicon.svg'), fav);
  fs.writeFileSync(path.join(out, 'avatar-1080.png'), await png(fav, 1080, 1080, { fundo: cv.fundo || '#FFFFFF', escala: .56 }));

  // Folha de teste
  const primeira = Object.keys(cfg.variantes)[0];
  const linhas = Object.entries(mestres).map(([v, m]) => {
    const s = uri(pintar(m, variantes[primeira], primeira)), p = uri(pintar(mestre(v, 'mono-preta'), variantes['mono-preta'], 'mono-preta'));
    return `<div class="l"><b>${v}</b>${[16, 24, 32, 48, 64, 96].map(t => `<figure><img style="height:${t}px" src="${s}"><figcaption>${t}px</figcaption></figure>`).join('')}
    <figure><img style="height:96px;filter:blur(5px)" src="${s}"><figcaption>desfoque</figcaption></figure><figure><img style="height:96px;filter:grayscale(1)" src="${s}"><figcaption>cinza</figcaption></figure>
    <figure><img style="height:96px;transform:rotate(180deg)" src="${p}"><figcaption>girado</figcaption></figure><figure><img style="height:96px;transform:scaleX(-1)" src="${p}"><figcaption>espelhado</figcaption></figure></div>`;
  }).join('');
  await pag.setViewportSize({ width: 1800, height: 900 });
  await pag.setContent(`<style>*{margin:0;box-sizing:border-box}body{font:14px system-ui;padding:32px;background:#fff;color:#222}h2{font-size:18px;margin:8px 0 14px}
  .g{display:grid;grid-template-columns:repeat(${Object.keys(variantes).length},1fr);gap:12px;margin-bottom:28px}.c{height:210px;position:relative;display:flex;align-items:center;justify-content:center;border:1px solid #ddd}
  .c img{max-width:68%;max-height:56%;width:68%;height:56%;object-fit:contain}.c span{position:absolute;left:10px;bottom:8px;font-size:12px;background:#fff;color:#222;padding:1px 6px}
  .l{display:flex;gap:26px;align-items:flex-end;flex-wrap:wrap;padding:16px 0;border-top:1px solid #ddd}.l b{width:90px}figure{text-align:center}figure img{display:block;margin:0 auto 6px}figcaption{font-size:12px;color:#666}</style>
  <h2>Versões nos fundos</h2><div class="g">${celas.map(c => `<div class="c" style="background:${c.fundo}"><img src="${uri(c.svg)}"><span>${c.v} · ${c.n}</span></div>`).join('')}</div><h2>Redução e legibilidade (altura real em px)</h2>${linhas}`, { waitUntil: 'load' });
  await pag.screenshot({ path: path.join(out, 'folha-de-teste.png'), fullPage: true });
  await nav.close();
  console.log(`ok ${out}: ${celas.length} versões. Abra ${path.join(out, 'folha-de-teste.png')}`);
  process.exitCode = perdas ? 1 : 0;
})().catch(e => erro(e.stack || e));
