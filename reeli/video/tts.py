# Govor (edge-tts) + časi besed za podnapise: python3 tts.py mat12-gauss [glas]
import certifi, asyncio, json, sys, os, subprocess
if os.path.exists('/root/.ccr/ca-bundle.crt'): certifi.where = lambda: '/root/.ccr/ca-bundle.crt'
import edge_tts
tu = os.path.dirname(os.path.abspath(__file__)); ime = sys.argv[1]; glas = sys.argv[2] if len(sys.argv) > 2 else 'sl-SI-RokNeural'
r = json.load(open(f'{tu}/{ime}.json')); zam = r.get('zamenjave', {})
async def en(i, g):
    c = edge_tts.Communicate(g, glas, rate='+15%', boundary='WordBoundary'); b = []; a = bytearray()
    async for ch in c.stream():
        if ch['type'] == 'audio': a += ch['data']
        elif ch['type'] == 'WordBoundary': b.append([ch['offset'] / 1e7, ch['duration'] / 1e7, ch['text']])
    open(f'{tu}/out/{ime}-{i}.mp3', 'wb').write(a); return b
async def vse(): return [await en(i, p['g']) for i, p in enumerate(r['prizori'])]
meje = asyncio.run(vse()); cas = 0; izhod = []; seznam = []
for i, p in enumerate(r['prizori']):
    wav = f'{tu}/out/{ime}-{i}.wav'
    subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{tu}/out/{ime}-{i}.mp3', '-af', 'apad=pad_dur=0.3', '-ar', '44100', '-ac', '1', wav])
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]))
    d = round(d * 30) / 30
    # besede iz izvirnega besedila (z ločili), časi iz mej
    bes = p['g'].split(); m = meje[i]
    assert len(bes) == len(m), (i, len(bes), len(m), [x[2] for x in m])
    izhod.append({'n': p['n'], 'd': d, 'b': [[round(m[k][0], 3), round(m[k][0] + m[k][1], 3), zam.get(bes[k], bes[k])] for k in range(len(bes))]})
    seznam.append(wav)
open(f'{tu}/out/{ime}.txt', 'w').write(''.join(f"file '{w}'\n" for w in seznam))
subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'{tu}/out/{ime}.txt', '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '44100', '-c:a', 'aac', '-b:a', '128k', f'{tu}/out/{ime}.m4a'])
json.dump({'id': r['id'], 'naslov': r['naslov'], 'predmet': r['predmet'], 'prizori': izhod}, open(f'{tu}/out/{ime}.cas.json', 'w'), ensure_ascii=False)
print([x['d'] for x in izhod], sum(x['d'] for x in izhod))
