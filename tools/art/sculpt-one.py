import subprocess,sys
from PIL import Image
def R(name,sc,var=0,op=0,lit=0,seed=1,px=4,box=(90,86,45,62),col=(.2,.22,.22)):
    o=subprocess.run(['./sc','t.raw']+[str(v) for v in (sc,var,op,lit,seed,px,*box,*col)],capture_output=True,text=True).stdout.split(); im=Image.frombytes('RGBA',(int(o[0]),int(o[1])),open('t.raw','rb').read()); im.save(f'{name}.png'); return im
