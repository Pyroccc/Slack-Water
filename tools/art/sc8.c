// Slack Water art tool: carves things as distance fields and lights them from the upper left, for the street and the opening picture.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <pthread.h>
typedef struct{float x,y,z;}V; typedef struct{float d;int m;}H;
static inline V v(float x,float y,float z){return (V){x,y,z};} static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);} static inline V mul(V a,float s){return v(a.x*s,a.y*s,a.z*s);} static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline float len(V a){return sqrtf(dot(a,a));} static inline V nrm(V a){return mul(a,1/len(a));} static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;} static inline float mx(float a,float b,float t){return a+(b-a)*t;} static inline V mixv(V a,V b,float t){return v(mx(a.x,b.x,t),mx(a.y,b.y,t),mx(a.z,b.z,t));} static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);} static inline V mulv(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline float hs(int x,int y,int z){unsigned n=(unsigned)x*374761393u+(unsigned)y*668265263u+(unsigned)z*2147483647u*3u;n=(n^(n>>13))*1274126177u;return ((n^(n>>16))&0xffffff)/16777215.f;}
static float vn(V p){int i=floorf(p.x),j=floorf(p.y),k=floorf(p.z);float a=p.x-i,b=p.y-j,c=p.z-k;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);float r=0;for(int q=0;q<2;q++){float e=mx(mx(hs(i,j,k+q),hs(i+1,j,k+q),a),mx(hs(i,j+1,k+q),hs(i+1,j+1,k+q),a),b);r+=e*(q?c:1-c);}return r;}
static float fb(V p,int o){float s=0,a=.5,t=0;while(o--){s+=a*vn(p);t+=a;p=v(p.x*2.03f+7.1f,p.y*2.03f+3.7f,p.z*2.03f+1.9f);a*=.5f;}return s/t;}
static inline float smin(float a,float b,float k){float h=cl(.5f+.5f*(b-a)/k,0,1);return mx(b,a,h)-k*h*(1-h);} static inline float smax(float a,float b,float k){return -smin(-a,-b,k);}
static float bx(V p,V b,float r){V q=v(fabsf(p.x)-b.x+r,fabsf(p.y)-b.y+r,fabsf(p.z)-b.z+r);return len(v(fmaxf(q.x,0),fmaxf(q.y,0),fmaxf(q.z,0)))+fminf(fmaxf(q.x,fmaxf(q.y,q.z)),0)-r;}
static float cap(V p,V a,V b,float r1,float r2){V ba=sub(b,a),pa=sub(p,a);float t=cl(dot(pa,ba)/dot(ba,ba),0,1);return len(sub(pa,mul(ba,t)))-mx(r1,r2,t);}
static float ell(V p,V r){float k0=len(v(p.x/r.x,p.y/r.y,p.z/r.z)),k1=len(v(p.x/r.x/r.x,p.y/r.y/r.y,p.z/r.z/r.z));return k1<1e-6f?-fminf(r.x,r.z):k0*(k0-1)/k1;}
static float cylz(V p,float r,float h,float e){float a=hypotf(p.x,p.y)-r+e,b=fabsf(p.z)-h+e;return fminf(fmaxf(a,b),0)+hypotf(fmaxf(a,0),fmaxf(b,0))-e;} static float cyly(V p,float r,float h,float e){return cylz(v(p.x,p.z,p.y),r,h,e);}
static float poly(const float(*P)[2],int n,float x,float y){float d=1e9,s=1;for(int i=0,j=n-1;i<n;j=i++){float ex=P[j][0]-P[i][0],ey=P[j][1]-P[i][1],wx=x-P[i][0],wy=y-P[i][1],t=cl((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1),bx_=wx-ex*t,by=wy-ey*t;d=fminf(d,bx_*bx_+by*by);int a=y>=P[i][1],b=y<P[j][1],c=ex*wy>ey*wx;if((a&&b&&c)||(!a&&!b&&!c))s=-s;}return s*sqrtf(d);}
static inline V rz(V p,float a){float c=cosf(a),s=sinf(a);return v(p.x*c+p.y*s,-p.x*s+p.y*c,p.z);} static inline V ry(V p,float a){float c=cosf(a),s=sinf(a);return v(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);} static inline V rx(V p,float a){float c=cosf(a),s=sinf(a);return v(p.x,p.y*c+p.z*s,-p.y*s+p.z*c);}
enum{PAINT=1,GLASS,TIRE,HUB,CHROME,LENS,DARK,RED,SEAT,STONE,LOG,CUT,ASH,CHAR,BRONZE,MARBLE,GRANITE,STICK,COAT,HOOD,MASK,EYE,PACKM,STRAP,GUNM,WOODM,GLOVE,PANTS,ROLL,CREAM,TAN,BEAM,BAG,PLANK};
static int SC,VAR,OPEN,LIT;static float SEED;
#define U(dd,mm) do{float q_=(dd);if(q_<h.d){h.d=q_;h.m=mm;}}while(0)

/* ---- cars ---- */
static const float SB[][2]={{-31,7},{-31.3f,14},{-29.5f,18.2f},{-17,19.6f},{13,19.4f},{27,17.6f},{30.6f,14.5f},{31,7.5f},{28.5f,5},{-28.5f,5}},SC_[][2]={{-20.5f,18.5f},{-13.5f,31},{-9,32.8f},{1,33},{4.5f,31.6f},{14,18.5f}},
 WC[][2]={{-29.5f,18},{-26,31.5f},{-23,33.2f},{1,33.4f},{4.5f,32},{14,18.5f}},PB[][2]={{-31,8},{-31,19.5f},{13,19.8f},{28,19.2f},{30.5f,16.5f},{31,8},{28.5f,6},{-28.5f,6}},PC[][2]={{-7.5f,19},{-6,33},{-3,34.6f},{4,34.4f},{7,32.6f},{14,19}},
 VB[][2]={{-31,7},{-31,34},{-28.5f,38.5f},{6,39},{11,36.5f},{19.5f,20.5f},{28.5f,18.5f},{31,15},{31,7.5f},{28.5f,5},{-28.5f,5}};
static float ext(float d2,float w,float r){float a=d2+r,b=w+r;return fminf(fmaxf(a,b),0)+hypotf(fmaxf(a,0),fmaxf(b,0))-r;}
static float cab2(float x,float z){return VAR==0?poly(SC_,6,x,z):VAR==1?poly(WC,6,x,z):VAR==2?poly(PC,6,x,z):1e3f;}
#define VN (VAR>=3)
static H car(V p){V P0=p;p.x/=1.16f;p.z/=.9f;H h={1e9,0};float b=bx(sub(p,v(0,0,20)),v(37,24,24),0);if(b>6)return (H){b,PAINT};V w=p;p=rx(p,.012f*sinf(SEED*3));p.z+=.5f*sinf(SEED)*p.x/31;
 float ax=fabsf(p.x-(p.x>0?19.5f:-19.5f)),hw=14.6f-.011f*(p.z-12)*(p.z-12)*(p.z<12?1.f:.55f);if(VN)hw=14.6f-.0036f*fmaxf(p.z-12,0)*fmaxf(p.z-12,0)*.9f;
 float d2=VAR==2?poly(PB,8,p.x,p.z):VN?poly(VB,11,p.x,p.z):poly(SB,10,p.x,p.z),d=ext(d2,fabsf(p.y)-hw,VN?2.6f:2.2f);d+=.12f*(fb(mul(p,.35f),2)-.5f)*3; // dents
 float axr=fabsf(P0.x-(P0.x>0?22.6f:-22.6f));d=smax(d,-(fmaxf(hypotf(axr,P0.z-4.9f)-6.3f,9.5f-fabsf(p.y))),.7f);
 if(VAR==2)d=fmaxf(d,-bx(sub(p,v(-18.5f,0,17)),v(11.2f,12.2f,6),.5f)); if(OPEN&&VAR<2)d=fmaxf(d,-bx(sub(p,v(-24,0,18)),v(5,11,6),.8f)); if(OPEN)d=fmaxf(d,-bx(sub(p,v(2,11.5f,14)),v(6.3f,4.5f,6.2f),1));
 U(d,PAINT); if(OPEN)U(bx(sub(p,v(0,2,11)),v(12,8,2),1),SEAT);
 if(VAR<3){float c2=cab2(p.x,p.z),chw=12.9f-(p.z-19)*.19f,c=ext(c2,fabsf(p.y)-chw,1.8f);if(OPEN)c=fmaxf(c,-bx(sub(p,v(2,11.5f,24)),v(5.6f,4.5f,7),1));U(c,TAN);}
 {V q=v(axr,fabsf(p.y)-11.9f,P0.z-4.7f);U(cyly(q,4.9f,2.3f,.9f),TIRE);U(fmaxf(cyly(sub(q,v(0,.4f,0)),2.9f,2.2f,.5f),-(hypotf(q.x,q.z)-1.1f)*(q.y>2.3f?1:-9)),HUB);}
 U(bx(v(fabsf(p.x)-31.4f,p.y,p.z-9.2f),v(1.1f,13.6f,1.5f),.8f),CHROME); U(bx(sub(p,v(10.5f,0,0)),v(0,0,0),0),PAINT); U(bx(v(p.x-10.6f,fabsf(p.y)-14.6f,p.z-21.5f),v(.8f,1.5f,1.1f),.5f),PAINT); // mirrors
 if(OPEN&&VAR<2){V q=ry(sub(p,v(-17.5f,0,19.6f)),1.15f);U(bx(sub(q,v(-6,0,0)),v(6,12,.6f),.5f),PAINT);} if(OPEN){V q=rz(sub(p,v(8.4f,14.4f,0)),2.25f);U(bx(sub(q,v(6,0,13.2f)),v(6,.7f,6),.5f),PAINT);float fr=fmaxf(bx(sub(q,v(6,0,24)),v(5.4f,.45f,6),.4f),-bx(sub(q,v(6,0,24.2f)),v(4.4f,2,5),.6f));U(fr,PAINT);}
 return h;}
static H trolley(V p){H h={1e9,0};float b=bx(sub(p,v(0,0,24)),v(64,22,28),0);if(b>6)return (H){b,PAINT};float hw=18,e=ss(46,61,fabsf(p.x))*5;float d=bx(sub(p,v(0,0,24)),v(60,hw,17),1.2f);d=smax(d,fabsf(p.y)-hw+e*.55f+.9f*fmaxf(p.z-26,0)*.05f,1);
 for(int i=0;i<9;i++){float wx=-48+i*12;V q=v(p.x-wx,p.y-(p.y>0?hw:-hw),p.z-31);if(fabsf(q.x)<9){float w=bx(q,v(4.7f,2.6f,5.6f),.7f);if(i==8)w=fminf(w,bx(sub(q,v(0,0,-9)),v(4.7f,2.6f,13),.7f));d=fmaxf(d,-w);}} {V q=v(fabsf(p.x)-60,fabsf(p.y)-6.4f,p.z-31);d=fmaxf(d,-bx(q,v(2.6f,5.4f,5.6f),.7f));}
 U(d,PAINT);U(bx(sub(p,v(0,0,29)),v(58.7f,hw-1.4f,11),.6f),GLASS);U(smax(bx(sub(p,v(0,0,42)),v(61.5f,19.4f-e*.5f,1.8f),1.5f),-1e3f,1),DARK);U(ext(fmaxf(fabsf(p.x)-52,fabsf(p.y)-9.5f+.4f*fmaxf(p.z-45,0)),fabsf(p.z-44.6f)-3,1.6f),DARK);
 U(bx(sub(p,v(0,0,5)),v(48,12,3),1),TIRE);for(int i=0;i<4;i++){float x=(i<2?-1:1)*(34+(i%2)*15);U(cyly(v(p.x-x,fabsf(p.y)-13,p.z-5),5,2,.6f),HUB);}U(bx(v(fabsf(p.x)-61,p.y,p.z-9),v(1.6f,11,1.6f),.8f),TIRE);U(len(sub(p,v(60.6f,0,16)))-2.2f,LENS);return h;}
/* ---- fire and wood ---- */
static float logD(V p,V a,V b,float r,float s,int*m){V ba=sub(b,a);float L=len(ba),t=cl(dot(sub(p,a),ba)/(L*L),0,1);V c=add(a,mul(ba,t));float bd=SC==3?1.5f:.35f*r;c.x+=bd*sinf(t*5+s*7);c.y+=bd*cosf(t*4.1f+s*3);c.z+=(SC==3?.5f:0)*sinf(t*6+s);V q=sub(p,c);float al=dot(q,mul(ba,1/L)),ra=len(sub(q,mul(ba,al/L)));float bump=.16f*r*(fabsf(sinf(atan2f(q.y*ba.x-q.x*ba.y,q.z*L)*4+s+t*5))-.5f)+.10f*r*(vn(v(t*L*.8f,s*3,ra))-.5f);float along=dot(sub(p,a),ba)/L,e=fmaxf(-along,along-L);float d=fmaxf(ra-r*(1.05f-.18f*t)+bump*(e>-.3f?0:1),e);*m=e>-.35f&&ra<r*.86f?CUT:LOG;return d*.85f;}
static H fire(V p){H h={1e9,0};float b=len(sub(p,v(0,0,8)))-31;if(b>4)return (H){b,STONE};for(int i=0;i<11;i++){float a=i*.5712f+.3f*hs(i,7,1),R=21.5f+1.6f*(hs(i,3,2)-.5f);V c=v(cosf(a)*R,sinf(a)*R,2.2f+hs(i,1,1));V q=rz(sub(p,c),a+hs(i,2,9)*.8f);float r=4.4f+1.3f*hs(i,5,5),d=ell(q,v(r*.82f,r*1.18f,r*.78f));if(d<2)d+=(fb(add(mul(p,.42f),v(i*9,0,0)),3)-.5f)*1.5f;U(d*.8f,STONE);}
 {float r=hypotf(p.x,p.y);float g=p.z-(2.4f*ss(17,3,r)+1.1f*(fb(mul(p,.35f),3)-.45f));U(fmaxf(g,r-18.5f)*.7f,ASH);}
 for(int i=0;i<9;i++){float a=i*.698f+.4f*hs(i,8,8),l=14+3*hs(i,4,4),tz=17+4*hs(i,6,1);int m;float tw=.5f;V A=v(cosf(a)*l,sinf(a)*l,1.2f),B=v(-cosf(a+tw)*(2.6f+2*hs(i,9,9)),-sinf(a+tw)*(2.6f+2*hs(i,9,9)),tz);float d=logD(p,A,B,1.75f+.75f*hs(i,2,2),i*2.3f,&m);U(d,m);} for(int i=0;i<3;i++){int m;float a=1+i*2.2f;float d=logD(p,v(cosf(a)*11,sinf(a)*11,2.6f),v(cosf(a+2.5f)*10,sinf(a+2.5f)*10,3.4f),2.3f,i+9,&m);U(d,m);}return h;}
static H sticks(V p){H h={1e9,0};float b=len(sub(p,v(0,0,3)))-24;if(b>3)return (H){b,STICK};for(int i=0;i<13;i++){int k=i+VAR*31;float a=.9f*VAR+(hs(k,1,1)-.5f)*1.5f+(i%5==4?1.4f:0),l=9+9*hs(k,2,2),r=.42f+.75f*hs(k,3,3)*hs(k,3,9),z=r+(i/4)*1.25f+hs(k,4,4)*.6f,ox=(hs(k,5,5)-.5f)*9,oy=(hs(k,6,6)-.5f)*9;V A=v(ox-cosf(a)*l,oy-sinf(a)*l,z*.7f),B=v(ox+cosf(a)*l,oy+sinf(a)*l,z+hs(k,7,7)*2.4f);int m;float d=logD(p,A,B,r,k,&m);U(d,m==LOG?STICK:CUT);if(i%3==0){V M=mixv(A,B,.62f);float a2=a+.7f*(i%2?1:-1);d=logD(p,M,v(M.x+cosf(a2)*l*.55f,M.y+sinf(a2)*l*.55f,M.z+2.6f),r*.55f,k+3,&m);U(d,STICK);}}return h;}
/* ---- people in bronze and stone; f forward, s to his left, z up; about 58 tall ---- */
static float folds(V p,float k,float am){float a=1-fabsf(2*vn(v(p.x*k+3,p.y*k,p.z*k*.22f))-1),b=1-fabsf(2*vn(v(p.x*k*2.3f,p.y*k*2.3f+9,p.z*k*.6f))-1);return (a*a*.7f+b*b*.3f-.35f)*am;}
static H sam(V p){H h={1e9,0};float s=fabsf(p.y);float d=1e9;for(int q=-1;q<2;q+=2){V a=v(q>0?1:-1,q*3.2f,27),k=v(q>0?3.6f:0,q*3.8f,14.5f),f=v(q>0?2.6f:-2,q*4,2);d=smin(d,smin(cap(p,a,k,3.5f,2.7f),cap(p,k,f,2.7f,1.9f),1.2f),1);d=smin(d,ell(sub(p,add(f,v(2,q*.4f,-.6f))),v(4.6f,2,1.9f)),1);}
 float tr=ell(sub(p,v(.4f,0,37)),v(5,7,12.5f));tr=smin(tr,ell(sub(p,v(.8f,0,44)),v(4.8f,8.2f,5)),2);d=smin(d,tr,1.5f); // tails of the coat
 {float w=ss(30,12,p.z);float c=fmaxf(fabsf(hypotf(p.x+1.5f,p.y*.8f)-(6+3.2f*w))-.8f,fmaxf(p.z-31,12-p.z));c=fmaxf(c,p.x-1.6f+w*3);d=smin(d,c,1);}
 d=smin(d,smin(cap(p,v(.5f,7.6f,45),v(5,10.5f,38),2.7f,2.2f),cap(p,v(5,10.5f,38),v(12.5f,8,42.5f),2.2f,1.6f),1),1.2f);d=smin(d,smin(cap(p,v(.5f,-7.6f,45),v(-2.5f,-10,35.5f),2.7f,2.2f),cap(p,v(-2.5f,-10,35.5f),v(3,-9.2f,28),2.2f,1.6f),1),1.2f);d=smin(d,len(sub(p,v(13.8f,7.6f,43.4f)))-1.9f,.7f);d=smin(d,len(sub(p,v(3.8f,-9,26.6f)))-1.9f,.7f);
 d+=folds(p,.36f,-.75f)*ss(50,46,p.z)*ss(4,9,p.z);float hd=ell(sub(p,v(1.6f,0,53.4f)),v(3.6f,3.1f,4.2f));hd=smin(hd,ell(sub(p,v(5,0,53)),v(.9f,.7f,1.1f)),.5f);hd=smin(hd,cap(p,v(.8f,0,46),v(1.2f,0,51),2.4f,2.2f),1);hd=smin(hd,cap(p,v(4.2f,0,50.6f),v(5.4f,0,46.2f),1.5f,.4f),.7f);hd=fmaxf(hd,-(len(v(p.x-4.9f,s-1.35f,p.z-54.4f))-.72f));hd=smin(hd,ell(sub(p,v(-.4f,0,53.6f)),v(3.9f,3.7f,4)),.8f);d=smin(d,hd,.8f);
 d=fminf(d,cylz(sub(p,v(1,0,56.4f)),5.7f,.45f,.4f));d=fminf(d,cylz(sub(p,v(.8f,0,61)),3.7f+.05f*(p.z-61),5,.5f));d=fminf(d,cylz(sub(p,v(.9f,0,57.6f)),3.95f,.7f,.2f));U(d,BRONZE);return h;}
static float robe(V p,float top,float r0,float r1){float t=cl((top-p.z)/top,0,1),R=mx(r0,r1,t*t*.65f+t*.35f),a=atan2f(p.y,p.x);R+=t*.85f*sinf(a*11+2.2f*vn(v(p.z*.08f,a*2,3))*3)+t*.35f*sinf(a*23+p.z*.05f);float d=hypotf(p.x,p.y*.86f)-R;return fmaxf(d,fmaxf(p.z-top,-p.z))*.62f;}
static H angel(V p){H h={1e9,0};float d=robe(p,28,4.2f,9);float t=ell(sub(p,v(.6f,0,31)),v(4,5.8f,7.2f));t+=folds(p,.6f,-.7f);d=smin(d,t,1.8f);d=smin(d,smin(cap(p,v(.4f,5.2f,35),v(5.6f,6,28.6f),2,1.6f),cap(p,v(5.6f,6,28.6f),v(8,.8f,31.6f),1.6f,1.1f),.8f),.9f);d=smin(d,smin(cap(p,v(.4f,-5.2f,35),v(5.4f,-6.2f,29),2,1.6f),cap(p,v(5.4f,-6.2f,29),v(8.2f,-.6f,32.4f),1.6f,1.1f),.8f),.9f);d=smin(d,ell(sub(p,v(8.6f,0,32.6f)),v(1.3f,1.5f,2.1f)),.6f);
 d=smin(d,cap(p,v(.6f,0,36),v(1,0,40),2,1.7f),1.2f);d=fmaxf(d,p.z-39.4f-1.1f*(fb(mul(p,1.1f),3)-.3f)); // it lost its head long before the Stand
 for(int q=-1;q<2;q+=2){V w=v(p.x+4.6f+fabsf(p.y)*.28f,p.y*q,p.z);float u=(w.y-1)/13.5f,e;static const float W[][2]={{1,36},{4,43},{9,48.5f},{12.6f,49.5f},{14.8f,46},{15.6f,36},{14.4f,24},{12,14},{9.8f,8.5f},{7.8f,13},{4,22},{1.2f,29}};e=poly(W,12,w.y,w.z);float r=atan2f(w.z-46,w.y-3),fe=.35f*fabsf(sinf(r*15))+.3f*fabsf(sinf((w.z+w.y*1.6f)*.5f))*ss(.9f,.2f,u);d=smin(d,ext(e,fabsf(w.x)-1.05f-.5f*ss(6,0,-e)*0,.7f)-fe*.6f+.2f,.6f);}
 U(d*.8f,MARBLE);U(bx(sub(p,v(0,0,-1)),v(10.4f,10.4f,1.4f),.4f),MARBLE);return h;}
static H lady(V p){H h={1e9,0};float d=robe(p,27,4,8.4f);float t=ell(sub(p,v(.6f,0,32)),v(3.8f,5.4f,8));t+=folds(p,.6f,-.7f);d=smin(d,t,1.6f);d=smin(d,smin(cap(p,v(.4f,5,37),v(4.5f,9,41),1.7f,1.4f),cap(p,v(4.5f,9,41),v(9,11,46.5f),1.4f,1),.8f),.8f);d=smin(d,cap(p,v(9.6f,11.2f,47),v(17.5f,15,53.4f),.45f,1.5f),.3f);d=smin(d,smin(cap(p,v(.4f,-5,37),v(1.6f,-8,29.6f),1.7f,1.4f),cap(p,v(1.6f,-8,29.6f),v(5.4f,-8.6f,24.6f),1.4f,1),.8f),.8f);d=fminf(d,cap(p,v(5.8f,-8.8f,25),v(9.4f,-9.6f,2),.7f,.35f));d=fminf(d,cap(p,v(4.6f,-10.6f,23.6f),v(7.4f,-7.2f,23.8f),.5f,.5f));float hd=ell(sub(p,v(1.2f,0,44.6f)),v(2.9f,2.6f,3.5f));hd=smin(hd,ell(sub(p,v(-.6f,0,45.2f)),v(3,3,3)),.8f);hd=smin(hd,cap(p,v(.5f,0,38),v(1,0,42),1.8f,1.6f),.8f);hd=smin(hd,ell(sub(p,v(4,0,44.2f)),v(.7f,.55f,.8f)),.4f);d=smin(d,hd,.7f);U(d*.9f,BRONZE);return h;}
static H soldier(V p){H h={1e9,0};float d=1e9;for(int q=-1;q<2;q+=2)d=smin(d,smin(cap(p,v(0,q*2,16),v(.6f,q*2.3f,8),2.2f,1.7f),cap(p,v(.6f,q*2.3f,8),v(0,q*2.4f,1),1.7f,1.5f),.8f),.8f);d=smin(d,ell(sub(p,v(0,0,22)),v(3.1f,4.4f,7.5f)),1);{float w=ss(22,9,p.z);d=smin(d,fmaxf(fabsf(hypotf(p.x,p.y*.85f)-(3.8f+2*w))-.6f,fmaxf(p.z-20,9-p.z)),.8f);}d+=folds(p,.7f,-.6f)*ss(28,25,p.z);d=smin(d,cap(p,v(0,4.4f,27),v(4,3.2f,20.5f),1.6f,1.2f),.7f);d=smin(d,cap(p,v(0,-4.4f,27),v(4,-1.8f,18),1.6f,1.2f),.7f);d=smin(d,ell(sub(p,v(.5f,0,32)),v(2.2f,2,2.7f)),.7f);d=fminf(d,ell(sub(p,v(1,0,33.9f)),v(3.3f,2.6f,.8f)));d=fminf(d,cylz(sub(p,v(.2f,0,35)),2.1f,1.2f,.6f));d=fminf(d,cap(p,v(4.8f,.7f,1),v(4.4f,.7f,31),.5f,.35f));U(d,BRONZE);return h;}
static V W2F(V p){return v((p.x+p.y)*.7071f,(p.x-p.y)*.7071f,p.z);} // faces the viewer, s to screen right
static H pedestal(V p,float w,float z0,float z1,H h){U(bx(v(p.x,p.y,p.z-(z0+z1)/2),v(w,w,(z1-z0)/2),.35f),GRANITE);return h;}
static H statue(V p){H h={1e9,0};
 if(VAR==0){float b=bx(sub(p,v(0,0,50)),v(17,17,52),0);if(b>8)return (H){b,BRONZE};h=pedestal(p,14,0,5,h);h=pedestal(p,12.4f,5,14,h);h=pedestal(p,10.4f,14,28,h);h=pedestal(p,11.6f,28,30.4f,h);V q=W2F(sub(p,v(0,0,30.4f)));H a=sam(rz(q,.25f));if(a.d<h.d)h=a;U(bx(v(p.x,p.y-10.4f,p.z-21),v(6.5f,.5f,3.6f),.2f),BRONZE);return h;}
 if(VAR==1){float b=bx(sub(p,v(0,0,40)),v(18,18,42),0);if(b>8)return (H){b,MARBLE};h=pedestal(p,15,0,7,h);h=pedestal(p,13,7,10,h);h=pedestal(p,11,10,24,h);h=pedestal(p,12.4f,24,26,h);V q=W2F(sub(p,v(0,0,27)));H a=angel(rz(q,-.2f));if(a.d<h.d)h=a;return h;}
 // the soldiers' and sailors' column
 {float r=fmaxf(fabsf(p.x),fabsf(p.y));if(p.z>54&&r>30)return (H){fmaxf(r-24,1),GRANITE};}
 h=pedestal(p,54,0,4,h);h=pedestal(p,42,4,9,h);h=pedestal(p,30,9,16,h);h=pedestal(p,21,16,42,h);{V q=p;q.x=fabsf(q.x);q.y=fabsf(q.y);h.d=fmaxf(h.d,-bx(sub(q,v(0,21,30)),v(13,1,8),.3f));h.d=fmaxf(h.d,-bx(sub(q,v(21,0,30)),v(1,13,8),.3f));U(bx(sub(q,v(0,20.2f,30)),v(12,.7f,7),.3f),BRONZE);U(bx(sub(q,v(20.2f,0,30)),v(.7f,12,7),.3f),BRONZE);}
 h=pedestal(p,23.5f,42,46,h);h=pedestal(p,13,46,56,h);h=pedestal(p,11,56,62,h);{V q=sub(p,v(0,0,118));float R=8.6f-.012f*(q.z+56),a=atan2f(p.y,p.x);U((cylz(q,R,57,.4f)-.35f*fabsf(sinf(a*9)))*.9f,GRANITE);U(cylz(sub(p,v(0,0,63.5f)),10.6f,1.6f,1.2f),GRANITE);U(cylz(sub(p,v(0,0,120)),9.4f,1.3f,.8f),BRONZE);}
 {float t=ss(170,180,p.z);U(fmaxf(bx(sub(p,v(0,0,176)),v(8+4*t,8+4*t,5),1),-1e3f)*.8f,GRANITE);}h=pedestal(p,12.6f,181,185,h);{V q=W2F(sub(p,v(0,0,185)));H a=lady(rz(q,.15f));if(a.d<h.d)h=a;}
 {static const float G[3][2]={{-30,36},{36,-30},{36,36}};for(int i=0;i<3;i++){V o=v(G[i][0],G[i][1],4);if(len(sub(p,add(o,v(0,0,18))))<34){V q=sub(p,o);U(bx(sub(q,v(0,0,3)),v(5.5f,5.5f,3.4f),.4f),GRANITE);H a=soldier(rz(W2F(sub(q,v(0,0,6.2f))),i==0?-.5f:i==1?.5f:0));if(a.d<h.d)h=a;}else U(len(sub(p,add(o,v(0,0,18))))-28,BRONZE);}}
 return h;}
/* ---- the sentry; x screen right, y to the viewer, z up; feet at 0, about 64 tall ---- */
static H guard(V w){H h={1e9,0};float b=bx(sub(w,v(1,0,34)),v(27,20,40),0);if(b>5)return (H){b,COAT};V p=rz(w,.62f); /* p.x is where he faces */
 V c=p;float lean=.0022f*fmaxf(p.z-26,0)*fmaxf(p.z-26,0);c.x-=lean; // leaning on the rail
 float fz=folds(v(c.x,c.y,c.z),.34f,1),fz2=1-fabsf(2*vn(v(c.x*.55f+c.z*.25f,c.y*.55f,c.z*.55f))-1);
 {float t=cl((33-c.z)/24,0,1),a=atan2f(c.y,c.x),R=mx(6.1f,9.3f,t);R+=t*(.95f*sinf(a*7+3*vn(v(c.z*.06f,a*1.5f,1)))+.4f*sinf(a*15+1.3f));float d=hypotf(c.x*1.12f,c.y*.86f)-R;d=fmaxf(d,fmaxf(c.z-36,8.4f+.9f*vn(v(a*3,0,0))-c.z));d=fmaxf(d,-(fmaxf(fabsf(c.y+1.5f)-.35f-.09f*(28-c.z)*(c.z<28?1:0),4-c.x)))*.62f;
  float tr=ell(sub(c,v(0,0,42)),v(6,8.2f,11));tr=smin(tr,ell(sub(c,v(-.4f,0,48.6f)),v(5.6f,9.6f,5)),2.6f);tr-=fz*1.0f+fz2*fz2*.28f;tr=smax(tr,-(hypotf(fabsf(c.z-34.6f)-0,0)*0+10),1);d=smin(d,tr*.8f,1.6f);
  // arms: the near one leans on the rail, the far one reaches for the lantern
  V S1=v(.6f,-8.6f,49.6f),E1=v(3.2f,-13,39),H1=v(12.6f,-9.5f,32),S2=v(.6f,8.8f,49.6f),E2=v(3,13,39),H2=v(12.4f,10.4f,31.8f);float a1=smin(cap(c,S1,E1,3.7f,3),cap(c,E1,H1,3.1f,2.4f),1.4f),a2=smin(cap(c,S2,E2,3.7f,3),cap(c,E2,H2,3.1f,2.4f),1.4f);float wr=(1-fabsf(2*vn(v(c.x*.34f+c.z*.2f,c.y*.3f,c.z*.52f))-1));wr=wr*wr;a1-=wr*wr*.42f-.15f;a2-=wr*wr*.42f-.15f;d=smin(d,a1*.8f,1.3f);d=smin(d,a2*.8f,1.3f);U(d,COAT);
  U(fminf(cap(c,v(11.4f,-10,33),v(13,-9.2f,31.8f),2.75f,2.75f),cap(c,v(11.2f,10.9f,32.8f),v(12.8f,10.2f,31.6f),2.75f,2.75f)),STRAP);
  for(int q=-1;q<2;q+=2){V k=v(14.6f,q<0?-8.6f:9.8f,30.9f);float g=ell(sub(c,k),v(2.5f,2.1f,1.7f));for(int i=0;i<4;i++){V f=add(k,v(1.4f,(i-1.5f)*1.05f,.1f));g=smin(g,cap(c,f,add(f,v(2.1f,0,-1.7f)),.72f,.6f),.35f);}g=smin(g,cap(c,add(k,v(-.5f,-q*1.8f,.3f)),add(k,v(1.7f,-q*2.5f,-.4f)),.8f,.65f),.4f);U(g,GLOVE);}
  float be=fabsf(hypotf(c.x*1.12f,c.y*.86f)-6.4f)-.55f;U(fmaxf(be,fabsf(c.z-34.2f)-1.15f)*.8f,STRAP);U(bx(sub(c,v(6.6f,-1.2f,34.2f)),v(.7f,1.6f,1.5f),.3f),CHROME);U(bx(sub(c,v(4.7f,-6.6f,32.2f)),v(1.7f,1.7f,2.4f),.6f),PACKM);U(bx(sub(c,v(6.4f,3.4f,32.4f)),v(1.3f,2.1f,2.4f),.6f),PACKM);
  for(int q=-1;q<2;q+=2){U(cap(c,v(5.6f,q*4.6f,35),v(4.6f,q*5.4f,49),.95f,.95f)+.25f,STRAP);U(cap(c,v(4.6f,q*5.4f,49),v(-3,q*5.2f,53),.95f,.95f)+.2f,STRAP);}}
 for(int q=-1;q<2;q+=2){U(cap(p,v(q*1.4f,q*3.6f,14),v(q*1.4f,q*3.9f,3),3.4f,2.8f),PANTS);U(ell(sub(p,v(q*1.4f+1.7f,q*4,1.6f)),v(5,2.5f,2.3f)),STRAP);}
 {V q=sub(c,v(-10.4f,0,43));float d=bx(q,v(4.6f,7,9.4f),2.6f)-.35f*fb(mul(q,.4f),3)*2+.4f;d=smin(d,bx(sub(q,v(-1.8f,0,9)),v(4.2f,7.3f,1.8f),1.5f),.4f);U(d,PACKM);U(bx(sub(q,v(-4.9f,0,-3)),v(1.8f,4.6f,4.4f),1.3f),PACKM);for(int s=-1;s<2;s+=2)U(bx(sub(q,v(-.6f,s*3.6f,1)),v(5.2f,.65f,10.6f),.5f),STRAP);for(int s=-1;s<2;s+=2)U(bx(sub(q,v(.2f,s*7.6f,-3)),v(2.9f,1.7f,4),1.1f),PACKM);
  float rr=hypotf(q.x+.8f,q.z-13.7f),ro=ext(rr-3.3f+.14f*sinf(rr*7)*(fabsf(q.y)>9?1:0),fabsf(q.y)-9.8f,.9f)-.25f*vn(mul(q,.9f));U(ro*.9f,ROLL);for(int s=-1;s<2;s+=2)U(fmaxf(fabsf(rr-3.45f)-.35f,fabsf(q.y-s*5)-.6f),STRAP);}
 {V a=v(-13.4f,-10.5f,22),e=v(-7.5f,-7.2f,71);V d_=nrm(sub(e,a));U(cap(c,add(a,mul(d_,17)),e,.62f,.5f),GUNM);U(cap(c,add(a,mul(d_,20)),add(a,mul(d_,35)),1.15f,.95f),WOODM);V q=sub(c,add(a,mul(d_,7)));float al=dot(q,d_);V r=sub(q,mul(d_,al));U(ext(fabsf(al)-7.5f,len(v(r.x*.62f,r.y*1.4f,r.z*.62f))-1.5f-.12f*(7.5f-al)*.5f,.4f)*.8f,WOODM);U(bx(sub(c,add(a,mul(d_,17))),v(1.5f,.9f,2.8f),.4f),GUNM);U(cap(c,add(a,mul(d_,46)),add(a,mul(d_,48)),.9f,.9f),GUNM);}
 // head: hood thrown over a respirator, looking down and out
 {V o=v(4.4f,0,58.4f);V q=sub(p,o);q=ry(q,-.24f);q=rz(q,-.1f);float hd=ell(q,v(4.9f,4.3f,5.6f));U(hd,MASK);float lp=1e9;for(int s=-1;s<2;s+=2){V e=v(4,s*1.95f,.9f);V z=sub(q,e);z=rz(z,s*.36f);float r=hypotf(z.y,z.z);U(ext(r-1.95f,fabsf(z.x-.2f)-.75f,.25f),GUNM);U(fmaxf(len(sub(z,v(-.55f,0,0)))-2.05f,r-1.5f),EYE);}
  float sn=cap(q,v(3.6f,0,-2),v(5.6f,0,-3.4f),2.3f,1.7f);U(sn,MASK);{V z=sub(q,v(6.6f,0,-4.2f));z=ry(z,.62f);float r=hypotf(z.y,z.z);U(ext(r-2.05f+.1f*(sinf(z.x*7)>.2f?1:0),fabsf(z.x-1)-1.9f,.35f),GUNM);U(ext(r-1.5f,fabsf(z.x-3)-.2f,.1f),STRAP);}for(int s=-1;s<2;s+=2){V z=sub(q,v(3.5f,s*3.3f,-3));z=rz(z,s*1);U(ext(hypotf(z.y,z.z)-1.35f,fabsf(z.x-.6f)-1,.3f),GUNM);}
  float cr=fmaxf(fabsf(hypotf(q.x-.6f,q.y))*0-1,0);(void)cr;V k=sub(q,v(-1.4f,0,.8f));float ho=ell(k,v(6.6f,6.1f,7.6f));float in=ell(sub(k,v(1.6f,0,-.6f)),v(6.8f,5,6.4f));ho=smax(ho,-in,.7f);ho=fmaxf(ho,q.x-4.2f+.10f*q.z*q.z*.25f);ho=smin(ho,cap(q,v(-5.4f,0,4),v(-8.4f,0,1.4f),2.6f,.8f),2);ho-=.32f*(1-fabsf(2*vn(v(q.x*.5f+q.z*.2f,q.y*.5f,q.z*.35f))-1));
  V m=sub(p,v(1.6f,0,52.2f));float ring=hypotf(hypotf(m.x*.95f,m.y*.78f)-5.1f,m.z*1.05f+m.x*.18f)-2.3f;ring-=.8f*(1-fabsf(2*vn(v(atan2f(m.y,m.x)*2.6f,m.z*.32f,2))-1))-.3f;ho=smin(ho,ring,1.5f);U(ho*.75f,HOOD);}
 return h;}
static float bm(V p,V a,V b,float r,float s){V ba=sub(b,a);float L=len(ba);V u=mul(ba,1/L),q=sub(p,a);float al=dot(q,u);V o=sub(q,mul(u,al));V w=fabsf(u.y)<.8f?v(0,1,0):v(1,0,0);V e=nrm(sub(w,mul(u,dot(w,u)))),f=v(u.y*e.z-u.z*e.y,u.z*e.x-u.x*e.z,u.x*e.y-u.y*e.x);float A=dot(o,e),B=dot(o,f);A+=.3f*sinf(al*.09f+s);B+=.3f*cosf(al*.07f+s*2);float d=ext(fmaxf(fabsf(A),fabsf(B))-r,fabsf(al-L/2)-L/2,.35f*r);if(d<.6f)d+=.16f*(vn(v(A*2.2f+s*9,B*2.2f,al*.16f))-.5f)+.10f*(vn(v(A*6,B*6+s,al*.3f))-.5f);return d*.85f;}
static H tower(V p){H h={1e9,0};H a=guard(p);h=a;float cx=10,W_=34.4f;V q=v(p.x-cx,p.y,p.z);
 for(int f=0;f<2;f++){float y=f?15:-15,hw=f?W_:W_-6;for(int s=-1;s<2;s+=2){U(bm(q,v(s*hw,y,-2),v(s*hw,y,88),f?1.6f:1.3f,s+f*3),BEAM);U(bm(q,v(s*hw,y,-2),v(s*(hw+2.5f),y+(f?3:-3),-95),f?1.9f:1.5f,s+f*5),BEAM);}U(bm(q,v(-W_-2,y,28.6f),v(W_+2,y,29),f?1.35f:1,7+f),BEAM);U(bm(q,v(-W_-1,y,15.6f),v(W_+1,y,15.3f),f?.95f:.8f,9+f),BEAM);}
 for(int s=-1;s<2;s+=2){U(bm(q,v(s*W_,-15,28.8f),v(s*W_,15,28.8f),1.1f,3+s),BEAM);} for(int i=0;i<3;i++){float z=-4-i*31;U(bm(q,v(-W_+1,14,z),v(W_,14,z-29),.95f,i),BEAM);U(bm(q,v(W_-1,13,z),v(-W_,13,z-29),.95f,i+4),BEAM);}
 U(bm(q,v(-W_-5,16.6f,-1.2f),v(W_+5,16.6f,-1),1.9f,2),BEAM);U(bm(q,v(-W_-4,16,86.4f),v(W_+4,16,86.6f),1.7f,6),BEAM);
 if(fabsf(p.z+.6f)<4){float k=q.x/5.6f,i=floorf(k);float pd=bx(v(q.x-(i+.5f)*5.6f,p.y,p.z-.2f-.35f*hs(i,3,3)),v(2.65f,17.5f,.8f),.2f);U(fmaxf(pd,fabsf(q.x)-W_-4),PLANK);}else U(fmaxf(fabsf(p.z)-3.2f,fabsf(q.x)-W_-4),PLANK);
 {V z=sub(p,v(cx,20,86.8f));z=rx(z,-.30f);float k=q.x/5.1f,i=floorf(k);if(fabsf(z.z)<4){float x=q.x-(i+.5f)*5.1f,rg=.4f*hs(i,8,1);float d=bx(v(x,z.y+17.5f+1.6f*(hs(i,5,5)-.5f),z.z-rg-.05f*x*(hs(i,6,2)-.5f)),v(2.62f,19,.55f),.18f);d=fmaxf(d,fabsf(q.x)-W_-8.6f-.10f*z.y);if(d<.6f)d+=.14f*(vn(v(q.x*2,z.y*.16f,i))-.5f);U(d*.8f,PLANK);}else U(fmaxf(fabsf(z.z)-3.2f,fabsf(q.x)-W_-9.6f),PLANK);}
 if(p.z<15&&p.z>-3)for(int r=0;r<2;r++){float o=r?5.6f:0,k=(q.x+o)/11.6f,i=floorf(k+.5f);for(int e=-1;e<2;e++){float j=i+e;if(j*11.6f-o<-W_+3||j*11.6f-o>W_-3)continue;V b=sub(q,v(j*11.6f-o,13.4f+hs(j,r,1),4.2f+r*5.5f));b=ry(b,.10f*(hs(j,r,2)-.5f));float n=1.15f,sx=fabsf(b.x)/6.6f,d=ell(b,v(7.2f,4.3f,3.5f));d=smax(d,fabsf(b.x)-6,1.3f);d=smin(d,bx(sub(b,v(6.5f,0,.4f)),v(.9f,2.2f,1.1f),.5f),.7f);if(d<1.2f){d-=.35f*(1-fabsf(2*vn(v(b.x*.55f+j*5,b.y*.5f,b.z*.8f))-1))-.12f;d-=.18f*ss(1.5f,0,fabsf(b.z+.4f+.12f*b.x))*ss(6.4f,5,fabsf(b.x))*0;}(void)n;(void)sx;U(d*.8f,BAG);}}
 return h;}
/* ---- bags left on the street: 0 a duffel, 1 a backpack ---- */
static float wrk(V p,float k){float a=1-fabsf(2*vn(mul(p,k))-1);return a*a;}
static V cr(const V*P,int n,float t){int i=(int)t;if(i>n-2)i=n-2;float u=t-i;V a=P[i>0?i-1:0],b=P[i],c=P[i+1],d=P[i+2<n?i+2:n-1];float u2=u*u,u3=u2*u;
 return add(add(mul(a,.5f*(-u3+2*u2-u)),mul(b,.5f*(3*u3-5*u2+2))),add(mul(c,.5f*(-3*u3+4*u2+u)),mul(d,.5f*(u3-u2))));}
static float web(V p,const V*P,int n,float r,V s){float g=1e9;int N=(n-1)*7;p=mulv(p,s);V a=mulv(P[0],s);for(int i=1;i<=N;i++){V b=mulv(cr(P,n,(float)i/7),s);g=fminf(g,cap(p,a,b,r,r));a=b;}return g*.42f;} /* flat webbing on a smooth line */
static H duffel(V p){H h={1e9,0};float b=len(v(p.x*.62f,p.y,p.z-6))-19;if(b>4)return (H){b,PACKM};
 V q=rz(p,.10f);float sag=.9f*vn(v(q.x*.16f,3,1)),x=fabsf(q.x);float R=6.9f-.0085f*q.x*q.x-sag*.8f;V c=v(q.x,q.y*.86f,(q.z-5.5f)*(q.z>5.5f?1.04f:1.1f));float r=hypotf(c.y,c.z),a=atan2f(c.z,c.y);
 float d=ext(r-R,x-13.6f,2.6f);d-=.55f*wrk(v(q.x*.9f,a*2.2f,2),.62f)*ss(13.5f,3,fabsf(x-6)+4)+.75f*wrk(v(q.x*.5f,a*5,5),.7f)*ss(8.5f,13,x)-.3f;d=fmaxf(d,-q.z+.1f);d-=.35f*expf(-(x-13.1f)*(x-13.1f)*3); /* piping at the ends */
 d-=.45f*expf(-(x-6)*(x-6)*.35f)*-1; U(d*.72f,PACKM);
 {float st=ext(fabsf(r-R-.35f)-.42f,fabsf(x-6)-1.05f,.2f);st=fmaxf(st,-q.z+.05f);U(st*.75f,STRAP);} /* two bands round it */
 {float z=ext(fabsf(r-R-.2f)-.4f,fabsf(q.y+.4f)-.55f,.15f);z=fmaxf(z,fmaxf(x-12.2f,4-q.z));U((z+.12f*(sinf(q.x*7)>0))*.7f,GUNM);U(bx(sub(q,v(-9.4f,.9f,12.1f)),v(1.5f,.5f,.35f),.15f),CHROME);}
 {V P[7]={v(-6,3.2f,11),v(-5.4f,3.8f,14.2f),v(-2.4f,4.3f,16.4f),v(1.2f,4.6f,16.2f),v(4.6f,4.4f,14.4f),v(6,3.6f,11),v(6,3.6f,11)};U(web(q,P,6,.5f,v(1,.55f,1)),STRAP);U(cap(q,v(-1.8f,4.35f,16.4f),v(1,4.6f,16.3f),.95f,.95f),GLOVE);}
 {V P[6]={v(-6,6.4f,9),v(-5.2f,8.6f,6.4f),v(-1.8f,9.6f,4.6f),v(2,9.5f,4.9f),v(5.2f,8.4f,6.8f),v(6,6.2f,9)};U(web(q,P,6,.5f,v(.8f,1,.8f)),STRAP);} /* the other handle has flopped over */
 {V P[7]={v(13,2.5f,6),v(17,4.5f,1.2f),v(16.4f,9.4f,.5f),v(10,12.6f,.5f),v(3,12.2f,.5f),v(-3,14.4f,.5f),v(-8,12.6f,.5f)};U(web(q,P,7,.85f,v(1,1,2.2f)),STRAP);U(bx(sub(q,v(3,12.2f,.8f)),v(1.1f,1.4f,.5f),.2f),CHROME);}
 {V z=sub(q,v(14.1f,0,5.4f));U(ext(hypotf(z.y,z.z)-3.6f,fabsf(z.x)-.35f,.2f)-.12f*wrk(z,.8f),HOOD);}
 return h;}
static H pack(V p){H h={1e9,0};float b=len(v(p.x,p.y,p.z*.7f-7))-15;if(b>4)return (H){b,PACKM};V c=rz(p,.82f);c=ry(c,.13f); /* it leans; x is out toward the viewer */
 V q=sub(c,v(0,0,10));float d=bx(q,v(4.6f-.10f*q.z,7.2f-.10f*fabsf(q.z),10),3);d-=.9f*wrk(add(q,v(3,9,1)),.24f)+.45f*wrk(q,.6f)-.6f;U(d*.72f,PACKM);
 {float l=bx(sub(q,v(.8f,0,8.8f)),v(5.2f,7.7f,2.6f),2);l=smin(l,bx(sub(q,v(5,0,5.6f)),v(.7f,6.4f,3.6f),.6f),1);l-=.55f*wrk(q,.35f)-.2f;U(l*.72f,HOOD);}
 {float k=bx(sub(q,v(5.2f,0,-3.8f)),v(2.2f,5,4.2f),1.4f);k-=.4f*wrk(q,.5f)-.1f;U(k*.75f,PACKM);U(bx(sub(q,v(6.2f,0,-.6f)),v(1.7f,5.2f,1.1f),.5f),HOOD);}
 for(int s=-1;s<2;s+=2){U(bx(sub(q,v(.6f,s*8.2f,-3.4f)),v(2.8f,1.7f,4),1.2f)-.2f*wrk(q,.6f),PACKM);U(bx(sub(q,v(6.1f,s*3.4f,4)),v(.35f,.7f,7),.2f),STRAP);U(bx(sub(q,v(6.6f,s*3.4f,1.6f)),v(.4f,1.05f,.95f),.15f),CHROME);}
 {V z=sub(q,v(-.3f,0,14.2f));float rr=hypotf(z.x,z.z);U((ext(rr-3+.12f*sinf(rr*7)*(fabsf(z.y)>8?1:0),fabsf(z.y)-9,.8f)-.25f*vn(mul(z,.9f)))*.85f,ROLL);for(int s=-1;s<2;s+=2)U(fmaxf(fabsf(rr-3.15f)-.32f,fabsf(z.y-s*4.6f)-.6f),STRAP);}
 {V P[5]={v(-3,8,4),v(-1,12,-3),v(3,13,-9.3f),v(8,11,-9.6f),v(11,6,-9.6f)};U(web(q,P,5,.85f,v(1,1,1.8f)),STRAP);}
 return h;}
/* ---- the guide: a tall thing in a wet robe, a hood, and two lenses with something lit behind them. f toward the viewer ---- */
static H guide(V w){H h={1e9,0};float b=bx(sub(w,v(0,0,36)),v(17,17,40),0);if(b>5)return (H){b,COAT};V p=W2F(w);
 V c=p;c.x-=.0016f*fmaxf(p.z-24,0)*fmaxf(p.z-24,0);float d=robe(c,47,6.2f,12.4f);d-=.5f*wrk(v(c.x*.5f,c.y*.5f,c.z*.12f),1)-.2f;{float a=atan2f(c.y,c.x);d=fmaxf(d,1.4f+1.7f*vn(v(a*4,1,0))-c.z);}
 float sh=ell(sub(c,v(-.2f,0,46)),v(6.2f,10.2f,6));sh-=.6f*wrk(c,.3f)-.2f;d=smin(d,sh*.8f,3);
 for(int q=-1;q<2;q+=2){float ar=smin(cap(c,v(.4f,q*8.6f,45),v(4.6f,q*10.2f,33.5f),3.6f,3.7f),cap(c,v(4.6f,q*10.2f,33.5f),v(10.4f,q*2.7f,30.5f),3.7f,3.5f),1.6f);ar-=.55f*wrk(v(c.x+c.z*.3f,c.y,c.z),.42f)-.2f;d=smin(d,ar*.8f,1.6f);
  float dr=cap(c,v(9.6f,q*3.4f,29.5f),v(9.2f,q*4.6f,19+.8f*q),2.6f,1.1f);dr-=.5f*wrk(c,.5f);d=smin(d,dr*.75f,1.4f);} /* sleeves hang past the hands */
 U(d*.86f,COAT);
 U(fmaxf(fabsf(hypotf(c.x*1.06f,c.y*.9f)-8.0f)-.55f,fabsf(c.z-27.5f)-1.1f)*.7f,STRAP);U(web(c,(V[4]){v(8.4f,1.8f,27),v(9.6f,2.4f,20),v(9.4f,2.1f,14),v(10,2.9f,9)},4,.6f,v(.7f,1,1)),STRAP);
 for(int i=0;i<4;i++)U(len(sub(c,v(12.4f+.3f*(i%2),(i-1.5f)*1.35f,29.6f)))-.95f,GLOVE);
 {V q=sub(c,v(12.6f,0,25));float r=hypotf(q.y,q.z),a=atan2f(q.z,q.y);U(ext(fabsf(r-2.5f)-.42f,fabsf(q.x)-.35f,.15f),BRONZE);U(ext(fabsf(sinf(a*1+r*1.7f))*.5f+(r>2.2f?1:0)-.16f,fabsf(q.x)-.25f,.1f)*.5f,BRONZE);} /* the spiral it carries */
 {V o=v(2.6f,0,55.6f);V q=sub(c,o);q=ry(q,-.20f);U(ell(q,v(4.7f,4.2f,5.5f)),MASK);for(int s=-1;s<2;s+=2){V e=v(3.95f,s*1.95f,.8f),z=sub(q,e);z=rz(z,s*.34f);float r=hypotf(z.y,z.z);U(ext(fabsf(r-1.72f)-.34f,fabsf(z.x-.35f)-.75f,.2f),GUNM);U(fmaxf(len(sub(z,v(-.5f,0,0)))-2.0f,r-1.45f),LENS);}
  float sn=cap(q,v(3.4f,0,-1.8f),v(5.6f,0,-3.6f),2.2f,1.7f);U(sn,MASK);{V z=sub(q,v(6.4f,0,-4.4f));z=ry(z,.7f);float r=hypotf(z.y,z.z);U(ext(r-2+.1f*(sinf(z.x*7)>.2f?1:0),fabsf(z.x-1)-1.7f,.3f),GUNM);U(ext(r-1.4f,fabsf(z.x-2.8f)-.2f,.1f),STRAP);}
  V k=sub(q,v(-1.2f,0,1.2f));float ho=ell(k,v(6.7f,6.5f,8.4f)),in=ell(sub(k,v(1.9f,0,-.7f)),v(6.9f,5.2f,6.9f));ho=smax(ho,-in,.7f);ho=fmaxf(ho,q.x-4.8f+.10f*q.z*q.z*.22f);ho=smin(ho,cap(q,v(-4.6f,0,5.4f),v(-7.6f,0,9.4f),2.8f,.7f),2.4f);ho-=.5f*wrk(v(q.x*.8f+q.z*.3f,q.y,q.z*.6f),.5f)-.2f;
  V m=sub(c,v(.8f,0,49.4f));float ring=hypotf(hypotf(m.x*.9f,m.y*.72f)-5.4f,m.z*1.05f+m.x*.2f)-2.5f;ring-=.8f*wrk(v(atan2f(m.y,m.x)*3,m.z*.4f,2),1)-.25f;ho=smin(ho,ring,1.7f);U(ho*.75f,HOOD);}
 return h;}
/* ---- the supply crate: a slatted box with an ammo can and a rolled blanket, lid on or lid off ---- */
static H crate(V p){H h={1e9,0};float b=bx(sub(p,v(2,4,14)),v(27,25,18),0);if(b>5)return (H){b,PLANK};
 float X_=17,Y_=11.5f,Z=16;V q=sub(p,v(0,0,Z/2+1.2f));float body=bx(q,v(X_,Y_,Z/2),.4f);
 if(OPEN)body=fmaxf(body,-bx(sub(p,v(0,0,14)),v(X_-1.5f,Y_-1.5f,10),.2f));
 float gap=fabsf(fmodf(q.z+40,5.3f)-2.65f)-.28f;body=fmaxf(body,-fmaxf(gap,-(body+.75f)));U(body*.8f,PLANK);
 for(int i=-1;i<2;i++){float px=i*(X_-1.9f);U(bx(sub(v(q.x,fabsf(q.y),q.z),v(px,Y_+.5f,0)),v(1.7f,.75f,Z/2+.1f),.25f),BEAM);}
 U(bx(sub(v(fabsf(q.x),fabsf(q.y),q.z),v(X_+.5f,Y_-1.6f,0)),v(.75f,1.7f,Z/2+.1f),.25f),BEAM);
 U(bx(sub(v(p.x,fabsf(p.y),p.z),v(0,7,.7f)),v(X_-1,1.6f,.8f),.2f),BEAM);
 U(cap(v(fabsf(q.x),q.y,q.z),v(X_+1.6f,-3.6f,2),v(X_+2.2f,0,.2f),.55f,.55f),STRAP);U(cap(v(fabsf(q.x),q.y,q.z),v(X_+1.6f,3.6f,2),v(X_+2.2f,0,.2f),.55f,.55f),STRAP);
 if(!OPEN){float lid=bx(sub(p,v(0,0,18.6f)),v(X_+1.3f,Y_+1.4f,1.1f),.35f);float g2=fabsf(fmodf(p.y+43,6.5f)-3.25f)-.2f;lid=fmaxf(lid,-fmaxf(g2,-(lid+.6f)));U(lid*.85f,PLANK);U(bx(sub(v(fabsf(p.x),p.y,p.z),v(10.5f,0,20)),v(1.5f,Y_+1.2f,.6f),.2f),BEAM);
  V a=rz(sub(p,v(-8,-1,23.6f)),.22f);U(bx(a,v(6.6f,3.6f,3.9f),.5f),PACKM);U(bx(sub(a,v(0,0,3.6f)),v(7,4,.8f),.3f),PACKM);U(cap(a,v(-2.6f,0,5.2f),v(2.6f,0,5.2f),.45f,.45f),GUNM);U(bx(sub(a,v(0,3.7f,-.4f)),v(4.2f,.16f,1.0f),.05f),CREAM);U(bx(sub(a,v(6.7f,0,.6f)),v(.5f,1.1f,1.9f),.2f),GUNM);
  V m=rz(sub(p,v(8.6f,.5f,23.1f)),-.35f);float rr=hypotf(m.x,m.z),roll=ext(rr-3.1f+.16f*sinf(rr*7),fabsf(m.y)-8.2f,.7f);roll-=.25f*wrk(m,.5f)-.1f;U(roll*.8f,ROLL);U(ext(fabsf(rr-3.25f)-.25f,fabsf(fabsf(m.y)-4.6f)-.6f,.1f),STRAP);}
 else{V l=sub(p,v(1,Y_+7.2f,9.2f));l=rx(l,-.42f);float lid=bx(l,v(X_+1.3f,1.0f,Y_-1.2f),.3f);U(lid*.85f,PLANK);U(bx(sub(v(fabsf(l.x),l.y,l.z),v(10.5f,1.3f,0)),v(1.5f,.6f,Y_-1.4f),.2f),BEAM);
  float st=fabsf(p.x)<X_-1.6f&&fabsf(p.y)<Y_-1.6f?p.z-6.5f-1.6f*vn(v(p.x*.35f,p.y*.35f,1))-1.2f*wrk(p,.45f):3;U(fmaxf(st*.6f,bx(sub(p,v(0,0,6)),v(X_-1.4f,Y_-1.4f,5),.1f)),CREAM);}
 U(bx(sub(p,v(0,Y_+.75f+(0),9)),v(5.6f,.35f,3.2f),.05f),CREAM);
 return h;}
/* ---- your own trunk: a painted canal-boat chest, bound in iron, shut with a Troy horseshoe ---- */
static H trunk(V p){H h={1e9,0};float b=bx(sub(p,v(0,2,13)),v(27,18,15),0);if(b>5)return (H){b,PLANK};const float X_=19,Y_=11.5f,Z=12.5f;V q=sub(p,v(0,0,1.6f+Z/2));
 float body=bx(q,v(X_,Y_,Z/2),.5f);float g=fabsf(fmodf(q.z+40+2.1f,4.2f)-2.1f)-.18f;body=fmaxf(body,-fmaxf(g,-(body+.55f)));U(body*.8f,PLANK);
 V l=sub(p,v(0,0,1.6f+Z+.5f));float a=atan2f(l.z*1.45f,l.y),rr=hypotf(l.y,l.z*1.45f);float lid=fmaxf(fmaxf((rr-Y_-.5f)*.7f,fabsf(l.x)-X_-.4f),-l.z);float g2=fabsf(fmodf(a+6.2832f,.4488f)-.2244f)*Y_-.16f;lid=fmaxf(lid,-fmaxf(g2,-(lid+.5f)));U(lid*.75f,PLANK);
 for(int i=-1;i<2;i++){float px=i*(X_-3.4f),w=i?1.35f:1.7f;if(!i){continue;}
  U(bx(sub(q,v(px,0,0)),v(w,Y_+.55f,Z/2+.1f),.2f),GUNM);U(fmaxf(fmaxf((rr-Y_-1.15f)*.7f,fabsf(l.x-px)-w),-l.z)*.8f,GUNM);
  for(int k=0;k<4;k++){U(len(v(q.x-px,q.y-Y_-.6f,q.z+4.4f-k*3.0f))-.55f,BRONZE);float t=.35f+k*.52f;U(len(v(l.x-px,l.y-cosf(t)*(Y_+1.15f),l.z-sinf(t)*(Y_+1.15f)/1.45f))-.55f,BRONZE);}}
 U(bx(sub(p,v(0,0,1.6f+Z)),v(X_+.55f,Y_+.6f,.75f),.2f),GUNM); /* the lip */
 U(bx(sub(v(fabsf(q.x),fabsf(q.y),fabsf(q.z)),v(X_-.6f,Y_-.6f,Z/2-.8f)),v(1.45f,1.45f,1.25f),.4f),BRONZE);
 {V s=sub(p,v(0,Y_+1.0f,10.6f));float x=s.x*1.12f,z=s.z,rad=hypotf(x,z),an=fabsf(atan2f(x,z+.0001f));float shoe=an>.62f?fabsf(rad-3.7f)-1.05f:hypotf(fabsf(x)-3.7f*sinf(.62f),z-3.7f*cosf(.62f))-1.05f;shoe=ext(shoe,fabsf(s.y)-.62f,.25f);shoe=fmaxf(shoe,-fmaxf(fabsf(rad-3.7f)-.22f,-(s.y-.25f)));U(shoe*.8f,CHROME);
  U(bx(sub(p,v(0,Y_+.9f,6.0f)),v(2.1f,1.1f,2.0f),.5f),BRONZE);U(fmaxf(fabsf(hypotf(s.x,p.z-8.0f)-1.5f)-.38f,fabsf(p.y-Y_-.9f)-.4f),GUNM);U(ext(len(v(s.x,0,p.z-6.2f))-.5f,fabsf(p.y-Y_-1.9f)-.25f,.05f),DARK);} /* horseshoe and lock */
 {V e=v(fabsf(p.x),p.y,p.z);V P[4]={v(X_+.8f,-4.5f,11),v(X_+3.6f,-2.4f,7.2f),v(X_+3.6f,2.4f,7.2f),v(X_+.8f,4.5f,11)};float ro=web(e,P,4,.85f,v(1,1,1));ro-=.16f*sinf((e.y+e.z)*5);U(ro*.8f,ROLL);U(len(sub(e,v(X_+.8f,-4.5f,11)))-1.3f,GUNM);U(len(sub(e,v(X_+.8f,4.5f,11)))-1.3f,GUNM);}
 U(bx(sub(v(fabsf(p.x),fabsf(p.y),p.z),v(X_-4,Y_-2.6f,.8f)),v(2.4f,1.9f,.9f),.3f),BEAM);
 U(bx(sub(p,v(10.4f,Y_+.35f,8.4f)),v(2.9f,.35f,1.7f),.1f),CREAM);
 return h;}
static H flt(V p);static float LIFT(void){return VAR==10?46:VAR==11?31:VAR==12?19:VAR==13?16:VAR==14?40:VAR==15?22:0;}
static H small(V p);static H map(V p){if(VAR>=20)return small(p);if(VAR>=10)return flt(p);if(SC<0)return VAR==4?trunk(p):VAR==2?guide(p):VAR==3?crate(p):VAR?pack(p):duffel(p);switch(SC){case 0:return car(p);case 1:return trolley(p);case 2:return fire(p);case 3:return sticks(p);case 4:return statue(p);case 6:return tower(p);default:return guard(p);}}

enum{EARTH=80,GRASSM,BRICKM,ROOTM,RUSTM,SILL,VOIDM,TARM};


static float shellb(V p,V b,float t,float r){float o=bx(p,b,r);return fmaxf(o,-bx(sub(p,v(0,0,t*2+2)),v(b.x-t,b.y-t,b.z+2),.1f));}
static H carry(V p){H h={1e9,0};float bb=len(sub(p,v(0,0,7)))-21;if(bb>4)return (H){bb,TAN};float w=.5f*(fb(mul(p,.35f),2)-.5f);
 if(VAR==30){ // a cardboard box, taped, then not
  float X_=10.5f,Y_=8,Z_=6.2f;p=rz(p,.12f);float d=OPEN?shellb(sub(p,v(0,0,Z_)),v(X_,Y_,Z_),.5f,.1f):bx(sub(p,v(0,0,Z_)),v(X_,Y_,Z_),.35f);U((d+w*.35f)*.8f,PLANK);
  if(!OPEN){U(bx(sub(p,v(0,0,Z_*2+.05f)),v(1.5f,Y_+.12f,.16f),.05f),SILL);U(bx(sub(p,v(0,Y_+.05f,Z_*2-1.9f)),v(1.5f,.16f,2),.05f),SILL);U(bx(sub(p,v(4.6f,Y_+.1f,5.4f)),v(3,.12f,2),.02f),CREAM);}
  else {for(int s=-1;s<2;s+=2){V q=sub(p,v(s*X_,0,Z_*2));q=ry(q,s*(s>0?.62f:.9f));U(bx(sub(q,v(s*3.6f,0,0)),v(3.7f,Y_-.3f,.22f),.05f)+w*.3f,PLANK);V r=sub(p,v(0,s*Y_,Z_*2));r=rx(r,-s*(s>0?.95f:.5f));U(bx(sub(r,v(0,s*3.4f,0)),v(X_-.4f,3.5f,.22f),.05f)+w*.3f,PLANK);}U(bx(sub(p,v(0,0,1)),v(X_-.6f,Y_-.6f,.3f),0),VOIDM);U(ell(sub(p,v(-3,1,1.6f)),v(3.4f,2.6f,1.2f))+w,CREAM);}return h;}
 if(VAR==31){ // a toolbox
  float X_=11.5f,Y_=5.4f;float d=OPEN?shellb(sub(p,v(0,0,4)),v(X_,Y_,4),.5f,.3f):bx(sub(p,v(0,0,4)),v(X_,Y_,4),.5f);U((d+w*.4f)*.85f,PAINT);
  if(!OPEN){V q=sub(p,v(0,0,8.1f));float l=fmaxf(bx(q,v(X_+.3f,Y_+.3f,3.2f),.4f),(fabsf(q.y)*.62f+q.z-2.8f)*.85f);U((l+w*.3f)*.9f,PAINT);U(cap(v(fabsf(p.x),p.y,p.z),v(3.6f,0,10.4f),v(3.2f,0,12.6f),.45f,.45f),CHROME);U(cap(p,v(-3.2f,0,12.6f),v(3.2f,0,12.6f),.75f,.75f),STRAP);}
  else {V q=sub(p,v(0,-Y_,8));q=rx(q,1.15f);U(bx(sub(q,v(0,-2.6f,1.2f)),v(X_+.2f,3,.4f),.2f),PAINT);U(bx(sub(q,v(0,-5.4f,.2f)),v(X_+.2f,.4f,1.4f),.2f),PAINT);U(shellb(sub(p,v(0,3.2f,8.6f)),v(X_-1,2.2f,1),.35f,.1f),PAINT);U(bx(sub(p,v(0,0,1)),v(X_-.7f,Y_-.7f,.3f),0),VOIDM);U(cap(p,v(-7,3,9.2f),v(1,3.6f,9.1f),.4f,.55f),CHROME);}
  U(bx(v(fabsf(p.x)-7,p.y-Y_-.35f,p.z-7.4f),v(1,.35f,1.5f),.2f),CHROME);return h;}
 if(VAR==32){ // a suitcase
  float X_=12,Y_=8;if(!OPEN){float d=bx(sub(p,v(0,0,3.8f)),v(X_,Y_,3.7f),1.3f);U((d+w*.5f)*.85f,STRAP);U(bx(sub(p,v(0,0,3.9f)),v(X_+.12f,Y_+.12f,.28f),.1f),HUB);for(int s=-1;s<2;s+=2)U(bx(sub(p,v(s*6.6f,0,3.8f)),v(1,Y_+.25f,4),.3f),BAG);U(cap(v(fabsf(p.x),p.y,p.z),v(2.4f,Y_,4),v(2.2f,Y_+1.7f,4),.4f,.4f),CHROME);U(cap(p,v(-2.2f,Y_+1.7f,4),v(2.2f,Y_+1.7f,4),.6f,.6f),STRAP);U(bx(v(fabsf(p.x)-X_+1,fabsf(p.y)-Y_+1,fabsf(p.z-3.8f)-2.8f),v(1.3f,1.3f,1.1f),.5f),HUB);}
  else {U((shellb(sub(p,v(0,1,1.9f)),v(X_,Y_,1.9f),.5f,.4f)+w*.3f)*.85f,STRAP);V q=sub(p,v(0,-7,3.6f));q=rx(q,1.05f);U((shellb(sub(v(q.x,q.y,-q.z),v(0,-Y_,0)),v(X_,Y_,1.7f),.5f,.4f)+w*.3f)*.85f,STRAP);U(bx(sub(p,v(0,1,.9f)),v(X_-.6f,Y_-.6f,.35f),0),HOOD);U(ell(sub(p,v(5,4,1.8f)),v(4.6f,3.4f,1.3f))+w*1.4f,COAT);U(ell(sub(p,v(11,11,.9f)),v(4.4f,2.2f,1.1f))+w*1.4f,ROLL);}return h;}
 if(VAR==33){ // a milk crate
  float X_=8,Y_=8,Z_=5.6f;V q=sub(p,v(0,0,Z_));float d=shellb(q,v(X_,Y_,Z_),.55f,.2f);float gx=fabsf(p.x-2.6f*roundf(cl(p.x/2.6f,-2,2))),gy=fabsf(p.y-2.6f*roundf(cl(p.y/2.6f,-2,2))),gz=fabsf(q.z-2.9f*roundf(cl(q.z/2.9f,-1,1)));float hs1=fmaxf(gx-.85f,gz-.95f),hs2=fmaxf(gy-.85f,gz-.95f);if(fabsf(p.y)>Y_-1.2f)d=fmaxf(d,-hs1);if(fabsf(p.x)>X_-1.2f)d=fmaxf(d,-hs2);U(d*.8f,PAINT);
  if(!OPEN){for(int i=0;i<4;i++){V o=v(i&1?3.4f:-3.4f,i&2?3.4f:-3.4f,1);V r=sub(p,o);float a=hypotf(r.x,r.y);if(i==1){U(bx(sub(r,v(0,0,6)),v(2.7f,2.4f,5.6f),.3f)+w*.3f,PLANK);U(bx(sub(r,v(0,.1f,6)),v(2.2f,2.45f,3),.1f),CREAM);}else if(i==2){U(fmaxf(a-2.6f,fabsf(r.z-6)-5.6f),HUB);U(fmaxf(a-2.75f,fabsf(r.z-6)-3),RED);}else{U(fmaxf(a-2.2f,fabsf(r.z-4.6f)-4.4f),GLASS);U(cap(r,v(0,0,9),v(0,0,13),1.6f,.8f),GLASS);U(fmaxf(a-1,fabsf(r.z-13.6f)-.7f),HUB);}}}else U(cap(p,v(-3,-2,1.6f),v(3,3,1.4f),1.4f,1.4f),GLASS);return h;}
 if(VAR==34){ // a burlap sack, tied, then slumped
  if(!OPEN){float r=hypotf(p.x,p.y),a=atan2f(p.y,p.x);float d=ell(sub(p,v(0,0,5.6f)),v(8.4f,7.2f,7));d=smin(d,cap(p,v(0,0,9),v(.6f,0,13.2f),3.4f,1.5f),2.4f);d+=.35f*sinf(a*7+p.z*.4f)*ss(4,11,p.z)+w*1.3f;d=fmaxf(d,-p.z);U(d*.7f,BAG);float t=smin(cap(p,v(.6f,0,13),v(1.8f,1,17),1.3f,2.7f),cap(p,v(.6f,0,13),v(-1,-1,16.6f),1.3f,2.5f),1)+.4f*sinf(a*6+r);U(t*.65f,BAG);U(fmaxf(fabsf(hypotf(p.x-.6f,p.y)-1.7f)-.42f,fabsf(p.z-13.2f)-.55f),STRAP);}
  else {float r=hypotf(p.x,p.y*1.15f),a=atan2f(p.y,p.x);float d=ell(sub(p,v(0,0,1.6f)),v(10.2f,8.4f,3.6f));d+=.5f*sinf(a*6+r*.7f)+w*2;d=smax(d,-ell(sub(p,v(2.4f,2,5)),v(5,4.2f,3.4f)),.8f);d=fmaxf(d,-p.z);U(d*.65f,BAG);U(ell(sub(p,v(2.4f,2,1.9f)),v(4.4f,3.6f,.9f)),VOIDM);}return h;}
 if(VAR==35){ // a lunch pail and a flask
  float d=OPEN?shellb(sub(p,v(0,0,3.6f)),v(7,4.4f,3.6f),.4f,.4f):bx(sub(p,v(0,0,3.6f)),v(7,4.4f,3.6f),.5f);U((d+w*.3f)*.85f,PAINT);
  if(!OPEN){V q=sub(p,v(0,0,7));float r=hypotf(q.y,q.z);U((fmaxf(fmaxf(r-4.6f,fabsf(q.x)-7.2f),-q.z)+w*.3f)*.9f,PAINT);U(cap(v(fabsf(p.x),p.y,p.z),v(2.6f,0,11.2f),v(2.2f,0,13.2f),.38f,.38f),CHROME);U(cap(p,v(-2.2f,0,13.2f),v(2.2f,0,13.2f),.6f,.6f),STRAP);U(bx(v(fabsf(p.x)-4,p.y-4.7f,p.z-6.8f),v(.8f,.3f,1.2f),.15f),CHROME);V r2=sub(p,v(10.6f,1,0));U(fmaxf(hypotf(r2.x,r2.y)-2,fabsf(r2.z-4.6f)-4.6f),RED);U(fmaxf(hypotf(r2.x,r2.y)-1.7f,fabsf(r2.z-10.2f)-1.3f),HUB);}
  else {V q=sub(p,v(0,-4.6f,7));q=rx(q,1.6f);float r=hypotf(q.y+4.4f,q.z);U(fmaxf(fmaxf(fabsf(r-4.4f)-.25f,fabsf(q.x)-7),-q.z)*.8f,PAINT);U(bx(sub(p,v(0,0,.8f)),v(6.6f,4,.3f),0),VOIDM);V z=sub(p,v(9,7,1.9f));z=rz(z,.7f);U(fmaxf(hypotf(z.y,z.z)-2,fabsf(z.x)-4.6f),RED);}return h;}
 if(VAR==36){ // an ammo can
  float X_=7.2f,Y_=4.2f,Z_=5.6f;float d=OPEN?shellb(sub(p,v(0,0,Z_)),v(X_,Y_,Z_),.4f,.2f):bx(sub(p,v(0,0,Z_)),v(X_,Y_,Z_),.3f);d-=.22f*ss(.5f,.1f,fabsf(fabsf(p.z-Z_)-2.6f));U((d+w*.25f)*.85f,PACKM);if(!OPEN){U(bx(sub(p,v(0,0,Z_*2+.5f)),v(X_+.3f,Y_+.3f,.8f),.3f),PACKM);U(cap(v(fabsf(p.x),p.y,p.z),v(4.4f,0,12.2f),v(3.6f,0,14),.34f,.34f),CHROME);U(cap(p,v(-3.6f,0,14),v(3.6f,0,14),.45f,.45f),CHROME);U(bx(sub(p,v(X_+.5f,0,9.6f)),v(.4f,1.5f,2.2f),.2f),HUB);}else{V q=sub(p,v(-X_,0,Z_*2));q=ry(q,-1.9f);U(bx(sub(q,v(X_,0,.4f)),v(X_+.3f,Y_+.3f,.6f),.2f),PACKM);U(bx(sub(p,v(0,0,1)),v(X_-.5f,Y_-.5f,.3f),0),VOIDM);}U(bx(sub(p,v(0,Y_+.05f,6)),v(3.6f,.1f,1.3f),0),CREAM);return h;}
 if(VAR==37){ // a cooler
  float X_=10.5f,Y_=6.6f;float d=OPEN?shellb(sub(p,v(0,0,4.8f)),v(X_,Y_,4.8f),1.1f,.9f):bx(sub(p,v(0,0,4.8f)),v(X_,Y_,4.8f),1.1f);U((d+w*.3f)*.85f,PAINT);U(bx(sub(p,v(0,0,9)),v(X_+.25f,Y_+.25f,.55f),.3f)>0&&OPEN?fmaxf(bx(sub(p,v(0,0,9.3f)),v(X_+.25f,Y_+.25f,.5f),.3f),-bx(sub(p,v(0,0,9)),v(X_-1.1f,Y_-1.1f,3),.3f)):1e9f,CREAM);if(!OPEN){U(bx(sub(p,v(0,0,10.9f)),v(X_+.3f,Y_+.3f,1.7f),1),CREAM);U(cap(v(fabsf(p.x),fabsf(p.y),p.z),v(X_+.6f,4,8),v(X_+.8f,4,13.2f),.45f,.45f),CHROME);U(cap(v(fabsf(p.x),p.y,p.z),v(X_+.8f,-4,13.2f),v(X_+.8f,4,13.2f),.45f,.45f)+99,CHROME);}else{V q=sub(p,v(2,11.5f,0));q=rz(q,.3f);q=rx(q,.25f);U(bx(sub(q,v(0,0,1.4f)),v(X_+.3f,Y_+.3f,1.2f),1),CREAM);U(bx(sub(p,v(0,0,1.6f)),v(X_-1.3f,Y_-1.3f,.3f),0),VOIDM);}return h;}
 if(VAR==38){ // planks, snapped
  for(int i=0;i<3;i++){V q=sub(p,v(-1+i*1.4f,(i-1)*3.2f,1+i*1.5f));q=rz(q,.3f+i*1.05f);q=ry(q,i==1?.10f:-.04f);float e=(10.5f-i*1.4f)+1.6f*fb(v(q.y*1.7f,i*3.f,q.x>0),3);U(bx(q,v(e,1.75f,.6f),.12f)*.8f,PLANK);for(int s=-1;s<2;s+=2)U(cap(q,v(s*7,.4f,.3f),v(s*7.1f,.5f,1.7f),.2f,.16f),RUSTM);}return h;}
 if(VAR==39){ // a wad of cloth
  float a=atan2f(p.y,p.x),r=hypotf(p.x,p.y*1.2f);float d=ell(sub(p,v(0,0,1.4f)),v(9.6f,7.4f,3.4f));d+=.9f*sinf(a*5+r*.8f)*ss(1,6,r)*.6f+.5f*sinf(p.x*.9f+p.y*1.3f)+w*2;d=fmaxf(d,-p.z);U(d*.6f,BAG);V q=sub(p,v(5,4,3.4f));q=rz(q,.6f);U((bx(q,v(4.6f,3.2f,1),.8f)+.4f*sinf(q.x*1.6f)+w)*.7f,COAT);return h;}
 return h;}
static float gbx(V p,V c,V b,float a,float t,float r){V q=sub(p,c);q=rz(q,a);q=rx(q,t);return bx(q,b,r);}
static H small(V p){H h={1e9,0};if(VAR>=30)return carry(p);
 if(VAR==20){ // a stump, broken off, hollow on the near side
  float b=len(sub(p,v(0,0,12)))-27;if(b>4)return (H){b,LOG};float a=atan2f(p.y,p.x),r=hypotf(p.x,p.y),z=p.z;float fl=.9f*sinf(a*7+1.3f*sinf(a*3+1))+.7f*sinf(a*13+z*.12f);float R0=9.6f+7.5f*expf(-fmaxf(z,0)*.36f)*(.72f+.45f*sinf(a*5+.6f))+fl*.55f-.03f*z;
  float d=(r-R0)*.62f;float top=20+5.5f*vn(v(p.x*.42f+9,p.y*.42f,2))+7.f*powf(vn(v(p.x*1.1f,p.y*1.1f,5)),2.2f)*ss(3,9,r)-4.5f*ss(6,0,r);d=smax(d,(z-top)*.55f,.5f);d=fmaxf(d,-(z+.4f));d-=.38f*(fb(v(cosf(a)*8,sinf(a)*8,z*.17f),3)-.5f);
  V q=v(p.x*.7071f+p.y*.7071f,-p.x*.7071f+p.y*.7071f,z);for(int s=0;s<1;s++){V e=v(q.x-9.5f,q.y-.4f,q.z-8.2f);float ho=ell(rx(e,.12f),v(8.2f,4.4f+.5f*sinf(z),7.6f));ho+=.5f*(vn(mul(p,.8f))-.5f);d=smax(d,-ho,.9f);}
  U(d,(z>top-1.3f&&r<R0-1.6f)?CUT:LOG);U(fmaxf(ell(sub(p,v(1,1,6)),v(6,6,7)),0)+.2f,VOIDM);
  for(int i=0;i<7;i++){float g=i*.9f+.35f;V o=v(cosf(g)*10.5f,sinf(g)*10.5f,2.4f),e=v(cosf(g+.2f)*(17+3*hs(i,1,1)),sinf(g+.2f)*(17+3*hs(i,1,1)),-.6f);U(smin(cap(p,o,e,2.6f,.7f),d+1.f,1.2f)*.9f,LOG);}
  for(int i=0;i<5;i++){float g=2.2f+i*.23f,zz=5+i*2.7f;V c=v(cosf(g)*(10.6f),sinf(g)*10.6f,zz);U(ell(sub(p,c),v(3.1f,3.1f,.9f)),SILL);} // bracket fungus
  U(ell(sub(p,v(-6,9,.4f)),v(7,4,1.5f))+.5f*(vn(mul(p,1.1f))-.5f),GRASSM);U(ell(sub(p,v(10,-8,.2f)),v(5,5,1.3f))+.5f*(vn(mul(p,1.1f))-.5f),GRASSM);return h;}
 if(VAR==21){ // sandbags: sagging, wet along the bottom, one split open
  if(OPEN)p=v(p.y,-p.x,p.z);float b=bx(sub(p,v(0,0,13)),v(27,11,15),0);if(b>4)return (H){b,BAG};float d=1e9;
  for(int r=0;r<4;r++){int n=r<3?3:2;float zc=3.4f+r*6.1f-r*r*.12f;for(int row=0;row<(r<2?2:1);row++)for(int i=0;i<n;i++){float u=(i-(n-1)*.5f)*15.4f+(r&1?3.4f:-2.2f)*(n==2?.6f:1)+2.2f*(hs(i,r,7+SEED)-.5f),w=r<2?(row?-4.3f:4.3f):1.6f*(hs(i,r,4)-.5f);V q=sub(p,v(u,w,zc+.7f*(hs(i,r,2+SEED)-.5f)));q=rz(q,.26f*(hs(i,r,row+11)-.5f));q=ry(q,.16f*(hs(i,row,r+5)-.5f));q.z+=.035f*q.x*q.x*.32f-.3f;
   float e=bx(q,v(8.3f,5.2f,3.5f),3.2f);e+=.55f*(fb(v(q.x*.32f+i*9,q.y*.32f+r*5,q.z*.5f),3)-.5f);float cr=fabsf(sinf(q.x*.9f+q.y*.6f+i*2+r));e-=.16f*cr*ss(4,8,fabsf(q.x));float tie=cap(q,v(7.7f,0,.2f),v(10.2f,.5f*(hs(i,r,3)-.5f)*4,.9f),1.9f,1.1f);e=smin(e,tie,1.1f);if(e<d)d=e;}}
  U(d*.82f,BAG);U(ell(sub(p,v(9,9.6f,0)),v(9,4.5f,1.7f))+.3f*(vn(p)-.5f),EARTH);return h;}
 if(VAR==25){ // a footlocker: pressed steel, dented, somebody's name painted over
  float b=bx(sub(p,v(0,0,9)),v(23,14,12),0);if(b>4)return (H){b,PAINT};const float X_=18.5f,Y_=10.5f;float dn=.5f*(fb(mul(p,.16f),2)-.5f)+.12f*(vn(mul(p,.9f))-.5f);
  float rib=.35f*ss(.8f,.1f,fabsf(fabsf(p.z-6.2f)-2.1f));float body=bx(sub(p,v(0,0,6.4f)),v(X_,Y_,6),.9f)+dn-rib*(fabsf(p.x)<X_-2?1:0);U(body*.85f,PAINT);
  float lid=bx(sub(p,v(.3f,0,15.1f)),v(X_+.7f,Y_+.7f,2.1f),1.1f)+dn*.8f+.25f*ss(9,0,hypotf(p.x-6,p.y+2));U(lid*.85f,PAINT);
  U(bx(v(fabsf(p.x)-X_+.4f,fabsf(p.y)-Y_+.4f,fabsf(p.z-6.6f)-5.2f),v(1.5f,1.5f,1.4f),.5f),HUB);U(bx(v(fabsf(p.x)-X_-.1f,fabsf(p.y)-Y_-.1f,p.z-16),v(1.6f,1.6f,1.5f),.6f),HUB);
  for(int s=-1;s<2;s+=2){V q=v(fabsf(p.x)-10.5f,s*p.y-Y_-.7f,p.z-13);U(bx(q,v(1.5f,.5f,2.7f),.3f),HUB);U(cyly(sub(q,v(0,.4f,-.8f)),.75f,.6f,.2f),CHROME);
   V hh=v(s*p.x-X_-1.1f,p.y,p.z-8.4f);U(fminf(cap(v(hh.x,fabsf(hh.y),hh.z),v(0,4.2f,1),v(1.3f,3.6f,-1.6f),.5f,.5f),cap(hh,v(1.3f,-3.6f,-1.6f),v(1.3f,3.6f,-1.6f),.7f,.7f)),STRAP);}
  U(bx(sub(p,v(0,Y_+.9f,12.6f)),v(2.2f,.6f,2.4f),.3f),HUB);U(bx(sub(p,v(0,Y_+1.6f,9.4f)),v(1.6f,.7f,1.9f),.4f),CHROME);
  U(bx(sub(p,v(2,-Y_+4,18)),v(7,4,.7f),.6f)+.3f*(vn(mul(p,.7f))-.5f),COAT);return h;}
 if(VAR==26){ // a steel cabinet off a workshop wall
  float b=bx(sub(p,v(0,0,11)),v(18,13,14),0);if(b>4)return (H){b,PAINT};float dn=.6f*(fb(mul(p,.15f),2)-.5f);float body=bx(sub(p,v(0,0,10.6f)),v(13,9,10.4f),.6f)+dn;body=fmaxf(body,-bx(sub(p,v(.2f,9.2f,10.6f)),v(.22f,.6f,9),0));body=fmaxf(body,-bx(sub(p,v(0,9.2f,2.2f)),v(12,.5f,.2f),0));for(int i=0;i<3;i++)body=fmaxf(body,-bx(v(fabsf(p.x)-6.4f,p.y-9.1f,p.z-16.4f+i*1.3f),v(3.4f,.5f,.24f),0));U(body*.85f,PAINT);U(bx(sub(p,v(.4f,.3f,21.6f)),v(13.7f,9.7f,.8f),.4f)+dn*.6f,PAINT);
  U(bx(v(fabsf(p.x-.2f)-1.3f,p.y-9.6f,p.z-10.8f),v(.45f,.7f,1.7f),.25f),CHROME);V q=sub(p,v(13.2f,2,5));U(bx(q,v(.25f,4,3.6f),.1f)+.4f*(vn(mul(p,.6f))-.5f),RUSTM);U(ell(sub(p,v(-4,-2,22.6f)),v(4,3,.8f)),EARTH);return h;}
 // scrap, three heaps of it
 {float b=len(sub(p,v(0,0,4)))-17;if(b>4)return (H){b,RUSTM};int k=VAR-22;float w=.5f*(fb(mul(p,.4f),2)-.5f);
  {V q=rz(sub(p,v(-1,1,1.6f)),.5f+k*.9f);q.z-=.012f*q.x*q.x*(k==1?-.6f:1)+.05f*q.y;U(fmaxf(bx(q,v(10.5f,7,.32f),.1f)+w*.4f,-(len(sub(q,v(6,-5,0)))-2.6f))*.7f,k==2?SILL:RUSTM);}
  {V q=rz(sub(p,v(3,-3,3.1f)),1.9f-k*.6f);q=ry(q,.22f);float cg=.18f*sinf(q.y*3.4f);U(bx(v(q.x,q.y,q.z-cg),v(7.5f,4.6f,.28f),.1f)*.7f,k==1?PAINT:HUB);}
  if(k==0){V q=sub(p,v(-3,4,5));q=rz(q,.7f);q=rx(q,1.05f);float r=hypotf(q.x,q.y),a=atan2f(q.y,q.x),t=5.4f+.75f*ss(-.25f,.25f,cosf(a*13));float g=fmaxf(r-t,fabsf(q.z)-.9f);g=fmaxf(g,-(r-1.5f));for(int i=0;i<5;i++){float c=i*1.2566f;g=fmaxf(g,-(hypotf(q.x-cosf(c)*3.4f,q.y-sinf(c)*3.4f)-.95f));}U(g*.8f,RUSTM);U(cap(p,v(-11,-4,1.4f),v(9,6,4.4f),.95f,.95f),CHROME);U(cap(p,v(4,-10,1),v(7,7,3.6f),.7f,.7f),RUSTM);}
  if(k==1){V q=sub(p,v(1,2,4.4f));q=rx(rz(q,-.5f),.9f);float r=hypotf(q.x,q.y);float rim=fmaxf(fabsf(r-6.2f)-.55f,fabsf(q.z)-2.3f);U(rim*.9f,HUB);U(fmaxf(fmaxf(r-6,fabsf(q.z+.8f)-.35f),-(fabsf(sinf(atan2f(q.y,q.x)*2.5f))*r-3.4f)*-1)*.7f,HUB);U(cap(p,v(-10,6,1.2f),v(5,-9,2.6f),.8f,.8f),RUSTM);}
  if(k==2){for(int i=0;i<16;i++){float t0=i*.52f,t1=t0+.52f;V a=v(-7+t0*1.55f,2+cosf(t0*3.1f)*2.3f,3.6f+sinf(t0*3.1f)*2.3f),c=v(-7+t1*1.55f,2+cosf(t1*3.1f)*2.3f,3.6f+sinf(t1*3.1f)*2.3f);U(cap(p,a,c,.42f,.42f),CHROME);}U(cap(p,v(-9,-6,1),v(10,3,3.4f),1.3f,1.3f),RUSTM);{V q=rz(sub(p,v(6,6,2)),.4f);U(bx(q,v(2.6f,2.6f,2),.4f),DARK);}}
  for(int i=0;i<9;i++){float a=i*2.4f+k,r=7+6*hs(i,k,1);V q=sub(p,v(cosf(a)*r,sinf(a)*r,.5f));q=rz(q,i);U(i%3==0?fmaxf(cylz(q,1.15f,.55f,.1f),-(hypotf(q.x,q.y)-.5f)):bx(q,v(.9f+hs(i,2,k),.55f,.5f),.1f),i%2?RUSTM:HUB);}
  return h;}}
static float rockd(V p,float s){V q=mul(p,1/s);float a=atan2f(q.y,q.x),r=hypotf(q.x,q.y),R=1+.16f*sinf(a*3+SEED)+.10f*sinf(a*5+SEED*2.3f);float prof=q.z>0?1-q.z*.35f:sqrtf(cl(1+q.z*.78f,0,1))*(1+.22f*sinf(q.z*7+SEED));float d=(r-R*prof)*.62f;d=smax(d,q.z-.10f,.12f);d=smax(d,-1.32f-q.z,.2f);
 V c=add(mul(q,2.3f),v(SEED,SEED*2,1));float f=1e3f;int X_=floorf(c.x),Y_=floorf(c.y),Z_=floorf(c.z);float f2=1e3f;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)for(int k=-1;k<2;k++){int a_=X_+i,b_=Y_+j,c_=Z_+k;V o=sub(v(a_+hs(a_,b_,c_),b_+hs(a_+9,b_,c_),c_+hs(a_,b_+7,c_)),c);float l=dot(o,o);if(l<f){f2=f;f=l;}else if(l<f2)f2=l;}
 float cr=sqrtf(f2)-sqrtf(f);if(q.z<.0f)d+=.10f*(.35f-fminf(cr,.35f))/.35f*ss(.05f,-.25f,q.z)*1.0f-.07f*sqrtf(f)*ss(0,-.3f,q.z);return d*s;}
