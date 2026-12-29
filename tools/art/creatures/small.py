import subprocess,math,numpy as np,io,base64,sys
from PIL import Image
def R(var,ang,ph=0,go=0,w=0,d=0,px=5,W=40,H=34,ox=20,oy=23,op=0):
    subprocess.run(['./beast2','/tmp/sm.ppm','-1',str(var),str(op),'0','1',str(px),str(W),str(H),str(ox),str(oy),'.2','.2','.2',str(ang),str(ph),str(go),str(w),str(d),'2'],check=True,stdout=subprocess.DEVNULL); return Image.fromarray(np.frombuffer(open('/tmp/sm.ppm','rb').read(),np.uint8).reshape(int(H*px),int(W*px),4),'RGBA')
S=Image.new('RGB',(1000,700),(88,90,85))
for j,v in enumerate((52,54)):
    for i,a in enumerate(((.4,1.6,1,0,0),(1.9,0,0,0,0),(5.1,4,1,0,0),(1.2,0,0,1,0),(2.9,0,0,0,1))): im=R(v,*a); S.paste(im,(i*200,j*170),im)
for i in (0,1):
    im=R(55,.9,px=9,W=40,H=40,ox=20,oy=28,op=i); S.paste(im,(i*380,340),im)
S.save('small.png')
