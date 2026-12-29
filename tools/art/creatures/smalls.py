import math,io,base64
from PIL import Image
import small
from small import R
P=[(0,0,0,0)]+[(i/6*2*math.pi,1,0,0) for i in range(6)]+[(0,0,1,0),(0,0,0,1)]
for var in (52,54):
    w,h=120,102; A=Image.new('RGBA',(w*9,h*9))
    for r,a in enumerate(range(2,11)):
        for c,p in enumerate(P): A.paste(R(var,a*math.pi/8,*p,px=3),(c*w,r*h))
    f=io.BytesIO(); A.save(f,'WEBP',quality=76,method=6); open(f'out/beast{var}.b64','w').write(base64.b64encode(f.getvalue()).decode()); print(var,len(f.getvalue()))
o=[]
for i in (0,1):
    im=R(55,math.pi/4+.12,px=6,W=36,H=40,ox=18,oy=30,op=i); f=io.BytesIO(); im.resize((36*4,160),Image.LANCZOS).save(f,'WEBP',quality=84,method=6); o.append(base64.b64encode(f.getvalue()).decode()); im.save(f'out/rad{i}.png')
open('out/radio.txt','w').write('\n'.join(o))
