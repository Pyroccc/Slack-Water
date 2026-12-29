// Slack Water cover and loading screens: a drowned Troy street, marched in perspective. gcc -O3 -march=native -ffast-math -o cov cover.c -lm -lpthread
#define main main_sc
#include "sc5.c"
#undef main
typedef struct{V eye,at;float fov;int sc;V moon;float fog;V hz,ze;float amb,lan;V lp;int fig;V fp;float fa,fs;int real,refl;float exp,cy;} CAM; static CAM C;
enum{BRICK=60,STONEW,WGLASS,CORN,ROOFM,IRON,WOODD,WATER,HILL,LAMPG,LANT,SPIR,CARM,TIN,EMBER};
static inline float hh(int a,int b,int c){return hs(a+131,b+77,c+19);}
static float bxx(V p,float x,float y,float z){return bx(p,v(x,y,z),0);}
#define A_(dd,mm) do{float q_=(dd);if(q_<h.d){h.d=q_;h.m=(mm);}}while(0)
static int LOT,SIDE,FLR,COL; static float h3(int a,int b,int c){unsigned n=(unsigned)(a+977)*2654435761u^(unsigned)(b+577)*3266489917u^(unsigned)(c+331)*668265263u;n^=n>>15;n*=2246822519u;n^=n>>13;n*=3266489917u;n^=n>>16;return (n&0xffffff)/16777216.f;}
static H house(V p,int side){ // p.x: metres in from the kerb line, p.y along the street
  H h={1e9,0}; const float LW=6.6f; int i=(int)floorf(p.y/LW);
  for(int k=-1;k<=1;k++){int n=i+k; float r=hh(n,side,1),y=p.y-(n+.5f)*LW; int gap=(C.sc!=1&&((n==5&&side==1)||(n==9&&side==0))); int fl=2+(int)(r*2.6f); float H_=1.2f+fl*3.5f+.6f+.5f*hh(n,side,2),set=.35f*(hh(n,side,3)-.5f); if(gap)H_=3.2f+1.6f*vn(v(p.y*1.3f,p.x*1.1f,n)); 
    V q=v(p.x-set,y,p.z); float ft=q.x; float d=bx(sub(q,v(7,0,H_/2-2)),v(7,LW/2-.015f,H_/2+2),.02f);
    if(d<3.6f&&!gap){ // windows, sills, lintels, a cornice on brackets
      float cw=LW/3,cy=q.y-cw*roundf(q.y/cw); int col=(int)roundf(q.y/cw); if(col>1)col=1; if(col<-1)col=-1; cy=q.y-cw*col; float fz=q.z-1.9f; int f=(int)floorf(fz/3.5f); if(f<0)f=0; if(f>fl-1)f=fl-1; float wz=fz-f*3.5f-1.25f; int door=f==0&&col==((n&1)?-1:1);
      float ww=.52f,wh=door?1.5f:1.02f; if(door)wz+=.55f; float arch=hh(n,side,4)>.55f?.35f:0; float hole=bx(sub(v(ft,cy,wz),v(0,0,0)),v(.3f,ww,wh),.01f); if(arch>0){float c=fmaxf(len(v(0,cy,wz-wh+.05f))-ww,fabsf(ft)-.3f);hole=fminf(hole,c);} d=fmaxf(d,-hole);
      h=(d<h.d)?(H){d,BRICK}:h; LOT=n;SIDE=side;FLR=f;COL=col;
      A_(bx(v(ft-.13f,cy,wz),v(.02f,ww+.02f,wh+arch),0),door?WOODD:WGLASS); if(!door){A_(bx(v(ft-.085f,cy,wz),v(.03f,ww,.035f),.005f),TIN);A_(bx(v(ft-.085f,cy,wz),v(.03f,.03f,wh),.005f),TIN);}
      A_(bx(v(ft+.03f,cy,wz+wh+.07f),v(.12f,ww+.16f,.09f),.02f),STONEW);A_(bx(v(ft+.07f,cy,wz-wh-.12f),v(.14f,ww+.12f,.07f),.02f),STONEW);
      if(door){A_(bx(v(ft+.9f,cy,q.z-.1f),v(1.1f,.95f,.62f),.03f),STONEW);A_(bx(v(ft+1.9f,cy,q.z+.3f),v(.7f,.9f,.62f),.03f),STONEW);}
    } else {A_(d,BRICK);}
    if(!gap){float cz=q.z-H_+.35f; A_(bx(v(ft+.18f,q.y,cz),v(.42f,LW/2-.05f,.16f),.04f),CORN);A_(bx(v(ft+.08f,q.y,cz-.5f),v(.12f,LW/2-.05f,.07f),.02f),CORN); float b=q.y-.62f*roundf(q.y/.62f); if(fabsf(q.y)<LW/2-.2f)A_(bx(v(ft+.16f,b,cz-.3f),v(.24f,.08f,.2f),.03f),CORN);
      if(hh(n,side,5)>.45f)A_(bx(v(ft-3.2f,q.y-1.9f,q.z-H_-.7f),v(.42f,.32f,1.1f),.03f),BRICK);
      if(n==3&&side==0){V t=v(ft-3.4f,q.y+.6f,q.z-H_);float a=hypotf(t.x,t.y);A_(fmaxf(a-1.25f,fabsf(t.z-3)-1.15f),WOODD);A_(fmaxf((a-1.4f+(t.z-4.1f)*1.3f)*.6f,4.1f-t.z),WOODD);for(int s=0;s<4;s++)A_(cap(t,v(s&1?.9f:-.9f,s&2?.9f:-.9f,0),v(s&1?.8f:-.8f,s&2?.8f:-.8f,2),.07f,.07f),IRON);}
      if((n==2&&side==1)||(n==6&&side==0)){for(int f=1;f<fl;f++){float z=q.z-(1.9f+f*3.5f+.0f);A_(bx(v(ft+.55f,q.y,z),v(.55f,2.4f,.04f),0),IRON);A_(cap(v(ft+1.08f,q.y,z),v(0,-2.4f,.95f),v(0,2.4f,.95f),.03f,.03f),IRON);A_(cap(v(ft+1.08f,q.y,z),v(0,-2.4f,.5f),v(0,2.4f,.5f),.02f,.02f),IRON);float yy=q.y-.4f*roundf(q.y/.4f);if(fabsf(q.y)<2.4f)A_(cap(v(ft+1.08f,yy,z),v(0,0,0),v(0,0,.95f),.015f,.015f),IRON);A_(cap(v(ft+.55f,q.y,z),v(-.2f,(f&1)?-1.8f:1.8f,0),v(.2f,(f&1)?1.4f:-1.4f,-3.5f),.06f,.06f),IRON);}}
    }}
  return h;}
