// five looks for the towmule: 70 split mule, 71 musselback, 72 scute, 73 ropewalk, 74 dobson
enum{MUSM=300,MUSI,STURM,SCUTM,EELM,HELM_,HELD,PALEM,GLOWM};
static float tubeR(V p,const V*P,int n,int N,float r0,float r1,float r2){float g=1e9;V u=P[0];for(int i=1;i<=N;i++){float t=(float)i/N,s=(float)(i-1)/N;V w=cr(P,n,t*(n-1)*.9999f);float ra=s<.5f?mx(r0,r1,s*2):mx(r1,r2,s*2-1),rb=t<.5f?mx(r0,r1,t*2):mx(r1,r2,t*2-1);g=smin(g,cap(p,u,w,ra,rb),.8f);u=w;}return g;}
static float claws(V p,V f,float s,float sp){float g=1e9;for(int i=-1;i<2;i++)g=fminf(g,bend(p,add(f,v(0,i*1.1f*s,.6f*s)),add(f,v(3.4f*s,i*sp*s,1.9f*s)),add(f,v(6.2f*s,i*sp*1.25f*s,-.8f*s)),1.1f*s,.9f*s,.12f,.3f));return g;}
static float hair(V p,float d){if(d>1.6f)return d;float al=p.x*.8f+p.z*.6f,ac=p.x*.6f-p.z*.8f;float n=fb(v(al*.30f,p.y*1.5f,ac*1.5f),3);float l=fb(mul(p,.35f),3);return d-(n-.45f)*2.1f-(l-.5f)*1.6f;}
static float pore(V p,float d,float k){if(d>1.2f)return d;float w=1-fabsf(2*vn(mul(p,.55f))-1),g=vn(mul(p,2.1f));return d-k*(w*w*.8f+(g-.5f)*.7f-.3f);}
/* ---- 70: the mule came open, and what was inside kept the harness ---- */
static H splitS(V p){H h={1e9,0};float b=bx(sub(p,v(4,0,38)),v(58,36,52),0);if(b>6)return (H){b,HIDEM};float bob=GOB*2*sinf(PHB*2);V P=p;p.z-=bob;float W=fb(mul(p,.16f),3)-.5f;
 float d=ell(sub(p,v(15,0,50)),v(13,11.5f,13));d=smin(d,ell(sub(p,v(-20,0,42)),v(12,9,10)),5);d=smin(d,cap(p,v(-18,0,46),v(12,0,55),5,7),5);d+=W*1.4f;
 {V P4[4]={v(18,0,56),v(28,0,62),v(37,0,58),v(44,0,49)};d=smin(d,tubeR(v(p.x,p.y*1.15f,p.z),P4,4,8,9.5f,6.4f,4),4);}
 for(int i=0;i<4;i++){int F=i<2;float sd=i&1?-1:1,a=PHB+(i==0||i==3?0:3.14f),k=GOB*15*sinf(a),lf=GOB*9*fmaxf(0,cosf(a));V s=F?v(17,sd*10,48):v(-20,sd*7.5f,42),e=F?v(9+k*.3f,sd*17,29+lf*.5f):v(-8+k*.4f,sd*12,25+lf*.4f),w=F?v(21+k*.8f,sd*16,14+lf):v(-26+k*.7f,sd*12.5f,13+lf),f=v((F?23:-20)+k,sd*(F?16:13),2.4f+lf);
  float l=bend(P,s,e,w,F?7:7.5f,4,2.7f,2);l=smin(l,cap(P,w,f,2.6f,2.4f),1);d=smin(d,l+W*.8f,2.5f);U(claws(P,f,F?1.35f:1.1f,2.1f),HOOFM);U(hornc(P,e,add(e,v(-4,sd*1.2f,2)),add(e,v(-7,sd*2,5)),add(e,v(-8,sd*2.4f,F?10:7)),1.8f,.15f),BONEM);}
 /* the barrel is gone: ribs reach out like legs */
 d=smax(d,-ell(sub(p,v(-2,0,42)),v(13,13,8)),1.6f);U(hair(p,d)*.6f,HIDEM);U((ell(sub(p,v(-3,0,48)),v(15,4.4f,4))+W*1.5f)*.8f,MEAT);U(len(sub(p,v(6,0,43)))-3.6f,GLOWM);
 for(int i=0;i<6;i++)for(int q=-1;q<2;q+=2){float x=9-i*4.6f,wv=1.8f*sinf(PHB*2+i*1.1f)*(GOB+.3f),o=1-.07f*i;U(hornc(p,v(x,q*3.5f,53),v(x+1,q*(15+wv)*o,52),v(x+3,q*(21+wv+WB*4)*o,40),v(x+7,q*(14+wv+WB*9)*o,25+2*(i&1)+WB*8),1.75f,.25f),BONEM);}
 for(int i=0;i<9;i++)U(hornc(p,v(18-i*4.7f,0,60-i*1.1f),v(17-i*4.7f,0,64-i*1.1f),v(15.5f-i*4.7f,0,67-i*1.1f),v(13-i*4.7f,0,70-i*1.7f),1.5f,.2f),BONEM);
 /* harness grown in */
 {V q=ry(sub(p,v(23,0,56)),.72f);float r=hypotf(q.z*.86f,q.y);U((hypotf(r-11.5f,q.x)-2.5f)*.8f,STRAP);U((hypotf(r-12.4f,q.x+1.4f)-1.0f)*.8f,HUB);for(int s=-1;s<2;s+=2)U(hornc(p,v(17,s*4,66),v(15,s*6,72),v(13,s*8,76),v(14,s*9.5f,80),1.3f,.9f),HUB);}
 for(int q=-1;q<2;q+=2)for(int i=0;i<9;i++){float t=i/8.f;V o=v(14-t*40,q*(14+5*sinf(t*3)+2*t*sinf(PHB)),42-26*t+5*t*t);V m=sub(p,o);m=rx(m,i&1?1.57f:0);U(hypotf(hypotf(fmaxf(fabsf(m.x)-1.5f,0),m.y)-1.25f,m.z)-.46f,IRONM);}
 /* skull opened sideways */
 {V hc=v(43,0,50);float op=.38f+.34f*WB;for(int q=-1;q<2;q+=2){V m=sub(p,hc);m.y-=q*2.2f;m=rz(m,q*op);m=ry(m,.42f);float k=ell(sub(m,v(2,q*1.2f,0)),v(6.5f,3.4f,6));k=smin(k,cap(m,v(4,q*1.4f,0),v(22,q*.6f,-1),4.4f,2.1f),2);k=smax(k,-q*m.y-.5f,.6f);k=smax(k,-ell(sub(m,v(6,q*4.2f,2)),v(2.6f,2,2.1f)),.5f);U(k*.8f,SKULM);U(len(sub(m,v(5.8f,q*3,2)))-.85f,GLOWM);
   for(int i=0;i<8;i++){V o=v(7+i*2,-q*.2f,2.6f-i*.32f);U(cap(m,o,add(o,v(.5f,-q*(3-.14f*i),-.3f)),.75f,.12f),BONEM);o.z-=5.2f-.3f*i;U(cap(m,o,add(o,v(.5f,-q*(3-.14f*i),.3f)),.75f,.12f),BONEM);}
   U(hornc(m,v(-2,q*2,5),v(-5,q*4,12),v(-9,q*7,18),v(-15,q*9,23),2.6f,.3f),HIDEM);}
  U(hornc(p,v(42,0,49),v(52,1.5f*sinf(PHB),45),v(59,3*sinf(PHB+1),42),v(66,2,45),2.4f,.5f),MEAT);}
 return h;}
