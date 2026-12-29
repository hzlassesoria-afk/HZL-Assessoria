// A Vercel chama toda segunda. Sem o segredo dela, recusa.
import { igual, renova } from '../lib/chave.js';
import { pede } from '../lib/meta.js';
export default { async fetch(req) {
  if (!process.env.CRON_SECRET || !igual(req.headers.get('authorization'), 'Bearer ' + process.env.CRON_SECRET)) return new Response(null, { status: 401 });
  try { const r = await renova(pede); console.log('renovada, dias:', r.dias); return Response.json({ ok: true, dias: r.dias }); }
  catch (e) { const c = /^[A-Z_]+(\d+)?$/.test(e.message) ? e.message : 'ERRO'; console.error('renovação', c); return Response.json({ ok: false, motivo: c }, { status: c === 'SEM_CHAVE' ? 200 : 500 }); }
} };
