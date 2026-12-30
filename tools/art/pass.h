// ---- twenty looks to choose from: ghosts 70..79, frogs 80..89 ----
typedef struct{V a,b;float sp,gl,bk;V g;}MT;
enum{WOOL=200,LINING,LINEN,VOIDD,VIOL,BRASS,CANV,PORC,WIRE,JELLY,SLATE,ASHSK,CREPE,VEIL,HANDM, OLIVE=220,GOLDE,BLK,THRO,GLASF,TEALG,RIVST,MOSSF,SACM,NIGHT,LEAFF,SLBLU,VERDI,PALEA,GILLR,DARTM,PADM,AMBG};
static MT mt(int m){switch(m){
 case WOOL:return (MT){{.050f,.046f,.066f},{.105f,.098f,.130f},.10f,.55f,.6f};case LINING:return (MT){{.10f,.045f,.085f},{.16f,.075f,.12f},.35f,.4f,.3f};
 case LINEN:return (MT){{.20f,.19f,.195f},{.31f,.29f,.275f},.12f,.55f,.45f};case VOIDD:return (MT){{.006f,.005f,.010f},{.010f,.008f,.016f},.2f,.3f,0};
 case VIOL:return (MT){{.13f,.10f,.24f},{.18f,.15f,.30f},.2f,.3f,0,{.235f,.135f,.80f}};case BRASS:return (MT){{.20f,.135f,.055f},{.10f,.105f,.075f},1.1f,.28f,.2f};
 case CANV:return (MT){{.15f,.125f,.090f},{.23f,.20f,.145f},.10f,.6f,.6f};case PORC:return (MT){{.55f,.53f,.52f},{.44f,.42f,.42f},1.2f,.16f,.04f};
 case WIRE:return (MT){{.075f,.072f,.078f},{.15f,.085f,.055f},1,.3f,.2f};case JELLY:return (MT){{.062f,.054f,.100f},{.115f,.100f,.165f},.8f,.26f,.25f,{.018f,.013f,.045f}};
 case SLATE:return (MT){{.016f,.016f,.023f},{.046f,.044f,.060f},.95f,.26f,.35f};case ASHSK:return (MT){{.17f,.165f,.20f},{.27f,.255f,.29f},.45f,.35f,.25f};
 case CREPE:return (MT){{.030f,.026f,.036f},{.068f,.058f,.078f},.25f,.45f,.5f};case VEIL:return (MT){{.17f,.155f,.21f},{.27f,.25f,.32f},.25f,.45f,.35f,{.012f,.010f,.03f}};
 case HANDM:return (MT){{.38f,.36f,.40f},{.28f,.26f,.31f},.5f,.32f,.15f};
 case OLIVE:return (MT){{.066f,.076f,.040f},{.118f,.122f,.066f},.42f,.36f,.45f};case GOLDE:return (MT){{.34f,.18f,.025f},{.46f,.27f,.05f},1.4f,.10f,.02f,{.05f,.022f,0}};
 case BLK:return (MT){{.010f,.011f,.013f},{.014f,.014f,.016f},2,.08f,0};case THRO:return (MT){{.10f,.045f,.06f},{.16f,.08f,.085f},.9f,.25f,.2f};
 case GLASF:return (MT){{.050f,.100f,.102f},{.100f,.165f,.155f},1.0f,.2f,.12f,{.004f,.020f,.019f}};case TEALG:return (MT){{.03f,.16f,.14f},{.04f,.20f,.18f},.3f,.3f,0,{.10f,.78f,.62f}};
 case RIVST:return (MT){{.080f,.076f,.070f},{.150f,.140f,.122f},.3f,.45f,.6f};case MOSSF:return (MT){{.060f,.090f,.028f},{.115f,.145f,.045f},.05f,.7f,.9f};
 case SACM:return (MT){{.20f,.085f,.022f},{.30f,.15f,.045f},.8f,.22f,.08f,{.20f,.062f,.006f}};case NIGHT:return (MT){{.022f,.030f,.044f},{.046f,.058f,.076f},.8f,.28f,.35f};
 case LEAFF:return (MT){{.092f,.058f,.032f},{.165f,.112f,.060f},.3f,.45f,.5f};case SLBLU:return (MT){{.060f,.078f,.092f},{.108f,.130f,.145f},.7f,.28f,.25f};
 case VERDI:return (MT){{.125f,.090f,.045f},{.064f,.100f,.084f},.7f,.34f,.4f};case PALEA:return (MT){{.215f,.175f,.165f},{.300f,.255f,.235f},.6f,.3f,.2f};
 case GILLR:return (MT){{.17f,.035f,.055f},{.25f,.070f,.090f},.5f,.35f,.2f,{.03f,.003f,.008f}};case DARTM:return (MT){{.024f,.026f,.030f},{.044f,.046f,.050f},.9f,.22f,.15f};
 case PADM:return (MT){{.30f,.27f,.17f},{.36f,.32f,.21f},.8f,.25f,.1f};case AMBG:return (MT){{.20f,.09f,.02f},{.25f,.12f,.03f},.3f,.3f,0,{1.0f,.40f,.05f}};}
 return (MT){{.3f,.3f,.3f},{.3f,.3f,.3f},.3f,.5f,.2f};}
