// Guarda da chave do Instagram. Ela entra pela variável INSTAGRAM_CHAVE, na Vercel, e a versão
// renovada fica cifrada em armazenamento privado. Nada daqui escreve a chave em registro.
import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from 'node:crypto';
const LUGAR = 'chave-instagram.json', DIA = 864e5;
const sha = t => createHash('sha256').update(String(t)).digest();
export const igual = (a, b) => !!a && !!b && timingSafeEqual(sha(a), sha(b));
// A senha do cofre sai da chave colada na Vercel: quem só tiver o arquivo guardado não consegue abrir.
const cofre = () => { const k = (process.env.INSTAGRAM_CHAVE || '').trim(); if (!k) throw new Error('SEM_CHAVE'); return sha('cofre-hzl:' + k); };
export function cifra(o) { const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', cofre(), iv), d = Buffer.concat([c.update(JSON.stringify(o), 'utf8'), c.final()]); return JSON.stringify({ iv: iv.toString('base64'), t: c.getAuthTag().toString('base64'), d: d.toString('base64') }); }
export function decifra(s) { const x = JSON.parse(s), c = createDecipheriv('aes-256-gcm', cofre(), Buffer.from(x.iv, 'base64')); c.setAuthTag(Buffer.from(x.t, 'base64')); return JSON.parse(Buffer.concat([c.update(Buffer.from(x.d, 'base64')), c.final()]).toString('utf8')); }

export const blob = {
  async le() { const { get } = await import('@vercel/blob'), r = await get(LUGAR, { access: 'private', useCache: false }); return r && r.stream ? new Response(r.stream).text() : null; },
  async grava(t) { const { put } = await import('@vercel/blob'); await put(LUGAR, t, { access: 'private', allowOverwrite: true, contentType: 'application/json' }); }
};
// A chave colada na Vercel vale até ser renovada. Trocou a variável, começa de novo por ela.
export async function chaveAtual(guarda = blob) {
  const env = (process.env.INSTAGRAM_CHAVE || '').trim(); if (!env) throw new Error('SEM_CHAVE');
  const de = sha(env).toString('hex').slice(0, 16); let g = null;
  try { const t = await guarda.le(); if (t) g = decifra(t); } catch (e) { g = null; }
  return g && g.de === de ? g : { chave: env, de, em: null, vence: null };
}
export async function renova(pede, guarda = blob, agora = Date.now()) {
  const c = await chaveAtual(guarda), r = await pede('/refresh_access_token', { grant_type: 'ig_refresh_token' }, c.chave);
  if (!r.access_token) throw new Error('META');
  const n = { chave: r.access_token, de: c.de, em: agora, vence: agora + (r.expires_in || 0) * 1000 };
  await guarda.grava(cifra(n)); return { dias: Math.round((n.vence - agora) / DIA) };
}
export function avisoDaChave(c, agora = Date.now()) {
  if (!c.vence) return { dias: null, aviso: '' };
  const dias = Math.floor((c.vence - agora) / DIA);
  return { dias, aviso: dias < 15 ? `A chave do Instagram vence em ${Math.max(0, dias)} dias e não foi renovada. Gere outra no site da Meta e troque na Vercel.` : '' };
}
