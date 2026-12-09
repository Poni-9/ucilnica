# Posname reel: python3 render.py 01-elektricno-polje [--predogled]
import sys, base64, subprocess, os
from playwright.sync_api import sync_playwright
ime = sys.argv[1]; tu = os.path.dirname(os.path.abspath(__file__)); FPS = 30
PRIZORI = {'01-elektricno-polje': [0, 3.5, 11, 19.4, 26, 30]}[ime]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': 1080, 'height': 1920})
    pg.goto('file://' + os.path.join(tu, ime + '.html')); pg.wait_for_function('window.pripravljen')
    if '--predogled' in sys.argv:
        for t in [2.5, 9.5, 17, 24, 28.5]:
            open(f'{tu}/out/p_{t}.jpg', 'wb').write(base64.b64decode(pg.evaluate(f'slika({t})')))
        sys.exit()
    deli = []
    for i in range(len(PRIZORI) - 1):
        tmp, kon = f'{tu}/out/{ime}_s{i}.tmp.mp4', f'{tu}/out/{ime}_s{i}.mp4'
        ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-',
                               '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', str(FPS), tmp], stdin=subprocess.PIPE)
        for f in range(round(PRIZORI[i] * FPS), round(PRIZORI[i + 1] * FPS)):
            ff.stdin.write(base64.b64decode(pg.evaluate(f'slika({f / FPS})')))
        ff.stdin.close()
        assert ff.wait() == 0
        os.replace(tmp, kon); deli.append(kon)
    b.close()
open(f'{tu}/out/seznam.txt', 'w').write(''.join(f"file '{d}'\n" for d in deli))
subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'{tu}/out/seznam.txt', '-c', 'copy', '-movflags', '+faststart', f'{tu}/out/{ime}.mp4'])
print('ok')
