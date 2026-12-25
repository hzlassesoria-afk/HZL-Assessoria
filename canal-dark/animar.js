// Renderiza as cenas em mp4 sem audio. Uso: node animar.js plano.json pasta paralelo
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const [, , plano, saida, paralelo] = process.argv;
const FPS = 30, LOTE = 10;
const b64 = (f) => fs.readFileSync(path.join(__dirname, 'fontes', f)).toString('base64');
const html = `<style>${[500, 800].map((p) => `@font-face{font-family:Archivo;font-weight:${p};src:url(data:font/woff2;base64,${b64(`archivo-latin-${p}-normal.woff2`)})}`).join('')}</style><canvas id="c" width="1920" height="1080"></canvas>`;
(async () => {
  const cenas = JSON.parse(fs.readFileSync(plano, 'utf8'));
  const total = cenas.reduce((s, c) => s + c.dur, 0);
  let ini = 0; for (const c of cenas) { c.ini = ini; ini += c.dur; }
  const fila = cenas.map((c, i) => [c, i]).filter(([c]) => c.fazer !== false);
  const b = await chromium.launch();
  const trabalhar = async () => {
    const p = await b.newPage(); await p.setContent(html);
    await p.evaluate(() => Promise.all([document.fonts.load('500 40px Archivo'), document.fonts.load('800 40px Archivo')]));
    await p.addScriptTag({ path: path.join(__dirname, 'cenas.js') });
    while (fila.length) {
      const [c, i] = fila.shift(), n = Math.round(c.dur * FPS);
      const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', FPS, '-i', '-', '-c:v', 'libx264', '-threads', '1', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', path.join(saida, `${String(i).padStart(3, '0')}-mudo.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
      const fim = new Promise((ok, ruim) => ff.on('close', (k) => (k ? ruim(new Error(`ffmpeg ${k}`)) : ok())));
      for (let k = 0; k < n; k += LOTE) {
        const ts = Array.from({ length: Math.min(LOTE, n - k) }, (_, j) => (k + j) / FPS);
        const qs = await p.evaluate(([c, ts, total]) => ts.map((t) => { desenhar(c, t, c.dur, (c.ini + t) / total, c.marcos); return document.getElementById('c').toDataURL('image/jpeg', 0.93).slice(23); }), [c, ts, total]);
        for (const q of qs) if (!ff.stdin.write(Buffer.from(q, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
      }
      ff.stdin.end(); await fim;
    }
  };
  await Promise.all(Array.from({ length: +paralelo || 2 }, trabalhar));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
