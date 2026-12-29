// Moldura, navegação e o que cada botão faz.
const UI = { filtro: 'todos', sel: new Set(), peca: null, dia: null, dlg: null, foco: null };
const ICO = Object.fromEntries(Object.entries({ Hoje: '<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>', Marca: '<path d="M12 3l2.700 5.600 6.100.8-4.500 4.200 1.100 6.100L12 16.800l-5.400 2.900 1.100-6.100-4.500-4.200 6.100-.8z"/>', 'Mês': '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>', 'Estúdio': '<rect x="2" y="6" width="13" height="12" rx="3"/><path d="M15 11l7-4v10l-7-4z"/>', Aprovar: '<circle cx="12" cy="12" r="9"/><path d="M8 12.500l2.700 2.700L16 9.500"/>', 'Aquisição': '<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>' }).map(([k, v]) => [k, `<svg viewBox="0 0 24 24" aria-hidden="true">${v}</svg>`]));
const NAV = { Hoje: 'hoje', Marca: 'A2', 'Mês': 'B3', 'Estúdio': 'C1', Aprovar: 'D1', 'Aquisição': 'E1' }, GRUPO = { 0: 'Hoje', A: 'Marca', B: 'Mês', C: 'Estúdio', D: 'Aprovar', E: 'Aquisição' };
const $ = s => document.querySelector(s);
const rota = () => { const x = location.hash.slice(1), i = x.indexOf('-'), k = i < 0 ? x : x.slice(0, i); return T[k] && k !== '0' ? [k, i < 0 ? '' : x.slice(i + 1)] : ['0', '']; };