static float brickw(V p,float*g){ // running bond in the x-z plane
 float rz_=p.z/2.6f;int r=floorf(rz_);float x=p.x/6.4f+(r&1?.5f:0);float a=fabsf(rz_-roundf(rz_))*2.6f,b=fabsf(x-roundf(x))*6.4f;*g=fminf(a,b);return 0;}
static H flt(V p){H h={1e9,0};p.z-=LIFT();
 if(VAR<13){float s=VAR==10?26:VAR==11?17:10;float b=len(sub(p,v(0,0,-s*.5f)))-s*1.75f;if(b>4)return (H){b,EARTH};float d=rockd(p,s);U(d,p.z>-s*.02f?(VAR==11?TARM:GRASSM):EARTH);
  for(int i=0;i<(VAR==12?4:9);i++){float a=i*2.4f+SEED,r=s*(.35f+.45f*hs(i,3,1));V o=v(cosf(a)*r,sinf(a)*r,-s*(.25f+.3f*hs(i,1,1)));V e=add(o,v(sinf(i*3.f)*s*.18f,cosf(i*5.f)*s*.18f,-s*(.6f+.6f*hs(i,2,2))));V m=add(mul(add(o,e),.5f),v(s*.1f*sinf(i*9.f),s*.1f,0));U(smin(cap(p,o,m,s*.032f+.35f,s*.022f+.25f),cap(p,m,e,s*.022f+.25f,.16f),.6f),ROOTM);}
  if(VAR==10){U(cap(p,v(-6,4,2),v(-8,3,24),1.5f,.8f),ROOTM);U(cap(p,v(-7.4f,3.4f,15),v(-1,1,26),.8f,.3f),ROOTM);U(cap(p,v(-7.8f,3.2f,19),v(-15,6,28),.7f,.25f),ROOTM);U(cap(p,v(-4,2,20.5f),v(-3,-4,28),.45f,.2f),ROOTM);U(cap(p,v(-11,4.4f,23),v(-12,9,30),.45f,.2f),ROOTM);}
  return h;}
 if(VAR==13){ // a stoop: four stone steps and an iron rail, torn off at the wall
  float b=bx(sub(p,v(0,0,4)),v(24,22,34),0);if(b>4)return (H){b,GRANITE};for(int i=0;i<4;i++)U(bx(sub(p,v(-9+i*6.f,0,14-i*4.4f)),v(3.4f+(i==0?5:0),14,2.4f),.5f),SILL);
  float br=fmaxf(bx(sub(p,v(-3,0,2)),v(14,12.5f,13),.3f),(p.x*.62f+p.z*.78f)-9.5f);br=fmaxf(br,-(p.z+4+6*vn(v(p.x*.16f+SEED,p.y*.16f,2))+.5f*p.x*-.4f));U(br*.8f,BRICKM);
  for(int q=-1;q<2;q+=2){V a=v(-15,q*13.f,32),c=v(12,q*13.f,13);U(cap(p,a,c,.8f,.8f),RUSTM);U(cap(p,c,v(15,q*13.f,13.4f),.8f,.7f),RUSTM);for(int i=0;i<7;i++){float t=i/6.f;V u=add(a,mul(sub(c,a),t));U(cap(p,u,v(u.x,u.y,u.z-16),.42f,.42f),RUSTM);}}
  return h;}
 if(VAR==14){ // a piece of a house front with its window still in it
  float b=bx(sub(p,v(0,0,0)),v(34,9,44),0);if(b>4)return (H){b,BRICKM};float n=9*vn(v(p.x*.10f+SEED,1,p.z*.10f))+3*vn(v(p.x*.4f,4,p.z*.4f))+2*vn(v(p.x*1.1f,4,p.z*1.1f));float a=atan2f(p.z,p.x);float o=hypotf(p.x*1.18f,p.z*.9f)-(25+5*sinf(a*3+1)+n);float w=fmaxf(o*.7f,fabsf(p.y)-4.6f);
  float ho=fminf(bx(sub(p,v(0,0,-2)),v(9,20,13),0),fmaxf(hypotf(p.x,p.z-10)-9.4f,p.z<8?9:-9));w=fmaxf(w,-ho);float g;brickw(p,&g);w+=.28f*ss(.45f,.1f,g);U(w,BRICKM);
  U(bx(sub(p,v(0,-1,-16)),v(11.5f,6.6f,1.5f),.3f),SILL);if(p.y>-3){U(bx(sub(p,v(0,1.8f,-2)),v(.7f,.6f,13),.1f),PLANK);U(bx(sub(p,v(0,1.8f,-1)),v(9,.6f,.7f),.1f),PLANK);U(bx(sub(p,v(-8.6f,1.8f,-2)),v(.8f,.7f,13),.1f),PLANK);U(bx(sub(p,v(8.6f,1.8f,-2)),v(.8f,.7f,13),.1f),PLANK);U(bx(sub(p,v(4.5f,1.6f,-8)),v(3.8f,.12f,6),0),GLASS);}
  float gg=hypotf(p.x,p.z-9);if(p.z>9)U(fmaxf(fabsf(gg-11.4f)-1.7f,fabsf(p.y+.5f)-5.3f),SILL);return h;}
 if(VAR==15){ // a rowboat, keel up
  float b=ell(p,v(38,17,14));if(b>5)return (H){b,PLANK};V q=v(p.x,p.y,-p.z);float t=cl(fabsf(q.x)/34,0,1),W_=13*(1-t*t*t*(q.x>0?1:.55f)),z=q.z;float hull=hypotf(p.y/(W_+.01f)*11,fminf(z-3,0)*1.05f*(1+t*.1f))-11;hull=fmaxf(hull*.62f,z-4-t*t*3);hull=fmaxf(hull,fabsf(q.x)-34);float in=hypotf(p.y/(W_-1.4f+.01f)*10,fminf(z-3,0)*1.12f)-10;hull=fmaxf(hull,-in*.7f);float st=(z+20)/2.9f;hull+=.22f*(st-floorf(st));U(hull,PLANK);U(bx(v(p.x,p.y,q.z+8.6f),v(31,.8f,1.5f),.3f),BEAM);
  for(int i=-1;i<2;i++)U(bx(sub(q,v(i*13.f,0,0)),v(2.6f,W_-1,.7f),.2f),BEAM);U(cap(p,v(-30,2,-4),v(-34,5,-24),.5f,.5f),ROOTM);return h;}
 if(VAR==16){p=rz(p,SEED); // a rail bent up out of the ground like a petal
  float b=bx(sub(p,v(14,0,38)),v(26,9,46),0);if(b>4)return (H){b,RUSTM};V a=v(0,0,-6);V P[6]={{0,0,-6},{7,0,14},{17,0,34},{25,0,54},{22,0,70},{12,0,78}};float d=1e9;for(int i=0;i<30;i++){V c=cr(P,6,(i+1)/6.f);V u=sub(c,a);float L=len(u);u=mul(u,1/L);V q=sub(p,a);float al=cl(dot(q,u),0,L);V o=sub(q,mul(u,al));V sd=v(-u.z,0,u.x);float x=dot(o,sd),y=o.y,z=dot(q,u)-al;float w=i>26?.5f:1;float web=bx(v(x,y,z),v(2.6f,.55f*w,.1f),.05f),hd=bx(v(x-2.5f,y,z),v(.9f,1.3f*w,.1f),.2f),ft=bx(v(x+2.6f,y,z),v(.45f,2.5f*w,.1f),.1f);d=fminf(d,fminf(web,fminf(hd,ft)));a=c;}
  U(d*.85f,RUSTM);for(int i=0;i<3;i++){float z=8+i*17.f;V c=cr(P,6,.95f+i*.9f);U(bx(rz(sub(p,add(c,v(0,0,-4))),.2f),v(1.7f,6,1.3f),.3f),BEAM);}return h;}
 return h;}
