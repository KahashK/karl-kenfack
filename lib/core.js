/* Ion core : ions that follow a magnetic field, circle around Karl, then draw the symbol of the card that is played. Plain WebGL2, no library. */
window.IonCore=(()=>{
const cv=document.getElementById('core');const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const gl=cv&&cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});
if(!gl){document.documentElement.classList.add('nogl');return null}
const small=Math.min(innerWidth,innerHeight)<600;
let N=small?18000:24000,draw=N,dpr=Math.min(devicePixelRatio||1,small?1.75:1.5),W=0,H=0;
const V='#version 300 es\nprecision highp float;\n';
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,V+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);
 const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u,a:k=>gl.getAttribLocation(p,k)}}
// ---------- ions
const PI=prog(`
in vec4 aA,aB,aS;uniform float uT,uMix,uFA,uFB,uR,uDpr,uAlpha,uShock,uSize,uTurn;uniform vec2 uC,uRes,uPtr,uTilt;uniform vec3 uTint;
out vec3 vC;
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 field(){float L=.42+1.25*pow(aS.x,1.35);float dir=aS.w<.24?-1.:1.;
 float k=fract(aS.y+dir*uT*.045/L);float th=acos(1.-2.*k);float s=sin(th);float r=L*s*s;float ph=aS.z*6.2832;
 vec3 p=r*vec3(s*cos(ph),cos(th),s*sin(ph));float w=uT*5.*dir+aS.y*60.;p+=.016*vec3(cos(w),sin(w*.9),sin(w));
 p.xz*=r2(uT*.10);p.xy*=r2(.42);p.yz*=r2(-.35+uTilt.y*.3);return p;}
vec3 shape(vec3 p){p.xz*=r2(uTilt.x*.42+sin(uT*.4)*uTurn);p.yz*=r2(-uTilt.y*.22);
 float w=uT*(1.1+aS.x)+aS.z*40.;return p+.0035*vec3(cos(w),sin(w*1.3),cos(w*.7));}
void main(){
 vec3 a=uFA>.5?field():shape(aA.xyz),b=uFB>.5?field():shape(aB.xyz);
 float m=smoothstep(0.,1.,clamp(uMix*1.7-aS.x*.7,0.,1.));float g=sin(m*3.14159);
 vec3 p=mix(a,b,m);p.xz*=r2(g*(aS.w-.5)*2.4);p*=1.+g*(aS.z-.35)*.55;
 float d0=length(p.xy);float sh=exp(-pow((d0-uShock*2.6)/.16,2.))*step(.001,uShock)*(1.-uShock);p*=1.+sh*.22;
 float k=2.9/(2.9-p.z);vec2 q=uC+vec2(p.x,-p.y)*uR*k;
 vec2 dp=q-uPtr;float dd=dot(dp,dp);q+=normalize(dp+.001)*exp(-dd/5200.)*30.*(.4+aS.z);
 gl_Position=vec4(q.x/uRes.x*2.-1.,1.-q.y/uRes.y*2.,0.,1.);
 float ba=uFA>.5?.55:aA.w,bb=uFB>.5?.55:aB.w,br=mix(ba,bb,m);
 float sz=mix(uFA>.5?1.5:1.25,uFB>.5?1.5:1.25,m)*(.75+.5*aS.z)+g*.8+sh*1.5;
 gl_PointSize=max(1.,sz*uSize*k*uDpr);
 bool hot=aS.w<.24;float inShape=mix(1.-uFA,1.-uFB,m);
 vec3 cold=mix(vec3(.30,.58,1.),vec3(.86,.94,1.),clamp(br*1.15,0.,1.)),red=vec3(1.,.30,.22);
 cold=mix(cold,uTint*(.55+.6*br)+.12,.62*inShape);vec3 c=hot?mix(red,cold,inShape*.9):cold;
 float tw=.82+.18*sin(uT*3.+aS.y*90.);
 vC=c*(br*mix(1.,1.12,inShape)+.05+g*.35+sh)*tw*uAlpha;}`,
`in vec3 vC;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;vec3 c=vC*(1.-d*d*.75);o=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`);
const S=new Float32Array(N*4);for(let i=0;i<S.length;i++)S[i]=Math.random();
const buf=()=>gl.createBuffer();const bS=buf(),b1=buf(),b2=buf();
gl.bindBuffer(gl.ARRAY_BUFFER,bS);gl.bufferData(gl.ARRAY_BUFFER,S,gl.STATIC_DRAW);
const zero=new Float32Array(N*4);for(const b of[b1,b2]){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,zero,gl.DYNAMIC_DRAW)}
const shapes={field:null};let A={b:b1,f:1},B={b:b2,f:1},mix=1,cur='field',want='field';
function to(name){want=name;if(!(name in shapes))return;if(name===cur)return;if(mix<.55&&mix>0)return;
 const t=A;A=B;B=t;B.f=shapes[name]?0:1;if(shapes[name]){gl.bindBuffer(gl.ARRAY_BUFFER,B.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,shapes[name])}
 mix=still?1:0;cur=name;dirty=true}
