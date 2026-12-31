# Monta a versão de tela inicial (site): python3 app/monta.py PASTA_DE_SAIDA
import sys, os, shutil, hashlib
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S = sys.argv[1]; shutil.rmtree(S, ignore_errors=True); os.makedirs(S)
for d in ('css', 'js', 'mod', 'tex', 'voz'): shutil.copytree(f'{R}/{d}', f'{S}/{d}')
for f in ('manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png'): shutil.copy(f'{R}/app/{f}', S)
shutil.copy(f'{R}/CREDITOS.md', f'{S}/creditos.txt')
h = open(f'{R}/index.html').read(); a = '<link rel="stylesheet" href="css/jogo.css">'; assert a in h
h = h.replace(a, a + '''
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icone-192.png"><link rel="apple-touch-icon" href="icone-180.png"><meta name="theme-color" content="#13202a"><meta name="robots" content="noindex">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Estandarte"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<script>navigator.serviceWorker?.register('sw.js').catch(()=>{});navigator.storage?.persist?.().catch(()=>{})</script>'''); open(f'{S}/index.html', 'w').write(h)
v = hashlib.md5(); [v.update(open(os.path.join(p, f), 'rb').read()) for d in ('mod', 'tex', 'voz') for p, _, L in sorted(os.walk(f'{S}/{d}')) for f in sorted(L)]
open(f'{S}/sw.js', 'w').write(open(f'{R}/app/sw.js').read().replace('__V__', v.hexdigest()[:8]).replace('__BASE__', str(['./', 'manifest.webmanifest', 'icone-192.png'] + sorted(os.path.relpath(os.path.join(p, f), S) for d in ('css', 'js', 'mod', 'tex') for p, _, L in os.walk(f'{S}/{d}') for f in L))))
open(f'{S}/_headers', 'w').write('/*\n  X-Robots-Tag: noindex\n/sw.js\n  Cache-Control: no-cache\n/js/*\n  Cache-Control: no-cache\n')