static V grad(V p,float e){V a=v(1,-1,-1),b=v(-1,-1,1),c=v(-1,1,-1),d=v(1,1,1);return nrm(add(add(mul(a,map(add(p,mul(a,e))).d),mul(b,map(add(p,mul(b,e))).d)),add(mul(c,map(add(p,mul(c,e))).d),mul(d,map(add(p,mul(d,e))).d))));}
static float shad(V o,V l,float M,float k){float t=.25f,r=1;for(int i=0;i<70&&t<M;i++){float d=map(add(o,mul(l,t))).d;if(d<.01f)return 0;r=fminf(r,k*d/t);t+=cl(d,.12f,6);}return r;}
static float ao(V p,V n,float s){float o=0,a=1;for(int i=1;i<6;i++){float h=s*i*i*.06f+.05f;o+=(h-map(add(p,mul(n,h))).d)/s*a;a*=.72f;}return cl(1-o*1.7f,0,1);}
static float PCOL[3];
static V shade(V p,V rd,int m){float fine=SC>=5?.07f:.1f;V n=grad(p,fine),PR=p;float gl=.6f,sp=.25f,em=0;V c=v(.3f,.3f,.3f);V s=add(p,v(SEED*17,SEED*5,0));float big=fb(mul(s,.09f),3),mid=fb(mul(s,.3f),4),fin=fb(mul(s,1.3f),3);
 if(SC==0){p.x/=1.16f;p.z/=.9f;}float up=cl(n.z,0,1);V bn=v(fb(add(mul(s,1.1f),v(9,0,0)),3)-.5f,fb(add(mul(s,1.1f),v(0,9,0)),3)-.5f,fb(add(mul(s,1.1f),v(0,0,9)),3)-.5f);float bk=.25f;
 switch(m){
 case PAINT:case TAN:{V base=v(PCOL[0],PCOL[1],PCOL[2]);c=base;if(SC==1)c=p.z>25?v(.42f,.37f,.27f):p.z>21.5f?v(.30f,.24f,.14f):v(.27f,.075f,.05f);if(VAR==4)c=v(.44f,.42f,.38f);gl=.32f;sp=.5f;
  if(SC==0&&VAR==4&&fabsf(p.z-16.5f)<1.8f)c=v(.30f,.06f,.045f);if(SC==0&&VAR==4&&fabsf(n.y)>.6f){float a=fabsf(p.x+16),b=fabsf(p.z-28);if((a<1.3f&&b<4.4f)||(b<1.3f&&a<4.4f))c=v(.30f,.06f,.045f);}
  int side=fabsf(n.y)>.55f,front=n.x>.35f,back=n.x<-.35f;int glass=0;if(SC==0){
   if(VAR<3&&m==TAN){float q=cab2(p.x,p.z);if(side&&q<-2.1f&&p.z>20.6f&&fabsf(p.x+4.4f)>.8f&&!(VAR==1&&fabsf(p.x+15)<.8f))glass=1;if((front||back)&&p.z>20.8f&&p.z<31.2f&&fabsf(p.y)<11.4f-(p.z-19)*.19f)glass=1;}
   if(VAR>=3){if(side&&p.x>0&&p.x<15.5f-(p.z-22)*.62f&&p.z>23&&p.z<34.5f&&fabsf(p.x-.0f)>1)glass=1;if(front&&p.z>22.4f&&p.z<35&&fabsf(p.y)<11.6f)glass=1;if(VAR==3&&side&&p.x<-6&&p.x>-27&&p.z>24&&p.z<33&&fabsf(p.x+16.5f)>.8f)glass=1;}
   float ln=9;if(side){float zz=p.z;if(zz>7.5f&&zz<(VAR>=3?37:20)){ln=fminf(ln,fabsf(p.x-8.6f-(zz<11?0:0)));ln=fminf(ln,fabsf(p.x+4.4f));if(VAR<2)ln=fminf(ln,fabsf(p.x+15.5f+(zz<13?(13-zz)*.0f:0)));if(VAR>=3)ln=fminf(ln,fabsf(p.x+28));}if(p.x>-15&&p.x<8.6f)ln=fminf(ln,fabsf(zz-7.6f));}else if(up>.6f&&m==PAINT&&p.x>12){ln=fminf(ln,fabsf(fabsf(p.y)-11.6f));ln=fminf(ln,fabsf(p.x-14.6f));}else if(up>.6f&&m==PAINT&&p.x<-17&&VAR==0){ln=fminf(ln,fabsf(fabsf(p.y)-11.6f));}
   if(front&&p.x>29.2f&&!glass){float a=fabsf(p.y);if(a>7.2f&&a<12.8f&&p.z>12.2f&&p.z<16.2f){m=LENS;}else if(a<6.8f&&p.z>11.6f&&p.z<16){c=fmodf(p.z*1.4f,1)<.45f?v(.02f,.02f,.02f):v(.16f,.16f,.155f);sp=.6f;ln=9;}}
   if(back&&p.x<-29&&!glass&&fabsf(p.y)>8.6f&&p.z>12&&p.z<16)c=v(.22f,.02f,.015f);
   if(side&&fabsf(p.z-17)<.45f&&(fabsf(p.x-1+4.0f)<1.3f)&&m==PAINT){c=v(.3f,.3f,.29f);}
   c=mul(c,mx(.22f,1,ss(.12f,.42f,ln)));}
  if(glass){float cr=fabsf(vn(v(s.x*.55f,s.y*.55f,s.z*.55f))-.5f);int hole=vn(v(s.x*.12f+3,s.y*.2f,s.z*.16f))>.63f;if(hole){c=v(.006f,.006f,.007f);sp=.02f;}else{c=v(.022f,.028f,.03f);sp=1.5f;gl=.08f;if(cr<.010f&&big>.56f)c=v(.13f,.14f,.14f);c=add(c,mul(v(.09f,.085f,.07f),mid*ss(23,20,p.z)));}bk=.02f;break;}
  if(m==LENS)goto lens;
  float ru=ss(.55f,.86f,mid+.16f*ss(12,5,p.z)+.07f*up);float r2=ss(.60f,.66f,fin*.4f+mid*.6f);c=mixv(c,v(.070f,.034f,.019f),fmaxf(ru*.92f,r2*.35f));gl=mx(gl,.9f,ru);sp*=1-ru*.85f;c=mul(c,.55f+.75f*big);c=mixv(c,v(.075f,.063f,.048f),.75f*ss(13,4,p.z)*(.45f+.7f*mid));c=mixv(c,v(.13f,.115f,.085f),.28f*up*ss(.4f,.7f,big));{float st=vn(v(s.x*1.3f,s.y*1.3f,s.z*.09f));c=mul(c,1-.3f*(1-up)*ss(.55f,.85f,st));}bk=.10f+.4f*ru;break;}
 case EARTH:{float l=fb(v(s.x*.05f,s.y*.05f,s.z*.35f),3);c=mixv(v(.085f,.060f,.042f),v(.16f,.135f,.11f),ss(.35f,.65f,l*.6f+big*.4f));c=mul(c,.5f+.95f*mid);c=mixv(c,v(.055f,.040f,.028f),ss(-7,-1,p.z-LIFT()));sp=.12f;bk=.5f;break;}
 case GRASSM:c=mixv(v(.075f,.070f,.034f),v(.125f,.100f,.050f),big);c=mul(c,.45f+1.0f*vn(v(s.x*2.6f,s.y*2.6f,s.z*.5f)));c=mixv(c,v(.05f,.036f,.025f),ss(.55f,.7f,mid));sp=.03f;bk=.9f;break;
 case TARM:c=mul(v(.075f,.073f,.071f),.6f+.8f*mid);if(fabsf(p.y-1)<1.4f&&p.x>-13&&vn(mul(s,.5f))>.32f)c=v(.27f,.20f,.06f);sp=.1f;bk=.4f;break;
 case BRICKM:{float g;V q=fabsf(n.y)>.5f?p:v(p.y,p.x,p.z);q.z-=LIFT();brickw(q,&g);int r=floorf(q.z/2.6f),k=floorf(q.x/6.4f+(r&1?.5f:0));float w=hs(r+50,k+50,3);c=mixv(v(.17f,.065f,.042f),v(.24f,.10f,.062f),w);c=mul(c,.55f+.75f*mid);c=mixv(v(.16f,.15f,.13f),c,ss(.16f,.42f,g));c=mixv(c,v(.05f,.04f,.035f),.5f*ss(.5f,.7f,big));sp=.08f;bk=.35f;break;}
 case ROOTM:c=mul(v(.085f,.062f,.045f),.6f+.8f*mid);sp=.06f;break;
 case RUSTM:c=mixv(v(.10f,.048f,.026f),v(.060f,.050f,.046f),ss(.45f,.62f,mid));c=mul(c,.7f+.6f*fin);sp=.55f;gl=.45f;break;
 case SILL:c=mul(v(.25f,.235f,.205f),.55f+.7f*mid);c=mixv(c,v(.07f,.066f,.055f),.5f*ss(.5f,.7f,big));sp=.1f;bk=.3f;break;
 case GLASS:{c=v(.018f,.023f,.026f);sp=1.3f;gl=.1f;if(vn(mul(s,.13f))>.58f){c=v(.005f,.005f,.006f);sp=.02f;}bk=.02f;c=add(c,mul(v(.07f,.065f,.05f),mid*ss(30,24,p.z)));break;}
 case TIRE:c=mul(v(.028f,.026f,.025f),.7f+mid);c=mixv(c,v(.09f,.075f,.055f),.5f*mid);sp=.15f;break;
 case HUB:c=mixv(v(.10f,.098f,.092f),v(.075f,.036f,.018f),ss(.4f,.65f,mid));sp=.8f;gl=.35f;break;
 case CHROME:c=mixv(v(.15f,.147f,.14f),v(.075f,.036f,.02f),ss(.42f,.62f,mid));sp=1.1f;gl=.28f;break;
 case LENS:lens:if(SC<0){c=v(.30f,.02f,.01f);em=1.9f;sp=1.2f;gl=.1f;bk=.02f;break;}c=v(.30f,.28f,.22f);sp=1.4f;gl=.12f;if(big>.55f){c=v(.02f,.02f,.02f);sp=.1f;}bk=.02f;break;
 case DARK:c=mul(v(.085f,.075f,.065f),.6f+.9f*mid);c=mixv(c,v(.11f,.045f,.02f),ss(.55f,.7f,mid));sp=.2f;break;
 case SEAT:c=mul(v(.075f,.05f,.035f),.6f+mid);sp=.1f;break;
 case STONE:c=mul(mixv(v(.17f,.16f,.145f),v(.23f,.205f,.175f),big),.55f+.9f*mid);c=mixv(c,v(.018f,.016f,.015f),.85f*ss(24.5f,18.5f,hypotf(p.x,p.y))*(.5f+.7f*mid));sp=.12f;bk=.5f;break;
 case ASH:{float r=hypotf(p.x,p.y);c=mixv(v(.035f,.031f,.029f),v(.16f,.15f,.14f),ss(.45f,.65f,mid)*.8f);if(LIT)em=ss(.50f,.72f,fb(mul(s,.55f),4))*ss(15,4,r)*1.4f;sp=.03f;bk=.6f;break;}
 case LOG:case STICK:{c=mul(mixv(v(.12f,.085f,.058f),v(.20f,.165f,.125f),big),.45f+1.0f*fb(v(s.x*.9f,s.y*.9f,s.z*.9f),4));if(m==STICK)c=mul(mixv(v(.085f,.064f,.047f),v(.15f,.125f,.096f),fb(mul(s,.21f),2)),.45f+.95f*mid);if(m==LOG){float ch=ss(6,15,p.z)*(LIT?1:.75f)+(LIT?.35f:0);ch=cl(ch*(.6f+.9f*mid),0,1);c=mixv(c,v(.014f,.012f,.012f),ch);if(LIT)em=ss(.50f,.80f,fb(mul(s,.9f),3))*ss(3,10,p.z)*ss(22,13,p.z)*1.1f;}sp=.08f;bk=.7f;break;}
 case CUT:{c=mul(v(.34f,.255f,.16f),.6f+.7f*fin);if(SC==2)c=mixv(c,v(.02f,.018f,.017f),LIT?.8f:.55f);sp=.05f;break;}
 case BRONZE:{float a=ao(p,n,5);c=mixv(v(.085f,.060f,.034f),v(.135f,.10f,.055f),mid);float ve=cl(ss(.42f,.66f,mid*.6f+big*.5f)+.75f*(1-a)+.18f*up-.12f,0,1);c=mixv(c,v(.135f,.215f,.175f),ve*.8f);float st=ss(.55f,.8f,vn(v(s.x*1.1f,s.y*1.1f,s.z*.08f)));c=mul(c,1-.4f*st*(1-up));sp=.7f*(1-ve*.7f);gl=.4f;bk=.18f;break;}
 case MARBLE:c=mul(v(.40f,.385f,.35f),.62f+.62f*mid);{float st=ss(.48f,.78f,vn(v(s.x*.9f,s.y*.9f,s.z*.07f)));c=mixv(c,v(.075f,.07f,.058f),.62f*st*(1-up*.7f));c=mixv(c,v(.13f,.15f,.07f),.55f*ss(.58f,.72f,mid)*(.4f+up));}sp=.18f;bk=.35f;break;
 case GRANITE:c=mul(v(.27f,.255f,.23f),.5f+.55f*mid+.4f*vn(mul(s,3)));{float st=ss(.5f,.8f,vn(v(s.x*.6f,s.y*.6f,s.z*.05f)));c=mixv(c,v(.05f,.046f,.04f),.5f*st*(1-up));c=mixv(c,v(.10f,.12f,.055f),.4f*ss(.6f,.75f,big+.15f*up));}sp=.12f;bk=.3f;break;
 case COAT:if(SC<0&&VAR==2){c=mul(mixv(v(.082f,.027f,.028f),v(.125f,.043f,.041f),big),.55f+.9f*mid);c=mul(c,.86f+.28f*vn(mul(s,4)));c=mixv(c,v(.045f,.026f,.022f),.7f*ss(18,5,p.z));sp=.12f;bk=.35f;break;}c=mul(mixv(v(.115f,.092f,.066f),v(.165f,.135f,.095f),big),.5f+.9f*mid);c=mul(c,.86f+.28f*vn(mul(s,4)));c=mixv(c,v(.05f,.043f,.036f),.6f*ss(20,9,p.z));sp=.10f;bk=.35f;break;
 case HOOD:if(SC<0&&VAR==2){c=mul(mixv(v(.072f,.023f,.026f),v(.112f,.037f,.038f),big),.55f+.95f*mid);c=mul(c,.86f+.28f*vn(mul(s,4)));sp=.10f;bk=.35f;break;}c=mul(mixv(v(.10f,.094f,.068f),v(.145f,.132f,.095f),big),.5f+.95f*mid);c=mul(c,.86f+.28f*vn(mul(s,4)));sp=.08f;bk=.35f;break;
 case ROLL:c=mul(v(.15f,.118f,.078f),.5f+.9f*mid);sp=.05f;bk=.5f;break;
 case PACKM:c=mul(v(.092f,.097f,.062f),.5f+.95f*mid);c=mul(c,.86f+.28f*vn(mul(s,4)));sp=.08f;bk=.35f;break;
 case MASK:c=mul(v(.040f,.041f,.037f),.6f+.8f*mid);sp=.55f;gl=.38f;bk=.12f;break;
 case EYE:c=v(.012f,.014f,.013f);sp=1.1f;gl=.12f;bk=0;break;
 case STRAP:c=mul(v(.062f,.040f,.025f),.55f+.9f*mid);sp=.35f;gl=.45f;break;
 case GLOVE:c=mul(v(.075f,.055f,.038f),.55f+.9f*mid);sp=.2f;break;
 case GUNM:c=mul(v(.050f,.049f,.047f),.6f+.8f*mid);c=mixv(c,v(.11f,.05f,.022f),.6f*ss(.58f,.75f,mid));sp=1;gl=.34f;break;
 case WOODM:c=mul(v(.125f,.066f,.034f),.5f+.9f*fb(v(s.x*2.4f,s.y*2.4f,s.z*.3f),3));sp=.35f;break;
 case BEAM:case PLANK:{int vz=fabsf(n.z)<.5f&&m==BEAM;float g=fb(v(s.x*(m==PLANK?2.2f:.25f),s.y*(m==PLANK?.3f:1.6f),s.z*1.9f),4);if(m==BEAM&&fabsf(rd.z)>0){float g2=fb(v(s.x*2.4f,s.y*2.4f,s.z*.16f),4);g=mx(g,g2,vz?.8f:.2f);}c=mul(mixv(v(.13f,.088f,.056f),v(.20f,.155f,.11f),big),.35f+1.15f*g);c=mixv(c,v(.05f,.045f,.04f),.55f*ss(.5f,.75f,mid));if(m==PLANK&&p.z>60)c=mul(c,.42f);sp=.14f;gl=.7f;bk=.3f;break;}
 case BAG:c=mul(mixv(v(.175f,.145f,.10f),v(.24f,.205f,.15f),big),.5f+.8f*mid);c=mul(c,.80f+.4f*(.5f+.5f*sinf(s.x*9)*sinf(s.z*9)));c=mixv(c,v(.06f,.05f,.04f),.6f*ss(.55f,.75f,mid));sp=.05f;bk=.3f;break;
 case PANTS:c=mul(v(.055f,.050f,.043f),.6f+.8f*mid);sp=.05f;break;}
 p=PR;n=nrm(add(n,mul(bn,bk)));float A=ao(p,n,SC>=5?3.2f:4.5f);V O=add(p,mul(n,.12f)),vw=mul(rd,-1),col=v(0,0,0);
 if(SC<0&&VAR==4&&m==PLANK){float w=ss(.50f,.62f,mid*.7f+big*.45f+.10f*fin);V pt=mul(mixv(v(.030f,.066f,.060f),v(.052f,.100f,.088f),big),.6f+.8f*mid);c=mixv(pt,mul(c,.62f),w);sp=.16f;gl=.5f;}
 if(SC<0&&VAR==4&&m==BRONZE)c=mixv(v(.17f,.115f,.052f),mul(c,.8f),.45f);
 if(SC<5){c=mul(c,m==BRONZE?.95f:m==MARBLE||m==GRANITE?.62f:m==STONE?.7f:.8f);V L=nrm(v(-.30f,.52f,.80f));float ndl=cl(dot(n,L),0,1),sh=ndl>0?shad(O,L,60,7):0;V hf=nrm(add(L,vw));float e=mx(140,6,sqrtf(gl)),spc=sp*powf(cl(dot(n,hf),0,1),e)*(e+8)/60;float fr=powf(1-cl(dot(n,vw),0,1),4);V k=mul(v(2.05f,1.9f,1.68f),ndl*sh);V sky=mul(v(.86f,.93f,1.02f),(.26f+.36f*cl(n.z*.5f+.5f,0,1))*A);col=mulv(c,add(k,sky));col=add(col,mul(v(1.15f,1.08f,.95f),spc*ndl*sh));col=add(col,mul(v(.20f,.225f,.25f),(sp*.35f)*(fr+.10f)*A*(1.2f-gl)));if(SC<0&&VAR==4){col=add(col,mulv(c,mul(v(.95f,1.0f,1.1f),.42f)));}if(SC<0&&VAR==2){col=add(col,mulv(c,mul(v(.62f,.52f,.52f),.45f+.4f*cl(n.z,0,1))));col=add(col,mul(v(.13f,.040f,.036f),fr*1.6f*(.3f+A)));}if(em>0){col=add(col,mul(SC<0?v(1.25f,.05f,.025f):v(1.5f,.36f,.06f),em));}
  if(LIT){V l=sub(v(0,0,16),p);float d=len(l);col=add(col,mulv(c,mul(v(3.6f,1.5f,.45f),cl(dot(n,mul(l,1/d)),0,1)*A*180/(60+d*d))));}}
 else{ // night: lantern low on the right, moon behind the shoulder
  V lp=v(35.8f,9.5f,39.5f),l=sub(lp,p);float d=len(l);l=mul(l,1/d);float at=520/(120+d*d),nl=cl(dot(n,l)*.92f+.08f,0,1),sh=shad(O,l,d-3,6);V hf=nrm(add(l,vw));float e=mx(120,6,sqrtf(gl));V w=v(4.6f,2.35f,.95f);col=mulv(c,mul(w,nl*mx(.10f,1,sh)*at));col=add(col,mul(w,.18f*sp*powf(cl(dot(n,hf),0,1),e)*(e+8)/40*sh*at));
  V mo=nrm(v(.42f,-.62f,.66f));float ml=cl(dot(n,mo),0,1);if(ml>0)ml*=shad(O,mo,50,7);V hm=nrm(add(mo,vw));col=add(col,mulv(c,mul(v(1.05f,1.15f,1.35f),ml*2.1f)));col=add(col,mul(v(.5f,.55f,.65f),.22f*(sp+.15f)*powf(cl(dot(n,hm),0,1),e*.6f)*ml));
  float rim=powf(1-cl(dot(n,vw),0,1),3);col=add(col,mul(v(.10f,.085f,.085f),rim*A*(.4f+.6f*up)));col=add(col,mulv(c,mul(v(.62f,.52f,.52f),A*(.42f+.38f*n.z))));if(m==EYE)col=add(col,mul(v(.9f,.45f,.16f),.16f*ss(.2f,.9f,dot(n,nrm(v(.75f,.45f,-.3f))))));}
 return col;}
