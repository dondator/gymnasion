#!/usr/bin/env python3
# r.py štítek n "rok:úroveň:kit,rok:úroveň:kit,..." [cfg.json] [mode]  → jedna řádka na skupinu
import sys,json,subprocess,re,os
tag,n,spec=sys.argv[1],int(sys.argv[2]),sys.argv[3]
cfg=json.load(open(sys.argv[4])) if len(sys.argv)>4 and sys.argv[4]!='-' else {}
mode=sys.argv[5] if len(sys.argv)>5 else 'zivoty'
BL={1:list(range(12)),2:list(range(8)),3:[0,2,4,6],4:[0,2,4,6],5:[0,2,4,6],6:[0,2,4,6],7:[0,2,4,6],8:[0],10:[0]}
jobs=[]
for g in spec.split(','):
    y,l,k=g.split(':'); y=int(y)
    jobs+=[{'yr':y,'s':s,'lvl':l,'kit':k} for s in BL[y]]
out='/tmp/mer-%s.csv'%tag
if os.path.exists(out): os.remove(out)
x=dict(cfg); x.update({'jobs':jobs,'n':n,'par':2,'tag':tag,'out':out,'mode':mode})
os.chdir('/home/claude/gymnasion/test/nastroje')
subprocess.run(['node','mer57.js',json.dumps(x)],capture_output=True)
o=subprocess.run(['node','tab57.js',tag,out],capture_output=True,text=True).stdout
for blk in o.strip().split('\n\n'):
    L=blk.strip().split('\n'); h=re.match(r'rok (\d) (\S+) kit (\d).*?E ([\d.]+)',L[0])
    if not h: print(blk[:200]); continue
    print(tag,'rok',h[1],h[2],'kit',h[3],'celkem',h[4],'|',' '.join(re.search(r'E ([\d.]+|Infinity)',l)[1] for l in L[1:]))