// ---------- symbols, drawn once then sampled
const ICON={
 strat:c=>{c.beginPath();c.arc(128,104,58,Math.PI*.78,Math.PI*2.22);c.lineTo(150,186);c.lineTo(106,186);c.closePath();c.stroke();line(c,108,204,148,204);line(c,114,220,142,220);c.beginPath();c.moveTo(108,112);c.lineTo(120,98);c.lineTo(128,116);c.lineTo(136,98);c.lineTo(148,112);c.stroke();line(c,128,116,128,184);for(const a of[-2.6,-2.1,-1.57,-1.04,-.54])line(c,128+82*Math.cos(a),104+82*Math.sin(a),128+100*Math.cos(a),104+100*Math.sin(a))},
 social:c=>{rr(c,78,24,100,208,18);c.stroke();line(c,116,42,140,42);c.beginPath();c.moveTo(108,92);c.lineTo(156,122);c.lineTo(108,152);c.closePath();c.fill();line(c,98,184,158,184);line(c,98,202,136,202)},
 brand:c=>{c.beginPath();c.moveTo(52,104);c.lineTo(94,104);c.lineTo(168,58);c.lineTo(168,190);c.lineTo(94,144);c.lineTo(52,144);c.closePath();c.stroke();line(c,94,104,94,144);c.beginPath();c.moveTo(70,146);c.lineTo(82,204);c.lineTo(104,204);c.lineTo(95,148);c.stroke();for(const r of[26,48]){c.beginPath();c.arc(172,124,r,-.85,.85);c.stroke()}},
 comms:c=>{rr(c,44,50,168,166,14);c.stroke();line(c,44,92,212,92);line(c,86,34,86,66);line(c,170,34,170,66);for(let y=0;y<3;y++)for(let x=0;x<4;x++){rr(c,62+x*36,108+y*34,22,20,3);(x===2&&y===1)?c.fill():c.stroke()}},
 creators:c=>{rr(c,96,26,64,112,32);c.stroke();for(const y of[62,82,102])line(c,96,y,122,y);c.beginPath();c.arc(128,108,56,0,Math.PI);c.stroke();line(c,128,164,128,214);line(c,92,216,164,216);c.beginPath();c.arc(128,88,92,-.5,.5);c.stroke();c.beginPath();c.arc(128,88,92,Math.PI-.5,Math.PI+.5);c.stroke()},
 product:c=>{rr(c,28,46,200,158,12);c.stroke();line(c,28,80,228,80);for(const x of[46,62,78]){c.beginPath();c.arc(x,63,4,0,7);c.fill()}rr(c,46,98,76,88,5);c.stroke();line(c,140,106,210,106);line(c,140,126,196,126);c.beginPath();c.moveTo(150,146);c.lineTo(150,194);c.lineTo(163,182);c.lineTo(173,202);c.lineTo(183,197);c.lineTo(173,178);c.lineTo(190,176);c.closePath();c.fill()}
};
function line(c,a,b,d,e){c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()}
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function sample(fn){const k=document.createElement('canvas');k.width=k.height=256;const c=k.getContext('2d',{willReadFrequently:true});c.strokeStyle=c.fillStyle='#fff';c.lineWidth=6;c.lineCap=c.lineJoin='round';fn(c);
 const d=c.getImageData(0,0,256,256).data,p=[];for(let i=0;i<65536;i++)if(d[i*4+3]>120)p.push(i);
 const o=new Float32Array(N*4);for(let i=0;i<N;i++){const j=p[Math.random()*p.length|0],halo=i%9===0;const e=halo?.10:.0;o[i*4]=((j%256)+Math.random()-128)/118+(Math.random()-.5)*e;o[i*4+1]=-((j>>8)+Math.random()-124)/118+(Math.random()-.5)*e;o[i*4+2]=(Math.random()-.5)*(halo?.5:.16);o[i*4+3]=halo?.25:.34+Math.random()*.3}return o}
