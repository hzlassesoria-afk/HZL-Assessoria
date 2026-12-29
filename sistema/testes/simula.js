// Banco e I.A. de mentira, só para teste. O banco fica no localStorage para sobreviver ao recarregar.
(() => {
  const K = 'teste-db', le = () => JSON.parse(localStorage.getItem(K) || '{}'), ouve = new Set(), cg = o => JSON.parse(JSON.stringify(o));
  const S = window.__s = { falhaGravar: false, ia: 'ok', pedidos: [], gravacoes: [] };
  const snapDoc = (c, d) => ({ id: c.split('/').pop(), exists: c in d, data: () => (c in d ? Object.freeze(cg(d[c])) : undefined), metadata: { fromCache: false, hasPendingWrites: false } });
  const lista = c => { const d = le(), n = c.split('/').length + 1, docs = Object.keys(d).filter(k => k.startsWith(c + '/') && k.split('/').length === n).sort().map(k => snapDoc(k, d)); return { docs, size: docs.length, empty: !docs.length, metadata: { fromCache: false } }; };
  const muda = f => new Promise((ok, no) => setTimeout(() => { if (S.falhaGravar) return no({ code: 'internal', message: 'x' }); const d = le(); f(d); localStorage.setItem(K, JSON.stringify(d)); ouve.forEach(g => g()); ok(); }, 15));
  const par = (c, p) => { if (c.split('/').length % 2 !== p) throw new TypeError('caminho errado: ' + c); };
  const db = { doc: c => (par(c, 0), { id: c.split('/').pop(), set: v => { S.gravacoes.push(c); return muda(d => { d[c] = cg(v); }); }, delete: () => muda(d => { delete d[c]; }), get: async () => snapDoc(c, le()) }),
    collection: c => (par(c, 1), { onSnapshot: f => { const g = () => f(lista(c)); ouve.add(g); setTimeout(g, 20); return () => ouve.delete(g); }, get: async () => lista(c) }) };
  const RESP = p => /3 versões diferentes/.test(p) ? { opcoes: [1, 2, 3].map(i => ({ construo: 'versão ' + i + ' <b>negrito</b>', para: 'médicos' })) }
    : /6 temas novos/.test(p) ? { temas: [{ titulo: 'Tema da I.A.', linha: 'Linha Um', publico: 'dono de clínica', situacao: 'no fim do dia', evidencia: 'falta confirmar: contagem', gancho: 'Você contou?', chamada: 'Comente CONTA' }] }
    : /roteiro de um/.test(p) ? { gancho: 'Gancho novo', tela: 'Caderno', conflito: 'Jeito errado', virada: 'Jeito certo', moral: 'Moral', pedido: 'Comente', extras: ['a?', 'b', 'c'] }
    : /3 ganchos bem/.test(p) ? { extras: ['x1', 'x2', 'x3'] } : /4 quadros/.test(p) ? { atencao: 'A', interesse: 'I', desejo: 'D', acao: 'Responda' } : /3 linhas/.test(p) ? { linhas: [{ nome: 'Linha IA', dia: 'quinta-feira', descricao: 'x', prova: 'confiança' }] }
    : /legenda do Instagram/.test(p) ? { legenda: 'Só 2 de 52 contam.\nComente COLUNA.', palavra: 'COLUNA' } : /Confira esta peça/.test(p) ? { pontos: [{ trecho: 'x', problema: 'soa <b>genérico</b>' }] } : /carrossel de 4/.test(p) ? { capa: 'C', historia: 'H', identificacao: 'I', pedido: 'P' } : { texto: 'doc novo' };
  const sample = () => {}; sample.json = (p, o) => new Promise((ok, no) => { S.pedidos.push(p); if (o.signal) o.signal.addEventListener('abort', () => no({ code: 'cancelled' })); if (S.ia === 'lenta') return; setTimeout(() => S.ia === 'ok' ? ok(RESP(p)) : S.ia === 'torta' ? ok({ nada: 1 }) : no({ code: S.ia }), 40); });
  const assets = { upload: b => new Promise((ok, no) => { S.envios = (S.envios || []).concat([[b.type, b.size]]); setTimeout(() => S.falhaEnvio ? no({ code: 'internal' }) : ok({ id: 'vid' + S.envios.length, url: '/_blob/vid' + S.envios.length, sizeBytes: b.size }), 40); }), delete: async id => { S.apagados = (S.apagados || []).concat(id); } };
  const downloads = { save: async o => { S.baixados = (S.baixados || []).concat([[o.filename, o.data.size]]); } };
  window.claude = { use: async n => S.nulo ? null : n === 'db' ? db : n === 'sample' ? sample : n === 'assets' ? assets : n === 'downloads' ? downloads : null };
})();
