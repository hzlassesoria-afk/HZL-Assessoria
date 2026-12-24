#!/usr/bin/env python3
"""Monta um video do canal a partir de videos/<nome>/roteiro.json, sem gastar creditos.

  python3 montar.py americanas                  # B-roll do Pexels (licenca comercial)
  python3 montar.py americanas --clipes PASTA   # so para teste: usa os .mp4 da pasta

Saida em saida/<nome>/: video.mp4, folha.jpg (um quadro por cena), creditos.json
e creditos.txt (linha para colar na descricao do YouTube).
"""
import argparse, json, os, subprocess, sys, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

AQUI = Path(__file__).resolve().parent
CACHE = AQUI / ".cache"
VOZ = "pt_BR-faber-medium.onnx"
URL_VOZ = "https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/faber/medium/"
PAUSA = 0.6
PARALELO = max(1, min(4, (os.cpu_count() or 2) // 2))


def rodar(cmd, **kw):
    r = subprocess.run([str(c) for c in cmd], capture_output=True, **kw)
    if r.returncode:
        erro = r.stderr if isinstance(r.stderr, str) else r.stderr.decode(errors="replace")
        raise RuntimeError(f"{cmd[0]} falhou ({r.returncode}): {erro[-800:]}")
    return r.stdout


def baixar(url, destino, *extra):
    if destino.exists():
        return destino
    destino.parent.mkdir(parents=True, exist_ok=True)
    parcial = destino.with_name(destino.name + ".parcial")
    rodar(["curl", "-fsSL", "--retry", "3", "--max-time", "300", *extra, "-o", parcial, url])
    parcial.rename(destino)
    return destino


def duracao(arq):
    return float(rodar(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq]))


def buscar_pexels(consulta):
    """A chave e colocada pelo proxy do ambiente; fora dele, use PEXELS_API_KEY."""
    q = urllib.parse.urlencode({"query": consulta, "orientation": "landscape", "size": "medium", "per_page": 15})
    cmd = ["curl", "-fsS", "--max-time", "30"]
    chave = os.environ.get("PEXELS_API_KEY")
    if chave:
        cmd += ["-H", f"Authorization: {chave}"]
    return json.loads(rodar(cmd + [f"https://api.pexels.com/v1/videos/search?{q}"]))["videos"]


def escolher_clipes(cenas):
    usados, escolha, creditos = set(), [], []
    for i, cena in enumerate(cenas):
        da_cena = []
        for consulta in cena["busca"]:
            for v in buscar_pexels(consulta):
                arqs = [f for f in v["video_files"] if f["file_type"] == "video/mp4" and 1280 <= (f["width"] or 0) <= 1920]
                if v["id"] in usados or v["duration"] < 4 or not arqs:
                    continue
                usados.add(v["id"])
                arq = max(arqs, key=lambda f: f["width"])
                da_cena.append(baixar(arq["link"], CACHE / "pexels" / f"{v['id']}.mp4"))
                creditos.append({"cena": i, "busca": consulta, "id": v["id"], "pagina": v["url"], "autor": v["user"]["name"]})
                break
            else:
                raise RuntimeError(f"cena {i}: nenhum clipe para '{consulta}'. Troque a busca no roteiro.")
        escolha.append(da_cena)
    return escolha, creditos


def conferir(cenas):
    erros = []
    for i, c in enumerate(cenas):
        for campo in ("chapeu", "titulo", "narracao", "busca"):
            if not c.get(campo):
                erros.append(f"cena {i}: falta '{campo}'")
        if any(ch.isdigit() for ch in c.get("narracao", "")):
            erros.append(f"cena {i}: escreva os numeros da narracao por extenso")
    if erros:
        sys.exit("\n".join(erros))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("nome")
    ap.add_argument("--clipes", help="pasta com .mp4 locais (so teste, nao publicar)")
    a = ap.parse_args()

    roteiro = AQUI / "videos" / a.nome / "roteiro.json"
    cenas = json.loads(roteiro.read_text())["cenas"]
    conferir(cenas)
    saida, tmp = AQUI / "saida" / a.nome, CACHE / "trabalho" / a.nome
    saida.mkdir(parents=True, exist_ok=True)
    tmp.mkdir(parents=True, exist_ok=True)

    voz = baixar(URL_VOZ + VOZ, CACHE / "voz" / VOZ)
    baixar(URL_VOZ + VOZ + ".json", CACHE / "voz" / (VOZ + ".json"))

    if a.clipes:
        todos = sorted(Path(a.clipes).glob("*.mp4"))
        if not todos:
            sys.exit("pasta de teste sem .mp4")
        it, clipes = 0, []
        for c in cenas:
            clipes.append([todos[(it + j) % len(todos)] for j in range(len(c["busca"]))])
            it += len(c["busca"])
        creditos = [{"aviso": "clipes locais de teste: NAO PUBLICAR"}]
    else:
        clipes, creditos = escolher_clipes(cenas)

    rodar(["node", AQUI / "legendas.js", roteiro, tmp])

    def montar_cena(i):
        wav, mp4 = tmp / f"{i:03}.wav", tmp / f"{i:03}.mp4"
        rodar([sys.executable, "-m", "piper", "-m", voz, "-f", wav], input=cenas[i]["narracao"], text=True)
        total = duracao(wav) + PAUSA
        seg = total / len(clipes[i])
        cmd, filtro = ["ffmpeg", "-y", "-v", "error"], ""
        for j, clipe in enumerate(clipes[i]):
            cmd += ["-stream_loop", "-1", "-t", f"{seg + 0.2:.3f}", "-i", clipe]
            filtro += (f"[{j}:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,"
                       f"fps=30,setsar=1,trim=duration={seg:.3f},setpts=PTS-STARTPTS[v{j}];")
        n = len(clipes[i])
        cmd += ["-i", tmp / f"{i:03}.png", "-i", wav]
        filtro += "".join(f"[v{j}]" for j in range(n))
        filtro += (f"concat=n={n}:v=1:a=0,eq=brightness=-0.04:saturation=0.9[b];[b][{n}:v]overlay=0:0,"
                   f"fade=t=in:d=0.25,format=yuv420p[v];[{n + 1}:a]apad=pad_dur={PAUSA}[a]")
        rodar(cmd + ["-filter_complex", filtro, "-map", "[v]", "-map", "[a]", "-t", f"{total:.3f}",
                     "-c:v", "libx264", "-crf", "21", "-preset", "veryfast",
                     "-c:a", "aac", "-ar", "44100", "-ac", "2", mp4])
        rodar(["ffmpeg", "-y", "-v", "error", "-ss", f"{total / 2:.2f}", "-i", mp4, "-frames:v", "1",
               "-vf", "scale=640:-1", tmp / f"folha-{i:03}.jpg"])
        return total

    with ThreadPoolExecutor(PARALELO) as ex:
        esperado = sum(ex.map(montar_cena, range(len(cenas))))

    lista = tmp / "lista.txt"
    lista.write_text("".join(f"file '{tmp / f'{i:03}.mp4'}'\n" for i in range(len(cenas))))
    video = saida / "video.mp4"
    rodar(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lista, "-c", "copy",
           "-movflags", "+faststart", video])
    rodar(["ffmpeg", "-y", "-v", "error", "-i", tmp / "folha-%03d.jpg", "-frames:v", "1",
           "-vf", f"tile=4x{-(-len(cenas) // 4)}", saida / "folha.jpg"])
    (saida / "creditos.json").write_text(json.dumps(creditos, ensure_ascii=False, indent=2))
    if not a.clipes:
        autores = ", ".join(sorted({c["autor"] for c in creditos}))
        (saida / "creditos.txt").write_text(f"Vídeos de apoio: Pexels (https://www.pexels.com) - {autores}\n")

    real = duracao(video)
    if abs(real - esperado) > 2:
        sys.exit(f"duracao errada: {real:.1f}s, esperado {esperado:.1f}s")
    print(f"pronto: {video} ({real / 60:.1f} min, {video.stat().st_size / 1e6:.0f} MB)")


if __name__ == "__main__":
    main()
