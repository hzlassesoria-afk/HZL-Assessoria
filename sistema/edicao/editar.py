"""Corta erros e pausas, põe a legenda "Palavra em destaque" e ajusta o som. Roda sem internet e sem gastar créditos.

uso: python editar.py PASTA SAIDA.mp4 --modelo PASTA_DO_MODELO [--roteiro roteiro.txt] [--cortes extra.json]

PASTA: os vídeos em ordem alfabética (01-gancho.mp4, 02-conflito.mov...).
roteiro.txt: o roteiro aprovado, para corrigir a grafia do que foi ouvido.
extra.json: cortes pedidos à mão, em segundos do vídeo gravado: [{"de": 3.1, "ate": 4.0, "motivo": "começo lento"}]
Sai também SAIDA.json, com o que a página mostra: dur, bruto, cortes, legendas e as grafias corrigidas para conferir.
"""
import argparse, difflib, glob, json, os, re, subprocess, sys, tempfile, unicodedata, wave

PAUSA, SOBRA = .45, .12          # pausa maior que isso é cortada; sobra de ar em cada lado
LIMITE = 30 * 1024 * 1024        # a página aceita 32 MB; fica uma folga
VICIOS = {'hum', 'hmm', 'ahn', 'hã', 'éé', 'eee', 'aham', 'uhum'}

def roda(*a):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], capture_output=True, text=True)
    if r.returncode: sys.exit('ffmpeg falhou: ' + r.stderr[-800:])

def sonda(f):
    return json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', f], capture_output=True, text=True, check=True).stdout)

def limpa(t):
    t = unicodedata.normalize('NFD', t.lower())
    return re.sub(r'[^a-z0-9]', '', ''.join(c for c in t if not unicodedata.combining(c)))

def repetidas(ps):
    """Tomada repetida: se a mesma sequência de 3 palavras volta logo depois, sai a primeira e fica a última."""
    ls, fora, i = [limpa(p['p']) for p in ps], [], 0
    while i < len(ps) - 3:
        achou = None
        for j in range(i + 2, min(i + 26, len(ps) - 2)):
            if ls[i:i + 3] == ls[j:j + 3] and all(ls[i:i + 3]):
                n = 3
                while j + n < len(ps) and i + n < j and ls[i + n] == ls[j + n]: n += 1
                # Refrão de propósito não é erro: só vale se houve recomeço, com pausa antes da repetição
                if ps[j]['i'] - ps[j - 1]['f'] > .25: achou = j; break
        if achou: fora.append((i, achou)); i = achou
        else: i += 1
    return fora

def cortes(ps, bruto, extra):
    l = []
    for a, b in repetidas(ps):
        l.append(dict(de=max(0, ps[a]['i'] - SOBRA), ate=ps[b]['i'] - SOBRA, motivo='frase repetida, ficou a última', texto=' '.join(p['p'] for p in ps[a:b])[:90]))
        for p in ps[a:b]: p['x'] = 1
    for p in ps:
        if limpa(p['p']) in VICIOS and not p.get('x'): p['x'] = 1; l.append(dict(de=p['i'], ate=p['f'], motivo='som de hesitação', texto=p['p']))
    ok = [p for p in ps if not p.get('x')]
    if not ok: sys.exit('Não ouvi nenhuma fala. Confira o som dos arquivos.')
    if ok[0]['i'] > .3: l.append(dict(de=0, ate=ok[0]['i'] - SOBRA, motivo='silêncio no começo'))
    for a, b in zip(ps, ps[1:]):
        if b['i'] - a['f'] > PAUSA: l.append(dict(de=a['f'] + SOBRA, ate=b['i'] - SOBRA, motivo='pausa longa'))
    if bruto - ok[-1]['f'] > .6: l.append(dict(de=ok[-1]['f'] + .35, ate=bruto, motivo='silêncio no fim'))
    l += [dict(motivo='pedido na revisão', **{k: v for k, v in c.items() if k != 'motivo'}) | ({'motivo': c['motivo']} if c.get('motivo') else {}) for c in extra]
    l.sort(key=lambda c: c['de']); junto = []
    for c in l:
        c['de'], c['ate'] = max(0, c['de']), min(bruto, c['ate'])
        if c['ate'] - c['de'] < .08: continue
        if junto and c['de'] <= junto[-1]['ate'] + .05:
            u = junto[-1]; u['ate'] = max(u['ate'], c['ate'])
            if c.get('texto') and not u.get('texto'): u.update(motivo=c['motivo'], texto=c['texto'])
        else: junto.append(c)
    return junto

