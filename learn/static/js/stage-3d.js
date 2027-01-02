// learn.yotsubashader.com — extra kinds for the listen "stage" of the advanced tutorial (loaded before stage.js).
//   model  the tutorial's 3D models (static/models) drawn live with the chapter's own maths, on one shared WebGL2 canvas
//   graph  a function drawn as a curve, with a point that goes from the input to the output
//   vec    arrows on a surface (normal, light, view…) with their angle and their dot
//   flow   boxes, pictures or models joined by arrows (inheritance trees, passes)
//   rows   a table whose cells appear one by one
//   clip   a Shader Viewer or Blender recording that keeps in step with the narration
//   mesh   a model while it is being made: points, edges, faces, UV map and bones (tutorial `blender`)
// Numbers that change with the narration are "tracks": 0.5, or [start, [beat, value, seconds], …], or { loop: [from, to, seconds] }.
window.stageKinds = (H) => {
  const { clamp, ease, easeIO, prog, lerp, h, fit, DPR, C, rr, font, dot, canvasKind, item, reduce } = H;
  const PINK = '#ff7ab2', VIOLET = '#c5a3ff', MINT = '#62f0d0', WHITE = '#f2f2f7', GREY = '#a0a0b4', DIM = '#4a4a5c';
  const COL = { pink: PINK, violet: VIOLET, mint: MINT, white: WHITE, grey: GREY, dim: DIM, sun: '#ffd479' };
  const col = (c, d = PINK) => COL[c] || c || d;
  const at = (api, v, d) => (v == null ? d : api.at(v));
  const track = (s, api) => {
    if (s == null) return () => 0;
    if (typeof s === 'number') return () => s;
    if (s.loop) { const [a, b, d] = s.loop, from = at(api, s.at, 0); return (t) => (reduce.matches ? (a + b) / 2 : lerp(a, b, (Math.max(0, t - from) / d) % 1)); }
    if (s.wave) { const [a, b, d] = s.wave; return (t) => (reduce.matches ? b : lerp(a, b, 0.5 - 0.5 * Math.cos((t / d) * Math.PI * 2))); }
    const K = s.slice(1).map(([b, v, d = 1, kind]) => ({ a: api.at(b), v, d, lin: kind === 'lin' })).sort((x, y) => x.a - y.a);
    return (t) => { let v = s[0]; for (const k of K) { if (t < k.a) break; v = lerp(v, k.v, k.lin ? prog(t, k.a, k.d) : easeIO(prog(t, k.a, k.d))); } return v; };
  };
  const K = {};

  /* ================================================================== model */
  const LIB = `
float az(vec3 c){vec3 p=fract(c*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float sn(vec3 p){vec3 c=floor(p),f=fract(p),u=f*f*(3.-2.*f);
 float a=mix(az(c),az(c+vec3(1,0,0)),u.x),b=mix(az(c+vec3(0,1,0)),az(c+vec3(1,1,0)),u.x),d=mix(az(c+vec3(0,0,1)),az(c+vec3(1,0,1)),u.x),e=mix(az(c+vec3(0,1,1)),az(c+vec3(1,1,1)),u.x);
 return mix(mix(a,b,u.y),mix(d,e,u.y),u.z);}
float fb(vec3 p,int n){float s=0.,f=.5,t=0.;for(int i=0;i<n;i++){s+=sn(p)*f;t+=f;p=p*2.03+17.1;f*=.5;}return s/t;}
float sat(float x){return clamp(x,0.,1.);}
float hexa(vec2 p){vec2 s=vec2(1.,1.7320508),a=p-s*floor(p/s+.5),q=p-s*.5,b=q-s*floor(q/s+.5);vec2 k=mix(a,b,step(dot(b,b),dot(a,a))),l=abs(k);return .5-max(l.x,l.x*.5+l.y*.8660254);}
float ln(float d,float g){d=abs(d);return 1.-smoothstep(g*.3,g,d)+.35*exp(-d*28.);}
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
float poly(vec2 p,float n,float r){float s=6.2831853/n,a=atan(p.y,p.x),d=a-s*floor(a/s+.5);return length(p)*cos(d)-r;}
float marks(vec2 p,float n,float r,float l){float a=atan(p.y,p.x)/6.2831853*n,k=floor(a),s=abs(fract(a)-.5),z=fract(sin(k*12.9898)*43758.547),w=.08+z*.3;return (1.-smoothstep(w,w+.04,s))*(1.-smoothstep(l,l+.006,abs(length(p)-r)));}
vec3 raw(vec3 c){vec3 y=min(pow(clamp(c,0.,1.),vec3(2.2)),.97),a=2.51-2.43*y,b=.03-.59*y;return (-b+sqrt(b*b+4.*a*.14*y))/(2.*a)/.8;}
vec3 grey(float x){return raw(vec3(sat(x)));}`;
  const UNI = 'uniform mat4 uVP;uniform mat3 R;uniform vec3 Cam,Lt,Rt,Up;uniform float T,A,B,C,D,E,F,uO,uV;uniform sampler2D tCol,tRM,tNor,tStar;';
  const VS = (x) => `#version 300 es
precision highp float;layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aU;${UNI}
out vec3 L,P,N;out vec2 U;out vec4 X;${LIB}
void main(){vec3 p=aP,n=aN,l=aP;X=vec4(0);U=aU;float i=float(gl_InstanceID);${x.vert || ''}
L=l;P=R*p;N=R*n;${x.place || ''}gl_Position=uVP*vec4(P,1);gl_PointSize=${x.size || '2.'};${x.geo === 'screen' ? 'gl_Position=vec4(aP.xy,0,1);' : ''}}`;
  const FS = (x) => `#version 300 es
precision highp float;in vec3 L,P,N;in vec2 U;in vec4 X;out vec4 o;${UNI}
vec3 G,V;${LIB}
vec3 col(){return pow(texture(tCol,U).rgb,vec3(2.2));}
float rough(){return max(texture(tRM,U).g,.05);}
float metal(){return texture(tRM,U).b;}
vec3 nrm(float k){vec3 m=texture(tNor,U).xyz*2.-1.,px=dFdx(P),py=dFdy(P);vec2 ux=dFdx(U),uy=dFdy(U);vec3 sy=cross(py,G),sx=cross(G,px),t=sy*ux.x+sx*uy.x,b=sy*ux.y+sx*uy.y;float g=sqrt(max(max(dot(t,t),dot(b,b)),1e-20));return normalize((t*m.x-b*m.y)*(k/g)+G*m.z);}
vec3 fres(float c,vec3 f){return f+(1.-f)*pow(1.-c,5.);}
vec3 env(vec3 d,float r){float b=mix(.05,.9,r);vec3 c=mix(vec3(.05,.045,.04),vec3(.35,.45,.6),smoothstep(-b,b,d.y));return c+vec3(.45,.4,.35)*exp(-abs(d.y)*mix(9.,2.,r));}
float ggx(float nh,float r){float a=r*r,a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(3.14159*d*d);}
float vis(float nl,float nv,float r){float k=(r+1.)*(r+1.)/8.;return nl/(nl*(1.-k)+k)*nv/(nv*(1.-k)+k);}
vec3 pbr(vec3 n,vec3 bc,float r,float m){vec3 h=normalize(Lt+V);float nl=max(dot(n,Lt),0.),nv=max(dot(n,V),.001),nh=max(dot(n,h),0.),hv=max(dot(h,V),0.);
 vec3 f0=mix(vec3(.04),bc,m),f=fres(hv,f0);vec3 s=f*(ggx(nh,r)*vis(nl,nv,r)/(4.*nl*nv+.001)),d=bc*(1.-f)*((1.-m)/3.14159);
 return (d+s)*vec3(1.,.96,.9)*(nl*4.)+bc*(1.-m)*env(n,1.)*.5+fres(nv,f0)*(1.-r*.6)*env(reflect(-V,n),r);}
vec3 lit(vec3 n){return pbr(n,col(),rough(),metal());}
${x.lib || ''}
${x.views.map((v, i) => `vec3 v${i}(){${v.frag}}`).join('\n')}
void main(){G=normalize(N);V=normalize(Cam-P);if(${x.two ? 'true' : 'false'}&&dot(G,V)<0.)G=-G;vec3 c=vec3(0);
${x.views.map((v, i) => `{float w=1.-min(abs(uV-${i}.),1.);if(w>0.)c+=v${i}()*w;}`).join('')}
o=${x.add ? 'vec4(c*uO,0.)' : 'vec4(c,uO)'};}`;
  // the shaders of the chapters; A is the value the game controls (Progress, Charge, Opening…)
  const HIT = 'const vec3 hp=vec3(0.,.3,.5);';
  const ENER = 'float ener(vec3 p){float a=mix(-1.3,1.3,A);return smoothstep(a-.3,a+.3,p.y+(fb(p*3.,3)-.5)*.4);}';
  const FROZ = 'float froz(vec3 p){float l=A*1.5-.25;return 1.-smoothstep(l-.04,l+.04,p.y*.5+.5+(fb(p*4.,4)-.5)*.45);}';
  const LOOK = `vec3 look(vec2 u,float v,vec3 a,vec3 b){float f=texture(tStar,u).r,l=v*.75,k=smoothstep(l,l+.35,f);vec3 c=mix(a,b,v);vec3 r=c*k+vec3(1.)*(smoothstep(.8,1.,f)*(1.-v)*1.5)+c*(f*f*.8);return r*(smoothstep(0.,.08,v)*(1.-v)*(1.-v)*2.);}`;
  const FX = {
    normals: { frag: 'return raw(G*.5+.5);' },
    clay: { frag: 'float d=max(dot(G,Lt),0.);return vec3(.42,.4,.44)*(d*1.1+.16);' },
    real: { frag: 'return lit(nrm(1.));' },
    basic: { frag: 'float d=max(dot(G,Lt),0.);vec3 h=normalize(Lt+V);return col()*(d*2.6+.25)+vec3(pow(max(dot(G,h),0.),60.)*1.6);' },
    hit: {
      lib: HIT,
      vert: `vec3 q=p-vec3(0.,.3,.5);float d=max(length(q),.001),r=(1.-A)*(1.-A),k=d*16.-A*25.,s=B*r*exp(-d*1.5),e=s*(16.*cos(k)-1.5*sin(k));vec3 g=q/d*e;p+=n*(s*sin(k));if(C>.5)n=normalize(n-(g-n*dot(g,n)));`,
      frag: 'vec3 n=nrm(1.);float r=(1.-A)*(1.-A),d=length(L-hp),a=exp(-abs(d-A*2.2)*9.),k=pow(1.-sat(dot(n,V)),2.);vec3 c=vec3(1.,.25,.1);return lit(n)+c*((a*2.4+k*.8)*r)+vec3(a*a*.8*r);',
    },
    dissolve: { two: 1, frag: 'float r=fb(L*3.5,4)-mix(.15,.85,A);if(r<0.)discard;float c=1.-smoothstep(0.,.05,r);return lit(nrm(1.))+vec3(1.,.35,.05)*(c*c*12.);' },
    materialize: {
      vert: `float a=mix(-1.3,1.3,A),e=smoothstep(a-.3,a+.3,p.y+(fb(p*3.,3)-.5)*.4);p+=n*(e*sn(p*6.+vec3(0.,T*1.5,0.))*.18);`, two: 1, lib: ENER,
      frag: 'float e=ener(L),r=fb(L*7.+vec3(0.,-T*.4,0.),3)-e*.85;if(r<0.)discard;vec3 n=nrm(1.);float k=pow(1.-sat(dot(n,V)),2.),c=1.-smoothstep(0.,.12,r);vec3 q=vec3(.1,.65,1.);return mix(lit(n),q*(c*c*4.+k*1.6+.06),e)+q*(c*c*6.*sat(e*4.));',
    },
    veins: {
      lib: `float lines(vec3 p,float f){return pow(1.-abs(fb(p,4)*2.-1.),f);}
vec3 warp(vec3 p,float t){return p+(vec3(fb(p+vec3(0.,-t,0.),3),fb(p+vec3(5.2,-t,1.3),3),fb(p+vec3(2.8,-t,7.1),3))-.5)*1.6;}`,
      frag: `vec3 n=nrm(1.);float t=T*.7;vec3 q=warp(L*3.,t);float g=lines(q+vec3(0.,-t,0.),26.),f=lines(q*2.7+vec3(0.,-t*2.,0.),39.),pu=pow(fract(L.y*.5-T*.45),6.);
vec3 c=mix(CA,CB,sat(L.y*.5+.5));float k=pow(1.-sat(dot(n,V)),3.),e=g*(.8+pu*4.)+f*.25+k*(.25+pu*.8);return lit(n)*mix(1.,.45,A)+c*(e*2.4*A)+vec3(g*g*pu*5.*A);`,
      defs: { CA: 'vec3(.05,.45,1.)', CB: 'vec3(.75,.2,1.)' },
    },
    aura: {
      add: 1, inst: 16, depth: false,
      vert: 'float c=i/16.;p+=n*(.2*c);p.y+=.3*c*c;l=p;X.x=c;',
      frag: 'float c=X.x,r=fb(L*vec3(5.,2.,5.)-vec3(0.,T*1.6,0.),3),f=smoothstep(c*.55+.2,c*.55+.5,r)*abs(dot(G,V))*(1.-c);return mix(CA,CB,sqrt(c))*(f*A*1.9/16.);',
      defs: { CA: 'vec3(.35,.75,1.)', CB: 'vec3(.55,.1,1.)' },
    },
    galaxy: {
      lib: `vec3 ry(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x+s*v.z,v.y,c*v.z-s*v.x);}
float fog(vec3 p){float r=length(p.xz);vec3 g=ry(p,2.6*(1.-r)+T*.25);return max(fb(g*vec3(3.2,4.5,3.2),4)-.45,0.)*3.*exp(-dot(p,p)*1.6);}
float star(vec3 p,float s){vec3 c=floor(p*s),d=fract(p*s)-.5;float a=az(c+.5);return step(.93,a)*(.6+.4*sin(T*3.+a*60.))*(1.-smoothstep(0.,.28,length(d)));}
vec3 inside(int n){vec3 cam=transpose(R)*Cam,d=normalize(L-cam),s=vec3(0.);float g=1.,st=.045;for(int i=0;i<n;i++){vec3 p=L+d*(st*(float(i)+.5));float f=fog(p)*2.2,k=exp(-dot(p,p)*5.);vec3 c=mix(vec3(.16,.12,.9),vec3(1.,.4,.15),k)*(f*(.5+k*2.6))+vec3(.9,.95,1.)*(star(p,13.)*7.);s+=c*(g*st);g*=exp(-f*st*1.4);}return s;}`,
      frag: `vec3 s=inside(40),n=nrm(1.);float r=fb(L*2.4,4),l=mix(.2,.8,A),o=1.-smoothstep(l-.015,l+.015,r),f=exp(-abs(r-l)*95.),b=pow(1.-sat(dot(n,V)),4.);return mix(lit(n)*.7,s*1.5+vec3(.16,.12,.9)*(b*1.5),o)+vec3(1.,.4,.15)*(f*3.*step(.001,A));`,
    },
    shield: {
      geo: 'sphere', add: 1, depth: false,
      vert: 'l=normalize(p);n=l;p=l*1.25;',
      lib: `float net(vec3 p,float c){vec3 w=pow(abs(p),vec3(8.));w/=w.x+w.y+w.z;return dot(w,1.-smoothstep(vec3(0.),vec3(.06),vec3(hexa(p.yz*c),hexa(p.zx*c),hexa(p.xy*c))));}
vec3 film(float c,float g){float s=(1.-c*c)/(1.33*1.33),w=2.*1.33*g*sqrt(1.-s);return cos(vec3(6.28318*w)/vec3(650.,532.,450.)+3.14159)*.5+.5;}`,
      frag: `vec3 p=normalize(L);float nv=abs(dot(G,V)),k=pow(1.-nv,3.),q=(1.-A)*(1.-A)*step(.001,A),d=acos(clamp(dot(p,normalize(vec3(.5,.4,.75))),-1.,1.)),a=exp(-abs(d-A*2.5)*9.)*q,z=exp(-d*3.5)*q,m=net(p,7.);
vec3 c=CA,l=c*(k*.9+m*(.12+k*.8))+film(nv,420.+(fb(p*2.+T*.1,3)-.5)*300.)*(k*.3+.015)+c*(m*(z*4.+a*7.)+a*.8)+vec3(a*m*3.);
float y=p.y*.5+.5+(sn(p*8.)-.5)*.15,b=B*1.3-.15;return l*step(y,b)+c*(exp(-abs(y-b)*45.)*step(B,.999)*5.);`,
      defs: { CA: 'vec3(.15,.5,1.)' },
    },
    seal: {
      geo: 'quad', add: 1,
      vert: 'p=vec3(p.x,0.,-p.y)*1.7;p.y=-1.;n=vec3(0.,1.,0.);',
      frag: `vec2 p=L.xy;float r=length(p),d=ln(r-.92,.008)+ln(r-.76,.005)+ln(r-.36,.006);d+=ln(poly(rot(p,T*.25),3.,.37),.006)*step(r,.76)+ln(poly(rot(p,T*.25+1.0472),3.,.37),.006)*step(r,.76)+ln(poly(rot(p,-T*.4),4.,.25),.005)*step(r,.36);d+=marks(rot(p,-T*.15),40.,.84,.045)*1.1+marks(rot(p,T*.3),12.,.56,.02);
float w=fract(T*.35),a=exp(-abs(r-w)*22.)*(1.-w),g=atan(p.y,p.x)/6.2831853+.5;vec3 c=CA*(d*(.8+a*4.))+CB*(exp(-r*2.6)*.55+a*.7);return c*step(g,A)*(1.-smoothstep(.93,1.,r));`,
      defs: { CA: 'vec3(.3,.6,1.)', CB: 'vec3(.5,.15,1.)' },
    },
    particle: { // B: life, from 0 to 1
      geo: 'quad', add: 1, depth: false, lib: LOOK,
      place: 'vec2 q=rot(aP.xy,B*1.2)*mix(.6,1.,sqrt(B))*.95;P=Rt*q.x+Up*q.y;',
      frag: 'return look(U,B,CA,CB);', defs: { CA: 'vec3(.4,.8,1.)', CB: 'vec3(.5,.1,1.)' },
    },
    rise: { // A: how many of the instances are shown; MOVE computes the centre c from the life v and the particle number i
      geo: 'quad', add: 1, inst: 700, lib: LOOK,
      place: `float v=fract(T*.3*mix(.6,1.4,az(vec3(i,1.,7.)+.5))+az(vec3(i,2.,7.)+.5));vec3 c;MOVE
float z=az(vec3(i,6.,7.)+.5);vec2 q=rot(aP.xy,i)*SIZE*mix(.3,1.8,z*z*z);P=R*c+Rt*q.x+Up*q.y;if(i>=A*700.)P=vec3(1e3);X=vec4(v,z,0,0);`,
      frag: 'return look(U,X.x,CA,CB);',
      defs: { CA: 'vec3(.45,.85,1.)', CB: 'vec3(.6,.15,1.)', SIZE: '.05', MOVE: 'float g=az(vec3(i,3.,7.)+.5)*6.2831853+v*7.54,r=1.1*mix(.35,1.,az(vec3(i,4.,7.)+.5))*(1.-v*.6);c=vec3(cos(g)*r,-1.+v*mix(1.,2.4,az(vec3(i,5.,7.)+.5)),sin(g)*r);' },
    },
    ice: {
      vert: `float l0=A*1.5-.25,f=1.-smoothstep(l0-.04,l0+.04,p.y*.5+.5+(fb(p*4.,4)-.5)*.45),k=pow(sn(vec3(p.x,0.,p.z)*14.),3.);p+=n*(.012*f);p.y-=sat(-n.y)*k*.12*2.5*f;`,
      lib: FROZ,
      frag: `float h=froz(L);vec3 n=nrm(mix(1.,.4,h)),m=lit(n);float g=pow(1.-abs(fb(L*5.,4)*2.-1.),14.),k=pow(1.-sat(dot(n,V)),2.5),b=pow(max(dot(n,normalize(Lt+V)),0.),90.),e=sat(n.y)*smoothstep(.35,.7,fb(L*12.,3));vec3 c=vec3(.35,.75,1.);return mix(m,m*c*.6+c*(.06+k*1.1+g*.5)+vec3(b*2.5+e*.45),h)+c*(h*(1.-h)*10.);`,
    },
  };

  const G = {
    gl: null, failed: false, progs: new Map(), geos: new Map(), texs: new Map(), fbos: new Map(),
    init() {
      if (this.gl || this.failed) return !!this.gl;
      this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = 16;
      const gl = this.cv.getContext('webgl2', { antialias: false, premultipliedAlpha: true, alpha: true });
      if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) { this.failed = true; return false; }
      this.gl = gl; gl.getExtension('OES_texture_float_linear');
      this.empty = gl.createVertexArray();
      const full = '#version 300 es\nout vec2 u;void main(){u=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(u*2.-1.,0,1);}';
      this.blur = this.link(full, `#version 300 es\nprecision highp float;in vec2 u;out vec4 o;uniform sampler2D s;uniform vec2 d;uniform float first;void main(){vec3 a=vec3(0);float w=0.;for(int i=-12;i<=12;i++){float x=float(i),k=exp(-x*x/50.);vec3 c=min(texture(s,u+d*x).rgb,vec3(20.));if(first>.5){float m=max(c.r,max(c.g,c.b));c*=max(m-.9,0.)/max(m,.001);}a+=c*k;w+=k;}o=vec4(a/w,1);}`);
      this.comp = this.link(full, `#version 300 es\nprecision highp float;in vec2 u;out vec4 o;uniform sampler2D s,b;uniform float k,f;void main(){vec2 q=min(u,1.-u);float e=min(q.x,q.y),m=smoothstep(0.,.16,e),z=mix(1.,smoothstep(0.,.05,e),f);vec4 c=texture(s,u)*z;vec3 x=(c.rgb+texture(b,u).rgb*(k*m))*.8;x=clamp(x*(x*2.51+.03)/(x*(x*2.43+.59)+.14),0.,1.);x=pow(x,vec3(1./2.2));o=vec4(x,clamp(c.a,0.,1.));}`);
      return true;
    },
    link(vs, fs) {
      const gl = this.gl, p = gl.createProgram();
      for (const [ty, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + '\n' + src.split('\n').map((l, i) => `${i + 1} ${l}`).join('\n')); gl.attachShader(p, s); }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
      return { p, u };
    },
    program(l) {
      const defs = Object.entries({ ...(l.base || {}), ...(l.defs || {}) }).map(([k, v]) => `#define ${k} ${v}\n`).join('');
      const add = (s) => s.replace('#version 300 es\n', '#version 300 es\n' + defs), vs = add(VS(l)), fs = add(FS(l)), key = vs + fs;
      if (!this.progs.has(key)) { let v = null; try { v = this.link(vs, fs); } catch (e) { console.warn('stage model:', e.message); } this.progs.set(key, v); }
      return this.progs.get(key);
    },
    tex(src) {
      if (this.texs.has(src)) return this.texs.get(src);
      const gl = this.gl, r = { t: gl.createTexture(), ok: false }; this.texs.set(src, r);
      const im = new Image(); im.onload = () => { gl.bindTexture(gl.TEXTURE_2D, r.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); r.ok = true; }; im.src = src;
      return r;
    },
    vao(data, stride, layout, idx) {
      const gl = this.gl, v = gl.createVertexArray(); gl.bindVertexArray(v);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      layout.forEach(([n, type, norm, off], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, norm, stride, off); });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); gl.bindVertexArray(null);
      return v;
    },
    geo(name, wire) {
      const key = name + (wire ? ':w' : ''); if (this.geos.has(key)) return this.geos.get(key);
      const gl = this.gl, r = { ok: false, n: 0, type: gl.UNSIGNED_SHORT }; this.geos.set(key, r);
      const lines = (ix) => { const S = new Set(), o = []; for (let i = 0; i < ix.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const x = ix[i + a], y = ix[i + b], k = x < y ? x * 65536 + y : y * 65536 + x; if (!S.has(k)) { S.add(k); o.push(x, y); } } return new Uint16Array(o); };
      const FL = [[3, gl.FLOAT, false, 0], [3, gl.FLOAT, false, 12], [2, gl.FLOAT, false, 24]];
      const done = (v, ix) => { const j = wire ? lines(ix) : ix; r.v = this.vao(v, v instanceof Float32Array ? 32 : 16, v instanceof Float32Array ? FL : [[3, gl.SHORT, true, 0], [3, gl.SHORT, true, 6], [2, gl.UNSIGNED_SHORT, true, 12]], j); r.n = j.length; r.ok = true; };
      if (name === 'screen') done(new Float32Array([-1, -1, 0, 0, 0, 1, 0, 0, 1, -1, 0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1, -1, 1, 0, 0, 0, 1, 0, 1]), new Uint16Array([0, 1, 2, 0, 2, 3]));
      else if (name === 'quad') done(new Float32Array([-1, -1, 0, 0, 0, 1, 0, 1, 1, -1, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 0, -1, 1, 0, 0, 0, 1, 0, 0]), new Uint16Array([0, 1, 2, 0, 2, 3]));
      else if (name.startsWith('sphere')) { const N = +name.slice(6) || 64, M = N / 2, v = [], ix = []; for (let y = 0; y <= M; y++) for (let x = 0; x <= N; x++) { const a = (x / N) * Math.PI * 2, b = (y / M) * Math.PI, p = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; v.push(...p, ...p, x / N, y / M); } for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) { const i = y * (N + 1) + x; ix.push(i, i + N + 1, i + 1, i + 1, i + N + 1, i + N + 2); } done(new Float32Array(v), new Uint16Array(ix)); }
      else fetch(`/models/${name}.bin`).then((q) => q.arrayBuffer()).then((b) => { const d = new DataView(b), n = d.getUint32(0, true), m = d.getUint32(4, true); done(new Int16Array(b, 8, n * 8), new Uint16Array(b, 8 + n * 16, m)); }).catch((e) => console.warn('stage model:', e.message));
      return r;
    },
    target(w, hh) {
      const key = w + 'x' + hh; if (this.fbos.has(key)) return this.fbos.get(key);
      const gl = this.gl;
      if (this.fbos.size > 14) { const [k, f] = this.fbos.entries().next().value; f.free.forEach(([m, x]) => gl[m](x)); this.fbos.delete(k); }
      const free = [], tex = (a, b) => { const t = gl.createTexture(); free.push(['deleteTexture', t]); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, a, b); for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v); const f = gl.createFramebuffer(); free.push(['deleteFramebuffer', f]); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w: a, h: b }; };
      const ms = gl.createFramebuffer(), rc = gl.createRenderbuffer(), rd = gl.createRenderbuffer(); free.push(['deleteFramebuffer', ms], ['deleteRenderbuffer', rc], ['deleteRenderbuffer', rd]);
      const n = Math.min(4, gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES)[0] || 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, ms);
      gl.bindRenderbuffer(gl.RENDERBUFFER, rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA16F, w, hh); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rc);
      gl.bindRenderbuffer(gl.RENDERBUFFER, rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, hh); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rd);
      const q = [Math.max(1, w >> 2), Math.max(1, hh >> 2)], r = { ms, full: tex(w, hh), a: tex(...q), b: tex(...q), free };
      this.fbos.set(key, r); return r;
    },
    /** draws the layers at w x hh pixels; true when it drew something (data and textures are there) */
    draw(S, w, hh, t) {
      if (!this.init()) return false;
      const gl = this.gl, F = this.target(w, hh);
      const { yaw, pitch, dist, y: cy = 0, x: cx = 0, light = 0.7 } = S.cam;
      const c = Math.cos(yaw), s = Math.sin(yaw), Rm = [c, 0, -s, 0, 1, 0, s, 0, c];
      const cp = Math.cos(pitch), sp = Math.sin(pitch), tan = Math.tan(0.24), asp = w / hh, f = 1 / (asp < 1 ? tan / asp : tan), zn = 0.05, zf = 60;
      // the camera looks at (cx, cy, 0) from the front, raised by `pitch`
      const cam = [cx, cy + sp * dist, cp * dist], up = [0, cp, -sp], fw = [0, sp, cp], rt = [1, 0, 0];
      const dt = (a) => -(a[0] * cam[0] + a[1] * cam[1] + a[2] * cam[2]);
      const VM = [rt[0], up[0], fw[0], 0, rt[1], up[1], fw[1], 0, rt[2], up[2], fw[2], 0, dt(rt), dt(up), dt(fw), 1];
      const PM = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (zf + zn) / (zn - zf), -1, 0, 0, (2 * zf * zn) / (zn - zf), 0];
      const VP = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let v = 0; for (let k = 0; k < 4; k++) v += PM[k * 4 + j] * VM[i * 4 + k]; VP[i * 4 + j] = v; }
      const lt = [Math.sin(light) * 0.75, 0.62, Math.cos(light) * 0.75], ll = Math.hypot(...lt);
      gl.bindFramebuffer(gl.FRAMEBUFFER, F.ms); gl.viewport(0, 0, w, hh); gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.depthFunc(gl.LEQUAL);
      let any = false, glow = 0;
      for (const l of S.layers) {
        const o = l.o(t); if (o <= 0.002) continue;
        const geo = this.geo(l.geo, l.wire); if (!geo.ok) continue;
        const tx = /dragon|sword|jar/.test(l.tex) ? ['color', 'rm', 'normal'].map((k) => this.tex(`/models/${l.tex}-${k}.jpg`)) : [];
        const star = l.star ? this.tex('/models/star.png') : null;
        if (tx.some((x) => !x.ok) || (star && !star.ok)) continue;
        const P = this.program(l); if (!P) continue;
        let v = 0, isRaw = false; l.views.forEach((x, i) => { if (i && t >= x.a) v = i - 1 + easeIO(prog(t, x.a, x.d ?? 0.5)); if (t >= x.a) isRaw = x.raw; });
        glow = Math.max(glow, isRaw ? 0 : S.glow ?? 0.6);
        gl.useProgram(P.p); const u = P.u;
        gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniformMatrix3fv(u.R, false, Rm); gl.uniform3fv(u.Cam, cam); gl.uniform3f(u.Lt, lt[0] / ll, lt[1] / ll, lt[2] / ll); gl.uniform3fv(u.Rt, rt); gl.uniform3fv(u.Up, up);
        gl.uniform1f(u.T, reduce.matches ? 2 : t + 1); gl.uniform1f(u.uO, o); gl.uniform1f(u.uV, v);
        for (const k of 'ABCDEF') if (u[k]) gl.uniform1f(u[k], l.p[k] ? l.p[k](t) : 0);
        [['tCol', tx[0]], ['tRM', tx[1]], ['tNor', tx[2]], ['tStar', star]].forEach(([n, x], i) => { if (u[n] && x) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x.t); gl.uniform1i(u[n], i); } });
        if (l.add) gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE); else gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        if (l.depth === false) gl.disable(gl.DEPTH_TEST); else gl.enable(gl.DEPTH_TEST);
        gl.depthMask(!l.add); gl.bindVertexArray(geo.v);
        gl.drawElementsInstanced(l.points ? gl.POINTS : l.wire ? gl.LINES : gl.TRIANGLES, geo.n, geo.type, 0, l.inst || 1);
        any = true;
      }
      gl.bindVertexArray(this.empty); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(true);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, F.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, F.full.f); gl.blitFramebuffer(0, 0, w, hh, 0, 0, w, hh, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      const pass = (dst, src, dx, dy, first) => { gl.bindFramebuffer(gl.FRAMEBUFFER, dst.f); gl.viewport(0, 0, dst.w, dst.h); gl.useProgram(this.blur.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform1i(this.blur.u.s, 0); gl.uniform2f(this.blur.u.d, dx, dy); gl.uniform1f(this.blur.u.first, first); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      if (glow > 0) { const k = 1.1 / F.a.h; pass(F.a, F.full, k / asp, 0, 1); pass(F.b, F.a, 0, k, 0); }
      if (this.cv.width < w || this.cv.height < hh) { this.cv.width = Math.max(this.cv.width, w); this.cv.height = Math.max(this.cv.height, hh); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, hh); gl.useProgram(this.comp.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, F.full.t); gl.uniform1i(this.comp.u.s, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, F.b.t); gl.uniform1i(this.comp.u.b, 1); gl.uniform1f(this.comp.u.k, glow); gl.uniform1f(this.comp.u.f, S.edge ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
      return any;
    },
  };
  let queue = Promise.resolve();
  const later = (f) => { queue = queue.then(() => new Promise((r) => setTimeout(() => { f(); r(); }, 0))); };
  const box = (el, spec, asp, dw = 86, dh = 50) => { el.style.width = `min(${spec.w || dw}cqw, ${(spec.h || dh) * asp}cqh)`; };

  /* { k:'model', geo:'jar', views:[{ frag | fx, at }], layers:[…], params:{ A: track }, cam:{ yaw, pitch, dist, light }, spin, cap } */
  K.model = K.plane = (spec, api) => {
    const plane = spec.k === 'plane', asp = spec.aspect || (plane ? 1.6 : 1), el = h('div', 's-model' + (plane ? ' plane' : '')), cv = h('canvas');
    cv.style.aspectRatio = asp; el.append(cv); box(el, spec, asp);
    const caps = [].concat(spec.cap || []).map((c) => (typeof c === 'string' ? { text: c, a: 0 } : { ...c, a: api.at(c.at) })), capEl = caps.length ? h('div', 's-model-cap') : null; if (capEl) el.append(capEl);
    const own = (p, d) => Object.fromEntries(Object.entries({ ...(spec.params || {}), ...(p || {}) }).map(([k, v]) => [k, track(v, api)]));
    const layers = (spec.layers || [{}]).map((L) => {
      const f = L.fx ? FX[L.fx] : {};
      const views = (L.views || spec.layers && L.frag && [{ frag: L.frag }] || spec.views && !L.fx && spec.views || [{ frag: L.frag || f.frag || spec.frag }]).map((v, i) => { const frag = v.frag || FX[v.fx].frag; return { ...v, frag, a: i || v.at != null ? at(api, v.at, 0) : 0, raw: /raw\(|grey\(/.test(frag) }; });
      if (views[0]) views[0].a = 0;
      const lib = (L.lib || spec.lib || '') + (f.lib || '') + [...new Set([...[].concat(L.use || spec.use || []), ...views.map((v) => v.fx).filter(Boolean)])].filter((x) => x !== L.fx).map((x) => FX[x].lib || '').join('');
      const base = Object.assign({}, f.defs, ...views.map((v) => (v.fx && FX[v.fx].defs) || {}));
      const l = { ...f, ...L, base, tex: L.tex || spec.tex || L.geo || spec.geo || 'jar', geo: L.geo || (plane ? 'screen' : f.geo) || spec.geo || 'jar', views, lib, p: own(L.params) };
      l.star = /tStar/.test(lib + views.map((v) => v.frag).join(''));
      const a = at(api, L.at, -9), out = at(api, L.out, Infinity), d = L.d ?? 0.7, k = track(L.o ?? 1, api); l.o = (t) => k(t) * easeIO(prog(t, a, d)) * (1 - easeIO(prog(t, out, d)));
      return l;
    });
    const cam = spec.cam || {}, T = { yaw: track(cam.yaw ?? 0.5, api), pitch: track(cam.pitch ?? 0.16, api), dist: track(cam.dist ?? 4.9, api), y: track(cam.y ?? 0, api), x: track(cam.x ?? 0, api), light: track(cam.light ?? 0.7, api) };
    const glowT = spec.glow == null ? null : track(spec.glow, api);
    const spin = spec.spin ?? 0.22, res = spec.res || 1;
    later(() => { if (G.init()) layers.forEach((l) => { G.geo(l.geo, l.wire); if (/dragon|sword|jar/.test(l.tex)) ['color', 'rm', 'normal'].forEach((k) => G.tex(`/models/${l.tex}-${k}.jpg`)); if (l.star) G.tex('/models/star.png'); }); });
    layers.forEach((l) => later(() => { if (G.init()) G.program(l); }));
    let shown = -1;
    return { el, render(t) {
      if (capEl) { let i = -1; caps.forEach((c, n) => { if (t >= c.a) i = n; }); if (i !== shown) { shown = i; capEl.innerHTML = i < 0 ? '&nbsp;' : caps[i].text; } }
      const d = Math.min(DPR(), 1.6) * res, w = Math.max(8, Math.round(cv.clientWidth * d)), hh = Math.max(8, Math.round(w / asp));
      if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; }
      const S = { layers, edge: !plane, glow: glowT ? glowT(t) : undefined, cam: { yaw: T.yaw(t) + (reduce.matches ? 0 : spin * t), pitch: T.pitch(t), dist: T.dist(t), y: T.y(t), x: T.x(t), light: T.light(t) } };
      const g = cv.getContext('2d'), ok = G.draw(S, w, hh, t); g.clearRect(0, 0, w, hh);
      if (ok) g.drawImage(G.cv, 0, G.cv.height - hh, w, hh, 0, 0, w, hh);
    } };
  };

  /* ================================================================== graph */
  const FN = `const {sin,cos,abs,pow,exp,floor,min,max,sqrt,PI}=Math;const fract=(x)=>x-floor(x),step=(a,x)=>x<a?0:1,clamp=(x,a=0,b=1)=>min(b,max(a,x)),smooth=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k);},mix=(a,b,k)=>a+(b-a)*k;`;
  const fn = (s) => new Function('x', 'a', 'b', 't', `${FN}return (${s});`);
  const num = (v) => { const s = (Math.abs(v) < 0.005 ? 0 : v).toFixed(2); return s.replace(/\.?0+$/, '') || '0'; };
  K.graph = (spec, api) => {
    const asp = spec.aspect || 1.5, X = spec.x || [0, 1], Y = spec.y || [0, 1];
    const cur = spec.curves.map((c) => ({ ...c, fn: fn(c.f), a: at(api, c.at, 0), out: at(api, c.out, Infinity), d: c.draw ?? 1.2, col: col(c.color) }));
    const a = track(spec.a, api), b = track(spec.b, api);
    const pr = spec.probe && { a: api.at(spec.probe.at), out: at(api, spec.probe.out, Infinity), x: track(spec.probe.x, api), c: spec.probe.curve };
    const pts = (spec.pts || []).map((p) => ({ ...p, a: api.at(p.at) })), lines = (spec.lines || []).map((l) => ({ ...l, a: at(api, l.at, 0), out: at(api, l.out, Infinity), v: l.x === 'a' ? a : l.x === 'b' ? b : () => l.x }));
    const sA = spec.strip != null ? (spec.strip === true ? 0 : api.at(spec.strip)) : null;
    const base = canvasKind(asp, () => (g, w, hh, t) => {
      const l = w * 0.125, r = w * 0.965, top = hh * (lines.some((x) => x.label) ? 0.105 : 0.06), bot = hh * (sA == null ? 0.86 : 0.7), A = a(t), B = b(t);
      const px = (x) => lerp(l, r, (x - X[0]) / (X[1] - X[0])), py = (y) => lerp(bot, top, (y - Y[0]) / (Y[1] - Y[0]));
      const V = cur.map((c) => (t < c.a || t > c.out + 0.45 ? 0 : prog(t, c.a, 0.3) * (1 - prog(t, c.out, 0.45))));
      let main = pr?.c ?? 0; if (pr?.c == null) V.forEach((v, i) => { if (v > 0.5) main = i; });
      const P = pr && t >= pr.a ? { x: pr.x(t), k: ease(prog(t, pr.a, 0.4)) * (1 - prog(t, pr.out, 0.4)) } : null; if (P) P.y = cur[main].fn(P.x, A, B, t);
      g.lineWidth = 1; font(g, w, 0.03, 500);
      for (const y of spec.ty || [Y[0], (Y[0] + Y[1]) / 2, Y[1]]) { g.strokeStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.moveTo(l, py(y)); g.lineTo(r, py(y)); g.stroke(); if (!(P && P.k > 0.5 && Math.abs(py(y) - py(P.y)) < w * 0.045)) { g.fillStyle = GREY; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText(num(y), l - w * 0.018, py(y)); } }
      for (const x of spec.tx || [X[0], (X[0] + X[1]) / 2, X[1]]) { g.strokeStyle = 'rgba(255,255,255,.06)'; g.beginPath(); g.moveTo(px(x), top); g.lineTo(px(x), bot); g.stroke(); if (!(P && P.k > 0.5 && Math.abs(px(x) - px(P.x)) < w * 0.09)) { g.fillStyle = GREY; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(num(x), px(x), bot + w * 0.014); } }
      for (const L of lines) { const k = prog(t, L.a, 0.4) * (1 - prog(t, L.out, 0.4)); if (!k) continue; const x = px(L.v(t)); g.globalAlpha = k; g.strokeStyle = col(L.color, VIOLET); g.setLineDash([5, 5]); g.lineWidth = 2; g.beginPath(); g.moveTo(x, bot); g.lineTo(x, top); g.stroke(); g.setLineDash([]); if (L.label) { font(g, w, 0.036, 700); g.fillStyle = col(L.color, VIOLET); g.textAlign = L.left ? 'right' : 'left'; g.textBaseline = 'top'; g.fillText(L.label, x + (L.left ? -8 : 8), top - hh * 0.085 + (L.dy || 0) * hh); } g.globalAlpha = 1; }
      g.save(); g.beginPath(); g.rect(l - 4, top - 5, r - l + 8, bot - top + 10); g.clip();
      cur.forEach((c, i) => {
        if (!V[i]) return; const k = reduce.matches ? 1 : easeIO(prog(t, c.a, c.d)), N = 420; g.globalAlpha = V[i] * (c.o ?? 1); g.strokeStyle = c.col; g.lineWidth = Math.max(2.5, w * 0.007); g.lineJoin = 'round'; if (c.dash) g.setLineDash([8, 7]); g.beginPath();
        let py0 = null; for (let j = 0; j <= N * k; j++) { const x = lerp(X[0], X[1], j / N), y = c.fn(x, A, B, t); if (py0 != null && c.jump && Math.abs(y - py0) > 0.25 * (Y[1] - Y[0])) g.moveTo(px(x), py(y)); else g.lineTo(px(x), py(y)); py0 = y; } g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
      }); g.restore();
      if (sA != null) { const k = easeIO(prog(t, sA, 1)), y = hh * 0.85, sh = hh * 0.12; g.save(); rr(g, l, y, r - l, sh, 8); g.clip(); const n = 240; for (let j = 0; j < n * k; j++) { const v = clamp(cur[main].fn(lerp(X[0], X[1], (j + 0.5) / n), A, B, t)) * 255 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(lerp(l, r, j / n), y, (r - l) / n + 1, sh); } g.restore(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1; rr(g, l, y, r - l, sh, 8); g.stroke(); }
      for (const p of pts) { const k = ease(prog(t, p.a, 0.4)); if (!k) continue; const y = cur[p.curve ?? main].fn(p.x, A, B, t); dot(g, px(p.x), py(y), w * 0.012 * k, WHITE); }
      if (P && P.k > 0) {
        const x = px(P.x), y = py(clamp(P.y, Y[0], Y[1])); g.globalAlpha = P.k; g.strokeStyle = MINT; g.lineWidth = 2; g.setLineDash([4, 5]); g.beginPath(); g.moveTo(x, bot); g.lineTo(x, y); g.lineTo(l, y); g.stroke(); g.setLineDash([]);
        dot(g, x, y, w * 0.017, WHITE); dot(g, x, bot, w * 0.009, MINT); dot(g, l, y, w * 0.009, PINK);
        font(g, w, 0.042, 750); g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = MINT; g.fillText(num(P.x), x, bot + w * 0.012); g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillStyle = PINK; g.fillText(num(P.y), l - w * 0.016, y); g.globalAlpha = 1;
      }
    })(spec, api);
    box(base.el, spec, asp, 86, 44); base.el.style.aspectRatio = asp; base.el.style.minHeight = 0; { const c = base.el.querySelector('canvas'); if (c) c.style.aspectRatio = asp; } return base;
  };

  /* ================================================================== vec: arrows on a surface. Angles in degrees, 90 = up */
  K.vec = (spec, api) => {
    const asp = spec.aspect || 1.5, tilt = track(spec.tilt ?? 0, api), O = spec.o || [0.5, 0.74];
    const ar = spec.arrows.map((x) => ({ ...x, g: track(x.ang, api), l: track(x.len ?? 1, api), a: at(api, x.at, 0), out: at(api, x.out, Infinity), c: col(x.color), from: x.from && x.from.map((f) => track(f, api)) }));
    const arcs = (spec.arcs || []).map((x) => ({ ...x, at: at(api, x.at, 0), out: at(api, x.out, Infinity) }));
    const base = canvasKind(asp, () => (g, w, hh, t) => {
      const U = hh * 0.52, ox = w * O[0], oy = hh * O[1], tl = tilt(t);
      const D = (deg) => [Math.cos((deg * Math.PI) / 180), -Math.sin((deg * Math.PI) / 180)];
      if (spec.surf !== false) {
        g.save(); g.translate(ox, oy); g.rotate((-tl * Math.PI) / 180); const W = w * 0.4, k = spec.round || 0;
        g.beginPath(); g.moveTo(-W, k * hh * 0.3); g.quadraticCurveTo(0, -k * hh * 0.3, W, k * hh * 0.3); g.strokeStyle = WHITE; g.lineWidth = 3; g.lineCap = 'round'; g.stroke();
        g.lineTo(W, hh * 0.12 + k * hh * 0.3); g.quadraticCurveTo(0, hh * 0.12 - k * hh * 0.3, -W, hh * 0.12 + k * hh * 0.3); g.closePath(); const gr = g.createLinearGradient(0, 0, 0, hh * 0.13); gr.addColorStop(0, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fill(); g.restore();
      }
      const ang = ar.map((x) => x.g(t) + (x.onSurf ? tl : 0));
      for (const x of arcs) {
        const k = ease(prog(t, x.at, 0.6)) * (1 - prog(t, x.out, 0.4)); if (!k) continue;
        const a = ang[x.a], b = ang[x.b], R = U * 0.36; g.globalAlpha = k; g.beginPath(); g.moveTo(ox, oy); g.arc(ox, oy, R, (-a * Math.PI) / 180, (-lerp(a, b, k) * Math.PI) / 180, b > a); g.closePath(); g.fillStyle = 'rgba(255,255,255,.1)'; g.fill();
        if (x.dot) { const v = Math.cos(((a - b) * Math.PI) / 180); font(g, w, 0.058, 750); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = WHITE; g.fillText(`${x.dot} = ${num(v)}`, ox, hh * 0.945); }
        g.globalAlpha = 1;
      }
      ar.forEach((x, i) => {
        const k = easeIO(prog(t, x.a, 0.7)) * (1 - prog(t, x.out, 0.4)); if (k <= 0.01) return;
        const d = D(ang[i]), L = U * x.l(t) * k, bx = ox + (x.from ? x.from[0](t) * w : 0), by = oy + (x.from ? x.from[1](t) * hh : 0); if (x.pt) { g.globalAlpha = k; dot(g, bx, by, w * 0.014, x.c); g.globalAlpha = 1; } let sx = bx + d[0] * 4, sy = by + d[1] * 4, ex = bx + d[0] * L, ey = by + d[1] * L; if (x.in) [sx, sy, ex, ey] = [bx + d[0] * U * x.l(t), by + d[1] * U * x.l(t), bx + d[0] * (U * x.l(t) * (1 - k) + 8), by + d[1] * (U * x.l(t) * (1 - k) + 8)];
        const th = Math.atan2(ey - sy, ex - sx), hs = w * 0.024; g.strokeStyle = g.fillStyle = x.c; g.lineWidth = Math.max(3, w * 0.0075); g.lineCap = 'round'; if (x.dash) g.setLineDash([9, 8]); if (Math.abs(x.l(t)) > 0.03) { g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex - Math.cos(th) * hs, ey - Math.sin(th) * hs); g.stroke(); g.setLineDash([]); g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - Math.cos(th - 0.45) * hs * 1.35, ey - Math.sin(th - 0.45) * hs * 1.35); g.lineTo(ex - Math.cos(th + 0.45) * hs * 1.35, ey - Math.sin(th + 0.45) * hs * 1.35); g.fill(); } g.setLineDash([]);
        if (k > 0.8) {
          g.globalAlpha = (k - 0.8) * 5; const fx = bx + d[0] * U * (x.l(t) + 0.13), fy = by + d[1] * U * (x.l(t) + 0.13);
          if (x.end === 'lamp') { const ix = fx + d[0] * w * 0.02, iy = fy + d[1] * w * 0.02; dot(g, ix, iy, w * 0.022, COL.sun); g.strokeStyle = COL.sun; g.lineWidth = 2.5; for (let q = 0; q < 8; q++) { const z = (q * Math.PI) / 4; g.beginPath(); g.moveTo(ix + Math.cos(z) * w * 0.031, iy + Math.sin(z) * w * 0.031); g.lineTo(ix + Math.cos(z) * w * 0.042, iy + Math.sin(z) * w * 0.042); g.stroke(); } }
          if (x.end === 'eye') { const ix = fx + d[0] * w * 0.02, iy = fy + d[1] * w * 0.02; g.strokeStyle = WHITE; g.lineWidth = 2.5; g.beginPath(); g.ellipse(ix, iy, w * 0.036, w * 0.021, 0, 0, 7); g.stroke(); dot(g, ix, iy, w * 0.011, WHITE); }
          if (x.name) { font(g, w, 0.044, 750, x.mono !== false); g.fillStyle = x.c; g.textBaseline = 'middle'; const m = x.end || x.mid ? 0.55 : 1.02, nx = -d[1], ny = d[0], s = (x.side ?? 1) * w * 0.032; if (x.end || x.mid) { g.textAlign = nx * s > 0.3 * Math.abs(s) ? 'left' : nx * s < -0.3 * Math.abs(s) ? 'right' : 'center'; g.fillText(x.name, bx + d[0] * U * x.l(t) * m + nx * s, by + d[1] * U * x.l(t) * m + ny * s); } else { g.textAlign = d[0] > 0.3 ? 'left' : d[0] < -0.3 ? 'right' : 'center'; g.fillText(x.name, fx, fy); } }
          g.globalAlpha = 1;
        }
      });
      if (spec.surf !== false || spec.dot) dot(g, ox, oy, w * 0.011, WHITE);
    })(spec, api);
    box(base.el, spec, asp, 86, 46); base.el.style.aspectRatio = asp; base.el.style.minHeight = 0; { const c = base.el.querySelector('canvas'); if (c) c.style.aspectRatio = asp; } return base;
  };

  /* ================================================================== flow */
  K.flow = (spec, api) => {
    const asp = spec.aspect || 1.2, el = h('div', 's-flow'); el.style.aspectRatio = asp; box(el, spec, asp, 88, 62);
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); el.append(svg);
    const nodes = {}, list = spec.nodes.map((n) => {
      const d = h('div', 's-node'); d.style.left = n.x + '%'; d.style.top = n.y + '%'; if (n.w) d.style.width = n.w + '%';
      const it = item(n.item || { k: 'box', cls: n.cls || '', text: n.t, sub: n.sub }, api); d.append(it.el); el.append(d);
      return (nodes[n.id] = { d, it, a: at(api, n.at, 0), out: at(api, n.out, Infinity), ok: at(api, n.ok, Infinity), hl: (n.hl || []).map(([a, b]) => [api.at(a), b == null ? Infinity : api.at(b)]) });
    });
    const edges = (spec.edges || []).map((e) => { const p = document.createElementNS(NS, 'path'), m = document.createElementNS(NS, 'path'), c = document.createElementNS(NS, 'circle'); p.setAttribute('fill', 'none'); p.setAttribute('stroke-width', 2.5); for (const x of [p]) x.setAttribute('stroke', col(e.color, GREY)); m.setAttribute('fill', col(e.color, GREY)); c.setAttribute('fill', col(e.dot, MINT)); c.setAttribute('r', 5); svg.append(p, m, c); let lb = null; if (e.label) { lb = h('div', 's-node s-edge', e.label); el.append(lb); } return { ...e, p, m, c, lb, t: at(api, e.at, 0), out: at(api, e.out, Infinity) }; });
    const rect = (n) => ({ x: n.d.offsetLeft, y: n.d.offsetTop, w: n.d.offsetWidth / 2 + 7, h: n.d.offsetHeight / 2 + 7 });
    const clip = (r, dx, dy) => { const k = Math.min(dx ? r.w / Math.abs(dx) : 1e9, dy ? r.h / Math.abs(dy) : 1e9); return [r.x + dx * k, r.y + dy * k]; };
    return { el, render(t) {
      for (const n of list) { const p = ease(prog(t, n.a, 0.6)), q = ease(prog(t, n.out, 0.45)); n.d.style.opacity = p * (1 - q); n.d.style.visibility = p * (1 - q) > 0.002 ? '' : 'hidden'; n.d.style.transform = `translate(-50%,-50%) scale(${lerp(0.86, 1, p)})`; n.d.classList.toggle('hot', t < n.ok && n.hl.some(([a, b]) => t >= a && t < b)); n.d.classList.toggle('ok', t >= n.ok); if (p > 0.002 && q < 1) n.it.render(t); }
      for (const e of edges) {
        const k = easeIO(prog(t, e.t, 0.8)) * (1 - prog(t, e.out, 0.4)), v = k > 0.01 ? '' : 'hidden'; for (const x of [e.p, e.m, e.c]) x.style.visibility = v; if (e.lb) e.lb.style.opacity = clamp(k * 2 - 1); if (!k) continue;
        const A = rect(nodes[e.a]), B = rect(nodes[e.b]); let dx = B.x - A.x, dy = B.y - A.y; const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
        const [x0, y0] = clip(A, dx, dy), [x1, y1] = clip(B, -dx, -dy), ex = lerp(x0, x1, k), ey = lerp(y0, y1, k);
        e.p.setAttribute('d', `M${x0} ${y0}L${ex - dx * 8} ${ey - dy * 8}`); e.m.setAttribute('d', `M${ex} ${ey}L${ex - dx * 13 - dy * 6} ${ey - dy * 13 + dx * 6}L${ex - dx * 13 + dy * 6} ${ey - dy * 13 - dx * 6}Z`);
        if (e.run === false || reduce.matches) e.c.style.visibility = 'hidden'; else { const z = ((t - e.t) / 1.5) % 1; e.c.setAttribute('cx', lerp(x0, x1, z)); e.c.setAttribute('cy', lerp(y0, y1, z)); e.c.setAttribute('opacity', k * Math.sin(z * Math.PI)); }
        if (e.lb) { e.lb.style.left = (x0 + x1) / 2 + (e.lx || 0) + 'px'; e.lb.style.top = (y0 + y1) / 2 + (e.ly || 0) + 'px'; e.lb.style.transform = 'translate(-50%,-50%)'; }
      }
    } };
  };

  /* ================================================================== dial: a value of the shader and its slider */
  K.dial = (spec, api) => {
    const el = h('div', 's-dial'), v = track(spec.v, api), [a, b] = spec.range || [0, 1], n = h('span', 'n'), k = h('i'), f = h('b');
    el.append(h('span', 'l', spec.label), h('div', 'tr')); el.lastChild.append(f, k); el.append(n); el.style.width = (spec.w || 70) + 'cqw';
    return { el, render(t) { const x = v(t), p = clamp((x - a) / (b - a)) * 100; k.style.left = f.style.width = p + '%'; n.textContent = x.toFixed(spec.fix ?? 2); } };
  };

  /* ================================================================== rows */
  K.rows = (spec, api) => {
    const el = h('div', 's-rows' + (spec.cls ? ' ' + spec.cls : '')); el.style.width = `${spec.w || 86}cqw`; el.style.gridTemplateColumns = spec.cols; const all = [];
    const put = (c, cls, a, x = {}) => { const e = h('div', cls, typeof c === 'object' ? c.t : c); el.append(e); all.push({ e, a, hl: x.hl ? x.hl.map(([p, q]) => [api.at(p), q == null ? Infinity : api.at(q)]) : null }); };
    (spec.head || []).forEach((c) => put(c, 'hd', at(api, spec.at, 0)));
    spec.rows.forEach((r) => r.c.forEach((c, i) => put(c, 'c' + i, typeof c === 'object' && c.at != null ? api.at(c.at) : at(api, r.at, 0) + i * (spec.step ?? 0.35), r)));
    return { el, render(t) { for (const x of all) { const p = ease(prog(t, x.a, 0.45)); x.e.style.opacity = p; x.e.style.transform = `translateY(${(1 - p) * 8}px)`; if (x.hl) x.e.classList.toggle('hot', x.hl.some(([a, b]) => t >= a && t < b)); } } };
  };

  /* ================================================================== clip */
  // cues: [[beat, second of the recording], …]. Between two keys the recording runs at its own speed and waits for the next one.
  K.clip = (spec, api) => {
    const el = h('div', 's-clip'), v = h('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = spec.src; el.append(v); if (spec.w) el.style.width = spec.w + 'cqw';
    const KS = spec.cues.map(([b, s]) => ({ a: typeof b === 'number' ? b : api.at(b), s })).sort((x, y) => x.a - y.a); let dog = 0;
    const where = (t) => { let i = 0; KS.forEach((k, n) => { if (t >= k.a) i = n; }); const k = KS[i], n = KS[i + 1], end = n ? n.s : spec.len, gap = n ? n.a - k.a : 0; const rate = n ? clamp((end - k.s) / Math.max(0.2, gap), 1, 4) : 1; const s = Math.min(end - 0.04, k.s + Math.max(0, t - k.a) * rate); return { s, rate, hold: s >= end - 0.05 }; };
    return { el, render(t) {
      const p = where(t), off = p.s - v.currentTime; clearTimeout(dog); dog = setTimeout(() => v.pause(), 160);
      if (v.readyState < 1) return;
      if (p.hold || reduce.matches) { if (!v.paused) v.pause(); if (Math.abs(off) > 0.05 && !v.seeking) v.currentTime = p.s; return; }
      if (Math.abs(off) > 0.35) { if (!v.seeking) v.currentTime = p.s; } else v.playbackRate = clamp(p.rate + off * 1.2, 0.25, 6);
      if (v.paused) v.play().catch(() => {});
    } };
  };
  /* ================================================================== mesh: a model while it is being made */
  // Its shapes come from Blender (assets/blender/mesh/<name>.json: { pal, states: { name: { v, f, c, s, sv, e } } }) or from `states`, with x to the
  // right, y to the back and z up, as in Blender. v: points [x,y,z,…]; f: faces, lists of points; c: color of every face (number in `pal`);
  // s: faces chosen; sv: points chosen; se / e: edges chosen / loose edges (bones, curves). Two shapes with the same faces turn into each other
  // (that is also how a UV map unfolds); if not, one fades into the next.
  // { k:'mesh', src, seq: [['#3', 'cube'], ['#4', 'top', 1.2]], show: { v, e, f, axes, grid } tracks, cam: { yaw, pitch, dist, x, y, z } tracks, spin, flat, notes: [{ at, out, p:[x,y,z], text }] }
  const MESHES = new Map();
  const mesh3 = (src) => { if (!MESHES.has(src)) { const o = { d: null }; MESHES.set(src, o); fetch(src).then((r) => r.json()).then((d) => { o.d = d; }).catch(() => {}); } return MESHES.get(src); };
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  K.mesh = (spec, api) => {
    const asp = spec.aspect || 1.35, D = spec.src ? mesh3(spec.src) : { d: { states: spec.states, pal: spec.pal } };
    const seq = (spec.seq || [[0, 'a']]).map(([b, s, d = 1], i) => ({ a: i ? at(api, b, 0) : 0, s, d })), show = spec.show || {}, cam = spec.cam || {};
    const S = { v: track(show.v ?? 0, api), e: track(show.e ?? 1, api), f: track(show.f ?? 1, api), s: track(show.s ?? 1, api), axes: track(show.axes ?? 0, api), grid: track(show.grid ?? 0, api) };
    const M = { yaw: track(cam.yaw ?? 35, api), pitch: track(cam.pitch ?? 22, api), dist: track(cam.dist ?? 6, api), x: track(cam.x ?? 0, api), y: track(cam.y ?? 0, api), z: track(cam.z ?? 0, api) }, spin = spec.spin ?? 8;
    const notes = (spec.notes || []).map((n) => ({ ...n, a: at(api, n.at, 0), o: at(api, n.out, Infinity) }));
    const base = canvasKind(asp, () => (g, w, hh, t) => {
      const d = D.d; if (!d) return; const pal = (d.pal || ['#8d8d9c']).map(rgb);
      const ya = ((M.yaw(t) + (reduce.matches ? 0 : spin * t)) * Math.PI) / 180, pi = (M.pitch(t) * Math.PI) / 180, di = M.dist(t), cx = M.x(t), cy = M.y(t), cz = M.z(t), F = hh * 1.35, cs = Math.cos(ya), sn = Math.sin(ya), cp = Math.cos(pi), sp = Math.sin(pi);
      const view = (x, y, z) => { x -= cx; y -= cy; z -= cz; const X = x * cs + y * sn, Y = -x * sn + y * cs, q = Y * cp - z * sp, u = Y * sp + z * cp; return [X, u, q]; }; // q: farther from the camera is larger
      const flat = !!spec.flat, pr = (p) => { const k = flat ? F / di : F / Math.max(0.05, di + p[2]); return [w / 2 + p[0] * k, hh / 2 - p[1] * k]; };
      const P3 = (x, y, z) => pr(view(x, y, z)), line = (a, b) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
      const gk = S.grid(t); if (gk > 0.01) { g.lineWidth = 1; g.strokeStyle = `rgba(255,255,255,${0.12 * gk})`; const n = spec.gridSize || 4; for (let i = -n; i <= n; i++) { line(P3(i, -n, 0), P3(i, n, 0)); line(P3(-n, i, 0), P3(n, i, 0)); } }
      let i = 0; seq.forEach((q, n) => { if (t >= q.a) i = n; }); const B = d.states[seq[i].s], A = i ? d.states[seq[i - 1].s] : B, u = i ? easeIO(prog(t, seq[i].a, seq[i].d)) : 1; if (!B) return;
      const same = A.v.length === B.v.length && (A.f || []).length === (B.f || []).length;
      const draw = (s, v, o) => {
        if (o < 0.01) return; const n = v.length / 3, V = new Array(n), Q = new Array(n); for (let k = 0; k < n; k++) { V[k] = view(v[k * 3], v[k * 3 + 1], v[k * 3 + 2]); Q[k] = pr(V[k]); }
        const chosen = new Set(s.s || []), sk = S.s(t), fk = S.f(t) * o, ek = S.e(t) * o, vk = S.v(t) * o, faces = (s.f || []).map((f, k) => { let z = 0; for (const j of f) z += V[j][2]; return [z / f.length, f, k]; }).sort((a, b) => b[0] - a[0]);
        g.lineJoin = 'round';
        for (const [, f, k] of faces) {
          // normal of the face, by Newell's method
          let nx = 0, ny = 0, nz = 0; for (let j = 0; j < f.length; j++) { const a = V[f[j]], b = V[f[(j + 1) % f.length]]; nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]); }
          const l = Math.hypot(nx, ny, nz) || 1, c = V[f[0]], back = flat ? nz > 0 : (nx * c[0] + ny * c[1] + nz * (c[2] + di)) > 0, si = back ? -1 : 1, li = clamp((-0.42 * nx + 0.72 * ny - 0.55 * nz) * si / l), sh = spec.unlit ? 1 : 0.34 + 0.78 * li;
          let q = pal[s.c ? s.c[k] : 0] || pal[0]; if (chosen.has(k)) q = q.map((x, m) => lerp(x, [255, 122, 178][m], 0.72 * sk));
          g.beginPath(); f.forEach((j, m) => (m ? g.lineTo(...Q[j]) : g.moveTo(...Q[j]))); g.closePath();
          const cc = `rgb(${q.map((x) => Math.min(255, (x * sh) | 0)).join(',')})`; if (fk > 0.01) { g.globalAlpha = fk; g.fillStyle = cc; g.fill(); }
          if (ek > 0.01) { g.globalAlpha = ek; g.strokeStyle = fk > 0.4 ? (chosen.has(k) && sk > 0.5 ? '#ffd3e4' : 'rgba(12,8,20,.75)') : '#b9b9cb'; g.lineWidth = Math.max(1, w * (spec.lw ?? 0.0022)); g.stroke(); } else if (fk > 0.4) { g.strokeStyle = cc; g.lineWidth = 0.8; g.stroke(); }
        }
        g.globalAlpha = o; g.lineCap = 'round';
        for (const [a, b, m] of s.e || []) { g.strokeStyle = COL[m] || m || VIOLET; g.lineWidth = Math.max(2, w * (spec.ew ?? 0.006)); line(Q[a], Q[b]); dot(g, ...Q[a], w * 0.007, WHITE); dot(g, ...Q[b], w * 0.005, WHITE); }
        for (const [a, b] of s.se || []) { g.globalAlpha = o * sk; g.strokeStyle = PINK; g.lineWidth = Math.max(2.5, w * 0.006); line(Q[a], Q[b]); }
        if (vk > 0.01) { g.globalAlpha = vk; for (let k = 0; k < n; k++) dot(g, ...Q[k], w * 0.0055, VIOLET); }
        g.globalAlpha = o * sk; for (const k of s.sv || []) dot(g, ...Q[k], w * 0.0095, PINK); g.globalAlpha = 1;
      };
      if (u >= 1) draw(B, B.v, 1); else if (same) draw(B, B.v.map((x, k) => lerp(A.v[k], x, u)), 1); else { draw(A, A.v, 1 - clamp(u * 2)); draw(B, B.v, clamp(u * 2 - 0.6)); }
      const ax = S.axes(t); if (ax > 0.01) { g.globalAlpha = ax; g.lineWidth = 3; const L = spec.axis || 1.6, O = spec.origin || [0, 0, 0]; [['X', '#ff5566', [L, 0, 0]], ['Y', '#7bd14b', [0, L, 0]], ['Z', '#4b9dff', [0, 0, L]]].forEach(([n, c, p]) => { const q = P3(O[0] + p[0], O[1] + p[1], O[2] + p[2]); g.strokeStyle = g.fillStyle = c; line(P3(...O), q); font(g, w, 0.045, 750); g.textAlign = 'center'; g.textBaseline = 'middle'; const e = P3(O[0] + p[0] * 1.14, O[1] + p[1] * 1.14, O[2] + p[2] * 1.14); g.fillText(n, ...e); }); g.globalAlpha = 1; }
      for (const n of notes) { const k = ease(prog(t, n.a, 0.4)) * (1 - prog(t, n.o, 0.3)); if (!k) continue; const q = P3(...n.p); g.globalAlpha = k; dot(g, ...q, w * 0.008, WHITE); font(g, w, 0.038, 700); const dx = (n.dx ?? 0.06) * w, dy = (n.dy ?? -0.06) * hh; g.strokeStyle = WHITE; g.lineWidth = 2; line(q, [q[0] + dx, q[1] + dy]); g.fillStyle = WHITE; g.textAlign = dx < 0 ? 'right' : 'left'; g.textBaseline = 'middle'; g.fillText(n.text, q[0] + dx + (dx < 0 ? -6 : 6), q[1] + dy); g.globalAlpha = 1; }
    })(spec, api);
    box(base.el, spec, asp, 88, 50); base.el.style.aspectRatio = asp; base.el.style.minHeight = 0; { const c = base.el.querySelector('canvas'); if (c) c.style.aspectRatio = asp; } return base;
  };
  return K;
};
