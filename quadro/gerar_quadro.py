"""Gera os elementos do quadro "Sistema HZL, passo a passo".

Formato igual ao do quadro do método da Tay: por etapa, um bloco azul (nome),
um cinza (como fazer), um verde (o que sai) e um de contorno (exemplo prático).
Cada elemento vira um arquivo JSON em quadro/q/, para gravar no quadro.
"""
import json, os, re, textwrap

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "q")
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    os.remove(os.path.join(OUT, f))

W, PASSO, X0 = 240, 304, 40
els, order_back, order_front = {}, [], []
n = 0


def add(data, back=False):
    global n
    n += 1
    i = "e%d" % n
    els[i] = data
    (order_back if back else order_front).append(i)
    return i


def linhas(texto, cols=23):
    """Linhas que o texto ocupa numa caixa de 240 de largura."""
    limpo = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", texto).replace("**", "")
    total = 0
    for l in limpo.split("\n"):
        c = cols - 2 if l.startswith("- ") else cols
        total += max(1, len(textwrap.wrap(l, c)))
    return total


def altura(texto):
    return linhas(texto) * 22 + 30


def bloco(x, y, h, texto, cor=None, w=W, esq=True, kind="rounded", oco=False):
    d = {"type": "shape", "kind": kind, "x": x, "y": y, "w": w, "h": h, "size": "body", "text": texto}
    if oco:
        d.update(hollow=True, stroke="ink")
    else:
        d["color"] = cor
    if esq:
        d["textAlign"] = "left"
    return add(d)


def seta(a, b, fs="right", ts="left", label=None):
    d = {"type": "arrow", "from": a, "to": b, "fromSide": fs, "toSide": ts}
    if label:
        d["label"] = label
    return add(d)


