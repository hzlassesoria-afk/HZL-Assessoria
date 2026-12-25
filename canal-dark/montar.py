#!/usr/bin/env python3
"""Monta um video do canal a partir de videos/<nome>/roteiro.json, sem gastar creditos.

  python3 montar.py americanas
  python3 montar.py americanas 3 7   (refaz so as cenas 3 e 7, contando do zero; a narracao nova so vale nelas)

Voz: Piper (local). Imagem: animacoes proprias (cenas.js). Nada de terceiros.
Saida em saida/<nome>/: video.mp4 e folha.jpg (dois quadros por cena, para revisar).
Precisa de: pip install piper-tts, ffmpeg, node com playwright.
"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

AQUI = Path(__file__).resolve().parent
CACHE = AQUI / ".cache"
VOZ = "pt_BR-faber-medium.onnx"
URL_VOZ = "https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/faber/medium/"
PAUSA = 0.6
FPS = 30
PARALELO = max(1, min(4, os.cpu_count() or 1))


def rodar(cmd, **kw):
    r = subprocess.run([str(c) for c in cmd], capture_output=True, **kw)
    if r.returncode:
        erro = r.stderr if isinstance(r.stderr, str) else r.stderr.decode(errors="replace")
        raise RuntimeError(f"{cmd[0]} falhou ({r.returncode}): {erro[-800:]}")
    return r.stdout


def baixar(url, destino):
    if not destino.exists():
        destino.parent.mkdir(parents=True, exist_ok=True)
        parcial = destino.with_name(destino.name + ".parcial")
        rodar(["curl", "-fsSL", "--retry", "3", "--max-time", "300", "-o", parcial, url])
        parcial.rename(destino)
    return destino


def duracao(arq):
    return float(rodar(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq]))


def conferir(cenas):
    tipos = set(re.findall(r"^  (\w+)\(c, t", (AQUI / "cenas.js").read_text(), re.M))
    erros = []
    for i, c in enumerate(cenas):
        erros += [f"cena {i}: falta '{k}'" for k in ("chapeu", "titulo", "narracao", "cena") if not c.get(k)]
        if any(ch.isdigit() for ch in c.get("narracao", "")):
            erros.append(f"cena {i}: escreva os numeros da narracao por extenso")
        cena = c.get("cena", {})
        if cena.get("tipo") not in tipos:
            erros.append(f"cena {i}: tipo '{cena.get('tipo')}' nao existe em cenas.js ({', '.join(sorted(tipos))})")
        erros += [f"cena {i}: '{g}' nao esta na narracao" for g in cena.get("quando", []) if g not in c.get("narracao", "")]
    if erros:
        sys.exit("\n".join(erros))


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    nome = sys.argv[1]
    cenas = json.loads((AQUI / "videos" / nome / "roteiro.json").read_text())["cenas"]
    conferir(cenas)
    so = {int(a) for a in sys.argv[2:]}
    saida, tmp = AQUI / "saida" / nome, CACHE / "trabalho" / nome
    saida.mkdir(parents=True, exist_ok=True)
    tmp.mkdir(parents=True, exist_ok=True)
    antes = json.loads((tmp / "plano.json").read_text()) if so else []
    if so and [c["narracao"] for i, c in enumerate(cenas) if i not in so] != [c["narracao"] for i, c in enumerate(antes) if i not in so]:
        sys.exit("outras cenas mudaram: rode sem indicar cenas")
    if not so:
        for velho in tmp.iterdir():
            velho.unlink()
    voz = baixar(URL_VOZ + VOZ, CACHE / "voz" / VOZ)
    baixar(URL_VOZ + VOZ + ".json", CACHE / "voz" / (VOZ + ".json"))

    def narrar(i):
        wav, fala = tmp / f"{i:03}.wav", cenas[i]["narracao"]
        if not (so and antes[i]["narracao"] == fala):
            rodar([sys.executable, "-m", "piper", "-m", voz, "-f", wav], input=fala, text=True)
        d = duracao(wav)
        # o desenho reage quando a voz chega ao trecho em "quando" (posicao no texto ~ tempo)
        marcos = [round(d * fala.index(g) / len(fala), 2) for g in cenas[i]["cena"].get("quando", [])]
        return {**cenas[i], "dur": round((d + PAUSA) * FPS) / FPS, "marcos": marcos, "fazer": not so or i in so}

    with ThreadPoolExecutor(PARALELO) as ex:
        plano = list(ex.map(narrar, range(len(cenas))))
    (tmp / "plano.json").write_text(json.dumps(plano))
    rodar(["node", AQUI / "animar.js", tmp / "plano.json", tmp, PARALELO])

    def juntar(i):
        mudo, mp4, d = tmp / f"{i:03}-mudo.mp4", tmp / f"{i:03}.mp4", plano[i]["dur"]
        rodar(["ffmpeg", "-y", "-v", "error", "-i", mudo, "-i", tmp / f"{i:03}.wav", "-af", "apad", "-t", f"{d:.4f}",
               "-c:v", "copy", "-c:a", "aac", "-ar", "44100", "-ac", "2", mp4])
        for k, u in enumerate((0.45, 0.92)):
            rodar(["ffmpeg", "-y", "-v", "error", "-ss", f"{d * u:.2f}", "-i", mudo, "-frames:v", "1",
                   "-vf", "scale=640:-1", tmp / f"folha-{i * 2 + k:03}.jpg"])

    with ThreadPoolExecutor(PARALELO) as ex:
        list(ex.map(juntar, range(len(plano))))
    lista = tmp / "lista.txt"
    lista.write_text("".join(f"file '{tmp / f'{i:03}.mp4'}'\n" for i in range(len(plano))))
    video = saida / "video.mp4"
    rodar(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lista, "-c", "copy", "-movflags", "+faststart", video])
    rodar(["ffmpeg", "-y", "-v", "error", "-i", tmp / "folha-%03d.jpg", "-frames:v", "1",
           "-vf", f"tile=4x{-(-len(plano) // 2)}", saida / "folha.jpg"])
    real, esperado = duracao(video), sum(c["dur"] for c in plano)
    if abs(real - esperado) > 1:
        sys.exit(f"duracao errada: {real:.1f}s, esperado {esperado:.1f}s")
    print(f"pronto: {video} ({real / 60:.1f} min, {video.stat().st_size / 1e6:.0f} MB)")


if __name__ == "__main__":
    main()
