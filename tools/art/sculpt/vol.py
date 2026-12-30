import numpy as np, base64, io, json
from PIL import Image
rng=np.random.default_rng(4); P=rng.random((32,32,32)).astype(np.float32)
def vn(x,y,z):
    i=np.floor(x).astype(int);j=np.floor(y).astype(int);k=np.floor(z).astype(int);a=x-i;b=y-j;c=z-k;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);r=0
    for q in(0,1):
        for s in(0,1):
            for t in(0,1): r=r+P[(i+q)%32,(j+s)%32,(k+t)%32]*(a if q else 1-a)*(b if s else 1-b)*(c if t else 1-c)
    return r
def fb(x,y,z,o=3):
    s=0;a=.5;t=0
    for _ in range(o): s=s+a*vn(x,y,z);t+=a;x,y,z=x*2.03+7.1,y*2.03+3.7,z*2.03+1.9;a*=.5
    return s/t
out={}
def enc(im,q=82):
    b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6,alpha_quality=88);return base64.b64encode(b.getvalue()).decode()
# ball of current: threads crawling over a sphere, front and back, 24 frames that loop
S=112;N=24;g=(np.arange(S)+.5)/S*2-1;U,V=np.meshgrid(g,g);U=U*1.18;V=V*1.18;r=np.hypot(U,V);strip=Image.new('RGB',(S*N,S))
for f in range(N):
    th=f/N*2*np.pi;ox,oy=np.cos(th)*.42,np.sin(th)*.42;L=np.zeros((S,S))
    for sg,w in((1,1),(-1,.42)):
        zz=np.sqrt(np.clip(1-r*r,0,1))*sg
        for sc,wt,wd in((1.7,1,.030),(3.3,.42,.034)):
            wx=fb(U*2+5+ox,V*2+oy,zz*2+3)-.5;wy=fb(U*2+15,V*2+ox,zz*2+oy)-.5
            n=np.abs(fb(U*sc+8+wx*1.3+ox*sc*.5,V*sc+8+wy*1.3+oy*sc*.5,zz*sc+8,2)*2-1)
            m=vn(U*1.5+20+ox,V*1.5+20+oy,zz*1.5+20)
            L+=w*wt*(np.exp(-(n/wd)**2)+.22*np.exp(-n/(wd*2.6)))*(.25+1.3*np.clip(m*1.7-.45,0,1))
    ins=np.clip((1-r)/.05,0,1);L*=ins
    core=.95*np.exp(-(r/.20)**2)+.34*np.exp(-r/.30)+.13*np.exp(-((r-.97)/.05)**2)*(.4+fb(U*2+ox,V*2+oy,0*U+1))
    L=L*(.55+.45*np.clip(r*1.3,0,1))+core*np.clip((1.16-r)/.5,0,1)
    L=np.clip(L,0,1.6);rgb=np.stack([np.clip(L**2.1*.92,0,1),np.clip(L**1.45*.86,0,1),np.clip(L**.88*1.02,0,1)],-1);rgb*=np.clip((1.17-r)/.12,0,1)[...,None]
    strip.paste(Image.fromarray((rgb*255).astype(np.uint8)),(f*S,0))
b=io.BytesIO();strip.save(b,'WEBP',quality=80,method=6);out['plas']=base64.b64encode(b.getvalue()).decode()
# four puffs of silt, lit from above
S=128;g=(np.arange(S)+.5)/S*2-1;U,V=np.meshgrid(g,g);im=Image.new('RGBA',(S*4,S))
for i in range(4):
    o=i*7.3;r=np.hypot(U,V);n=fb(U*1.6+o,V*1.6+o*.5,U*0+i,5);rd=r+(n-.5)*1.15;d=np.clip((.86-rd)/.62,0,1)**1.25
    sh=lambda du,dv:np.clip((.86-(np.hypot(U+du,V+dv)+(fb((U+du)*1.6+o,(V+dv)*1.6+o*.5,U*0+i,5)-.5)*1.15))/.62,0,1)
    lit=np.clip(.62+1.5*(d-sh(-.07,-.16))+.5*(n-.5)-.22*V,.12,1.25);fine=.85+.3*fb(U*7+o,V*7,U*0+3,3)
    c=lit*fine;a=d*np.clip((1-r)/.12,0,1)
    A=np.stack([np.clip(c*150,0,255),np.clip(c*147,0,255),np.clip(c*108,0,255),a*235],-1).astype(np.uint8);im.paste(Image.fromarray(A,'RGBA'),(i*S,0))
out['smoke']=enc(im,80)
# river water on its way up: one tile that repeats
W,H=48,256;x=np.linspace(-1,1,W);y=np.arange(H)/H*2*np.pi;X_,Y_=np.meshgrid(x,y);cy,sy=np.cos(Y_)*1.6,np.sin(Y_)*1.6
tw=(fb(X_*1.2+4,cy*.7+4,sy*.7+4)-.5)*.9;xx=X_+tw;st=np.abs(fb(xx*5+9,cy*.55+9,sy*.55+9,3)*2-1);st2=np.abs(fb(xx*11+3,cy*1.2+3,sy*1.2+3,2)*2-1);body=fb(xx*2.4+1,cy+7,sy+7,3)
hi=np.exp(-(st/.055)**2)*.9+np.exp(-(st2/.06)**2)*.35;e=np.clip((1-np.abs(X_))/.18,0,1);rim=np.exp(-((np.abs(X_)-.86)/.07)**2)
c=np.stack([26+44*body+190*hi+60*rim,52+58*body+180*hi+66*rim,58+58*body+172*hi+64*rim],-1);a=e*np.clip(.40+.45*(body-.4)+.6*hi+.28*rim,0,1)
A=np.concatenate([np.clip(c,0,255),a[...,None]*255],-1).astype(np.uint8);out['rise']=enc(Image.fromarray(A,'RGBA'),86)
json.dump(out,open('vol.json','w'));print({k:len(v) for k,v in out.items()})
S=Image.new('RGB',(1400,420),(64,66,58))
for i in range(6): t=Image.new('RGBA',(224,224)); s=strip.crop((i*4*112,0,i*4*112+112,112)).resize((224,224),3); bg=S.crop((i*230,0,i*230+224,224)); S.paste(Image.fromarray(np.clip(np.asarray(bg).astype(int)+np.asarray(s),0,255).astype(np.uint8)),(i*230,0))
m=im.resize((720,180),3); S.paste(m,(0,235),m); w=Image.fromarray(A,'RGBA').rotate(90,expand=1).resize((512,96),3); S.paste(w,(760,280),w); S.save('v.png')