# (etapa, [como fazer], o que sai, exemplo)
FASES = [
 ("Planejamento · 1. Cérebro da empresa", "Os documentos que todo agente lê antes de trabalhar", [
  ("1.1 Escreva as três políticas",
   ["Marketing: posicionamento, tom e o que nunca se publica", "Comercial: cliente ideal, preço e etapas da venda", "Atendimento: canais, prazos e reuniões", "Uma página cada, em texto simples"],
   "Três políticas de uma página",
   "**Referência:** no Studio, o Brand Brain guarda histórias, metas e frases, e a I.A. consulta antes de escrever.\n**Henry:** comercial: 2 clientes de R$ 40 mil, 6 meses, médicos de transplante capilar."),
  ("1.2 Monte os contratos",
   ["Proposta: escopo, entregas por mês e valor", "Contrato de prestação de serviços", "Termo de clone: rosto, voz, prazo, revogação e exclusão", "Acordo de tratamento de dados", "Advogado revisa antes de assinar"],
   "Pasta de contratos",
   "**Pesquisa:** rosto e voz são dados sensíveis; o termo de clone fica separado da autorização comum de imagem.\n**Henry:** o primeiro termo é o seu, para o piloto."),
  ("1.3 Liste o que é proibido dizer",
   ["Promessa ou garantia de resultado", "Diagnóstico ou orientação individual", "Antes e depois fora das regras", "Frases que soam como robô", "Uma lista por nicho"],
   "Lista que o revisor aplica",
   "**Referência:** uma lista de frases banidas impede o roteiro de soar como robô.\n**Henry:** para médicos, as regras do conselho de medicina valem também para conteúdo feito com I.A."),
  ("1.4 Prepare a entrada do cliente",
   ["Briefing: cenário atual e desejado", "Lista de acessos: contas de anúncio e perfis", "Primeiros 30 dias, semana a semana", "Registro de aprovação por peça"],
   "Roteiro de entrada em 30 dias",
   "**Método:** diagnóstico de 30 dias antes da operação de 6 meses.\n**Henry:** o médico aprova cada peça, e isso fica registrado com data."),
 ], "Um agente responde só com estes documentos?", "**Não:** volte à 1.1 e complete", "**Sim:** siga para a 2.1"),

 ("Planejamento · 2. Marca pessoal", "O setup de cada cliente, pelo método do quadro da Tay", [
  ("2.1 Faça o diagnóstico",
   ["Você: forças e a fraqueza reescrita", "Quem compra: dores e palavras exatas", "Mercado: o que todos falam e calam", "Mundo: a tensão da época"],
   "Espaço livre para a marca",
   "**Tay:** usa nerd, esquisita e curiosa para falar de si.\n**Henry:** “não larga o problema” virou “obcecado”. O médico perde paciente por preço e teme virar espetáculo."),
  ("2.2 Defina a estratégia",
   ["Promessa em uma frase", "Marca de duas palavras", "Até 3 atributos", "Inimigo e símbolo"],
   "Ficha da estratégia",
   "**Tay:** Polímata Especialista.\n**Henry:** Desbravador Obcecado. Clínicas que o paciente escolhe mesmo quando existe uma mais barata. Símbolo: o caderno de duas colunas."),
  ("2.3 Monte a identidade",
   ["Arquétipos", "Roupa: uniforme de 1 ou 2 looks", "Cenário, luz e edição", "Voz: tom, ritmo e bordão"],
   "Guia visual e de voz",
   "**Tay:** cada perfil dela tem o seu cenário.\n**Henry:** sobrecamisa marinho e camiseta cru; mesa de madeira, luz lateral e um ponto âmbar; “E por que ele escolheu você?”"),
  ("2.4 Escreva o guia para a I.A.",
   ["10 a 20 textos ou falas reais da pessoa", "Exemplos na voz e fora da voz", "5 palavras que sempre usa", "1 frase que jamais diria", "Dicionário de pronúncia"],
   "Cérebro da marca, legível pela I.A.",
   "**Referência:** o Studio guarda as frases exatas que ela fala na câmera.\n**Henry:** tom baixo e direto. Termos de transplante capilar entram no dicionário de pronúncia."),
 ], "Reconhecem a pessoa sem ver o nome?", "**Não:** volte à 2.3 e ajuste", "**Sim:** siga para a 3.1"),

 ("Planejamento · 3. Planejamento do mês", "Da linha editorial aos roteiros prontos", [
  ("3.1 Crie a linha editorial",
   ["Até 3 linhas", "Cada linha prova um atributo", "Nome próprio e dia fixo", "Um formato por linha no começo"],
   "Linhas com nome e dia",
   "**Tay:** bastidor, educativo e mercado.\n**Henry:** terça, A segunda coluna (autoridade). Quinta, Voltei ao número (confiança)."),
  ("3.2 Monte o calendário",
   ["Mínimo de 4 semanas", "Reels, carrossel e Stories no mesmo mês", "Leitura dos números toda sexta", "Só o volume que cabe nas horas"],
   "Mês inteiro em uma página",
   "**Referência:** no Studio, cada vídeo, roteiro e teste de gancho aparece no dia.\n**Henry:** janeiro de 2027: Reels de 05/01 a 28/01 e carrossel em 08/01."),
  ("3.3 Ache os temas",
   ["Estude 5 contas: 2 do seu tamanho, 2 maiores e 1 de outro nicho", "Pegue os posts muito acima da média delas", "Guarde a estrutura e troque a história", "Some as dúvidas reais do direct"],
   "Banco de temas com motivo",
   "**Referência:** é assim que o Claude acha as ideias de vídeo dela.\n**Henry:** 52 textos de anunciantes lidos viraram o Reel 4."),
  ("3.4 Preencha o modelo de roteiro",
   ["Gancho visual, falado e escrito", "Conflito e jeito errado", "Virada e jeito certo", "Moral e um pedido só"],
   "Modelo único de roteiro",
   "**Referência:** gancho, história e final, cada um conferido.\n**Henry:** gancho: “52 anunciantes. Só 2 contam isso.” Pedido: comente LEITURA."),
  ("3.5 Escreva os roteiros do mês",
   ["Um roteiro por data do calendário", "3 ganchos extras por vídeo", "Leia em voz alta", "Marque quem grava: você ou o clone"],
   "Roteiros prontos para gravar",
   "**Referência:** 78 roteiros salvos; é abrir um e gravar.\n**Henry:** 8 Reels em janeiro, 4 de cada linha."),
  ("3.6 Planeje Stories e carrosséis",
   ["Stories: atenção, interesse, desejo e ação", "10 a 15 minutos por dia", "Carrossel: capa, história, identificação e pedido", "O melhor Reel vira carrossel"],
   "Stories e carrosséis do mês",
   "**Vinci:** pergunta, exemplos e “inscreva-se”.\n**Henry:** enquete: seu perfil diz quem opera? O melhor Reel de janeiro vira carrossel em fevereiro."),
 ], "O mês cabe nas suas horas?", "**Não:** volte à 3.2 e corte volume", "**Sim:** siga para a 4.1"),

 ("Execução · 4. Clone e estúdio", "Preparar uma vez, usar o mês inteiro", [
  ("4.1 Grave o material de treino",
   ["Vídeo de 2 a 5 minutos, fala natural", "Rosto bem iluminado, um vídeo por look", "Vídeo de consentimento", "Áudio limpo de 30 minutos ou mais"],
   "Arquivos de treino guardados",
   "**Pesquisa:** a ferramenta aceita menos, mas 2 a 5 minutos dão resultado melhor. Luz mista e fundo com movimento estragam o close.\n**Henry:** grave na mesa de madeira."),
  ("4.2 Treine voz e avatar",
   ["Suba os vídeos na ferramenta de avatar", "Treine a voz à parte, se precisar", "Teste frases com termos técnicos", "Corrija a pronúncia"],
   "Clone que fala",
   "**Pesquisa:** não achei teste independente do sotaque brasileiro; teste com ouvinte daqui antes de publicar.\n**Henry:** frase de teste: “E por que ele escolheu você?”"),
  ("4.3 Defina looks e cenário",
   ["1 ou 2 looks, iguais aos da marca", "Cenário, luz e enquadramento fixos", "Confira mãos, dentes e bordas da roupa"],
   "Looks e cenário do clone",
   "**Pesquisa:** looks gerados pela I.A. precisam de inspeção.\n**Henry:** sobrecamisa marinho com camiseta cru; oxford azul-clara para visitas."),
  ("4.4 Salve os estilos de edição",
   ["Escolha vídeos de referência", "Defina legenda, cortes, capa e trilha", "Um estilo por formato", "Trilha liberada para uso comercial"],
   "Estilos de edição salvos",
   "**Referência:** 8 estilos salvos, de vídeo falado a tela verde; ela escolhe um e o Claude edita igual.\n**Henry:** comece com um só, o da linha A segunda coluna."),
  ("4.5 Decida: clone ou você",
   ["Você: história, objeção, oferta e caso", "Clone: educativo e variações de gancho", "Clone sempre com o rótulo de I.A.", "Roteiro do clone aprovado antes"],
   "Regra escrita no cérebro",
   "**Pesquisa:** o avatar empata ao informar; a pessoa real ganha em confiança e em compra cara. Estudos pequenos.\n**Henry:** o médico decide R$ 40 mil: os vídeos de venda são seus."),
  ("4.6 Teste o reconhecimento",
   ["Mostre 1 vídeo do clone a 3 pessoas", "Pergunte: parece ele de verdade?", "Compare com um vídeo seu, no mesmo roteiro"],
   "Clone aprovado ou de volta ao treino",
   "**Método:** reconhecem você sem ver o nome?\n**Henry:** em janeiro, compare os Reels gravados por você com os do clone."),
 ], "Parece você de verdade?", "**Não:** volte à 4.1 e regrave", "**Sim:** siga para a 5.1"),

 ("Execução · 5. Produção e publicação", "Toda semana, do roteiro ao post no ar", [
  ("5.1 Grave em bloco",
   ["Até 3 horas por semana", "Os roteiros da semana de uma vez", "Mesmo look e cenário", "O clone gera as variações"],
   "Gravações da semana",
   "**Tay:** separa um dia da semana para gravar.\n**Henry:** grave os dois Reels no mesmo bloco."),
  ("5.2 Deixe a I.A. editar",
   ["Corta as tomadas ruins", "Põe legendas, textos e imagens", "Compara com o seu melhor vídeo", "Você revisa o corte final"],
   "Vídeo editado em minutos",
   "**Referência:** a edição nova é posta ao lado do melhor vídeo: fonte, cortes, som e tempo.\n**Pesquisa:** a I.A. ainda erra o ponto de corte; por isso a revisão é sua."),
  ("5.3 Crie 3 ganchos extras",
   ["Mesmo vídeo, começo diferente", "Publique como teste para quem não segue", "Espere pelo menos 3 dias", "O gancho vencedor vira padrão"],
   "4 versões de cada vídeo",
   "**Referência:** 4 vezes mais chance: 3 versões extras de cada vídeo.\n**Vinci:** em 09/12 o mesmo caso saiu 4 vezes em 9 minutos."),
  ("5.4 Gere a capa",
   ["A I.A. escolhe os melhores quadros", "Aplica cores e fontes da marca", "Segue as capas que você salvou"],
   "Capa no padrão da marca",
   "**Referência:** gerador de capas que lê o vídeo, o kit da marca e as inspirações salvas.\n**Henry:** marinho, cru e âmbar."),
  ("5.5 Passe pelo revisor",
   ["Soa como a pessoa?", "Tem frase ou alegação proibida?", "Fatos e números são reais?", "Rótulo de I.A. marcado?"],
   "Peça liberada ou devolvida",
   "**Pesquisa:** desde 02/12/2026, vídeo realista de I.A. sem rótulo perde alcance no Instagram, segundo a imprensa.\n**Henry:** antes de postar: fatos reais e um pedido só."),
  ("5.6 Aprove e agende",
   ["Você vê cada peça antes de sair", "A aprovação fica registrada", "Agende no dia do calendário", "Palavra-chave na legenda"],
   "Post agendado",
   "**Referência:** fila com o estado de cada vídeo: aprovado, pedir mudança ou postado.\n**Henry:** Reel 1 em 05/01/2027."),
 ], "Passou no revisor e na sua aprovação?", "**Não:** volte à 5.2 e corrija", "**Sim:** siga para a 6.1"),

 ("Análise · 6. Aquisição e análise", "Do anúncio ao contrato, etapa por etapa", [
  ("6.1 Padronize os links",
   ["Um nome para cada campanha e anúncio", "Todo link leva a origem", "A página grava de qual anúncio veio", "Definido antes do primeiro anúncio"],
   "Origem em cada lead",
   "**Tay:** o link da bio leva a origem: instagram, tay, aquisição, bio.\n**Painel de referência:** cada anúncio tem um código, como AD15_ASSUNTO."),
  ("6.2 Ligue os anúncios ao painel",
   ["Quanto saiu hoje, por anúncio", "Prévia de cada anúncio rodando", "Para qual página cada um leva", "Meta, Google e YouTube (a confirmar)"],
   "Gasto e prévias em uma tela",
   "**Painel de referência:** “Saindo agora”, por minuto e por hora.\n**Pesquisa:** o gasto da Meta atualiza a cada 15 minutos, mais ou menos; ao vivo de verdade, só o seu site."),
  ("6.3 Rastreie cada etapa",
   ["Viu, abriu o perfil e comentou", "Conversa no direct", "Conversa de 15 minutos", "Diagnóstico e contrato", "Um número por etapa"],
   "Funil com o ponto de perda",
   "**Painel de referência:** 21 viram a oferta, 3 chegaram ao pagamento.\n**Henry:** Reel, LEITURA, direct, conversa de 15 minutos e diagnóstico."),
  ("6.4 Converse",
   ["Quem comenta a palavra recebe a resposta", "Classifique pela interação", "Leve ao próximo passo", "Aborde direto a sua lista", "O robô registra e avisa; quem conversa é você"],
   "Conversas de venda",
   "**Referência:** robôs respondem a DM, registram no CRM e avisam quando dá certo.\n**Henry:** comente LEITURA; comece pelos 10 médicos da sua lista de capilar."),
  ("6.5 Faça a leitura de sexta",
   ["Melhor post e por quê", "Pior post e por quê", "Uma mudança para a semana seguinte", "30 minutos"],
   "Próximo teste",
   "**Referência:** os maiores Reels e os fracassos lado a lado, com o próximo passo embaixo.\n**Henry:** na sexta, melhor Reel, pior Reel e uma mudança."),
  ("6.6 Decida depois de 4 repetições",
   ["Acima da mediana: ganha espaço", "Parecido: mude uma parte", "Abaixo: sai", "Poucas views, mas traz conversa: fica", "Só então pague para ampliar"],
   "O que fica, muda ou sai",
   "**Vinci:** repetiu “gancho ruim, ok e excelente” 5 vezes em dezembro.\n**Henry:** 4 testes de cada formato, de 05/01 a 28/01/2027."),
 ], "O formato trouxe conversa com médico?", "**Não:** volte à 3.3 e ache outro tema", "**Sim:** escale e volte à 3.2 para o mês seguinte"),
]

