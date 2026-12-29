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

Não fotografe páginas longas e encolha: fica ilegível. Ele já recusou um protótipo assim.

### Passo a passo de processos
Quando o pedido for explicar ou desenhar um processo, use o formato do quadro "Processo completo do método da Tay Dantas": por etapa, o nome (azul), como fazer (cinza), o que sai (verde), um exemplo prático (contorno) e uma prévia visual embaixo. No fim de cada fase, um losango de decisão com o passo para onde voltar.

### Texto
Português do Brasil, palavras simples, sem jargão.

## Onde está cada coisa
- `prototipo/esbocos.html`, `prototipo/img/` e `prototipo/gerar_fluxo.py`: esboços em cinza das telas e o script que monta a página "Protótipo" do quadro.
- `referencias/`: folhas de referência visual escolhidas no Pinterest.
- `visualizacao/index.html`: protótipo navegável "Sistema HZL".
- `quadro/gerar_quadro.py`: gera as peças do quadro "Sistema HZL, passo a passo" (saída em `quadro/q/`, fora do git).
- `quadro/previas.html` e `quadro/img/`: as prévias visuais de cada etapa do quadro.
