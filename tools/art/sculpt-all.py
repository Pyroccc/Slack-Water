from one import R
import os
from PIL import Image
os.makedirs('out',exist_ok=True); os.chdir('out'); 
import subprocess,shutil; shutil.copy('../sc','sc')
P=[(.15,.16,.16),(.135,.06,.047),(.078,.10,.105),(.20,.185,.145),(.072,.092,.066),(.042,.041,.043),(.155,.118,.062),(.072,.082,.115)]
M={}
def go(n,box,**k): R(n,k.pop('sc'),px=k.pop('px'),box=box,**k); M[n]=(box[2],box[3])
CB=(104,90,50,63)
import sys
for i in range(0 if len(sys.argv)>1 else 8):
    for o in (0,1): go(f'c{i}{"o" if o else ""}',CB,sc=0,var=i%4,op=o,seed=i*3+1,px=3.4,col=P[i])
go('amb',CB,sc=0,var=4,op=0,seed=5,px=3.4,col=(.4,.4,.4))
go('fire0',(70,58,35,37),sc=2,px=3.6); go('fire1',(70,58,35,37),sc=2,lit=1,px=3.6)
for i in range(4): go(f'st{i}',(54,38,27,21),sc=3,var=i,px=3.6)
go('sam',(70,130,30,108),sc=4,var=0,px=3.6); go('angel',(74,124,33,102),sc=4,var=1,px=3.6); go('mon',(200,330,94,275),sc=4,var=2,px=2.6); go('trolly',(160,138,76,85),sc=1,seed=2,px=3)
import json; json.dump(M,open('../m.json','w'))
o=Image.new('RGB',(2000,1500),(62,63,58)); x=y=m=0
for n in M:
    i=Image.open(n+'.png'); i=i.resize((i.width*2//3,i.height*2//3))
    if x+i.width>2000: x=0; y+=m; m=0
    o.paste(i,(x,y),i); x+=i.width; m=max(m,i.height)
o.save('/home/claude/c.png')
