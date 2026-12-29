import io,base64,sys,json
import numpy as np
from PIL import Image,ImageFilter
from playwright.sync_api import sync_playwright
N=640; OUT=168
src=open('/home/claude/patch_def.js').read()
HELP="const dot=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 ${-r*2} 0Z`;const flipX=d=>d.replace(/(-?[\\d.]+) (-?[\\d.]+)/g,(_,x,y)=>`${+(100-x).toFixed(2)} ${y}`),pairOf=(d,...r)=>[[d,...r],[flipX(d),...r]];"
JS="""()=>{%s%s;const o={};const P=(g,d)=>new Path2D(d);const S=%d/100;for(const k in PATCH){const q=PATCH[k];const mk=()=>{const c=document.createElement('canvas');c.width=c.height=%d;const g=c.getContext('2d');g.scale(S,S);g.translate(50,50);g.scale(.945,.945);g.translate(-50,-50);g.lineJoin=g.lineCap='round';return[c,g]};
 const [c,g]=mk();/*flat*/ const [m,h]=mk();/*outline mask*/ const [e,j]=mk();/*edge mask*/ const [t,y]=mk();/*thread: r angle, g piece id*/
 h.fillStyle='#fff';h.fill(P(h,q.s));h.lineWidth=5;h.strokeStyle='#fff';h.stroke(P(h,q.s));
 g.fillStyle=q.f;g.fill(P(g,q.s));y.fillStyle='rgb(20,0,0)';y.fill(P(y,q.s));g.save();g.clip(P(g,q.s));y.save();y.clip(P(y,q.s));q.a.forEach(([d,f,s,w],i)=>{const p=P(g,d),ang=[60,150,105,200,80,130,175][i%%7];for(const [G,F,Z] of [[g,f,s],[y,f&&`rgb(${ang},${30+(i*37)%%220},0)`,s&&`rgb(${(ang+90)%%256},${15+(i*53)%%230},0)`]]){if(Z){G.strokeStyle=Z;G.lineWidth=f?w*2:w;G.stroke(p)}if(F){G.fillStyle=F;G.fill(p)}}});g.restore();y.restore();
 j.strokeStyle='#fff';j.lineWidth=5.4;j.stroke(P(j,q.s));o[k]=[c,m,e,t].map(v=>v.toDataURL()).concat(q.e)}return o}"""%(HELP,src,N,N)
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(); g.goto('about:blank'); R=g.evaluate(JS); b.close()
im=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')
blur=lambda a,r:np.asarray(Image.fromarray(np.clip(a*255,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)),float)/255
Y,X=np.mgrid[0:N,0:N].astype(float); rng=np.random.default_rng(4)
noise=blur(rng.random((N,N)),1.2)-.5; big=blur(rng.random((N,N)),22); big=(big-big.mean())/big.std()
res={}
for k,(cu,mu,eu,tu,ec) in R.items():
    flat=np.asarray(im(cu),float)/255; col=flat[...,:3]; mask=np.asarray(im(mu),float)[...,3]/255; edge=np.asarray(im(eu),float)[...,3]/255; th=np.asarray(im(tu),float)
    ang=th[...,0]/256*np.pi; pid=np.round(th[...,1])
    per=9.4; u=(X*np.cos(ang)+Y*np.sin(ang))+noise*3; v=(-X*np.sin(ang)+Y*np.cos(ang))
    line=np.abs(np.sin(u*np.pi/per)); row=np.floor(u/per); stitch=np.clip(np.abs(((v+row*17)%58)-29)/4,0,1) # breaks between stitches
    thread=(.35+.65*line**.6)*(.72+.28*stitch)
    # each piece is padded: high in the middle, sinking at its border
    h=np.zeros((N,N))
    for q in np.unique(pid):
        a=(pid==q).astype(float)
        if a.sum()<60: continue
        h+=a*np.clip((blur(a,7)-.5)*2,0,1)**.55*(.35 if q==0 else 1)
    H=h*3.2+thread*.95
    ex=np.array([int(ec[i:i+2],16)/255 for i in (1,3,5)]); an=np.arctan2(Y-N/2,X-N/2); rad=np.hypot(X-N/2,Y-N/2); rope=np.abs(np.sin(an*78+rad*.055)); ed=np.clip(edge*1.0,0,1); eh=blur(edge,5)*4.6+(.4+.6*rope**.7)*1.1
    H=H*(1-ed)+eh*ed; C=col*(1-ed[...,None])+ex*ed[...,None]
    H=blur(H/8,1.1)*8; gy,gx=np.gradient(H); lam=np.clip(1-(gx*.62+gy*.78)*-1*0+(-gx*-.0),0,2); nx,ny=-gx*1.5,-gy*1.5; nz=1/np.sqrt(1+nx*nx+ny*ny); L=np.array([-.45,-.62,.64]); d=(nx*L[0]+ny*L[1]+L[2])*nz; sp=np.clip(d,0,1)**14
    tone=np.where(ed>.5,.55+.45*rope,.62+.38*thread); s=(.38+.98*np.clip(d,0,1.4))*tone
    wear=1+.055*big; O=C*s[...,None]*wear[...,None]*.9+sp[...,None]*.035+.008; O=np.clip(O,0,1); gl=(O*[.3,.56,.14]).sum(-1,keepdims=True); O=np.clip(gl+(O-gl)*.92,0,1)**1.06
    A=blur(mask,.8); sh=blur(np.roll(np.roll(mask,9,0),6,1),9)*.6
    a=A+(1-A)*sh; O=np.where(a[...,None]>0,O*(A/np.maximum(a,1e-4))[...,None],0)
    I=Image.fromarray((np.dstack([O,a])*255).astype('uint8'),'RGBA').resize((OUT,OUT),Image.LANCZOS); res[k]=I; I.save(f'/home/claude/badge/p_{k}.png')
W=Image.new('RGB',(1720,620),(27,24,23))
for i,(k,I) in enumerate(res.items()): q=I.resize((336,336),Image.LANCZOS) if 0 else I; W.paste(q,(i*171+4,6),q); q=I.resize((80,80),Image.LANCZOS); W.paste(q,(i*100+4,190),q); q=I.resize((34,34),Image.LANCZOS); W.paste(q,(i*50+4,290),q)
for i,k in enumerate(list(res)[5:]): q=res[k].resize((280,280),Image.LANCZOS); W.paste(q,(i*290+4,336),q)
W.save('/home/claude/c.png')
