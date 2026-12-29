import sys,math,numpy as np,io,base64
from PIL import Image
from bs import R
var=int(sys.argv[1]); W,H,ox,oy=(108,98,54,72) if var==50 else (92,80,46,54); px=2.25
P=[(0,0,0,0)]+[(i/8*2*math.pi,1,0,0) for i in range(8)]+[(0,0,.5,0),(0,0,1,0),(0,0,0,1)]
fw,fh=int(W*px),int(H*px); A=Image.new('RGBA',(fw*12,fh*9))
for r,a in enumerate(range(2,11)):
    for c,(ph,go,w,d) in enumerate(P): A.paste(R(var,a*math.pi/8,ph,go,w,d,px,2,W,H,ox,oy),(c*fw,r*fh))
    print(r,flush=True)
A.save(f'out/beast{var}.png'); f=io.BytesIO(); A.save(f,'WEBP',quality=74,method=6,alpha_quality=80); print(A.size,len(f.getvalue())); open(f'out/beast{var}.b64','w').write(base64.b64encode(f.getvalue()).decode())
