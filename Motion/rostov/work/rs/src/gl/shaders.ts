// Шейдеры объёмной сцены (WebGL2). Всё, что движется, считается от времени кадра — один и тот же кадр всегда одинаков.
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
#define PI 3.14159265
uniform float uT, uS, uP, uHk, uK0, uFog, uNight, uMist, uExpo;
uniform vec3 uCam, uSun, uSunL, uSunC, uAmb;       // камера и солнце в осях карты: восток, север, верх (px)
uniform vec2 uTilt, uYaw, uC;               // (cos,sin) наклона и поворота; центр камеры на экране
uniform sampler2D uSky;
`;
// проекция: точка на карте (px от центра камеры, восток/север/верх) → экран
const PROJ = `
vec4 toClip(vec3 g, out float dep){ vec2 q=vec2(g.x*uYaw.x-g.y*uYaw.y, g.x*uYaw.y+g.y*uYaw.x); dep=q.y*uTilt.y-g.z*uTilt.x+uP;
  float n=uP*.05,f=uP*60.; return vec4(uP*q.x/540.+(uC.x-540.)/540.*dep, uP*(q.y*uTilt.x+g.z*uTilt.y)/960.+(960.-uC.y)/960.*dep, (f+n)/(f-n)*dep-2.*f*n/(f-n), dep); }
`;
// высоты из четырёх слоёв: чем ближе камера, тем подробнее слой
const HGT = `
uniform sampler2D uH0,uH1,uH2,uH3; uniform vec4 uB0,uB1,uB2,uB3; uniform vec4 uBw,uBr;
float edg(vec2 u){ vec2 m=min(u,1.-u); return smoothstep(0.,.07,min(m.x,m.y)); }
float hgt(vec2 r,float foot){ vec2 u=r*uB0.zw+uB0.xy; float h=textureLod(uH0,u,log2(max(foot*uBr.x,1.))).r,w;
  if(uBw.y>.003){ u=r*uB1.zw+uB1.xy; w=uBw.y*edg(u); if(w>0.) h=mix(h,textureLod(uH1,u,log2(max(foot*uBr.y,1.))).r,w); }
  if(uBw.z>.003){ u=r*uB2.zw+uB2.xy; w=uBw.z*edg(u); if(w>0.) h=mix(h,textureLod(uH2,u,log2(max(foot*uBr.z,1.))).r,w); }
  if(uBw.w>.003){ u=r*uB3.zw+uB3.xy; w=uBw.w*edg(u); if(w>0.) h=mix(h,textureLod(uH3,u,log2(max(foot*uBr.w,1.))).r,w); } return h; }
`;
const WTR = `
uniform sampler2D uW0,uW1,uW2,uW3;
vec3 wmap(vec2 r,float foot){ vec2 u=r*uB0.zw+uB0.xy; vec3 h=textureLod(uW0,u,log2(max(foot*uBr.x,1.))).rgb; float w;
  if(uBw.y>.003){ u=r*uB1.zw+uB1.xy; w=uBw.y*edg(u); if(w>0.) h=mix(h,textureLod(uW1,u,log2(max(foot*uBr.y,1.))).rgb,w); }
  if(uBw.z>.003){ u=r*uB2.zw+uB2.xy; w=uBw.z*edg(u); if(w>0.) h=mix(h,textureLod(uW2,u,log2(max(foot*uBr.z,1.))).rgb,w); }
  if(uBw.w>.003){ u=r*uB3.zw+uB3.xy; w=uBw.w*edg(u); if(w>0.) h=mix(h,textureLod(uW3,u,log2(max(foot*uBr.w,1.))).rgb,w); } return h; }
`;
// октавы процедурного рельефа и волн: частоты привязаны к карте, набор октав плавно меняется с приближением
const OCT = `
uniform sampler2D uNoise; uniform vec2 uNo[14];
void lev(float se,out int i0,out float r,out float f0){ float L=clamp(log2(se/420.)-uK0,1.,9.99); float f=floor(L); r=L-f; i0=int(f)-1; f0=exp2(uK0+f-1.); }
float oW(int j,float r){ return j==0?1.-r:(j==3?r:1.); }
// волны Герстнера: 3 октавы × 3 направления; возвращает смещение (x,y,z) и наклоны поверхности
void gerst(vec2 rel,float se,out vec3 d,out vec2 g){ int i0; float r,f0; lev(se,i0,r,f0); d=vec3(0.); g=vec2(0.); vec3 wn=textureLod(uNoise,rel*f0+uNo[i0]+vec2(uT*.004,0.),2.).rgb-.5,wm=textureLod(uNoise,rel*f0*2.+uNo[i0+1]-vec2(0.,uT*.006),1.5).rgb-.5; float gust=clamp(.75+1.9*wn.x+.8*wm.x,.25,1.5);
  for(int j=1;j<4;j++){ float fr=f0*exp2(float(j)),lam=se/fr,w=j==1?1.-r*.7:(j==3?r:1.); vec2 uv=vec2(rel.x,-rel.y)*fr+vec2(uNo[i0+j].x,-uNo[i0+j].y);
    for(int m=0;m<3;m++){ vec2 q=m==0?vec2(11.,3.):(m==1?vec2(8.,-6.):vec2(13.,-1.)); if(j==2) q=q.yx*vec2(1.,-1.); float ql=length(q),ph=2.*PI*fract(dot(q,uv))+(wn.y*7.+wm.z*5.+wm.x*float(m)*3.)-uT*(1.5+.55*float(m)+.5*float(j)),A=.0125*lam/ql*5.*w*gust*(m==0?1.:.65); vec2 dir=q/ql; float s=sin(ph),c=cos(ph),k=2.*PI*ql/lam;
      d.xy+=.75*A*dir*c; d.z+=A*s; g+=dir*k*A*c; } } }
