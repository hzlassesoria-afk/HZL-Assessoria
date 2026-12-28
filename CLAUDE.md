# HZL Assessoria

## Regras de trabalho

### Todo sistema começa pelo protótipo
Antes de construir qualquer sistema, monte um protótipo de telas para o Henry aprovar:
- num quadro (Whiteboard) do Claude, em uma página chamada "Protótipo";
- uma imagem por tela, lado a lado, com o nome da tela em cima;
- setas entre as telas, cada uma com o nome do botão que leva de uma à outra, e as setas de volta;
- telas principais em uma linha; telas de detalhe embaixo da tela de onde abrem.
Só comece a construir depois que ele aprovar o protótipo.

### Passo a passo de processos
Quando o pedido for explicar ou desenhar um processo, use o formato do quadro "Processo completo do método da Tay Dantas": por etapa, o nome (azul), como fazer (cinza), o que sai (verde), um exemplo prático (contorno) e uma prévia visual embaixo. No fim de cada fase, um losango de decisão com o passo para onde voltar.

### Texto
Português do Brasil, palavras simples, sem jargão.

## Onde está cada coisa
- `visualizacao/index.html`: protótipo navegável "Sistema HZL".
- `quadro/gerar_quadro.py`: gera as peças do quadro "Sistema HZL, passo a passo" (saída em `quadro/q/`, fora do git).
- `quadro/previas.html` e `quadro/img/`: as prévias visuais de cada etapa do quadro.
