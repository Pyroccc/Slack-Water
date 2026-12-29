// Slack Water: the portrait on the character screen. Sculpted and lit on the graphics chip, and only while that screen is open. The street still draws you the quick way.
const PT_FS = `precision highp float;
uniform vec2 uR;uniform vec3 uCam;uniform float uAA;uniform float uJ,uC,uK,uB,uA,uY,uFm,uBuild;uniform vec4 uN,uE,uM;uniform vec2 uE2,uN2;uniform vec3 uI,uS,uH,uCo;uniform int uHs,uBd,uPose;uniform sampler2D uG;uniform vec4 uGt;uniform vec4 uGp;
#define PI 3.14159265
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.03+3.1)*.3+ns(p*4.1+7.7)*.2;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float ell(vec3 p,vec3 r){float k=length(p/r),l=length(p/(r*r));return k*(k-1.)/max(l,1e-4);}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float g3(vec3 p,vec3 c,vec3 r){p=(p-c)/r;return exp(-dot(p,p));}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 ec(){return vec3(.315*uE2.x,-.005,.548);}
float lidO; float lipD; float eyeU;
float skull(vec3 p){vec3 q=vec3(abs(p.x),p.yz);
 float d=ell(p-vec3(0,.31,-.16),vec3(.785,.80,.94)-uFm*vec3(.025,.02,.03));
 d=smin(d,ell(p-vec3(0,-.20,.14),vec3(.59,.86,.63)),.24);
 vec3 ja=vec3(.470*uJ-.045*uFm,-.47,.02),ch=vec3(.09,-.95-uC,.45);
 d=smin(d,cap(q,ja,ch,.150,.145),.26);
 d=smin(d,ell(p-vec3(0,-.985-uC,.525),vec3(.155+.075*(1.-uFm)*uJ,.125,.135)),.17);
 d-=.050*g3(q,vec3(.45,-.15,.46),vec3(.17,.12,.2));
 d+=(.010+.062*uK)*g3(q,vec3(.45,-.44,.46),vec3(.17,.20,.24));
 d-=(.012+.036*uB)*g3(q,vec3(.27,.175,.66),vec3(.21,.075,.2));
 d+=.035*g3(q,vec3(.66,.22,.36),vec3(.14,.22,.22));
 return d;}
float face(vec3 p){vec3 q=vec3(abs(p.x),p.yz);float d=skull(p);
 vec3 c=ec();
 d+=.105*g3(q,vec3(c.x,.01,.66),vec3(.165,.105,.22))+.05*g3(q,vec3(.155,.03,.66),vec3(.07,.09,.2));
 d-=.018*uY*g3(q,vec3(c.x,-.165,.64),vec3(.13,.045,.2));
 // muzzle
 d=smin(d,ell(p-vec3(0,-.635,.50),vec3(.27,.23,.20)),.16);
 // nose: width, length, bridge, tip
 float nl=uN.y,ty=-.37*nl;vec3 br=vec3(0,.07,.635+.035*uN.z),md=vec3(0,ty*.45,.735+.045*uN.z),tp=vec3(0,ty+.045*uN.w,.86+.02*uN2.x);
 float nw=.052+.016*(uN.x-1.);float n=smin(cap(p,br,md,nw,nw+.006),cap(p,md,tp,nw+.006,.066),.05);
 n=smin(n,length((p-tp)*vec3(1.,1.05,1.))-(.078+.020*(uN2.x)),.055);
 vec3 al=vec3(.098*uN.x,ty-.022+.02*uN.w,.752);n=smin(n,ell(q-al,vec3(.056,.056,.078)),.045);
 n=smin(n,cap(p,tp+vec3(0,-.055,-.03),vec3(0,ty-.085,.70),.030,.034),.04);
 d=smin(d,n,.085);
 d=smax(d,-ell(q-vec3(.050*uN.x+.004,ty-.088+.02*uN.w,.795),vec3(.030,.030,.052)),.022);
 d+=.010*g3(q,vec3(.135*uN.x,ty+.005,.74),vec3(.028,.06,.08));
 // philtrum
 d+=.013*g3(q,vec3(0,-.545,.74),vec3(.028,.05,.12))-.005*g3(q,vec3(.048,-.55,.74),vec3(.022,.05,.12));
 // lips
 float mw=.215*uM.x,x=q.x/mw,my=-.660+uM.w*.055*x*x-.012*(1.-uM.w)*x*x*0.;float zc=.722-.120*x*x;
 float ta=sqrt(max(0.,1.-x*x*.96));
 float up=(.030+.036*uM.y)*ta*(1.-.22*exp(-x*x*60.)),lo=(.038+.046*uM.z)*ta;
 vec3 lq=vec3(0,p.y-my,p.z-zc);
 float lu=length(vec2((lq.y-up*.62)/1.,lq.z*.72+.012))-up*.86-.004,ll=length(vec2((lq.y+lo*.78)/1.,lq.z*.74+.004))-lo*.88-.004;
 float lp=min(lu,ll);lp=max(lp,q.x-mw);lipD=lp+max(0.,.02-ta*.1);
 d=smin(d,lp-.002,.034);
 d+=.024*exp(-pow((p.y-my)/.0085,2.))*smoothstep(1.12,.82,x)*step(.5,p.z);
 d+=.012*g3(q,vec3(mw*1.06,my+.004,.62),vec3(.03,.03,.1));
 d+=.020*g3(q,vec3(0,my-.125,.70),vec3(.14,.035,.1));
 // years: folds from the nose, lines at the eyes, brow
 {vec2 a=vec2(.145,-.42),b=vec2(.30,-.74);vec2 pa=q.xy-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);float e=length(pa-ba*h-vec2(.03*sin(h*PI),0));d+=(.004+.022*uY)*exp(-e*e*1500.)*step(.3,p.z)*sin(clamp(h,.05,.95)*PI);}
 if(uY>.3&&p.z>.4){d+=.0055*(uY-.2)*exp(-pow((abs(fract(p.y*9.+.18*cos(p.x*5.))-.5)),2.)*60.)*g3(p,vec3(0,.52,.7),vec3(.34,.16,.4));}
 // eyelids
 vec3 e=q-c;float u=e.x/(.150*uE.y),yy=e.y-uE.z*.33*e.x;float hh=.058*uE.x,k=max(0.,1.-u*u);float skew=1.-.16*u;
 float upy=hh*pow(k,.62)*skew,loy=-hh*.62*pow(k,.75);
 float lid=length(e)-.1445;lid=max(lid,-e.z);
 float fold=upy+.040-.022*uE.w;
 d=smin(d,lid,.036);
 d+=.013*(1.-.75*uE.w)*exp(-pow((yy-fold)/.0095,2.))*smoothstep(1.25,.7,abs(u))*step(.0,e.z);
 d-=(.026*uE.w+.012*uY)*g3(e,vec3(.03,.105,.10),vec3(.13,.040,.12));
 float o=min(upy-yy,yy-loy)-.06*smoothstep(.90,1.12,abs(u));lidO=e.z>0.&&abs(u)<1.4?o:-1.;eyeU=yy;
 d=smax(d,min(o,e.z-.015),.010);
 // ears
 vec3 r=q-vec3(.735,-.06,-.12);r.xz=rot(-.30)*r.xz;r.xy=rot(.10)*r.xy;float er=ell(r,vec3(.055,.265,.150));er=smax(er,-ell(r-vec3(.052,.02,.02),vec3(.045,.185,.095)),.03);er=smin(er,ell(r-vec3(.0,-.02,.10),vec3(.03,.08,.04)),.03);er=smin(er,ell(r-vec3(.0,-.23,.03),vec3(.035,.06,.05)),.05);
 d=smin(d,er,.05);
 // neck
 float nr=mix(.475,.375,uFm);float nk=cap(p,vec3(0,-.75,-.16),vec3(0,-1.95,-.27),nr*.97,nr*1.06);nk=smin(nk,cap(q,vec3(.45,-.62,-.14),vec3(.07,-1.80,.17),.075,.075),.13);nk-=(1.-uFm)*.045*g3(p,vec3(0,-1.32,.26),vec3(.07,.09,.12));
 d=smin(d,nk,.11);
 return d;}
float hairD; 
float strand(vec3 p){if(uHs>=8&&uHs<=9&&p.z>-1.02){float a=atan(p.x,p.y-.25+.25*p.z);return ns(vec3(a*17.,p.z*1.6,2.))*.6+ns(vec3(a*44.,p.z*2.,5.))*.4;} // direction the hair lies in, as fine lines
 float a=atan(p.x,p.z-.0);float r=length(p-vec3(0,.36,-.16));return ns(vec3(a*22.,p.y*2.2,r*3.))*.6+ns(vec3(a*52.,p.y*3.,r*5.))*.4;}
float shell(vec3 p,float t){return ell(p-vec3(0,.32,-.17),vec3(.785,.80,.94)-uFm*vec3(.025,.02,.03)+t);}
float hline(vec3 p,float z0,float side){ // negative where hair may grow
 float ax=abs(p.x);float yb=-.42+.12*smoothstep(.2,.7,ax);
 float f=smoothstep(-.05,.42,p.z);float lim=mix(yb,.69-.24*ax*ax+(1.-uFm)*(1.-uFm)*.05*exp(-pow((ax-.42)/.12,2.)),smoothstep(.10,.44,p.z));
 float sb=smoothstep(.02,.20,p.z)*smoothstep(.50,.24,p.z);lim=mix(lim,min(lim,side),sb*step(.5,ax));return (lim-p.y);}
float hair(vec3 p){vec3 q=vec3(abs(p.x),p.yz);float s=strand(p),d=1e3;s=mix(s,ns(vec3(p.x*7.,p.y*3.,p.z*7.)),.35);int H=uHs;
 if(H==2)return d;
 float hl=hline(p,.4,-.12);if(H==6||H==7||H==3){float w=p.x-(H==3?-.36:.10);float part=.98-1.05*pow(abs(w),1.25)*(H==3?(w>0.?.30:1.1):1.);hl=mix(hl,max(hl*0.+part-p.y,(.80-.20*p.x*p.x)*0.+part-p.y),smoothstep(.12,.42,p.z)*step(abs(p.x),.62)*(H==3?.45:.9));}float cut=hl-.05*(ns(vec3(p.x*8.,1.,p.z*8.))-.5);float tp=smoothstep(.0,.34,-cut);
 if(H==0){float cl=ns(vec3(p.x*5.5+p.z*3.,p.y*2.5-p.z*2.,p.z*4.));float t=(.022+.110*smoothstep(.35,1.05,p.y))*(.20+.80*tp)+(.022+.055*smoothstep(.4,.9,p.y))*(s-.4)+.085*(cl-.45)*smoothstep(.45,.95,p.y);d=smax(shell(p,t),cut*.7,.05);}
 
 if(H==13){float cl=ns(vec3(p.x*5.5+p.z*3.,p.y*2.5-p.z*2.,p.z*4.));float t=.03+.17*smoothstep(.45,1.05,p.y)*(.45+.55*tp)+.075*(s-.4)+.09*(cl-.45);d=smax(shell(p,t),max(max(cut*.75,(.60-.05*p.z-p.y)*.9),(q.x-.50-.12*(p.y-.6))*.8),.12);}
 else if(H==3){float t=(.03+.10*smoothstep(.3,1.1,p.y)*(1.-.4*smoothstep(-.2,-.5,p.x)))*(.3+.7*tp)+.045*(s-.4);d=smax(shell(p,t),cut*.75,.05);float sw=cap(p,vec3(-.34,.98,.62),vec3(.46,.84,.52),.13,.10);sw=smin(sw,cap(p,vec3(.46,.84,.52),vec3(.70,.50,.18),.10,.06),.1);d=smin(d,sw+.03+.12*(.5-ns(vec3(p.x*3.+p.y*4.,p.y*9.,p.z*7.)))+.05*(.5-s),.14);d+=.05*exp(-pow((p.x+.40+.05*p.z)/.025,2.))*smoothstep(.6,.9,p.y);}
 else if(H==4){float c=.13*(ns(p*8.5)-.5)+.09*(ns(p*19.)-.5);d=smax(shell(p,.17+.10*smoothstep(.2,1.,p.y)),cut*.7-.03,.08)+c;}
 else if(H==5){float c=.05*(ns(p*7.)-.5)+.09*(ns(p*24.)-.5);d=ell(p-vec3(0,.56,-.20),vec3(1.22,1.10,1.18));d=smax(d,-(ell(p-vec3(0,-.10,.62),vec3(.62,.93,.62))),.10);d=smax(d,-.42-p.y,.1)+c;}
 else if(H==6||H==7){float L=H==6?-1.45:-2.75;float t=(.05+.07*tp)+.07*(s-.4);d=smax(shell(p,t),(p.z>.22?cut*.75:-1.),.05);
  float dn=smoothstep(.5,L,p.y),wv=.05*sin(p.y*3.4+q.x*2.5+sign(p.x)*.6)*dn;vec3 k=q;k.x+=wv;
  float yy=clamp(p.y,L+.35,.35);float hw=mix(.80,.86,dn)-.30*smoothstep(L+.9,L,p.y),hd=.60;vec3 e=vec3(k.x,p.y-yy,p.z+.30+.10*dn);
  float bk=(length(vec3(e.x/hw,e.y/.40,e.z/hd))-1.)*.42;
  bk=smax(bk,-(length(vec3(q.x/(.60+.05*dn),(p.y+.45)/1.45,(p.z-.55)/.86))-1.)*.55,.10);
  bk=smax(bk,-(length(vec2(p.x/.50,(p.z+.10)/.48))-1.)*.5-(p.y>-.75?1.:0.),.06);
  bk+=.17*(.5-ns(vec3(atan(p.x,p.z+.3)*7.,p.y*.8,1.)))*.6+.06*(.5-s);d=smin(d,bk,.14);d+=.05*exp(-pow((p.x-.12)/.02,2.))*smoothstep(.7,.95,p.y);}
 else if(H==8||H==9){d=smax(shell(p,(.03+.045*tp)+.045*(s-.4)),cut*.75,.05);if(H==8){float t=cap(p,vec3(0,.52,-1.10),vec3(.10,-.20,-1.36),.16,.19);t=smin(t,cap(p,vec3(.10,-.20,-1.36),vec3(.30,-1.25,-1.08),.19,.05),.1);d=smin(d,t+.08*(.5-s),.07);}else d=smin(d,length(p-vec3(0,1.02,-.86))-.30+.07*(.5-ns(p*vec3(9.,14.,9.))),.06);
  for(int i=0;i<2;i++){float z=i==0?1.:-1.;vec3 a=vec3(z*.44,.78,.50),b=vec3(z*.66,.10,.44),c=vec3(z*.62,-.42,.40);d=min(d,min(cap(p,a,b,.022,.020),cap(p,b,c,.020,.006)));}}
 else if(H==10){float a=atan(p.x,p.y-.2);float row=abs(fract(p.x*5.5)-.5);d=smax(shell(p,.05+.035*(1.-row*2.)+.012*sin(p.z*34.+p.y*30.)),cut*.8,.04);for(int i=0;i<5;i++){float f=float(i)-2.;vec3 A=vec3(f*.24,-.10,-.94+.05*f*f),B=vec3(f*.30,-1.75,-.62+.06*f*f);float h=clamp((A.y-p.y)/(A.y-B.y),0.,1.);vec3 c=mix(A,B,h);float w=.085-.02*h;d=min(d,length((p-c)*vec3(1.,.6,1.))-w-.018*sin(p.y*30.+p.x*8.));}
   for(int i=0;i<2;i++){float z=i==0?1.:-1.;vec3 A=vec3(z*.74,.30,.10),B=vec3(z*.66,-1.55,.34);float h=clamp((A.y-p.y)/(A.y-B.y),0.,1.);vec3 c=mix(A,B,h)+vec3(z*.12*sin(h*PI),0,0);d=min(d,(length((p-c)*vec3(1.,.6,1.))-.068+.016*sin(p.y*32.))*.8);}}
 else if(H==11){d=smax(shell(p,.09+.03*s),cut*.75,.05);float a=atan(p.x,p.z+.17);float n=22.,k=floor((a/(2.*PI))*n+.5),aa=k/n*2.*PI;float fr=abs(aa);if(fr>.80){float L=mix(-.75,-1.45,fract(k*.37+.5));vec3 A=vec3(sin(aa)*.74,.62,-.17+cos(aa)*.88),B=vec3(sin(aa)*.96,L,-.12+cos(aa)*.94);float h=clamp((A.y-p.y)/(A.y-B.y),0.,1.);vec3 c=mix(A,B,h)+.035*vec3(sin(p.y*6.+k),0,cos(p.y*5.+k*2.));d=min(d,(length((p-c)*vec3(1.,.4,1.))-.070-.012*sin(p.y*26.+k))*.7);}
   else{vec3 A=vec3(sin(aa)*.55,.98,.30),B=vec3(sin(aa)*.98,.80,.52);d=smin(d,cap(p,A,B,.08,.05)+.03*(.5-s),.05);}}
 else if(H==12){float t=ell(p-vec3(0,.84,-.18),vec3(.16,.60,.98));t=smax(t,.4-p.y-.0,.1);t=smax(t,-(p.y-(.80))*step(.55,p.z),.05);d=min(d,t+.13*(.5-ns(vec3(p.x*8.,p.y*2.,p.z*13.)))+.05*(.5-ns(p*vec3(20.,5.,34.))));}
 return d*.8;}
float beard(vec3 p){if(uBd<2)return 1e3;vec3 q=vec3(abs(p.x),p.yz);float s=ns(vec3(p.x*24.,p.y*7.,p.z*24.));float d=skull(p)-.040-.055*s-.04*ns(p*vec3(9.,4.,9.))-.04*g3(p,vec3(0,-1.05-uC,.55),vec3(.3,.2,.3));float top=-.53+.45*smoothstep(.33,.66,q.x)+.05*(s-.5);d=smax(d,(p.y-top)*.8,.09);d=smax(d,-(p.z+.05-.1*(p.y+.5)),.08);
 d=smax(d,-ell(p-vec3(0,-.668,.80),vec3(.19,.058,.32)),.04);d=smax(d,-(q.x<.32?1.:0.)*(-.585-p.y+.0)*step(p.y,-.40)*0.-1e3,.03);return d*.7;}
float fold(vec3 p,float s){return abs(2.*ns(p*s)-1.);}
vec3 gw(vec3 l){float c=cos(uGp.y),s=sin(uGp.y);return vec3(uGp.z+l.x*c-l.y*s,(uGt.w>.5?-4.55:-4.98)+l.x*s+l.y*c,1.02+l.z);}
vec3 toG(vec3 p){vec3 o=p-gw(vec3(0));float c=cos(uGp.y),s=sin(uGp.y);return vec3(o.x*c+o.y*s,-o.x*s+o.y*c,o.z);}
vec2 guv(vec3 l){return vec2(uGt.x-l.x/uGt.z,uGt.y-l.y/uGt.z*2.);}
float gunD(vec3 p){vec3 l=toG(p);vec2 u=guv(l);vec2 c=clamp(u,.004,.996);float o=length((u-c)*vec2(uGt.z,uGt.z*.5));float a=(texture2D(uG,c).a-.5)*.125*uGt.z;float sd=max(a,0.)+o;if(a<0.&&o<=0.)sd=a;return max(sd*.8,abs(l.z)-.085-.03*smoothstep(0.,-.10,a));}
vec2 cloth(vec3 p){vec3 q=vec3(abs(p.x),p.yz);float sh=uBuild; // jacket open over a shirt, hands in its pockets
 float ch=ell(p-vec3(0,-3.05,-.22),vec3(1.30*sh,1.25,.72)-uFm*vec3(.16,.0,.06));ch=smin(ch,cap(q,vec3(.30,-1.98,-.26),vec3(1.32*sh,-2.34,-.26),.34,.36),.45);if(uFm>.5)ch=smin(ch,ell(q-vec3(.40,-3.02,.30),vec3(.42,.40,.34)),.32);
 float wa=ell(p-vec3(0,-4.4,-.15),vec3(mix(1.12,.90,uFm)*sh,1.5,.66));ch=smin(ch,wa,.5);ch=smin(ch,ell(p-vec3(0,-5.9,-.15),vec3(mix(1.10,1.16,uFm),1.1,.74)),.5);
 float w=fold(vec3(p.x*.9+p.y*.25,p.y*.75,p.z),1.7);
 float shirt=ch+.004*w;float op=.30+.10*smoothstep(-2.2,-4.2,p.y)+.05*sin(p.y*1.3);
 shirt=smax(shirt,-(length((p-vec3(0,-1.72,.05))*vec3(1.,1.15,1.))-(.52-.03*uFm)),.03);
 float hem=smin(shirt,abs(length((p-vec3(0,-1.72,.05))*vec3(1.,1.15,1.))-(.535-.03*uFm))+abs(ch)*.9-.028,.02);
 float jk=ch-.10-.05*w*w-.02*fold(p,4.2);
 float ed=abs(p.x+.03)-op;jk=smax(jk,-max(ed*-1.,0.)-(p.z>0.&&ed<0.?1e3:0.)*0.,.01);float cutf=(p.z>-.1)?-ed:-1.;jk=smax(jk,cutf,.05);jk=smax(jk,-(length(p.xz-vec2(0,-.22))-.62-.25*smoothstep(-2.2,-1.7,p.y)*0.)-(p.y<-2.05?1e3:0.),.06);
 float lapel=bx(vec3(q.x-(op+.10),p.y+2.55,p.z-.0)-vec3(0,0,.62-.42*abs(p.y+2.55)*.0),vec3(.13,.62,.05),.03)+1e3;
 // collar turned up a little
 float cr=abs(length((p-vec3(0,0,-.24)).xz*vec2(1.,1.05))-(.63+.22*(-1.62-p.y)*.9))-.055;cr=smax(cr,abs(p.y+1.86+.16*p.z)-.26,.05);cr=smax(cr,cutf-.05*(p.y+2.),.04);jk=smin(jk,cr*.8,.05);
 // arms by pose
 vec3 S=vec3(1.38*sh,-2.44,-.26),E,W;float aw=mix(1.,.80,uFm);
 if(uPose==0){E=vec3(1.80*sh,-4.35,-.78);W=vec3(.40,-5.20,-1.10);}else if(p.x<0.){E=vec3(1.90*sh,-4.35,-.42);W=vec3(-gw(vec3(-.36,-.46,.06)).x,gw(vec3(-.36,-.46,.06)).yz);}else{E=vec3(1.86*sh,-4.28,-.10);W=gw(vec3(uGp.x+.10,uGp.w-.52,-.04));}
 float w2=fold(vec3(p.x,p.y*1.6+p.z*.8,p.z),1.9);
 float ar=smin(cap(q,S,E,.41*aw,.335*aw),cap(q,E,W,.335*aw,.225*aw),.16);ar-=.050*w2*w2+.016*fold(p,4.6);
 {float eb=length(q-E);ar-=.028*sin(eb*17.)*exp(-eb*eb*5.);float cu=dot(q-W,normalize(W-E));ar-=.030*smoothstep(.05,.0,abs(cu+.10));ar=smax(ar,cu-.02,.03);}
 jk=smin(jk,ar,uPose==0?.17:.10);
 float pk=bx(vec3(q.x-.78*sh,p.y+3.05,p.z-.50),vec3(.26,.24,.14),.06);jk=smin(jk,pk,.04);pk=bx(vec3(q.x-.78*sh,p.y+2.86,p.z-.53),vec3(.28,.07,.15),.04);jk=min(jk,pk);
 float d=hem;float m=3.;if(jk<d){d=jk;m=4.;}
 return vec2(d*.75,m);}
float hands(vec3 p){if(uPose==0)return 1e3;vec3 l=toG(p);float s=mix(1.,.86,uFm);
 float d=ell(l-vec3(-.12,-.25,.13),vec3(.19,.26,.12)*s);for(int i=0;i<3;i++){float f=float(i);float g=cap(l,vec3(.02,-.13-.150*f,.185),vec3(.22,-.15-.150*f,.165),.072*s,.068*s);g=min(g,cap(l,vec3(.22,-.15-.150*f,.165),vec3(.27,-.16-.150*f,-.02),.068*s,.058*s));d=smin(d,g,.035);}
 d=smin(d,cap(l,vec3(-.02,.01,.17),vec3(.30,.0,.165),.070*s,.056*s),.04);d=smin(d,cap(l,vec3(-.16,-.28,.10),vec3(-.40,-.50,.05),.165*s,.155*s),.10);
 vec3 m=l-vec3(uGp.x,uGp.w,0.);float e=ell(m-vec3(.0,-.27,.02),vec3(.33,.13,.19)*s);for(int i=0;i<4;i++){float f=(float(i)-1.5)*.155*s;float hh=.10-.03*abs(float(i)-1.3);float g=cap(m,vec3(f,-.25,.155),vec3(f+.015,-.06,.190),.074*s,.070*s);g=min(g,cap(m,vec3(f+.015,-.06,.190),vec3(f+.02,hh,.125),.070*s,.056*s));e=smin(e,g,.03);}
 e=smin(e,cap(m,vec3(.05,-.30,.0),vec3(.11,-.56,-.04),.17*s,.155*s),.10);return min(d,e);}
vec2 map(vec3 p){vec2 r=vec2(1e3,0.);if(p.y>-2.45){float b=length((p-vec3(0,-.3,-.05))*vec3(1.,.62,1.))-1.35;if(b<.40){float f=face(p);float lo=lidO,li=lipD,yy=eyeU;r=vec2(f,1.);vec3 q=vec3(abs(p.x),p.yz);float e=length(q-ec())-.1275;if(e<r.x)r=vec2(e,2.);lidO=lo;lipD=li;eyeU=yy;}else r=vec2(b,1.);}
 if(p.y<-1.0){vec3 P0=vec3(0,-1.72,-.20),b=(p-P0-vec3(0,.20,0))/1.28+P0;vec2 c=cloth(b);c.x*=1.28;if(c.x<r.x)r=c;if(uPose>0&&p.z>.85){float g=gunD(b)*1.28;if(g<r.x)r=vec2(g,8.);float h=hands(b)*1.28;if(h<r.x)r=vec2(h,6.);}else if(uPose>0)r.x=min(r.x,1.25-p.z);}
 float hb=length((p-vec3(0,-.3,-.35))*vec3(1.,.52,.9))-1.55;if(hb<.40){float h=hair(p);if(h<r.x)r=vec2(h,5.);if(uBd>1){h=beard(p);if(h<r.x)r=vec2(h,7.);}}else if(hb<r.x)r=vec2(hb,5.);
 return r;}
vec3 nor(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x);}
float shd(vec3 p,vec3 l){float t=.05+.03*h1(p*91.),r=1.,ph=1e3;for(int i=0;i<30;i++){float h=map(p+l*t).x;float y=h>1.6*ph?0.:h*h/(2.*ph),dd=sqrt(max(h*h-y*y,0.));r=min(r,8.*dd/max(.001,t-y));ph=h;t+=clamp(h*.8,.03,.30);if(r<.01||t>4.5)break;}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
float occ(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<5;i++){float h=.05*float(i)*float(i)*.6+.02;o+=(h-map(p+n*h).x)*s;s*=.62;}return clamp(1.-1.7*o,0.,1.);}
float ggx(float nh,float a){float d=nh*nh*(a*a-1.)+1.;return a*a/(PI*d*d);}
vec3 shade(vec3 p,vec3 rd,float m){vec3 q=vec3(abs(p.x),p.yz);float lo=lidO,li=lipD;vec3 n=nor(p,m==5.?.006:.0028);vec3 v=-rd;float ao=occ(p,n);
 vec3 c=uS;float ro=.46,sp=.030,sss=0.;
 if(m==1.||m==6.){sss=1.;float red=0.;if(m==1.){map(p);lo=lidO;li=lipD;red=.55*g3(q,vec3(.42,-.27,.60),vec3(.22,.17,.3))+.55*g3(p,vec3(0,-.36,.9),vec3(.12,.12,.2))+.7*step(.70,q.x)*step(q.z,.15)+.35*g3(q,vec3(ec().x,-.12,.62),vec3(.16,.06,.2));
   float dk=dot(uS,vec3(.33));c=mix(c,c*vec3(1.12,.82,.80),red*.55*smoothstep(.03,.25,dk));
   c*=1.-(.10+.20*uY)*g3(q,vec3(ec().x-.03,-.115,.62),vec3(.13,.05,.2));
   c*=.94+.12*fb(p*9.);c*=1.-.10*uY*smoothstep(.55,.75,ns(p*13.));
   // brows
   {float bx_=(q.x-.125)/(.36);float ar=.175+.012*uB+.052*uA*sin(clamp(bx_*1.12,0.,1.)*2.6)-.030*smoothstep(.62,1.,bx_)+uE.z*.10*bx_;float th=(.026+.020*uB)*mix(1.,.72,uFm)*(1.-.62*smoothstep(.40,1.,bx_))*smoothstep(-.06,.10,bx_);float bd=abs(p.y-ar)-th;float st=ns(vec3(q.x*70.+p.y*95.,p.y*26.,1.));float a=smoothstep(.012,-.010,bd+.018*(st-.5))*smoothstep(-.05,.04,bx_)*smoothstep(1.06,.94,bx_)*step(.3,p.z);c=mix(c,uH*.55+.004,a*(.74+.26*st)*(uFm>.5?.86:.92));}
   // lashes and lid edge
   {float up=smoothstep(-.030,-.004,lo)*step(-.5,lo)*step(0.,eyeU);c=mix(c,vec3(.012,.008,.007),up*mix(.62,.90,uFm));float dn=smoothstep(-.018,-.004,lo)*step(-.5,lo)*step(eyeU,0.);c=mix(c,c*vec3(.62,.42,.40),dn*.75);}
   // lips
   {float a=smoothstep(.010,-.012,li);vec3 lc=mix(uS*vec3(1.02,.60,.58),vec3(.36,.085,.080)*(.45+dk*1.7),.30+.22*uFm);c=mix(c,lc*(.86+.25*ns(vec3(p.x*60.,p.y*9.,1.))),a*(.62+.3*uFm)*(1.-.35*uY));ro=mix(ro,.30,a);sp=mix(sp,.045,a);}
   if(uBd>0&&uFm<.5){float jaw=smoothstep(-.44,-.60,p.y+.0*q.x-.55*smoothstep(.40,.66,q.x))*smoothstep(-1.32,-1.02,p.y)*smoothstep(-.25,.1,p.z);jaw*=1.-smoothstep(.012,-.006,li);jaw=max(jaw,g3(q,vec3(.0,-.535,.74),vec3(.20,.055,.3))*.9);float st=ns(p*vec3(85.,85.,85.));c=mix(c,mix(c*.55,uH*.7,.35),clamp(jaw,0.,1.)*(.40+.42*smoothstep(.42,.66,st)));}
   if(uHs!=2){float hl=hline(p,.4,-.12);c=mix(c,uH*.6,smoothstep(.10,-.05,hl+.05*(ns(p*40.)-.5))*(uHs==1||uHs==12||uHs==13?.62+.36*ns(p*vec3(95.,60.,95.)):.75)*step(-.42,p.y));if(uHs==1||uHs==12||uHs==13)ro=mix(ro,.8,smoothstep(.05,-.05,hl));}else{float hl=hline(p,.4,-.12);c=mix(c,mix(c,uH,.22)*.90,smoothstep(.06,-.03,hl)*step(-.35,p.y)*(.6+.5*ns(p*70.)));}
   n=normalize(n+.10*(vec3(ns(p*62.),ns(p*62.+9.),ns(p*62.+21.))-.5)*(1.+uY));}}
 else if(m==2.){vec3 e=q-ec();float s=p.x<0.?-1.:1.;vec3 g=normalize(vec3(-.02,.0,1.));vec3 en=normalize(e);float a=acos(clamp(dot(en,g),-1.,1.));float ir=.53,pu=.215;float an=atan(en.y,en.x);c=vec3(.70,.66,.61);c=mix(c,vec3(.62,.30,.26),.30*smoothstep(.55,1.2,a)+.12*smoothstep(.62,.75,ns(en*22.)));
   if(a<ir){float f=a/ir;vec3 i=uI*(.55+.95*ns(vec3(an*9.,f*3.,2.)))*(1.25-.35*f);i=mix(i,uI*vec3(1.9,1.5,.9),.40*exp(-pow((f-.52)/.12,2.)));i*=1.-.80*smoothstep(.80,1.,f);c=i;if(a<pu)c=vec3(.004);c*=.72+.55*smoothstep(.3,-.5,en.y);}
   c*=mix(.36,1.,smoothstep(-.004,.040,lo));ro=.09;sp=.05;n=normalize(mix(n,en,.9));}
 else if(m==8.){vec3 P0=vec3(0,-1.72,-.20);vec3 b=(p-P0-vec3(0,.20,0))/1.28+P0;vec3 l=toG(b);vec4 g=texture2D(uG,guv(l));c=pow(g.rgb,vec3(2.2))*1.25;ro=.36;sp=.07;if(abs(n.z)>.8){float e=.006;vec2 u=guv(l);float gx=dot(texture2D(uG,u+vec2(e,0)).rgb-texture2D(uG,u-vec2(e,0)).rgb,vec3(.33)),gy=dot(texture2D(uG,u+vec2(0,e*2.)).rgb-texture2D(uG,u-vec2(0,e*2.)).rgb,vec3(.33));n=normalize(n+vec3(gx,-gy,0.)*.7);}}
 else if(m==3.){c=vec3(.215,.200,.178)*(.82+.3*fb(p*14.));c*=.93+.14*step(.5,fract(p.x*30.));ro=.9;sp=.008;}
 else if(m==4.){c=uCo*(.62+.55*fb(p*3.1))*(.86+.28*ns(p*vec3(46.,46.,46.)));float w=fold(vec3(p.x,p.y*1.6+p.z*.8,p.z),1.9);c=mix(c,c*1.55+.012,.35*smoothstep(.55,1.,w));ro=.78;sp=.014;}
 else {float s=strand(p);if(m==7.)s=ns(vec3(p.x*30.,p.y*8.,p.z*30.));if(uHs==4||uHs==5)s=ns(p*17.);c=uH*(.35+1.15*s);ro=.55;sp=.016;}
 vec3 cx=normalize(vec3(uCam.x>=0.?-.62:.62,.62,.78));vec3 col=vec3(0);
 vec3 L[3];vec3 K[3];float ca=cos(uCam.x),sa=sin(uCam.x);
 vec3 k0=normalize(vec3(-.60,.62,.80)),k1=normalize(vec3(.95,.10,.45)),k2=normalize(vec3(.70,.55,-.85));L[0]=vec3(k0.x*ca+k0.z*sa,k0.y,-k0.x*sa+k0.z*ca);L[1]=vec3(k1.x*ca+k1.z*sa,k1.y,-k1.x*sa+k1.z*ca);L[2]=vec3(k2.x*ca+k2.z*sa,k2.y,-k2.x*sa+k2.z*ca);
 K[0]=vec3(3.0,2.78,2.50);K[1]=vec3(.42,.50,.62);K[2]=vec3(1.35,1.30,1.25);
 for(int i=0;i<3;i++){vec3 l=L[i];float nl=dot(n,l),s=i==0?shd(p+n*.012,l):i==2?1.:1.;vec3 h=normalize(l+v);float nh=max(dot(n,h),0.),nv=max(dot(n,v),.05);vec3 df=vec3(max(nl,0.))*s;if(sss>0.){vec3 wr=vec3(.30,.13,.09)*(.35+.65*smoothstep(.03,.25,dot(uS,vec3(.33))));df=mix(df,max((vec3(nl)+wr)/(1.+wr),0.)*mix(vec3(s),vec3(1.),vec3(.15,.06,.04)),.85);}
   if(m==5.||m==7.){vec3 T=normalize(vec3(0,1,0)-n*n.y+.25*(strand(p)-.5));float th=dot(T,h);float k=pow(sqrt(max(0.,1.-th*th)),60.);float gk=(m==7.||uHs==4||uHs==5||uHs==10||uHs==11)?.22:.62;col+=K[i]*uH*k*.55*gk*s*max(nl+.3,0.)+K[i]*.007*gk*pow(sqrt(max(0.,1.-th*th)),160.)*s*max(nl+.2,0.);df=vec3(max(nl*.7+.3,0.)*s);}
   float F=sp+(1.-sp)*pow(1.-max(dot(h,v),0.),5.);col+=K[i]*c*df/PI*1.25+K[i]*ggx(nh,ro*ro)*F*max(nl,0.)*s*.25/max(nv*.7+.3,.1)*(i==2?.45:1.);}
 vec3 am=mix(vec3(.150,.128,.112),vec3(.245,.265,.300),.5+.5*n.y);col+=c*am*ao*1.05;col*=mix(.55,1.,ao);
 return col;}
void main(){vec3 tot=vec3(0);float al=0.;int N=uAA>1.5?2:1;for(int j=0;j<2;j++)for(int i=0;i<2;i++){if(i>=N||j>=N)continue;vec2 o=(vec2(float(i),float(j))+.5)/float(N)-.5;vec2 uv=(gl_FragCoord.xy+o-.5*uR)/uR.y;
 float D=15.;vec3 ro=vec3(uN2.y,uCam.y,D),rd=normalize(vec3(uv*uCam.z/D,-1.));float c=cos(uCam.x),s=sin(uCam.x);ro=vec3(ro.x*c+ro.z*s,ro.y,-ro.x*s+ro.z*c);rd=vec3(rd.x*c+rd.z*s,rd.y,-rd.x*s+rd.z*c);
 float t=D-(uCam.y<-1.?3.6:2.6);vec2 r;bool hit=false;for(int k=0;k<96;k++){r=map(ro+rd*t);if(r.x<.0012){hit=true;break;}t+=r.x*.86;if(t>D+3.)break;}
 if(!hit&&t<D+3.&&r.x<.01)hit=true;
 if(hit){vec3 p=ro+rd*t;vec3 c_=shade(p,rd,r.y);tot+=c_;al+=1.;}}
 float n=float(N*N);vec3 c=tot/max(al,1.);c=c*1.02;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));al/=n;gl_FragColor=vec4(c*al,al);}`;

