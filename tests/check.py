from pathlib import Path
import json, re
root = Path(__file__).resolve().parents[1]
html = (root/'gta-vi/index.html').read_text()
js = re.search(r'<script>([\s\S]*?)</script>', html).group(1)
Path('/tmp/gta-vi-overlay.js').write_text(js)
assert 'Date.now()+600000' in js
assert 'brb:["Taking A Break","Be Right","Back","Grab A Drink — We’ll Be Back On The Streets Shortly",""]' in js
d = json.loads((root/'downloads/FOGGYStreams_Vice_City_OBS_v1.4.json').read_text())
sources = {s['uuid']:s for s in d['sources']}
assert len(sources)==29 and len(d['scene_order'])==12
for s in sources.values():
    if s['id']=='browser_source':
        assert s['settings']['url'].startswith('https://iillifoggyiilli.github.io/FOGGYStreams-OBS/gta-vi/index.html?scene=')
        assert s['settings']['width']==1920 and s['settings']['height']==1080
        mode=s['settings']['url'].split('scene=')[1]
        assert mode in js
    else:
        for i in s['settings']['items']:
            assert i['source_uuid'] in sources and sources[i['source_uuid']]['name']==i['name']
print('Overlay pack validation passed')

# WWE 2K26 pack and hub
w = (root/'wwe-2k26/arena.js').read_text()
assert 'Date.now()+600000' in w
assert 'brb:["Taking A Break","Be Right","Back","The Action Will Resume Shortly",""]' in w
assert all(x in w for x in ('match-card','match-result','championship'))
p = json.loads((root/'downloads/FOGGYStreams_WWE_2K26_OBS_v1.0.json').read_text())
refs = {s['uuid']:s for s in p['sources']}
assert len(refs)==35 and len(p['scene_order'])==15
assert sum(s['id']=='browser_source' for s in refs.values())==20
for s in refs.values():
    if s['id']=='browser_source':
        assert s['settings']['url'].startswith('https://iillifoggyiilli.github.io/FOGGYStreams-OBS/wwe-2k26/index.html?scene=')
        assert s['settings']['width']==1920 and s['settings']['height']==1080
        assert s['settings']['url'].split('scene=')[1] in w
    elif s['id']=='scene':
        assert all(i['source_uuid'] in refs and refs[i['source_uuid']]['name']==i['name'] for i in s['settings']['items'])
hub = (root/'index.html').read_text()
packs = re.findall(r'<article class="pack ([^"]+)">', hub)
planned = sum('planned' in c.split() for c in packs)
assert f'{len(packs)-planned:02d} Available / {planned:02d} Planned' in hub
assert 'href="variety/"' in hub
variety = (root/'variety/index.html').read_text()
assert 'foggystreamsVarietyStateV1' in variety
assert 'foggystreamsGtaStateV1' not in variety
assert all(f'{scene}:' in variety for scene in ('starting','gameplay','brb','intermission','switching','chatting','ending','technical'))
variety_js = re.search(r'<script>([\s\S]*?)</script>', variety).group(1)
import subprocess
subprocess.run(['node', '--check'], input=variety_js, text=True, check=True)
print('Variety pack validation passed')
print('WWE 2K26 pack validation passed')

q = json.loads((root/"downloads/FOGGYStreams_WWE_2K26_OBS_v2.0.json").read_text())
assert len(q["scene_order"])==21 and len(q["sources"])==47
ids={s["uuid"]:s for s in q["sources"]}
assert all(ids[i["source_uuid"]]["name"]==i["name"] for s in q["sources"] if s["id"]=="scene" for i in s["settings"]["items"])

# Variety scene collection and simulated OBS v5 operations
assert 'downloads/FOGGYStreams_Variety_OBS_v0.5.2.json' in hub
assert 'href="new-year/"' not in hub
assert 'downloads/FOGGYStreams_New_Year_2027_OBS_v1.4.0.json' not in hub
assert 'New Year’s Day sunrise theme' in hub
assert 'Available · v0.5.3' in hub
subprocess.run(['node', str(root/'tests/variety-obs-check.cjs')], check=True)