static float FS=.0268f; static H scene(V p,int full){H h={1e9,0};
  if(C.sc!=1){ // the street, until it runs out into the river
    float yl=p.y; if(yl>-14&&yl<150){for(int s=0;s<2;s++){V q=v((s?p.x:-p.x)-8.6f,p.y,p.z); if(q.x>-4){H a=house(q,s); if(a.d<h.d)h=a;} else {float d=-q.x-2.4f; if(d<h.d){h.d=d;h.m=BRICK;}}}}
    else {float d=yl>=150?yl-149:-13-yl; float wx=fmaxf(d,8-fabsf(p.x)); wx=hypotf(fmaxf(d,0),fmaxf(8-fabsf(p.x),0)); if(p.z>19)wx=fmaxf(wx,p.z-18.5f); if(wx+.3f<h.d){h.d=wx+.3f;h.m=BRICK;}}
    for(int i=0;i<7;i++){float ly=11+i*17,sx=i&1?6.9f:-6.9f,ln=.05f*(hh(i,1,1)-.5f)*3; V q=v(p.x-sx-p.z*ln,p.y-ly,p.z); float b=hypotf(q.x,q.y); if(b<3&&q.z<8){float s=sx>0?-1:1; A_(fmaxf(b-.07f-.05f*ss(1.2f,.4f,q.z),q.z-4.6f),IRON);A_(cap(q,v(0,0,4.5f),v(s*.55f,0,4.9f),.035f,.03f),IRON);V g=sub(q,v(s*.7f,0,4.7f));A_(ell(g,v(.2f,.2f,.28f)),LAMPG);A_(fmaxf(ell(sub(g,v(0,0,.22f)),v(.3f,.3f,.12f)),-g.z+.1f),IRON);} else {float bb=hypotf(fmaxf(b-2.4f,0),fmaxf(q.z-6,0));if(bb<.4f)bb=.4f;A_(bb,IRON);}}
    for(int i=0;i<4;i++){float y0=19+i*23,sg=.9f+hh(i,3,3); float t=cl((p.x+9)/18,0,1),z=9.2f+1.4f*hh(i,5,5)-sg*4*t*(1-t)*1.0f+1.2f*t*(i&1?1:-1); A_(hypotf(p.z-z,p.y-y0-t*3*(i&1?1:-1))*.8f-.028f,IRON);}
    {V q=sub(p,v(-3.1f,C.cy,-.62f));float b=len(q)-3.2f;if(b>1){A_(b,CARM);} else {q=rz(q,-1.32f);q=ry(q,.055f);q=rx(q,.05f);q=mul(q,1/.066f);H a=car(q);a.d*=.066f*.8f;if(a.d<h.d)h=a;}}
  }
  { // far shore, the lift bridge, a spire
    float hz=9+16*vn(v(p.x*.006f+3,1.5f,0))+5*vn(v(p.x*.021f,4,0)); float d=(hypotf(fmaxf(520-p.y,0),fmaxf(p.z-hz,0)))*.8f; if(p.y>520)d=fmaxf((p.z-hz)*.6f,0); A_(d,HILL);
    float by=C.sc==1?120:255; float b0=hypotf(fmaxf(fabsf(p.y-by)-4,0),fmaxf(p.z-46,0)); if(b0>12){A_(b0,IRON);} else {float sx=fabsf(p.x-(C.sc==1?0:4)); V q=v(sx,p.y-by,p.z); float yy=fabsf(q.y)-3.2f;
      for(int s=0;s<1;s++){float tx=q.x-31; float leg=bx(v(fabsf(tx)-2.4f,yy,q.z-20),v(.38f,.38f,24),.02f);A_(leg,IRON); float zz=q.z-5.2f*roundf(q.z/5.2f); if(q.z<43&&q.z>-2){A_(bx(v(tx,yy,zz),v(2.6f,.22f,.18f),0),IRON);float k=q.z/5.2f;k-=floorf(k);float dx=tx-(k*4.8f-2.4f);A_(fmaxf(fmaxf(fabsf(dx)*.72f-.13f,fabsf(yy)-.13f),fabsf(q.z-20)-23),IRON);} A_(bx(v(tx,q.y,q.z-44.4f),v(3.6f,4.4f,.7f),.1f),IRON);V w=v(tx,yy,q.z-46.6f);A_(fmaxf(fabsf(hypotf(w.x,w.z)-1.6f)-.16f,fabsf(w.y)-.3f),IRON);}
      float dz=q.x<28?(C.sc==1?21:19):8.5f; A_(bx(v(q.x-(q.x<28?0:190),q.y,q.z-dz),v(q.x<28?28:157,3.4f,.45f),0),IRON);
      float px=q.x<28?q.x:q.x-34; float u=px/7-floorf(px/7); if(q.x<28||q.x>34){float top=dz+6.2f; A_(bx(v(q.x<28?q.x:q.x-190,yy,q.z-top),v(q.x<28?28:156,.24f,.24f),0),IRON); float ux=(u-.5f)*7; float zr=cl((q.z-dz)/6.2f,0,1); float dg=fabsf(fabsf(ux)-3.5f*(1-zr))*.66f-.16f; A_(fmaxf(fmaxf(dg,fabsf(yy)-.16f),fmaxf(dz-q.z,q.z-top)),IRON); A_(fmaxf(bx(v(3.5f-fabsf(ux),yy,0),v(.16f,.16f,9),0),fmaxf(dz-q.z,q.z-top)),IRON);}
      if(q.x>28)A_(bx(v(q.x-34-26*roundf((q.x-34)/26),q.y,q.z),v(1.5f,3.8f,8.4f),.1f),STONEW); }
    if(C.sc!=1){V q=sub(p,v(27,96,0));float r=fmaxf(fabsf(q.x),fabsf(q.y)),b=r-6;if(b>8){A_(b,CORN);} else {A_(fmaxf(r-2.9f,q.z-24),STONEW);float a=fmaxf(r,(fabsf(q.x)+fabsf(q.y))*.72f);A_(fmaxf((a-2.7f*(1-(q.z-24)/21))*.9f,24-q.z),CORN);for(int s=0;s<4;s++)A_(fmaxf((fabsf(q.x-(s&1?2.5f:-2.5f))+fabsf(q.y-(s&2?2.5f:-2.5f))-.7f*(1-(q.z-24)/5))*.6f,24-q.z),CORN);}}
  }
  if(C.fig){ // the planks, the rail, the lantern, and him
    V q=sub(p,C.fp); float b=bx(sub(q,v(0,-4,1)),v(2.4f,6.5f,2.4f),0); if(b>1.2f){if(b<h.d){h.d=b;h.m=WOODD;}} else {
      float n=floorf(q.y/.235f),yy=q.y-(n+.5f)*.235f; float ed=.04f*hh((int)n,2,2); if(q.y<1.0f)A_(bx(v(q.x-ed,yy,q.z+.045f+.02f*hh((int)n,4,4)),v(1.06f,.108f,.04f),.012f),WOODD); else A_(bx(sub(q,v(0,.9f,-.05f)),v(1.06f,.1f,.05f),.01f),WOODD);
      for(int s=-1;s<2;s+=2){A_(bx(v(q.x-s*.93f,q.y+3,q.z+.2f),v(.07f,4.1f,.1f),.02f),WOODD);for(int i=0;i<4;i++){float py=.86f-i*2.3f;A_(cap(q,v(s*1.08f,py,-2),v(s*1.1f,py+.02f,i?.35f+.2f*hh(i,s+3,1):1.28f),.085f,.075f),WOODD);}}
      A_(cap(v(q.x,q.y,(q.z-.86f)*.75f+.86f),v(-1.25f,.86f,.84f),v(1.25f,.88f,.88f),.055f,.05f),WOODD);A_(cap(q,v(-1.1f,.88f,.4f),v(1.1f,.86f,.46f),.04f,.04f),WOODD);
      {V l=sub(q,sub(C.lp,C.fp)); A_(cap(l,v(0,.02f,.6f),v(.0f,.02f,-1.5f),.045f,.05f),IRON);A_(cap(l,v(0,.02f,.6f),v(-.2f,0,.6f),.025f,.02f),IRON);V g=add(l,v(.2f,0,0));float a=hypotf(g.x,g.y);A_(fmaxf(a-.075f,fabsf(g.z-.2f)-.105f),LANT);A_(fmaxf(a-.115f+.45f*fmaxf(g.z-.3f,0),fabsf(g.z-.36f)-.055f),IRON);A_(fmaxf(a-.105f,fabsf(g.z-.07f)-.025f),IRON);for(int s=0;s<4;s++)A_(cap(g,v(s&1?.07f:-.07f,s&2?.07f:-.07f,.08f),v(s&1?.07f:-.07f,s&2?.07f:-.07f,.32f),.009f,.009f),IRON);A_(cap(g,v(0,0,.4f),v(0,0,.6f),.008f,.008f),IRON);}
      V g=v(q.x*cosf(C.fa)+q.y*sinf(C.fa),-q.x*sinf(C.fa)+q.y*cosf(C.fa),q.z); g=mul(sub(g,v(C.fs,0,0)),1/FS); g=rz(g,-.62f); H a=guard(g); a.d*=FS*.9f; if(a.d<h.d)h=a;}
  }
  return h;}
