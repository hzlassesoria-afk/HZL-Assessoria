// Protocolo MCP por HTTP, sem sessão. Quatro leituras e mais nada.
import { chaveAtual, avisoDaChave, igual, blob } from './chave.js';
import * as meta from './meta.js';
const DATAS = { type: 'object', properties: { de: { type: 'string', description: 'Primeiro dia, AAAA-MM-DD' }, ate: { type: 'string', description: 'Último dia, AAAA-MM-DD' } }, required: ['de', 'ate'], additionalProperties: false };
const FER = {
  resumo_da_semana: ['Resumo dos posts do Instagram entre duas datas: total, mais visto e menos visto.', meta.resumo],
  posts: ['Posts do Instagram entre duas datas, com alcance, tempo médio, comentários, salvos e envios.', meta.posts],
  comentarios: ['Comentários recebidos no Instagram entre duas datas.', meta.comentarios],
  direct: ['Mensagens do direct entre duas datas. Só leitura.', meta.direct]
};
export const TEXTO = { SEM_CHAVE: 'Falta colar a chave do Instagram na Vercel.', CHAVE_VENCIDA: 'A chave do Instagram venceu.', LIMITE: 'O Instagram pediu para esperar um pouco.', SEM_PERMISSAO: 'A Meta não liberou esta leitura para o aplicativo.', META_FORA: 'O Instagram não respondeu.', DATAS: 'Mande de e ate no formato AAAA-MM-DD, com até 92 dias.' };
const ferramentas = Object.entries(FER).map(([name, [description]]) => ({ name, description, inputSchema: DATAS, annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true } }));
const datasOk = a => { const ok = x => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x) && !isNaN(new Date(x)); return ok(a.de) && ok(a.ate) && a.de <= a.ate && new Date(a.ate) - new Date(a.de) <= 92 * 864e5; };
async function roda(nome, a, guarda) {
  if (!datasOk(a)) throw new Error('DATAS');
  const c = await chaveAtual(guarda), r = await FER[nome][1]((cam, q) => meta.pede(cam, q, c.chave), { de: a.de, ate: a.ate });
  return { ...r, chave: avisoDaChave(c) };
}
const J = (o, s = 200) => new Response(o === null ? null : JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export async function atende(req, guarda = blob) {
  const h = req.headers, dada = h.get('x-hzl-senha') || (h.get('authorization') || '').replace(/^Bearer /i, '');
  if (!process.env.HZL_SENHA || process.env.HZL_SENHA.length < 24 || !igual(dada, process.env.HZL_SENHA)) return J({ error: 'senha' }, 401);
  if (req.method !== 'POST') return J(null, 405);
  let m; try { const t = await req.text(); if (t.length > 20000) return J(null, 413); m = JSON.parse(t); } catch (e) { return J({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'JSON inválido' } }, 400); }
  if (!m || typeof m !== 'object' || Array.isArray(m)) return J({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Pedido inválido' } }, 400);
  if (m.id === undefined) return J(null, 202);
  const ok = result => J({ jsonrpc: '2.0', id: m.id, result }), no = (code, message) => J({ jsonrpc: '2.0', id: m.id, error: { code, message } }), p = m.params || {};
  if (m.method === 'initialize') return ok({ protocolVersion: ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'].includes(p.protocolVersion) ? p.protocolVersion : '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'hzl-instagram', version: '1.0.0' }, instructions: 'Só lê o Instagram da conta ligada. Não publica, não responde e não apaga.' });
  if (m.method === 'ping') return ok({});
  if (m.method === 'tools/list') return ok({ tools: ferramentas });
  if (m.method !== 'tools/call') return no(-32601, 'Método desconhecido');
  if (!Object.hasOwn(FER, p.name)) return no(-32602, 'Ferramenta desconhecida');
  try { const r = await roda(p.name, p.arguments || {}, guarda); return ok({ content: [{ type: 'text', text: JSON.stringify(r) }], structuredContent: r }); }
  catch (e) { const c = /^[A-Z_]+(\d+)?$/.test(e.message) ? e.message : 'ERRO'; console.error('leitura', p.name, c); return ok({ isError: true, content: [{ type: 'text', text: c + ': ' + (TEXTO[c] || 'Não consegui ler agora.') }] }); }
}
