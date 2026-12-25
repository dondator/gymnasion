# Složí stránku cesty z částí: head.html, css.css, code.js, plan.json, state.json -> index.html
import json, sys, os
D = os.path.dirname(os.path.abspath(__file__))
rd = lambda n: open(os.path.join(D, n), encoding="utf8").read()
head, css, code = rd("head.html"), rd("css.css"), rd("code.js")
plan, state = json.loads(rd("plan.json")), json.loads(rd("state.json"))
ids, bad = set(), []
for t in plan:
    for k in ("id", "eb", "name", "goal", "main", "steps"):
        if k not in t: bad.append("část %s nemá %s" % (t.get("id"), k))
    for s in t["steps"]:
        if not s["items"]: bad.append("krok bez položek: " + s["id"])
        for it in s["items"]:
            if it["id"] in ids: bad.append("dvojí id " + it["id"])
            ids.add(it["id"])
            if it["w"] not in ("Dominik", "Claude", "Spolu"): bad.append("kdo? " + it["id"])
            if not it["id"].startswith(s["id"] + "."): bad.append("id mimo krok " + it["id"])
        if not s["id"].startswith(t["id"] + "."): bad.append("krok mimo část " + s["id"])
for k in state.get("done", {}):
    if k not in ids: bad.append("hotovo u neznámé položky " + k)
if bad: sys.exit("CHYBY:\n" + "\n".join(bad))
esc = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
code = code.replace("__HEAD__", json.dumps(head, ensure_ascii=False))
assert "</script" not in code.lower().replace("<\\/script", "")
html = ('<!DOCTYPE html>\n<html lang="cs">\n<head>\n' + head + '<style id="css">' + css + '</style>\n</head>\n<body>\n<div id="app"></div>\n'
        '<script type="application/json" id="plan">' + esc(plan) + '</script>\n<script type="application/json" id="state">' + esc(state) + '</script>\n'
        '<script id="code">' + code + '</script>\n</body>\n</html>\n')
open(os.path.join(D, "index.html"), "w", encoding="utf8").write(html)
n = len(ids); d = len(state.get("done", {}))
print("OK: %d částí, %d kroků, %d položek, hotovo %d, %d kB" % (len(plan), sum(len(t["steps"]) for t in plan), n, d, len(html.encode()) // 1024))