/* ---- 71: a ram made of river mussels ---- */
static float shl(V p,V o,V ax,V up,float L){V x=nrm(ax),z=nrm(sub(up,mul(x,dot(up,x)))),y=v(x.y*z.z-x.z*z.y,x.z*z.x-x.x*z.z,x.x*z.y-x.y*z.x);V q=sub(p,o);V m=v(dot(q,x)/L,dot(q,y)/L,dot(q,z)/L);float w=.18f+.36f*ss(-.1f,.75f,m.x);float e=ell(sub(m,v(.5f,0,0)),v(.56f,w+.02f,.26f));e+=.012f*sinf(len(v(m.x,m.y,0))*34);return e*L;}
static H musS(V p){H h={1e9,0};float b=bx(sub(p,v(4,0,34)),v(58,34,44),0);if(b>6)return (H){b,MUSM};float bob=GOB*1.6f*sinf(PHB*2);V P=p;p.z-=bob;float W=fb(mul(p,.2f),3)-.5f;p.z+=WB*0;
 float d=ell(sub(p,v(8,0,40)),v(22,19,19));d=smin(d,ell(sub(p,v(-18,0,34)),v(17,13.5f,13.5f)),7);d=smin(d,cap(p,v(20,0,36),v(35,0,29-WB*5),14,10),5);d+=W*1.6f;
 for(int i=0;i<4;i++){int F=i<2;float sd=i&1?-1:1,a=PHB+(i==0||i==3?0:3.14f),k=GOB*10*sinf(a),lf=GOB*6*fmaxf(0,cosf(a));V s=F?v(14,sd*14,32):v(-20,sd*10,29),e=F?v(13+k*.4f,sd*22,18+lf*.5f):v(-15+k*.4f,sd*16,16+lf*.5f),f=v((F?17:-20)+k,sd*(F?20:16),4+lf);float l=bend(P,s,e,f,F?9:7.5f,F?6.5f:5,F?6:4.8f,2.5f);d=smin(d,l+W,2.5f);for(int j=-1;j<2;j++)U(ell(sub(P,add(f,v(5,j*3.6f,-1.6f))),v(3,1.7f,2)),HOOFM);}
 U(pore(p,d,.4f)*.68f,WETM);
 /* rows of shells over the back, all lying backward */
 if(d>=11)U(d-7,MUSM);else for(int r=0;r<7;r++){int n=7;float x=27-r*8.3f;if(fabsf(p.x-x+5)>24){U(fabsf(p.x-x+5)-20,MUSM);continue;}float R=r<1?13:r<4?19.5f-.9f*fabsf(r-2):16-(r-4)*1.6f,zc=r<1?34:r<4?40:37-(r-4)*1.6f;for(int i=0;i<n;i++){float a=(i-(n-1)*.5f+(r&1?.25f:-.25f))*.42f,j=hs(i,r,3)-.5f;V nn=v(.05f,sinf(a),cosf(a));V o=v(x,sinf(a)*R*.96f,zc+cosf(a)*R*.93f-1.5f);if(len(sub(p,o))>22){U(len(sub(p,o))-18.5f,MUSM);continue;}U(shl(p,o,add(v(-1,.5f*j,0),mul(nn,.42f+.3f*hs(i,r,5))),nn,11.5f+4.5f*hs(i,r,7))*.62f,MUSM);}}
 /* the head is one great pair of shells */
 {V o=v(30,0,32-WB*5);float op=.20f+.38f*WB+.05f*sinf(PHB);for(int q=-1;q<2;q+=2){V m=sub(p,o);m=ry(m,-q*op+.16f);V c=v(m.x/25,m.y/15.5f,m.z/11);float L=11;float e=ell(sub(m,v(12,0,q*1)),v(15+(q>0?3:0),14,10));e=fmaxf(e,-q*m.z);float in=ell(sub(m,v(12,0,q*.2f)),v(13.5f+(q>0?3:0),12.4f,8.2f));e=smax(e,-in,.5f);(void)c;(void)L;e+=.16f*sinf(len(v(m.x+4,m.y,m.z))*2.3f);U(e*.7f,MUSM);U(fmaxf(fabsf(in+.3f)-.35f,-q*m.z+.3f)*.7f,MUSI);
   for(int i=-4;i<5;i++){float a=i*.27f;V t=v(12+cosf(a)*(13.5f+(q>0?3:0)),sinf(a)*12.8f,0);U(cap(m,t,add(t,v(.6f,0,-q*(3.6f-.25f*abs(i)))),1.05f,.15f),MUSI);}}
  U((ell(sub(p,add(o,v(9,0,0))),v(10,7.5f,3.2f))+W)*.8f,MEAT);for(int q=-1;q<2;q+=2)for(int i=0;i<3;i++)U(len(sub(p,add(o,v(3+i*3.1f,q*(13.2f+.5f*i),6.5f-i*1.2f))))-(1.25f-.2f*i),GLOWM);}
 for(int i=0;i<12;i++){float q=i&1?1:-1;V a=v(14-i*3.2f,q*(13-.2f*i),27);U(bend(p,a,add(a,v(-1,q*1.4f,-6)),add(a,v(1.8f*sinf(PHB+i)*GOB-1,q*.5f,-11-6*hs(i,2,2))),.9f,.5f,.12f,.4f),WEEDM);}
 return h;}
