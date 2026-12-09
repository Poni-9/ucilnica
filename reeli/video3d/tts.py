# Govor + časi besed: python3 tts.py <id>   (bere reeli/<id>.json, piše out/<id>.m4a in out/<id>.cas.json)
# Vsak stavek se sintetizira posebej z malo drugačno hitrostjo in višino, da glas ni monoton.
import certifi, asyncio, json, sys, os, subprocess, re
if os.path.exists('/root/.ccr/ca-bundle.crt'): certifi.where = lambda: '/root/.ccr/ca-bundle.crt'
import edge_tts
tu = os.path.dirname(os.path.abspath(__file__)); ime = sys.argv[1]; os.makedirs(f'{tu}/out', exist_ok=True)
r = json.load(open(f'{tu}/reeli/{ime}.json')); zam = r.get('zamenjave', {}); GLAS = r.get('glas', 'sl-SI-RokNeural')
def slog(st, i):
    if st.endswith('?'): return '+12%', '+12Hz', 0.30
    if len(st.split()) <= 3: return '+4%', '+5Hz', 0.26
    if st.endswith('!'): return '+10%', '+9Hz', 0.24
    return ('+17%', '-2Hz', 0.15) if i % 2 else ('+14%', '+3Hz', 0.15)
async def stavek(st, i, pot):
    hit, vis, _ = slog(st, i)
    for poskus in range(4):
        try:
            c = edge_tts.Communicate(st, GLAS, rate=hit, pitch=vis, boundary='WordBoundary'); b = []; a = bytearray()
            async for ch in c.stream():
                if ch['type'] == 'audio': a += ch['data']
                elif ch['type'] == 'WordBoundary': b.append([ch['offset'] / 1e7, ch['duration'] / 1e7])
            open(pot, 'wb').write(a); return b
        except Exception as e:
            await asyncio.sleep(3 + poskus * 4)
    raise SystemExit('TTS ni uspel: ' + st)
def dol(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
izhod = []; seznam = []
for pi, p in enumerate(r['prizori']):
    stavki = [s for s in re.split(r'(?<=[.?!])\s+', p['g'].strip()) if s]; t0 = 0.12; besede = []; deli = []
    for si, st in enumerate(stavki):
        mp3, wav = f'{tu}/out/{ime}-{pi}-{si}.mp3', f'{tu}/out/{ime}-{pi}-{si}.wav'
        b = asyncio.run(stavek(st, pi + si, mp3)); pavza = slog(st, pi + si)[2]
        subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp3, '-af', f'areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse,apad=pad_dur={pavza}', '-ar', '44100', '-ac', '1', wav])
        bes = st.split()
        if len(b) != len(bes): d = dol(wav) - pavza; b = [[d * k / len(bes), d / len(bes)] for k in range(len(bes))]
        besede += [[round(t0 + b[k][0], 3), round(t0 + b[k][0] + b[k][1], 3), zam.get(bes[k], bes[k])] for k in range(len(bes))]
        t0 += dol(wav); deli.append(wav)
    lst = f'{tu}/out/{ime}-{pi}.txt'; open(lst, 'w').write(''.join(f"file '{w}'\n" for w in deli)); wav = f'{tu}/out/{ime}-{pi}.wav'
    d = round((t0 + 0.25) * 30) / 30
    subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-af', f'adelay=120,apad=whole_dur={d}', '-ar', '44100', '-ac', '1', wav])
    izhod.append({'d': d, 'b': besede}); seznam.append(wav)
open(f'{tu}/out/{ime}.txt', 'w').write(''.join(f"file '{w}'\n" for w in seznam))
subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'{tu}/out/{ime}.txt', '-af', 'acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-15:TP=-1.5', '-ar', '44100', '-c:a', 'aac', '-b:a', '128k', f'{tu}/out/{ime}.m4a'])
json.dump({'id': ime, 'prizori': izhod}, open(f'{tu}/out/{ime}.cas.json', 'w'), ensure_ascii=False)
for f in os.listdir(f'{tu}/out'):
    if f.startswith(ime + '-') and (f.endswith('.wav') or f.endswith('.mp3') or f.endswith('.txt')): os.remove(f'{tu}/out/{f}')
print(ime, [x['d'] for x in izhod], round(sum(x['d'] for x in izhod), 1), 's')
