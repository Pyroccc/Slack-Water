# Slack Water button plates: cut steel, chipped enamel, rivets and rust. Writes ../slack/plates.js
import numpy as np, base64, io
from PIL import Image
def vn(X,Y,f,seed,P=None):  # value noise; P = period in pixels for a seamless tile
    n=max(1,round(P*f)) if P else 4096; f=n/P if P else f
    x,y=X*f,Y*f; ix,iy=np.floor(x).astype(int),np.floor(y).astype(int); u,v=x-ix,y-iy; u=u*u*(3-2*u); v=v*v*(3-2*v)
    g=np.random.default_rng(seed).random((257,257)); m=n if n<=256 else 257
    q=lambda a,b:g[(a%n)%257,(b%n)%257]
    return (q(ix,iy)*(1-u)+q(ix+1,iy)*u)*(1-v)+(q(ix,iy+1)*(1-u)+q(ix+1,iy+1)*u)*v
def fbm(X,Y,f,seed,P=None,o=4): 
    s=0;a=1;t=0
    for i in range(o): s=s+a*vn(X,Y,f*2**i,seed+i,P); t+=a; a*=.55
    return s/t
hx=lambda c:np.array([int(c[i:i+2],16) for i in (1,3,5)])/255
def plate(w,h,sd,col,riv,seed,P=None,wear=1,rust=1,rim=7,off=0,rr=5.2,steel=False):
    Y,X=np.mgrid[0:h,0:w].astype(float); X+=.5;Y+=.5; U,V=X-off,Y-off
    big,mid,fine=fbm(U,V,1/52,seed,P),fbm(U,V,1/15,seed+10,P),fbm(U,V,1/3.4,seed+20,P,2)
    scr=np.clip((vn(U*.18+V*.05,V+U*.0,1/2.2,seed+30,None if P is None else P)-.80)*6,0,1)*(big>.5)
    d=sd(X,Y)+(mid-.5)*2.0                      # distance inside the edge, a little uneven
    a=np.clip(d+.5,0,1)
    H=np.clip(d/3.2,0,1)*2.6-np.exp(-((d-rim-2.2)/1.5)**2)*1.9-(d>rim+2.2)*.0+(mid-.5)*1.5+(fine-.5)*.8
    edge=np.exp(-np.clip(d,0,99)/5.5)+.55*np.exp(-((d-rim+.5)/1.6)**2)
    chip=np.clip((mid*.62+fine*.28+edge*.36*wear+(big-.5)*.5-.80)*13,0,1)*(0 if steel else 1)
    H-=chip*1.1; R=np.zeros_like(d); S=np.zeros_like(d)
    for (x,y) in riv:
        q=np.hypot(X-x,Y-y); R=np.maximum(R,np.clip(rr+.5-q,0,1)); H=H+np.sqrt(np.clip(rr*rr-q*q,0,None))*.95; H-=np.exp(-((q-rr-1)/1.3)**2)*1.7
        S=np.maximum(S,np.clip(1-np.abs(X-x+(mid-.5)*7)/5,0,1)*np.clip((Y-y)/4,0,1)*np.clip(1-(Y-y)/(34),0,1))
    gy,gx=np.gradient(H); L=np.clip(.80-(gx*.50+gy*.72),.22,1.75)
    c=hx(col)[None,None]*(.72+.5*big+.22*(fine-.5))[...,None]
    c=c*(1-.24*np.clip((mid-.58)*4,0,1)[...,None])                     # soot and grease
    metal=(hx('#4d4843')*(.7+.7*fine)[...,None]); ru=hx('#7a3f1e')*(.55+.9*mid)[...,None]
    base=metal*(1-.62*np.clip((big+mid-.95)*4,0,1)[...,None])+ru*(.62*np.clip((big+mid-.95)*4,0,1)[...,None])
    c=c*(1-chip[...,None])+base*chip[...,None]
    r=np.clip(edge*.55+(mid-.62)*1.8,0,.75)*rust*np.clip((big-.38)*4,0,1); r=np.maximum(r,S*.55*rust*(mid>.35)); c=c*(1-r[...,None])+ru*r[...,None]
    c=c*(1-.35*scr[...,None])+hx('#b9ab95')*.35*scr[...,None]*(1 if steel else .8)
    c=c*(1-R[...,None])+(hx('#6b635a')*(.75+.5*fine)[...,None])*R[...,None]
    c=c*L[...,None]; c=c*np.clip(.30+d/2.6,0,1)[...,None]
    im=np.dstack([np.clip(c,0,1),a]); return Image.fromarray((im*255+.5).astype('uint8'))