static int W,HH,SS_=2;static float PX,OX,OY;static float*IM;static const float KK=.82f,ZS=.98f;
static void ray(float sx,float sy,V*o,V*d){if(SC>=5){float t=.12f;*d=nrm(v(0,-cosf(t),-sinf(t)));V up=v(0,-sinf(t),cosf(t));*o=add(v(sx,0,0),add(mul(up,-sy),mul(*d,-90)));o->z+=0;return;}
 V dr=nrm(v(-1,-1,-KK/ZS));float a=sx/KK,b=2*sy/KK;V g=v((a+b)/2,(b-a)/2,0);*o=sub(g,mul(dr,900));*d=dr;}
static void*work(void*q){int id=(int)(long)q;for(int y=id;y<HH;y+=2)for(int x=0;x<W;x++){float r=0,g=0,b=0,a=0;for(int s=0;s<SS_*SS_;s++){float sx=(x+(s%SS_+.5f)/SS_)/PX-OX,sy=(y+(s/SS_+.5f)/SS_)/PX-OY;V o,d;ray(sx,sy,&o,&d);float t=0;int hit=0;H h={0,0};float T=SC>=5?200:1700;for(int i=0;i<420&&t<T;i++){V p=add(o,mul(d,t));if(SC<5&&p.z<0)break;h=map(p);if(h.d<.018f){hit=1;break;}t+=h.d*.86f;}
  if(hit){V c=shade(add(o,mul(d,t)),d,h.m);r+=c.x;g+=c.y;b+=c.z;a+=1;}else if(SC<5&&VAR<10){V p=add(o,mul(d,-o.z/d.z));p.z=.02f;float e=map(p).d;if(e<16){float A=ao(p,v(0,0,1),7),s_=shad(p,nrm(v(-.30f,.52f,.80f)),30,5);float k=.62f*(1-A)+.34f*(1-s_)*ss(16,3,e);a+=cl(k*ss(16,7,e),0,.8f);}}}
  float n=SS_*SS_;float*w=IM+(y*W+x)*4;w[0]=r/n;w[1]=g/n;w[2]=b/n;w[3]=a/n;}return 0;}
