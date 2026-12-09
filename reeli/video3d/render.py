# python3 render.py mat12-gauss [--predogled]   (prej: python3 tts.py mat12-gauss)
import sys, base64, subprocess, os, json, io
from playwright.sync_api import sync_playwright
ime = sys.argv[1]; tu = os.path.dirname(os.path.abspath(__file__)); FPS = 30
srv = subprocess.Popen(['python3','-m','http.server','8767','--directory',tu],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); import time, atexit; atexit.register(srv.terminate); time.sleep(1)
cas = json.load(open(f'{tu}/out/{ime}.cas.json'))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1080, 'height': 1920}); napake = []
    pg.on('pageerror', lambda e: napake.append(str(e))); pg.on('console', lambda m: napake.append(m.text[:200]) if m.type=='error' else None)
    pg.goto('http://localhost:8767/' + ime + '.html'); pg.wait_for_function('window.pripravljen', timeout=20000); pg.evaluate('(c)=>nalozi(c)', cas)
    zac = [sum(x['d'] for x in cas['prizori'][:i]) for i in range(len(cas['prizori']) + 1)]
    if '--predogled' in sys.argv:
        from PIL import Image
        for vr, deli in enumerate([(0.35, 0.6, 0.97), ]):
            S = Image.new('RGB', (360 * len(cas['prizori']), 640 * 3))
            for i, pr in enumerate(cas['prizori']):
                for j, k in enumerate(deli):
                    S.paste(Image.open(io.BytesIO(base64.b64decode(pg.evaluate(f'slika({zac[i] + k * pr["d"]})')))).resize((360, 640)), (360 * i, 640 * j))
            S.save(f'{tu}/out/{ime}-pregled.jpg', quality=85)
        print(napake); sys.exit()
    deli = []
    for i in range(len(cas['prizori'])):
        tmp, kon = f'{tu}/out/{ime}_s{i}.tmp.mp4', f'{tu}/out/{ime}_s{i}.mp4'
        ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '19', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', str(FPS), tmp], stdin=subprocess.PIPE)
        for f in range(round(zac[i] * FPS), round(zac[i + 1] * FPS)): ff.stdin.write(base64.b64decode(pg.evaluate(f'slika({f / FPS})')))
        ff.stdin.close(); assert ff.wait() == 0; os.replace(tmp, kon); deli.append(kon)
    b.close()
open(f'{tu}/out/v.txt', 'w').write(''.join(f"file '{d}'\n" for d in deli))
subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'{tu}/out/v.txt', '-c', 'copy', f'{tu}/out/{ime}_v.mp4'])
subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{tu}/out/{ime}_v.mp4', '-i', f'{tu}/out/{ime}.m4a', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', f'{tu}/out/{ime}.mp4'])
print('ok', napake)
