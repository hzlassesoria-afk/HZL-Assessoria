# HZL Assessoria

## Regras de trabalho

### Todo sistema começa pelo protótipo
Antes de construir qualquer sistema, monte um protótipo de telas para o Henry aprovar, nesta ordem:
1. **Esboço em cinza.** Num quadro (Whiteboard) do Claude, em uma página chamada "Protótipo":
   - telas de computador, todas do mesmo tamanho, pequenas e legíveis, sem cor, foto ou acabamento;
   - uma faixa por jornada (uma tarefa do começo ao fim), nunca pelas abas do menu;
   - cada botão que abre outra tela leva um número; a seta leva o número e o nome do botão;
   - retorno para outra faixa vira nota embaixo da tela, em vez de seta comprida.
2. **Visual.** Só depois de ele aprovar telas e caminhos. As referências dele ficam em `referencias/`: para o Sistema HZL, painel claro e organizado (B) misturado com painel de agentes ligados por linhas (C).
3. **Construção.** Só depois do visual aprovado.

Referência é para trazer ideia de funcionamento, não só cor. Ao entregar o visual, mostre onde cada ideia entrou. Ele gosta de comparar visuais lado a lado antes de escolher.

Não fotografe páginas longas e encolha: fica ilegível. Ele já recusou um protótipo assim.

### Passo a passo de processos
Quando o pedido for explicar ou desenhar um processo, use o formato do quadro "Processo completo do método da Tay Dantas": por etapa, o nome (azul), como fazer (cinza), o que sai (verde), um exemplo prático (contorno) e uma prévia visual embaixo. No fim de cada fase, um losango de decisão com o passo para onde voltar.

### Texto
Português do Brasil, palavras simples, sem jargão.

### Sistema HZL
- O repositório é público: nunca coloque nele foto, perfil ou dado de cliente. Isso fica só na página privada do sistema. Nenhum dado de paciente entra em lugar nenhum.
- Conversa do direct só é salva quando a pessoa marca quem pode virar cliente. Não leia nem copie mensagens dela sem pedido. Contas de anúncio não são lidas nem mudadas.
- O sistema não publica, não envia e não paga nada sozinho. A I.A. só escreve no clique, e a pessoa aprova.
- Fato sem fonte vira "falta confirmar".

### Créditos
- Não gaste créditos do Higgsfield. O clone está em espera. Só volte a ele se o Henry pedir, com o preço antes e um sim para cada gasto.

### Editar um vídeo
Quando chegar um pedido copiado da tela Gravar ou Editar:
1. Leia o registro `clientes/{cliente}/producoes/{peça}` e confira os arquivos do pedido. Ignore `extra0` a `extra2` no vídeo principal: cada um é um começo novo, para uma versão à parte.
2. Baixe cada arquivo com `read_asset` em partes de 4194304 bytes (`byte_offset`), junte com `cat` e confira o sha256. Guarde na pasta temporária, com nomes em ordem: `01-gancho.mp4`, `02-conflito.mov`.
3. Crie um ambiente Python com `faster-whisper` e baixe o modelo `Systran/faster-whisper-small` com `curl` em `huggingface.co/.../resolve/main/` (config.json, tokenizer.json, vocabulary.txt, model.bin).
4. Rode `editar.py` com o roteiro aprovado em `--roteiro`. Para mudança pedida em um ponto, use `--cortes`, com os segundos do vídeo gravado, não do editado.
5. Confira antes de devolver: quadros do vídeo, legenda igual ao que foi dito, boca e olhos livres, lista `trocas`. Corte que tira sentido volta.
6. Envie com `upload_asset` e grave a versão nova no começo da lista `versoes`, com `ifVersion`: `{id, em, dur, bruto, cortes, legendas, nota}`. `em` é a hora em ISO com milissegundos e Z. Deixe `escolhida` vazia, para a versão nova valer. Não mexa em `aprovado`, `conf` nem `publicado`: o sim é só da pessoa.
7. Avise que o vídeo está na tela Conferir.

## Onde está cada coisa
- `sistema/`: o Sistema HZL de verdade (entregas 1 e 2, da marca ao vídeo aprovado), no visual Cinema. Página privada: https://claude.ai/artifact/68UDm6ZiUUhHVz5rG5rzgJ. `modelo.js` é o conteúdo igual para todos os clientes; `dados.js` salva; `ia.js` pede textos; `telas.js` e `app.js` montam as telas; `estudio.js` tem Estúdio e Aprovar (telas C e D). `aquisicao.js` tem Agentes, Anúncios, Funil, Conversas e Leitura (tela E); `numeros.js` é a única parte que fala com os conectores. Ao atualizar a página, declare primeiro as permissões inteiras (`db`, `sample`, `assets`, `downloads`, `mcp`) e não envie `testes/` nem `edicao/`.
- `servidor/`: servidor só de leitura entre a API oficial do Instagram e a página (projeto `hzl-instagram` na Vercel, conector "HZL Instagram"). Teste com `node servidor/testar.js`. A chave do Instagram e a senha ficam só na Vercel: nunca peça nem escreva em conversa, GitHub ou página. Mudou variável ou código, faça outra publicação de produção. O Windsor é a reserva e o caminho do direct.
- `sistema/edicao/editar.py`: corta erros e pausas, põe legenda e ajusta o som. Nenhum vídeo entra no repositório.
- `sistema/testes/testar.js`: teste com banco e I.A. simulados; rode com `node sistema/testes/testar.js` antes de atualizar a página.
- `prototipo/esbocos.html`, `prototipo/img/` e `prototipo/gerar_fluxo.py`: esboços em cinza das telas e o script que monta a página "Protótipo" do quadro.
- `prototipo/visual.html`, `novas.js`, `ideias.js` e `temas.css`: as 24 telas com visual, clicáveis, em 3 versões (Claro, Cinema, Neon). `fotografar.js` e `testar.js` conferem cada versão: `node fotografar.js cinema`.
- `referencias/`: folhas de referência visual escolhidas no Pinterest.
- `visualizacao/index.html`: protótipo navegável "Sistema HZL".
- `quadro/gerar_quadro.py`: gera as peças do quadro "Sistema HZL, passo a passo" (saída em `quadro/q/`, fora do git).
- `quadro/previas.html` e `quadro/img/`: as prévias visuais de cada etapa do quadro.