// where the hands go: grip x and y, fore-end x and y, all as parts of the picture; length; 1 for a handgun
const PT_HOLD = {
  tender: [0.76, 0.42, 0, 0, 1.75, 1],
  kestrel: [0.83, 0.56, 0, 0, 1.7, 1],
  pepper: [0.76, 0.42, 0, 0, 1.6, 1],
  drayman: [0.82, 0.54, 0, 0, 1.8, 1],
  verdict: [0.74, 0.54, 0, 0, 2.2, 1],
  stoop: [0.74, 0.45, 0.36, 0.6, 5.4],
  rowhouse: [0.78, 0.5, 0.38, 0.5, 5.6],
  mender: [0.73, 0.45, 0.27, 0.55, 5.6],
  taconic: [0.72, 0.45, 0.38, 0.5, 5.7],
  trolley: [0.72, 0.47, 0.42, 0.46, 3],
  shuttle: [0.63, 0.46, 0.37, 0.46, 4.1],
  laureate: [0.74, 0.5, 0.34, 0.5, 6.2],
  sexton: [0.74, 0.4, 0.36, 0.53, 5.8],
  ninth: [0.655, 0.49, 0.34, 0.4, 5.6],
  ridge: [0.64, 0.62, 0.35, 0.55, 6.6],
  adair: [0.67, 0.5, 0.28, 0.4, 5.8],
  flywheel: [0.615, 0.53, 0.3, 0.36, 6.4],
  breaker: [0.675, 0.5, 0.31, 0.47, 5.6],
  murmur: [0.67, 0.52, 0.28, 0.41, 5.2],
  poesten: [0.675, 0.54, 0.33, 0.43, 6.6],
  slackline: [0.69, 0.6, 0.38, 0.55, 7],
  gavel: [0.71, 0.48, 0.31, 0.4, 5.6]
};
function ptField(d, W, h) {
  const n = W * h,
    I = new Int32Array(n),
    O = new Uint8Array(n * 4),
    D = new Float32Array(n).fill(1e9),
    run = on => {
      D.fill(1e9);
      for (let i = 0; i < n; i++) {
        I[i] = -1;
        if (d[i * 4 + 3] > 127 === on) {
          D[i] = 0;
          I[i] = i;
        }
      }
      const f = (i, j) => {
        if (I[j] < 0) return;
        const a = (I[j] % W) - (i % W),
          b = ((I[j] / W) | 0) - ((i / W) | 0),
          q = a * a + b * b;
        if (q < D[i]) {
          D[i] = q;
          I[i] = I[j];
        }
      };
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < W; x++) {
          const i = y * W + x;
          if (x) f(i, i - 1);
          if (y) {
            f(i, i - W);
            if (x) f(i, i - W - 1);
            if (x < W - 1) f(i, i - W + 1);
          }
        }
        for (let x = W - 2; x >= 0; x--) f(y * W + x, y * W + x + 1);
      }
      for (let y = h - 1; y >= 0; y--) {
        for (let x = W - 1; x >= 0; x--) {
          const i = y * W + x;
          if (x < W - 1) f(i, i + 1);
          if (y < h - 1) {
            f(i, i + W);
            if (x) f(i, i + W - 1);
            if (x < W - 1) f(i, i + W + 1);
          }
        }
        for (let x = 1; x < W; x++) f(y * W + x, y * W + x - 1);
      }
    };
  run(false);
  const inn = Float32Array.from(D, Math.sqrt);
  run(true);
  for (let i = 0; i < n; i++) {
    const s = D[i] > 0 ? Math.sqrt(D[i]) - 0.5 : 0.5 - inn[i],
      j = I[i] < 0 ? i : I[i];
    O[i * 4] = d[j * 4];
    O[i * 4 + 1] = d[j * 4 + 1];
    O[i * 4 + 2] = d[j * 4 + 2];
    O[i * 4 + 3] = Math.max(0, Math.min(255, Math.round((0.5 + s / 64) * 255)));
  }
  return O;
}
const ptRGB = c => {
  const q = i => Math.pow(parseInt(c.slice(i, i + 2), 16) / 255, 2.2);
  return [q(1), q(3), q(5)];
};
function ptLook(k, coat) {
  // a look, as numbers for the sculptor
  const f = faceRow(k),
    n = noseOf(k),
    e = eyeOf(k),
    m = mouOf(k),
    F = k.fem ? 1 : 0,
    sk = ptRGB(SKINS[k.skin] || SKINS[5]),
    hc = ptRGB((HAIRC[k.col] || HAIRC[1])[1]),
    ic = ptRGB(EYES_[irisOf(k)]),
    gr = f[11] > 0.9 ? 0.5 : 0;
  return {
    uJ: F ? 0.9 + (f[1] - 1) * 0.7 : f[1] * 0.98,
    uC: f[2] - F * 0.05,
    uK: F ? f[3] * 0.6 : f[3] * 0.8,
    uB: F ? Math.max(0, f[6] - 0.8) * 0.8 : f[6] - 0.5,
    uA: F ? 0.65 + f[7] : 0.35 + f[7],
    uY: f[11],
    uFm: F,
    uBuild: F ? 0.84 : 0.97 + Math.max(0, f[1] - 1) * 0.25,
    uN: [n[1] * (F ? 0.88 : 1), n[2] * (F ? 0.93 : 1), n[3], n[4]],
    uN2: [n[5], 0],
    uE: [e[1] * (F ? 1.02 : 0.86), e[2] * (F ? 1.04 : 0.98), e[3], e[4]],
    uE2: [e[5], 0],
    uM: [m[1] * (F ? 0.96 : 1.06), m[2] * (F ? 1 : 0.62), m[3] * (F ? 1 : 0.7), m[4]],
    uI: ic.map(v => v * 1.05 + 0.008),
    uS: sk.map((v, i) => v * [1.24, 1.25, 1.3][i]),
    uH: hc.map((v, i) => v * 1.15 * (1 - gr) + gr * 0.2),
    uCo: ptRGB(coat || '#4d4a3a').map(v => v * 1.1),
    uHs: k.hair || 0,
    uBd: F ? 0 : k.beard || 0
  };
}

