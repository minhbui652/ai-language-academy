import json
from pathlib import Path
from jsonschema import Draft202012Validator, FormatChecker, ValidationError
from copy import deepcopy
root=Path(__file__).parent

def load(path):return json.loads((root/path).read_text(encoding='utf-8'))
validators={}
for name in ('learning_report','curriculum_update','lesson'):
    schema=load(f'contracts/{name}.schema.json')
    Draft202012Validator.check_schema(schema)
    v=Draft202012Validator(schema,format_checker=FormatChecker()); validators[name]=v
    v.validate(load(f'examples/{name}.json')); print('PASS valid',name)
for name,key,value in [('learning_report','schema_version','2.0'),('curriculum_update','new_items_cap',99),('lesson','status','published')]:
    bad=load(f'examples/{name}.json'); bad[key]=value
    try: validators[name].validate(bad)
    except ValidationError: print('PASS rejected invalid',name,key)
    else: raise AssertionError('invalid accepted')
report=load('examples/learning_report.json'); update=load('examples/curriculum_update.json')
assert sum(update['time_budget_minutes'].values())==report['target_minutes']
assert update['source_report_id']==report['report_id'] and update['base_pack_version']==report['pack_version']
for m in report['metrics']:
    assert m['correct']<=m['eligible']
    assert m['accuracy']==(m['correct']/m['eligible'] if m['eligible'] else None)
print('PASS example semantic checks: budget, report/version references, metric arithmetic')

bad=load("examples/lesson.json"); del bad["knowledge"][0]["pronunciation"]
try: validators["lesson"].validate(bad)
except ValidationError: print("PASS rejected missing pronunciation")
else: raise AssertionError("missing pronunciation accepted")