`;
const FOG = `
vec3 skyL(vec3 d){ float el=clamp(d.z,-1.,1.); vec2 u=vec2(atan(d.x,d.y)/(2.*PI)+.5, sqrt(clamp(el,0.,1.))*.98+.01); return texture(uSky,u).rgb; }
// воздушная перспектива: ослабление по длинам волн + рассеянный к глазу свет неба
vec3 air(vec3 c,vec3 g){ vec3 v=g-uCam; float dist=length(v)/uP; v/=dist*uP; float d=max(0.,dist-.62); vec3 T=exp(-d*uFog*vec3(.15,.19,.25)); vec3 in1=skyL(normalize(vec3(v.xy,.035)));
  return c*T+in1*.88*(1.-T); }
vec3 tone(vec3 c){ c*=uExpo; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
`;
export const SKY_VS = `#version 300 es
out vec2 vU; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); vU=p*.5+.5; gl_Position=vec4(p,.99999,1.); }`;
// ── атмосфера: однократное рассеяние Рэлея и Ми вдоль луча, маленькая таблица неба на каждый кадр ──
export const LUT_FS = `#version 300 es
precision highp float; in vec2 vU; out vec4 o; uniform vec3 uSun; uniform float uNight,uHaze;
const float R0=6360.,R1=6430.; const vec3 bR=vec3(5.8e-3,13.5e-3,33.1e-3),bO=vec3(.65e-3,1.88e-3,.085e-3);
float hit(vec3 o,vec3 d,float R){ float b=dot(o,d),c=dot(o,o)-R*R,h=b*b-c; return h<0.?-1.:-b+sqrt(h); }
void main(){ float az=(vU.x-.5)*6.2831853,s=clamp((vU.y-.01)/.98,0.,1.),el=s*s; vec3 d=vec3(sin(az)*sqrt(1.-el*el),cos(az)*sqrt(1.-el*el),el),p0=vec3(0.,0.,R0+.35); float bM=uHaze*4e-3;
  float L=hit(p0,d,R1),dt=L/18.,mu=dot(d,uSun); vec2 od=vec2(0.); vec3 sR=vec3(0.),sM=vec3(0.);
  for(int i=0;i<18;i++){ vec3 p=p0+d*dt*(float(i)+.5); float h=length(p)-R0; vec2 den=exp(-h/vec2(8.,1.2))*dt; od+=den; float tl=hit(p,uSun,R1)/7.; vec2 ol=vec2(0.); float sh=1.;
    for(int j=0;j<7;j++){ float hl=length(p+uSun*tl*(float(j)+.5))-R0; if(hl<-2.) sh=0.; ol+=exp(-max(hl,0.)/vec2(8.,1.2))*tl; }
    vec3 T=exp(-(bR+bO)*(od.x+ol.x)-bM*1.1*(od.y+ol.y))*sh; sR+=den.x*T; sM+=den.y*T; }
  float g=.76,pr=.0597*(1.+mu*mu),pm=.1194*((1.-g*g)*(1.+mu*mu))/((2.+g*g)*pow(1.+g*g-2.*g*mu,1.5));
  vec3 c=mix(2.3,9.5,smoothstep(.05,.36,uSun.z))*(sR*bR*pr+sM*bM*pm*.7); float lo=smoothstep(.0,.35,uSun.z); vec3 ms=(1.-exp(-(bR*od.x*1.6+bM*od.y*.5)))*mix(vec3(.20,.23,.38),vec3(.32,.45,.70),lo)*(.36+.55*lo); c=mix(c,vec3(dot(c,vec3(.35,.45,.2)))*mix(vec3(2.3,.70,.20),vec3(1.1,1.,.9),lo),.60)*.88+ms; c+=vec3(.008,.012,.024); vec3 n=mix(vec3(.022,.032,.066),vec3(.004,.007,.020),pow(el,.45))+vec3(.04,.06,.10)*pow(max(mu,0.),6.)*.6;
  o=vec4(sqrt(mix(c,n,uNight)/6.),1.); }`;
export const SKY_FS = HEAD.replace('uniform sampler2D uSky;', 'uniform sampler2D uSky,uNoise;') + FOG.replace('return texture(uSky,u).rgb;', 'vec3 q=texture(uSky,u).rgb; return q*q*6.;') + `
in vec2 vU; out vec4 o;
void main(){ vec2 sc=vec2(vU.x*1080.,(1.-vU.y)*1920.); float a=(sc.x-uC.x)/uP,b=(uC.y-sc.y)/uP; vec3 q=vec3(a, uTilt.y+b*uTilt.x, b*uTilt.y-uTilt.x); vec3 d=normalize(vec3(q.x*uYaw.x+q.y*uYaw.y,-q.x*uYaw.y+q.y*uYaw.x,q.z)); vec3 c=skyL(vec3(d.xy,max(d.z,0.)));
  float mu=max(dot(d,uSun),0.); // солнце и луна — ровный диск в плоскости экрана
  { vec3 sv=vec3(uSun.x*uYaw.x-uSun.y*uYaw.y,uSun.x*uYaw.y+uSun.y*uYaw.x,uSun.z); float dz=sv.y*uTilt.y-sv.z*uTilt.x; if(dz>.05){ vec2 p=vec2(uC.x+uP*sv.x/dz,uC.y-uP*(sv.y*uTilt.x+sv.z*uTilt.y)/dz); float q=length(sc-p),low=smoothstep(.22,.05,uSun.z); vec3 dc=mix(mix(vec3(1.,.90,.70),vec3(1.,.42,.07),low),vec3(.80,.88,1.),uNight);
    float disc=smoothstep(31.,27.,q); vec3 dcol=dc*mix(3.0,1.9,uNight); if(uNight>.4) dcol*=.72+.5*texture(uNoise,(sc-p)/310.+.37).r; c*=mix(vec3(1.),vec3(1.12,.66,.36),low*(1.-uNight)*exp(-q/620.)); c+=dc*(exp(-q/55.)*mix(.75,.16,uNight)+exp(-q/210.)*mix(.34,.045,uNight)); c=mix(c,dcol,disc); } }
  if(d.z>.004){ vec2 u=d.xy/(d.z+.12)*.11+vec2(uT*.0022,0.); float n=texture(uNoise,u).r*.6+texture(uNoise,u*2.7+.3).r*.3+texture(uNoise,u*6.1).r*.1,cl=smoothstep(.47,.74,n)*smoothstep(0.,.12,d.z); c=mix(c,mix(skyL(vec3(d.xy,.05))*1.05+uSunC*(.10+.5*pow(mu,6.)),vec3(.02,.028,.05),uNight),cl*.72);
    if(uNight>.05){ vec2 g=d.xy/(d.z+.4)*150.,id=floor(g); float h=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5453); vec2 pp=fract(g)-.5; c+=uNight*(1.-cl)*step(.975,h)*smoothstep(.22,.0,length(pp))*vec3(.8,.9,1.)*(.5+.5*sin(uT*3.+h*900.)); } }
  o=vec4(tone(c),1.); }`;
const SKQ = FOG.replace('return texture(uSky,u).rgb;', 'vec3 q=texture(uSky,u).rgb; return q*q*6.;');
// ── земля и вода: одна сетка, натянутая на экран ──
export const LAND_VS = HEAD + PROJ + HGT + WTR + OCT + `
uniform vec2 uGrid; uniform vec4 uEx; uniform sampler2D uMask;   // uEx: x0,y0,x1,y1 — область сетки на экране
out vec2 vGr; out vec3 vG; out float vDep;
void main(){ int nx=int(uGrid.x); vec2 uv=vec2(float(gl_VertexID%nx),float(gl_VertexID/nx))/(uGrid-1.); vec2 sc=mix(uEx.xy,uEx.zw,uv); float a=(sc.x-uC.x)/uP,b=(uC.y-sc.y)/uP;
  float Y=b*uP/(uTilt.x-b*uTilt.y),dep=Y*uTilt.y+uP,X=a*dep; vec2 vM,vRel; vec2 g=vec2(X*uYaw.x+Y*uYaw.y,-X*uYaw.y+Y*uYaw.x),rel=vec2(g.x,-g.y)/uS; float se=uS*uP/dep,foot=2.6/se/max(uTilt.x,.3)*.55; vM=uv;
  float e=max(foot*1.2,3.2/se); float h=hgt(rel,foot),hx=hgt(rel+vec2(e,0.),foot),hy=hgt(rel+vec2(0.,-e),foot); vec3 w=wmap(rel,foot); float riv=texture(uMask,uv).b,wat=max(smoothstep(.45,.75,w.r),riv); vGr=vec2(hx-h,hy-h)*uHk/(e*uS);
  float z=h*uHk; int i0; float r,f0; lev(se,i0,r,f0); float rough=.35+1.6*min(length(vGr),1.);
  for(int j=0;j<3;j++){ float fr=f0*exp2(float(j)); z+=(texture(uNoise,rel*fr+uNo[i0+j]).r*2.-1.)*.0085*se/fr*oW(j,r)*rough*(uP/dep>0.?dep/uP:1.); }
  z=mix(z,h*uHk-1.5,riv); z=mix(z,0.,smoothstep(.4,.6,w.r)); vec3 off=vec3(0.);
  if(wat>.02&&dep<uP*5.){ vec3 d; vec2 gg; gerst(rel,se,d,gg); off=d*wat*dep/uP*smoothstep(5.,3.,dep/uP); if(riv>.02) off*=.35; }
  vRel=rel; vG=vec3(g,z)+off; gl_Position=toClip(vG,vDep); }`;
// первый проход: только место точки и наклон рельефа; свет считается вторым проходом один раз на пиксель
export const GEO_FS = `#version 300 es
precision highp float; in vec2 vGr; in vec3 vG; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; void main(){ o0=vec4(vG,1.); o1=vec4(vGr,0.,1.); }`;
export const LAND_FS = HEAD + HGT + WTR + OCT + SKQ + `
uniform sampler2D uMask,uDecal,uSteppe,uRock,uSnowT,uIceT; uniform float uSnow,uIce,uTint,uGreen,uFrontK; uniform vec4 uFl[6]; uniform int uFn;
in vec2 vU; out vec4 o; uniform vec4 uEx; uniform highp sampler2D uG0,uG1;
vec3 tri1(sampler2D tx,vec2 uv,float z,vec3 w,float lod){ vec3 c=vec3(0.); if(w.z>.001) c+=w.z*textureLod(tx,uv,lod).rgb; if(w.x>.001) c+=w.x*textureLod(tx,vec2(uv.y,z),lod).rgb; if(w.y>.001) c+=w.y*textureLod(tx,vec2(uv.x,z),lod).rgb; return c; }
vec3 tri(sampler2D tx,vec2 u0,vec2 u1,float z,vec3 w,float lod,float k){ vec3 a=vec3(0.); if(k<.995) a=tri1(tx,u0,z,w,lod); if(k>.005) a=mix(a,tri1(tx,u1,z*2.,w,lod+1.),k); return a; }
void main(){ ivec2 ip=ivec2(gl_FragCoord.xy); vec4 g0=texelFetch(uG0,ip,0); if(g0.a<.5) discard; vec3 vG=g0.xyz; vec2 vGr=texelFetch(uG1,ip,0).xy,vRel=vec2(vG.x,-vG.y)/uS;
  vec2 gq=vec2(vG.x*uYaw.x-vG.y*uYaw.y,vG.x*uYaw.y+vG.y*uYaw.x); float vDep=max(gq.y*uTilt.y+uP,uP*.05); vec2 vM=(vec2(uC.x+uP*gq.x/vDep,uC.y-uP*gq.y*uTilt.x/vDep)-uEx.xy)/(uEx.zw-uEx.xy);
  { float dz=gq.y*uTilt.y-vG.z*uTilt.x+uP,n=uP*.05,f=uP*60.; gl_FragDepth=clamp(((f+n)/(f-n)-2.*f*n/((f-n)*dz))*.5+.5,0.,1.); }
  float se=uS*uP/vDep; vec3 ms=texture(uMask,vM).rgb; vec4 dc=texture(uDecal,vM); vec3 V=uCam-vG; float vd=length(V); V/=vd; float foot=1.3/se;
  vec3 w=wmap(vRel,foot); float fw=max(fwidth(w.r),.015),sea=smoothstep(.5-fw,.5+fw,w.r),riv=smoothstep(.35,.6,ms.b); int i0; float r,f0; lev(se,i0,r,f0);
  // процедурный рельеф: наклоны октав
  vec2 gn=vec2(0.); float var=0.; float rough=.35+1.6*min(length(vGr),1.);
  for(int j=0;j<4;j++){ float fr=f0*exp2(float(j)); vec3 n=textureLod(uNoise,vRel*fr+uNo[i0+j],float(j)*.4+.3*(vDep/uP-1.)).rgb*2.-1.; float ww=oW(j,r); gn+=vec2(n.y,-n.z)*ww; if(j<3) var+=n.x*ww; }
  vec2 gr=vGr*1.05+gn*.52*rough*(1.-riv); vec3 N=normalize(vec3(-gr,1.)); float cloud=.62+.38*smoothstep(.34,.6,texture(uNoise,vG.xy*.00017+vec2(uT*.006,uT*.002)).r);
  vec3 c; float shade=mix(1.,w.b*1.12,.86); float enemy=smoothstep(.3,.7,ms.r); vec3 sun=uSunC*cloud;
  if(max(sea,riv)<.999){
    vec3 tw=pow(abs(N),vec3(5.)); tw=max(tw/(tw.x+tw.y+tw.z)-.06,0.); tw/=tw.x+tw.y+tw.z; float rk=smoothstep(.28,.72,r); float zz=vG.z/uS,fr=f0*2.,lod=max(0.,log2(512.*fr/se)+.35+.6*log2(max(vDep/uP,1.))); vec2 u1=vRel*fr*2.+uNo[i0+2],u0=vRel*fr+uNo[i0+1];
    float lumN=texture(uNoise,vRel*f0*13.+uNo[i0+1]).r; float sl=1.-N.z,cliff=smoothstep(.10,.30,sl+var*.02); vec3 st=tri(uSteppe,u0,u1,zz*fr,tw,lod,rk); vec3 m=st*mix(vec3(1.),vec3(.80,1.02,.62),uGreen);
    if(cliff>.02) m=mix(m,tri(uRock,u0,u1,zz*fr,tw,lod,rk),cliff);
    float sn=smoothstep(-.28,.50,uSnow*1.0-.55+var*.34+(lumN-.5)*1.05-sl*3.6+N.x*-.22-N.y*.20)*min(1.,uSnow*2.); if(sn>.02) m=mix(m,tri(uSnowT,u0,u1,zz*fr,tw,lod,rk),sn);
    float lum=dot(m,vec3(.32,.48,.20)); vec3 tint=mix(vec3(.74,.058,.040),vec3(.215,.275,.385),enemy); tint=mix(tint,vec3(.40,.38,.32),smoothstep(.4,.6,w.g)); vec3 alb=mix(m*vec3(1.,.9,.8),tint*(.22+1.30*lum),uTint); alb=mix(alb,mix(vec3(.80,.44,.38),vec3(.66,.74,.86),enemy)*(.35+.75*lum),sn*mix(.13,.36,enemy));
    float nl=max(dot(N,uSunL),0.),hv=max(dot(N,normalize(uSunL+V)),0.); vec3 sky=uAmb*(.55+.45*N.z);
    c=alb*(sun*nl*shade+sky*mix(.72,1.,shade)+vec3(.10,.07,.05)*uSunC*max(-N.y*.3+.1,0.)); c+=sun*sn*pow(hv,60.)*.10*shade;
  }
  if(max(sea,riv)>.001){
    // вода: нормаль волн Герстнера, отражение неба по Френелю, блик солнца, пена у берега
    vec3 d; vec2 g; gerst(vRel,se,d,g); vec2 cap=gn*.30; float far=smoothstep(4.,1.,vDep/uP); g*=mix(.35,1.,far); vec3 Nw=normalize(vec3(-(g*(riv>.5?.5:1.)+cap*.55),1.)); float nv=max(dot(Nw,V),0.),F=.02+.98*pow(1.-nv,5.); vec3 R=reflect(-V,Nw); R.z=abs(R.z);
    float dp=riv>.5?.35:smoothstep(.5,.95,w.r); float rv=riv>.5?1.:0.; vec3 body=(1.+1.6*rv)*mix(vec3(.022,.115,.200),vec3(.006,.034,.105),dp)*(uSunC*(.30+.5*uSunL.z*cloud)+uAmb*1.1); float cr=smoothstep(.6,3.4,d.z*vDep/uP*1.4);
    body+=vec3(.02,.10,.11)*uSunC*cr*.6; vec3 rf=skyL(normalize(R)); vec3 H=normalize(uSun+V); float sp=pow(max(dot(Nw,H),0.),220.)*1.3+pow(max(dot(Nw,H),0.),36.)*.22; vec3 wc=mix(body,rf*.95,F*(1.-.35*rv))+sun*sp*(.25+F);
    float sh=sea>.01?smoothstep(.72,.52,w.r):smoothstep(.95,.62,ms.b)*.4; float fo=sh*smoothstep(.45,.75,texture(uNoise,vRel*f0*8.+uNo[i0+3]+vec2(uT*.01,0.)).r+.25*sin(uT*1.3+w.r*40.)); fo+=smoothstep(3.0,5.2,d.z)*.32*texture(uNoise,vRel*f0*8.+uNo[i0+3]).g; wc+=vec3(.75,.82,.88)*(uAmb*.8+sun*.35)*clamp(fo,0.,1.)*.42;
    if(uIce>.01&&riv>.01){ // лёд: трещины, мутные и тёмные окна, иней; отражает по Френелю, но размыто
      float f1=f0*4.; vec3 a=mix(textureLod(uIceT,vRel*f1*.5+uNo[i0+1],.6).rgb,textureLod(uIceT,vRel*f1+uNo[i0+2],1.2).rgb,r),b=textureLod(uIceT,vRel*f1*2.+uNo[i0+3],1.).rgb; float fz=clamp(uIce*1.5-.5*a.g-(1.-ms.b)*-.3,0.,1.),th=smoothstep(.30,.62,a.g*.7+b.g*.3); vec3 ic=mix(vec3(.20,.42,.56),vec3(.80,.90,.98),th); ic=mix(ic,vec3(.93,.97,1.),max(a.r,b.r*.6)*.8); ic+=(b.b-.5)*.10;
      vec3 Ni=normalize(vec3(-gn*.10-vec2(a.r-.2,b.r-.2)*.05,1.)); float ni=max(dot(Ni,V),0.),Fi=.03+.75*pow(1.-ni,5.); vec3 Ri=reflect(-V,Ni); Ri.z=abs(Ri.z)+.06; vec3 il=ic*(sun*uSunL.z*1.25+uAmb*1.55); il=mix(il,skyL(normalize(Ri)),Fi)+sun*pow(max(dot(Ni,normalize(uSun+V)),0.),90.)*.9; wc=mix(wc,il,fz); }
    c=mix(c,wc,max(sea*step(ms.b,.5),riv)); }
  // наклейки на земле: стрелки, рельсы, следы; линия фронта светится сама
  float gl=ms.g*uFrontK*(1.-sea); c*=1.-gl*.35; c+=vec3(1.,.20,.03)*gl*.55*(1.-dc.a);
  for(int i=0;i<uFn;i++){ vec3 q=vec3(uFl[i].xy,uFl[i].z)-vG; float d2=dot(q,q)/9000.; c+=vec3(1.,.55,.2)*uFl[i].w*max(dot(N,normalize(q)),.15)/(1.+d2*d2*2.+d2*3.)*.9; }
  if(uMist>.01){ float mi=uMist*exp(-max(vG.z-2.,0.)/24.)*smoothstep(.30,.72,texture(uNoise,vG.xy*.00055+vec2(uT*.010,-uT*.004)).r)*(.4+.6*riv+.25); c=mix(c,skyL(normalize(vec3(-V.xy,.10)))*.95+uSunC*.05,clamp(mi,0.,.78)*(1.-.6*riv)); }
  { vec2 ub=vRel*uB0.zw+uB0.xy; vec2 eb=max(-ub,ub-1.)+.012; float ot=smoothstep(.02,.42,max(eb.x,eb.y)); c=mix(c,skyL(normalize(vec3(vG.xy-uCam.xy,.05)))*.8,ot); }
  c=tone(air(c,vG)); float fd=exp(-max(0.,vd/uP-.9)*uFog*.10); c=mix(c,mix(vec3(1.,.44,.12),vec3(1.,.83,.55),smoothstep(.80,1.,ms.g)),smoothstep(.42,.86,ms.g)*uFrontK*(1.-sea)*fd*(1.-.55*uNight*0.));
  vec3 dl=dc.rgb/max(dc.a,.001); c=mix(c,dl*(.80+.28*clamp(dot(N,uSunL)*2.2,0.,1.))*mix(1.,.90,uNight),dc.a*mix(.80,1.,fd)*.96);
  o=vec4(c,1.); }`;
// ── кубики: дома, танки, люди, мост ──
export const BOX_VS = HEAD + PROJ + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 iP; layout(location=3) in vec4 iS; layout(location=4) in vec4 iC; layout(location=5) in vec3 iR;
out vec3 vN,vG,vL; out vec4 vC; flat out vec4 vS; flat out float vK;   // iP: xyz + вид; iS: размеры + зерно; iR: курс, тангаж, свечение
void main(){ vec3 p=aP*iS.xyz; float cp=cos(iR.y),sp=sin(iR.y),cy=cos(iR.x),sy=sin(iR.x); vec3 n=aN; if(iP.w<.5){ p.z+=iS.z*.5; } 
  p=vec3(p.x*cp-p.z*sp,p.y,p.x*sp+p.z*cp); n=vec3(n.x*cp-n.z*sp,n.y,n.x*sp+n.z*cp); p=vec3(p.x*cy-p.y*sy,p.x*sy+p.y*cy,p.z); n=vec3(n.x*cy-n.y*sy,n.x*sy+n.y*cy,n.z);
  vN=n; vG=iP.xyz+p; vL=aP; vC=iC; vS=vec4(iS.xyz,iS.w); vK=iR.z; float d; gl_Position=toClip(vG,d); }`;