/* ---- 72: a river sturgeon that got up and ran ---- */
static H scuS(V p){H h={1e9,0};float b=bx(sub(p,v(-2,0,36)),v(74,26,44),0);if(b>6)return (H){b,STURM};float bob=GOB*3*fabsf(sinf(PHB)),sw=sinf(PHB);V P=p;p.z-=bob;float W=fb(mul(p,.2f),3)-.5f;
 V B[7]={v(36,0,55-WB*12),v(20,0,51-WB*5),v(4,0,46),v(-14,0,43),v(-32,3*sw,42),v(-50,8*sw,46),v(-64,13*sw,54)};
 float d=tubeR(v(p.x,p.y,p.z),B,7,16,7.5f,12,1.8f);d=smin(d,ell(sub(p,v(6,0,43)),v(15,10.5f,12.5f)),5);
 V hd=v(38,0,55-WB*13);float j=WB;{float k=ell(sub(p,add(hd,v(2,0,0))),v(12,7.6f,6.6f));k=smin(k,cap(p,add(hd,v(8,0,1.5f)),add(hd,v(30,0,5)),4.6f,1.3f),3);d=smin(d,k,3);}
 d=smax(d,-ell(sub(p,add(hd,v(10,0,-6.5f))),v(6,4.2f,3.4f)),1);
 /* two big running legs, two little hooked arms */
 for(int q=-1;q<2;q+=2){float a=PHB+(q>0?0:3.14f),k=GOB*19*sinf(a),lf=GOB*13*fmaxf(0,cosf(a));V s=v(-3,q*9,42),e=v(13+k*.55f,q*14.5f,27+lf*.6f),w=v(-5+k*.8f-lf*.5f,q*14,13+lf),f=v(5+k,q*14,2.6f+lf*.8f);float l=bend(P,s,e,w,10.5f,5.4f,3,2.5f);l=smin(l,cap(P,w,f,2.9f,2.6f),1);d=smin(d,l,3);U(claws(P,f,1.6f,2.3f),HOOFM);U(shl(P,add(e,v(-3,q*2,5)),v(.5f,0,-1),v(.8f,q*.6f,.4f),9)*.7f,SCUTM);
  V s2=v(22,q*10,46-WB*4),e2=v(20,q*16,36),w2=v(30+WB*9,q*13,33+WB*8);float l2=bend(p,s2,e2,w2,3.6f,2.4f,1.9f,1);d=smin(d,l2,1.5f);for(int i=-1;i<2;i++)U(hornc(p,w2,add(w2,v(4,i*1.8f,1)),add(w2,v(7.5f,i*2.5f,-1.5f)),add(w2,v(8.5f,i*2.3f,-6.5f)),1.2f,.12f),HOOFM);}
 d+=W*.8f;U(pore(p,d,.22f)*.66f,STURM);
 /* five rows of plates */
 for(int i=0;i<11;i++){float t=.2f+i*.52f;V c=cr(B,7,t),c2=cr(B,7,t+.06f);V dr=nrm(sub(c,c2));dr=mul(dr,-1);float R=t<3?mx(8,12,ss(0,2.2f,t)):mx(12,2.3f,ss(3,6,t));float L=mx(11.5f,4.5f,ss(2.5f,6,t));if(len(sub(p,c))>34){U(len(sub(p,c))-28,SCUTM);continue;}U(shl(p,add(c,v(0,0,R-1.6f)),add(dr,v(0,0,.95f)),v(0,0,1),L*1.12f)*.62f,SCUTM);for(int q=-1;q<2;q+=2){U(shl(p,add(c,v(0,q*(R*.92f-1),R*.22f)),add(dr,v(0,q*.85f,.15f)),v(0,q,.25f),L*.78f)*.62f,SCUTM);if(t<4)U(shl(p,add(c,v(0,q*(R*.68f),-R*.70f)),add(dr,v(0,q*.4f,-.25f)),v(0,q*.7f,-.7f),L*.62f)*.62f,SCUTM);}}
 /* tail fin, uneven like the fish */
 {V c=B[6];V q=sub(p,c);q.y-=q.x*-.25f*sw;float up=poly((const float[][2]){{4,-3},{-6,10},{-20,25},{-15,8},{-9,0},{-12,-10},{-2,-6}},7,q.x,q.z);U(smax(up,fabsf(q.y)-.55f-.25f*fabsf(sinf((q.x+q.z*.6f)*1.3f)),.3f)*.7f,FINM);}
 /* a mouth that drops out on a stalk, and feelers */
 {V a=add(hd,v(10,0,-6)),e=add(a,v(4+j*13,0,-3-j*2));U(cap(p,a,e,3.4f,3.9f)+.3f*sinf(p.x*2.2f),PALEM);V q=sub(p,e);V ax=nrm(v(1,0,-.45f));float al=dot(q,ax),r=len(sub(q,mul(ax,al)));U(hypotf(r-4.3f,al-1.2f)-1.3f,PALEM);U(fmaxf(r-3.5f,fabsf(al-1.2f)-.4f),VOIDM);for(int i=0;i<10;i++){float g=i*.628f;V sd=v(.41f*sinf(g),cosf(g),.91f*sinf(g));V o=add(e,add(mul(sd,4),mul(ax,1.8f)));U(cap(p,o,add(o,add(mul(sd,-2.1f),mul(ax,1.3f))),.6f,.1f),BONEM);}}
 for(int i=0;i<4;i++){float y=(i-1.5f)*2.3f;V a=add(hd,v(19,y*.7f,.5f));U(bend(p,a,add(a,v(1,y*.5f,-6)),add(a,v(-2+2*sinf(PHB+i),y*.9f,-12)),.8f,.6f,.2f,.5f),PALEM);}
 for(int q=-1;q<2;q+=2){U(len(sub(p,add(hd,v(6.5f,q*6.3f,2.6f))))-1.5f,GLOWM);for(int i=0;i<4;i++)U(bend(p,add(hd,v(-5-i*2.6f,q*7.4f,3)),add(hd,v(-6.5f-i*2.6f,q*(10+i*.3f),-1)),add(hd,v(-5-i*2.6f,q*7.6f,-6)),1,.9f,.5f,.4f),GILLM);}
 return h;}