def octo(w,h,k,m=1.5):
    def f(X,Y):
        x=np.minimum(X-m,w-m-X); y=np.minimum(Y-m,h-m-Y); return np.minimum(np.minimum(x,y),(x+y-k)/np.sqrt(2))
    return f
def disc(w,m=1.5): return lambda X,Y:w/2-m-np.hypot(X-w/2,Y-w/2)
def shad(im,p=0): return im
OUT={}
def put(n,im):
    b=io.BytesIO(); im.save(b,'WEBP',quality=80,alpha_quality=85,method=6); OUT[n]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(); im.save(f'{n}.png')
OR,RD,ST,BN,GN='#e8804e','#93301f','#3d3835','#c9bca3','#5b2f28'
def big(n,col,s,k,seed,**q): j=k*.5+12; put(n,plate(s,s,octo(s,s,k),col,[(j,j),(s-j,j),(j,s-j),(s-j,s-j)],seed,**q))
big('ta',OR,240,66,3,rim=10,rr=6.5); big('fire',RD,240,66,41,rim=10,rr=6.5); big('firen','#d9754f',240,66,41,rim=10,rr=6.5)
big('sm',ST,160,44,77,rim=7,rr=4.4,steel=True,rust=.8); big('sm2',ST,160,44,90,rim=7,rr=4.4,steel=True,rust=.8); big('sm3',ST,160,44,118,rim=7,rr=4.4,steel=True,rust=.8)
s=150; put('disc',plate(s,s,disc(s),ST,[],200,rim=8,steel=True,rust=.8)); put('discn',plate(s,s,disc(s),BN,[],204,rim=8,wear=.7,rust=.7))
# go, go2, go3: one copper in three shades, for the choices behind Start (begin.js); go4: the same in black, for Back
C,T=32,224; N=T+2*C
for n,col,q in [('go',OR,dict(wear=.75,rust=.8)),('go2','#a04624',dict(wear=.75,rust=.8)),('go3','#743019',dict(wear=.75,rust=.8)),('go4','#211c1a',dict(wear=.6,rust=.3)),('st',ST,dict(steel=True,rust=.6)),('bn',BN,dict(wear=.6,rust=.5)),('bd',GN,dict(rust=.6))]:
    put(n,plate(N,N,octo(N,N,17),col,[(14.5,14.5),(N-14.5,14.5),(14.5,N-14.5),(N-14.5,N-14.5)],{'go':300,'go2':315,'go3':345,'go4':375,'st':330,'bn':360,'bd':390}[n],P=T,off=C,rim=5,rr=3.1,**q))
print({k:len(v) for k,v in OUT.items()})
css=open('plates.css').read(); I=open('icons.js').read()
open('../slack/plates.js','w').write("// Slack Water: buttons as things: cut steel and chipped enamel, riveted on. Pictures made by tools/art/plates.py\n{ const P = "+__import__('json').dumps(OUT)+";\n  document.head.insertAdjacentHTML('beforeend', '<style>:root{' + Object.entries(P).map(([k, v]) => `--p-${k}:url(${v})`).join(';') + `}"+css.replace('\n','')+"</style>`); }\n"+I)
