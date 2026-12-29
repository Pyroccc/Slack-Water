import subprocess
import numpy as np
from PIL import Image
K={'foot':(25,0,(64,58,32,36),1,'.082 .094 .058'),'cab':(26,0,(48,54,24,34),1,'.05 .088 .08'),'stump':(20,0,(56,64,28,44),1,'.2 .2 .2'),'bagx':(21,0,(70,66,35,42),1,'.2 .2 .2'),'bagy':(21,1,(70,66,35,42),1,'.2 .2 .2'),'bagx2':(21,0,(70,66,35,42),4,'.2 .2 .2'),'bagy2':(21,1,(70,66,35,42),4,'.2 .2 .2'),'sc0':(22,0,(44,40,22,26),1,'.1 .16 .15'),'sc1':(23,0,(44,40,22,26),2,'.24 .07 .05'),'sc2':(24,0,(44,40,22,26),3,'.1 .16 .15')}
def R(k,px=6):
    var,op,(w,h,ox,oy),seed,col=K[k]; subprocess.run(['./sc7','sm.ppm','-1',str(var),str(op),'0',str(seed),str(px),str(w),str(h),str(ox),str(oy),*col.split()],check=True,stdout=subprocess.DEVNULL); b=open('sm.ppm','rb').read(); return Image.fromarray(np.frombuffer(b[-(w*px*h*px*4):],np.uint8).reshape(h*px,w*px,4),'RGBA')
if __name__=='__main__':
    W=Image.new('RGB',(1700,620),(66,68,64)); x=4
    for i,k in enumerate(K):
        im=R(k); im.save(f'out/{k}.png'); a=im.resize((im.width//2,im.height//2),Image.LANCZOS); W.paste(a,(x,6),a); s=im.resize((im.width//4,im.height//4),Image.LANCZOS); W.paste(s,(x,400),s); print(k,im.getbbox(),im.size); x+=a.width+4
    W.save('/home/claude/c.png')
