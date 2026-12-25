# Canal dark: negócios brasileiros

Transforma um roteiro em vídeo com voz e animações próprias. Custo zero: nenhum crédito, banco de imagem ou chave.

```bash
pip install piper-tts
python3 montar.py americanas
```

O resultado vai para `saida/<nome>/`: `video.mp4` e `folha.jpg` (dois quadros por cena, para revisar). Vídeos não entram no git.

## Roteiro (`videos/<nome>/roteiro.json`)

Cada cena tem `chapeu`, `titulo`, `apoio` (opcional), `narracao` e `cena`.

- `narracao`: números sempre por extenso.
- `cena.tipo`: um dos desenhos de `cenas.js`: documento, dias, queda, lupa, fluxo, troca, barras, anos, proporcao, marcos, risca, saldo, divergencia, poco, anuncios, linha, comparar. Também: pessoas, rede, ranking, funil, domino, perguntas, motor, engrenagens, peixes, aneis, contador, carros, esteira. Exemplos nos roteiros da Americanas, da OGX e da WEG.
- `cena.quando`: trechos exatos da narração. O desenho reage quando a voz chega neles.

## Regras

1. Todo número e data precisa de fonte conferida. Sem fonte, sai do roteiro.
2. Gráfico com valores usa a escala real. Sem valores, leva o aviso "ilustração".
3. Acusação só com atribuição ("segundo a empresa").
4. Cada vídeo tem um ângulo próprio e uma lição. O YouTube não monetiza conteúdo repetitivo feito em massa.
5. Nada é publicado sem aprovação do dono do canal.
6. Olhar a `folha.jpg` antes de entregar.

Voz: Piper `faber` (base CC0). Fonte: Archivo (licença OFL em `fontes/OFL.txt`).