export const BOX_FS = HEAD + SKQ + `
in vec3 vN,vG,vL; in vec4 vC; flat in vec4 vS; flat in float vK; out vec4 o; uniform float uSnow; uniform vec4 uFl[6]; uniform int uFn;
void main(){ vec3 N=normalize(vN),alb=pow(vC.rgb,vec3(2.2)),em=vec3(0.),V=normalize(uCam-vG); 
  if(vC.a>.5){ float side=1.-abs(N.z); if(side>.6){ float u=(abs(vN.x)>abs(vN.y)?vL.y*vS.y:vL.x*vS.x),z=(vL.z+.5)*vS.z; vec2 c=vec2(u/5.2,z/6.4),f=fract(c),id=floor(c)+vS.w*97.; float h=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5),win=step(.24,f.x)*step(f.x,.74)*step(.28,f.y)*step(f.y,.78); alb*=mix(1.,.42,win); em=vec3(1.,.62,.22)*win*step(1.-vK,h)*(.35+1.5*uNight); alb*=.72+.28*smoothstep(0.,.5,vL.z+.5); } else alb=mix(alb,vec3(.80,.85,.92),uSnow*.72); }
  if(vC.a<-.5){ float z=vL.z,tier=z<.36?(z-.05)/.31:(z<.64?(z-.36)/.28:(z-.64)/.36); alb*=1.35-.75*tier; alb=mix(alb,vec3(.86,.92,1.),min(1.,uSnow*1.15)*.92*smoothstep(.50,.10,tier)); }
  float nl=max(dot(N,uSunL),0.); vec3 c=alb*(uSunC*(nl*1.05+.06)+uAmb*(.62+.38*N.z)*(vC.a<-.5?1.7:1.))+em; float rim=pow(1.-max(dot(N,V),0.),3.); c+=skyL(normalize(vec3(reflect(-V,N).xy,.3)))*rim*.18; if(abs(vC.a)<.5) c+=alb*vK;
  for(int i=0;i<uFn;i++){ vec3 q=uFl[i].xyz-vG; float d2=dot(q,q)/9000.; c+=alb*vec3(3.,1.6,.6)*uFl[i].w*max(dot(N,normalize(q)),.1)/(1.+d2*d2*2.+d2*3.); }
  o=vec4(tone(air(c,vG)),1.); }`;