for(const k in ICON)shapes[k]=sample(ICON[k]);
// ---------- plasma heart
const PC=prog(`in vec2 aP;uniform vec2 uC,uRes;uniform float uR;out vec2 v;void main(){v=aP*1.7;vec2 q=uC+aP*uR*1.7;gl_Position=vec4(q.x/uRes.x*2.-1.,1.-q.y/uRes.y*2.,0.,1.);}`,
`in vec2 v;out vec4 o;uniform float uT,uI,uHot;
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float vein(vec3 p){float a=n(p*2.3+uT*.25),b=n(p*4.7-uT*.4+a*2.);return pow(1.-abs(a*2.-1.),9.)+.7*pow(1.-abs(b*2.-1.),12.);}
void main(){float r=length(v);vec3 c=vec3(0.);vec3 bl=vec3(.26,.55,1.),wh=vec3(.85,.94,1.),rd=vec3(1.,.27,.18);
 float R=.56;if(r<R){float z=sqrt(R*R-r*r);float t=uT*.3;mat2 m=mat2(cos(t),-sin(t),sin(t),cos(t));vec3 f=vec3(v,z)/R,b=vec3(v,-z)/R;f.xz*=m;b.xz*=m;
  float fr=pow(1.-z/R,2.4);c+=mix(bl,rd,uHot*.8)*(vein(f)*.85+vein(b*1.1)*.35)*(1.-fr*.4);c+=bl*fr*.55;}
 c+=mix(rd,wh,smoothstep(.16,.0,r))*exp(-r*r*34.)*1.25;c+=rd*exp(-r*r*13.)*(.34+uHot*.6);
 c+=bl*exp(-pow(r/.62,2.)*2.2)*.20+bl*.10*exp(-r*2.6)*smoothstep(1.7,1.,r);
 c*=uI;o=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`);
const quad=buf();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
// ---------- lattice of light (shells) and containment rings
const LV=[];(function(){const push=(p,q,t0,t1,s,k)=>{LV.push(...p,t0,s,k,...q,t1,s,k)};
 for(let i=0;i<460;i++){const R=[.64,.79,.95][i%3]*(1+(Math.random()-.5)*.05),lat=Math.random()<.6,th=.35+Math.random()*2.45,ph=Math.random()*6.283,len=(.12+Math.random()*Math.random()*1.1),s=Math.random(),n=Math.ceil(len*9)+1;let pr=null;
  for(let j=0;j<=n;j++){const u=j/n,a=lat?ph+u*len:ph,b=lat?th:th+u*len*.6;const p=[R*Math.sin(b)*Math.cos(a),R*Math.cos(b),R*Math.sin(b)*Math.sin(a)];if(pr)push(pr,p,(j-1)/n,u,s,i%3);pr=p}
  if(Math.random()<.4){const R2=R+(Math.random()<.5?-.12:.12),b=lat?th:th+len*.6,a=lat?ph+len:ph;push(pr,[R2*Math.sin(b)*Math.cos(a),R2*Math.cos(b),R2*Math.sin(b)*Math.sin(a)],1,1,s,i%3)}}
 [1.16,1.27,1.4].forEach((R,k)=>{const n=180;for(let j=0;j<n;j++){if(k===0&&j%30>25||k===1&&j%6>2||k===2&&j%90>52)continue;const a=j/n*6.2832,b=(j+1)/n*6.2832;push([R*Math.cos(a),0,R*Math.sin(a)],[R*Math.cos(b),0,R*Math.sin(b)],j/n,(j+1)/n,k/3,3+k);
   if(k===1&&j%12===0)push([R*Math.cos(a),0,R*Math.sin(a)],[(R+.05)*Math.cos(a),0,(R+.05)*Math.sin(a)],j/n,j/n,k/3,3+k)}})})();
