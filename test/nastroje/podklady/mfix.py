import re,sys
p='/home/claude/gymnasion/test/nastroje/README.md'; s=open(p,encoding='utf-8').read()
s=re.sub(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> \w+\n',lambda m:m.group(1)+m.group(2),s,flags=re.S)
open(p,'w',encoding='utf-8').write(s)
h=open('/home/claude/gymnasion/test/hra.html',encoding='utf-8').read()
print('markers',h.count('<<<<<<<'))
open('/tmp/m.js','w').write(max((m.group(1) for m in re.finditer(r'<script>(.*?)</script>',h,re.S)),key=len))
