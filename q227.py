import json
d = json.load(open("scripts/ci/eslint-baseline.json"))
print("chaves:", list(d))
for k in d:
    if isinstance(d[k], list):
        alvos = [x for x in d[k] if "Settings.test" in json.dumps(x)]
        print(k, "->", len(alvos), "de", len(d[k]))
        for a in alvos:
            print("   ", json.dumps(a))