const LN=LV.length/6;const PL=prog(`in vec3 aP;in vec3 aQ;uniform float uT,uR,uI,uHot;uniform vec2 uC,uRes,uTilt;out vec3 vC;out float vT;flat out float vS;
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
void main(){vec3 p=aP;float k=aQ.z;if(k<2.5){p.xz*=r2(uT*(.16+.1*k)*(k==1.?-1.:1.));p.xy*=r2(.42+k*.5);}else{p.xz*=r2(uT*(.5-.17*(k-3.))*(k==4.?-1.:1.));p.xy*=r2(.35+(k-3.)*1.05+sin(uT*.23+k)*.25);p.yz*=r2(-.62+(k-3.)*.55+cos(uT*.19+k)*.2);}
 p.yz*=r2(-uTilt.y*.3);p.xz*=r2(uTilt.x*.4);float z=2.9/(2.9-p.z);vec2 q=uC+vec2(p.x,-p.y)*uR*z;gl_Position=vec4(q.x/uRes.x*2.-1.,1.-q.y/uRes.y*2.,0.,1.);
 float dep=clamp(.45+p.z*.55,.10,1.);vC=(k<2.5?mix(vec3(.28,.55,1.),vec3(1.,.36,.26),uHot*.7):vec3(.62,.76,.95))*dep*uI*(k<2.5?.55:.62);vT=aQ.x;vS=aQ.y+k*.13;}`,
`in vec3 vC;in float vT;flat in float vS;uniform float uT;out vec4 o;void main(){float w=fract(vT*.8-uT*(.25+vS*.5)+vS*7.);vec3 c=vC*(.4+2.2*pow(w,10.));o=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`);
const bL=buf();gl.bindBuffer(gl.ARRAY_BUFFER,bL);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(LV),gl.STATIC_DRAW);
// ---------- arcs of electricity
const PB=prog(`in vec4 aP;uniform vec2 uRes;out vec2 v;void main(){v=aP.zw;gl_Position=vec4(aP.x/uRes.x*2.-1.,1.-aP.y/uRes.y*2.,0.,1.);}`,
`in vec2 v;out vec4 o;uniform vec3 uTint;void main(){float d=abs(v.x);vec3 c=(vec3(1.)*exp(-d*d*90.)*1.3+uTint*exp(-d*d*7.)*.6)*v.y*smoothstep(1.,.7,d);o=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`);
const bB=buf();let bolts=[];
function jag(x0,y0,x1,y1,rough){let p=[[x0,y0],[x1,y1]];let d=Math.hypot(x1-x0,y1-y0)*rough;for(let i=0;i<6;i++){const q=[p[0]];for(let j=1;j<p.length;j++){const a=p[j-1],b=p[j],nx=-(b[1]-a[1]),ny=b[0]-a[0],l=Math.hypot(nx,ny)||1,o=(Math.random()-.5)*d;q.push([(a[0]+b[0])/2+nx/l*o,(a[1]+b[1])/2+ny/l*o],b)}p=q;d*=.52}return p}
function ribbon(out,p,w,al){for(let j=1;j<p.length;j++){const a=p[j-1],b=p[j],nx=-(b[1]-a[1]),ny=b[0]-a[0],l=Math.hypot(nx,ny)||1,x=nx/l*w,y=ny/l*w;const q=[[a[0]-x,a[1]-y,-1,al],[a[0]+x,a[1]+y,1,al],[b[0]-x,b[1]-y,-1,al],[b[0]+x,b[1]+y,1,al]];out.push(...q[0],...q[1],...q[2],...q[2],...q[1],...q[3])}}
function bolt(el,life=.55,power=1){if(still||!el)return;bolts.push({el,born:now,life,power,next:0});if(bolts.length>7)bolts.shift()}
// ---------- stage
const anchors=[...document.querySelectorAll('[data-core]')];let role=null,tint=[.55,.78,1],now=0,last=0,shock=0,hot=0,dirty=true,sy=scrollY,acc=0,cnt=0;
const pos={x:innerWidth/2,y:innerHeight/2,r:200,a:0,i:0,first:true},ptr={x:-999,y:-999},tilt={x:0,y:0,tx:0,ty:0};
addEventListener('pointermove',e=>{ptr.x=e.clientX;ptr.y=e.clientY;tilt.tx=e.clientX/innerWidth*2-1;tilt.ty=e.clientY/innerHeight*2-1},{passive:true});
addEventListener('pointerout',e=>{if(!e.relatedTarget){ptr.x=ptr.y=-999;tilt.tx=tilt.ty=0}});
function size(){const w=document.documentElement.clientWidth,h=innerHeight;if(small&&W&&w===W/dpr&&Math.abs(h-cv.clientHeight)<130&&cv.width)return;cv.style.height=h+'px';W=cv.width=Math.round(w*dpr);H=cv.height=Math.round(h*dpr);dirty=true}
addEventListener('resize',size);size();addEventListener('scroll',()=>dirty=true,{passive:true});
function target(){const h=innerHeight;let best=null,bv=.16;for(const a of anchors){const b=a.getBoundingClientRect();const v=Math.max(0,Math.min(b.bottom,h)-Math.max(b.top,0))/Math.min(b.height,h);if(v>bv){bv=v;best=[a,b]}}
 if(!best)return{x:innerWidth*.5,y:h*.5,r:Math.max(innerWidth,h)*.42,a:.20,i:0,s:'field',z:1};
 const[a,b]=best,k=a.dataset.core,mn=Math.min(b.width,b.height);
 if(k==='chamber')return{x:b.left+b.width/2,y:b.top+b.height*(role?.52:.56),r:mn*(role?.45:.31),a:1,i:role?.17:1,s:role||'field',z:1,near:1};
 return{x:b.left+b.width/2,y:b.top+b.height*(k==='hero'?.42:.45),r:mn*.52,a:1,i:.0,s:'field',z:1.25,near:1}}