// ── частицы: положение каждой считается в вершинном шейдере по её номеру и возрасту ──
export const SNOW_VS = HEAD + PROJ + `
uniform float uPx,uAmt; uniform vec3 uWind,uBox; out float vA; flat out float vB;
vec4 h4(float n){ return fract(sin(vec4(n*12.9898,n*78.233,n*37.719,n*4.581))*43758.5453); }
void main(){ vec4 h=h4(float(gl_VertexID)+1.); float low=step(.86,h.w); vec3 v=mix(uWind*(.7+.6*h.w),vec3(uWind.xy*2.6,-4.),low); vec3 p=fract(h.xyz+v*uT/uBox)*uBox; p.xy-=uBox.xy*vec2(.5,.42); p.xy+=14.*sin(uT*(.8+h.w)+h.xy*40.); if(low>.5) p.z=4.+34.*h.z;
  vec2 g=vec2(p.x*uYaw.x+p.y*uYaw.y,-p.x*uYaw.y+p.y*uYaw.x); float d; gl_Position=toClip(vec3(g,p.z),d); float k=uP/max(d,1.); gl_PointSize=clamp((1.6+3.4*h.w*h.w)*k*uPx,1.,26.*uPx); vA=(h.y<uAmt?1.:0.)*(low>.5?.30:.80)*smoothstep(4.2,1.4,d/uP)*smoothstep(.22,.5,d/uP); vB=k; if(vA<.01) gl_Position=vec4(2.,2.,2.,1.); }`;
