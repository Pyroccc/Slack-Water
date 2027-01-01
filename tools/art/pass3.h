// ---- the eight portal masters, 110..117: one robe for every faction ----
enum{RTAN=260,RNET,ROIL,ROLIVE,RGREY,RVIO,RLEATH,RBLK,RRED,RGRN,RGRN2,RWHT,RROPE,ROIL2,RREDD,RTAN2, IRONB=280,GLOWO,GLOWV,GLOWT,CORKM,WOODS,GLASB,SKINP_,PORCM,FLAME,BRASB};
static MT mt3(int m){switch(m){
 case RTAN:return (MT){{.120f,.088f,.052f},{.205f,.155f,.095f},.08f,.6f,.6f};case RTAN2:return (MT){{.085f,.060f,.044f},{.140f,.098f,.066f},.08f,.6f,.6f};case RNET:return (MT){{.050f,.052f,.040f},{.090f,.090f,.066f},.1f,.5f,.3f};
 case ROIL:return (MT){{.030f,.050f,.060f},{.050f,.080f,.092f},.75f,.3f,.3f};case ROIL2:return (MT){{.026f,.046f,.058f},{.042f,.070f,.084f},.7f,.3f,.3f};
 case ROLIVE:return (MT){{.052f,.058f,.034f},{.096f,.102f,.062f},.10f,.55f,.5f};case RGREY:return (MT){{.190f,.182f,.165f},{.270f,.258f,.235f},.12f,.5f,.45f};case RVIO:return (MT){{.060f,.046f,.105f},{.094f,.074f,.155f},.3f,.4f,.3f};
 case RLEATH:return (MT){{.070f,.037f,.023f},{.122f,.066f,.038f},.45f,.35f,.45f};case RBLK:return (MT){{.020f,.018f,.022f},{.044f,.040f,.046f},.16f,.45f,.5f};case RRED:return (MT){{.110f,.024f,.019f},{.175f,.043f,.033f},.12f,.5f,.5f};case RREDD:return (MT){{.090f,.018f,.016f},{.145f,.032f,.026f},.12f,.5f,.5f};
 case RGRN:return (MT){{.032f,.062f,.051f},{.058f,.100f,.082f},.1f,.55f,.5f};case RGRN2:return (MT){{.026f,.054f,.046f},{.048f,.086f,.072f},.1f,.55f,.5f};case RWHT:return (MT){{.27f,.255f,.225f},{.38f,.36f,.32f},.15f,.5f,.35f};case RROPE:return (MT){{.20f,.155f,.090f},{.31f,.245f,.150f},.1f,.6f,.5f};
 case IRONB:return (MT){{.045f,.044f,.046f},{.095f,.088f,.084f},.9f,.3f,.35f};case GLOWO:return (MT){{.3f,.14f,.04f},{.34f,.16f,.05f},.2f,.3f,0,{1.25f,.48f,.08f}};case GLOWV:return (MT){{.13f,.10f,.24f},{.18f,.15f,.30f},.2f,.3f,0,{.42f,.26f,1.15f}};case GLOWT:return (MT){{.05f,.16f,.14f},{.06f,.2f,.18f},.2f,.3f,0,{.12f,.72f,.58f}};
 case CORKM:return (MT){{.20f,.105f,.050f},{.30f,.165f,.080f},.15f,.5f,.4f};case WOODS:return (MT){{.075f,.050f,.032f},{.135f,.094f,.060f},.25f,.45f,.4f};case GLASB:return (MT){{.010f,.011f,.016f},{.016f,.016f,.024f},2.2f,.07f,0};
 case SKINP_:return (MT){{.30f,.185f,.135f},{.36f,.235f,.175f},.35f,.4f,.15f};case PORCM:return (MT){{.50f,.49f,.46f},{.40f,.40f,.38f},1.1f,.16f,.04f};case FLAME:return (MT){{.4f,.2f,.05f},{.4f,.2f,.05f},.1f,.3f,0,{1.6f,.85f,.24f}};case BRASB:return (MT){{.30f,.20f,.075f},{.22f,.155f,.065f},1.2f,.24f,.15f};}
 return (MT){{.3f,.3f,.3f},{.3f,.3f,.3f},.3f,.5f,.2f};}