static V sgrad(V p,float e){V a=v(1,-1,-1),b=v(-1,-1,1),c=v(-1,1,-1),d=v(1,1,1);return nrm(add(add(mul(a,scene(add(p,mul(a,e)),1).d),mul(b,scene(add(p,mul(b,e)),1).d)),add(mul(c,scene(add(p,mul(c,e)),1).d),mul(d,scene(add(p,mul(d,e)),1).d))));}
static V sky(V d,int refl){float up=fmaxf(d.z,0),t=powf(up,.42f);V c=v(mx(C.hz.x,C.ze.x,cl(t*1.25f,0,1)),mx(C.hz.y,C.ze.y,cl(t*1.25f,0,1)),mx(C.hz.z,C.ze.z,cl(t*1.25f,0,1)));
  float m=dot(d,C.moon),an=acosf(cl(m,-1,1)); V q=v(d.x/(d.z+.12f)*1.1f,d.z*2.2f,1.7f);float cl_=ss(.46f,.78f,fb(v(d.x*2.6f/(up+.22f),1.4f/(up+.16f),3.3f),6)); float lit=expf(-an*3.4f); V cc=v(.05f+.42f*lit,.06f+.40f*lit,.075f+.36f*lit); c=v(mx(c.x,cc.x*C.amb*2.4f,cl_*.6f),mx(c.y,cc.y*C.amb*2.4f,cl_*.6f),mx(c.z,cc.z*C.amb*2.4f,cl_*.6f));
  float hal=.30f*expf(-an*9)+.10f*expf(-an*2.6f);c=add(c,v(hal*1.0f,hal*.95f,hal*.82f)); float R=C.sc==4?.03f:.037f; if(an<R*1.03f){V rr=nrm(sub(d,mul(C.moon,m)));V px=nrm(v(-C.moon.y,C.moon.x,0));V py=v(C.moon.y*px.z-C.moon.z*px.y,C.moon.z*px.x-C.moon.x*px.z,C.moon.x*px.y-C.moon.y*px.x);float a=an/R,x=dot(rr,px)*a,y=dot(rr,py)*a;float ma=ss(.42f,.66f,fb(v(x*2.1f+5,y*2.1f+2,.5f),5)),cr=fb(v(x*7,y*7,2),4);float l=(1.55f-.55f*ma+.25f*(cr-.5f))*(1-.25f*a*a);float e=ss(1.03f,.97f,a)*(1-.75f*cl_*ss(.3f,1,1));e=ss(1.03f,.97f,a)*(1-.45f*cl_);c=v(mx(c.x,l,e),mx(c.y,l*.95f,e),mx(c.z,l*.83f,e));}
  if(!refl||1){V s=mul(d,260);float st=hs((int)floorf(s.x),(int)floorf(s.y),(int)floorf(s.z));if(st>.9985f&&d.z>.1f)c=add(c,mul(v(.5f,.55f,.6f),(1-cl_)*cl((d.z-.1f)*3,0,1)*(st-.9985f)*600*.5f));}
  return c;}