export const SNOW_FS = HEAD + `in float vA; flat in float vB; out vec4 o; void main(){ float r=length(gl_PointCoord-.5)*2.,a=vA*smoothstep(1.,vB>1.6?.1:.35,r); vec3 c=mix(vec3(.96,.98,1.),vec3(.45,.55,.75),uNight*.7); o=vec4(c*a,a); }`;
export const FIRE_VS = HEAD + PROJ + `
layout(location=2) in vec4 iP; layout(location=3) in vec4 iA; uniform float uPx; out vec4 vC; flat out float vR; flat out float vK;   // iP: место + размер; iA: возраст, вид, зерно, сила
vec4 h4(float n){ return fract(sin(vec4(n*12.9898,n*78.233,n*37.719,n*4.581)+n*.017)*43758.5453); }
void main(){ int id=gl_VertexID; float n=float(id)+iA.z*517.3,a=iA.x,R=iP.w,kind=iA.y; vec4 h=h4(n+1.),g=h4(n+91.7); vec3 p=iP.xyz; float sz=0.; vec4 c=vec4(0.); float an=h.x*2.*PI,add=0.; vR=h.w; vK=0.;
  if(kind<1.5){ bool wat=kind>.5; // разрыв: 0–27 огонь, 28–75 дым, 76–139 искры и комья
    if(id>=48&&id<76){ float l=.34+.26*h.y,u=a/l; if(u<1.&&!wat){ vec3 v=vec3(cos(an)*.8,sin(an)*.8,.5+1.3*h.z)*R*(1.-exp(-5.*a))*.95*h.w; p+=v+vec3(0.,0.,R*.12); sz=R*(.55+.9*u)*(.6+.6*h.y); float f=1.-u; c=vec4(mix(vec3(1.5,.26,.03),vec3(2.2,1.25,.42),f*f),f*f*.50); add=.66; } }
    else if(id<48){ float l=wat?.9+.7*h.y:1.1+1.5*h.y,u=a/l; if(u<1.){ float e=1.-exp(-3.2*a); p+=vec3(cos(an)*(.25+.55*h.z)*(wat?.45:1.),sin(an)*(.25+.55*h.z)*(wat?.45:1.),(wat?2.7:1.25)*g.x+.1)*R*e*1.25+vec3(16.*a*a,6.*a,(wat?-R*1.5*a*a:R*.45*a)); sz=R*(wat?.26+.55*u:.34+.86*u)*(.7+.6*g.y); vec3 lit=wat?vec3(.50,.62,.74):mix(vec3(.050,.045,.044),vec3(.15,.13,.12),g.z); c=vec4(lit*(wat?uSunC*.22+uAmb*1.3:uSunC*.55+uAmb*.8)+(wat?0.:1.)*vec3(1.5,.34,.05)*pow(max(0.,1.-a/.40),2.)*.45,(wat?.46:.62)*smoothstep(0.,.07,a)*(1.-u)*(1.-u*.4)); vK=1.; } }
    else { float l=.55+.75*h.y,u=a/l; if(u<1.){ float sp=(wat?1.9:2.5)*(.35+.9*h.z); p+=vec3(cos(an)*sp*.72,sin(an)*sp*.72,(.9+1.7*g.x)*(.5+.7*h.z))*R*a; p.z-=R*3.1*a*a; if(p.z<iP.z-2.) u=1.; bool dirt=id>112; sz=wat?R*.11:(dirt?R*.10:R*.075); c=wat?vec4(vec3(.45,.50,.55)*(uSunC*.5+uAmb),.9*(1.-u)):(dirt?vec4(vec3(.05,.04,.035)*(uSunC+uAmb),.9*(1.-u)):vec4(vec3(3.2,1.5,.35)*(1.-u*.6),(1.-u))); add=(wat||dirt)?0.:1.; } }
  } else { // горящая техника: огонь и столб дыма
    float l=kind<2.5?2.6:.6,ph=fract(h.w+uT/l); a=ph; if(id<100){ bool f=id>=68; float u=f?fract(h.w+uT*1.7):ph; float grow=clamp(iA.x/ (f?.4:1.5),0.,1.); if(f){ p+=vec3((h.x-.5)*R*.5,(h.y-.5)*R*.35,R*.12+R*(.55+.5*h.z)*u); sz=R*.42*(1.-u*.65); c=vec4(mix(vec3(2.4,1.2,.32),vec3(1.5,.22,.03),u),(1.-u)*.75*grow); add=.8; } else { p+=vec3((h.x-.5)*R*.4+u*u*R*1.5,(h.y-.5)*R*.3+u*R*.35,R*.45+R*3.1*u); sz=R*(.42+1.35*u)*(.8+.4*h.z); vec3 s=mix(vec3(.06,.055,.055),vec3(.19,.17,.165),u); c=vec4(s*(uSunC*.7+uAmb*.8)+vec3(.9,.25,.05)*pow(1.-u,6.)*.5,.60*smoothstep(0.,.08,u)*(1.-u)*(1.-u*.35)*grow); vK=1.; } } }
  float d; gl_Position=toClip(p,d); float k=uP/max(d,uP*.1); gl_PointSize=min(sz*2.*k*uPx,900.); c.a*=iA.w; vC=vec4(c.rgb*c.a,c.a*(1.-add)); if(c.a<.004||sz<=0.) gl_Position=vec4(2.,2.,2.,1.); }`;
