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
- O sistema não publica, não envia e não paga nada sozinho. A I.A. só escreve no clique, e a pessoa aprova.
- Fato sem fonte vira "falta confirmar".

## Onde está cada coisa
- `sistema/`: o Sistema HZL de verdade (entrega 1, da marca ao roteiro), no visual Cinema. Página privada: https://claude.ai/artifact/68UDm6ZiUUhHVz5rG5rzgJ. `modelo.js` é o conteúdo igual para todos os clientes; `dados.js` salva; `ia.js` pede textos; `telas.js` e `app.js` montam as telas. Estúdio, aprovação e aquisição são as entregas 2 e 3. Ao atualizar a página, não envie `testes/`.
- `sistema/testes/testar.js`: teste com banco e I.A. simulados; rode com `node sistema/testes/testar.js` antes de atualizar a página.
- `prototipo/esbocos.html`, `prototipo/img/` e `prototipo/gerar_fluxo.py`: esboços em cinza das telas e o script que monta a página "Protótipo" do quadro.
- `prototipo/visual.html`, `novas.js`, `ideias.js` e `temas.css`: as 24 telas com visual, clicáveis, em 3 versões (Claro, Cinema, Neon). `fotografar.js` e `testar.js` conferem cada versão: `node fotografar.js cinema`.
- `referencias/`: folhas de referência visual escolhidas no Pinterest.
- `visualizacao/index.html`: protótipo navegável "Sistema HZL".
- `quadro/gerar_quadro.py`: gera as peças do quadro "Sistema HZL, passo a passo" (saída em `quadro/q/`, fora do git).
- `quadro/previas.html` e `quadro/img/`: as prévias visuais de cada etapa do quadro.