static float mantle(V p,float z0,float z1,float r0,float r1,int n,float ph){float a=atan2f(p.y,p.x),t=cl((z0-p.z)/(z0-z1),0,1);float R=mx(r0,r1,sqrtf(t))+.55f*t*sinf(a*n+ph);float hem=z1+1.1f*sinf(a*n*.5f+ph)+1.6f*vn(v(a*3+ph,1,ph));return fmaxf(fabsf(hypotf(p.x,p.y*.80f)-R)-.55f,fmaxf(p.z-z0,hem-p.z))*.62f;}
static float hoodD(V p,V c,float cut){V q=sub(p,c);float o=ell(q,v(6.5f,5.9f,7.2f));o=smin(o,ell(sub(q,v(-3.2f,0,.6f)),v(5,4.4f,5.6f)),2);o=smin(o,ell(sub(q,v(-1,0,-6.5f)),v(6.8f,7.6f,4)),2.5f);o-=.35f*wrk(p,.4f);return smax(o,-ell(sub(q,v(5.2f,0,-.6f)),v(5.6f,cut,5.4f)),.7f);}
static float chain(V p,V a,V b,V c,float r){float g=1e9;for(int i=0;i<12;i++){float t=i/11.f;V o=mixv(mixv(a,b,t),mixv(b,c,t),t);g=fminf(g,ell(sub(p,o),v(r*(i&1?.6f:1.1f),r*(i&1?1.1f:.6f),r*1.15f)));}return g;}
static H lant(V p,V c,int gl,H h){V q=sub(p,c);if(len(q)>9){U(len(q)-6,IRONB);return h;}U(cylz(sub(q,v(0,0,-3)),2.5f,.6f,.3f),IRONB);U(cylz(sub(q,v(0,0,3)),2.5f-.45f*(q.z-2.4f),.9f,.3f),IRONB);for(int i=0;i<4;i++){float a=i*1.571f+.785f;U(cap(q,v(cosf(a)*2.1f,sinf(a)*2.1f,-3),v(cosf(a)*2.1f,sinf(a)*2.1f,3),.3f,.3f),IRONB);}U(ell(q,v(1.5f,1.5f,2.3f)),gl);U(hypotf(hypotf(q.y,q.z-4.8f)-1.1f,q.x)-.28f,IRONB);return h;}
static H master(V p,int n){H h={1e9,0};float b=bx(sub(p,v(1,0,38)),v(21,23,44),0);if(b>6)return (H){b,RTAN};
 float sw=sinf(PHB),W=vn(mul(p,.7f))-.5f;V g0=p;{float k=ss(40,0,p.z)*GOB;p.y+=k*1.7f*sw;p.x+=k*(2.2f+1.3f*cosf(PHB*2));}p.z-=GOB*.7f*fabsf(sw)*ss(0,20,p.z); /* walking: the skirts lag and sway */
 static const int A[8]={RTAN,ROIL,ROLIVE,RGREY,RLEATH,RBLK,RRED,RGRN},B[8]={RTAN2,ROIL2,RNET,RVIO,RLEATH,RBLK,RREDD,RGRN2};int M=A[n],N=B[n];
 float stf=n==0||n==2||n==6||n==1?1:0; /* something in the right hand */
 V S[2],E[2],K[2];for(int i=0;i<2;i++){float q=i?-1:1;S[i]=v(0,q*7.6f,49);E[i]=v(.5f,q*12,38.5f);K[i]=v(7.5f,q*5.2f,35.5f);}
 if(stf){E[1]=v(2,-13.2f,39.5f);K[1]=v(10,-13,39);}
 if(n==3){E[0]=v(3,12.5f,40);K[0]=v(11,8,41);E[1]=v(3,-12.5f,40);K[1]=v(11,-8,41);}
 if(n==5){K[0]=v(10.5f,2.6f,37.5f);K[1]=v(10.5f,-2.6f,37.5f);}
 if(n==7){K[0]=v(7.6f,1.6f,35);K[1]=v(7.6f,-1.6f,35);}
 /* under robe, over robe */
 float u=hung(v(p.x,p.y*.94f,p.z),46,.8f,6,n==4?11:12.2f,.9f,n*1.7f+2,7);U(u,N);
 float o=hung(v(p.x+.4f,p.y*.92f,p.z),49,n==3?5:n==5?1.2f:n==6?3:7.5f,6.6f,n==7?14:n==2?13.4f:12.8f,1.15f,n*2.3f+1,n==6?9:6);o=smin(o,(ell(sub(p,v(-.3f,0,46)),v(6.4f,9.9f,7.4f))-.6f*wrk(p,.3f))*.8f,3);
 /* most are open down the front */
 if(n!=2&&n!=6&&n!=5){float gap=fmaxf(fabsf(p.y)-.5f-.085f*fmaxf(33-p.z,0),-p.x);o=fmaxf(o,-gap*.7f);}
 U(o,M);
 for(int i=0;i<2;i++){float q=i?-1:1;float s=sleeve(p,S[i],E[i],K[i],3.9f,3.7f,n==7?4.6f:4.1f);V ud=nrm(sub(K[i],E[i]));float al=dot(sub(p,K[i]),ud),rr=len(sub(sub(p,K[i]),mul(ud,al)));s=smax(s,al-.3f,.3f);s=fmaxf(s,-fmaxf(rr-3,-3.2f-al));U(s,rr<3.15f&&al>-3.3f?N:M);
  if(n!=7){V d=stf&&i?v(.5f,.5f,0):n==3?v(1,0,.55f):v(1,-q*.6f,-.25f);U(thinhand(p,add(K[i],mul(ud,1.6f)),d,i?-1:1,1)*.85f,n==4||n==2?RBLK:n==3?RVIO:SKINP_);}}
 V hc=v(1.2f,0,56);float f;
 switch(n){
 case 0:{ /* Pickers: sacking in patches, a net over the shoulders with its corks still on, a boat hook with a lamp */
  U(hoodD(p,hc,4.6f),RTAN2);U(ell(sub(p,add(hc,v(2.2f,0,-.6f))),v(4,4,5)),VOIDD);f=ell(sub(p,add(hc,v(4.1f,0,-2.6f))),v(2.6f,3.3f,3.1f));U(f-.2f*wrk(p,.5f),RNET);for(int s=-1;s<2;s+=2){U(cyly(rz(v(p.x-6.9f,p.y-s*1.7f,p.z-57),1.57f),1.25f,.6f,.3f),BRASB);U(len(sub(p,v(7.1f,s*1.7f,57)))-.95f,GLOWO);}
  float a=atan2f(p.y,p.x),m=mantle(p,51,36,6.5f,12.2f,8,1);float gx=fabsf(sinf(a*9+p.z*.5f)),gy=fabsf(sinf(a*9-p.z*.5f));m=fmaxf(m,(fminf(gx,gy)-.34f)*1.3f);U(m*.7f,RNET);for(int i=0;i<11;i++){float g=i*.571f+.2f;U(ell(sub(p,v(cosf(g)*12.4f,sinf(g)*15.2f,35.6f+hs(i,1,1))),v(1.5f,1.5f,1.15f)),i%3?CORKM:RRED);}
  U((cylz(sub(p,v(.4f,0,33)),8.4f,.9f,.6f)-.25f*sinf(a*26+p.z*3))*.7f,RROPE);U(cap(p,v(8.6f,2,33),v(9.6f,2.8f,20),.7f,.6f)-.15f*sinf(p.z*4),RROPE);
  U(cap(g0,v(11.5f,-13.4f,1),v(10.6f,-13.4f,71),.85f,.75f),WOODS);U(bend(p,v(10.6f,-13.4f,70),v(11,-13.4f,76),v(15.4f,-13.4f,73),.8f,.35f,.5f,.5f),IRONB);U(cap(p,v(10.6f,-13.4f,70),v(10.5f,-13.4f,78),.7f,.15f),IRONB);h=lant(p,v(15.3f,-13.4f,66.4f),GLOWO,h);}break;
 case 1:{ /* Lock-tenders: oilskins, a storm brim, and the long key that turns the paddles */
  float a=atan2f(p.y,p.x);U(mantle(p,52,31,6.2f,13.4f,5,2),ROIL);U((cylz(sub(p,v(.4f,0,50.4f)),7.4f+.6f*(50.4f-p.z),1.2f,.6f))*.7f,BRASB);for(int i=0;i<8;i++){float g=i*.785f;U(len(sub(p,v(.4f+cosf(g)*7.9f,sinf(g)*7.9f,50.6f)))-.7f,BRASB);}
  V q=ry(sub(p,add(hc,v(-.6f,0,2.6f))),-.16f);float r=hypotf(q.x+1.4f,q.y);U(ell(sub(p,hc),v(4.9f,4.5f,6.2f)),VOIDD);f=ell(sub(p,add(hc,v(2.2f,0,-3.4f))),v(4.2f,4.4f,3.6f));U(f-.3f*wrk(p,.45f),ROIL2);float br=fmaxf(fabsf(q.z-2.2f+.028f*r*r+(q.x<0?.035f*q.x*q.x:0))-.45f,r-11.6f+.5f*sinf(a*3));float cr_=ell(sub(q,v(-.6f,0,2.6f)),v(5.9f,5.6f,5));U(smin(fmaxf(cr_,1.6f-q.z),br*.7f,.9f),ROIL);U(fabsf(cr_)<.9f&&fabsf(q.z-3)<.8f?cr_-.3f:9,BRASB);
  for(int s=-1;s<2;s+=2)U(len(sub(p,add(hc,v(4.5f,s*1.7f,.8f))))-.72f,GLOWT);
  U(cap(g0,v(11.5f,-13.4f,1),v(11,-13.4f,66),1,1),IRONB);U(cap(p,v(11,-18.4f,66),v(11,-8.4f,66),1.05f,1.05f),IRONB);for(int s=-1;s<2;s+=2)U(len(sub(p,v(11,-13.4f+s*5.2f,66)))-1.6f,BRASB);U(bx(sub(g0,v(11.5f,-13.4f,3)),v(1.7f,1.7f,3),.3f),BRASB);h=lant(p,v(8.6f,6,27.6f),GLOWT,h);U(chain(p,v(8.4f,4.4f,34),v(8.8f,6,33),v(8.6f,6,32.6f),.4f),IRONB);}break;
 case 2:{ /* Cordon: an army cape down to the ground, a filter mask, a dispatch of tags, a marker lamp on a pole */
  U(hoodD(p,hc,4.9f),ROLIVE);V q=sub(p,add(hc,v(2.6f,0,-.8f)));U(ell(q,v(4,4,5.2f)),RBLK);for(int s=-1;s<2;s+=2){U(cyly(rz(sub(q,v(3.2f,s*1.95f,1.5f)),1.57f-s*.3f),1.75f,.8f,.3f),IRONB);U(len(sub(q,v(3.5f,s*2,1.5f)))-1.35f,GLASB);}U(cap(q,v(2.6f,0,-2),v(6,0,-3.4f),1.9f,1.8f),IRONB);U(cyly(rz(sub(q,v(6.2f,0,-3.5f)),1.57f),2.1f,.9f,.3f),RBLK);
  U(mantle(p,52,33,6.4f,13.6f,4,3),ROLIVE);{float d=fabsf((p.y*.8f+p.z-41))*.72f-1.7f;float sh=fabsf(mantle(p,52,33,7.3f,14.4f,4,3));if(p.x>0)U(fmaxf(sh,d)*.8f,RBLK);for(int i=0;i<6;i++){float y=-7+i*2.7f;U(bx(sub(p,v(14.2f-.055f*y*y,y,40-y*.8f)),v(.35f,.8f,1.3f),.3f),i%2?BRASB:RWHT);}}
  U(cap(p,v(-7,4,40),v(-8,4,74),.45f,.16f),IRONB);U(bx(sub(p,v(-8.6f,2,42)),v(2.6f,5.4f,6.4f),.8f),RNET);U(bx(sub(p,v(-11,2,45)),v(.5f,3.4f,1.5f),.3f),IRONB);
  U(cap(g0,v(11.5f,-13.4f,1),v(11,-13.4f,64),.85f,.85f),IRONB);for(int i=0;i<3;i++)U(cylz(sub(p,v(11,-13.4f,50+i*4.5f)),1.15f,1,.2f),i==1?RWHT:RRED);U(cylz(sub(p,v(11,-13.4f,66)),1.9f,2.2f,.5f),IRONB);U(ell(sub(p,v(11,-13.4f,69.4f)),v(1.9f,1.9f,2.5f)),GLOWO);}break;
 case 3:{ /* the survey: bone-gray robe, violet stole, a dish of wire behind a blank glass face */
  U(smax(hoodD(p,hc,4.9f),-1e3f,1),RGREY);V q=sub(p,add(hc,v(2.9f,0,-.3f)));U(ell(q,v(3.7f,4.2f,5.6f)),GLASB);U(bx(sub(q,v(3.5f,0,.9f)),v(.3f,2.6f,.35f),.2f),GLOWV);
  for(int s=-1;s<2;s+=2){float z=p.z;float R=z>45?7.4f:mx(7.6f,13.4f,ss(45,8,z));V w=v(sqrtf(fmaxf(R*R-9,1)),s*3.3f,z);float e=fmaxf(fabsf(p.y-s*(3.1f+.05f*(45-z)))-1.7f,fmaxf(z-51,9-z));U(fmaxf(fabsf(hypotf(p.x,p.y*.92f)-R-.3f)-.55f,fmaxf(e,-p.x))*.6f,RVIO);if(z<16&&z>10)U(fmaxf(fabsf(hypotf(p.x,p.y*.92f)-R-.6f)-.55f,fmaxf(e,fmaxf(-p.x,fabsf(z-13)-1)))*.6f,BRASB);(void)w;}
  V r=sub(p,v(-6.4f,0,58));float rr=hypotf(r.y,r.z),an=atan2f(r.z,r.y);U(hypotf(rr-12.6f,r.x)-.5f,BRASB);U(hypotf(rr-9,r.x+.9f)-.32f,BRASB);{float ca=6.2832f/12;float aa=an-ca*roundf(an/ca);U(fmaxf(hypotf(rr*sinf(aa),r.x+.5f)-.3f,fmaxf(rr-15.4f-(fabsf(an)<9?1.2f*fabsf(cosf(an*3)):0),5.5f-rr)),BRASB);}for(int i=0;i<12;i+=2){float a=i*.5236f;U(len(sub(r,v(0,cosf(a)*16.4f,sinf(a)*16.4f)))-.85f,GLOWV);}
  U(ell(sub(p,v(15.4f,0,44+.8f*sw)),v(2.5f,2.5f,2.5f))+.5f*W,GLOWV);U(hypotf(hypotf(p.x-15.4f,p.y)-4,p.z-44-.25f*p.y)-.28f,BRASB);}break;
 case 4:{ /* Ironworks: a hide apron-robe, plates on the shoulders, a welder's face with the fire behind it */
  f=ell(sub(p,hc),v(5.2f,5,6.4f));U(f-.2f*wrk(p,.5f),RBLK);V q=ry(sub(p,add(hc,v(2.4f,0,-.6f))),-.06f);float m=ell(q,v(4.8f,5.3f,7.2f));m=fmaxf(m,-q.x-.4f);m=fmaxf(m,-bx(sub(q,v(4.6f,0,1.8f)),v(2,3.1f,1),.3f));U(m*.9f,IRONB);U(bx(sub(q,v(3.2f,0,1.8f)),v(.6f,3.2f,1.1f),.2f),GLOWO);for(int s=-1;s<2;s+=2)U(cyly(sub(p,add(hc,v(1,s*5.2f,.6f))),1.9f,.7f,.3f),BRASB);for(int i=0;i<4;i++)U(bx(sub(q,v(4.7f-.14f*i,0,-1.6f-i*1.1f)),v(.5f,2-.25f*i,.25f),.1f),RBLK);
  for(int s=-1;s<2;s+=2)for(int i=0;i<3;i++){V c=v(-.4f,s*(8.4f+i*1.9f),51-i*3.1f);float e=ell(rx(sub(p,c),s*.5f),v(6.4f-.5f*i,4.6f,3.4f));U(fmaxf(fabsf(e)-.45f,c.z-1.2f-p.z)*.85f,IRONB);U(len(sub(p,add(c,v(5.2f-.4f*i,s*1.2f,.2f))))-.6f,BRASB);}
  {float R=mx(7.8f,12.9f,ss(44,6,p.z));float ap=fmaxf(fabsf(hypotf(p.x,p.y*.92f)-R-.55f)-.5f,fmaxf(fmaxf(p.z-43,8+.05f*p.y*p.y-p.z),fabsf(p.y)-4.6f-.05f*(43-p.z)));U(fmaxf(ap,-p.x)*.62f,RTAN2);}
  U((cylz(sub(p,v(.2f,0,32.6f)),9,1.3f,.4f))*.7f,RBLK);U(bx(sub(p,v(9.2f,0,32.6f)),v(.6f,2,1.8f),.3f),BRASB);U(chain(p,v(6.2f,7,49),v(13,0,33),v(6.2f,-7,49),.9f),IRONB);
  U(cap(p,v(10,-5.6f,12),v(10.6f,-5,36),.85f,.85f),WOODS);U(bx(sub(p,v(10,-5.7f,10.6f)),v(2.4f,4.4f,2.3f),.5f),IRONB);}break;
 case 5:{ /* the Shacks: black, a collar like a wall, a red cloth where the face is, a bowl of fire in both hands */
  {float a=atan2f(p.y,p.x),r=hypotf(p.x+.6f,p.y*.96f),z=p.z;float R=5+.42f*(z-47),hi=63-7*gA(a,1.15f);U(fmaxf(fabsf(r-R)-.5f,fmaxf(z-hi,47.5f-z))*.75f,RWHT);}
  float hd=ell(sub(p,hc),v(4.6f,4.1f,5.8f));hd=smin(hd,cap(p,v(0,0,48),v(.6f,0,53),2.4f,2.4f),1.2f);U(hd,SKINP_);f=ell(sub(p,add(hc,v(.5f,0,-.7f))),v(4.9f,4.5f,5.4f));f=fmaxf(f-.35f*wrk(p,.5f),fmaxf(p.z-57.6f,-p.x-1.4f));U(f*.8f,RREDD);{float d=fmaxf(fabsf(p.x-6.6f-.05f*(54-p.z))-.3f,fmaxf(fabsf(p.y)-2.6f-.03f*(54-p.z)+.3f*sinf(p.z*.7f),fmaxf(p.z-54,37-p.z)));U(d*.6f,RREDD);}for(int s=-1;s<2;s+=2)U(ell(sub(p,add(hc,v(4,s*1.65f,2)))  ,v(.8f,.85f,.5f)),VOIDD);
  for(int i=0;i<9;i++)U(len(sub(p,v(7.3f+.055f*(44-i*4.4f),0,44-i*4.4f)))-.01f,RWHT);{float R=mx(6.9f,12.7f,ss(47,1,p.z));for(int s=-1;s<2;s+=2)U(fmaxf(fabsf(hypotf(p.x,p.y*.92f)-R-.35f)-.35f,fmaxf(fabsf(fabsf(p.y)-4.4f)-.5f,fmaxf(fmaxf(p.z-46,7-p.z),-p.x)))*.6f,RRED);}
  V q=sub(p,v(14,0,37.5f));float bo=fmaxf(fabsf(ell(sub(q,v(0,0,1.6f)),v(4.4f,4.4f,3.6f)))-.45f,q.z-1.4f);U(bo*.9f,IRONB);for(int i=0;i<5;i++){float a=i*1.257f;U(bend(p,v(14+cosf(a)*1.7f,sinf(a)*1.7f,37.6f),v(14+cosf(a+1)*1.9f,sinf(a+1)*1.9f,40.5f),v(14+.5f*sinf(PHB+i),.6f*cosf(PHB*2+i),43.5f+1.8f*hs(i,1,1)),1.3f,.15f,.5f,1),i%2?GLOWO:FLAME);}}break;
 case 6:{ /* the Depot: a red coat to the ground, a flat-topped hat with a veil down the back, railwayman's lamp on a staff */
  float hd=ell(sub(p,hc),v(4.5f,4.1f,5.7f));U(hd,SKINP_);f=ell(sub(p,add(hc,v(1.2f,0,-3))),v(4,4,3.8f));U(f-.25f*wrk(p,.5f),RBLK);for(int s=-1;s<2;s+=2)U(cyly(rz(v(p.x-5.3f,p.y-s*1.75f,p.z-57.4f),1.57f),1.4f,.5f,.2f),BRASB);for(int s=-1;s<2;s+=2)U(len(sub(p,v(5.3f,s*1.75f,57.4f)))-1.1f,GLASB);
  {V q=sub(p,add(hc,v(-.5f,0,8)));float R=5.2f+.10f*q.z;U((cylz(q,R,4.6f,.5f)-.12f*wrk(p,.5f))*.9f,RREDD);U((cylz(sub(q,v(0,0,-3.4f)),5.25f,.8f,.2f)),RWHT);U(cylz(sub(q,v(0,0,-1.2f)),5.4f,.35f,.1f),BRASB);}
  {float a=atan2f(p.y,-p.x-.5f),r=hypotf(p.x+.5f,p.y),z=p.z;float R=5.6f+2.9f*ss(56,40,z)+.5f*sinf(a*7)*ss(58,44,z);U(fmaxf(fabsf(r-R)-.32f,fmaxf(fabsf(a)-1.35f,fmaxf(z-62,30+2*sinf(a*5)-z)))*.65f,RREDD);}
  U(mantle(p,51.5f,42,6.4f,11.6f,9,1),RREDD);{float a=atan2f(p.y,p.x);U(fmaxf(fabsf(hypotf(p.x,p.y*.80f)-11.9f-.35f*sinf(a*9+1))-.35f,fabsf(p.z-42.9f-1.1f*sinf(a*4.5f+1))-1.0f)*.6f,RWHT);}
  {float R=mx(7,12.9f,ss(46,3,p.z));for(int i=0;i<8;i++){float z=40-i*4.6f,R1=mx(7,12.9f,ss(46,3,z));for(int s=-1;s<2;s+=2)U(len(sub(p,v(R1+.5f,s*2.1f,z)))-.8f,BRASB);}(void)R;}U((cylz(sub(p,v(.2f,0,33)),8.9f,1.1f,.4f))*.7f,RBLK);
  U(cap(g0,v(11.5f,-13.4f,1),v(11,-13.4f,67),.9f,.9f),WOODS);for(int i=0;i<4;i++)U(cylz(sub(p,v(11,-13.4f,18+i*13.f)),1.25f,1.1f,.3f),BRASB);U(bend(p,v(11,-13.4f,66),v(11,-13.4f,73),v(15.6f,-13.4f,71.5f),.7f,.6f,.5f,.6f),IRONB);h=lant(p,v(15.7f,-13.4f,65),GLOWO,h);}break;
 default:{ /* Oakwood: three greens of cloth, a calm white face, branches for a crown, hands kept in the sleeves */
  U(hoodD(p,hc,5),RGRN2);V q=ry(sub(p,add(hc,v(2.6f,0,-.4f))),-.04f);f=ell(q,v(4.1f,4.2f,6.1f));f=smin(f,cap(q,v(3.9f,0,1.2f),v(4.6f,0,-1),.3f,.5f),.6f);for(int s=-1;s<2;s+=2)f=smax(f,-ell(sub(q,v(3.8f,s*1.75f,.9f)),v(1.5f,1.1f,.28f)),.2f);f=fmaxf(f,-ell(sub(q,v(4,0,-3)),v(1.2f,.9f,.16f)));U(f*.85f,PORCM);U(bx(sub(q,v(3.9f,0,3.4f)),v(.7f,.3f,1.3f),.2f),RGRN);
  for(int s=-1;s<2;s+=2)for(int i=0;i<3;i++){V a=v(-.5f-i*1.2f,s*(2.6f+i),61.5f-i*.9f),b=v(-2.5f-i*2,s*(6.5f+i*2.2f),68-i*2),c=v(-1-i*2.5f,s*(8.6f+i*3),75.5f-i*4.6f);U(bend(p,a,b,c,.95f,.25f,.5f,.6f)-.12f*W,WOODS);V m=mixv(b,c,.35f);U(cap(p,m,add(m,v(2.4f,s*-1.6f,4)),.45f,.1f),WOODS);U(cap(p,b,add(b,v(-2.2f,s*2.8f,2.6f)),.45f,.1f),WOODS);for(int j=0;j<2;j++){V l=add(mixv(m,c,.3f+.5f*j),v(.5f,s*.8f,.6f));U(ell(sub(p,l),v(1.1f,.9f,.5f)),RGRN);}}
  U(mantle(p,52,37,6.5f,12.6f,6,2),RGRN2);U(mantle(p,52,42.5f,6.9f,10.9f,8,4),RGRN);{float d=ell(sub(p,v(8.4f,0,35)),v(3,5.4f,4.1f))-.4f*wrk(p,.4f);U(d*.8f,RGRN);}for(int i=0;i<15;i++){float t=i/14.f,y=(t-.5f)*9;U(len(sub(p,v(11.6f-.12f*y*y+1.2f,y*.5f,27-.22f*(20.25f-y*y))))-.62f,i==7?BRASB:WOODS);}U(len(sub(p,v(12.9f,0,21)))-1.25f,GLOWT);}break;}
 (void)W;return h;}