int main(int c,char**a){ // out scene var open lit seed px W H ox oy r g b
 SC=atoi(a[2]);VAR=atoi(a[3]);OPEN=atoi(a[4]);LIT=atoi(a[5]);SEED=atof(a[6]);PX=atof(a[7]);W=atof(a[8])*PX;HH=atof(a[9])*PX;OX=atof(a[10]);OY=atof(a[11]);for(int i=0;i<3;i++)PCOL[i]=atof(a[12+i]);IM=calloc(W*HH*4,4);pthread_t t[2];for(long i=0;i<2;i++)pthread_create(t+i,0,work,(void*)i);for(int i=0;i<2;i++)pthread_join(t[i],0);
 unsigned char*o=malloc(W*HH*4);for(int i=0;i<W*HH;i++){float A=IM[i*4+3];for(int k=0;k<3;k++){float x=A>0?IM[i*4+k]/A:0;x=x*(2.51f*x+.03f)/(x*(2.43f*x+.59f)+.14f);x=x<.0031308f?x*12.92f:1.055f*powf(x,1/2.4f)-.055f;o[i*4+k]=cl(x,0,1)*255+.5f;}o[i*4+3]=cl(A,0,1)*255+.5f;}FILE*f=fopen(a[1],"wb");fwrite(o,1,W*HH*4,f);fclose(f);printf("%d %d\n",W,HH);}
