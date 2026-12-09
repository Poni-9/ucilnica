# Preizkus modela: python3 lekcije/preizkus.py <idKartice>   → /tmp/lekcija-<id>.png (posnetek cele lekcije na telefonu) + napake iz konzole
import subprocess, time, sys, os, socket
from playwright.sync_api import sync_playwright
koren = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); idk = sys.argv[1]
s = socket.socket(); s.bind(('', 0)); vrata = s.getsockname()[1]; s.close()
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(vrata), '--directory', koren], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1); napake = []
import json, glob
json.dump(sorted(os.path.basename(f)[:-3] for f in glob.glob(koren + '/lekcije/MAT-*.js')), open(koren + '/lekcije/modeli.json', 'w'))
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = b.new_page(viewport={'width': 390, 'height': 800}, device_scale_factor=2)
        pg.on('pageerror', lambda e: napake.append(str(e)[:400])); pg.on('console', lambda m: napake.append(m.text[:400]) if m.type == 'error' else None)
        pg.goto(f'http://localhost:{vrata}/#k={idk}'); pg.wait_for_timeout(4000)
        el = pg.query_selector('#lkmodel'); print('model viden:', bool(el and el.is_visible()))
        (el or pg).screenshot(path=f'/tmp/lekcija-{idk}.png'); print(f'/tmp/lekcija-{idk}.png', 'napake:', napake)
        b.close()
finally: srv.terminate()
