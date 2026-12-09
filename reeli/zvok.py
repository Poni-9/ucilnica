# Ustvari govor za vse prizore (piper, slovenski glas) in zapiše trajanja v zvok/manifest.json.
import json, subprocess, os, sys, wave
from piper import PiperVoice
tu = os.path.dirname(os.path.abspath(__file__))
reeli = json.loads(subprocess.check_output(['node', '-e', "import('./reeli.js').then(m=>console.log(JSON.stringify(m.REELI.map(r=>({id:r.id,g:r.p.map(p=>p.g)})))))"], cwd=tu))
glas = PiperVoice.load(sys.argv[1])
man = {}
for r in reeli:
    man[r['id']] = []
    for i, g in enumerate(r['g']):
        wav, mp3 = f'/tmp/{r["id"]}-{i}.wav', f'{tu}/zvok/{r["id"]}-{i}.mp3'
        with wave.open(wav, 'wb') as w: glas.synthesize_wav(g, w)
        subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', 'loudnorm=I=-16:TP=-1.5,apad=pad_dur=0.15', '-ac', '1', '-ar', '44100', '-b:a', '64k', mp3])
        d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3]))
        man[r['id']].append(round(d, 2))
json.dump(man, open(f'{tu}/zvok/manifest.json', 'w'))
print(sum(map(sum, man.values())), 's;', {k: round(sum(v)) for k, v in man.items()})
