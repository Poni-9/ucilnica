# Objavi dokončane videe v ../../video/ (mp4 + naslovna slika) in osveži video/seznam.json.
import json, os, subprocess, glob
tu = os.path.dirname(os.path.abspath(__file__)); cilj = os.path.abspath(f'{tu}/../../video'); os.makedirs(cilj, exist_ok=True)
sez = []
for jf in sorted(glob.glob(f'{tu}/reeli/*.json')):
    i = os.path.basename(jf)[:-5]; mp4 = f'{tu}/out/{i}.mp4'; r = json.load(open(jf))
    if os.path.exists(mp4) and (not os.path.exists(f'{cilj}/{i}.mp4') or os.path.getmtime(mp4) > os.path.getmtime(f'{cilj}/{i}.mp4')):
        if os.path.getsize(mp4) > 13e6: subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp4, '-c:v', 'libx264', '-crf', '27', '-preset', 'medium', '-c:a', 'copy', '-movflags', '+faststart', f'{cilj}/{i}.mp4'])
        else: subprocess.check_call(['cp', mp4, f'{cilj}/{i}.mp4'])
        subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '1.5', '-i', mp4, '-frames:v', '1', '-vf', 'scale=540:-1', '-q:v', '4', f'{cilj}/{i}.jpg'])
    if os.path.exists(f'{cilj}/{i}.mp4'):
        d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{cilj}/{i}.mp4']))
        sez.append({'id': i, 'koncept': r['koncept'], 'predmet': r['predmet'], 'naslov': r['naslov'], 'vir': r.get('vir', ''), 'trajanje': round(d), 'mb': round(os.path.getsize(f'{cilj}/{i}.mp4') / 1e6, 1)})
json.dump(sez, open(f'{cilj}/seznam.json', 'w'), ensure_ascii=False, indent=1); print(len(sez), 'videov,', round(sum(x['mb'] for x in sez), 1), 'MB')
