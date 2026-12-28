import base64,io
from PIL import Image
from playwright.sync_api import sync_playwright
R=open('bake/relief.js').read(); out={}
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(); g.on('pageerror',lambda e:print('ERR',str(e)[:200])); g.route('**/fonts.g*/**',lambda r:r.abort()); g.goto('file:///home/claude/slack/index.html'); g.evaluate("endSplash()"); g.add_script_tag(content="(()=>{"+R+"\n;window.zRL=relief})()")
    ks=g.evaluate("Object.keys(EMB)"); print(ks)
    for i,k in enumerate(ks):
        out['e_'+k]=g.evaluate("""([k,i])=>{const S=.46,ink='#1d1614',P=EMB[k].a.map(([d,c,s,w])=>`<path d="${d}" fill="${c?(c==='#16100f'?ink:c==='#efe5d2'||c==='#ffffff'?'#b9ad96':c):'none'}"${s&&!c?` stroke="${s==='#16100f'?ink:s==='#efe5d2'?'#b9ad96':s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`:''} data-m="paint"/>`).join('');const s=`<g transform="scale(${S})"><circle cx="50" cy="50" r="49" fill="#2a2523" data-m="dark"/><circle cx="50" cy="50" r="44.5" fill="${FACTIONS[k].col}" data-m="cloth"/>${P}</g>`;return zRL(s,46,46,{seed:i+3,m:'paint',fold:.25,rust:.6}).toDataURL('image/png')}""",[k,i])
    for i,k in enumerate(['baby','hard','hell','core']):
        out['m_'+k]=g.evaluate("""([k,i])=>{let M=MODES[k],s=M.i;const v=(M.c||'').match(/--mk1:(#\\w+);--mk2:(#\\w+)/)||[,'#5d6148','#c9a35a'];s=s.replace(/var\\(--mk1,#\\w+\\)/g,v[1]).replace(/var\\(--mk2,#\\w+\\)/g,v[2]).replace(/<g class="flm">.*?<\\/g>/,'').replace(/#0f0d0c/g,'#17100e').replace(/fill="none" stroke="#17100e" stroke-width="8"/,'fill="none" stroke="#5a3a40" stroke-width="7"').replace(/<path [^>]*stroke="#fff"[^>]*>/g,'').replace(/<path [^>]*opacity="[^>]*>/g,'');const m=k==='baby'?'poly':'rubber';s=s.replace(new RegExp('fill="'+v[2]+'"','g'),'fill="'+v[2]+'" data-m="glass"').replace(/fill="#b3271b"/g,'fill="#8a2a1c" data-m="bone"');return zRL(`<g transform="translate(2,6) scale(.92)">${s}</g>`,64,70,{seed:i+31,m}).toDataURL('image/png')}""",[k,i])
    b.close()
import os; os.makedirs('badge',exist_ok=True); n=0
o=Image.new('RGB',(1500,520),(24,20,19)); x=0
for i,(k,u) in enumerate(out.items()):
    im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA'); im.save(f'badge/{k}.png'); 
    q=im.resize((140,140*im.height//im.width)); o.paste(q,((i%10)*148+4,(i//10)*190+4),q); q=im.resize((40,40*im.height//im.width)); o.paste(q,((i%10)*50+4,420),q)
o.save('c.png')
