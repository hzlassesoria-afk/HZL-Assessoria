// Única parte que conversa com os conectores. As telas só conhecem o formato daqui.
// Meta: servidor próprio "HZL Instagram". Windsor: reserva, e caminho do direct. Só lê, e só no clique.
const META = 'HZL Instagram', WINDSOR = 'Windsor.ai';
const n0 = v => v == null || v === '' || isNaN(+v) ? null : +v;
const Num = {
  liga: null, anda: null,
  ligacao() { return (Dados.d.ligacoes || {}).atual || {}; },
  temLigacao() { const l = this.ligacao(); return !!(l.meta || l.windsor); },
  payload(r) {
    if (r && r.payload && typeof r.payload === 'object') return r.payload;
    const t = ((r && r.content) || []).filter(x => x.type === 'text').map(x => x.text).join('');
    try { return JSON.parse(t); } catch (e) { throw { code: 'resposta' }; }
  },
  async chama(server, tool, input) {
    if (!this.liga) { try { this.liga = await window.claude.use('mcp'); } catch (e) { this.liga = null; } }
    if (!this.liga) throw { code: 'sem' };
    const o = { cache: false }, vai = () => this.liga.callTool(server, tool, input, o);
    let r; try { r = await vai(); } catch (e) {
      if (!e || !e.retryable) throw Object.assign({ server }, e, { code: (e && e.code) || 'upstream_error', message: e && e.message, server });
      await new Promise(x => setTimeout(x, Math.min(e.retryAfterMs || 1500, 20000) + Math.random() * 500)); r = await vai();
    }
    return this.payload(r);
  },
  // O Windsor responde "pending" enquanto junta os dados: a mesma pergunta continua a busca.
  async windsor(fields, de, ate) {
    const conta = this.ligacao().windsor; if (!conta) throw { code: 'sem_conta' };
    for (let i = 0; i < 8; i++) { const r = await this.chama(WINDSOR, 'get_data', { connector: 'instagram', accounts: [conta], fields, date_from: de, date_to: ate });
      if (Array.isArray(r.data)) return r.data; if (r.status !== 'pending') throw { code: 'resposta', server: WINDSOR }; await new Promise(x => setTimeout(x, 400)); }
    throw { code: 'demorou', server: WINDSOR };
  },
  async posts(de, ate) {
    if (this.ligacao().meta) { const r = await this.chama(META, 'posts', { de, ate }); if (!Array.isArray(r.posts)) throw { code: 'resposta', server: META }; return { fonte: 'API da Meta', posts: r.posts.map(this.post), chave: r.chave || null }; }
    const l = await this.windsor(['date', 'media_id', 'media_type', 'media_caption', 'media_permalink', 'media_reach', 'media_views', 'media_reel_avg_watch_time', 'media_reel_skip_rate', 'media_comments_count', 'media_saved', 'media_shares'], de, ate), m = {};
    l.filter(x => x.media_id).forEach(x => { const p = this.post({ id: x.media_id, titulo: x.media_caption, link: x.media_permalink, data: x.date, tipo: x.media_type, alcance: x.media_reach, views: x.media_views, medio: n0(x.media_reel_avg_watch_time) == null ? null : x.media_reel_avg_watch_time / 1000, pula: x.media_reel_skip_rate, coment: x.media_comments_count, salvos: x.media_saved, envios: x.media_shares }), a = m[p.id];
      if (!a) m[p.id] = p; else { MEDIDAS.forEach(([k]) => { if (p[k] != null) a[k] = Math.max(a[k] || 0, p[k]); }); if (p.data < a.data) a.data = p.data; } });
    return { fonte: 'Windsor', posts: Object.values(m) };
  },
  post(x) { const o = { id: String(x.id || novoId()).slice(0, 80), titulo: String(x.titulo || '').split('\n')[0].slice(0, 120) || 'Post sem texto', legenda: String(x.titulo || '').slice(0, 300), link: /^https:\/\/(www\.)?instagram\.com\//.test(x.link || '') ? x.link : '', data: String(x.data || '').slice(0, 10), tipo: String(x.tipo || '').slice(0, 30) }; MEDIDAS.forEach(([k]) => { o[k] = n0(x[k]); }); return o; },
  // Devolve o que achou para a tela. Nada disto é salvo aqui.
  async conversas(de, ate, eu) {
    const lig = this.ligacao(), avisos = [], achou = [], corta = t => String(t || '').slice(0, 1000), meu = q => sem(q) === sem(eu);
    const tenta = async (nome, fs) => { let ult; for (const f of fs) { try { const l = await f(); if (l.length) return achou.push(...l); ult = null; } catch (e) { ult = e; } } if (ult) avisos.push(nome + ': ' + this.erro(ult)); };
    const coment = l => { const m = {}; l.filter(x => x.quem && !meu(x.quem)).forEach(x => { const c = m[x.quem] = m[x.quem] || { id: 'c-' + x.quem, quem: x.quem, tipo: 'comentário', post: x.post || '', msgs: [] }; if (x.texto && !c.msgs.some(y => y.id === x.id)) c.msgs.push({ id: String(x.id || ''), meu: false, texto: corta(x.texto), em: x.em || '' }); }); return Object.values(m); };
    const direct = l => { if (!eu) { const c = {}; l.forEach(x => [x.de, x.para].forEach(q => { if (q) (c[q] = c[q] || new Set()).add(x.conv); })); const o = Object.entries(c).sort((a, b) => b[1].size - a[1].size)[0]; if (o && o[1].size > 1) eu = o[0]; } const m = {}; l.forEach(x => { const c = m[x.conv] = m[x.conv] || { id: 'd-' + x.conv, quem: '', tipo: 'direct', post: '', msgs: [] }, eh = meu(x.de); if (!c.quem) c.quem = eh ? x.para || '' : x.de || ''; if (!c.msgs.some(y => y.id === x.id)) c.msgs.push({ id: String(x.id || ''), meu: eh, texto: corta(x.texto) || '(sem texto: foto, áudio ou reação)', em: x.em || '' }); }); return Object.values(m).filter(c => c.quem && !meu(c.quem)); };
    await tenta('Comentários', [lig.meta && (async () => coment((await this.chama(META, 'comentarios', { de, ate })).comentarios || [])), lig.windsor && (async () => coment((await this.windsor(['date', 'media_id', 'comment_id', 'comment_text', 'comment_username', 'comment_timestamp'], de, ate)).filter(x => x.comment_id).map(x => ({ id: x.comment_id, quem: x.comment_username, texto: x.comment_text, em: x.comment_timestamp, post: x.media_id }))))].filter(Boolean));
    await tenta('Direct', [lig.meta && (async () => direct((await this.chama(META, 'direct', { de, ate })).mensagens || [])), lig.windsor && (async () => direct((await this.windsor(['conversation_id', 'message_id', 'message_text', 'message_timestamp', 'message_from_username', 'message_to_username'], de, ate)).filter(x => x.conversation_id).map(x => ({ conv: x.conversation_id, id: x.message_id, de: x.message_from_username, para: x.message_to_username, texto: x.message_text, em: x.message_timestamp }))))].filter(Boolean));
    achou.forEach(c => { c.msgs.sort((a, b) => String(a.em).localeCompare(String(b.em))); c.em = (c.msgs[c.msgs.length - 1] || {}).em || ''; });
    return { lista: achou.sort((a, b) => String(b.em).localeCompare(String(a.em))), avisos };
  },
  erro(e) {
    const s = (e && e.server) || 'O conector', c = e && e.code;
    if (c === 'tool_error' && /CHAVE_VENCIDA/.test(e.message || '')) return 'A chave do Instagram venceu. Gere outra no site da Meta e troque na Vercel. Enquanto isso, digite à mão.';
    if (c === 'tool_error' && /SEM_CHAVE/.test(e.message || '')) return 'Falta colar a chave do Instagram na Vercel. Enquanto isso, digite à mão.';
    return { sem: 'A ligação com o Instagram não está disponível aqui. Abra a página no Claude ou digite à mão.', sem_conta: 'Falta ligar a conta do Instagram deste cliente.', needs_reauth: s + ' pediu para entrar de novo. Reconecte em Configurações, Conectores, no Claude.', server_not_connected: s + ' não está ligado no seu Claude. Veja em Configurações, Conectores.', server_not_found: s + ' não está ligado no seu Claude. Veja em Configurações, Conectores.', selection_required: 'Você tem mais de um conector com o nome ' + s + '. Escolha um quando o Claude perguntar.', not_granted: 'Você não autorizou a página a usar ' + s + '.', not_in_manifest: 'Você não autorizou a página a usar ' + s + '.', approval_required: 'Falta a sua autorização para esta leitura. Toque de novo e permita.', blocked_by_policy: s + ' não está disponível para esta conta.', rate_limited: 'Foram buscas demais em pouco tempo. Espere um minuto.', server_unavailable: s + ' não respondeu agora. Tente em alguns minutos.', demorou: 'O Instagram ainda está juntando os dados. Toque em Buscar de novo em um minuto.', response_too_large: 'Veio coisa demais de uma vez. Tente um período menor.', tool_error: s + ' respondeu com erro. Tente mais tarde ou digite à mão.' }[c] || 'Não consegui ler agora. Tente de novo ou digite à mão.';
  }
};
const MEDIDAS = [['alcance', 'Viram'], ['views', 'Reproduções'], ['medio', 'Tempo médio, em segundos'], ['pula', 'Pularam antes de 3 s, em %'], ['coment', 'Comentários'], ['salvos', 'Salvos'], ['envios', 'Envios']];
