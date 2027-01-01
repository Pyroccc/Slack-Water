import sys,os
from playwright.sync_api import sync_playwright
from PIL import Image,ImageFilter,ImageEnhance,ImageDraw
import numpy as np
os.makedirs('tipout',exist_ok=True)
SET="""()=>{frame=()=>{};hurtMe=()=>{};think=()=>{};bleedFx=bleedFx;G.nextTurn=9e3;document.querySelector('.hud').style.display='none';X.fillText=()=>{};X.strokeText=()=>{};G.hint=0;G.hintC=0;worldArrow=()=>{};L_={ox:-900,oy:-900,x:-900,y:-900};document.head.insertAdjacentHTML('beforeend','<style>#siltb,#silte,#where,.place,#notes{display:none!important}</style>');G.suit={k:'linesman',suit:1,cond:90,up:{arm:0,lin:0,har:0},id:1};G.head={k:'pot',hat:1,cond:90,id:2};
window.BEX=(k,x,y,o={})=>{const e=mkBeast(k,x,y);Object.assign(e,{vis:1,hid:0,ang:Math.atan2(G.y-y,G.x-x)},o);ents.push(e);return e};
window.MANX=(f,x,y,o={})=>{const e=mkMan(f,x,y);Object.assign(e,{x,y,hx:x,hy:y,vis:1,ang:Math.atan2(G.y-y,G.x-x)},o);ents.push(e);return e};
window.spot=(r=95)=>{for(let i=0;i<9000;i++){const x=R(900,W-900),y=R(900,H-900);if(x>(bankAt(Math.floor(y/CH))+.4)*CW&&clear_(x,y,r)&&clear_(x+60,y+60,40)&&clear_(x+120,y+120,40)&&!G.snags.some(s=>hyp(s.x-x,s.y-y)<300)&&!inAnyBase(x,y))return[x,y]}};
window.room=(x,y,r)=>{for(const L of grid.values())for(const s of L){const a=x<s.x?s.x-x:x>s.x+s.w?x-s.x-s.w:0,b=y<s.y?s.y-y:y>s.y+s.h?y-s.y-s.h:0;if(Math.hypot(a,b)<r&&s.pr!=='sandb')return false}return true};window.wide=(r=150)=>{let b=null;for(let i=0;i<70;i++){const p=spot(70);if(!p)break;[G.x,G.y]=p;go(2,p[0],p[1]);if(room(p[0]+30,p[1]+30,r))return p;b=p}return b};window.coverSpot=()=>{for(let i=0;i<70;i++){const p=spot(60);[G.x,G.y]=p;go(2,p[0],p[1]);for(const L of grid.values())for(const s of L)if((s.pr==='sandb'||s.pr==='front'||s.pr==='low'||s.t==='low')&&Math.hypot(s.x-G.x,s.y-G.y)<600&&s.x>900&&!inAnyBase(s.x,s.y)&&rm2(s,95))return s}};window.rm2=(q,r)=>{const x=q.x+q.w/2+20,y=q.y+q.h/2+20;for(const L of grid.values())for(const s of L){if(s===q)continue;const a=x<s.x?s.x-x:x>s.x+s.w?x-s.x-s.w:0,b=y<s.y?s.y-y:y>s.y+s.h?y-s.y-s.h:0;if(Math.hypot(a,b)<r)return false}return true};window.inAnyBase=(x,y)=>Object.keys(FACTIONS).some(f=>{const m=campOf(f);return Math.hypot(m.x-x,m.y-y)<900});
window.go=(n,cx,cy,t)=>{running=true;for(let i=0;i<n;i++){const P=[G.x,G.y,G.ang];update(1/60);[G.x,G.y,G.ang]=P;tick+=0;last+=16.7;camx=cx;camy=cy;draw()}};window.addEventListener('mousemove',()=>{});window.SHO=(cx,cy)=>{L_={ox:-900,oy:-900,x:-900,y:-900};try{cross=null}catch(e){}camx=cx;camy=cy;running=true;draw()}}"""
S={
'beast':"()=>{const [x,y]=wide(110);G.x=x;G.y=y;ents.length=0;G.t=990;const e=BEX('gullet',x+62,y-8);G.ang=Math.atan2(e.y-y,e.x-x);window.C=[x+30,y-4];go(12,...C);e.ang=Math.atan2(y-e.y,x-e.x);e.par=.3;e.x=x+62;e.y=y-8}",
'dodge':"()=>{const [x,y]=wide(130);G.x=x+10;G.y=y+26;ents.length=0;G.t=1010;const e=BEX('spindle',x+96,y-24);window.C=[x+44,y+2];go(12,...C);e.x=x+96;e.y=y-24;e.ang=Math.atan2(y-e.y,x-e.x);e.rw=.2;e.rw0=.6;e.ca=e.ang;G.ang=e.ang+3.14;moving=130;G.step=1.1}",
'man':"()=>{const c=coverSpot();const x=c.x+c.w/2,y=c.y+c.h/2,l=c.w>c.h;G.x=l?x:x+c.w/2+13;G.y=l?y+c.h/2+13:y;ents.length=0;G.t=1020;crouch=1;const e=MANX('meri',l?x+30:x-135,l?y-135:y+20,{});G.ang=Math.atan2(e.y-G.y,e.x-G.x);window.C=[(G.x+e.x)/2,(G.y+e.y)/2];go(8,...C);e.ang=Math.atan2(G.y-e.y,G.x-e.x);e.fl=.06;crouch=1;bullets.length=0;const a=e.ang;for(const [d,o] of [[38,0],[74,5],[104,-4]])bullets.push({x:e.x+Math.cos(a)*d-Math.sin(a)*o,y:e.y+Math.sin(a)*d+Math.cos(a)*o,sx:-9999,sy:0,vx:Math.cos(a)*1050,vy:Math.sin(a)*1050,v:1050,dmg:30,z:38,left:200,owner:e})}",
'bleed':"()=>{const [x,y]=wide(110);G.x=x;G.y=y;ents.length=0;G.t=1000;G.ang=.9;for(let i=0;i<7;i++)decal(x+R(-10,26),y+R(-10,26),.5+rnd()*.5,'#5a120d');window.C=[x+6,y-4];G.bleed=2;hitv=[R(0,300),0];go(8,...C);using={k:Object.keys(ITEMS).find(k=>/bandage/i.test(ITEMS[k].name)),t:1,T:2,n:0};go(6,...C);for(let i=0;i<26;i++)drops.push({x:x+R(-4,10),y:y+R(-4,10),z:R(2,34),vx:0,vy:0,vz:0,c:'#6a1510',s:R(1,2.6)})}",
'snag':"()=>{const C0=CARS.filter(c=>!inAnyBase(c.x,c.y)).sort((a,b)=>CARS.filter(q=>hyp(q.x-b.x,q.y-b.y)<260).length-CARS.filter(q=>hyp(q.x-a.x,q.y-a.y)<260).length)[3];const x=C0.x+40,y=C0.y+40;G.snags.length=1;const s=G.snags[0];Object.assign(s,{k:'gyre',x,y});nsT=-9;ents.length=0;G.t=1000;G.x=x+118;G.y=y+70;G.ang=Math.atan2(y-G.y,x-G.x);window.C=[x+34,y+18];go(60,...C)}",
'silt':"()=>{const z=SILTS[0];let x,y;for(let i=0;i<4000;i++){x=(z.c0+rnd()*(z.c1-z.c0+1))*CW;y=(z.r0+rnd()*(z.r1-z.r0+1))*CH;if(clear_(x,y,130))break}G.x=x;G.y=y;ents.length=0;G.t=980;G.silt=50;BEX('crab',x+70,y-40);BEX('crab',x+100,y+20);gases.push({x:x+80,y:y-10,l:2,T:3.4,r:80,e:ents[0]});G.ang=-.3;window.C=[x+40,y-6];go(30,...C)}",
'out':"()=>{const [x,y]=wide(170);G.x=x-330;G.y=y+60;ents.length=0;G.t=1040;MANX(OUT[0],x+14,y-26,{ang:1.2});MANX(OUT[1],x+40,y+14,{ang:.8});MANX(OUT[1],x-26,y+34,{ang:.5});window.C=[x+8,y+4];go(10,...C);for(const e of ents)e.ang=.7+e.id%3*.25}",
'base':"()=>{const m=campOf(G.f);G.x=m.x+70;G.y=m.y+110;G.ang=-2;G.t=1060;window.C=[m.x+10,m.y+10];go(20,...C)}",
'turn':"()=>{const o=DOORL.find(d=>!d.base&&!d.mine&&d.c==='s'&&openAt(d.cx,d.cy+50,14)&&openAt(d.cx-50,d.cy+70,20)&&!inAnyBase(d.cx,d.cy));o.a=o.want=1;(G.drs??={})[o.id]=1;G.x=o.cx-10;G.y=o.cy+52;G.ang=-1.4;ents.length=0;G.t=1100;G.turn=1;G.turnT=9;G.step=1.2;moving=130;window.C=[o.cx+6,o.cy+26];go(40,...C);G.turn=2;for(let i=0;i<20;i++){tick+=1/60;last+=16;moving=130;draw()}}",
'strafe':"()=>{const [x,y]=spot();G.x=x;G.y=y;ents.length=0;G.t=1000;const e=MANX('coll',x+120,y-50);window.C=[x+55,y-18];G.ang=Math.atan2(-50,120);stance=1;go(10,...C);G.step=1.1;moving=110;const a=G.ang;for(const d of [60,100])bullets.push({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,sx:-9999,sy:0,vx:Math.cos(a)*1050,vy:Math.sin(a)*1050,v:1050,dmg:30,z:38,left:200,owner:P0})}",
'void':"()=>{stance=0;const [x,y]=wide(130);G.x=x-20;G.y=y+40;ents.length=0;G.t=1150;const e=BEX('vacant',x+60,y-30,{mode:'charge',ph:.3});window.C=[x+18,y+2];G.ang=-.8;go(8,...C);Object.assign(e,{x:x+60,y:y-30,vis:1,hid:0,mode:'charge',ph:.3})}",
'mind':"()=>{const [x,y]=wide(190);G.x=x;G.y=y;ents.length=0;G.t=60;G.ang=.9;window.C=[x+4,y-4];for(const [a,b] of [[-62,-50],[78,-44],[30,74]])BEX('vacant',x+a,y+b,{mode:'charge',ph:.3});go(8,...C);for(const e of ents){e.vis=1;e.hid=0;e.mode='charge';e.ph=.3}}",
'turf':"()=>{const f='meri',m=campOf(f);G.x=m.x+420;G.y=m.y+420;ents.length=0;G.t=1030;window.C=[m.x+150,m.y+150];MANX(f,m.x+110,m.y+170,{ang:.8});MANX(f,m.x+190,m.y+120,{ang:.6});MANX(f,m.x+150,m.y+220,{ang:.9});go(20,...C)}"}
Z={'base':1.5,'snag':1.9,'turf':1.9,'man':2.3,'strafe':2.5,'turn':2.2}
def grade(im):
    a=np.asarray(im.convert('RGB'),dtype=np.float32)/255; h,w=a.shape[:2]
    l=a.mean(2,keepdims=True); a=np.clip(a*1.22,0,1); a=a*a*(3-2*a)*.5+a*.5; a=a+(1-l)*np.array([-.006,0,.012],dtype=np.float32)
    y,x=np.mgrid[0:h,0:w].astype(np.float32); d=((x/w-.5)**2*1.7+(y/h-.5)**2*1.9)[...,None]; a*=1-.85*np.clip(d-.08,0,1)
    return Image.fromarray((np.clip(a,0,1)*255).astype('uint8'))
