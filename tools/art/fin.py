import subprocess,sys
from PIL import Image,ImageFilter,ImageEnhance
import numpy as np
J={'cover':(0,1920,1080),'tall':(1,1080,1920),'l1':(2,1280,720),'l2':(3,1280,720),'l3':(4,1280,720),'l4':(5,1280,720),'l5':(6,1280,720)}
for n in sys.argv[1:] or J:
    k,w,h=J[n]; subprocess.run(['./cov','t.ppm',str(k),str(w),str(h),'1']); im=Image.open('t.ppm').convert('RGB')
    # the finish a camera would give it: bloom, a little teal in the blacks, a vignette, grain
    lo=im.resize((w//4,h//4)); br=lo.point(lambda v:max(0,v-165)*2.6).filter(ImageFilter.GaussianBlur(9)).resize((w,h),Image.BICUBIC); br2=lo.point(lambda v:max(0,v-165)*2.6).filter(ImageFilter.GaussianBlur(28)).resize((w,h),Image.BICUBIC)
    a=np.asarray(im,dtype=np.float32)/255; a=1-(1-a)*(1-.34*np.asarray(br,dtype=np.float32)/255)*(1-.26*np.asarray(br2,dtype=np.float32)/255)
    l=a.mean(2,keepdims=True); a=a+(1-l)**3*np.array([-.012,.004,.014],dtype=np.float32); a=np.clip(a,0,1); a=a*a*(3-2*a)*.45+a*.55
    y,x=np.mgrid[0:h,0:w].astype(np.float32); d=((x/w-.5)**2*1.5+(y/h-.5)**2*1.6)[...,None]; a*=1-.75*np.clip(d-.10,0,1)
    g=np.random.default_rng(4).normal(0,1,(h,w,1)).astype(np.float32); a+=g*.013
    Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(f'fin_{n}.png'); print(n,flush=True)
