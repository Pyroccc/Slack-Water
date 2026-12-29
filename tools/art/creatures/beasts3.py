import sys,math,io,base64
from PIL import Image
from bs3 import R
from cs3 import SZ
P=[(0,0,0,0)]+[(i/8*2*math.pi,1,0,0) for i in range(8)]+[(0,0,.5,0),(0,0,1,0),(0,0,0,1)]; px=2.1
for var in map(int,sys.argv[1].split(',')):
    W,H,ox,oy=SZ[var]; fw,fh=int(W*px),int(H*px); A=Image.new('RGBA',(fw*12,fh*9))
    for r,a in enumerate(range(2,11)):
        for c,(ph,go,w,d) in enumerate(P): A.paste(R(var,a*math.pi/8,ph,go,w,d,px,2,W,H,ox,oy),(c*fw,r*fh))
    f=io.BytesIO(); A.save(f,'WEBP',quality=72,method=6,alpha_quality=80); open(f'out/beast{var}.b64','w').write(base64.b64encode(f.getvalue()).decode()); print(var,A.size,len(f.getvalue()),flush=True)
