# Izris: python3 render.py <id> --predogled   (kontaktni list out/<id>-pregled.jpg)
#        python3 render.py <id>               (cel video out/<id>.mp4; prizore riše v 2 vzporednih procesih)
import sys, base64, subprocess, os, json, io, time, socket
ime = sys.argv[1]; tu = os.path.dirname(os.path.abspath(__file__)); FPS = 30
cas = json.load(open(f'{tu}/out/{ime}.cas.json')); n = len(cas['prizori'])
zac = [sum(x['d'] for x in cas['prizori'][:i]) for i in range(n + 1)]
DEL = next((a for a in sys.argv if a.startswith('--del=')), None)
if not DEL and '--predogled' not in sys.argv:
    ps = [subprocess.Popen([sys.executable, __file__, ime, f'--del={k}/2']) for k in range(2)]
    assert all(p.wait() == 0 for p in ps)
    open(f'{tu}/out/{ime}.v.txt', 'w').write(''.join(f"file '{tu}/out/{ime}_s{i}.mp4'\n" for i in range(n)))
    subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'{tu}/out/{ime}.v.txt', '-i', f'{tu}/out/{ime}.m4a', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', f'{tu}/out/{ime}.mp4'])
    for i in range(n): os.remove(f'{tu}/out/{ime}_s{i}.mp4')
    print('ok', ime, round(os.path.getsize(f'{tu}/out/{ime}.mp4') / 1e6, 1), 'MB'); sys.exit()
from playwright.sync_api import sync_playwright
s = socket.socket(); s.bind(('', 0)); vrata = s.getsockname()[1]; s.close()
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(vrata), '--directory', tu], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = b.new_page(viewport={'width': 1080, 'height': 1920}); napake = []
        pg.on('pageerror', lambda e: napake.append(str(e)[:300])); pg.on('console', lambda m: napake.append(m.text[:200]) if m.type == 'error' and '404' not in m.text else None)
        pg.goto(f'http://localhost:{vrata}/reel.html?id={ime}'); pg.wait_for_function('window.pripravljen', timeout=20000); pg.evaluate('(c)=>nalozi(c)', cas)
        if '--predogled' in sys.argv:
            from PIL import Image
            deli = (0.3, 0.62, 0.97); S = Image.new('RGB', (360 * n, 640 * len(deli)))
            for i, pr in enumerate(cas['prizori']):
                for j, k in enumerate(deli): S.paste(Image.open(io.BytesIO(base64.b64decode(pg.evaluate(f'slika({zac[i] + k * pr["d"]})')))).resize((360, 640)), (360 * i, 640 * j))
            S.save(f'{tu}/out/{ime}-pregled.jpg', quality=85); print('predogled', ime, 'napake:', napake)
        else:
            k, m = map(int, DEL[6:].split('/'))
            for i in range(n):
                if i % m != k: continue
                tmp, kon = f'{tu}/out/{ime}_s{i}.tmp.mp4', f'{tu}/out/{ime}_s{i}.mp4'
                ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '23', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-r', str(FPS), tmp], stdin=subprocess.PIPE)
                for f in range(round(zac[i] * FPS), round(zac[i + 1] * FPS)): ff.stdin.write(base64.b64decode(pg.evaluate(f'slika({f / FPS})')))
                ff.stdin.close(); assert ff.wait() == 0; os.replace(tmp, kon)
            if napake: print('NAPAKE', napake)
        b.close()
finally: srv.terminate()