export const FIRE_FS = HEAD + `uniform sampler2D uNoise; in vec4 vC; flat in float vR; flat in float vK; out vec4 o;
void main(){ vec2 q=gl_PointCoord-.5; float r=length(q)*2.; if(r>1.) discard; float a=smoothstep(1.,.15,r); vec3 sh=vec3(1.); if(vK>.5){ float an=vR*6.28; vec2 u=mat2(cos(an),-sin(an),sin(an),cos(an))*q; vec3 n=texture(uNoise,u*.30+vR*7.+vec2(0.,uT*.03)).rgb,m=texture(uNoise,u*.85+vR*3.-vec2(uT*.02,0.)).rgb; float f=n.r*.62+m.r*.38; a=smoothstep(.40,.62,f*.75+.62*(1.-r)-.08); vec2 g=(n.gb-.5)*.9+(m.gb-.5)*.7; g=vec2(cos(an)*g.x+sin(an)*g.y,-sin(an)*g.x+cos(an)*g.y); float li=-q.y*1.1-q.x*.45-g.y*.55-g.x*.25; sh=vec3(clamp(.80+li*1.15,.34,1.75)); } vec3 c=vC.rgb*sh*uExpo*.85; c=c/(1.+c*.55); o=vec4(pow(max(c,0.),vec3(1./1.6)),vC.a)*a; }`;