def grafia(ps, roteiro):
    """Só corrige palavra ouvida quase igual à do roteiro. O que foi dito diferente fica como foi dito."""
    rs = [w for w in re.findall(r'\S+', roteiro) if limpa(w)]; trocas = []
    for op, a, b, c, d in difflib.SequenceMatcher(None, [limpa(p['p']) for p in ps], [limpa(w) for w in rs], autojunk=False).get_opcodes():
        if op == 'replace' and b - a == 1 and limpa(ps[a]['p']) == ''.join(map(limpa, rs[c:d])): ps[a]['p'] = ' '.join(rs[c:d]); continue  # "porque" ouvido, "por que" escrito
        if op == 'insert' or op == 'delete' or b - a != d - c: continue
        for p, w in zip(ps[a:b], rs[c:d]):
            if op == 'equal': p['p'] = w
            elif difflib.SequenceMatcher(None, limpa(p['p']), limpa(w)).ratio() >= .75: trocas.append([p['p'], w]); p['p'] = w
    return trocas

def grupos(ps):
    """Até 4 palavras por vez, sem passar da largura da tela, quebrando na pausa e na pontuação."""
    l, at = [], []
    for p in ps:
        if at and (len(at) == 4 or p['i'] - at[-1]['f'] > .35 or re.search(r'[.!?…:]$', at[-1]['p']) or len(' '.join(x['p'] for x in at + [p])) > 34): l.append(at); at = []
        at.append(p)
    l += [at] if at else []
    # Palavra sozinha no fim da frase puxa uma da legenda anterior
    for a, b in zip(l, l[1:]):
        if len(b) == 1 and len(a) > 2 and b[0]['i'] - a[-1]['f'] <= .35 and not re.search(r'[.!?…:]$', a[-1]['p']): b.insert(0, a.pop())
    return l

