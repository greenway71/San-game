"""Build the game: joins src/parts, adds the pictures and models, writes one file, play/index.html."""
import base64, glob, json, os
P = os.path.dirname(os.path.abspath(__file__)) + '/'
read = lambda f: open(P + f, encoding='utf-8').read()
js = ''.join(open(f, encoding='utf-8').read() + '\n' for f in sorted(glob.glob(P + 'src/parts/*.js')))
for mark, f in (('/*CARS*/{}', 'src/data/cars.json'), ('/*PEOPLE*/{}', 'src/data/people.json'), ('/*NAMES*/{}', 'src/data/names.json')):
    if os.path.exists(P + f): js = js.replace(mark, read(f))
MIME = {'jpg': 'image/jpeg', 'webp': 'image/webp', 'png': 'image/png', 'bin': 'application/octet-stream'}
A = {os.path.basename(f): 'data:%s;base64,%s' % (MIME[f.split('.')[-1]], base64.b64encode(open(f, 'rb').read()).decode()) for f in sorted(glob.glob(P + 'src/assets/*'))}
o = read('src/index.html').replace('<!--ASSETS-->', '<script>window.ASSETS=' + json.dumps(A) + '</script>').replace('<script type="module" src="game.js"></script>', '<script type="module">\n' + js.replace('</script', '<\\/script') + '</script>')
os.makedirs(P + 'play', exist_ok=True)
open(P + 'play/index.html', 'w', encoding='utf-8', newline='\n').write(o)
print(len(o) // 1024, 'KB written to play/index.html')
