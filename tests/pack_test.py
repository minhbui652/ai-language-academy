"""Check runtime data against the archived Spanish pilot and design."""
import json
from pathlib import Path
from jsonschema import Draft202012Validator

root = Path(__file__).resolve().parents[1]
data = root / 'data'
for folder in ('design-v1.1/contracts', 'spanish-pack-v0.1'):
    reference = root / 'docs' / folder
    for path in reference.rglob('*.json'):
        assert json.loads(path.read_text()) == json.loads((data / path.relative_to(reference)).read_text()), path

def load(name):
    return json.loads((data / (name + '.json')).read_text())

pack = load('manifest')
ui = load('lesson_extensions')
items = load('knowledge')
catalog = {w['id']: w for w in items}
assert len(catalog) == len(items) == 27
assert len(pack['lesson_ids']) == len(ui) == 7
validator = Draft202012Validator(load('lesson.schema'))
seen = set()
for key in pack['lesson_ids']:
    lesson = load('lessons/' + key)
    validator.validate(lesson)
    assert lesson['id'] == key and lesson['pack_version'] == pack['pack_version']
    assert not ui[key]['listening_scored']
    assert set(ui[key]['new_ids'] + ui[key]['review_ids']) <= catalog.keys()
    for word in lesson['knowledge']:
        assert word == catalog[word['id']]
    for q in lesson['exercises']:
        assert q['id'] not in seen and q['skill'] not in ('listening', 'delayed_recall')
        seen.add(q['id'])
        assert set(q['knowledge_ids']) <= catalog.keys()
        if q['type'] == 'choice':
            options = ui[key]['exercise_ui'][q['id']]['options']
            assert len(set(options)) == len(options) > 1
            assert set(q['accepted_answers']) <= set(options)
assert len(seen) == 83 and not ui['es-07']['new_ids']
for w in items:
    assert w['pronunciation']['locale'] == pack['locale'] and w['pronunciation']['ipa']
    assert w['meaning_vi'] and w['english_bridge'] and w['pronunciation']['note_vi']
print('PASS Spanish pilot, 7 lessons, 27 items, 83 exercises')
