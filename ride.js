// Slack Water: the way through. Seven seconds down a brick culvert that has come loose from the ground, with the altar's spiral burning in its walls.
const RIDEV = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',
  RIDEF = `precision highp float;
uniform vec2 R; uniform float T, go, fl;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.1+7.)*.27+ns(p*4.3+3.)*.15+ns(p*8.7)*.08;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 path(float z){return vec2(sin(z*.085)*1.5+sin(z*.031)*2.2,cos(z*.069)*1.1+sin(z*.043)*.9);}
float SP; vec3 BR; float ID;
// distance across the wall from the nearest arm of the spiral
float arm(float a,float z){float s=a/6.28318*2.+z*.115;return abs(fract(s)-.5)*2.;}
float wall(vec3 p){vec2 q=p.xy-path(p.z);float a=atan(q.y,q.x),r=length(q),z=p.z;
  float open=smoothstep(.45,.8,ns(vec2(a*1.3+floor(z*.05)*3.,z*.17)));
  float row=floor(z/.46),u=a/6.28318*30.+mod(row,2.)*.5;vec2 id=vec2(mod(floor(u),30.),row),f=vec2(fract(u)-.5,fract(z/.46)-.5);
  float hv=h1(id+.37);vec2 e=abs(f);float br=smoothstep(.5,.43,e.x)*smoothstep(.5,.38,e.y);
  float gone=step(.93-.22*open,hv),out_=(hv-.5)*.11+open*max(0.,h1(id+9.)-.45)*.42;
  float d=2.25-r-br*(.10+out_)*(1.-gone)+gone*.22;
  float s=arm(a,z);SP=s;BR=vec3(hv,br*(1.-gone),gone);
  d+=smoothstep(.17,.05,s)*.17;                       // the burned channel
  float rb=abs(fract(z/9.)-.5)*9.;                    // iron ribs that held it up once
  float ir=max(rb-.17,1.98-r);ir=max(ir,r-2.4);ID=0.;if(ir<d){d=ir;ID=1.;}
  return d;}
float junk(vec3 p){float c=floor(p.z/2.6),z=(fract(p.z/2.6)-.5)*2.6;float k=h1(vec2(c,3.1)),a=k*6.283+T*(k-.5)*.9,rr=.75+h1(vec2(c,7.7))*.75;vec3 q=vec3(p.xy-path(p.z)-vec2(cos(a),sin(a))*rr,z);
  q.xy=rot(T*(1.+k*2.)+c)*q.xy;q.yz=rot(T*(.7+k)+c*2.)*q.yz;float m=h1(vec2(c,1.3));vec3 s=m<.55?vec3(.16,.075,.08):m<.8?vec3(.34,.035,.055):vec3(.045,.17,.17);
  vec3 b=abs(q)-s;return length(max(b,0.))+min(max(b.x,max(b.y,b.z)),0.)-.012;}
float map(vec3 p){float w=wall(p),j=junk(p);if(j<w){ID=2.;return j;}return w;}
void main(){vec2 u=(gl_FragCoord.xy*2.-R)/min(R.x,R.y);float q=T/7.;vec3 col=vec3(0.);
  vec3 ro=vec3(path(go)+vec2(sin(T*3.1),cos(T*2.3))*.05,go);vec3 fw=normalize(vec3(path(go+3.2),go+3.2)-ro);
  float roll=sin(T*.9)*.28+(path(go+2.).x-path(go).x)*.16;vec3 rt=normalize(cross(vec3(sin(roll),cos(roll),0.),fw)),up=cross(fw,rt);
  float fov=1.25-.35*q*q;vec3 rd=normalize(fw*fov+rt*u.x+up*u.y);
  float t=.12,d=0.,gl=0.,em=0.;vec3 p;float id=0.;
  for(int i=0;i<62;i++){p=ro+rd*t;d=map(p);id=ID;gl+=exp(-SP*7.)*exp(-abs(d)*2.6)*.030*exp(-t*.055);if(d<.004*(1.+t*.6)||t>46.)break;t+=d*.68;}
  float pul=.82+.18*sin(T*8.-p.z*.55),fog=exp(-t*.062);
  if(t<46.){d=map(p);id=ID;float s=SP;vec3 b=BR;vec2 e=vec2(.012+.0015*t,0.);vec3 n=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));
    vec2 w=p.xy-path(p.z);float a=atan(w.y,w.x);vec2 uv=vec2(a*3.4,p.z*1.7);float g=fb(uv*2.2);vec3 al;
    if(id<.5){al=mix(vec3(.21,.085,.062),vec3(.125,.062,.052),b.x);al=mix(al,vec3(.25,.15,.10),step(.86,b.x)*.6);al=mix(vec3(.085,.078,.070),al,b.y);al*=.55+.9*g;al=mix(al,vec3(.018,.015,.015),smoothstep(.45,.75,fb(uv*.45+4.))*.75);al=mix(al,vec3(.05,.075,.055),smoothstep(.56,.72,fb(uv*.8+11.))*.6*step(s,2.));}
    else if(id<1.5){al=mix(vec3(.05,.05,.053),vec3(.15,.062,.03),smoothstep(.4,.62,g));}
    else al=mix(vec3(.20,.085,.06),vec3(.15,.115,.075),h1(vec2(floor(p.z/2.6),1.3)))*(.6+.7*g);
    float ao=clamp(map(p+n*.16)/.16,0.,1.)*.75+.25;
    vec3 L=normalize(ro+up*.25-p);float df=max(dot(n,L),0.);vec3 H=normalize(L-rd);float sp=pow(max(dot(n,H),0.),26.);
    col=al*vec3(1.25,1.1,.95)*df*2.6/(1.+t*t*.11)*ao+vec3(.30,.26,.22)*sp*.55/(1.+t*t*.16);
    float near=exp(-max(s-.05,0.)*6.5);col+=al*vec3(1.,.19,.07)*near*3.4*pul*ao;                       // fire on the bricks beside it
    float back=pow(max(dot(n,normalize(vec3(path(p.z+5.),p.z+5.)-p)),0.),1.);col+=al*vec3(1.,.30,.13)*back*(.55+1.5*q*q)*ao; // and from the far end
    if(id<.5){float hot=smoothstep(.15,.02,s);float cr=fb(vec2(a*7.,p.z*2.6-T*1.3));em=hot*(.25+1.5*smoothstep(.30,.62,cr));col=mix(col,vec3(.03,.006,.004),smoothstep(.22,.13,s)*.8);col+=mix(vec3(1.,.10,.025),vec3(1.,.58,.26),smoothstep(.72,1.15,em))*em*1.35*pul;}}
  vec3 far=mix(vec3(.050,.010,.009),vec3(.62,.15,.07),smoothstep(.35,1.,q));vec2 c2=vec2(dot(vec3(path(go+26.),go+26.)-ro,rt),dot(vec3(path(go+26.),go+26.)-ro,up))/26.*fov;
  col=mix(far*(.25+1.1*exp(-length(u-c2)*2.6)),col,fog);col+=vec3(1.,.16,.05)*gl*pul*.85;
  float end=exp(-length(u-c2)*(7.-5.6*q*q));col+=vec3(1.,.48,.25)*end*(.10+1.25*q*q*q);
  // embers coming past
  for(int i=0;i<3;i++){float k=float(i),z=fract(T*(.55+q*.5)+k*.333);vec2 g=(u-c2*(1.-z))*rot(k*1.7+go*.01)*(6.5-5.6*z);vec2 ci=floor(g),cf=fract(g)-.5;float hh=h1(ci+k*19.+floor(T*(.55+q*.5)+k*.333)*7.);if(hh>.80){vec2 o=(vec2(h1(ci+3.),h1(ci+8.))-.5)*.6;vec2 dir=normalize(u-c2+1e-4);vec2 dd=cf-o;dd-=dir*clamp(dot(dd,dir),-.10*z,.10*z);col+=vec3(1.,.42,.14)*smoothstep(.055,.0,length(dd))*z*(1.-z)*3.;}}
  col*=1.-.52*smoothstep(.75,1.95,length(u*vec2(min(R.x,R.y)/R.x*1.15,1.)));col=col*(1.+.35*col)/(1.+col*.95);col=pow(col,vec3(.80));
  col+=(h1(gl_FragCoord.xy+fract(T)*91.)-.5)*.045;col=mix(col,vec3(1.,.30,.17),max(0.,1.-T*2.2)*.85);col=mix(col,mix(vec3(1.,.34,.2),vec3(1.,.90,.80),fl),smoothstep(6.3,6.95,T));gl_FragColor=vec4(col,1.);}`;
