import subprocess,numpy as np,sys
from PIL import Image
def R(var,ang,ph=0,go=0,w=0,d=0,px=4,aa=1,W=116,H=100,ox=58,oy=72):
    f=f'/tmp/b{var}{ang:.2f}{ph:.2f}{go}{w}{d}.ppm'; subprocess.run(['./beast3',f,'-1',str(var),'0','0','1',str(px),str((int(W*px)+.2)/px),str((int(H*px)+.2)/px),str(ox),str(oy),'.2','.2','.2',str(ang),str(ph),str(go),str(w),str(d),str(aa)],check=True,stdout=subprocess.DEVNULL); b=open(f,'rb').read(); return Image.fromarray(np.frombuffer(b,np.uint8).reshape(int(H*px),int(W*px),4),'RGBA')
if __name__=='__main__':
    S=Image.new('RGB',(464*4,800),(88,90,85))
    for j,v in enumerate((50,51)):
        for i,(a,ph,go,w,d) in enumerate(((.4,0,0,0,0),(1.9,1,1,0,0),(5.1,0,0,1,0),(2.9,0,0,0,1))):
            im=R(v,a,ph,go,w,d); S.paste(im,(i*464,j*400),im)
    S.save('sheet.png')