let sizeK=1;
function frame(t){requestAnimationFrame(frame);if(document.hidden)return;t/=1000;let dt=Math.min(.05,t-last);last=t;if(still&&!dirty)return;dirty=false;now=still?1.7:now+dt;
 const g=target();to(g.s);const ds=scrollY-sy;sy=scrollY;pos.y-=ds;
 if(pos.first||still){Object.assign(pos,g);pos.first=false}else{const e=1-Math.exp(-dt*(g.near?7:3));for(const k of['x','y','r','i'])pos[k]+=(g[k]-pos[k])*e;pos.a+=(g.a-pos.a)*(1-Math.exp(-dt*5));}
 sizeK+=(g.z-sizeK)*.1;if(still)sizeK=g.z;
 if(mix<1)mix=Math.min(1,mix+dt/1.7);if(want!==cur)to(want);
 if(shock>0){shock+=dt*.95;if(shock>=1)shock=0}hot*=Math.exp(-dt*1.6);
 const e2=1-Math.exp(-dt*4);tilt.x+=(tilt.tx-tilt.x)*e2;tilt.y+=(tilt.ty-tilt.y)*e2;
 const cx=pos.x*dpr,cy=pos.y*dpr,R=pos.r*dpr;
 gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 const at=(p,k,b,n,s,o)=>{const l=p.a(k);if(l<0)return;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,s,o)};
 const clean=()=>{for(let i=0;i<4;i++)gl.disableVertexAttribArray(i)};
 const beat=1+.06*Math.sin(now*2.1)+.04*Math.sin(now*5.3);
 if(pos.i>.02&&pos.y>-pos.r*2&&pos.y<innerHeight+pos.r*2){let u=PC.u;gl.useProgram(PC.p);gl.uniform2f(u.uC,cx,cy);gl.uniform2f(u.uRes,W,H);gl.uniform1f(u.uR,R);gl.uniform1f(u.uT,now);gl.uniform1f(u.uI,pos.i*beat);gl.uniform1f(u.uHot,hot);at(PC,'aP',quad,2,0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);clean();
  u=PL.u;gl.useProgram(PL.p);gl.uniform2f(u.uC,cx,cy);gl.uniform2f(u.uRes,W,H);gl.uniform1f(u.uR,R);gl.uniform1f(u.uT,now);gl.uniform1f(u.uI,Math.max(pos.i,.0));gl.uniform1f(u.uHot,hot);gl.uniform2f(u.uTilt,tilt.x,tilt.y);at(PL,'aP',bL,3,24,0);at(PL,'aQ',bL,3,24,12);gl.drawArrays(gl.LINES,0,LN);clean()}
 {const u=PI.u;gl.useProgram(PI.p);gl.uniform2f(u.uC,cx,cy);gl.uniform2f(u.uRes,W,H);gl.uniform1f(u.uR,R);gl.uniform1f(u.uT,now);gl.uniform1f(u.uMix,mix);gl.uniform1f(u.uFA,A.f);gl.uniform1f(u.uFB,B.f);gl.uniform1f(u.uDpr,dpr);gl.uniform1f(u.uAlpha,pos.a);gl.uniform1f(u.uShock,shock);gl.uniform1f(u.uSize,Math.max(.62,sizeK)*(small?1.18:1)*(draw<N?1.25:1));gl.uniform1f(u.uTurn,.16);gl.uniform3f(u.uTint,...tint);gl.uniform2f(u.uPtr,ptr.x*dpr,ptr.y*dpr);gl.uniform2f(u.uTilt,tilt.x,tilt.y);
 at(PI,'aA',A.b,4,0,0);at(PI,'aB',B.b,4,0,0);at(PI,'aS',bS,4,0,0);gl.drawArrays(gl.POINTS,0,draw);clean()}
 bolts=bolts.filter(b=>now-b.born<b.life);
 if(bolts.length){const out=[];for(const b of bolts){if(now>b.next){const q=b.el.getBoundingClientRect(),ty=q.top<pos.y&&q.bottom>pos.y?pos.y:(q.top>pos.y?q.top+10:q.bottom-10),tx=Math.max(q.left+12,Math.min(q.right-12,q.left+q.width*(.3+Math.random()*.4)));const a=Math.atan2(ty-pos.y,tx-pos.x),r=pos.r*.5;b.p=jag((pos.x+Math.cos(a)*r)*dpr,(pos.y+Math.sin(a)*r)*dpr,tx*dpr,ty*dpr,.22);const m=b.p[24],e=b.p[34];b.q=jag(m[0],m[1],e[0]+(Math.random()-.5)*90*dpr,e[1]+40*dpr*Math.random(),.3);b.next=now+.055}
   const f=(1-(now-b.born)/b.life)*b.power;ribbon(out,b.p,9*dpr,f);ribbon(out,b.q,5*dpr,f*.6)}
  gl.useProgram(PB.p);gl.uniform2f(PB.u.uRes,W,H);gl.uniform3f(PB.u.uTint,...tint);gl.bindBuffer(gl.ARRAY_BUFFER,bB);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(out),gl.DYNAMIC_DRAW);at(PB,'aP',bB,4,0,0);gl.drawArrays(gl.TRIANGLES,0,out.length/4);clean()}
 // lighter on slow devices
 acc+=dt;if(++cnt===50){if(acc/50>.027&&!still&&!window.ION_FULL){if(draw===N)draw=N>>1;else if(dpr>1){dpr=1;size()}}acc=cnt=0}
 cv.dataset.state=cur}
requestAnimationFrame(frame);
cv.addEventListener('webglcontextlost',()=>document.documentElement.classList.add('nogl'));
return{play(r,el,t){role=r;if(t)tint=t;shock=still?0:.001;hot=1;bolt(el,.8,1.3);dirty=true},release(){role=null;tint=[.55,.78,1];dirty=true},spark(el,t){if(t&&!role)tint=t;hot=Math.max(hot,.4);bolt(el,.45,.9)}}
})();
