import subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
S=176; N='breath plumb cork starch rivet hush pane bobbin selvage punch whistle gauge wick usb page sup scope'.split()
def f(k): d=subprocess.run(['./drc',str(k),str(S)],capture_output=True).stdout; im=Image.frombytes('RGBA',(S,S),d); im.save(f'dr/{N[k]}.png'); return im
L=list(ThreadPoolExecutor(2).map(f,range(17))); W=Image.new('RGBA',(7*S,3*S),(26,22,20,255))
for i,m in enumerate(L): W.alpha_composite(m,((i%7)*S,(i//7)*S))
W.save('dr/all.png')
