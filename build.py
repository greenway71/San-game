"""Build the game: joins src/parts, adds the pictures and models, writes one file, play/index.html."""
import base64, glob, json, os
P = os.path.dirname(os.path.abspath(__file__)) + '/'
read = lambda f: open(P + f, encoding='utf-8').read()
js = ''.join(open(f, encoding='utf-8').read() + '\n' for f in sorted(glob.glob(P + 'src/parts/*.js')))
for mark, f in (('/*CARS*/{}', 'src/data/cars.json'), ('/*PEOPLE*/{}', 'src/data/people.json'), ('/*NAMES*/{}', 'src/data/names.json')):
    if os.path.exists(P + f): js = js.replace(mark, read(f))
MIME = {'jpg': 'image/jpeg', 'webp': 'image/webp', 'png': 'image/png', 'bin': 'application/octet-stream'}
A = {os.path.basename(f): 'data:%s;base64,%s' % (MIME[f.split('.')[-1]], base64.b64encode(open(f, 'rb').read()).decode()) for f in sorted(glob.glob(P + 'src/assets/*'))}
def pieces(A, big=700_000):
    """The pictures in several small scripts, so the loading bar moves while they arrive. They take the bar to 55%."""
    total, done, part, out = sum(map(len, A.values())), 0, {}, ['<script>window.ASSETS={}</script>']
    for i, (k, v) in enumerate(A.items()):
        part[k] = v; done += len(v)
        if sum(map(len, part.values())) > big or i == len(A) - 1:
            out.append('<script>Object.assign(ASSETS,%s);loadBar(%d)</script>' % (json.dumps(part), 2 + 53 * done / total)); part = {}
    return '\n'.join(out)
o = read('src/index.html').replace('/*BACKDROP*/', 'data:image/webp;base64,' + base64.b64encode(open(P + 'src/data/backdrop.webp', 'rb').read()).decode()).replace('<!--ASSETS-->', pieces(A)).replace('<script type="module" src="game.js"></script>', '<script type="module">\n' + js.replace('</script', '<\\/script') + '</script>')
os.makedirs(P + 'play', exist_ok=True)
open(P + 'play/index.html', 'w', encoding='utf-8', newline='\n').write(o)
print(len(o) // 1024, 'KB written to play/index.html')
