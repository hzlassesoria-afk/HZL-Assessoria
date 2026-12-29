// Leituras na API oficial do Instagram. Só GET. Erro vira um código curto, sem repetir o que a Meta respondeu.
const BASE = 'https://graph.instagram.com', VER = process.env.META_VERSAO || 'v24.0';
export async function pede(cam, q, chave) {
  const u = new URL(cam.startsWith('http') ? cam : BASE + cam); if (u.origin !== BASE) throw new Error('META');
  Object.entries(q || {}).forEach(([k, v]) => u.searchParams.set(k, v)); u.searchParams.set('access_token', chave);
  let r, j; try { r = await fetch(u, { signal: AbortSignal.timeout(15000) }); j = await r.json(); } catch (e) { throw new Error('META_FORA'); }
  if (r.ok && !j.error) return j;
  const c = (j.error && j.error.code) || r.status;
  throw new Error(c === 190 ? 'CHAVE_VENCIDA' : [4, 17, 32, 613, 429].includes(c) ? 'LIMITE' : [10, 200, 3].includes(c) || r.status === 403 ? 'SEM_PERMISSAO' : r.status >= 500 ? 'META_FORA' : 'META_' + c);
}
const v = cam => '/' + VER + cam, dia = t => new Date(new Date(t).getTime() - 3 * 36e5).toISOString().slice(0, 10); // dia no horário de Brasília
const fatal = e => ['CHAVE_VENCIDA', 'LIMITE', 'META_FORA'].includes(e.message);
async function emPartes(l, n, f) { const o = []; for (let i = 0; i < l.length; i += n) o.push(...await Promise.all(l.slice(i, i + n).map(f))); return o; }

async function midias(k, de, ate, max = 60) {
  const o = []; let r = await k(v('/me/media'), { fields: 'id,caption,media_type,media_product_type,permalink,timestamp,comments_count', limit: 50 });
  for (let p = 0; p < 6; p++) {
    for (const m of r.data || []) { const d = dia(m.timestamp); if (d <= ate && d >= de) o.push(m); }
    const u = (r.data || []).at(-1); if (!u || dia(u.timestamp) < de || o.length >= max || !r.paging || !r.paging.next) break;
    r = await k(r.paging.next);
  }
  return o.slice(0, max);
}
async function numeros(k, m) {
  const reel = m.media_product_type === 'REELS', um = async l => { const r = await k(v('/' + m.id + '/insights'), { metric: l.join(',') }); return Object.fromEntries((r.data || []).map(x => [x.name, x.total_value ? x.total_value.value : x.values && x.values[0] && x.values[0].value])); };
  const tenta = async l => { try { return await um(l); } catch (e) { if (fatal(e) || e.message === 'SEM_PERMISSAO') throw e; return {}; } };
  const [a, b, c] = await Promise.all([tenta(['reach', 'views', 'saved', 'shares']), reel ? tenta(['ig_reels_avg_watch_time']) : {}, reel ? tenta(['reels_skip_rate']) : {}]);
  return { alcance: a.reach, views: a.views, salvos: a.saved, envios: a.shares, medio: b.ig_reels_avg_watch_time == null ? null : b.ig_reels_avg_watch_time / 1000, pula: c.reels_skip_rate };
}
export async function posts(k, { de, ate }) {
  const l = await midias(k, de, ate);
  return { posts: await emPartes(l, 5, async m => { const n = await numeros(k, m), o = { id: m.id, titulo: (m.caption || '').slice(0, 400), link: m.permalink, data: dia(m.timestamp), tipo: m.media_product_type || m.media_type, coment: m.comments_count, ...n }; Object.keys(o).forEach(x => { if (o[x] === undefined) o[x] = null; }); return o; }) };
}
export async function resumo(k, q) {
  const { posts: l } = await posts(k, q), c = l.filter(p => p.alcance != null).sort((a, b) => b.alcance - a.alcance), s = x => l.reduce((t, p) => t + (p[x] || 0), 0);
  return { de: q.de, ate: q.ate, posts: l.length, alcance_somado: s('alcance'), comentarios: s('coment'), mais_visto: c[0] || null, menos_visto: c.length > 1 ? c.at(-1) : null };
}
export async function comentarios(k, { de, ate }) {
  const antes = new Date(new Date(de + 'T12:00:00Z').getTime() - 60 * 864e5).toISOString().slice(0, 10), l = (await midias(k, antes, ate, 40)).filter(m => m.comments_count);
  const o = await emPartes(l, 5, async m => ((await k(v('/' + m.id + '/comments'), { fields: 'id,text,timestamp,username,from', limit: 50 })).data || []).map(c => ({ id: c.id, quem: c.username || (c.from && c.from.username) || '', texto: (c.text || '').slice(0, 1000), em: c.timestamp, post: m.id })));
  return { comentarios: o.flat().filter(c => c.quem && dia(c.em) >= de && dia(c.em) <= ate) };
}
export async function direct(k, { de, ate }) {
  const r = await k(v('/me/conversations'), { platform: 'instagram', fields: 'id,updated_time', limit: 25 }), o = [];
  for (const c of (r.data || []).filter(c => dia(c.updated_time) >= de)) { // a Meta aceita 2 conversas por segundo
    const m = await k(v('/' + c.id), { fields: 'messages.limit(20){id,created_time,from,to,message}' });
    for (const x of (m.messages && m.messages.data) || []) if (dia(x.created_time) >= de && dia(x.created_time) <= ate) o.push({ conv: c.id, id: x.id, de: (x.from && x.from.username) || '', para: (x.to && x.to.data && x.to.data[0] && x.to.data[0].username) || '', texto: (x.message || '').slice(0, 1000), em: x.created_time });
    await new Promise(z => setTimeout(z, 550));
  }
  return { mensagens: o };
}