static float march(V o,V d,float M,H*hh_,int st){float t=.02f;for(int i=0;i<st&&t<M;i++){V p=add(o,mul(d,t));H h=scene(p,0);if(h.d<.0011f*t+.0006f){*hh_=h;return t;}t+=h.d*.78f;}return -1;}
static float sshad(V o,V l,float M,float k){float t=.03f,r=1;for(int i=0;i<64&&t<M;i++){float d=scene(add(o,mul(l,t)),0).d;if(d<.0015f)return 0;r=fminf(r,k*d/t);t+=cl(d*.85f,.015f,3);}return cl(r,0,1);}
static float sao(V p,V n,float s){float o=0,a=1;for(int i=1;i<5;i++){float h=s*i*i*.09f+.01f;o+=(h-scene(add(p,mul(n,h)),0).d)/s*a;a*=.7f;}return cl(1-o*1.5f,0,1);}
static V lamb(V p,V n,V al,float sp,float gl,V rd,float ao){ // moon behind everything, sky above, one warm lamp
  V L=C.moon;float nl=fmaxf(dot(n,L),0),s=nl>.001f?sshad(add(p,mul(n,.02f)),L,60,14):0; V Hh=nrm(sub(L,rd));float spc=powf(fmaxf(dot(n,Hh),0),gl)*sp*s; float fr=powf(1-fmaxf(-dot(n,rd),0),4);
  float sk=.5f+.5f*n.z; V c=v(al.x*(nl*s*.95f+.20f*sk*ao*C.amb),al.y*(nl*s*.95f+.24f*sk*ao*C.amb),al.z*(nl*s*.86f+.32f*sk*ao*C.amb)); c=add(c,mul(v(1,.96f,.85f),spc)); float rim=fr*.26f*ao*cl(dot(rd,L)*1.3f,0,1)*(1-cl(n.z*1.2f,0,1));c=add(c,mul(v(.55f,.6f,.62f),rim*(sp+.18f)));
  if(C.lan>0){V l=sub(add(C.lp,v(-.2f,0,.2f)),p);float r=len(l);if(r<26){l=mul(l,1/r);float dl=fmaxf(dot(n,l),0);if(dl>0){float ls=sshad(add(p,mul(n,.02f)),l,fmaxf(r-.24f,.05f),9);float w=C.lan*dl*ls/(.32f+r*r*.62f)*(1+.0f);V hv=nrm(sub(l,rd));float s2=powf(fmaxf(dot(n,hv),0),gl)*sp*C.lan*ls/(.3f+r*r*.5f)*1.6f;c=add(c,v((al.x*w+s2*.5f)*1.0f,(al.y*w+s2*.5f)*.56f,(al.z*w+s2*.5f)*.2f));}}}
  return c;}