/* ---- 73: eels in one harness, galloping as one animal ---- */
static H ropS(V p){H h={1e9,0};float b=bx(sub(p,v(2,0,38)),v(66,34,50),0);if(b>6)return (H){b,EELM};float bob=GOB*2.2f*sinf(PHB*2);V P=p;p.z-=bob;float g=1e9;
 /* the trunk: nine strands laid like rope */
 {float t=cl((p.x+26)/52,0,1),r=mx(8.5f,11.5f,t),cz=44+7*t;for(int s=0;s<9;s++){V u=v(0,0,0);for(int i=0;i<=14;i++){float q=i/14.f,a=s*.698f+q*3.9f+.25f*sinf(PHB+s),R=mx(8.5f,11.5f,q)*(.55f+.45f*sinf(3.14f*(q*.86f+.07f)))+1.5f*sinf(s*2.1f);V w=v(-28+q*56,cosf(a)*R,44+7*q+sinf(a)*R);if(i)g=fminf(g,cap(p,u,w,3.7f,3.7f));u=w;}}U(ell(sub(p,v(0,0,47.5f)),v(24,r,r)),VOIDM);(void)cz;}
 /* legs are more of them, twisted in threes, ending on their own teeth */
 for(int i=0;i<4;i++){int F=i<2;float sd=i&1?-1:1,a=PHB+(i==0||i==3?0:3.14f),k=GOB*15*sinf(a),lf=GOB*9*fmaxf(0,cosf(a));V s=F?v(20,sd*8,47):v(-22,sd*7,43),e=F?v(24+k*.4f,sd*15,29+lf*.5f):v(-15+k*.4f,sd*14,27+lf*.4f),w=F?v(18+k*.8f,sd*14.5f,14+lf):v(-27+k*.8f,sd*13.5f,14+lf),f=v((F?23:-22)+k,sd*(F?15.5f:14),3+lf);V Q[4]={s,e,w,f};for(int j=0;j<3;j++){V u=s;for(int q=1;q<=10;q++){float t=q/10.f,an=j*2.094f+t*7,R=mx(4.2f,1.7f,t);V c=cr(Q,4,t*2.999f);V z=add(c,v(cosf(an)*R,sinf(an)*R,0));g=fminf(g,cap(P,u,z,mx(4,2.2f,t),mx(4,2.2f,t)));u=z;}}U(claws(P,f,1.1f,2.4f),BONEM);}
 /* loose ones */
 for(int i=0;i<7;i++){float q=i&1?1:-1,x=16-i*6.5f;V a=v(x,q*9,52),m=v(x-4,q*(17+2*sinf(PHB+i)),58+3*hs(i,1,1)),n=v(x-9,q*(20+3*sinf(PHB*1.3f+i)),50),e=v(x-10+3*sinf(PHB+i*2),q*24,45+12*hs(i,2,4));V Q[4]={a,m,n,e};g=fminf(g,tubeR(p,Q,4,8,2.9f,2.5f,1.9f));V dr=nrm(sub(e,n));U(len(sub(p,add(e,mul(dr,1.4f))))-1.55f,MEAT);for(int c=0;c<4;c++){float an=c*1.57f;V o=add(e,mul(dr,1.6f));U(cap(p,add(o,v(0,cosf(an)*1.5f,sinf(an)*1.5f)),add(o,add(mul(dr,2),v(0,cosf(an)*.8f,sinf(an)*.8f))),.4f,.08f),BONEM);}}
 {V Q[4]={v(-26,0,46),v(-38,4*sinf(PHB),48),v(-48,9*sinf(PHB+.6f),40),v(-60,12*sinf(PHB+1.2f),44)};g=fminf(g,tubeR(p,Q,4,10,6,4.2f,.8f));Q[1].y=-6;Q[2]=v(-46,-9,32);Q[3]=v(-54,-7*sinf(PHB),24);g=fminf(g,tubeR(p,Q,4,10,5,3.2f,.6f));}
 /* neck of five, one shared mouth */
 V e=v(50,0,54-WB*8);for(int s=0;s<5;s++){float a=s*1.257f+.3f;V Q[4]={v(20,cosf(a)*6,51+sinf(a)*6),v(31,cosf(a+.7f)*7.5f,60+sinf(a+.7f)*6.5f),v(41,cosf(a+1.4f)*6.4f,60-WB*4+sinf(a+1.4f)*6),v(48,cosf(a+2)*6.5f,54-WB*8+sinf(a+2)*6.5f)};g=fminf(g,tubeR(p,Q,4,9,4.4f,3.9f,3.9f));}
 {V ax=nrm(v(1,0,-.28f));V q=sub(p,e);float al=dot(q,ax),op=8+WB*3.2f,r=len(sub(q,mul(ax,al)));V u2=v(.27f,0,.96f);g=smin(g,hypotf(r-op,al)-2.9f,1.5f);U(fmaxf(r-op,fabsf(al+4.5f-.35f*r)-.7f)*.7f,MEAT);for(int k=0;k<3;k++){int n=14-k*4;for(int i=0;i<n;i++){float an=i*6.2832f/n+k*.2f,R=op-k*2.5f;V sd=add(v(0,cosf(an),0),mul(u2,sinf(an)));V o=add(e,add(mul(sd,R),mul(ax,1.4f-k*2.4f)));U(cap(p,o,add(o,add(mul(sd,-2.6f+.4f*k),mul(ax,2.1f))),.95f-.15f*k,.1f),BONEM);}}
  for(int s=-1;s<2;s+=2)for(int i=0;i<4;i++)U(len(sub(p,add(e,v(-4-i*3.4f,s*(9.6f-.2f*i),4.2f+i*1.1f))))-1.05f,GLOWM);}
 U(pore(p,g,.14f)*.8f,EELM);
 /* the harness holds the whole thing in shape */
 {V q=ry(sub(p,v(18,0,51)),.45f);float r=hypotf(q.z*.9f,q.y);U((hypotf(r-14.2f,q.x)-2.5f)*.8f,STRAP);U((hypotf(r-15.2f,q.x+1.2f)-.9f)*.8f,HUB);for(int s=-1;s<2;s+=2)U(hornc(p,v(12,s*5,65),v(10,s*7,71),v(8,s*9,75),v(10,s*10.5f,79),1.3f,.9f),HUB);q=sub(p,v(-13,0,45.5f));r=hypotf(q.y,q.z);U(bx(v(r-13,q.x,0),v(.7f,1.9f,1),.3f)*.8f,STRAP);}
 for(int q=-1;q<2;q+=2)U(cap(p,v(14,q*14.5f,46),v(-30,q*15,37),.95f,.95f),IRONM);
 return h;}
