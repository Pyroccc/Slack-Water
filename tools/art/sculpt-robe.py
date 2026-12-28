from one import R
from PIL import Image
import numpy as np
def soft(a,fx,fy,rx,ry):
    A=np.array(a).astype(float); h,w=A.shape[:2]; y,x=np.mgrid[:h,:w]; d=np.hypot((x-fx)/rx,(y-fy)/ry); k=np.clip((1-d)/.45,0,1); s=(A[...,:3].max(2)<3)&(A[...,3]<250); A[...,3]=np.where(s,A[...,3]*k,A[...,3]); return Image.fromarray(A.astype('uint8'))
g=soft(R('out/guide',-1,var=2,px=8,box=(76,92,38,76),seed=7),38*8,76*8,30*8,13*8); g.save('out/guide.png')
S=[('sup1',0),('sup0',1)]; L=[]
for n,o in S: a=soft(R('out/'+n,-1,var=3,op=o,px=8,box=(84,72,42,48),seed=5),42*8,48*8,38*8,21*8); a.save(f'out/{n}.png'); L.append(a)
tk=soft(R('out/trunk',-1,var=4,px=8,box=(84,66,42,42),seed=9),42*8,42*8,40*8,22*8); tk.save('out/trunk.png'); L.append(tk); S.append(('trunk',0))
o=Image.new('RGB',(1500,740),(70,71,65)); o.paste(g,(0,0),g); x=560
for i,a in enumerate(L): b=a.resize((470,403)); o.paste(b,(x+i*470,0),b); c=a.resize((126,108)); o.paste(c,(700+i*200,500),c)
tk2=tk.resize((900,707)); o=Image.new('RGB',(1500,740),(70,71,65)); o.paste(tk2,(0,0),tk2); c=tk.resize((150,118)); o.paste(c,(1100,300),c); o.save('/home/claude/c.png')

import io,base64
def enc(a,s,q=88): a=a.resize((round(a.width*s),round(a.height*s)),Image.LANCZOS); b=io.BytesIO(); a.save(b,'WEBP',quality=q,method=6); return base64.b64encode(b.getvalue()).decode()
K=1.32; o="// Slack Water: the tutorial's guide and the supply crate, carved and lit by tools/art/sculpt. Loaded after casts.js.\nObject.assign(CAST, {\n"
o+=f"guide:[{38*K:.2f},{76*K:.2f},{76*K:.2f},{92*K:.2f},'{enc(g,.62)}'],\n"
k=.86
for (n,_),a in zip(S,L):
  if n=='trunk': k=1.0
  else: k=.86
  o+=f"{n}:[{42*k:.2f},{(42 if n=='trunk' else 48)*k:.2f},{84*k:.2f},{(66 if n=='trunk' else 72)*k:.2f},'{enc(a,.5)}'],\n"
bust=g.crop((160,60,448,360)); o+="});\nfor (const k of ['guide', 'sup1', 'sup0', 'trunk']) { const c = CAST[k], i = new Image(); i.onload = () => { c.im = i; STILL.clear(); STLAST.clear(); TIGHT.clear(); }; i.src = 'data:image/webp;base64,' + c.pop(); }\nconst GUIDEI = 'data:image/webp;base64,"+enc(bust,.6)+"';\n"
o+="document.head.insertAdjacentHTML('beforeend', `<style>.mski{display:inline-block;background:url(${GUIDEI}) center/contain no-repeat;filter:drop-shadow(0 0 7px #ff3a2255)}</style>`);\n"+open('push.txt').read(); open('/home/claude/slack/robe.js','w').write(o); print(len(o))
bt=L[2]; open('/home/claude/slack/robe.js','a').write("document.head.insertAdjacentHTML('beforeend', `<style>.trk{flex:none;width:74px;height:58px;margin:-8px 2px -8px 0;background:url(data:image/webp;base64,"+enc(bt.crop((60,40,480,400)),.42)+") center/contain no-repeat}.srt{margin:0 0 6px;justify-content:flex-end}</style>`);\n")
