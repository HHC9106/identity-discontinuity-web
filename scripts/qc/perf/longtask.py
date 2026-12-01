import json,sys,collections
d=json.load(open(sys.argv[1])); ev=d['traceEvents'] if isinstance(d,dict) else d
by=collections.defaultdict(float)
for e in ev:
    if e.get('ph')=='X' and e.get('name')=='RunTask': by[(e['pid'],e['tid'])]+=e.get('dur',0)
main=max(by,key=by.get)
X=[e for e in ev if e.get('ph')=='X' and (e['pid'],e['tid'])==main]
long=sorted([e for e in X if e['name']=='RunTask' and e.get('dur',0)>50000],key=lambda e:-e['dur'])
t=long[0]; s,en=t['ts'],t['ts']+t['dur']; inner=collections.Counter()
for e in X:
    if s<=e['ts']<en and e['name'] in ('FunctionCall','Layout','Paint','ParseHTML','Commit','UpdateLayoutTree','PrePaint'): inner[e['name']]+=e.get('dur',0)
print(sys.argv[2], f"worst task {t['dur']/1000:.0f}ms:", ', '.join(f'{k} {v/1000:.0f}' for k,v in inner.most_common(7)))