// the studio: one hidden canvas, one job at a time, in strips small enough that the phone never stalls
const PTR = { st: 0, q: [], cache: new Map(), rate: 0, gun: null, gk: '' };
function ptStart() {
  if (PTR.st) return;
  PTR.st = 1;
  const c = document.createElement('canvas');
  let gl = null;
  try {
    gl = c.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
  } catch (e_) {
    oops(e_, 'portrait');
  }
  if (!gl) {
    PTR.st = -1;
    return;
  }
  const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
  if (!hp || !hp.precision) {
    PTR.st = -1;
    return;
  }
  c.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    PTR.st = -1;
    PTR.q = [];
    ptTell();
  });
  const P = gl.createProgram(),
    S = [
      [gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],
      [gl.FRAGMENT_SHADER, PT_FS]
    ].map(([t, s]) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      gl.attachShader(P, o);
      return o;
    });
  gl.bindAttribLocation(P, 0, 'a');
  gl.linkProgram(P);
  const ext = gl.getExtension('KHR_parallel_shader_compile'),
    t0 = performance.now(),
    wait = () => {
      if (PTR.st !== 1) return;
      if (ext && !gl.getProgramParameter(P, ext.COMPLETION_STATUS_KHR) && performance.now() - t0 < 30000)
        return void setTimeout(wait, 60);
      if (!gl.getProgramParameter(P, gl.LINK_STATUS)) {
        console.warn('portrait', gl.getShaderInfoLog(S[1]) || gl.getProgramInfoLog(P));
        PTR.st = -1;
        return;
      }
      gl.useProgram(P);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      Object.assign(PTR, { gl, c, P, loc: {}, st: 2 });
      ptTell();
    };
  setTimeout(wait, 30);
}
const PTW = new Set(),
  ptTell = () => {
    for (const f of [...PTW])
      try {
        f();
      } catch (e) {
        console.warn(e);
      }
  };
