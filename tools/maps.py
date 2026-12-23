"""Download the real streets and buildings (OpenStreetMap, ODbL) and save them small, so visitors never wait for a map service.
Run: python tools/maps.py            Writes play/maps/<suburb>.json"""
import json, os, re, time, urllib.parse, urllib.request
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(P + '/src/parts/1_map.js', encoding='utf-8').read()
places = {k: b for k, b in re.findall(r"(\w+):\{name:'[^']+',box:\[([^\]]+)\]", src)}
query = re.search(r"const query=b=>`(.*?)`;", src, re.S).group(1)
servers = re.findall(r"'(https://[^']+/interpreter)'", src)
KEEP = re.compile(r"^(name|highway|building|building:.*|height|min_height|levels|roof:.*|natural|water|leisure|landuse|railway|lanes|width|oneway|service|area|surface|layer|tunnel|bridge|type|covered|location|colour|material|addr:housenumber|shop|tourism|amenity)$")
pt = lambda g: {'lat': round(g['lat'], 6), 'lon': round(g['lon'], 6)} if g else None
def fetch(box):
    for turn in range(4):
        for u in servers[::-1]:
            try:
                r = urllib.request.Request(u, urllib.parse.urlencode({'data': query.replace('${b}', box)}).encode(), {'User-Agent': 'gold-coast-game-build'})
                m = json.loads(urllib.request.urlopen(r, timeout=90).read())
                if len(m.get('elements', [])) > 50: return m
            except Exception as e: print('  ', u.split('/')[2], type(e).__name__)
        time.sleep(15)
    raise SystemExit('no map service answered, try again later')
os.makedirs(P + '/play/maps', exist_ok=True)
for k, box in places.items():
    f = f'{P}/play/maps/{k}.json'
    m = fetch(','.join(str(float(x)) for x in box.split(','))); out = []
    for e in m['elements']:
        o = {'type': e['type'], 'id': e['id'], 'tags': {a: b for a, b in e.get('tags', {}).items() if KEEP.match(a)}}
        if 'lat' in e: o.update(pt(e))
        if 'geometry' in e: o['geometry'] = [pt(g) for g in e['geometry']]
        if 'members' in e: o['members'] = [{'type': q['type'], 'role': q['role'], **({'geometry': [pt(g) for g in q['geometry']]} if 'geometry' in q else {})} for q in e['members']]
        out.append(o)
    json.dump({'credit': 'Map data (c) OpenStreetMap contributors, ODbL', 'date': m.get('osm3s', {}).get('timestamp_osm_base'), 'elements': out}, open(f, 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
    print(k, len(out), 'items', os.path.getsize(f) // 1024, 'KB', m.get('osm3s', {}).get('timestamp_osm_base'))
