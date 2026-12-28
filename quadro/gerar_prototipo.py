"""Gera a página "Protótipo" do quadro: uma imagem por tela, lado a lado, com setas nomeadas pelos botões."""
import json, os, sys

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "q2")
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    os.remove(os.path.join(OUT, f))
PG, W = "p2", 560
n, els = 239, {}


def add(d):
    global n
    n += 1
    els["e%d" % n] = dict(page=PG, **d)
    return "e%d" % n


# nome, título, blob, altura em px da foto (largura 1860), x, linha
TELAS = [
 ("mapa", "Mapa", "35a835f2cfe1d7bb974454952d052133", 1478, 0, 0, "Tela do mapa do sistema, com o fluxo dos agentes"),
 ("cerebro", "Cérebro", "49818e4e04d335a02b8063509ebd7391", 1200, 720, 0, "Tela do cérebro, com os documentos em roda"),
 ("marca", "Marca", "c9aa924d1627db93315c91bf45772440", 1647, 1440, 0, "Tela da marca pessoal, em forma de parede"),
 ("planejamento", "Planejamento", "d802aa602b8be5ea7132094d962ec256", 1919, 2160, 0, "Tela do calendário de janeiro com a prévia do roteiro"),
 ("producao", "Produção", "7036bbc9b1cda72cb98eb5dbbd727213", 2642, 2880, 0, "Tela do estúdio de produção"),
 ("aquisicao", "Aquisição", "1b92fca6cd2b0062f68399503e615272", 2532, 4320, 0, "Tela de aquisição, com gasto, funil e anúncios"),
 ("documento", "Documento aberto", "61250985f80a7f4610f798162d7ab25b", 1200, 720, 1, "Tela de um documento aberto: termo de clone"),
 ("roteiro", "Roteiro aberto", "6a73f0862b2509231293533cfbc15ad1", 1200, 2160, 1, "Tela de um roteiro aberto com os ganchos extras"),
 ("aprovacao", "Peça em aprovação", "4568c0c836b98ed328f2fc645cf15cbb", 1200, 2880, 1, "Tela de uma peça esperando aprovação"),
 ("clone", "Treino do clone", "18eafa263520953c19bbc8af6aeb1931", 1524, 3600, 1, "Tela do treino do clone"),
 ("lead", "Ficha do lead", "baf0403d01741ddb8eaaead9c94c28c7", 1200, 4320, 1, "Tela da ficha de um lead"),
 ("leitura", "Leitura de sexta", "3b4eea7cfde9122a36cf0034c919dc29", 1200, 5040, 1, "Tela da leitura de sexta"),
]
Y = [0, 1040]

add({"type": "text", "x": 0, "y": -400, "text": "Protótipo do Sistema HZL", "size": "huge"})
add({"type": "text", "x": 0, "y": -255, "wrap": 1700, "size": "large",
     "text": "As 12 telas do sistema. Em cima, as 6 do menu; embaixo, as telas que abrem a partir delas. Cada seta leva o nome do botão. O menu lateral leva a qualquer uma das 6 telas de cima."})
add({"type": "link", "x": 1800, "y": -235, "href": "https://claude.ai/artifact/GbmAL1dZZxvbmrrTD8b7j9"})
add({"type": "text", "x": 1800, "y": -165, "wrap": 320, "text": "Abra para clicar nas telas de verdade"})

ids = {}
for nome, titulo, blob, hpx, x, linha, alt in TELAS:
    h = round(hpx * W / 1860)
    add({"type": "text", "x": x, "y": Y[linha] - 62, "text": titulo, "size": "large"})
    ids[nome] = add({"type": "image", "x": x, "y": Y[linha], "w": W, "h": h, "alt": alt, "src": "/_blob/" + blob})


def seta(a, b, fs, ts, label, ida_e_volta=False):
    d = {"type": "arrow", "from": ids[a], "to": ids[b], "fromSide": fs, "toSide": ts, "label": label}
    if ida_e_volta:
        d["head"] = "both"
    add(d)


for a, b, l in [("mapa", "cerebro", "Cérebro"), ("cerebro", "marca", "Marca"), ("marca", "planejamento", "Planejamento"),
                ("planejamento", "producao", "Produção"), ("producao", "aquisicao", "Aquisição")]:
    seta(a, b, "right", "left", l)
seta("cerebro", "documento", "bottom", "top", "Abrir documento", True)
seta("planejamento", "roteiro", "bottom", "top", "Abrir roteiro", True)
seta("producao", "aprovacao", "bottom", "top", "Revisar peça", True)
seta("producao", "clone", "bottom", "top", "Treinar o clone", True)
seta("aquisicao", "lead", "bottom", "top", "Ver ficha do lead", True)
seta("aquisicao", "leitura", "bottom", "top", "Abrir leitura de sexta", True)
seta("roteiro", "aprovacao", "right", "left", "Enviar para produção")
add({"type": "text", "x": 2880, "y": Y[1] + 361 + 24, "wrap": 560, "text": "Aprovar e agendar volta à Produção. Pedir mudança volta ao roteiro."})
add({"type": "text", "x": 5040, "y": Y[1] + 361 + 24, "wrap": 560, "text": "Levar a mudança ao calendário volta ao Planejamento."})

for i, d in els.items():
    json.dump(d, open(os.path.join(OUT, i + ".json"), "w", encoding="utf-8"), ensure_ascii=False)
meta = json.load(open(sys.argv[1], encoding="utf-8"))
meta["order"] = [i for i in meta["order"] if i not in els] + list(els)
json.dump(meta, open(os.path.join(OUT, "meta.json"), "w", encoding="utf-8"), ensure_ascii=False)
json.dump({"pages": {"p1": {"name": "Passo a passo", "at": 1, "parent": None}, "p2": {"name": "Protótipo", "at": 2, "parent": None}}},
          open(os.path.join(OUT, "pages.json"), "w", encoding="utf-8"), ensure_ascii=False)
print(len(els), "pecas:", list(els)[0], "a", list(els)[-1], "| ordem:", len(meta["order"]))