if __name__=='__main__':
    want=sys.argv[1].split(',') if len(sys.argv)>1 else list(S)
    with sync_playwright() as p:
        b=p.chromium.launch()
        for k in want:
            g=b.new_page(viewport={'width':620,'height':300},device_scale_factor=2,has_touch=True,is_mobile=True); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:160])); g.route('**/fonts.g*/**',lambda r:r.abort()); g.goto('file:///home/claude/slack/index.html')
            g.evaluate("endSplash(),SET.tips=0;SET.gfx=2;SCR.res=9999;SET.ask=0;$('#start').click();$('#tipok')?.click();void 0"); g.wait_for_timeout(1200)
            try:
                g.evaluate("z=>{size();zoom=z;const s0=size;size=()=>{s0();zoom=z}}",Z.get(k,2.7)); g.evaluate(SET); g.evaluate(S[k]); g.wait_for_timeout(1800); g.evaluate("()=>{zoom=zoom;running=true;SHO(...C);SHO(...C)}"); g.screenshot(path='/tmp/tip.png'); grade(Image.open('/tmp/tip.png')).save(f'tipout/{k}.png')
            except Exception as e: print(k,str(e)[:300])
            print(k,er[:2],flush=True); g.close()
    T=[k for k in S if os.path.exists(f'tipout/{k}.png')]; W=Image.new('RGB',(620*3,300*((len(T)+2)//3)))
    for i,k in enumerate(T): W.paste(Image.open(f'tipout/{k}.png').resize((620,300)),(i%3*620,i//3*300))
    W.save('/tmp/tips.png')
