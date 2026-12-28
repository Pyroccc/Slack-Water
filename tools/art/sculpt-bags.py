from one import R
from PIL import Image
B={'duf':(-1,0,(64,52,32,33),3),'bpk':(-1,1,(60,62,29,45),4)}
for n,(s,v,b,sd) in B.items(): R('out/'+n,s,var=v,px=7,box=b,seed=sd)
a,b=[Image.open(f'out/{n}.png') for n in B]; o=Image.new('RGB',(900,460),(62,63,58)); o.paste(a,(0,20),a); o.paste(b,(450,10),b); o.save('/home/claude/c.png')
