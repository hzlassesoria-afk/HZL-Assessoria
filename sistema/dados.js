// Banco da página. Um registro por item, sempre dentro do cliente: clientes/{id}/marca/{etapa}...
// Rascunho: tudo o que é digitado fica guardado até o salvar dar certo.
const LISTAS = ['marca', 'documentos', 'linhas', 'temas', 'pecas', 'roteiros', 'stories', 'producoes', 'clone', 'leituras', 'pessoas', 'anuncios', 'atividade', 'ligacoes'];
// Passo em que a peça está: texto, cor, tela onde se resolve, nome do botão, coluna da fila.
const PASSOS = {
  leitura: ['leitura', ''], tema: ['vaga, falta tema', 'vz', 'B2', 'Achar tema'],
  roteiro: ['falta roteiro', 'wt', 'B4', 'Escrever', 0], rever: ['roteiro para aprovar', 'sk', 'B4', 'Ler e aprovar', 0], gravar: ['para gravar', 'wt', 'C3', 'Gravar', 0],
  editar: ['esperando edição', 'sk', 'C4', 'Pedir edição', 1], mudar: ['mudança pedida', 'wt', 'C4', 'Ver pedido', 2], conferir: ['para conferir', 'sk', 'D1', 'Conferir', 2],
  publicar: ['aprovado, falta publicar', 'ok', 'D3', 'Publicar', 3], publicado: ['publicado', 'ok', 'D3', 'Ver', 3]
};
const Dados = {
  db: null, estado: 'carregando', aviso: '', cid: null, clientes: {}, pronto: {}, d: {}, soltas: [], fila: {}, ouvinte: () => {},

  async liga() {
    const t = setTimeout(() => { if (this.estado === 'carregando') { this.aviso = 'Os dados estão demorando para chegar. Continuo tentando.'; this.ouvinte(); } }, 10000);
    const parar = () => clearTimeout(t);
    try { this.db = window.claude && window.claude.use ? await window.claude.use('db') : null; } catch (e) { this.db = null; }
    if (!this.db) { parar(); this.estado = 'sem'; return this.ouvinte(); }
    this.db.collection('clientes').onSnapshot(s => {
      const m = {}; s.docs.forEach(x => { m[x.id] = x.data(); }); this.clientes = m;
      if (!s.metadata.fromCache) { parar(); this.pronto.clientes = true; this.aviso = ''; }
      if (!s.metadata.fromCache || s.docs.length) this.estado = 'ok';
      const ativos = this.ativos();
      if (this.estado === 'ok' && (!this.cid || !m[this.cid])) {
        const lembrado = Local.le('hzl-cliente'); this.troca(m[lembrado] ? lembrado : (ativos[0] || [null])[0]);
      } else this.ouvinte();
    }, e => { parar(); this.erroLeitura(e); });
  },
  erroLeitura(e) { this.estado = this.pronto.clientes ? 'ok' : 'erro'; this.aviso = 'Perdi a ligação com os dados salvos. Recarregue a página; o que você digitou fica guardado neste navegador.'; this.ouvinte(e); },
  ativos() { return Object.entries(this.clientes).filter(([, c]) => !c.arquivado).sort((a, b) => String(a[1].criado || '').localeCompare(String(b[1].criado || ''))); },

  troca(cid) {
    this.soltas.forEach(f => f()); this.soltas = []; this.cid = cid; this.d = {}; LISTAS.forEach(l => { this.d[l] = {}; this.pronto[l] = false; });
    if (cid) { Local.grava('hzl-cliente', cid);
      LISTAS.forEach(l => this.soltas.push(this.db.collection('clientes/' + cid + '/' + l).onSnapshot(s => {
        if (this.cid !== cid) return;
        const m = {}; s.docs.forEach(x => { m[x.id] = x.data(); }); this.d[l] = m; if (!s.metadata.fromCache) this.pronto[l] = true; this.ouvinte();
      }, e => this.erroLeitura(e)))); }
    this.ouvinte();
  },
  // Só grava depois de ter lido o que já existe, uma gravação por vez em cada registro.
  grava(lista, id, dados, cid) {
    cid = cid || this.cid;
    if (!this.db) return Promise.reject({ code: 'sem' });
    if (!this.pronto[lista]) return Promise.reject({ code: 'espera' });
    const cam = lista === 'clientes' ? 'clientes/' + id : 'clientes/' + cid + '/' + lista + '/' + id;
    return this.enfileira(cam, () => dados === null ? this.db.doc(cam).delete() : this.db.doc(cam).set(JSON.parse(JSON.stringify(dados))));
  },
  enfileira(cam, faz) {
    const antes = this.fila[cam] || Promise.resolve();
    const p = antes.catch(() => {}).then(faz).catch(e => { if (e && e.code === 'unavailable') return new Promise(r => setTimeout(r, 700 + Math.random() * 600)).then(faz); throw e; });
    this.fila[cam] = p; return p;
  },

  // Leituras prontas para as telas
  cli() { return this.clientes[this.cid] || {}; },
  etapa(id) { return (this.d.marca || {})[id] || { valores: {}, situacao: '' }; },
  v(id, campo) { return String((this.etapa(id).valores || {})[campo] || ''); },
  doc(id) { const m = DOCS.find(x => x.id === id), s = (this.d.documentos || {})[id]; return Object.assign({}, m, s || {}, { salvo: !!s }); },
  lista(l) { return Object.entries(this.d[l] || {}).map(([id, x]) => Object.assign({ id }, x)); },
  linhas() { return this.lista('linhas').sort((a, b) => (a.ordem || 0) - (b.ordem || 0)); },
  linha(id) { return id && this.d.linhas && this.d.linhas[id] ? Object.assign({ id }, this.d.linhas[id]) : null; },
  pecas() { return this.lista('pecas').sort((a, b) => String(a.data).localeCompare(String(b.data))); },
  tema(id) { const t = id && (this.d.temas || {})[id]; return t ? Object.assign({ id }, t) : null; },
  peca(id) { const t = id && (this.d.pecas || {})[id]; return t ? Object.assign({ id }, t) : null; },
  roteiro(id) { return (this.d.roteiros || {})[id] || null; },
  faltaNoTema(t) { return CINCO.filter(c => vazio(t[c[0]])).map(c => c[1].toLowerCase()); },
  producao(id) { return Object.assign({ partes: [], versoes: [], comentarios: [], conf: {} }, (this.d.producoes || {})[id] || {}); },
  versao(id) { const x = this.producao(id); return x.versoes.find(v => v.id === x.escolhida) || x.versoes[0] || null; },
  clone() { return Object.assign({ respostas: [] }, (this.d.clone || {}).atual || {}); },
  cloneLiberado() { const c = this.clone(); return !!(c.autorizacao && c.video && c.respostas.filter(r => r.sim === true).length >= 2); },
  // Um pedido de mudança se resolve quando aquilo que ele aponta é refeito depois dele.
  abertos(id) {
    const x = this.producao(id), r = this.roteiro(id) || {}, refeito = { roteiro: r.aprovado, edicao: (x.versoes[0] || {}).em, capa: (x.capa || {}).em };
    return x.comentarios.filter(c => !c.feito && !(refeito[c.alvo] > c.em));
  },
  // O sim vale para este vídeo, este roteiro, esta legenda e esta capa. Mudou um deles, precisa de outro sim.
  marcaDoSim(id) { const x = this.producao(id), r = this.roteiro(id) || {}; return JSON.stringify([(this.versao(id) || {}).id || '', r.em || '', x.legenda || '', (x.capa || {}).em || '', (this.peca(id) || {}).quem || 'voce']); },
  liberada(id) { const x = this.producao(id), r = this.roteiro(id) || {}, p = this.peca(id) || {}; if (!r.aprovado) return false; return p.formato === 'Carrossel' || !!(x.aprovado && x.aprovado.marca === this.marcaDoSim(id) && !this.abertos(id).length); },
  passo(p) {
    if (p.formato === 'Leitura') return 'leitura';
    const x = this.producao(p.id); if (x.publicado) return 'publicado';
    if (!this.tema(p.temaId)) return 'tema';
    const r = this.roteiro(p.id); if (!r) return 'roteiro'; if (!r.aprovado) return 'rever';
    if (this.liberada(p.id)) return 'publicar';
    if (!x.versoes.length) return x.partes.length ? 'editar' : 'gravar';
    return this.abertos(p.id).some(c => c.alvo === 'edicao') ? 'mudar' : 'conferir';
  },
  situacaoPeca(p) { return PASSOS[this.passo(p)]; },
  // Lê o registro na hora, muda e grava. Assim a página e a edição feita na conversa não se atropelam.
  mexe(lista, id, faz, cid) {
    cid = cid || this.cid; if (!this.db) return Promise.reject({ code: 'sem' }); if (!this.pronto[lista]) return Promise.reject({ code: 'espera' });
    const cam = 'clientes/' + cid + '/' + lista + '/' + id;
    return this.enfileira(cam, async () => { const s = await this.db.doc(cam).get(), v = s.exists ? JSON.parse(JSON.stringify(s.data())) : {}, n = faz(v) || v; return this.db.doc(cam).set(JSON.parse(JSON.stringify(n))); });
  },
  // Frases entre aspas do documento Proibido dizer
  barradas(texto) {
    const t = sem(texto), l = []; String(this.doc('proibido').texto).replace(/[“"]([^”"\n]{3,80})[”"]/g, (m, f) => { if (f !== 'assim' && t.includes(sem(f)) && !l.includes(f)) l.push(f); return m; }); return l;
  }
};
const vazio = v => !String(v == null ? '' : v).trim() || /falta confirmar/i.test(v);
const sem = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const deIso = s => { const p = String(s).split('-').map(Number); return new Date(p[0], (p[1] || 1) - 1, p[2] || 1); };
const Local = {
  le(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  grava(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* sem armazenamento, segue na memória */ } }
};
const Rasc = {
  m: {},
  abre(extra) { try { this.m = JSON.parse(Local.le('hzl-rascunhos') || '{}') || {}; } catch (e) { this.m = {}; } Object.assign(this.m, extra || {}); },
  chave(form, campo) { return (Dados.cid || '-') + '|' + form + '|' + campo; },
  poe(k, v) { this.m[k] = v; this.guarda(); },
  guarda() { clearTimeout(this.t); this.t = setTimeout(() => Local.grava('hzl-rascunhos', JSON.stringify(this.m)), 150); },
  val(form, campo, salvo) { const k = this.chave(form, campo); return k in this.m ? this.m[k] : String(salvo == null ? '' : salvo); },
  tem(form) { const p = this.chave(form, ''); return Object.keys(this.m).some(k => k.startsWith(p)); },
  foto(form) { const p = this.chave(form, ''), o = {}; Object.keys(this.m).forEach(k => { if (k.startsWith(p)) o[k] = this.m[k]; }); return o; },
  // Apaga só o que foi salvo: se a pessoa digitou mais enquanto salvava, isso fica.
  limpa(foto) { Object.keys(foto).forEach(k => { if (this.m[k] === foto[k]) delete this.m[k]; }); this.guarda(); }
};
