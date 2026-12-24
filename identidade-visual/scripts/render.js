#!/usr/bin/env node
// Documento HTML (section.prancha, 1920x1080) -> PDF + PNG por prancha, com auditoria.
// Uso: node render.js doc.html saida/ [--pdf nome.pdf] [--so 1,3]
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const { chromium } = require('playwright');
(async () => {
  const a = process.argv.slice(2), op = k => { const i = a.indexOf(k); return i < 0 ? null : a[i + 1]; };
  const [html, out] = a;
  if (!html || !out) { console.error('uso: render.js doc.html saida/ [--pdf nome.pdf] [--so 1,3]'); process.exit(2); }
  fs.mkdirSync(out, { recursive: true });
  const nav = await chromium.launch(), pag = await nav.newPage({ viewport: { width: 1920, height: 1080 } });
  const falhas = [];
  pag.on('requestfailed', r => falhas.push(`não carregou: ${r.url().slice(0, 120)}`));
  pag.on('response', r => { if (r.status() >= 400) falhas.push(`HTTP ${r.status()}: ${r.url().slice(0, 120)}`); });
  await pag.goto(pathToFileURL(path.resolve(html)).href, { waitUntil: 'load' });
  await pag.evaluate(() => document.fonts.ready);
  const probs = await pag.evaluate(() => {
    const r = [], corta = e => (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 45);
    document.fonts.forEach(f => { if (f.status === 'error') r.push(['ERRO', 0, `fonte falhou: ${f.family}`]); });
    [...document.querySelectorAll('.prancha')].forEach((p, i) => {
      const n = i + 1, P = p.getBoundingClientRect(), txt = [];
      p.querySelectorAll('img').forEach(im => { if (!im.naturalWidth) r.push(['ERRO', n, `imagem quebrada: ${im.getAttribute('src')?.slice(0, 80)}`]); });
      const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) {
        const t = w.currentNode, e = t.parentElement;
        if (!t.data.trim() || e.closest('style,script,svg,[data-livre]')) continue;
        const g = document.createRange(); g.selectNodeContents(t);
        const b = g.getBoundingClientRect(); if (!b.width) continue;
        if (b.left < P.left - 1 || b.top < P.top - 1 || b.right > P.right + 1 || b.bottom > P.bottom + 1) r.push(['ERRO', n, `texto fora da prancha: "${corta(e)}"`]);
        for (let c = e; c && c !== p; c = c.parentElement) {
          const s = getComputedStyle(c); if (s.overflow === 'visible') continue;
          const B = c.getBoundingClientRect();
          if (b.right > B.right + 2 || b.bottom > B.bottom + 4) { r.push(['ERRO', n, `texto cortado: "${corta(e)}"`]); break; }
        }
        if (parseFloat(getComputedStyle(e).fontSize) < 18) r.push(['AVISO', n, `texto menor que 18px: "${corta(e)}"`]);
        txt.push({ e, b });
      }
      for (let x = 0; x < txt.length; x++) for (let y = x + 1; y < txt.length; y++) {
        const A = txt[x], B = txt[y]; if (A.e.contains(B.e) || B.e.contains(A.e)) continue;
        const ox = Math.min(A.b.right, B.b.right) - Math.max(A.b.left, B.b.left), oy = Math.min(A.b.bottom, B.b.bottom) - Math.max(A.b.top, B.b.top);
        if (ox > 4 && oy > .35 * Math.min(A.b.height, B.b.height)) r.push(['ERRO', n, `textos sobrepostos: "${corta(A.e)}" x "${corta(B.e)}"`]);
      }
      const pal = txt.filter(t => !txt.some(o => o !== t && o.e.contains(t.e))).reduce((s, t) => s + t.e.innerText.trim().split(/\s+/).length, 0);
      if (pal > 130) r.push(['AVISO', n, `${pal} palavras: resuma ou divida`]);
    });
    return r;
  });
  const total = await pag.locator('.prancha').count();
  if (!total) { console.error('ERRO: nenhuma section.prancha no documento'); process.exit(1); }
  const so = op('--so') ? op('--so').split(',').map(Number) : null;
  for (let i = 0; i < total; i++) if (!so || so.includes(i + 1))
    await pag.locator('.prancha').nth(i).screenshot({ path: path.join(out, `prancha-${String(i + 1).padStart(2, '0')}.png`) });
  if (op('--pdf')) await pag.pdf({ path: path.join(out, op('--pdf')), width: '1920px', height: '1080px', printBackground: true });
  await nav.close();
  [...new Set(falhas)].forEach(f => console.log('ERRO  ' + f));
  [...new Set(probs.map(([t, n, m]) => `${t.padEnd(5)} prancha ${n}: ${m}`))].forEach(l => console.log(l));
  const ruim = falhas.length + probs.filter(p => p[0] === 'ERRO').length;
  console.log(`${total} pranchas em ${out} | ${ruim ? ruim + ' erro(s) a corrigir' : 'auditoria ok'}. Abra os PNGs e olhe.`);
  process.exit(ruim ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
