// node testes/testar.js  -> percorre a entrega 1 com banco e I.A. simulados e fotografa as telas.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), http = require('http');
const raiz = path.join(__dirname, '..'), saida = process.argv[2] || path.join(__dirname, 'telas'); fs.mkdirSync(saida, { recursive: true });
let ruins = 0; const ok = (n, c, x) => { console.log((c ? 'ok    ' : 'FALHA ') + n + (c || x === undefined ? '' : ' -> ' + JSON.stringify(x))); if (!c) ruins++; };
// 3º argumento: pasta com fotos nomeadas pelo código delas, só para fotografar as telas preenchidas.
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split(/[?#]/)[0]), f = u.startsWith('/_blob/') && process.argv[4] ? path.join(process.argv[4], path.basename(u) + '.jpg') : path.join(raiz, u.replace(/^\/$/, '/index.html')); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg' }[path.extname(f)] || 'text/plain' }); r.end(b); }); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const U = 'http://localhost:' + srv.address().port + '/';
  const b = await chromium.launch(), cx = await b.newContext({ viewport: { width: 1280, height: 800 }, ignoreHTTPSErrors: true }), p = await cx.newPage(), erros = []; p.setDefaultTimeout(4000);
  p.on('pageerror', e => erros.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) erros.push(m.text()); });
  await p.addInitScript({ path: path.join(__dirname, 'simula.js') });
  const db = () => p.evaluate(() => JSON.parse(localStorage.getItem('teste-db') || '{}')), ache = async (re) => Object.entries(await db()).filter(([k]) => re.test(k));
  const vai = async h => { await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(120); }, cl = async (t, alvo) => { await p.locator((alvo || 'body') + ' >> role=button[name="' + t + '"]').first().click(); await p.waitForTimeout(220); };
  const poe = (r, v, alvo) => p.locator(alvo || '#tela').getByLabel(r).first().fill(v), fala = () => p.locator('#fala').textContent();
  await p.goto(U); await p.waitForTimeout(400);
  ok('banco vazio abre em Clientes', /Clientes/.test(await p.locator('h2').textContent()));
  await poe('Nome', 'Ana <img src=x onerror=alert(1)>'); await poe('Nicho', 'nicho A'); await cl('Começar setup'); await p.waitForTimeout(300);
  ok('novo cliente cria só um registro', (await ache(/./)).length === 1); ok('nome com código aparece como texto', await p.evaluate(() => !document.querySelector('img[src=x]')));
  // etapa, hipótese, aprovação, recarregar
  await vai('A3-e23'); await poe('Eu construo', 'clínicas escolhidas'); ok('mostra não salvo', await p.locator('[data-ns]').first().isVisible());
  await p.waitForTimeout(250); await p.reload(); await p.waitForTimeout(400); ok('rascunho sobrevive ao recarregar', await p.getByLabel('Eu construo').inputValue() === 'clínicas escolhidas');
  await p.evaluate(() => { __s.falhaGravar = true; }); await cl('Salvar como hipótese'); ok('falha ao salvar avisa e mantém o texto', /Não consegui/.test(await fala()) && await p.getByLabel('Eu construo').inputValue() === 'clínicas escolhidas');
  await p.evaluate(() => { __s.falhaGravar = false; }); await cl('Salvar como hipótese'); await p.reload(); await p.waitForTimeout(400);
  ok('salvo continua depois de recarregar', await p.getByLabel('Eu construo').inputValue() === 'clínicas escolhidas' && !(await p.locator('[data-ns]').first().isVisible()));
  await cl('Três versões com I.A.'); await p.waitForTimeout(200); ok('três sugestões', await p.locator('.op').count() === 3); ok('texto da I.A. não vira código', await p.locator('.op p b').count() === 0);
  ok('pedido leva marca e proibidos', await p.evaluate(() => /clínicas escolhidas/.test(__s.pedidos[0]) && /Proibido dizer/.test(__s.pedidos[0]) && /falta confirmar/.test(__s.pedidos[0])));
  await cl('Usar esta'); ok('sugestão vai ao formulário sem salvar', /versão 1/.test(await p.getByLabel('Eu construo').inputValue()) && (await ache(/marca\/e23/))[0][1].valores.construo === 'clínicas escolhidas');
  for (const [m, re] of [['rate_limited', /limite/], ['torta', /incompleta/], ['upstream_error', /não respondeu/]]) { await p.evaluate(x => { __s.ia = x; }, m); await cl('Três versões com I.A.'); await p.waitForTimeout(150); ok('erro da I.A. ' + m, re.test(await fala()) && /versão 1/.test(await p.getByLabel('Eu construo').inputValue())); }
  await p.evaluate(() => { __s.ia = 'lenta'; }); await cl('Três versões com I.A.'); ok('mostra escrevendo e Parar', await p.locator('.ia').isVisible()); await cl('Parar'); ok('parar funciona', !(await p.locator('.ia').count())); await p.evaluate(() => { __s.ia = 'ok'; });
  await poe('Eu construo', 'falta confirmar'); await cl('Aprovar', '#tela'); ok('não aprova com fato por confirmar', /falta confirmar/.test(await fala())); await poe('Eu construo', 'clínicas escolhidas'); await cl('Aprovar', '#tela'); ok('aprova etapa', (await ache(/marca\/e23/))[0][1].situacao === 'aprovado');
  // linhas
  await vai('B1'); await cl('Nova linha'); await poe('Nome próprio', 'Linha Um', '#dlg'); await cl('Guardar', '#dlg'); ok('linha criada no dia padrão', (await ache(/linhas\//))[0][1].dia === 'terça');
  await cl('Sugerir com I.A.'); await p.waitForTimeout(150); await cl('Revisar e guardar'); await cl('Guardar', '#dlg'); ok('linha da I.A. com dia corrigido', (await ache(/linhas\//)).some(x => x[1].dia === 'quinta'), [await ache(/linhas\//), await p.locator('#dlg').innerHTML(), await fala(), erros]);
  // temas e filtro
  await vai('B2'); await cl('6 temas com I.A.'); await p.waitForTimeout(200); ok('sugestão não é guardada sozinha', (await ache(/temas\//)).length === 0); await cl('Revisar e guardar'); await cl('Guardar', '#dlg');
  let t = await ache(/temas\//); ok('tema guardado com a linha certa', t.length === 1 && !!t[0][1].linha, t);
  await p.locator('.ide .cover').click(); await cl('Levar 1 ao calendário'); ok('tema incompleto não vai ao calendário', /falta evidência/.test(await fala()) && !(await ache(/pecas\//)).length);
  await cl('Abrir', '.ide'); await poe(/^Evidência/, 'contagem feita em 3 perfis', '#dlg'); await cl('Guardar', '#dlg'); await cl('Levar 1 ao calendário'); await p.waitForTimeout(250);
  let pe = await ache(/pecas\//); ok('tema completo entra na terça', pe.length === 1 && new Date(pe[0][1].data + 'T12:00').getDay() === 2, pe);
  const mes = await p.evaluate(() => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + 2); return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0'); });
  await vai('B3-' + mes); await cl('Abrir datas do mês'); await cl('Abrir datas', '#dlg'); await p.waitForTimeout(500); const n1 = (await ache(/pecas\//)).length; ok('abre datas do mês', n1 > 10, n1); await cl('Abrir datas do mês'); ok('não repete datas', (await ache(/pecas\//)).length === n1 && /já estão/.test(await fala()));
  // roteiro
  const id = pe[0][0].split('/').pop(); await vai('B4-' + id); await p.evaluate(() => { __s.ia = 'ok'; }); await cl('Escrever com I.A.'); await p.waitForTimeout(200); ok('roteiro no formulário, não salvo', await p.getByLabel('Virada').inputValue() === 'Jeito certo' && !(await ache(/roteiros\//)).length);
  await poe('Moral', 'Temos resultado garantido'); await cl('Aprovar roteiro'); ok('frase proibida barra a aprovação', /proibida/.test(await fala())); await poe('Moral', 'Moral um'); await cl('Aprovar roteiro'); ok('roteiro aprovado', !!(await ache(/roteiros\//))[0][1].aprovado);
  await poe('Moral', 'Moral dois'); await cl('Salvar', '#tela'); let r = (await ache(/roteiros\//))[0][1]; ok('mudar tira a aprovação e guarda a versão', !r.aprovado && r.versoes.length === 1 && r.versoes[0].moral === 'Moral um', r); await cl('Trazer'); ok('traz versão antiga', await p.getByLabel('Moral').inputValue() === 'Moral um'); await cl('Salvar', '#tela');
  await cl('Guardar estes'); ok('guarda ganchos', ((await ache(/roteiros\//))[0][1].atual.extras || []).length === 3);
  // stories, documentos, barra
  await vai('B5'); await cl('Escrever com I.A.'); await p.waitForTimeout(150); await cl('Salvar stories'); ok('stories salvos', (await ache(/stories\//)).length === 1);
  await vai('A5-clone'); await poe('Texto', 'novo termo'); await cl('Salvar', '#tela'); ok('documento salvo e segue com advogado', (d => d.texto === 'novo termo' && d.situacao === 'advogado')((await ache(/documentos\/clone/))[0][1]));
  await vai('A3-e23'); await p.locator('#pedido').fill('mais curto'); await p.locator('#envia').click(); await p.waitForTimeout(200); ok('barra de comando leva o pedido', await p.evaluate(() => /mais curto/.test(__s.pedidos.at(-1))));
  // segundo cliente
  const antes = await db(); await vai('A1'); await poe('Nome', 'Bruno'); await cl('Começar setup'); await p.waitForTimeout(300); await vai('A3-e23'); ok('segundo cliente começa vazio', await p.getByLabel('Eu construo').inputValue() === ''); await vai('B2'); ok('temas não se misturam', await p.locator('.ide').count() === 0);
  await vai('A3-e23'); await poe('Eu construo', 'do Bruno'); await cl('Salvar como hipótese'); const dep = await db(); ok('dados do primeiro ficam iguais', Object.keys(antes).every(k => JSON.stringify(antes[k]) === JSON.stringify(dep[k])));
  await vai('A1'); await cl('Abrir', '#tela'); await p.waitForTimeout(250); await vai('A3-e23'); ok('volta ao primeiro cliente', /clínicas escolhidas/.test(await p.getByLabel('Eu construo').inputValue()));
  // digitar durante atualização
  await p.getByLabel('Eu construo').fill('abc'); await p.evaluate(() => Dados.ouvinte()); await p.waitForTimeout(100); ok('atualização não tira o foco', await p.evaluate(() => document.activeElement.tagName === 'TEXTAREA')); await p.evaluate(() => { Rasc.limpa(Rasc.foto('marca-e23')); document.activeElement.blur(); });
  // dados reais para as fotos, se houver
  const sem = process.argv[3]; if (sem) { await p.evaluate(x => { localStorage.clear(); localStorage.setItem('teste-db', x); }, fs.readFileSync(sem, 'utf8')); await p.reload(); await p.waitForTimeout(500); }
  const rs = '0 A1 A2 A3 A4 A5 B1 B2 B3 B4 B5 C1 C2 C3 C4 C5 D1 D2 D3 E1 E2 E3 E4 E5'.split(' ');
  for (const [nome, w, hh] of [['pc', 1280, 800], ['cel', 390, 844]]) { await p.setViewportSize({ width: w, height: hh });
    for (const k of rs) { await vai(k === '0' ? 'hoje' : k); const m = await p.evaluate(() => ({ larg: document.documentElement.scrollWidth - innerWidth, cort: [...document.querySelectorAll('#tela *,.pd *')].filter(e => !e.closest('svg') && e.children.length === 0 && e.textContent.trim() && !/TEXTAREA|INPUT|SELECT|OPTION/.test(e.tagName) && (e.scrollWidth > e.clientWidth + 2) && e.clientWidth && getComputedStyle(e).display !== 'inline').map(e => e.textContent.slice(0, 40)) })); if (m.larg > 0 || m.cort.length) ok(nome + ' ' + k + ' sem corte', false, m); await p.screenshot({ path: path.join(saida, nome + '-' + k + '.png'), fullPage: true }); } }
  ok('24 telas fotografadas em 2 tamanhos', true);
  await cx.newPage().then(async q => { await q.addInitScript({ path: path.join(__dirname, 'simula.js') }); await q.addInitScript(() => { __s.nulo = true; }); await q.goto(U); await q.waitForTimeout(400); ok('sem banco, explica o que fazer', /não estão disponíveis/.test(await q.locator('#tela').textContent())); });
  ok('nenhum erro na página', !erros.length, erros.slice(0, 5)); await b.close(); srv.close(); console.log(ruins ? ruins + ' falhas' : 'TUDO CERTO'); process.exit(ruins ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