// ── вид «только рельеф»: чистые цвета сторон, форма видна по свету и теням; вода плоская, неба и дымки нет ──
export const RLAND_VS = LAND_VS.replace('if(wat>.02&&dep<uP*5.)', 'if(false)');
const RCOM = `
const vec3 BG=vec3(.043,.071,.125),LD=vec3(-.6292,.5074,.5886);
vec3 dark(vec3 c){ return mix(c,vec3(.020,.040,.110),.54*uNight); }
float farK(float dep){ return smoothstep(2.3,5.4,dep/uP); }
`;
export const RLAND_FS = HEAD + HGT + WTR + OCT + RCOM + `
uniform sampler2D uMask,uDecal; uniform float uIce,uFrontK; in vec2 vU; out vec4 o; uniform vec4 uEx; uniform highp sampler2D uG0,uG1;
void main(){ ivec2 ip=ivec2(gl_FragCoord.xy); vec4 g0=texelFetch(uG0,ip,0); if(g0.a<.5) discard; vec3 vG=g0.xyz; vec2 vGr=texelFetch(uG1,ip,0).xy,vRel=vec2(vG.x,-vG.y)/uS;
  vec2 gq=vec2(vG.x*uYaw.x-vG.y*uYaw.y,vG.x*uYaw.y+vG.y*uYaw.x); float vDep=max(gq.y*uTilt.y+uP,uP*.05); vec2 vM=(vec2(uC.x+uP*gq.x/vDep,uC.y-uP*gq.y*uTilt.x/vDep)-uEx.xy)/(uEx.zw-uEx.xy);
  { float dz=gq.y*uTilt.y-vG.z*uTilt.x+uP,n=uP*.05,f=uP*60.; gl_FragDepth=clamp(((f+n)/(f-n)-2.*f*n/((f-n)*dz))*.5+.5,0.,1.); }
  float se=uS*uP/vDep,foot=1.3/se; vec3 ms=texture(uMask,vM).rgb; vec4 dc=texture(uDecal,vM); vec2 ub=vRel*uB0.zw+uB0.xy,eb=max(-ub,ub-1.); float inn=1.-smoothstep(-.02,-.002,max(eb.x,eb.y)); vGr*=inn; vec3 w=wmap(vRel,foot); w.b=mix(.86,w.b,inn); float fw=max(fwidth(w.r),.015),sea=smoothstep(.5-fw,.5+fw,w.r),rw=clamp(fwidth(ms.b)*.75,.12,.45),riv=smoothstep(.5-rw,.5+rw,ms.b),enemy=smoothstep(.3,.7,ms.r);
  // процедурный рельеф: октавы шума добавляют складки и овраги поверх настоящих высот
  int i0; float r,f0; lev(se,i0,r,f0); vec2 gn=vec2(0.); float rough=.52+1.7*min(length(vGr),1.);
  for(int j=0;j<4;j++){ float fr=f0*exp2(float(j)); vec3 n=textureLod(uNoise,vRel*fr+uNo[i0+j],float(j)*.7+.5+.3*(vDep/uP-1.)).rgb*2.-1.; gn+=vec2(n.y,-n.z)*oW(j,r)*(j==0?1.:(j==1?.9:(j==2?.42:.14))); }
  vec2 gr=vGr*1.35+gn*.46*rough*(1.-riv); vec3 N=normalize(vec3(-gr,1.)); float li=max(dot(N,LD),0.)/LD.z*mix(1.,min(w.b*1.16,1.08),.9);
  vec3 base=mix(vec3(.665,.208,.180),vec3(.325,.372,.442),enemy); base=mix(base,vec3(.228,.263,.345),smoothstep(.4,.6,w.g));
  vec3 c=base*(.25+.75*min(li,1.)); c+=(base*.75+.10)*clamp(li-1.,0.,1.1)*.62;
  // вода и лёд — ровная заливка с тёмной кромкой берега
  vec3 sc=mix(vec3(.118,.322,.585),vec3(.092,.262,.500),smoothstep(.5,.95,w.r)),rc=mix(vec3(.172,.408,.722),vec3(.294,.561,.902),smoothstep(3.,14.,uS)); rc=mix(rc,vec3(.845,.905,.955),uIce);
  float sv=sea*step(ms.b,.5); c*=1.-.42*smoothstep(.05,.35,ms.b)*(1.-riv); c=mix(c,sc,sv); c=mix(c,rc,riv); c*=1.-.38*exp(-pow((w.r-.5)/(fw*1.6),2.))*(1.-riv);
  c=dark(c); float gl=ms.g*uFrontK*(1.-sea); c=mix(c,vec3(1.,.42,.16),gl*.42*(1.-dc.a)); c=mix(c,mix(vec3(1.,.44,.12),vec3(1.,.80,.50),smoothstep(.80,1.,ms.g)),smoothstep(.42,.86,ms.g)*uFrontK*(1.-sea));
  vec3 dl=dc.rgb/max(dc.a,.001); c=mix(c,dl*(.86+.18*min(li,1.))*mix(1.,.90,uNight),dc.a*.97);
  float fd=max(farK(vDep),smoothstep(-.01,.24,max(eb.x,eb.y))); o=vec4(mix(c,BG,fd),1.); }`;