let pend = false, apertado = false, tj;
function pinta(forca) {
  const at = document.activeElement;
  if (!forca && at && $('#tela').contains(at) && /^(INPUT|TEXTAREA|SELECT)$/.test(at.tagName)) { pend = true; return; }
  if (!forca && (apertado || [...document.querySelectorAll('#tela video')].some(v => !v.paused && !v.ended))) { pend = true; return; }
  const onde = {}; document.querySelectorAll('#tela video').forEach(v => { if (v.currentTime) onde[v.dataset.v] = v.currentTime; });
  pend = false; const [k, arg] = rota(), c = Dados.cli(), cheio = Dados.estado === 'ok' && Dados.cid;
  document.querySelectorAll('.nav a').forEach(a => { const on = a.dataset.g === GRUPO[k[0]]; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  const w = $('#quem'); w.innerHTML = `<span class="av" ${avatar(c)}>${c.foto ? '' : h((c.nome || '?')[0])}</span>`; w.title = 'Trocar cliente'; w.setAttribute('aria-label', 'Trocar cliente' + (c.nome ? '. Aberto: ' + c.nome : ''));
  document.body.style.setProperty('--foto', `url(fotos/${{ E: 'mesa', C: 'camera', 0: 'mesa' }[k[0]] || 'caderno'}.jpg)`);
  $('#aviso').textContent = Dados.aviso; $('#aviso').hidden = !Dados.aviso;
  let r;
  if (Dados.estado === 'sem') r = { t: 'Sistema HZL', s: '', c: card('Os dados não estão disponíveis aqui', '<p>Abra esta página dentro do Claude, com a conta de quem a criou. Nada foi perdido.</p>') };
  else if (Dados.estado === 'erro') r = { t: 'Sistema HZL', s: '', c: card('Não consegui ler os dados', '<p>Recarregue a página. O que já foi salvo continua salvo.</p>') };
  else if (!cheio && Dados.pronto.clientes) r = T.A1();
  else if (!cheio) r = { t: 'Sistema HZL', s: '', c: `<div class="ia carrega"><i class="roda"></i><span>Buscando seus dados</span></div>` };
  else r = T[k](arg);
  UI.foco = r.foco || null;
  const pd = cheio && PEDE[k] && IA.estado !== 'sem' ? PEDE[k][0] : ''; $('#pede').hidden = !pd; if (pd) { $('#pedido').placeholder = pd; $('#envia').disabled = !!IA.ativa; }
  const tr = cheio && TRILHA[k[0]] ? `<nav class="tr" aria-label="Etapas">${TRILHA[k[0]].map((x, i) => `<a href="#${k[0]}${i + 1}${/[CD]/.test(k[0]) && k[0] + (i + 1) !== 'C1' && k[0] + (i + 1) !== 'C2' && Dados.peca(UI.prod) ? '-' + h(UI.prod) : ''}"${i + 1 === +k[1] ? ' class="on" aria-current="step"' : ''}><i>${i + 1}</i>${x}</a>`).join('')}</nav>` : '';
  const y = scrollY; $('#tela').innerHTML = `<header class="hd"><div><h2>${h(r.t)}</h2><p>${h(r.s)} ${r.lado || ''}</p></div>${tr}</header>${r.c}`; document.querySelectorAll('#tela video').forEach(v => { if (onde[v.dataset.v]) v.currentTime = onde[v.dataset.v]; }); if (r.depois) r.depois(); const on = $('.tr .on'); if (on) on.parentNode.scrollLeft = on.offsetLeft - on.parentNode.offsetLeft - 60;
  if (pinta.k !== location.hash) { pinta.k = location.hash; scrollTo(0, 0); } else scrollTo(0, y);
}
const solta = () => { if (pend) pinta(); };
Dados.ouvinte = () => { clearTimeout(tj); tj = setTimeout(pinta, 30); };

function fala(t, k) { const x = $('#fala'); x.textContent = t; x.className = k || ''; x.hidden = !t; clearTimeout(fala.t); fala.t = setTimeout(() => { x.hidden = true; }, k === 'bad' ? 9000 : 4000); }
const erroGrava = e => ({ espera: 'Ainda estou lendo o que já existe. Tente de novo em instantes.', sem: 'Os dados não estão disponíveis aqui.', quota_exceeded: 'O espaço da página encheu. Apague temas ou fotos que não usa.', invalid_argument: 'Não consegui salvar este registro. Ele pode estar grande demais.' }[e && e.code] || 'Não consegui salvar. Seu texto continua aqui; tente de novo.');
// Salva e só então apaga o rascunho. Se falhar, o texto fica.
async function salva(form, lista, id, dados, dito, cid) {
  const ft = form ? Rasc.foto(form) : {}, lento = setTimeout(() => fala('Ainda salvando. Seu texto está guardado neste navegador.'), 8000);
  try { await Dados.grava(lista, id, dados, cid); if (form) Rasc.limpa(ft); fala(dito || 'Salvo.', 'ok'); setTimeout(() => pinta(), 60); return true; }
  catch (e) { fala(erroGrava(e), 'bad'); return false; } finally { clearTimeout(lento); }
}
async function escreve(p, dito) { try { await p(); if (dito) fala(dito, 'ok'); return true; } catch (e) { const m = IA.erro(e); if (m) fala(m, 'bad'); return false; } finally { pinta(); } }
const lê = (f, ks, s) => Object.fromEntries(ks.map(k => [k, Rasc.val(f, k, s[k]).trim()]));

// Janela
function janela(tit, corpo, botoes) { const d = $('#dlg'); d.innerHTML = `<form method="dialog"><header><h3>${h(tit)}</h3><button class="tira" value="x" aria-label="Fechar">×</button></header><div class="corpo">${corpo}</div><footer>${botoes}</footer></form>`; if (!d.open) d.showModal(); }
const fecha = () => { if ($('#dlg').open) $('#dlg').close(); };
const certeza = (tit, txto, rot, faz) => { UI.dlg = faz; janela(tit, `<p>${h(txto)}</p>`, bt(rot, 'dlg-sim', { p: 1 }) + bt('Cancelar', 'fecha')); };

const jTema = (id, base) => { const t = id ? Dados.tema(id) : base || {}, f = 'tema-' + (id || (base && base.k) || 'novo'), ls = Dados.linhas(), li = t.linha && !Dados.linha(t.linha) ? (ls.find(x => sem(x.nome) === sem(t.linha)) || {}).id || '' : t.linha || '';
  UI.dlg = { f, id, base, li }; janela(id ? 'Tema' : 'Novo tema', campo(f, 'titulo', 'Título', t.titulo) + campo(f, 'linha', 'Linha', li, { op: [['', 'sem linha']].concat(ls.map(x => [x.id, x.nome])) }) + CINCO.map(c => campo(f, c[0], c[1] + ': ' + c[2].toLowerCase(), t[c[0]], { l: 2 })).join('') + mut('Com os cinco itens preenchidos, o tema pode ir para o calendário.'), bt('Guardar', 'tema-salva', { p: 1 }) + (id ? bt('Apagar', 'tema-apaga', { id }) : '')); };
const jLinha = (id, base) => { const l = id ? Dados.linha(id) : base || {}, f = 'linha-' + (id || 'nova'), op = DIAS.slice(1, 6).concat(['sábado', 'domingo', 'todo dia']).map(x => [x, x]);
  UI.dlg = { f, id, base }; janela(id ? 'Linha' : 'Nova linha', campo(f, 'nome', 'Nome próprio', l.nome) + campo(f, 'dia', 'Dia fixo', /todo/.test(l.dia) ? 'todo dia' : sem1(l.dia || '') || 'terça', { op }) + campo(f, 'descricao', 'O que acontece nela', l.descricao, { l: 2 }) + campo(f, 'prova', 'Atributo que ela prova', l.prova), bt('Guardar', 'linha-salva', { p: 1 }) + (id ? bt('Apagar', 'linha-apaga', { id }) : '')); };
const jPeca = (id, data) => { const p = id ? Dados.peca(id) : { data, formato: 'Reel', quem: 'voce' }, f = 'peca-' + (id || 'nova'), ts = Dados.lista('temas').filter(t => !Dados.faltaNoTema(t).length || t.id === p.temaId);
  UI.dlg = { f, id, p }; janela(id ? 'Editar peça' : 'Nova peça', campo(f, 'data', 'Data', p.data, { tipo: 'date' }) + campo(f, 'formato', 'Formato', p.formato, { op: ['Reel', 'Carrossel', 'Leitura'].map(x => [x, x]) }) + campo(f, 'titulo', 'Título', p.titulo) + campo(f, 'linha', 'Linha', p.linha || '', { op: [['', 'sem linha']].concat(Dados.linhas().map(x => [x.id, x.nome])) }) + campo(f, 'temaId', 'Tema completo', p.temaId || '', { op: [['', 'sem tema ainda']].concat(ts.map(x => [x.id, x.titulo])) }) + campo(f, 'quem', 'Quem aparece', p.quem || 'voce', { op: [['voce', 'você grava'], ['clone', 'clone de I.A.']] }), bt('Guardar', 'peca-salva', { p: 1 }) + (id ? bt('Apagar', 'peca-apaga', { id }) : '')); };
const jCliente = id => { const c = Dados.clientes[id], f = 'cli-' + id; UI.dlg = { f, id }; janela('Editar cliente', campo(f, 'nome', 'Nome', c.nome) + campo(f, 'nicho', 'Nicho', c.nicho) + campo(f, 'perfil', 'Perfil no Instagram', c.perfil) + campo(f, 'contratos', 'Contratos fechados', c.contratos || 0, { tipo: 'number' }) + campo(f, 'meta', 'Meta de contratos', c.meta || 0, { tipo: 'number' }) + `<label class="sobe">Trocar foto<input type="file" accept="image/jpeg,image/png,image/webp" data-foto="${h(id)}"></label>`, bt('Guardar', 'cliente-salva', { p: 1 }) + bt('Arquivar', 'cliente-arquiva', { id })); };

const roda = (id, novo, extras) => { const r = Dados.roteiro(id) || {}, a = r.atual, ig = a && JSON.stringify(a) === JSON.stringify(novo); return Object.assign({ versoes: r.versoes || [] }, r, ig ? {} : { versoes: (a ? [Object.assign({}, a, { em: r.em })] : []).concat(r.versoes || []).slice(0, 15), atual: novo, em: new Date().toISOString(), aprovado: null }, extras || {}); };
const lerRot = p => { const t = Dados.tema(p.temaId), a = (Dados.roteiro(p.id) || {}).atual || {}, car = p.formato === 'Carrossel', f = (car ? 'car-' : 'rot-') + p.id, ks = (car ? SLIDES : PARTES).map(x => x[0]), v = lê(f, ks, Object.assign({}, a, car ? { capa: a.capa || t.gancho } : { gancho: a.gancho || t.gancho, pedido: a.pedido || t.chamada })); if (a.extras) v.extras = a.extras; return [f, ks, v]; };
async function aprova(id) { const p = Dados.peca(id), [f, ks, v] = lerRot(p), av = []; const tx = ks.map(k => v[k]).join('\n'), b = Dados.barradas(tx); if (b.length) av.push('tem frase proibida: “' + b.join('”, “') + '”'); if (/falta confirmar/i.test(tx)) av.push('tem fato por confirmar'); if (ks.some(k => !v[k])) av.push('tem parte vazia');
  if (av.length) return fala('Ainda não dá para aprovar: ' + av.join('; ') + '.', 'bad'); await salva(f, 'roteiros', id, roda(id, v, { aprovado: new Date().toISOString() }), 'Aprovado e guardado.'); }
const mete = (form, o) => Object.keys(o).forEach(k => { if (typeof o[k] === 'string') Rasc.poe(Rasc.chave(form, k), o[k]); });
async function guardaEtapa(id, sit) { const e = ETAPAS.find(x => x.id === id), s = Dados.etapa(id), f = 'marca-' + id, v = lê(f, e.campos.map(c => c[0]), s.valores || {}); if (sit === 'aprovado' && Object.values(v).every(vazio)) return fala('Preencha antes de aprovar.', 'bad'); if (sit === 'aprovado' && Object.values(v).some(x => /falta confirmar/i.test(x))) return fala('Tem um ponto marcado como “falta confirmar”. Resolva ou salve como hipótese.', 'bad'); await salva(f, 'marca', id, Object.assign({}, s, { valores: v, situacao: sit, em: new Date().toISOString() }), sit === 'aprovado' ? 'Etapa aprovada.' : 'Salvo como hipótese.'); }
// Próxima data livre no dia da linha; vaga aberta vem primeiro.
function lugar(linha, tomadas) { const hj = iso(new Date()), vg = Dados.pecas().find(p => p.linha === linha && !p.temaId && p.formato !== 'Leitura' && p.data >= hj && !tomadas.has(p.id)); if (vg) return vg; const l = Dados.linha(linha), alvo = l ? DIAS.indexOf(sem1(l.dia)) : -1, oc = new Set(Dados.pecas().filter(p => p.formato !== 'Leitura').map(p => p.data)); const d = new Date(); for (let i = 0; i < 400; i++) { d.setDate(d.getDate() + 1); const k = iso(d); if ((alvo < 0 ? d.getDay() % 6 : d.getDay() === alvo) && !oc.has(k) && !tomadas.has(k)) return { nova: k }; } return { nova: hj }; }

const A = {
  para: () => IA.para(), fecha, 'dlg-sim': async () => { const f = UI.dlg; fecha(); if (typeof f === 'function') await f(); },
  filtro: id => { UI.filtro = id; pinta(); }, 'ia-fora': id => { IA.esquece(id); pinta(); }, 'rasc-fora': id => certeza('Voltar ao salvo?', 'O que você digitou e não salvou vai sair.', 'Voltar ao salvo', () => { Rasc.limpa(Rasc.foto(id)); pinta(); }),
  'cliente-abre': id => { UI.sel.clear(); UI.peca = null; UI.filtro = 'todos'; Dados.troca(id); location.hash = 'A2'; },
  'cliente-edita': jCliente, 'cliente-volta': id => salva('', 'clientes', id, Object.assign({}, Dados.clientes[id], { arquivado: false }), 'Cliente de volta.'),
  'cliente-arquiva': id => certeza('Arquivar cliente?', 'Ele sai da lista, mas nada é apagado. Dá para trazer de volta em Clientes.', 'Arquivar', async () => { if (await salva('', 'clientes', id, Object.assign({}, Dados.clientes[id], { arquivado: true }), 'Arquivado.') && id === Dados.cid) Dados.troca((Dados.ativos().find(x => x[0] !== id) || [null])[0]); }),
  'cliente-novo': async () => { const v = lê('novo', ['nome', 'nicho', 'perfil'], {}); if (!v.nome) return fala('Escreva o nome do cliente.', 'bad'); const id = novoId(); if (await salva('novo', 'clientes', id, Object.assign(v, { meta: 0, contratos: 0, criado: new Date().toISOString() }), 'Cliente criado. Comece pelo diagnóstico.')) { Dados.clientes[id] = Dados.clientes[id] || v; A['cliente-abre'](id); } },
  'cliente-salva': async () => { const { f, id } = UI.dlg, c = Dados.clientes[id], v = lê(f, ['nome', 'nicho', 'perfil', 'contratos', 'meta'], c); if (!v.nome) return fala('Escreva o nome do cliente.', 'bad'); ['contratos', 'meta'].forEach(k => { v[k] = Math.max(0, parseInt(v[k], 10) || 0); }); if (await salva(f, 'clientes', id, Object.assign({}, c, v))) fecha(); },
  'etapa-ok': id => guardaEtapa(id, 'aprovado'), 'etapa-hip': id => guardaEtapa(id, 'hipotese'),
  'img-tira': x => { const [e, i] = x.split(':'); certeza('Tirar a foto?', 'Ela sai desta etapa e da parede da marca.', 'Tirar', () => { const s = Dados.etapa(e); return salva('', 'marca', e, Object.assign({}, s, { imagens: s.imagens.filter((_, k) => k !== +i) }), 'Foto retirada.'); }); },
  'ia-etapa': (id, ped) => { const e = ETAPAS.find(x => x.id === id), s = Dados.etapa(id); return escreve(() => Pedidos.etapa(e, lê('marca-' + id, e.campos.map(c => c[0]), s.valores || {}), ped), 'Três versões prontas para você escolher.'); },
  'ia-usa-etapa': x => { const [id, i] = x.split(':'), o = IA.resposta('m-' + id)[i]; mete('marca-' + id, o); fala('Coloquei no formulário. Edite e salve.'); pinta(); },
  'doc-salva': async id => { const d = Dados.doc(id), f = 'doc-' + id; if (await salva(f, 'documentos', id, Object.assign(lê(f, ['texto', 'situacao'], d), { em: new Date().toISOString() }))) IA.esquece('d-' + id); },
  'ia-doc': (id, ped) => { const d = Dados.doc(id); return escreve(() => Pedidos.documento(d, Rasc.val('doc-' + id, 'texto', d.texto), ped), 'Versão pronta para você conferir.'); },
  'ia-usa-doc': id => { mete('doc-' + id, IA.resposta('d-' + id)); IA.esquece('d-' + id); fala('Coloquei no texto. Confira e salve.'); pinta(); },
  'linha-edita': id => jLinha(id), 'ia-linhas': (_, ped) => escreve(() => Pedidos.linhas(ped), 'Linhas prontas para você revisar.'),
  'ia-usa-linha': i => { if (Dados.linhas().length >= 3) return fala('Já existem 3 linhas. Edite ou apague uma antes.', 'bad'); Rasc.limpa(Rasc.foto('linha-nova')); jLinha(null, IA.resposta('linhas')[i]); },
  'linha-salva': async () => { const { f, id, base } = UI.dlg, l = id ? Dados.linha(id) : base || {}, v = lê(f, ['nome', 'dia', 'descricao', 'prova'], Object.assign({}, l, { dia: l.dia ? (/todo/.test(l.dia) ? 'todo dia' : sem1(l.dia) || 'terça') : 'terça' })); if (!v.nome) return fala('Dê um nome à linha.', 'bad'); v.ordem = id ? l.ordem || 0 : Date.now(); if (await salva(f, 'linhas', id || novoId(), v)) fecha(); },
  'linha-apaga': id => certeza('Apagar a linha?', 'Os temas e as peças dela ficam, mas sem linha.', 'Apagar', () => salva('', 'linhas', id, null, 'Linha apagada.')),
  'tema-sel': id => { UI.sel.has(id) ? UI.sel.delete(id) : UI.sel.add(id); pinta(); }, 'tema-edita': id => jTema(id), 'ia-temas': (_, ped) => { if (rota()[0] !== 'B2') location.hash = 'B2'; return escreve(() => Pedidos.temas(ped), 'Temas prontos para você revisar.'); },
  'ia-usa-tema': k => jTema(null, IA.resposta('temas').find(x => x.k === k)),
  'tema-salva': async () => { const { f, id, base, li } = UI.dlg, t = Object.assign({}, id ? Dados.tema(id) : base || {}, { linha: li }), v = lê(f, ['titulo', 'linha'].concat(CINCO.map(c => c[0])), t); if (!v.titulo) return fala('Dê um título ao tema.', 'bad'); v.criado = t.criado || new Date().toISOString(); v.origem = t.origem || (base ? 'I.A., revisado' : 'você'); if (await salva(f, 'temas', id || novoId(), v)) { if (base) { const r = (IA.resposta('temas') || []).filter(x => x.k !== base.k); r.length ? Rasc.poe(Rasc.chave('ia', 'temas'), r) : IA.esquece('temas'); } fecha(); pinta(); } },
  'tema-apaga': id => { const n = Dados.pecas().filter(p => p.temaId === id).length; certeza('Apagar o tema?', n ? `Ele está em ${n} data${n > 1 ? 's' : ''} do calendário, que ${n > 1 ? 'ficarão' : 'ficará'} sem tema.` : 'Isso não pode ser desfeito.', 'Apagar', () => { UI.sel.delete(id); return salva('', 'temas', id, null, 'Tema apagado.'); }); },
  'temas-leva': async () => { const l = [...UI.sel].map(id => Dados.tema(id)).filter(Boolean), ruins = l.filter(t => Dados.faltaNoTema(t).length); if (ruins.length) return fala(`“${ruins[0].titulo}” ainda não pode ir: falta ${Dados.faltaNoTema(ruins[0]).join(', ')}.`, 'bad'); const tom = new Set(); let ult;
    for (const t of l) { const g = lugar(t.linha, tom), id = g.nova ? novoId() : g.id; tom.add(g.nova || g.id); const p = g.nova ? { data: g.nova, formato: 'Reel', quem: 'voce', linha: t.linha || '' } : (({ id: _, ...r }) => r)(g); if (!await salva('', 'pecas', id, Object.assign(p, { temaId: t.id, titulo: t.titulo }), 'Tema no calendário.')) return; UI.sel.delete(t.id); ult = [id, p.data]; }
    if (ult) { UI.peca = ult[0]; location.hash = 'B3-' + ult[1].slice(0, 7).replace('-', ''); } },
  'peca-nova': d => { Rasc.limpa(Rasc.foto('peca-nova')); jPeca(null, d); }, 'peca-edita': id => jPeca(id), 'peca-sel': id => { UI.peca = id; pinta(); },
  'peca-salva': async () => { const { f, id, p } = UI.dlg, v = lê(f, ['data', 'formato', 'titulo', 'linha', 'temaId', 'quem'], Object.assign({ quem: 'voce', temaId: '', linha: '' }, p)); if (!/^\d{4}-\d\d-\d\d$/.test(v.data)) return fala('Escolha a data.', 'bad'); const t = Dados.tema(v.temaId); if (v.formato === 'Leitura') v.temaId = ''; if (!v.titulo) v.titulo = v.formato === 'Leitura' ? 'Leitura' : t ? t.titulo : (Dados.linha(v.linha) || {}).nome || v.formato; const n = id || novoId(); if (await salva(f, 'pecas', n, v)) { UI.peca = n; fecha(); location.hash = 'B3-' + v.data.slice(0, 7).replace('-', ''); } },
  'peca-apaga': id => certeza('Apagar a peça?', Dados.roteiro(id) ? 'O roteiro e os vídeos dela também saem. Isso não pode ser desfeito.' : 'O tema continua no banco de ideias.', 'Apagar', async () => { const x = Dados.producao(id), tem = Dados.roteiro(id), pr = (Dados.d.producoes || {})[id]; if (!await salva('', 'pecas', id, null, 'Peça apagada.')) return; if (tem) await salva('', 'roteiros', id, null, 'Peça e roteiro apagados.'); if (pr && await salva('', 'producoes', id, null, 'Peça, roteiro e vídeos apagados.')) for (const v of x.partes.concat(x.versoes)) await apagaArquivo(v.id); }),
  'mes-abre': async m => { const a = +m.slice(0, 4), n = +m.slice(4) - 1, hj = iso(new Date()), oc = new Set(Dados.pecas().map(p => p.data)), ls = Dados.linhas().filter(l => sem1(l.dia) && !/todo/.test(l.dia)), novas = []; for (let d = 1; d <= new Date(a, n + 1, 0).getDate(); d++) { const D = new Date(a, n, d), k = iso(D); if (k < hj || oc.has(k)) continue; const l = ls.find(x => DIAS.indexOf(sem1(x.dia)) === D.getDay()); if (l) novas.push({ data: k, formato: 'Reel', linha: l.id, titulo: l.nome, temaId: '', quem: 'voce' }); else if (D.getDay() === 5) novas.push({ data: k, formato: 'Leitura', linha: '', titulo: 'Leitura', temaId: '', quem: 'voce' }); }
    if (!novas.length) return fala(ls.length ? 'As datas deste mês já estão abertas.' : 'Crie as linhas com dia fixo primeiro.', ls.length ? '' : 'bad'); certeza('Abrir datas do mês?', `Vou marcar ${novas.length} datas: o dia de cada linha e a leitura de sexta. O que já existe não muda.`, 'Abrir datas', async () => { const r = await Promise.allSettled(novas.map(p => Dados.grava('pecas', 'd' + p.data.replace(/-/g, '') + novoId(), p))), ok = r.filter(x => x.status === 'fulfilled').length; fala(ok === novas.length ? ok + ' datas abertas.' : `Abri ${ok} de ${novas.length}. Aperte de novo para completar.`, ok === novas.length ? 'ok' : 'bad'); }); },
  'rot-salva': id => { const [f, , v] = lerRot(Dados.peca(id)); return salva(f, 'roteiros', id, roda(id, v), 'Roteiro salvo.'); }, 'car-salva': id => { const [f, , v] = lerRot(Dados.peca(id)); return salva(f, 'roteiros', id, roda(id, v), 'Carrossel salvo.'); },
  'rot-aprova': aprova, 'car-aprova': aprova, 'rot-tira': id => salva('', 'roteiros', id, Object.assign({}, Dados.roteiro(id), { aprovado: null }), 'Aprovação retirada.'),
  'ia-rot': (id, ped) => { const p = Dados.peca(id), t = Dados.tema(p.temaId), [, , v] = lerRot(p); return escreve(async () => { const r = await Pedidos.roteiro(p, t, v, ped); IA.esquece('r-' + id); mete('rot-' + id, r); if (r.extras.length) Rasc.poe(Rasc.chave('ia', 'g-' + id), { extras: r.extras }); }, 'Roteiro escrito. Leia, mude o que quiser e salve.'); },
  'ia-ganchos': id => { const p = Dados.peca(id); return escreve(() => Pedidos.ganchos(p, Dados.tema(p.temaId), lerRot(p)[2]), 'Ganchos prontos.'); },
  'gancho-usa': x => { const i = x.lastIndexOf(':'), id = x.slice(0, i), g = IA.resposta('g-' + id), l = (g && g.extras) || Dados.roteiro(id).atual.extras; mete('rot-' + id, { gancho: l[+x.slice(i + 1)] }); fala('Gancho trocado. Falta salvar.'); pinta(); },
  'ganchos-guarda': async id => { const [f, , v] = lerRot(Dados.peca(id)), a = Dados.roteiro(id); v.extras = IA.resposta('g-' + id).extras; if (await salva(f, 'roteiros', id, roda(id, v), 'Ganchos e roteiro guardados.')) { IA.esquece('g-' + id); pinta(); } },
  versao: x => { const i = x.lastIndexOf(':'), id = x.slice(0, i), v = Dados.roteiro(id).versoes[+x.slice(i + 1)]; mete('rot-' + id, Object.fromEntries(PARTES.map(k => [k[0], v[k[0]] || '']))); fala('Versão no formulário. Falta salvar.'); pinta(); },
  'st-salva': d => { const s = (Dados.d.stories || {})[d] || {}; return salva('st-' + d, 'stories', d, Object.assign(lê('st-' + d, QUADROS.map(x => x[0]), s), { em: new Date().toISOString() }), 'Stories salvos.'); },
  'ia-stories': (d, ped) => { const p = Dados.pecas().find(x => x.data >= d && Dados.tema(x.temaId)), t = p && Dados.tema(p.temaId); return escreve(async () => { const r = await Pedidos.stories(d, t ? { titulo: t.titulo, evidencia: t.evidencia, chamada: t.chamada } : 'livre, dentro da marca', ped); IA.esquece('s-' + d); mete('st-' + d, r); }, 'Stories escritos. Confira e salve.'); },
  'ia-car': (id, ped) => { const p = Dados.peca(id); return escreve(async () => { const r = await Pedidos.carrossel(p, Dados.tema(p.temaId), ped); IA.esquece('c-' + id); mete('car-' + id, r); }, 'Carrossel escrito. Confira e salve.'); }
};
Object.assign(A, AE, AQ);
// Barra de comando: o que a tela aberta sabe fazer
const PEDE = {
  0: ['Peça temas: o que vamos criar hoje?', t => A['ia-temas'](null, t)], A2: ['Peça: três versões da etapa atual', t => { const e = proxEtapa(); location.hash = 'A3-' + e.id; return A['ia-etapa'](e.id, t); }],
  A3: ['Peça: três versões mais diretas', t => A['ia-etapa'](UI.foco.id, t)], A5: ['Peça: uma mudança neste documento', t => A['ia-doc'](UI.foco.id, t)],
  B1: ['Peça: uma linha para provar confiança', t => A['ia-linhas'](null, t)], B2: ['Peça: três temas novos para quinta', t => A['ia-temas'](null, t)], B3: ['Peça: temas para as datas vazias', t => A['ia-temas'](null, t)],
  B4: ['Peça: um começo mais rápido', t => UI.foco ? A['ia-rot'](UI.foco.id, t) : fala('Escolha uma peça com tema primeiro.', 'bad')], B5: ['Peça: stories sobre a dúvida do dia', t => A['ia-stories'](UI.dia || iso(new Date()), t)],
  D1: ['Peça: uma legenda mais curta', t => UI.foco ? A['ia-leg'](UI.foco.id, t) : fala('Escolha uma peça com roteiro primeiro.', 'bad')],
  E2: ['Peça: um texto de anúncio mais curto', t => UI.foco ? A['ia-ad'](UI.foco.id, t) : (fala('Publique um vídeo primeiro.', 'bad'), false)],
  E4: ['Abra uma pessoa e peça: uma resposta mais leve', t => UI.foco ? A['ia-resp'](UI.foco.id, t) : (fala('Abra uma pessoa primeiro.', 'bad'), false)],
  E5: ['Peça: o que mudar no próximo vídeo', t => A['ia-lei'](UI.foco.s, t)]
};

async function fotoParaBlob(f) { const u = URL.createObjectURL(f); try { const i = new Image(); await new Promise((ok, no) => { i.onload = ok; i.onerror = no; i.src = u; }); const k = Math.min(1, 1400 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return await new Promise(r => c.toBlob(r, 'image/jpeg', .86)); } finally { URL.revokeObjectURL(u); } }
async function sobe(f) { fala('Enviando a foto…'); let as = null; try { as = await window.claude.use('assets'); } catch (e) { /* tratado abaixo */ } if (!as) { fala('O envio de fotos não está disponível aqui.', 'bad'); return null; } try { return (await as.upload(await fotoParaBlob(f))).id; } catch (e) { fala('Não consegui enviar a foto. Tente outra, em JPG ou PNG.', 'bad'); return null; } }

document.addEventListener('pointerdown', () => { apertado = true; }, true);
['pointerup', 'pointercancel'].forEach(k => document.addEventListener(k, () => setTimeout(() => { apertado = false; solta(); }, 60), true));
['pause', 'ended'].forEach(k => document.addEventListener(k, () => setTimeout(solta, 150), true));
document.addEventListener('focusout', () => setTimeout(solta, 120));
document.addEventListener('click', async e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; e.preventDefault(); const f = A[b.dataset.a]; if (!f || b.dataset.vai) return; b.dataset.vai = 1; try { await (f === A['mini-toca'] ? f(0, b) : f(b.dataset.id)); } catch (x) { console.error(x); fala('Algo deu errado aqui. Seu texto continua guardado.', 'bad'); } finally { delete b.dataset.vai; } });
document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.r; if (!k) return; Rasc.poe(k, e.target.value); document.querySelectorAll('[data-ns]').forEach(n => { if (k.startsWith(n.dataset.ns)) n.hidden = false; }); });
document.addEventListener('change', async e => {
  if (e.target.id === 'dia-stories' && e.target.value) { UI.dia = e.target.value; return pinta(true); }
  if (e.target.dataset && e.target.dataset.parte && e.target.files.length) { const [id, k] = e.target.dataset.parte.split(':'), fs = [...e.target.files]; e.target.value = ''; return enviaPartes(id, k, fs); }
  if (e.target.dataset && e.target.dataset.liga) { const [ac, id] = e.target.dataset.liga.split('|'); return A[ac](id, e.target.checked); }
  const f = e.target.files && e.target.files[0], et = e.target.dataset.img, cl = e.target.dataset.foto; if (!f || !(et || cl)) return; const cid = Dados.cid, id = await sobe(f); if (!id) return;
  if (cl) { await salva('', 'clientes', cl, Object.assign({}, Dados.clientes[cl], { foto: id }), 'Foto trocada.'); return; }
  const s = Dados.cid === cid ? Dados.etapa(et) : null; if (s) { await salva('', 'marca', et, Object.assign({ valores: {}, situacao: '' }, s, { imagens: (s.imagens || []).concat({ id, nome: f.name.replace(/\.\w+$/, '').slice(0, 40) }) }), 'Foto guardada.'); pinta(true); }
});
$('#dlg').addEventListener('submit', e => { if (!(e.submitter && e.submitter.value === 'x')) e.preventDefault(); });
$('#pede').addEventListener('submit', async e => { e.preventDefault(); const i = $('#pedido'), t = i.value.trim(), p = PEDE[rota()[0]]; if (!p) return; if (!t) return i.focus(); if (IA.ativa) return fala(IA.erro({ code: 'ocupada' }), 'bad'); const r = await p[1](t); if (r !== false && i.value.trim() === t) { i.value = ''; Rasc.poe('-|pedido|t', ''); } });
$('#pedido').addEventListener('input', e => Rasc.poe('-|pedido|t', e.target.value));
$('#quem').addEventListener('click', () => { location.hash = 'A1'; });
addEventListener('hashchange', () => pinta(true));

$('.nav nav').innerHTML = Object.keys(NAV).map(k => `<a href="#${NAV[k]}" data-g="${k}">${ICO[k]}<span>${k}</span></a>`).join('');
function comeca(d) { Rasc.abre(d && d.r); $('#pedido').value = Rasc.m['-|pedido|t'] || ''; pinta(true); Dados.liga(); IA.liga(); }
const quente = window.claude && window.claude.hot;
if (quente && quente.snapshot) quente.snapshot(() => ({ r: Rasc.m }));
if (quente && quente.ready) quente.ready(comeca); else comeca((quente && quente.data) || {});
