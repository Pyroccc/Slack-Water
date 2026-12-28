import base64
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':1280,'height':720}); g.on('pageerror',lambda e:print('ERR',str(e)[:300])); g.route('**/fonts.g*/**',lambda r:r.abort()); g.goto('file:///home/claude/slack/index.html'); g.evaluate("endSplash()"); g.add_script_tag(content=open('paint.js').read()); g.evaluate("u=>new Promise(r=>{const i=new Image();i.onload=()=>{window.GUARD=i;r()};i.src=u})",'data:image/png;base64,'+base64.b64encode(open('/home/claude/sculpt/guard.png','rb').read()).decode())
    for n,a in (('key','1280,720,false,1.5'),('keyp','430,860,true,2.2')):
        u=g.evaluate(f"paintCover({a})"); open(n+'.png','wb').write(base64.b64decode(u.split(',')[1]))
    b.close()