def ass(gs, dur, saida):
    t = lambda s: '%d:%02d:%05.2f' % (s // 3600, s % 3600 // 60, s % 60)
    e = lambda s: s.replace('\\', '').replace('{', '(').replace('}', ')')
    o = ['[Script Info]', 'ScriptType: v4.00+', 'PlayResX: 1080', 'PlayResY: 1920', 'WrapStyle: 0', '', '[V4+ Styles]',
         'Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, Italic, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
         'Style: L,Inter ExtraBold,104,&H00FFFFFF,&H66000000,&H80000000,0,0,1,3,3,8,90,90,1290,1', '', '[Events]', 'Format: Layer, Start, End, Style, Text']
    for k, g in enumerate(gs):
        fim = min(g[-1]['f'] + .3, gs[k + 1][0]['i'] if k + 1 < len(gs) else dur)
        for i, p in enumerate(g):
            a, b = p['i'], g[i + 1]['i'] if i + 1 < len(g) else fim
            if b <= a: continue
            o.append('Dialogue: 0,%s,%s,L,%s' % (t(a), t(b), ' '.join(('{\\c&H87C9F0&}%s{\\c&HFFFFFF&}' if j == i else '%s') % e(q['p']) for j, q in enumerate(g))))
    open(saida, 'w').write('\n'.join(o) + '\n')

def main():
    a = argparse.ArgumentParser(); a.add_argument('pasta'); a.add_argument('saida'); a.add_argument('--modelo', required=True); a.add_argument('--roteiro'); a.add_argument('--cortes'); a = a.parse_args()
    fs = [f for f in sorted(glob.glob(os.path.join(a.pasta, '*'))) if f.lower().endswith(('.mp4', '.mov', '.m4v', '.webm', '.mkv'))]
    if not fs: sys.exit('Nenhum vídeo na pasta.')
    import numpy as np
    from faster_whisper import WhisperModel
    with tempfile.TemporaryDirectory() as t:
        lst = []
        for i, f in enumerate(fs):
            tem = any(s['codec_type'] == 'audio' for s in sonda(f)['streams'])
            if not tem: sys.exit('Sem som: ' + os.path.basename(f))
            s = os.path.join(t, '%02d.mp4' % i); lst.append("file '%s'" % s)
            roda('-i', f, '-map', '0:v:0', '-map', '0:a:0', '-vf', 'scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,setsar=1,fps=30,format=yuv420p', '-af', 'aresample=48000:async=1:first_pts=0,apad', '-shortest', '-ac', '2', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-c:a', 'pcm_s16le', '-f', 'mov', s)
        open(t + '/l.txt', 'w').write('\n'.join(lst)); tudo = t + '/tudo.mov'
        roda('-f', 'concat', '-safe', '0', '-i', t + '/l.txt', '-c', 'copy', tudo); bruto = float(sonda(tudo)['format']['duration'])
        roda('-i', tudo, '-ac', '1', '-ar', '16000', t + '/a.wav')
        with wave.open(t + '/a.wav') as w: som = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        segs, _ = WhisperModel(a.modelo, device='cpu', compute_type='int8').transcribe(som, language='pt', word_timestamps=True, vad_filter=True, condition_on_previous_text=False)
        ps = [dict(p=w.word.strip(), i=w.start, f=w.end) for s in segs for w in s.words if w.word.strip()]
        extra = json.load(open(a.cortes)) if a.cortes else []
        cs = cortes(ps, bruto, extra)
        fica, x = [], 0
        for c in cs + [dict(de=bruto, ate=bruto)]:
            if c['de'] - x > .08: fica.append((x, c['de']))
            x = c['ate']
        novo = lambda s: sum(min(s, b) - m for m, b in fica if s > m)
        ps = [dict(p=p['p'], i=novo(p['i']), f=novo(p['f'])) for p in ps if not p.get('x') and any(m - .06 <= (p['i'] + p['f']) / 2 <= b + .06 for m, b in fica)]
        trocas = grafia(ps, open(a.roteiro).read()) if a.roteiro else []
        dur = sum(b - m for m, b in fica); gs = grupos(ps); ass(gs, dur, t + '/l.ass')
        # Cada emenda ganha 15 ms de entrada e saída no som, para não estalar.
        fc = ''.join(f'[0:v]trim={m:.3f}:{b:.3f},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={m:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st={max(0, b - m - .015):.3f}:d=0.015[a{i}];' for i, (m, b) in enumerate(fica))
        fc += ''.join(f'[v{i}][a{i}]' for i in range(len(fica))) + f'concat=n={len(fica)}:v=1:a=1[v][a];[v]ass={t}/l.ass[w];[a]highpass=f=70,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[z]'
        open(t + '/f.txt', 'w').write(fc)
        taxa = min(6_000_000, int(LIMITE * 8 / dur) - 160_000)
        if taxa < 1_200_000: sys.exit('Vídeo longo demais para caber em 32 MB com boa imagem: %.0f s.' % dur)
        for m in (1, .85):
            roda('-i', tudo, '-filter_complex_script', t + '/f.txt', '-map', '[w]', '-map', '[z]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-maxrate', str(int(taxa * m)), '-bufsize', str(int(taxa * m)), '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-map_metadata', '-1', a.saida)
            if os.path.getsize(a.saida) <= LIMITE: break
        r = lambda v: round(v, 2)
        d = dict(dur=r(float(sonda(a.saida)['format']['duration'])), bruto=r(bruto), cortes=[{k: r(v) if isinstance(v, float) else v for k, v in c.items()} for c in cs], legendas=[dict(t=r(g[0]['i']), texto=' '.join(p['p'] for p in g)) for g in gs])
        json.dump(d | dict(trocas=trocas, bytes=os.path.getsize(a.saida)), open(os.path.splitext(a.saida)[0] + '.json', 'w'), ensure_ascii=False, indent=1)
        print(json.dumps(d | dict(trocas=trocas, bytes=os.path.getsize(a.saida)), ensure_ascii=False, indent=1))

if __name__ == '__main__': main()