PREVIAS = {
    "p11": ("/_blob/f02d4cab513d3831b55d8086ff2c8b18", "Três políticas, uma página cada"),
    "p12": ("/_blob/481ce5d40db2137bfde1e1dcdf81dd6d", "Pasta com os quatro contratos"),
    "p13": ("/_blob/79abe13f9c5ddd9b61a2655ab3f44dec", "Lista do que é proibido dizer"),
    "p14": ("/_blob/3e9b749d5eb6f7f8aec30a0e9d1e38bf", "Entrada do cliente em quatro semanas"),
    "p21": ("/_blob/1052fe5cd0a760a9de357670a6a0ec1c", "As quatro leituras do diagnóstico"),
    "p22": ("/_blob/870425278751736033c7c40df47b2d68", "Ficha da estratégia: Desbravador Obcecado"),
    "p23": ("/_blob/5751fab1a1a9be4ab9564ecc21aa7638", "Paleta, uniforme e cenário da marca"),
    "p24": ("/_blob/17fc75ab07b6c2053d6dade3cc1fc868", "Frase na voz e frase fora da voz"),
    "p31": ("/_blob/7e0911bbdf8fe0dc4c99fd734b839395", "As linhas editoriais e seus dias"),
    "p32": ("/_blob/5a37aae724526f3a07d2cd83ab3e4a09", "Calendário de janeiro de 2027"),
    "p33": ("/_blob/7305fdf8bdbeabc01944bb8bebbba720", "Cinco contas e o post fora da curva"),
    "p34": ("/_blob/2636bcff38f6d7c85c57a9ca466484e0", "Modelo de roteiro em cinco partes"),
    "p35": ("/_blob/7693348fc0c91bd1158f06066d13e3ce", "Oito roteiros prontos para gravar"),
    "p36": ("/_blob/62ef79bd51d0795bc98ce8368af412af", "Sequência de Stories e carrossel"),
    "p41": ("/_blob/871243d931c87450a4fcf6d6dd642d00", "Material de treino do clone"),
    "p42": ("/_blob/4024865d85785124f2ca1e572d0ad495", "Treino de voz e conferência de pronúncia"),
    "p43": ("/_blob/10bfcbcb7fe3beae5f660a93cdcf9637", "Looks e cenário do clone"),
    "p44": ("/_blob/8de308cef0c5ee02ffe9d06976f3fc32", "Estilo de edição em quatro faixas"),
    "p45": ("/_blob/d0a3849708e536dc1de222be491b7380", "Vídeo gravado por você e vídeo do clone"),
    "p46": ("/_blob/5c66ad928b7120223b27ad66ac993fa0", "Teste de reconhecimento com três pessoas"),
    "p51": ("/_blob/e83ec1746c2081e6628de9bc14390c03", "Semana com um bloco de gravação"),
    "p52": ("/_blob/d9a9880b320dcc58036152422997db48", "Vídeo bruto e vídeo editado com legenda"),
    "p53": ("/_blob/8b869a17041d57c6ca884daf2217b75b", "Quatro versões do mesmo vídeo"),
    "p54": ("/_blob/f3e62b0bc006b5d24cb54507549f020b", "Três opções de capa nas cores da marca"),
    "p55": ("/_blob/e14417e80e640d59aa276defd92efeb3", "Lista de conferência do revisor"),
    "p56": ("/_blob/4835203ed87b3e0b5699dc21b1a4d908", "Fila de peças até o aprovado"),
    "p61": ("/_blob/3f82d2be611d198f70f71a07e7e3254a", "Link com origem, campanha e anúncio"),
    "p62": ("/_blob/2211e1155afed492364c5ecbc21062ef", "Gasto do dia e prévias dos anúncios"),
    "p63": ("/_blob/c09d7a3c589884cca78c2ffc1ad3be4b", "Funil por etapa com números de exemplo"),
    "p64": ("/_blob/bc75f5d9cf44a46a0efc4bae6a68bf0d", "Conversa no direct a partir de LEITURA"),
    "p65": ("/_blob/ed0cf81ea7e66a3fb26bcda5d6ede2ce", "Leitura de sexta: melhor, pior e uma mudança"),
    "p66": ("/_blob/26f41801d5c967682417e6674e105a06", "Formato acima e abaixo da mediana"),
}
imagens = []

