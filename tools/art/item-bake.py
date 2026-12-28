import sys,base64,json,os
from concurrent.futures import ProcessPoolExecutor
from playwright.sync_api import sync_playwright
R=open('/home/claude/bake/relief.js').read(); N=open('/home/claude/bake/draw.js').read() if os.path.exists('/home/claude/bake/draw.js') else ''
LIST="""()=>{const L=[];const it=(k,o)=>L.push(k);for(const k in GUNS)it(k);for(const k in SUITS)it(k);for(const k in HATS)it(k);for(const k in PACKS)it(k);for(const k in ITEMS)it(k);for(const k in DRIFT)it('d_'+k);for(const k in HIDES)it(k);for(const k in partArt)it('p_'+k);return [...new Set(L)]}"""
SRC="""k=>{const q=k.slice(2),W=typeof BK!=='undefined'?BK:{};let s='',w=40,h=40,z=SIZE[k]||[1,1];if(W[k]){s=W[k]();}else if(k.startsWith('d_'))s=DA[q]();else if(k.startsWith('p_'))s=partArt[q]();else if(HIDES[k])s=hideArt(k);else if(ITEMS[k]?.t==='ammo')s=ammoArt({k}).replace(/<text.*?<\\/text>/,'');else s=(ART[k]||ART.scrap)();if(k==='p_barrel')z=[2,1];if(k.startsWith('d_'))z=[1,1];const MM={cloth:'cloth',oilskin:'cloth',plate:'steel',metal:'steel',can:'paint',tools:'leather',pills:'poly',rubber:'rubber',bell:'brass',wood:'wood',paper:'paper',glass:'glass',food:'food',bone:'bone'};return [s,z[0]*40,z[1]*40,MM[MATK?.[k]]||null]}"""
def work(ks):
    out={}
    with sync_playwright() as p:
        b=p.chromium.launch(); g=b.new_page(viewport={'width':900,'height':700}); g.on('pageerror',lambda e:print('ERR',str(e)[:200])); g.route('**/fonts.g*/**',lambda r:r.abort()); g.goto('file:///home/claude/slack/index.html'); g.evaluate("endSplash();document.body.style.zoom=1"); g.add_script_tag(content="(()=>{"+R+"\n;"+(N or "const BK={},OPT={};")+"\n;window.zRL=relief;window.zOPT=OPT;window.zSR="+SRC+"})()")
        for i,k in ks:
            try: out[k]=g.evaluate("async([k,i])=>{const [s,w,h,m]=zSR(k),o=(zOPT[k])||{};const c=zRL(s,w,h,{m:o.m||m,seed:i+1,...o});return c.toDataURL('image/png')}",[k,i])
            except Exception as e: print('FAIL',k,str(e)[:200])
        b.close()
    return out
if __name__=='__main__':
    with sync_playwright() as p:
        b=p.chromium.launch(); g=b.new_page(); g.route('**/fonts.g*/**',lambda r:r.abort()); g.goto('file:///home/claude/slack/index.html'); L=g.evaluate(LIST); b.close()
    sel=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1]!='all' else None
    T=[(i,k) for i,k in enumerate(L) if not sel or k in sel or any(s.endswith('*') and k.startswith(s[:-1]) for s in sel)]
    os.makedirs('png',exist_ok=True)
    with ProcessPoolExecutor(2) as ex:
        for o in ex.map(work,[T[0::2],T[1::2]]):
            for k,u in o.items(): open(f'png/{k}.png','wb').write(base64.b64decode(u.split(',')[1]))
    print(len(T))