let RGL = null;
function rideGL() {
  // built once, kept for next time; false where there is no graphics card to ask
  if (RGL !== null) {
    if (RGL && RGL.g.isContextLost()) RGL = null;
    else return RGL;
  }
  try {
    const c = document.createElement('canvas'),
      g = c.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!g) return (RGL = false);
    const sh = (k, s) => {
        const o = g.createShader(k);
        g.shaderSource(o, s);
        g.compileShader(o);
        if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw g.getShaderInfoLog(o);
        return o;
      },
      P = g.createProgram();
    g.attachShader(P, sh(g.VERTEX_SHADER, RIDEV));
    g.attachShader(P, sh(g.FRAGMENT_SHADER, RIDEF));
    g.linkProgram(P);
    if (!g.getProgramParameter(P, g.LINK_STATUS)) throw g.getProgramInfoLog(P);
    g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    g.enableVertexAttribArray(0);
    g.bindAttribLocation(P, 0, 'p');
    const at = g.getAttribLocation(P, 'p');
    g.enableVertexAttribArray(at);
    g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0);
    return (RGL = {
      c,
      g,
      u: Object.fromEntries(['R', 'T', 'go', 'fl'].map(n => [n, g.getUniformLocation(P, n)])),
      k: 1
    });
  } catch (e) {
    RGL = false;
    window.RIDEERR = String(e);
    return false;
  }
}
{
  const f0 = rideFrame;
  rideFrame = now => {
    const r = riding;
    if (!r) return;
    const Z = calm ? null : rideGL();
    if (!Z) return f0(now);
    if (!G || G.dead) {
      riding = null;
      $('#ride').hidden = true;
      return;
    }
    const t = (now - r.t0) / 1000;
    if (t >= RIDE) return rideEnd();
    if (!r.gl) {
      r.gl = 1;
      const w = Math.min(960, Math.max(400, LW * 0.62 * U));
      r.W = w;
      r.H = (w * r.h) / r.w;
      r.ms = [];
    }
    const dt = now - (r.at || now - 16);
    r.at = now;
    r.ms.push(dt);
    if (r.ms.length > 8) {
      const m = r.ms.sort((a, b) => a - b)[4];
      r.ms = [];
      if (m > 27 && Z.k > 0.42) Z.k *= 0.8;
    } // a slow phone draws it smaller, never slower
    const { g, c, u } = Z,
      W = Math.round(r.W * Z.k),
      H = Math.round(r.H * Z.k);
    if (c.width !== W || c.height !== H) {
      c.width = W;
      c.height = H;
    }
    g.viewport(0, 0, W, H);
    g.uniform2f(u.R, W, H);
    g.uniform1f(u.T, t);
    g.uniform1f(u.go, t * 6.5 + t * t * 1.35);
    g.uniform1f(u.fl, SET.flash ? 1 : 0);
    g.drawArrays(g.TRIANGLES, 0, 3);
    r.g.imageSmoothingQuality = 'high';
    r.g.drawImage(c, 0, 0, r.w, r.h);
    if ((r.bz || 0) < t) {
      r.bz = t + 0.9;
      padBuzz(30);
    }
    requestAnimationFrame(rideFrame);
  };
}
