"""Gera a página "Protótipo" (p3) do quadro: esboços em cinza, uma faixa por jornada, setas com o nome do botão."""
import json, os

AQUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(AQUI, "q3")
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    os.remove(os.path.join(OUT, f))
PG, W, H, PX, PY = "p3", 480, 300, 660, 560
BLOBS = dict(zip("0 A1 A2 A3 A4 A5 B1 B2 B3 B4 B5 C1 C2 C3 C4 C5 D1 D2 D3 E1 E2 E3 E4 E5".split(), """f5062768bee691ad13756c530215a79a 111750ecbe38bf105bc4d0924ce912ea 33b5004b7dcf1213453e4fe0413737e5 7397ff90fe5ba55ba0b821d4b07c7602
4668c5ec1cda84bed0760f4bd8ecd2ed 626dc2edff56d010e724c6e27e3786a3 b977795b0fb5e28a96032b495fab69ca eb455729da6682345c83041375b113ad
c9ce3f3fc03f9f7100deb1b1937e5eac 81c2682bdde551af3ac666719f50f02c e1213a733567d2f2a402a0ffe25b2e1a e3104388aa6687235185269786faa1ca
841c50dff71e7640cba730d617dcd42b 7f2678328d3daa99c16cb4569702135b 31cd397f822c16d9880dd64702f60722 90a6cead92493890e17013bc2c5da5e2
f4e13ca316e05fea50f4f7924dfffd7e 489dde2c058a60e9f892c81f9a3bab75 72068a07426bbb3616103151e3185a5b 0d0cbaefe500c9809d2c53802a9d7bd3
911535c490350cff634b806954ac64c0 e2073916cdfffee7b016ce33a677964b 96f01cd2d3d455603bb26de990d04bf4 2549c640e883fcbc73e9bd155fc89745""".split()))
FAIXAS = [("Início", ["0"]), ("A. Montar a marca de um cliente", ["A1", "A2", "A3", "A4", "A5"]),
          ("B. Planejar o mês", ["B1", "B2", "B3", "B4", "B5"]), ("C. Produzir", ["C1", "C2", "C3", "C4", "C5"]),
          ("D. Aprovar e publicar", ["D1", "D2", "D3"]), ("E. Do anúncio ao contrato", ["E1", "E2", "E3", "E4", "E5"])]
NUM = "①②③④⑤⑥"
telas = {t["id"]: t for t in json.load(open(os.path.join(AQUI, "telas.json"), encoding="utf-8"))}
pos = {t: (c * PX, r * PY) for r, (_, ts) in enumerate(FAIXAS) for c, t in enumerate(ts)}
n, els = 281, {}


def add(d):
    global n
    n += 1
    els["e%d" % n] = dict(page=PG, **d)
    return "e%d" % n


add({"type": "text", "x": 0, "y": -430, "text": "Protótipo do Sistema HZL: esboço das telas", "size": "huge"})
add({"type": "text", "x": 0, "y": -285, "wrap": 1900, "size": "large",
     "text": "24 telas de computador, em cinza. Cada faixa é uma jornada, da esquerda para a direita. Cada seta leva o número e o nome do botão que abre a tela seguinte. Aqui se decide quais telas existem e para onde cada botão leva; o visual vem depois."})
ids = {}
for r, (nome, ts) in enumerate(FAIXAS):
    add({"type": "text", "x": -470, "y": r * PY + 110, "wrap": 400, "text": nome, "size": "large"})
    for t in ts:
        x, y = pos[t]
        add({"type": "text", "x": x, "y": y - 40, "text": "**%s** · %s" % (t, telas[t]["t"])})
        ids[t] = add({"type": "image", "x": x, "y": y, "w": W, "h": H, "alt": "Esboço da tela %s: %s" % (t, telas[t]["t"]), "src": "/_blob/" + BLOBS[t]})

notas = {}
for t, info in telas.items():
    for b in info["b"]:
        a, rot = b["to"], "%s %s" % (NUM[b["n"] - 1], b["l"])
        (xa, ya), (xb, yb) = pos[t], pos[a]
        d = {"type": "arrow", "from": ids[t], "to": ids[a], "label": rot}
        if ya == yb and xb - xa == PX:                      # tela seguinte na mesma faixa
            d.update(fromSide="right", toSide="left")
        elif ya == yb and xb - xa == 2 * PX:                # pula uma tela: passa por cima
            d["bends"] = ["v", -250]
        elif yb - ya == PY and (t, a) in [("0", "A1"), ("A5", "B1"), ("B4", "C1"), ("C5", "D1"), ("D3", "E2")]:
            if xa == xb:
                d.update(fromSide="bottom", toSide="top")
            else:
                d["bends"] = ["v", 400]                     # desce pelo corredor entre as faixas
        else:                                               # retorno ou salto longe: vira nota
            notas.setdefault(t, []).append("%s → %s" % (rot, a))
            continue
        add(d)
for t, linhas in notas.items():
    x, y = pos[t]
    add({"type": "text", "x": x, "y": y + H + 14, "wrap": W, "size": "small", "text": "Leva a outra faixa: " + " · ".join(linhas)})

for i, d in els.items():
    json.dump(d, open(os.path.join(OUT, i + ".json"), "w", encoding="utf-8"), ensure_ascii=False)
meta = json.load(open(os.path.join(AQUI, "..", "quadro", "q2", "meta.json"), encoding="utf-8"))
meta["order"] = [i for i in meta["order"] if i not in els] + list(els)
json.dump(meta, open(os.path.join(OUT, "meta.json"), "w", encoding="utf-8"), ensure_ascii=False)
json.dump({"pages": {"p1": {"name": "Passo a passo", "at": 1, "parent": None}, "p3": {"name": "Protótipo", "at": 2, "parent": None},
                     "p2": {"name": "Protótipo, versão anterior", "at": 3, "parent": None}}},
          open(os.path.join(OUT, "pages.json"), "w", encoding="utf-8"), ensure_ascii=False)
tipos = {}
for d in els.values():
    tipos[d["type"]] = tipos.get(d["type"], 0) + 1
print(len(els), "pecas", list(els)[0], "a", list(els)[-1], tipos, "| notas em:", list(notas), "| ordem:", len(meta["order"]))