static float LG; static float glowL(V o,V d,float t){V g=add(C.lp,v(-.2f,0,.2f));V q=sub(g,o);float a=cl(dot(q,d),0,t);float r=len(sub(q,mul(d,a)));return a>=t-.05f&&dot(q,d)>t?0:C.lan*(.0075f/(r*r+.012f)+.028f/(r+.16f));}
static V hitc(V o,V d,float t,H h,int refl){V p=add(o,mul(d,t));V n=sgrad(p,.0012f*t+.002f);V al=v(.2f,.2f,.2f),em=v(0,0,0);float sp=.08f,gl=14; float g1=fb(mul(p,.7f),4),g2=fb(mul(p,5),3); int lot=LOT,sd=SIDE,fl=FLR,co=COL; {scene(p,0);} 
  switch(h.m){
  case BRICK:{float u=fabsf(n.x)>.6f?p.y:p.x,w=p.z; int row=(int)floorf(w/.075f);float uu=u/.21f+(row&1)*.5f;int ci=(int)floorf(uu);float fu=uu-ci,fw=w/.075f-row;float mo=ss(.0f,.07f,fmin(fu,1-fu))*ss(0,.16f,fminf(fw,1-fw));mo=mx(mo,.75f,ss(18,55,t));float r=hh(ci,row,7);scene(p,0);int L=(int)floorf(p.y/6.6f);float tone=hh(L,p.x>0,9);V a=tone<.3f?v(.30f,.13f,.09f):tone<.6f?v(.24f,.12f,.09f):tone<.8f?v(.33f,.20f,.13f):v(.20f,.13f,.11f);al=mul(a,(.62f+.55f*r)*(.55f+.7f*g1));al=v(mx(.16f,al.x,mo),mx(.145f,al.y,mo),mx(.125f,al.z,mo));n=nrm(add(n,mul(v(0,vn(mul(p,31))-.5f,vn(add(mul(p,31),v(9,9,9)))-.5f),.2f*ss(22,3,t))));float wet=ss(2.6f+1.2f*g1,.2f,p.z);al=mul(al,1-.62f*wet);al=add(al,mul(v(.01f,.035f,.02f),wet*g2));sp=(refl?0:.03f+.10f*wet);gl=18;float st=ss(.62f,.8f,fb(v(p.y*2.4f,p.x*2,p.z*.22f),4));al=mul(al,1-.45f*st);break;}
  case STONEW:al=mul(v(.30f,.27f,.23f),.5f+.7f*g1);{float wet=ss(2.2f,.2f,p.z);al=mul(al,1-.6f*wet);sp=.06f+.3f*wet;}break;
  case CORN:al=mul(v(.115f,.125f,.115f),.6f+.8f*g1);sp=.12f;break; case ROOFM:al=v(.06f,.06f,.065f);break;
  case WGLASS:{int L=(int)floorf(p.y/6.6f),f=(int)floorf((p.z-1.9f)/3.5f);int c=(int)floorf((p.y-L*6.6f)/2.2f);float r=h3(L*3+c,f,(p.x>0)+11);al=v(.012f,.014f,.016f);sp=.9f;gl=70;if(r>.93f){al=mul(v(.2f,.15f,.1f),.6f+.6f*g2);sp=.05f;}else{V rr=sub(d,mul(n,2*dot(d,n)));if(rr.z>0){V s=sky(rr,1);em=mul(s,.075f);}}
    if(refl&&C.refl&&r<=.93f&&h3(L*3+c,f,(p.x>0)+31)<.66f){float fz=(p.z-1.9f)/3.5f-floorf((p.z-1.9f)/3.5f);float cur=.55f+.45f*ss(.1f,.55f,fz);float k=1.1f+1.1f*h3(L*3+c,f,5);int hu=h3(L*3+c,f,77)>.88f;em=mul(hu?v(.55f,.78f,.72f):v(1.0f,.56f,.20f),k*cur*.8f*(.7f+.5f*vn(v(p.y*3,p.z*3,1))));}
    else if(!refl&&C.real&&h3(L*3+c,f,(p.x>0)+31)>.99f&&t>24){em=mul(v(1.0f,.55f,.2f),.8f);} break;}
  case TIN:al=mul(v(.15f,.14f,.12f),.6f+.7f*g2);break; case IRON:al=mul(v(.055f,.055f,.058f),.6f+.8f*g2);al=add(al,mul(v(.10f,.04f,.015f),ss(.5f,.75f,g1)));sp=.4f;gl=24;break;
  case WOODD:{float gr=vn(v(p.x*2.2f,p.y*34,p.z*30));if(fabsf(n.z)>.6f)gr=vn(v(p.x*3.0f,p.y*42,1));al=mul(v(.19f,.135f,.09f),.42f+.75f*gr*(.5f+.8f*g2));sp=.16f;gl=20;break;}
  case HILL:al=v(.03f,.04f,.05f);break; case LAMPG:al=v(.12f,.13f,.12f);sp=.7f;gl=60;if(refl&&C.refl)em=v(1.5f,.95f,.42f);break;
  case LANT:{V g=sub(p,add(C.lp,v(-.2f,0,.2f)));float k=expf(-60*(g.x*g.x+g.y*g.y*1)-70*g.z*g.z);em=mul(v(3.6f,2.0f,.72f),.55f+1.4f*k);break;}
  case CARM:al=mul(v(.10f,.12f,.11f),.7f+.6f*g1);al=add(al,mul(v(.14f,.055f,.02f),ss(.5f,.7f,g2)));sp=.6f;gl=50;break;
  case PAINT:al=mul(v(.10f,.14f,.13f),.6f+.7f*g1);al=add(al,mul(v(.16f,.06f,.02f),ss(.48f,.66f,g2)));sp=.7f;gl=50;break; case GLASS:al=v(.012f,.014f,.016f);sp=1;gl=80;{V rr=sub(d,mul(n,2*dot(d,n)));if(rr.z>0)em=mul(sky(rr,1),.3f);}break; case CHROME:case HUB:al=v(.2f,.19f,.17f);sp=.9f;gl=40;break; case TIRE:case DARK:al=v(.03f,.03f,.03f);break;
  case EYE:al=v(.05f,.05f,.05f);sp=1.6f;gl=60;em=mul(v(.8f,.45f,.12f),C.sc==4?.9f:.15f);break;
  case HOOD:al=mul(v(.15f,.13f,.10f),.6f+.7f*g2);sp=.05f;break; case COAT:al=mul(v(.20f,.155f,.105f),.55f+.75f*fb(mul(p,9),4));sp=.07f;break; case MASK:al=v(.045f,.043f,.042f);sp=.5f;gl=24;break; case PACKM:al=mul(v(.13f,.14f,.085f),.6f+.7f*g2);break; case ROLL:al=mul(v(.24f,.18f,.13f),.6f+.7f*g2);break; case STRAP:case GLOVE:al=v(.12f,.07f,.04f);sp=.2f;break;
  default:al=mul(v(.16f,.12f,.09f),.6f+.7f*g2);}
  if(refl&&C.refl&&(h.m==BRICK||h.m==STONEW||h.m==TIN)&&p.z>2.2f&&fabsf(p.x)<10&&p.y>-14&&p.y<150){int L=(int)floorf(p.y/6.6f),f=(int)floorf((p.z-1.9f)/3.5f),c2=(int)floorf((p.y-L*6.6f)/2.2f);if(h3(L*3+c2,f,(p.x>0)+11)<=.93f&&h3(L*3+c2,f,(p.x>0)+31)<.66f){float cy=p.y-L*6.6f-(c2+.5f)*2.2f,wz=p.z-1.9f-f*3.5f-1.25f;float o=hypotf(fmaxf(fabsf(cy)-.5f,0),fmaxf(fabsf(wz)-1.0f,0));em=add(em,mul(v(1.0f,.50f,.16f),.55f*expf(-o*7.f)+.035f*expf(-o*1.6f)));}}
  float ao=sao(p,n,h.m>=60&&t>6?.9f:.12f); V c=lamb(p,n,al,sp,gl,d,ao); return add(c,em);}
