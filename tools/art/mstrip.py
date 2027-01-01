import math,io,base64,cr
from PIL import Image
import ms
N=['pick','lock','cord','surv','whel','coll','meri','calm']; P=[(0,0)]+[(i/6*2*math.pi,1) for i in range(6)]; px=2.2
for i,n in enumerate(N):
    W,H,ox,oy=cr.SZ[110+i]; fw,fh=int(W*px),int(H*px); o=[]
    for a in range(2,11):
        A=Image.new('RGBA',(fw*len(P),fh))
        for c,(ph,go) in enumerate(P): A.paste(cr.R(110+i,a*math.pi/8,ph,go,0,0,px,2,'./passr6').crop((0,0,fw,fh)),(c*fw,0))
        f=io.BytesIO(); A.save(f,'WEBP',quality=80,method=6,alpha_quality=85); o.append(base64.b64encode(f.getvalue()).decode())
    open(f'out/gate_{n}.txt','w').write(f"[{W}, {H}, {ox}, {oy}, {px}, '{' '.join(o)}']"); print(n,sum(map(len,o)),flush=True)