// ---- three things for the pack, seen square on: 120 the breacher's mask, 121 the Tidewright hood, 122 the minigun ----
enum{RUBBR=285,PLATG,AMBL,VSCALE,VGLOW,GUNST,GUNDK,BRSS2,WOODG,OLPNT,CANVS};
static MT mt4(int m){switch(m){case RUBBR:return (MT){{.020f,.021f,.022f},{.040f,.040f,.040f},.5f,.35f,.3f};case PLATG:return (MT){{.115f,.120f,.108f},{.185f,.188f,.165f},.55f,.34f,.25f};case AMBL:return (MT){{.05f,.020f,.006f},{.075f,.032f,.010f},2.4f,.06f,0,{.34f,.105f,.012f}};
 case VSCALE:return (MT){{.038f,.028f,.062f},{.082f,.062f,.125f},.45f,.32f,.35f};case VGLOW:return (MT){{.16f,.12f,.30f},{.2f,.16f,.34f},.3f,.3f,0,{.55f,.36f,1.35f}};case GUNST:return (MT){{.060f,.061f,.062f},{.115f,.112f,.106f},1.1f,.26f,.22f};case GUNDK:return (MT){{.024f,.025f,.026f},{.048f,.047f,.045f},.9f,.28f,.25f};
 case BRSS2:return (MT){{.30f,.19f,.065f},{.20f,.135f,.055f},1.2f,.22f,.15f};case WOODG:return (MT){{.115f,.050f,.024f},{.200f,.095f,.045f},.5f,.34f,.3f};case OLPNT:return (MT){{.060f,.068f,.040f},{.095f,.102f,.060f},.35f,.4f,.3f};case CANVS:return (MT){{.15f,.125f,.085f},{.23f,.195f,.135f},.1f,.6f,.5f};}
 return (MT){{.3f,.3f,.3f},{.3f,.3f,.3f},.3f,.5f,.2f};}