static V fogm(V c,V o,V d,float t){float b=.16f;float z0=o.z,dz=d.z;float k=C.fog*(fabsf(dz)<1e-3f?expf(-b*z0)*t:expf(-b*z0)*(1-expf(-b*dz*t))/(b*dz)); k+=C.fog*.10f*t; float f=1-expf(-k);float m=fmaxf(dot(nrm(v(d.x,d.y,0)),nrm(v(C.moon.x,C.moon.y,0))),0);float g=.55f+.75f*powf(m,14);V fc=mul(C.hz,g);return v(mx(c.x,fc.x,f),mx(c.y,fc.y,f),mx(c.z,fc.z,f));}
static V trace(V o,V d){H h;float M=760;float t=march(o,d,M,&h,300);float tw=d.z<-1e-4f?-o.z/d.z:1e9f;V c;
  if(tw<(t>0?t:1e9f)&&tw<4000){V p=add(o,mul(d,tw));float far=ss(5,120,tw);float am=.010f*(1-.8f*far);V n=nrm(v(am*(fb(v(p.x*1.2f,p.y*.7f,1),3)-.5f)*2,am*(fb(v(p.x*1.2f+7,p.y*.7f,5),3)-.5f)*2,1));
    if(C.fig){float r=hypotf(p.x-C.fp.x-1.1f,p.y-C.fp.y-.86f);float w=.035f*sinf(r*17)*expf(-r*1.5f);n=nrm(add(n,v(w*(p.x-C.fp.x-1.1f)/(r+.1f),w*(p.y-C.fp.y-.86f)/(r+.1f),0)));}
    V r=sub(d,mul(n,2*dot(d,n)));if(r.z<.002f)r.z=.002f;r=nrm(r);H h2;V o2=add(p,v(0,0,.004f));float t2=march(o2,r,M,&h2,260);V rc=t2>0?hitc(o2,r,t2,h2,1):sky(r,1);rc=fogm(rc,o2,r,t2>0?t2:900); {float g=glowL(o2,r,t2>0?t2:60);rc=add(rc,mul(v(1,.52f,.17f),g*.9f));}
    float f=.10f+.90f*powf(1-fmaxf(-dot(d,n),0),2.6f);float scum=0*ss(.60f,.74f,fb(v(p.x*.9f,p.y*.42f,8),5))*ss(60,8,tw);V deep=v(.006f,.013f,.014f);c=add(mul(rc,f*.95f),mul(deep,1-f));V sc=lamb(p,v(0,0,1),v(.045f,.05f,.035f),.02f,8,d,1);c=v(mx(c.x,sc.x,scum*.55f),mx(c.y,sc.y,scum*.55f),mx(c.z,sc.z,scum*.55f));t=tw;c=fogm(c,o,d,t*.8f);}
  else if(t>0){c=hitc(o,d,t,h,0);c=fogm(c,o,d,t);} else {c=sky(d,0);c=fogm(c,o,d,900);t=900;}
  float g=C.lan>0?glowL(o,d,t):0;c=add(c,mul(v(1,.52f,.17f),g)); return c;}