async function ptGun(k) {
  // the picture of the gun, turned into something with an edge and a thickness
  if (PTR.gk === k || PTR.gw === k) return;
  PTR.gw = k;
  const H = PT_HOLD[k],
    im = new Image();
  im.src = (typeof PIC !== 'undefined' && PIC[k]) || 'data:image/webp;base64,' + PRINTS[k];
  try {
    await im.decode();
  } catch {
    PTR.gw = '';
    return;
  }
  if (PTR.st !== 2 || PTR.gw !== k) return;
  const gl = PTR.gl,
    W = 512,
    h = 256,
    c = document.createElement('canvas');
  c.width = W;
  c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }),
    s = Math.min((W - 24) / im.width, (h - 24) / im.height),
    w = im.width * s,
    hh = im.height * s;
  x.drawImage(im, (W - w) / 2, (h - hh) / 2, w, hh);
  let a;
  try {
    a = ptField(x.getImageData(0, 0, W, h).data, W, h);
  } catch {
    return;
  }
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, a);
  for (const [p, v] of [
    [10241, 9729],
    [10240, 9729],
    [10242, 33071],
    [10243, 33071]
  ])
    gl.texParameteri(gl.TEXTURE_2D, p, v);
  const px = u => ((W - w) / 2 + u * w) / W,
    py = v => ((h - hh) / 2 + v * hh) / h,
    size = (H[4] * W) / w,
    P = H[5];
  PTR.gun = {
    uGt: [px(H[0]), py(H[1]), size, P ? 1 : 0],
    uGp: P ? [0.14, 0.8, -0.45, -0.22] : [(H[0] - H[2]) * H[4], 0.98, -0.85, ((py(H[1]) - py(H[3])) * size) / 2]
  };
  PTR.gk = k;
  PTR.gw = '';
  ptTell();
}
let ptBusy = 0;
const ptKey = (u, w, h) => JSON.stringify(u) + w + 'x' + h;
function ptJob(j) {
  // { u, w, h, done, pri, tag }: a later job with the same tag replaces the earlier one
  if (j.tag) PTR.q = PTR.q.filter(q => q.tag !== j.tag);
  PTR.q.push(j);
  PTR.q.sort((a, b) => (b.pri || 0) - (a.pri || 0));
  if (!ptBusy) {
    ptBusy = 1;
    requestAnimationFrame(ptRun);
  }
}
function ptRun() {
  const gl = PTR.gl;
  if (PTR.st !== 2 || !PTR.q.length) {
    ptBusy = 0;
    return;
  }
  let t0 = performance.now();
  const px1 = new Uint8Array(4);
  while (PTR.q.length && performance.now() - t0 < 11) {
    const j = PTR.q[0];
    if (j.live && !j.live()) {
      PTR.q.shift();
      continue;
    }
    if (PTR.on !== j) {
      PTR.on = j;
      j.y = 0;
      if (PTR.c.width !== j.w || PTR.c.height !== j.h) {
        PTR.c.width = j.w;
        PTR.c.height = j.h;
      }
      gl.viewport(0, 0, j.w, j.h);
      gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const u = { uGt: [0.5, 0.5, 6, 0], uGp: [2, 0.9, -0.7, 0], uPose: 0, uAA: 1, ...j.u };
      gl.uniform2f((PTR.loc.uR ??= gl.getUniformLocation(PTR.P, 'uR')), j.w, j.h);
      for (const k in u) {
        const l = (PTR.loc[k] ??= gl.getUniformLocation(PTR.P, k)),
          v = u[k];
        if (!l) continue;
        if (Array.isArray(v)) gl[`uniform${v.length}fv`](l, v);
        else if (k === 'uHs' || k === 'uBd' || k === 'uPose') gl.uniform1i(l, v);
        else gl.uniform1f(l, v);
      }
    }
    const aa = j.u.uAA > 1.5 ? 4 : 1,
      rows = clamp(Math.round((PTR.rate ? 10 * PTR.rate : 1200) / (j.w * aa)), 1, j.h - j.y),
      a = performance.now();
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, j.y, j.w, rows);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.readPixels(0, j.y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px1);
    const ms = Math.max(0.2, performance.now() - a),
      r = (rows * j.w * aa) / ms;
    PTR.rate = PTR.rate ? PTR.rate * 0.7 + r * 0.3 : r;
    j.y += rows;
    if (j.y >= j.h) {
      PTR.q = PTR.q.filter(q => q !== j);
      PTR.on = null;
      try {
        j.done(PTR.c);
      } catch (e) {
        console.warn(e);
      }
    }
  }
  requestAnimationFrame(ptRun);
}
const PCAM = {
  fc_: [0.32, -0.18, 3.05],
  hair: [0.55, -0.12, 3.7],
  beard: [0.35, -0.55, 2.5],
  ns: [0.62, -0.22, 1.0, -0.38],
  ey: [0.1, 0.05, 1.0, -0.03],
  mo: [0.18, -0.64, 0.86, -0.1]
};
function ptThumb(cv, k, key, live) {
  // a small picture of one choice, kept once it is made
  if (PTR.st !== 2) {
    if (PTR.st < 0)
      try {
        drawLook(cv, k, 0.95, 1);
      } catch (e_) {
        oops(e_, 'portrait');
      }
    return;
  }
  const d = Math.min(2.5, dpr || 2),
    n = Math.round((cv.clientWidth || 40) * d),
    m = Math.round((cv.clientHeight || 40) * d),
    u = { ...ptLook(k), uCam: PCAM[key].slice(0, 3) };
  if (PCAM[key][3]) u.uN2 = [u.uN2[0], PCAM[key][3]];
  const id = ptKey(u, n, m),
    put = im => {
      cv.width = n;
      cv.height = m;
      cv.getContext('2d').drawImage(im, 0, 0);
    };
  cv.dataset.id = id;
  const h = PTR.cache.get(id);
  if (h) return put(h);
  ptJob({
    u,
    w: n,
    h: m,
    pri: key === 'x' ? 1 : 0,
    live: () => cv.isConnected && cv.dataset.id === id,
    done: c => {
      const o = document.createElement('canvas');
      o.width = n;
      o.height = m;
      o.getContext('2d').drawImage(c, 0, 0);
      PTR.cache.set(id, o);
      if (PTR.cache.size > 160) PTR.cache.delete(PTR.cache.keys().next().value);
      put(o);
    }
  });
}
const bestGun = () => {
  const L =
    running || !$('#title') || $('#title').hidden
      ? ((typeof G !== 'undefined' && G?.guns) || []).filter(Boolean).map(g => g.k)
      : Object.keys((typeof bag === 'object' && bag) || {}).filter(k => bag[k] > 0 && GUNS[k]);
  return L.filter(k => PT_HOLD[k] && PRINTS[k]).sort((a, b) => GUNS[b].val - GUNS[a].val)[0] || '';
};
const ptCoat = () => {
  const t = $('#title') && !$('#title').hidden,
    f = t ? chosen : typeof G !== 'undefined' && G?.f,
    s = !t && typeof G !== 'undefined' && G?.suit && SUITLOOK[G.suit.k];
  const c = s?.coat || LOOK[f]?.coat;
  return /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#4d4a3a';
};