/* ---- 74: the thing under the river stones, grown to the size of a horse ---- */
static H dobS(V p){H h={1e9,0};float b=bx(sub(p,v(0,0,26)),v(78,40,40),0);if(b>6)return (H){b,HELM_};float W=fb(mul(p,.25f),3)-.5f,sw=sinf(PHB);V P=p;
 /* long flat segments, front end reared */
 V S[12];for(int i=0;i<12;i++){float t=i/11.f;S[i]=v(25-i*7.1f,(3+5*t)*sinf(PHB-i*.55f)*(GOB*.8f+.35f),17+19*ss(.42f,0,t)+WB*6*ss(.3f,0,t)+(i>9?(i-9)*2.5f:0));}
 for(int i=0;i<12;i++){float t=i/11.f,R=(i<3?13.5f-i*.3f:13.2f*(1-.55f*(t-.2f)));V q=sub(p,S[i]);if(len(q)>30){U(len(q)-22,HELM_);continue;}V nx=sub(S[i>0?i-1:0],S[i<11?i+1:11]);q=ry(q,-atan2f(nx.z,nx.x)*-1);float e=ell(q,v(6.6f,R,R*.62f));U((e+W*.6f)*.8f,HELD);V m=sub(q,v(-.5f,0,R*.12f));float pl=ell(m,v(6.9f+(i<3?2.2f:0),R*1.05f,R*.66f));pl=smax(pl,-(m.z-R*.02f),.5f);pl+=.45f*ss(.9f,0,fabsf(m.y))*-1;pl=pore(p,pl,.28f);U(pl*.66f,HELM_);if(len(q)<24)for(int j=0;j<6;j++){float y=(j-2.5f)*R*.32f;V o=add(S[i],v(-5,y,sqrtf(fmaxf(.1f,1-y*y/(R*R*1.1f)))*R*.66f+R*.1f));U(cap(p,o,add(o,v(-3.4f,y*.12f,2.4f)),.5f,.08f),HELD);}
  for(int s=-1;s<2;s+=2){if(i>2&&i<11){V a=add(S[i],v(0,s*R*.95f,-1)),k=add(a,v(-2,s*6.5f,3)),f=add(a,v(-5+1.5f*sinf(PHB-i),s*(13-.5f*i),-3-2*sinf(PHB-i*.7f)*GOB));U(bend(p,a,k,f,2.3f,1.5f,.2f,.8f),PALEM);for(int j=0;j<5;j++){float an=j*1.25f;V o=add(a,v(-1,s*2.2f,-3));U(cap(p,o,add(o,v(cosf(an)*3.2f,s*(1.5f+sinf(an)*1.4f),-2.6f+sinf(an)*1.6f)),.75f,.3f),GILLM);}}
   else if(i<3){V c=add(S[i],v(1,s*R*.95f,R*.25f));U(hornc(p,c,add(c,v(-1,s*4,2)),add(c,v(-4,s*7,3)),add(c,v(-8,s*8,2)),2.2f,.15f),HELM_);}}}
 /* six running legs */
 for(int i=0;i<6;i++){float sd=i&1?-1:1;int r=i/2;float a=PHB+((r+(i&1))&1?3.14f:0),k=GOB*10*sinf(a),lf=GOB*8*fmaxf(0,cosf(a));V s=add(S[r],v(0,sd*9,-5)),e=v(s.x+(6-r*7)+k*.4f,sd*(25+r),s.z+10-r*1.5f+lf*.5f),w=v(s.x+(12-r*13)+k*.8f,sd*(32+r*1.5f),14+lf),f=v(s.x+(13-r*15)+k,sd*(33+r*1.5f),1+lf);float l=bend(P,s,e,w,4.6f,3.3f,2.1f,1);U(l,HELM_);U(cap(P,w,f,2,.35f),HELM_);U(hornc(P,e,add(e,v(-1,sd*1,2)),add(e,v(-2,sd*2,4)),add(e,v(-4,sd*2.5f,6)),1.5f,.15f),HELM_);}
 /* square head, sideways jaws made for picking things up */
 V c=add(S[0],v(14,0,1));{V q=sub(p,c);q=ry(q,.16f);float k=bx(q,v(9.5f,12.5f-.12f*q.x,6),4);k-=.5f*ss(.8f,0,fabsf(fabsf(q.y)-4.5f))*0;U(pore(p,k+W*.5f,.28f)*.75f,HELM_);for(int s=-1;s<2;s+=2){for(int i=0;i<4;i++)U(len(sub(q,v(6-i*2.5f,s*(12.1f-.1f*i),2.6f-.4f*(i&1)*3)))-1.15f,GLOWM);
   float o=WB*9;U(hornc(p,add(c,v(8,s*8,-1)),add(c,v(18,s*(14+o),-.5f)),add(c,v(29,s*(11+o),-2)),add(c,v(36,s*(2.5f+o*.9f),-4)),4.1f,.5f),HELD);for(int i=0;i<4;i++){V g=add(c,v(15+i*4.6f,s*(11+o-i*.9f-(i>2?1.5f:0)),-1-i*.5f));U(cap(p,g,add(g,v(2.2f,-s*4.6f,0)),1.6f,.2f),HELD);}
   U(hornc(p,add(c,v(9,s*5,4)),add(c,v(16,s*8,10)),add(c,v(21,s*11,13+2*sw)),add(c,v(27,s*15,12)),.95f,.25f),HELM_);}
  U(ell(sub(q,v(9.5f,0,-2)),v(2.5f,5,2.6f)),MEAT);}
 for(int s=-1;s<2;s+=2){V a=add(S[11],v(-4,s*3,0));U(hornc(p,a,add(a,v(-6,s*3,2)),add(a,v(-12,s*4,7)),add(a,v(-13,s*2,13)),2.2f,.25f),HELM_);}
 return h;}