static int W2,H2;static float*OUT_;static int NEXT;static pthread_mutex_t MU_=PTHREAD_MUTEX_INITIALIZER;
static V camd(float u,float w,float asp){V f=nrm(sub(C.at,C.eye)),r=nrm(v(f.y,-f.x,0)),up=v(r.y*f.z-r.z*f.y,r.z*f.x-r.x*f.z,r.x*f.y-r.y*f.x);float k=tanf(C.fov*.5f*3.14159f/180);return nrm(add(f,add(mul(r,u*k*asp),mul(up,w*k))));}
static float LUM(const float*a){return a[0]*.35f+a[1]*.5f+a[2]*.15f;}
static void tm(V c,float*o){c=mul(c,C.exp);float x[3]={c.x,c.y,c.z};for(int i=0;i<3;i++){float a=fmaxf(x[i],0);a=a*(2.51f*a+.03f)/(a*(2.43f*a+.59f)+.14f);o[i]=powf(cl(a,0,1),1/2.2f);}}
static int PASS;static unsigned char*EDGE;
static void*wk(void*q){for(;;){pthread_mutex_lock(&MU_);int y=NEXT++;pthread_mutex_unlock(&MU_);if(y>=H2)return 0;for(int x=0;x<W2;x++){float asp=(float)W2/H2;if(!PASS){V c=trace(C.eye,camd(2*(x+.5f)/W2-1,1-2*(y+.5f)/H2,asp));tm(c,OUT_+3*(y*W2+x));}else if(EDGE[y*W2+x]){float a[3]={0,0,0},b[3];static const float J[4][2]={{.125f,.625f},{.375f,.125f},{.625f,.875f},{.875f,.375f}};for(int s=0;s<4;s++){tm(trace(C.eye,camd(2*(x+J[s][0])/W2-1,1-2*(y+J[s][1])/H2,asp)),b);for(int i=0;i<3;i++)a[i]+=b[i]/4;}for(int i=0;i<3;i++)OUT_[3*(y*W2+x)+i]=a[i];}}}}
static void run(void){pthread_t t[2];NEXT=0;for(int i=0;i<2;i++)pthread_create(t+i,0,wk,0);for(int i=0;i<2;i++)pthread_join(t[i],0);}
int main(int n,char**a){ // out.ppm shot W H aa
  int k=atoi(a[2]);W2=atoi(a[3]);H2=atoi(a[4]);int aa=atoi(a[5]);
  CAM base={.eye=v(-1.5f,-3.6f,2.05f),.at=v(1.6f,30,3.7f),.fov=36,.sc=0,.moon=nrm(v(.085f,1,.205f)),.fog=.0036f,.hz=v(.098f,.134f,.165f),.ze=v(.006f,.015f,.032f),.amb=.44f,.lan=1.5f,.lp=v(2.55f,5.9f,1.95f),.fig=1,.fp=v(1.45f,5,.5f),.fa=1.42f,.fs=.45f,.real=1,.refl=1,.exp=1.22f,.cy=19};C=base;SEED=3;VAR=0;
  if(k==1){C.eye=v(-.4f,-4.4f,2.3f);C.at=v(1.2f,30,5.2f);C.fov=62;C.moon=nrm(v(.03f,1,.30f));} /* tall */
  if(k==2){C.sc=1;C.fig=0;C.lan=0;C.eye=v(-26,0,2.4f);C.at=v(-6,120,17);C.fov=34;C.moon=nrm(v(.36f,1,.17f));C.fog=.0022f;C.hz=v(.10f,.155f,.175f);C.ze=v(.008f,.020f,.032f);C.exp=1.2f;} /* the lift bridge */
  if(k==3){C.fig=0;C.lan=0;C.eye=v(3.4f,9.5f,.62f);C.at=v(-1.6f,50,3.0f);C.fov=44;C.moon=nrm(v(-.18f,1,.24f));C.fog=.0045f;C.hz=v(.17f,.15f,.14f);C.cy=21;} /* at the waterline, a car to one side */
  if(k==4){C.eye=v(.10f,6.75f,1.62f);C.at=v(1.62f,5.0f,1.86f);C.fov=33;C.moon=nrm(v(.62f,-1,.42f));C.fog=.0045f;C.lan=.16f;C.fa=1.75f;C.hz=v(.085f,.125f,.155f);C.ze=v(.006f,.016f,.034f);C.lp=v(1.05f,6.35f,1.42f);C.exp=1.35f;} /* face to face, lit from below */
  if(k==5){C.eye=v(-4.5f,-6,15.5f);C.at=v(1.5f,40,1.5f);C.fov=44;C.moon=nrm(v(.16f,1,.13f));C.fog=.0045f;C.hz=v(.20f,.155f,.12f);C.lan=1.6f;C.fp=v(1.45f,16,.5f);C.lp=v(2.55f,16.9f,1.95f);} /* from a roof */
  if(k==6){C.fig=1;C.fs=1e3f;C.eye=v(-.6f,.6f,1.35f);C.at=v(2.0f,14,1.75f);C.fov=40;C.fog=.016f;C.hz=v(.125f,.165f,.17f);C.moon=nrm(v(.0f,1,.36f));C.lan=1.2f;C.exp=1.3f;} /* the same planks, nobody on them */
  OUT_=malloc(12L*W2*H2);EDGE=calloc(W2,H2);run();
  if(aa){for(int y=0;y<H2;y++)for(int x=0;x<W2;x++){float m=0;float c=LUM(OUT_+3*(y*W2+x));for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){int X=x+i,Y=y+j;if(X<0||Y<0||X>=W2||Y>=H2)continue;m=fmaxf(m,fabsf(LUM(OUT_+3*(Y*W2+X))-c));}EDGE[y*W2+x]=m>.035f;}PASS=1;run();}
  FILE*f=fopen(a[1],"wb");fprintf(f,"P6\n%d %d\n255\n",W2,H2);for(long i=0;i<3L*W2*H2;i++)fputc((int)(cl(OUT_[i],0,1)*255+.5f),f);fclose(f);return 0;}