export const RBOX_FS = HEAD + RCOM + `
in vec3 vN,vG,vL; in vec4 vC; flat in vec4 vS; flat in float vK; out vec4 o;
void main(){ vec3 N=normalize(vN),c=vC.rgb; float em=0.; c*=.50+.62*max(dot(N,LD),0.)+.10*max(N.z,0.);
  if(vC.a>.5&&1.-abs(N.z)>.6){ float u=(abs(vN.x)>abs(vN.y)?vL.y*vS.y:vL.x*vS.x),z=(vL.z+.5)*vS.z; vec2 q=vec2(u/5.2,z/6.4),f=fract(q),id=floor(q)+vS.w*97.; float h=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5),win=step(.24,f.x)*step(f.x,.74)*step(.28,f.y)*step(f.y,.78); c*=mix(1.,.62,win); em=win*step(1.-vK,h)*uNight; c*=.78+.22*smoothstep(0.,.5,vL.z+.5); }
  if(abs(vC.a)<.5) c+=vC.rgb*vK*.75; c=mix(mix(dark(c),c,min(1.,vK*1.7)),vec3(1.,.78,.42),em*.9); vec2 g=vec2(vG.x*uYaw.x-vG.y*uYaw.y,vG.x*uYaw.y+vG.y*uYaw.x); o=vec4(mix(c,BG,farK(g.y*uTilt.y-vG.z*uTilt.x+uP)),1.); }`;