static float gA(float a,float w){return expf(-a*a/(w*w));}
/* cloth hung round nothing: r at the top, r at the hem, hem height, how deep it folds */
static float hung(V p,float top,float bot,float r0,float r1,float fold,float ph,int n){float t=cl((top-p.z)/(top-bot),0,1),a=atan2f(p.y,p.x),R=mx(r0,r1,t*t*.55f+t*.45f);R+=fold*t*sinf(a*n+2.2f*vn(v(p.z*.07f+ph,a*1.6f,3))*3+ph)+fold*.35f*t*sinf(a*(2*n+3)+p.z*.06f);float d=hypotf(p.x,p.y*.9f)-R;float hem=bot+5.5f*vn(v(a*2.6f+ph,ph,1))+2.4f*vn(v(a*8+ph,1,ph));d=fmaxf(d,fmaxf(p.z-top,hem-p.z));return d*.6f;}
static float sleeve(V p,V s,V e,V w,float r0,float r1,float r2){float d=smin(cap(p,s,e,r0,r1),cap(p,e,w,r1,r2),1.2f);d-=.55f*wrk(v(p.x+p.z*.3f,p.y,p.z),.45f)-.18f;return d*.8f;}
static float thinhand(V p,V w,V dir,float sd,float sc){float d=ell(sub(p,w),v(1.5f*sc,1.3f*sc,1.3f*sc));V u=nrm(dir),s_=nrm(v(-dir.y,dir.x,0));for(int i=0;i<4;i++){V o=add(w,mul(s_,(i-1.5f)*.95f*sc)),k=add(o,add(mul(u,(2.9f-.35f*fabsf(i-1.4f))*sc),mul(s_,(i-1.5f)*.45f*sc))),t=add(k,add(mul(u,(2.6f-.4f*fabsf(i-1.4f))*sc),v(.9f*sc,0,-.7f*sc)));d=smin(d,bend(p,o,k,t,.58f*sc,.44f*sc,.2f*sc,.2f),.3f);}V t=add(w,mul(s_,-2.3f*sc*sd));d=smin(d,cap(p,w,add(t,mul(u,1.6f*sc)),.6f*sc,.3f*sc),.3f);return d;}
static H ghost(V p,int n){H h={1e9,0};float b=bx(sub(p,v(3,0,38)),v(27,27,44),0);if(b>6)return (H){b,WOOL};
 float sw=sinf(PHB),t_=ss(34,0,p.z);p.x+=t_*t_*7;p.y+=t_*sw*2.2f;V c=p;float W=vn(mul(p,.7f))-.5f;
 V S[2],E[2],K[2];for(int i=0;i<2;i++){float q=i?-1:1;S[i]=v(.5f,q*8.2f,50);E[i]=mixv(v(1,q*13.2f,38),v(7,q*12.5f,41),WB);K[i]=mixv(v(6,q*13.2f,27),v(15,q*5.6f,43),WB);}
 V core=v(16.5f,0,44);if(WB>0){U(len(sub(p,core))-3.6f*WB+.5f*W,VIOL);}
 if(n==0){ /* the empty coat */
  float d=hung(v(p.x+.5f,p.y,p.z),47,5,6.2f,12.5f,.95f,1,6);float ch=ell(sub(p,v(0,0,46)),v(6.4f,10,8));d=smin(d,(ch-.7f*wrk(p,.3f))*.8f,3);float in=fmaxf(hypotf(p.x*1.05f,p.y*.95f)-4.3f,40-p.z);
  /* open down the front, lining showing, nothing behind it */
  float gap=fmaxf(fabsf(p.y)-.35f-.115f*fmaxf(36-p.z,0),-p.x);float inside=hung(v(p.x+.5f,p.y,p.z),47,5,4.6f,10.6f,.95f,1,6);float dd=fmaxf(d,-in*.8f);dd=fmaxf(dd,-fmaxf(gap,1)*0-gap*.7f);U(dd,(gap<.25f||in<.25f)?LINING:WOOL);U(fmaxf(inside+1,p.z-44),VOIDD);
  {float a=atan2f(p.y,p.x),r=hypotf(p.x+.6f,p.y),R=5.4f+.24f*(p.z-50)+1.1f*ss(.5f,2.6f,fabsf(a));float hi=55.5f+3.4f*ss(.4f,2.2f,fabsf(a));float co=fmaxf(fabsf(r-R)-.62f,fmaxf(p.z-hi,49-p.z));co=fmaxf(co,1.5f-fabsf(p.y)-(p.x<0?9:0));U(co*.75f,WOOL);U(cylz(sub(p,v(-.4f,0,48.8f)),5,.5f,.3f),VOIDD);}
  for(int s=-1;s<2;s+=2){V q=rx(sub(p,v(6.6f,s*3.6f,45)),s*.38f);U(bx(q,v(.8f,2.1f,5),.4f)*.9f,LINING);}
  for(int i=0;i<4;i++)for(int s=-1;s<2;s+=2)U(len(sub(p,v(7.2f+i*.42f,s*(3+i*.45f),37-i*4.6f)))-.85f,BRASS);
  for(int i=0;i<2;i++){float s=sleeve(c,S[i],E[i],K[i],4,3.7f,3.6f);V u=nrm(sub(K[i],E[i]));float al=dot(sub(p,K[i]),u);float ho=len(sub(sub(p,K[i]),mul(u,al)))-2.6f;s=smax(s,al-.4f,.3f);float cut=fmaxf(ho,-3-al);U(fmaxf(s,-cut),cut<.2f?VOIDD:WOOL);U(fmaxf(fabsf(len(sub(sub(p,K[i]),mul(u,al)))-3.7f)-.5f,fabsf(al+2.4f)-1.6f)*.8f,LINING);}
  for(int s=-1;s<2;s+=2)U(ell(sub(p,v(1.6f,s*2,56.5f+.6f*sw)),v(.9f,.85f,.6f)),VIOL);return h;}
 if(n==1){ /* a sheet with a face pushed into it */
  float d=hung(p,50,3,6.6f,12.5f,1.35f,4,5);V hc=v(1.2f,0,55);d=smin(d,ell(sub(p,hc),v(6.4f,5.7f,7.2f)),2.4f);d=smin(d,ell(sub(p,v(0,0,46)),v(6.4f,9.4f,6)),3);
  for(int i=0;i<2;i++)d=smin(d,sleeve(c,S[i],E[i],K[i],3.6f,3,2.4f),2.6f);
  V q=sub(p,add(hc,v(5.4f,0,0)));for(int s=-1;s<2;s+=2)d=smax(d,-ell(sub(q,v(1.0f,s*2.35f,1.3f)),v(1.7f,1.55f,1.25f)),.9f);d=smin(d,cap(q,v(-.4f,0,2),v(1.2f,0,-.9f),.45f,.75f),.7f);d=smax(d,-ell(sub(q,v(.7f,0,-3.8f)),v(1.7f,1.25f,2+WB*.6f)),.8f);d-=.32f*powf(wrk(v(p.x,p.y,p.z*.25f),.55f),2);U(d*.82f,LINEN);return h;}
 if(n==2){ /* the lamplighter: a hood with a lamp where the face goes */
  float d=hung(p,49,4,6.4f,13,1.05f,2,6);d=smin(d,(ell(sub(p,v(-.5f,0,46)),v(6.6f,10.6f,7.5f))-.6f*wrk(p,.3f))*.8f,3);V q=ry(sub(p,v(1.6f,0,55.5f)),-.12f);float ho=ell(q,v(7.8f,7,8.4f));ho=smin(ho,cap(q,v(-3,0,5),v(-9,0,8.5f+sw),3.4f,.6f),2.4f);d=smin(d,ho*.85f,2);float ca=ell(sub(q,v(5.2f,0,-.6f)),v(7.4f,4.7f,6.2f));d=smax(d,-ca,.8f);U(d*.85f,ca<.45f?VOIDD:WOOL);
  U(ell(sub(q,v(3.2f,0,-.8f)),v(1.7f,1.7f,2.4f)),VIOL);for(int i=0;i<4;i++){float a=i*1.5708f+.785f;U(cap(q,v(3.2f+cosf(a)*2.6f,sinf(a)*2.6f,-3.8f),v(3.2f+cosf(a)*2.3f,sinf(a)*2.3f,2.6f),.3f,.3f),BRASS);}U(cylz(sub(q,v(3.2f,0,-4)),3,.45f,.2f),BRASS);U(cylz(sub(q,v(3.2f,0,3)),2.9f-.5f*(q.z-3),.7f,.2f),BRASS);
  for(int i=0;i<2;i++){U(sleeve(c,S[i],E[i],K[i],3.8f,3.6f,4),WOOL);U(thinhand(p,add(K[i],v(1.4f,0,-1.4f)),mixv(v(.5f,0,-1),v(1,i?1:-1,0),WB),i?-1:1,1)*.85f,HANDM);}return h;}
 if(n==3){ /* the diver */
  float d=hung(p,45,5,6.6f,11.5f,1.1f,6,5);d=smin(d,(ell(sub(p,v(0,0,42)),v(7.4f,10.4f,8))-.8f*wrk(p,.28f))*.8f,3);U(d,CANV);V q=sub(p,v(1,0,55));float he=len(q)-7.4f;for(int s=-1;s<2;s+=2)he=fmaxf(he,-(len(sub(q,v(1.5f,s*8.2f,.8f)))-2.2f));float ho=hypotf(q.y,q.z-.3f);U(fmaxf(he,-(fmaxf(ho-3.9f,2-q.x))),BRASS);U(fmaxf(len(q)-6.7f,2-q.x),VOIDD);U(hypotf(ho-4.2f,(q.x-6.3f))-.85f,BRASS);for(int s=-1;s<2;s+=2){U(hypotf(hypotf(q.x-1.5f,q.z-.8f)-2.3f,fabsf(q.y)-7)-.6f,BRASS);}
  U(cap(q,v(7,0,-3.6f),v(7,0,4.2f),.38f,.38f),BRASS);U(ell(sub(q,v(6.2f,0,.4f)),v(.9f,1.5f+.3f*WB,1.5f+.3f*WB)),VIOL);U((cylz(sub(p,v(.6f,0,47.6f)),8.4f+.5f*(47.6f-p.z),1.1f,.6f))*.7f,BRASS);for(int i=0;i<8;i++){float a=i*.785f+.4f;U(len(sub(p,v(.6f+cosf(a)*7.7f,sinf(a)*7.7f,49)))-.75f,WIRE);}
  {V P4[5]={v(-4,0,60),v(-11,3,58),v(-12,5+sw,46),v(-9,8+sw*2,34),v(-13,6+sw*3,22)};float g=1e9;V a=P4[0];for(int i=1;i<=16;i++){V w=cr(P4,5,i*.25f);g=fminf(g,cap(p,a,w,1.05f,1.05f)-.15f*sinf(i*9.f));a=w;}U(g,WIRE);}
  for(int i=0;i<2;i++){U(sleeve(c,S[i],E[i],K[i],4,3.5f,3),CANV);U(ell(sub(p,add(K[i],v(1.6f,0,-1.2f))),v(2.6f,2.2f,2.4f)),BRASS);}return h;}
 if(n==4){ /* porcelain */
  float d=hung(v(p.x+1,p.y,p.z),50,4,6,11,1.25f,8,7);d=smin(d,(ell(sub(p,v(-1.5f,0,46)),v(5.6f,9.4f,7.5f))-.7f*wrk(p,.3f))*.8f,3);float ho=ell(sub(p,v(-1.6f,0,55)),v(6.8f,6.6f,7.8f));d=smin(d,ho-.4f*wrk(p,.4f),2);U(d*.85f,CREPE);
  V q=ry(sub(p,v(3.6f,.2f*sw,55)),-.05f);float f=ell(q,v(4.4f,4.7f,6.9f));f=smin(f,ell(sub(q,v(1,0,-4.6f)),v(2.8f,2.2f,2.4f)),1.6f);f=fmaxf(fabsf(f)-.45f,-q.x+.2f);for(int s=-1;s<2;s+=2)f=smax(f,-ell(rx(sub(q,v(4,s*1.9f,1.1f)),s*.22f),v(2.6f,1.15f,.62f)),.25f);f=smin(f,cap(q,v(4.2f,0,1.4f),v(5,0,-1.1f),.35f,.55f),.6f);f=fmaxf(f,-ell(sub(q,v(3.6f,0,-3.3f)),v(2,.95f,.26f+.7f*WB)));
  {float ck=fabsf(q.y-2.1f+.7f*sinf(q.z*1.7f)+.35f*sinf(q.z*4.1f))-.11f;if(q.z>1.6f)f=fmaxf(f,-ck);f=fmaxf(f,-(len(sub(q,v(3,3.3f,5.4f)))-1.9f));}U(f*.75f,PORC);U(ell(sub(q,v(-.2f,0,0)),v(2.6f,3.4f,5.2f)),VOIDD);for(int s=-1;s<2;s+=2)U(len(sub(q,v(2.4f,s*1.8f,1)))-.62f,VIOL);
  for(int i=0;i<2;i++){U(sleeve(c,S[i],E[i],mixv(E[i],K[i],.55f),3.2f,2.6f,3.4f),CREPE);U(cap(p,E[i],K[i],1.1f,.8f),PORC);U(thinhand(p,K[i],mixv(v(.6f,0,-1),v(1,i?1:-1,0),WB),i?-1:1,1.35f)*.85f,PORC);}return h;}
 if(n==5){ /* the wire form */
  float a=atan2f(p.y,p.x),r=hypotf(p.x,p.y*.86f);float z=p.z,R=z>44?mx(8.2f,3,ss(44,53,z)):z>34?mx(5,8.2f,ss(34,44,z)):mx(13.5f,5,ss(12,34,z));float g=1e9;float n_=14,cell=6.2832f/n_,aa=a-cell*roundf(a/cell);if(z>13&&z<52)g=hypotf(r-R,aa*R)-.36f;for(int i=0;i<8;i++){static const float Z[8]={13,18,24,30,34.5f,40,45,50};float z0=Z[i],R0=z0>44?mx(8.2f,3,ss(44,53,z0)):z0>34?mx(5,8.2f,ss(34,44,z0)):mx(13.5f,5,ss(12,34,z0));g=fminf(g,hypotf(r-R0,z-z0)-(i==0||i==4?.62f:.4f));}
  if(z<=13||z>=52)g=fminf(g,fmaxf(r-R-3,fmaxf(z-52,13-z))+1);U(g*.6f,WIRE);U(cap(p,v(0,0,50),v(0,0,54.5f),1.7f,1.5f),BRASS);U(ell(sub(p,v(0,0,56)),v(2.6f,2.6f,2)),BRASS);
  U(ell(sub(p,v(0,0,42+.6f*sw)),v(3,3.2f,4.1f))+.9f*W,VIOL);{float d=hung(p,34,3,5.6f,14.6f,1.1f,3,7);float ty=vn(v(p.x*.3f,p.y*.3f,p.z*.18f))*.7f+vn(mul(p,.9f))*.3f;d=fmaxf(fabsf(d)-.25f,(.50f-ty+.012f*(p.z-20))*4);U(d*.7f,VEIL);}
  for(int i=0;i<2;i++){V k=K[i];U(cap(p,S[i],E[i],.55f,.45f),WIRE);U(len(sub(p,S[i]))-1.4f,BRASS);U(len(sub(p,E[i]))-1.1f,BRASS);U(cap(p,E[i],k,.45f,.4f),WIRE);U(thinhand(p,k,mixv(v(.6f,0,-1),v(1,i?1:-1,0),WB),i?-1:1,1.2f)*.85f,WIRE);}return h;}
 if(n==6){ /* the bell: hangs in the air like something from the deep */
  float pu=1+.06f*sw+.12f*WB;V q=sub(p,v(0,0,46));float a=atan2f(p.y,p.x),r=hypotf(p.x,p.y);float R=13*pu;float o=ell(q,v(R,R,13.5f)),in=ell(sub(q,v(0,0,-1.6f)),v(R-1.5f,R-1.5f,12.4f));float d=smax(fmaxf(o,-in),-(q.z+4+1.2f*sinf(a*8)),.8f);d-=.35f*powf(fabsf(cosf(a*4)),6)*ss(12,0,q.z);U(d*.8f,JELLY);U(ell(sub(q,v(0,0,3)),v(5,5,5.4f))+.9f*W+.5f*sinf(a*5),VIOL);
  for(int i=0;i<8;i++){float g=i*.785f;V A=v(cosf(g)*R*.86f,sinf(g)*R*.86f,41),B=v(cosf(g)*R*.7f-2,sinf(g+.2f*sw)*R*.75f,26+4*hs(i,1,1)),C=v(cosf(g)*R*.62f-6,sinf(g+.3f)*R*.7f+2*sw,8+9*hs(i,2,1));U(bend(p,A,B,C,.75f,.5f,.16f,1)*.9f,JELLY);U(len(sub(p,mixv(A,B,.95f)))-.75f,VIOL);}
  for(int i=0;i<4;i++){float g=i*1.57f+.6f;V A=v(cosf(g)*2.4f,sinf(g)*2.4f,42),B=v(cosf(g)*4,sinf(g)*4+sw,28),C=v(-5+cosf(g)*2.4f,sinf(g)*3-sw,10+4*hs(i,3,3));V u=v(p.x,p.y,p.z);float w=bend(u,A,B,C,1.9f,1.5f,.3f,2)+.6f*sinf(p.z*1.1f+i*2);U(w*.6f,VEIL);}return h;}
 if(n==7){ /* broken slate, holding the shape of somebody */
  float g=1e9;for(int i=0;i<34;i++){float f1=hs(i,1,4),f2=hs(i,2,4),f3=hs(i,3,4),z=5+i*1.42f;float R=z>46?mx(7.4f,2.6f,ss(46,52,z)):mx(3,7.6f,ss(3,42,z));float a=i*2.399f;V o=v(cosf(a)*R*.72f-ss(30,4,z)*2,sinf(a)*R*1.12f,z+.5f*sinf(PHB+i));if(len(sub(p,o))>11){g=fminf(g,len(sub(p,o))-8);continue;}V q=rz(sub(p,o),a+.5f*(f1-.5f));q=ry(q,.35f*(f2-.5f));q=rx(q,.9f*(f3-.5f));float s=.55f+.55f*ss(3,28,z);float e=fmaxf(fabsf(q.x)-.62f,fmaxf(fabsf(q.y*.8f+q.z*.5f*(f2-.3f))-2.7f*s,fabsf(q.z+q.y*.6f*(f1-.5f))-3.7f*s));g=fminf(g,e);}
  U(g*.7f,SLATE);{V q=sub(p,v(1,0,56));float f=ell(q,v(5,4.7f,6.8f));float cr1=fabsf(q.y+.5f*q.z-1.2f)-.42f,cr2=fabsf(q.z-.3f*q.y-.8f)-.36f,cr3=fabsf(q.x-.6f*q.z+1)-.4f;f=fmaxf(f,-fminf(cr1,fminf(cr2,cr3)));f=smax(f,fabsf(q.y+q.x*.5f)-4.6f,.2f);U(f*.75f,SLATE);U(ell(q,v(3.9f,3.6f,5.6f)),VIOL);}U(cap(p,v(-2,0,12),v(0,0,48),.5f,2.8f)+W*2,VIOL);
  for(int i=0;i<2;i++)for(int j=0;j<7;j++){V o=j<3?mixv(S[i],E[i],j/2.6f):mixv(E[i],K[i],(j-2.6f)/3.8f);V q=rx(rz(sub(p,o),j*1.3f+i),j*.8f);float s=1-.07f*j;U(fmaxf(fabsf(q.x)-.75f,fmaxf(fabsf(q.y+q.z*.3f)-1.9f*s,fabsf(q.z)-2.2f*s))*.75f,SLATE);}return h;}
 if(n==8){ /* the tall one */
  float d=bend(p,v(-1,0,50),v(-2,0,34),v(-6,sw*1.5f,8),4.7f,3.6f,.5f,3);d=smin(d,ell(sub(p,v(-.5f,0,48)),v(4.4f,8,5)),3);for(int i=0;i<5;i++){float g=(i-2)*.9f;d=smin(d,bend(p,v(-1,sinf(g)*3,32),v(-3-1.5f*cosf(g),sinf(g)*5.5f,20),v(-8-3*hs(i,1,6),sinf(g)*7+sw,5+7*hs(i,2,6)),2.2f,1.5f,.15f,1.5f),1.8f);}V q=ry(sub(p,v(3,0,60.5f)),-.28f);float hd=ell(q,v(4.2f,4.1f,8.4f));hd=smin(hd,ell(sub(q,v(-3.4f,0,3)),v(5,4,5.6f)),2.4f);d=smin(d,hd,2);d=smin(d,cap(p,v(-1,0,48),v(1.4f,0,55),2.2f,1.9f),1.4f);float sl=fmaxf(hypotf(q.y*1.7f,q.z*.32f)-1.35f-.5f*WB,-q.x);d=smax(d,-fmaxf(sl,3.2f-q.x),.4f);U(d*.85f,ASHSK);U(fmaxf(hypotf(q.y*1.7f,q.z*.32f)-1.2f-.5f*WB,fabsf(q.x-2.5f)-.8f)*.7f,VIOL);
  for(int i=0;i<2;i++){float s=i?-1:1;V s0=v(-.5f,s*7.4f,49),e=mixv(v(-1,s*13,33),v(6,s*14,40),WB),w=mixv(v(5,s*12.4f,14+2*sw*s),v(16,s*6,44),WB);U(bend(p,s0,e,w,1.9f,1.25f,.95f,.8f),ASHSK);U(thinhand(p,w,mixv(v(.5f,0,-1),v(1,-s,0),WB),s,1.75f)*.85f,ASHSK);}return h;}
 { /* the mourner */
  float d=hung(p,33,3,4.8f,15.5f,1.0f,5,9);d=smin(d,ell(sub(p,v(0,0,40)),v(5,7,9))-.35f*wrk(p,.4f),1.6f);U(d*.85f,CREPE);U(cylz(sub(p,v(0,0,33)),5.4f,.8f,.4f),VEIL);V q=ry(sub(p,v(1,0,59.5f)),.10f);V qh=q;q=ry(q,.20f);float r=hypotf(q.x,q.y*.92f);float br=fmaxf(fabsf(q.z+.05f*r*r*.18f)-.42f,r-11.5f);U(br*.7f,CREPE);U(smax(cylz(sub(q,v(-.5f,0,2.4f)),5,2.6f,1.6f),-1e3f,1),CREPE);U(cylz(sub(q,v(-.5f,0,1.1f)),5.35f,.8f,.3f),VIOL+0==VIOL?VEIL:VEIL);for(int i=0;i<5;i++){float a=i*1.257f;U(ell(sub(q,v(-1+cosf(a)*1.5f,5.2f+sinf(a)*.7f,2.2f+sinf(a)*1.5f)),v(1.5f,1.1f,1.5f)),VEIL);}
  {float z=q.z,a=atan2f(q.y,q.x),R=9.2f+1.0f*ss(0,-16,z)+.75f*sinf(a*13+z*.05f)*ss(0,-9,z);float bot=-19-5*vn(v(a*3,2,2))-2*vn(v(a*11,5,2));float v_=fmaxf(fabsf(hypotf(q.x,q.y*.95f)-R)-.25f,fmaxf(z+.6f,bot-z));float op=(.20f+.045f*fmaxf(0,-z-2))-fabsf(a);v_=fmaxf(v_,op*R*.8f);float ho_=vn(v(a*4,z*.35f,7))*.6f+vn(v(a*9,z*.8f,3))*.4f;v_=fmaxf(v_,(ho_-.70f)*4);U(v_*.55f,VEIL);}
  q=qh;U(ell(sub(q,v(.6f,0,-6)),v(3.6f,3.4f,4.8f)),VOIDD);for(int s=-1;s<2;s+=2)U(len(sub(q,v(4.0f,s*1.65f,-6.4f)))-.95f,VIOL);U(cap(p,v(0,0,45),v(.6f,0,52),1.8f,1.7f),HANDM);
  for(int i=0;i<2;i++){V s0=v(0,i?-6:6,44),e=mixv(v(1,i?-10:10,35),E[i],WB),w=mixv(v(8.5f,i?-1.6f:1.6f,33),K[i],WB);U(sleeve(c,s0,e,w,2.8f,2.3f,2),CREPE);U(thinhand(p,w,mixv(v(.6f,i?.5f:-.5f,-.6f),v(1,i?1:-1,0),WB),i?-1:1,1)*.85f,HANDM);}return h;}
}
static void eyeF(H*hh,V p,V c,float r,V look,int me,int slit){H h=*hh;V q=sub(p,c);float d=len(q)-r;V u=mul(q,1/(len(q)+1e-5f));float f=dot(u,nrm(look)),s=slit==1?fabsf(dot(u,nrm(v(-look.z*look.x,-look.z*look.y,look.x*look.x+look.y*look.y)))):slit==2?hypotf(u.x*look.y-u.y*look.x,0):0;int pu=slit==0?0:slit==1?(f>.45f&&s<.21f):(f>.5f&&s<.17f);U(d,pu?BLK:me);*hh=h;}
static H frogs(V p,int n){H h={1e9,0};float b=bx(sub(p,v(0,0,21)),v(38,36,30),0);if(b>6)return (H){b,OLIVE};
 float z0=p.z,bob=GOB*1.6f*sinf(PHB*2),W=vn(mul(p,.7f))-.5f,W1=fb(mul(p,.17f),3)-.5f;V P=p;p.z-=bob;float hi=n==9?15:0,sm=n==9?.80f:1;p.z-=hi;V bp=p;p=mul(p,1/sm);
 static const int BM[10]={OLIVE,GLASF,RIVST,LEAFF,NIGHT,LEAFF,SLBLU,VERDI,PALEA,DARTM};int M=BM[n];if(n==3)M=OLIVE;
 V q=sub(p,v(-8,0,9));q=ry(q,WB*.26f);q=add(q,v(-8,0,9));
 float hw=n==4?14:n==5?14.5f:n==8?11:12.5f;float d=ell(sub(p,v(-8,0,13.5f)),v(15,n==5?14:12,n==2?10.5f:9.6f));if(n==8)d=smin(d,bend(p,v(-16,0,11),v(-26,2*sinf(PHB),9),v(-36,5*sinf(PHB),8),6,3.6f,.6f,3),3);
 float hd=ell(sub(q,v(8,0,14.4f)),v(12.6f,hw,n==4?10:8.4f));d=smin(d,hd,5);
 /* brows */ float ex=n==6?9:8.6f,ey=n==4?8.6f:n==8?8.4f:7.8f,ez=n==4?22:n==8?21.2f:21.4f,er=n==4?2.4f:n==8?2.3f:n==9?4:3.5f;if(n!=7)for(int s=-1;s<2;s+=2)d=smin(d,len(sub(q,v(ex-.6f,s*ey,ez-1)))-er-.7f,2.2f);
 if(n==0||n==3){for(int s=-1;s<2;s+=2){float g=cap(p,v(6,s*8.6f,19.5f),v(-17,s*7.4f,18.6f),1,.7f);d=smin(d,g,1.4f);}}
 if(n==5){d=smin(d,cap(q,v(17.6f,0,18.6f),v(22,0,24.4f),2,.25f),1.4f);for(int i=0;i<9;i++)for(int s=-1;s<2;s+=2){float t=i/8.f;V a=v(3-26*t,s*(12.4f*sinf(1.1f+1.7f*t)),15-2*t);d=smin(d,cap(p,a,add(a,v(-1.6f,s*3.4f,1.2f)),1.2f,.15f),.8f);}}
 d+=W1*(n==1||n==6||n==9||n==8?.5f:1.5f)+W*(n==5||n==2?.55f:n==0||n==3?.35f:.1f);
 if(n==0||n==5){float bu=vn(mul(p,.40f));d-=.9f*ss(.5f,.9f,bu)*ss(11,19,p.z);}
 if(n==5)for(int s=-1;s<2;s+=2){float g=bend(q,v(ex-2.5f,s*8.2f,22),v(ex-1.5f,s*11.6f,28),v(ex-6,s*14.4f,34.5f),3.1f,1.9f,.35f,1);U((g-.16f*sinf(q.z*3.2f))*.8f,HANDM);d=smin(d,len(sub(q,v(ex-2.5f,s*8.4f,22)))-4,1.6f);}
 d=smax(d,1.4f-p.z-(n==9?hi:0),2);
 /* limbs */
 int LM=n==3?OLIVE:M;float lg=0;for(int i=0;i<4;i++){int F=i<2;float sd=i&1?-1:1,a=PHB+(i==0||i==3?0:3.1416f),k=GOB*6*sinf(a),lf=GOB*4.6f*fmaxf(0,cosf(a));V A,B,C,D;float r=1;
  if(n==9){A=F?v(5,sd*7,hi+11):v(-11,sd*7,hi+11);B=F?v(10+k*.4f,sd*20,hi+16+lf*.5f):v(-15+k*.4f,sd*21,hi+17+lf*.5f);C=F?v(17+k,sd*23,1.6f+lf):v(-22+k,sd*25,1.6f+lf);D=C;r=.62f;}
  else if(F){A=v(6,sd*9,11);B=v(5+k*.4f,sd*19.5f,13.5f+lf*.5f);C=v(14+k,sd*20,1.8f+lf);D=C;}
  else{A=v(-14,sd*8,12.5f);B=v(-3+k*.5f,sd*20.5f,15+lf*.4f);C=v(-19+k*.6f,sd*22.5f,4.4f+lf);D=v(-9+k,sd*28,1.6f+lf);}
  if(n==8)r=.8f;if(n==5)r=1.12f;float l=bend(P,A,B,C,(F?3.6f:5.4f)*r,(F?2.5f:3)*r,(F?1.6f:1.7f)*r,1.2f);if(!F&&n!=9)l=smin(l,cap(P,C,D,1.8f*r,1.6f*r),.9f);
  float g0=F?sd*.25f:sd*.2f;for(int c=0;c<4;c++){float g=g0+(c-1.5f)*.52f;float L=(F?6.4f:8)*(n==9?.85f:1);V t=add(D,v(cosf(g)*L,sinf(g)*L,-D.z+1.1f+lf));l=smin(l,cap(P,D,t,1.1f*r,.6f),.5f);float pad=ell(sub(P,t),v(1.55f,1.55f,1));if(n==9||n==1||n==6)U(pad,n==1?TEALG:n==6?SLBLU:AMBG);else l=smin(l,pad+.35f,.4f);
   if(!F&&c<3&&n!=2&&n!=7){float g2=g+.52f;V t2=add(D,v(cosf(g2)*L,sinf(g2)*L,-D.z+1.1f+lf));l=fminf(l,fmaxf(tri(P,D,mixv(D,t,.85f),mixv(D,t2,.85f))-.22f,-1e3f));}}
  if(n==7){U(len(sub(P,B))-3.5f,BRASS);U(l*.85f,VERDI);}else if(n==2){U(l*.85f,RIVST);}else{d=n==9?d:d;if(n==9){U(l*.85f,DARTM);}else d=smin(d,l,2);}
  (void)lg;}
 /* the mouth */
 V m=sub(q,v(8,0,12.6f));float lip=m.z-.05f*(m.y*m.y)*.32f+(m.x-9)*-.02f;int T=0;
 if(n==4){for(int i=0;i<13;i++){float g=(i-6)*.235f;V a=v(8+cosf(g)*12,sinf(g)*(hw-1),13.4f+WB*2.5f);U(cap(q,a,add(a,v(.5f,0,-2.6f-1.2f*hs(i,1,1))),.42f,.08f),PADM);}}
 if(n!=7){float gr=fmaxf(fabsf(lip)-.34f,1-m.x);gr=fmaxf(gr,-(hd+1.5f));d=fmaxf(d,-gr*.8f);if(WB>0){float ho=ell(sub(q,v(19,0,12.4f+WB*.5f)),v(13,hw-2.6f,6.2f*WB));if(ho<.35f)T=1;d=smax(d,-ho,1);U(ell(sub(q,v(9.6f,0,12)),v(2,3.6f,2.3f*WB)),n==1?TEALG:n==4||n==3||n==9?AMBG:n==6||n==8?VIOL:TEALG);}for(int s=-1;s<2;s+=2)d=fmaxf(d,-(len(sub(q,v(19.6f,s*2,17.6f)))-.5f));}
 if(n==7){ /* a sluice valve with a leaf in it */
  V o=ry(sub(q,v(18,0,14.6f)),.18f);float rr=hypotf(o.y,o.z),an=atan2f(o.z,o.y),R=8+WB;d=smin(d,ext(rr-R-1.2f,fabsf(o.x+3)-4,1.2f),2.4f);d=fmaxf(d,-fmaxf(rr-R+1,-8-o.x));U(hypotf(rr-R-.6f,o.x*.9f)-1.7f,BRASS);for(int i=0;i<10;i++){float g=i*.6283f;U(len(v(o.x-1.5f,o.y-cosf(g)*(R+.8f),o.z-sinf(g)*(R+.8f)))-.75f,WIRE);}
  float ir=.8f+WB*5;float bl=fmaxf(fabsf(o.x+1.2f+.35f*sinf(an*7+rr*.55f))-.35f,fmaxf(ir-rr*cosf(fmodf(an+6.2832f+rr*.09f,.8976f)-.4488f),rr-R+.4f));U(bl*.6f,WIRE);U(fmaxf(rr-R+1.4f,fabsf(o.x+4.5f)-.6f),TEALG);for(int s=-1;s<2;s+=2){V e=v(9,s*8.2f,22);U(cap(q,v(6,s*7,18),e,3.6f,3.2f),VERDI);U(len(sub(q,add(e,v(1.6f,s*.6f,.9f))))-2.7f,AMBG);V k=sub(q,add(e,v(1.6f,s*.6f,.9f)));V u=nrm(v(.85f,s*.42f,.3f));float al=dot(k,u);U(hypotf(len(sub(k,mul(u,al)))-2.7f,al-.6f)-.65f,BRASS);}
  for(int i=0;i<4;i++){float x=-1-i*5.2f;V o2=v(p.x-x,p.y,p.z-13);float R2=ell(v(p.x+8,p.y,p.z-13.5f),v(15.6f,12.6f,10.2f));U(fmaxf(fabsf(R2)-.55f,fabsf(o2.x)-.9f)*.8f,BRASS);}}
 if(n==2){ /* stones on its back */
  for(int i=0;i<15;i++){float a=i*2.4f,e=.42f+1.1f*hs(i,2,9);V c=v(-8+cosf(a)*cosf(e)*13.5f,sinf(a)*cosf(e)*10.6f,14+sinf(e)*9.6f);if(c.x>8)continue;V o=rz(sub(p,c),a);float r=3.6f+2.2f*hs(i,4,9);float g=ell(o,v(r,r*1.15f,r*.72f))+W*.7f;U(g*.8f,i%4==1?MOSSF:SLATE);}
  {float g=ell(sub(p,v(-10,2,22.6f)),v(8,6,2.6f))+1.6f*(vn(mul(p,.9f))-.5f);U(g*.7f,MOSSF);}for(int i=0;i<6;i++){V a=v(-12+hs(i,1,2)*7,-2+hs(i,2,2)*8,24);V t=add(a,v(-2+4*hs(i,3,2),-2+4*hs(i,4,2),5+3*hs(i,5,2)));U(cap(p,a,t,.28f,.2f),MOSSF);U(len(sub(p,t))-.75f,AMBG);}}
 if(n==3){float br=.5f+.5f*sinf(PHB*2),R=7.6f+1.2f*br+3.2f*WB;V o=sub(q,v(13.5f,0,6.5f));float a=atan2f(o.y,o.x);float g=ell(o,v(R,R*1.12f,R*.72f));g-=.22f*fabsf(sinf(a*9));g=fmaxf(g,-(p.z-.3f));U(g*.85f,SACM);}
 if(n==4){V A=v(10,0,23.5f),B=v(16,1.5f*sinf(PHB),37),C=v(26,3*sinf(PHB),34);U(bend(q,A,B,C,1.1f,.6f,.35f,1.4f),NIGHT);U(len(sub(q,add(C,v(.6f,0,-1.6f))))-2.3f,TEALG);for(int i=0;i<7;i++)for(int s=-1;s<2;s+=2){V a=v(3-i*3.6f,s*(11.8f*sinf(1.2f+.24f*i)),14.4f);U(len(sub(p,a))-.72f,TEALG);}}
 if(n==1){for(int i=0;i<16;i++){float a=i*2.4f,e=.1f+1.3f*hs(i,2,3);V c=v(-6+cosf(a)*cosf(e)*14.4f,sinf(a)*cosf(e)*11.6f,13.6f+sinf(e)*9.3f);if(c.x>5)continue;U(ell(sub(p,c),v(1,1,1))-.45f*hs(i,5,5),TEALG);}U(cap(p,v(4,0,23.3f),v(-20,0,19),.5f,.4f)-.25f*sinf(p.x*1.6f),TEALG);}
 if(n==6){ /* a sail along its back, and four eyes */
  float x=p.x,t=(x+24)/26;if(t>-.2f&&t<1.2f){float hgt=22.5f+7.6f*sinf(cl(t,0,1)*3.14f)-1.2f*fabsf(sinf(x*.9f))-ss(.7f,1,t)*0;float g=fmaxf(fabsf(p.y)-.38f-.28f*powf(fabsf(cosf(x*.9f)),8),fmaxf(p.z-hgt,12-p.z));g=fmaxf(g,fmaxf(x-3,-24-x));U(g*.7f,VIOL+0);}
  for(int s=-1;s<2;s+=2){eyeF(&h,q,v(14.4f,s*7.2f,18.6f),1.9f,v(1,s*.6f,.5f),BLK,0);}}
 if(n==8){for(int s=-1;s<2;s+=2)for(int i=0;i<3;i++){V A=v(1,s*9.6f,15+i*2.6f),B=v(-3-i*1.5f,s*(16+i),19+i*4.6f),C=v(-9-i*2,s*(20.5f-i*1.5f),20.5f+i*6.4f+WB*2);float g=bend(p,A,B,C,1.15f,.85f,.3f,.8f);for(int j=0;j<7;j++){float t=j/6.f;V o=t<.5f?mixv(A,B,t*2):mixv(B,C,t*2-1);g=fminf(g,cap(p,o,add(o,v(-2.4f,s*.6f,-2.6f)),.42f,.12f));g=fminf(g,cap(p,o,add(o,v(2,s*.8f,2.2f)),.42f,.12f));}U(g*.9f,GILLR);}
  {float x=p.x;float hgt=17+3.5f*ss(-6,-20,x)*ss(-38,-24,x);U(fmaxf(fmaxf(fabsf(p.y-2.4f*sinf(PHB)*ss(-14,-36,x))-.35f,fmaxf(p.z-hgt,6-p.z)),fmaxf(x+6,-36-x))*.7f,PALEA);}}
 U(d*sm*.72f,T?THRO:M);
 if(n!=7)for(int s=-1;s<2;s+=2){V c=v(ex,s*ey,ez);eyeF(&h,q,c,er,v(.75f,s*.5f,.5f),n==4?TEALG:n==6||n==8?BLK:n==9?AMBG:GOLDE,n==1||n==0||n==3||n==5||n==2?1:n==9?2:0);}
 (void)z0;(void)bp;return h;}