static V facing(V p){V c=sub(p,v(0,0,40)),T=nrm(v(1,1,.837f)),R=nrm(v(1,-1,0)),U_=v(T.y*R.z-T.z*R.y,T.z*R.x-T.x*R.z,T.x*R.y-T.y*R.x);if(U_.z<0)U_=mul(U_,-1);return v(dot(c,T),dot(c,R),dot(c,U_));} /* x toward you, y to the right, z up */
static H packing(V w,int n){H h={1e9,0};V p=facing(w);float W=vn(mul(w,.9f))-.5f,s=fabsf(p.y);float b=bx(p,n==2?v(14,54,20):v(17,17,20),0);if(b>6)return (H){b,RUBBR};
 if(n==0){p=rz(p,-.38f);s=fabsf(p.y);
  /* rubber hood over the skull, ribbed down the neck */
  float d=ell(sub(p,v(-5,0,3.4f)),v(10.4f,10.6f,12.4f));d=smin(d,ell(sub(p,v(-4.5f,0,-9)),v(9,8.4f,7)),3);d-=.38f*ss(-6,-9,p.z)*sinf(p.z*2.6f);d-=.25f*wrk(p,.25f);U(fmaxf(d,-p.z-17),RUBBR);
  /* the hard face: a keel down the middle, cheeks that fall away */
  float f=ell(sub(p,v(1.0f,0,1.2f)),v(11.4f,10.6f,12.8f));f=smax(f,(p.x*.46f+s*.89f)-11.0f-(p.z<-3?.20f*(p.z+3):0),1.0f);f=smax(f,(p.x*.62f-p.z*.78f)-13.2f,1.2f);f=smin(f,cap(p,v(10.2f,0,8),v(12.3f,0,-3),1.0f,1.5f),1.6f);f=fmaxf(f,fmaxf(1.2f-p.x,p.z-11.8f+.05f*p.y*p.y));
  for(int q=-1;q<2;q+=2){V e=rx(v(p.x-9.4f,p.y-q*4.7f,p.z-3.6f),q*-.30f);f=smax(f,-bx(e,v(5,3.5f,2.15f),.9f),.5f);}
  for(int i=0;i<3;i++){float g=bx(v(p.x-11,s-4.9f-i*.25f,p.z+3.4f+i*1.9f),v(4,1.7f,.42f),.2f);f=smax(f,-g,.25f);}
  U(f*.85f,PLATG);
  for(int q=-1;q<2;q+=2){V e=rx(v(p.x-7.5f,p.y-q*4.7f,p.z-3.6f),q*-.30f);e.x+=.10f*e.y*e.y*.6f;U(bx(e,v(1,3.7f,2.3f),.6f),AMBL);U(fmaxf(bx(sub(e,v(1.25f,0,0)),v(.75f,4.1f,2.75f),.9f),-bx(e,v(5,3.25f,1.95f),.8f)),GUNDK);}
  /* mouth block, one canister out to the side, a hose to the back of the other */
  U(smax(cyly(rz(sub(p,v(11.6f,0,-5.4f)),1.5708f),3.5f,2.4f,.6f),-1e3f,1),GUNDK);{V q=rz(sub(p,v(14.2f,0,-5.4f)),1.5708f);float r=hypotf(q.x,q.z),a=atan2f(q.z,q.x);float g=cyly(q,2.6f,.9f,.3f);g=fmaxf(g,-fmaxf(fabsf(sinf(a*3))*r-.42f,-q.y-.2f+(r>2.1f?9:0)));U(g,PLATG);}
  {V c=v(8.4f,8.3f,-7.2f);V q=rz(sub(p,c),-.55f);U(cyly(rx(q,0),4.1f,3.3f,.7f)-.12f*fabsf(sinf(atan2f(q.z,q.x)*14))*(fabsf(q.y)<2.4f),OLPNT);U(cyly(sub(q,v(0,3.3f,0)),3.1f,.5f,.2f),GUNDK);U(cyly(sub(q,v(0,-3.3f,0)),2.5f,.8f,.2f),GUNDK);U(cyly(sub(q,v(0,1.2f,0)),4.25f,.35f,.1f),BRSS2);}
  U(bend(p,v(9.5f,-6.4f,-7.4f),v(10,-10.5f,-16),v(1,-11.5f,-12),1.9f,1.9f,.6f,1)-.28f*sinf((p.x+p.z*1.5f)*2.0f),RUBBR);U(cyly(rz(sub(p,v(9.0f,-6.6f,-6.6f)),.8f),2.7f,1.6f,.4f),GUNDK);
  for(int q=-1;q<2;q+=2){U(cap(p,v(6.5f,q*8.2f,7),v(-6,q*9.9f,9),.9f,.9f),GUNDK);U(bx(sub(p,v(4.6f,q*9,7.3f)),v(1.3f,.9f,1.5f),.3f),BRSS2);}for(int i=0;i<4;i++)U(len(v(p.x-10.3f+(i%2)*1.1f,s-2.2f-3.0f*(i%2),p.z-8.6f+.8f*(i%2)+(i>1?99:0)))-.55f,BRSS2);
  return h;}
 if(n==1){p=rz(p,-.30f);s=fabsf(p.y);
  /* a deep cowl of overlapping scales, drawn to a point over the brow */
  V q=p;float d=ell(sub(q,v(-2.5f,0,1)),v(11.8f,11.2f,14.6f));d=smin(d,cap(q,v(3.5f,0,12.5f),v(9.4f,0,12.2f),4.2f,.5f),3);d=smin(d,ell(sub(q,v(-3,0,-12)),v(11.4f,14.2f,6.6f)),4);
  float a=atan2f(p.y,p.x+3);float row=p.z*.42f,ri=floorf(row),off=fmodf(fabsf(ri),2)*.5f;float u=a*4.6f+off;float fu=u-floorf(u)-.5f,fv=row-ri;float sc_=sqrtf(fu*fu*3.2f+(fv-.95f)*(fv-.95f));d-=.62f*ss(.95f,.35f,sc_)-.28f;d-=.3f*wrk(p,.2f);
  float cav=ell(sub(p,v(7.5f,0,-.5f)),v(10.5f,5.9f+.12f*(p.z+4),9.2f));d=smax(d,-cav,1);d=fmaxf(d,-17.6f-p.z);int in=cav<.5f;U(d*.7f,in?RUBBR:VSCALE);
  /* rim of dark iron, and the tide line that glows on it */
  {float rm=fmaxf(fabsf(cav)-.75f,fabsf(ell(sub(q,v(-2.5f,0,1)),v(11.8f,11.2f,14.6f))-.4f)-1.0f);U(rm*.7f,GUNDK);}
  {float z=p.z+13.2f+.7f*sinf(a*6);float sk=ell(sub(q,v(-3,0,-12)),v(11.4f,14.2f,6.6f))-.55f;U(fmaxf(fabsf(sk)-.35f,fabsf(z)-.42f)*.6f,VGLOW);U(fmaxf(fabsf(sk)-.3f,fabsf(z+1.6f)-.18f)*.6f,VGLOW);}
  /* the face inside: no glass. A black iron mask, split down the middle, with three slits that look back */
  float f=ell(sub(p,v(.8f,0,-.8f)),v(6.8f,5.5f,9.4f));f=smax(f,p.x*.6f+s*.8f-6.2f,1.4f);f=smin(f,cap(p,v(6,0,5),v(8,0,-3.4f),.5f,.8f),1);float cut=1e9;for(int i=0;i<3;i++)for(int k=-1;k<2;k+=2){V e=rx(v(p.x-6,p.y-k*(2.7f-.25f*i),p.z-3.1f+i*2.15f),k*-.34f);cut=fminf(cut,bx(e,v(5,1.75f-.25f*i,.42f),.2f));}f=fmaxf(f,-cut);f=fmaxf(f,-(fmaxf(s-.16f,-p.z-4)));U(f*.8f,GUNST);U(ell(sub(p,v(0,0,0)),v(5.2f,4.6f,7.4f)),VGLOW);
  for(int i=0;i<5;i++)U(bx(v(p.x-5.8f+.22f*i*i*.5f,p.y,p.z+5.2f+i*1.05f),v(1,2.3f-.28f*i,.3f),.15f),GUNDK);
  for(int k=-1;k<2;k+=2){U(len(sub(p,v(6.8f,k*6.6f,-9.4f)))-1.3f,BRSS2);}U(chain(p,v(6.8f,6.6f,-9.4f),v(11,0,-13),v(6.8f,-6.6f,-9.4f),.7f),BRSS2);return h;}
 /* the Millrace minigun, muzzle to the left like every other gun */
 {float y=p.y,z=p.z;V c=v(0,0,2);float r=hypotf(p.x,z-c.z),a=atan2f(z-c.z,p.x);
  for(int i=0;i<6;i++){float g=i*1.0472f+.35f;V o=v(cosf(g)*3.5f,0,c.z+sinf(g)*3.5f);float t=cyly(sub(p,v(o.x,-27,o.z)),1.42f,21.5f,.25f);t=fmaxf(t,-fmaxf(hypotf(p.x-o.x,z-o.z)-.8f,y+46));U(t,i%2?GUNDK:GUNST);}
  for(int i=0;i<4;i++){static const float Y[4]={-45,-33.5f,-21.5f,-10.5f};float t=cyly(sub(p,v(0,Y[i],c.z)),i==0?5.7f:5.5f,i==0?1.7f:1.0f,.3f);U(t,i==0?GUNDK:i==2?BRSS2:GUNST);}U(cyly(sub(p,v(0,-27,c.z)),1.6f,20,.2f),GUNDK);
  /* breech drum with cooling slots, then the toothed wheel the name comes from */
  {float t=cyly(sub(p,v(0,-1.8f,c.z)),7.2f,7.6f,.6f);float ca=.5236f,aa=a-ca*roundf(a/ca);t=smax(t,-fmaxf(fabsf(aa)*r-.95f,fmaxf(fabsf(y+2.4f)-4.6f,6.1f-r)),.3f);U(t*.9f,GUNST);U(cyly(sub(p,v(0,-1.8f,c.z)),6,7,.2f),GUNDK);}
  {float te=.55f*ss(-.2f,.4f,sinf(a*18));U(cyly(sub(p,v(0,8.2f,c.z)),8.5f+te,1.5f,.3f)*.8f,BRSS2);U(cyly(sub(p,v(0,10.4f,c.z)),7.6f,.8f,.3f),GUNDK);}
  /* receiver */
  float rc=bx(sub(p,v(0,20.5f,1.8f)),v(5.2f,9.8f,6.6f),1.2f);rc=fmaxf(rc,-bx(sub(p,v(5.4f,20,3.4f)),v(1,5.6f,1.5f),.3f));U(rc,GUNST);U(bx(sub(p,v(4.6f,20,3.4f)),v(.5f,5.5f,1.4f),.2f),GUNDK);U(bx(sub(p,v(5.3f,20.5f,-2.2f)),v(.5f,7.6f,1.6f),.3f),BRSS2);for(int i=0;i<4;i++)U(len(v(p.x-5.3f,y-12.6f-(i%2)*15.8f,z-(i<2?6.6f:-3.9f)))-.62f,GUNDK);
  /* motor on top, its cable */
  U(cyly(sub(p,v(1,20,10.6f)),3.1f,7.2f,.5f)-.14f*(sinf(y*3.4f)>0)*(fabsf(y-20)<5),OLPNT);U(cyly(sub(p,v(1,12.4f,10.6f)),2.2f,1.1f,.3f),GUNDK);U(cyly(sub(p,v(1,27.6f,10.6f)),3.3f,.6f,.2f),BRSS2);U(bend(p,v(2,28.4f,10.6f),v(4,34.5f,13),v(3,33,2),.72f,.72f,.5f,.6f),RUBBR);
  /* carrying handle over the barrels */
  U(cap(p,v(0,-12,8),v(0,-10.6f,13.6f),.9f,.9f),GUNDK);U(cap(p,v(0,7,10),v(0,5.6f,13.6f),.9f,.9f),GUNDK);U(cyly(sub(p,v(0,-2.5f,14)),1.55f,7.6f,.6f)-.10f*sinf(y*4),WOODG);
  /* feed: a chute of rounds down into the box */
  U(fmaxf(bx(sub(p,v(.6f,15,-11.8f)),v(5.4f,8.6f,6.4f),.8f),-1e3f),OLPNT);U(bx(sub(p,v(.6f,15,-5.9f)),v(5.8f,9,.7f),.3f),GUNDK);U(bx(sub(p,v(6.2f,15,-11.8f)),v(.3f,1.1f,2.6f),.2f),BRSS2);for(int i=0;i<3;i++)U(bx(sub(p,v(6,8.6f+i*6.4f,-11.8f)),v(.35f,.5f,5.2f),.2f),OLPNT);
  for(int i=0;i<7;i++){float t=i/6.f;V o=v(5.6f+1.5f*sinf(t*3.1f),6.5f-4.4f*sinf(t*3.14f)+t*1.5f,-4.6f+t*6.2f);V q=rx(sub(p,o),.5f-t*.8f);U(cyly(sub(q,v(0,.6f,0)),.78f,2.4f,.15f),BRSS2);U(cap(q,v(0,-1.9f,0),v(0,-3.6f,0),.62f,.18f),WOODG);}
  /* rear: twin spade grips and a trigger bar */
  U(bx(sub(p,v(0,31.4f,1)),v(3.6f,1.6f,5),.5f),GUNDK);for(int q=-1;q<2;q+=2){U(cap(p,v(0,32.6f,1+q*4.6f),v(0,39.6f,1+q*5.6f),1.05f,1.05f),GUNST);}U(cap(p,v(0,40,-5.4f),v(0,40.4f,7.6f),1.75f,1.75f)-.16f*sinf(z*3.1f),WOODG);U(len(sub(p,v(0,40.5f,8.4f)))-2,BRSS2);U(len(sub(p,v(0,39.9f,-6.4f)))-2,BRSS2);U(bx(sub(p,v(0,36.6f,1.2f)),v(.5f,.5f,3.4f),.3f),BRSS2);
  /* sling */
  {static float g;g=bend(p,v(3,-20,-3.2f),v(6,4,-26),v(3,31,-4),1,1,.5f,.8f);(void)g;}
  (void)W;return h;}
}