# Topo
add({"type": "text", "x": 0, "y": -330, "text": "Sistema HZL, passo a passo", "size": "huge"})
add({"type": "text", "x": 0, "y": -185, "wrap": 1500, "size": "large",
     "text": "Seis fases em três etapas: planejamento (1 a 3), execução (4 e 5) e análise (6). Você grava e aprova; os agentes fazem o resto. Serve para qualquer nicho: mudam só a fase 2 e a lista do que é proibido dizer. Meta: 2 clientes de R$ 40 mil."})
bloco(1620, -185, 76, "**Etapa**", "blue", esq=False)
bloco(1884, -185, 76, "Como fazer", "gray", esq=False)
bloco(2148, -185, 76, "O que sai da etapa", "green", esq=False)
bloco(2412, -185, 76, "Decisão: pode avançar?", "yellow", esq=False)
bloco(1620, -95, 76, "**Exemplos práticos**\nDe quem já faz, da pesquisa e do seu caso", w=504, esq=False, oco=True)
add({"type": "link", "x": 2148, "y": -85, "href": "https://claude.ai/artifact/GbmAL1dZZxvbmrrTD8b7j9"})

y = 20
for titulo, sub, etapas, pergunta, nao, sim in FASES:
    add({"type": "text", "x": 0, "y": y, "text": titulo, "size": "title"})
    c = y + 115
    h_como = max(altura("\n".join("- " + b for b in e[1])) for e in etapas)
    h_ex = max(altura(e[3]) for e in etapas)
    y_como, y_sai = c + 215, c + 215 + h_como + 20
    y_ex = y_sai + 100
    y_img = y_ex + h_ex + 20
    h_c = (y_img + 150 + 40) - c
    add({"type": "container", "x": 0, "y": c, "w": 2480, "h": h_c, "text": sub}, back=True)
    ant = None
    for i, (nome, como, sai, ex) in enumerate(etapas):
        x = X0 + PASSO * i
        cab = bloco(x, c + 105, 90, "**%s**" % nome, "blue", esq=False)
        bloco(x, y_como, h_como, "\n".join("- " + b for b in como), "gray")
        bloco(x, y_sai, 80, sai, "green", esq=False)
        bloco(x, y_ex, h_ex, ex, oco=True)
        src, alt = PREVIAS["p" + nome[:3].replace(".", "")]
        imagens.append({"type": "image", "x": x, "y": y_img, "w": 240, "h": 150, "alt": alt, "src": src})
        if ant:
            seta(ant, cab)
        ant = cab
    xd = X0 + PASSO * len(etapas)
    dec = bloco(xd, c + 55, 190, pergunta, "yellow", w=250, esq=False, kind="diamond")
    seta(ant, dec)
    b_nao = bloco(xd, c + 285, 100, nao, "gray", w=250, esq=False)
    bloco(xd, c + 405, 100, sim, "gray", w=250, esq=False)
    seta(dec, b_nao, "bottom", "top")
    if titulo.startswith("Planejamento · 2"):
        add({"type": "text", "x": X0 + PASSO * 5 + 60, "y": c + 105, "wrap": 300, "text": "O método completo, etapa por etapa, está no quadro da Tay"})
        add({"type": "link", "x": X0 + PASSO * 5 + 60, "y": c + 175, "href": "https://claude.ai/artifact/FD4hep5mauBDYj8eTDzpuW", "kind": "whiteboard"})
    y = c + h_c + 85

add({"type": "text", "x": 0, "y": y, "wrap": 2400,
     "text": "De onde veio. Tay, Vinci, Método e Henry: o quadro do método da Tay. Referência e Painel de referência: os vídeos que o Henry salvou, vistos por imagens e legendas, sem o áudio. Pesquisa: busca na web em 28/12/2026, em parte por fontes secundárias. A divisão em fases, as perguntas nos losangos e as etapas 1.1 a 1.4, 2.4, 4.5 e 4.6 são sugestão minha. O rastreio em Google e YouTube veio da chamada de voz e está a confirmar. Contratos precisam de revisão de advogado."})

for d in imagens:
    add(d)

for i, d in els.items():
    with open(os.path.join(OUT, i + ".json"), "w", encoding="utf-8") as f:
        json.dump(d, f, ensure_ascii=False)
with open(os.path.join(OUT, "meta.json"), "w", encoding="utf-8") as f:
    json.dump({"v": 1, "title": "Sistema HZL, passo a passo", "order": order_back + order_front}, f, ensure_ascii=False)
print("elementos:", len(els), "| altura total:", y)
