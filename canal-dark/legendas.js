// Gera uma imagem transparente por cena (texto + barra de progresso).
// Uso: node legendas.js roteiro.json pasta-de-saida
const { chromium } = require('playwright');
const fs = require('fs');
const [, , roteiro, saida] = process.argv;
const esc = (t) => String(t || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
(async () => {
  const { cenas } = JSON.parse(fs.readFileSync(roteiro, 'utf8'));
  fs.mkdirSync(saida, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  for (let i = 0; i < cenas.length; i++) {
    const c = cenas[i];
    const grande = c.titulo.length <= 14;
    await p.setContent(`<html><body style="margin:0;width:1920px;height:1080px;background:linear-gradient(to top,rgba(0,0,0,.88) 0%,rgba(0,0,0,.55) 38%,rgba(0,0,0,.12) 70%,rgba(0,0,0,.25) 100%);color:#fff;font-family:'DejaVu Sans',Arial,sans-serif;display:flex;flex-direction:column;justify-content:flex-end;padding:0 110px 130px;box-sizing:border-box;text-shadow:0 3px 18px rgba(0,0,0,.8)">
    <div style="font-size:32px;letter-spacing:5px;text-transform:uppercase;color:#ff4d4d;font-weight:700;margin-bottom:20px">${esc(c.chapeu)}</div>
    <div style="font-size:${grande ? 170 : 78}px;line-height:1.08;font-weight:800;max-width:1500px">${esc(c.titulo)}</div>
    ${c.apoio ? `<div style="font-size:42px;color:#e6e2d8;margin-top:22px">${esc(c.apoio)}</div>` : ''}
    <div style="position:absolute;left:110px;bottom:70px;width:1700px;height:5px;background:#ffffff33"></div>
    <div style="position:absolute;left:110px;bottom:70px;width:${Math.round(((i + 1) / cenas.length) * 1700)}px;height:5px;background:#ff4d4d"></div>
    </body></html>`);
    await p.screenshot({ path: `${saida}/${String(i).padStart(3, '0')}.png`, omitBackground: true });
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
