import subprocess,numpy as np,sys,io,base64
from PIL import Image
P={'anvil':(80,46,44,23,32),'astand':(81,40,68,20,56),'basin':(82,72,60,36,38),'candl':(83,34,34,17,22),'chain':(84,52,38,26,22),'cooler':(86,30,58,15,48),'cushion':(87,44,30,22,17),'forge':(88,80,90,40,62),'gauge':(89,56,80,28,58),'mannq':(90,34,66,17,56),'plantp':(91,56,64,28,48),'scope':(92,56,72,28,56),'shroud':(93,56,92,28,76),'stove':(94,44,74,22,60),'valve':(95,56,56,28,38),'vat':(96,48,58,24,44),'willard':(97,54,102,27,84),'cannon':(98,86,60,43,38),'anchor':(99,66,66,33,48),'totem':(100,50,104,25,90),'wheelp':(102,56,72,28,52)}
def R(n,px,aa):
    v,W,H,ox,oy=P[n]; subprocess.run(['./prop','/tmp/pp.ppm','-1',str(v),'0','0','1',str(px),str((int(W*px)+.2)/px),str((int(H*px)+.2)/px),str(ox),str(oy),'.13','.15','.14','0','0','0','0','0',str(aa)],check=True,stdout=subprocess.DEVNULL); return Image.fromarray(np.frombuffer(open('/tmp/pp.ppm','rb').read(),np.uint8).reshape(int(H*px),int(W*px),4),'RGBA')
if __name__=='__main__':
    if sys.argv[1]=='s':
        S=Image.new('RGB',(1540,960),(74,75,71)); x=y=0
        for i,n in enumerate(P):
            im=R(n,3,1); S.paste(im,(i%7*220+(220-im.width)//2,i//7*320+(320-im.height)//2),im)
        S.save('sheet.png')
    else:
        o=[]
        for n in P:
            im=R(n,3.2,3); f=io.BytesIO(); im.save(f,'WEBP',quality=80,method=6); v,W,H,ox,oy=P[n]; o.append(f"{n}: [{ox}, {oy}, {W}, {H}, '{base64.b64encode(f.getvalue()).decode()}']")
        open('out/props2.txt','w').write(',\n'.join(o)); print(sum(map(len,o)))
