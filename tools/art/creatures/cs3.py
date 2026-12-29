import sys
from bs3 import R
from PIL import Image
SZ={60:(84,56,42,34),61:(100,112,50,86),62:(84,108,42,88),63:(92,104,46,82),64:(124,122,62,92),65:(100,84,50,57),66:(92,108,46,84),67:(104,66,52,42)}
if __name__=='__main__':
    vs=[int(x) for x in sys.argv[1].split(',')]; px=3.2; S=Image.new('RGB',(1560,sum(int(SZ[v][1]*px) for v in vs)),(88,90,85)); y=0
    for v in vs:
        W,H,ox,oy=SZ[v]
        for i,(a,ph,go,w,d) in enumerate(((.4,1,1,0,0),(1.9,0,0,0,0),(5.1,0,0,1,0),(2.9,0,0,0,1))): im=R(v,a,ph,go,w,d,px,1,W,H,ox,oy); S.paste(im,(i*390+(390-im.width)//2,y),im)
        y+=int(H*px)
    S.save('s3.png')
