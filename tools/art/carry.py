
import subprocess,sys
import numpy as np
from PIL import Image
N=[('box',30,'.2 .16 .1'),('tool',31,'.24 .06 .045'),('case',32,'.2 .2 .2'),('milk',33,'.07 .13 .2'),('sack',34,'.2 .2 .2'),('pail',35,'.06 .11 .1'),('ammo',36,'.2 .2 .2'),('cool',37,'.05 .13 .2'),('plk',38,'.2 .2 .2'),('rag',39,'.2 .2 .2')]
def R(var,op,col,px=6):
    w,h,ox,oy=52,46,26,31; subprocess.run(['./sc8','b.ppm','-1',str(var),str(op),'0','1',str(px),str(w),str(h),str(ox),str(oy),*col.split()],check=True,stdout=subprocess.DEVNULL); b=open('b.ppm','rb').read(); return Image.fromarray(np.frombuffer(b[-(w*px*h*px*4):],np.uint8).reshape(h*px,w*px,4),'RGBA')
W=Image.new('RGB',(1560,1120),(66,68,64))
for i,(k,v,c) in enumerate(N):
    for op in ((0,1) if v<38 else (0,)):
        im=R(v,op,c); im.save(f'out/{k}{"o" if op else ""}.png'); W.paste(im,((i%5)*312,(i//5)*560+op*280),im)
W.save('sheet.png')
