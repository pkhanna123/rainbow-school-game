import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {R,pick,clamp,damp,cv,tx} from './tex.js';
// bones: 0 hips 1 spine 2 head 3 armL 4 foreL 5 armR 6 foreR 7 legL 8 shinL 9 legR 10 shinR 11 eyes 12 mouth
const BP=[[0,.56,0,-1],[0,.62,0,0],[0,.9,0,1],[.135,.845,0,1],[.15,.69,0,3],[-.135,.845,0,1],[-.15,.69,0,5],[.062,.55,0,0],[.062,.3,0,7],[-.062,.55,0,0],[-.062,.3,0,9],[0,1.085,.13,2],[0,.985,.15,2]];
const cc=c=>new THREE.Color(c);
function skin(g,fw,fc){if(g.index)g=g.toNonIndexed();const p=g.attributes.position,n=p.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4),co=new Float32Array(n*3);for(let i=0;i<n;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),w=fw(x,y,z);si[i*4]=w[0];si[i*4+1]=w[1]??0;sw[i*4]=1-(w[2]??0);sw[i*4+1]=w[2]??0;const c=typeof fc=='function'?fc(x,y,z):fc;co[i*3]=c.r;co[i*3+1]=c.g;co[i*3+2]=c.b}g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setAttribute('color',new THREE.BufferAttribute(co,3));g.deleteAttribute('uv');return g}
const lathe=(pts,x=0,z=0,sx=1,sz=1,seg=12)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);g.scale(sx,1,sz);g.translate(x,0,z);return g};
const sph=(r,x,y,z,sx=1,sy=1,sz=1,a=14,b=10)=>{const g=new THREE.SphereGeometry(r,a,b);g.scale(sx,sy,sz);g.translate(x,y,z);return g};
export const SK=['#f1c9a0','#e3b083','#cf9565','#b67a4c'];
export function charGeo(o){const G=[],sk=cc(o.skin),hair=cc(o.hair||'#1a120e'),sh=cc(o.shirt),low=cc(o.low),w=cc('#fff'),add=(g,f,c)=>G.push(skin(g,f,c));
 const ad=o.adult,one=i=>()=>[i];const sareeC=cc(o.saree||'#a33'),skirt=o.girl&&!ad;
 // torso
 const bw=ad?1.12:1;add(lathe([[0,.53],[.1,.535],[.118,.58],[.112,.66],[.122,.76],[.118,.83],[.07,.875],[.045,.9],[.045,.94]],0,0,1.12*bw,.86*bw,16),(x,y)=>y>.9?[1,2,clamp((y-.9)/.04,0,1)]:[0,1,clamp((y-.56)/.1,0,1)],(x,y)=>y>.885?sk:(y<.575&&!o.saree?low:(o.saree?(y>.72?sh:sareeC):sh)));
 // arms
 for(const s of [1,-1]){const a=s>0?3:5,x=.15*s;add(lathe([[0,.52],[.022,.525],[.03,.55],[.027,.6],[.03,.68],[.034,.72],[.045,.76],[.05,.82],[.036,.862],[0,.872]],x,0,1,1,10),(x,y)=>[a,a+1,clamp((.73-y)/.08,0,1)],(x,y)=>y>(o.full?.565:.735)?(o.sweater?cc(o.sweater):sh):sk);add(sph(.034,x,.505,.005,.85,1.15,1,10,8),one(a+1),sk);add(sph(.013,x-.02*s,.515,.025,1,1.5,1,6,5),one(a+1),sk)}
 // legs
 for(const s of [1,-1]){const a=s>0?7:9,x=.062*s;add(lathe([[0,.03],[.036,.035],[.034,.09],[.038,.17],[.037,.25],[.041,.3],[.05,.36],[.06,.46],[.062,.55],[0,.57]],x,0,1,1,10),(x,y)=>[a,a+1,clamp((.34-y)/.08,0,1)],(x,y)=>(ad||o.pants)?(y>.05?low:sk):y>(skirt?.6:.36)?low:y<.2?w:sk);
  add(sph(.05,x,.035,.03,.82,.62,1.5,12,8),one(a+1),cc(ad?'#2a1a12':'#111'))}
 if(!ad&&!skirt)for(const s of [1,-1])add(lathe([[.066,.33],[.07,.335],[.066,.5],[.06,.55]],.062*s,0,1,1,12),(x,y)=>[s>0?7:9,0,clamp((y-.5)/.08,0,1)],low);
 const legW=(x,y,top)=>{const t=clamp((top-y)/.2,0,1)*.92;return[0,x>=0?7:9,t]};
 if(skirt){const pts=[[.112,.6],[.13,.55],[.155,.45],[.175,.345],[.168,.345]],g=lathe(pts,0,0,1.05,.9,28);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<.5){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.07*Math.sin(a*14)*(.5-y)/.15;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}}g.computeVertexNormals();add(g,(x,y)=>legW(x,y,.57),low)}
 if(o.saree){add(lathe([[.115,.68],[.13,.58],[.135,.45],[.13,.3],[.135,.12],[.15,.03],[.14,.03]],0,0,1.1,.92,22),(x,y)=>[0,x>=0?7:9,clamp((.55-y)/.25,0,1)*.55*clamp(Math.abs(x)/.09,0,1)],(x,y)=>y<.075?cc(o.border||'#f2c94c'):sareeC);
  const g=new THREE.TorusGeometry(.155,.05,8,20,Math.PI*1.05);g.scale(.92,1.05,.62);g.rotateZ(-.72);g.translate(.0,.72,.03);add(g,one(1),sareeC);const q=new THREE.BoxGeometry(.13,.42,.02,2,6);q.translate(.09,.66,-.115);add(q,(x,y)=>[1,0,clamp((.6-y)/.2,0,1)],(x,y)=>y<.48?cc(o.border||'#f2c94c'):sareeC)}
 // collar, tie, belt
 if(!ad){for(const s of [1,-1]){const c=new THREE.BoxGeometry(.055,.012,.045);c.rotateZ(-s*.5);c.rotateX(.75);c.translate(s*.035,.872,.066);add(c,one(1),w)}
  const cs=['#e53935','#fb8c00','#fdd835','#43a047','#1e88e5','#8e24aa'];cs.forEach((k,i)=>{const t=new THREE.BoxGeometry(.03+i*.0025,.03,.012);t.rotateX(-.06);t.translate(0,.845-i*.03,.099+(i<2?i*.004:.005));add(t,one(1),cc(k))});
  if(!skirt)add(lathe([[.119,.565],[.122,.58],[.119,.595]],0,0,1.12,.87,16),(x,y)=>[0,1,.2],cc('#222'))}
 else if(!o.saree){add(lathe([[.121,.565],[.124,.58],[.121,.595]],0,0,1.25,.97,16),(x,y)=>[0,1,.2],cc('#2a1a12'));if(o.tie){const t=new THREE.BoxGeometry(.035,.2,.012);t.translate(0,.77,.115);add(t,one(1),cc(o.tie))}}
 // head
 const hs=ad?.86:1,H=(g)=>{g.translate(0,-.93,0);g.scale(hs,hs,hs);g.translate(0,.93,0);return g};
 add(H(sph(.15,0,1.07,0,.95,1.04,.95,22,16)),one(2),(x,y,z)=>{const ck=Math.min(Math.hypot(x-.08*hs,y-1.02,z-.115),Math.hypot(x+.08*hs,y-1.02,z-.115));return ck<.035?sk.clone().lerp(cc('#e8635a'),.22):sk});
 for(const s of [1,-1])add(H(sph(.034,.142*s,1.06,0,.5,1.1,.9,8,8)),one(2),sk);add(H(sph(.017,0,1.045,.144,1,.9,1,8,6)),one(2),sk.clone().multiplyScalar(.93));
 for(const s of [1,-1]){add(H(sph(.032,.052*s,1.085,.119,.95,1.15,.6,12,10)),one(11),w);add(H(sph(.02,.051*s,1.083,.1335,.95,1.15,.45,10,8)),one(11),cc('#2a1608'));add(H(sph(.0065,.045*s+.012,1.094,.1435,1,1,.5,6,5)),one(11),w);
  const b=new THREE.BoxGeometry(.05,.011,.012);b.rotateZ(-s*.12);b.translate(.054*s,1.137,.124);add(H(b),one(2),hair)}
 {const m=new THREE.TorusGeometry(.03,.0075,6,12,Math.PI);m.rotateZ(Math.PI);m.translate(0,1.0,.137);add(H(m),one(12),cc('#a03a34'))}
 if(o.specs)for(const s of [1,-1]){const t=new THREE.TorusGeometry(.04,.005,6,18);t.translate(.052*s,1.083,.142);add(H(t),one(2),cc('#222'))}
 // hair
 const cap=(r,th,rx,sx=1,sz=1)=>{const g=new THREE.SphereGeometry(r,22,12,0,6.283,0,th);g.scale(sx,1.04,sz);g.rotateX(rx);g.translate(0,1.078,-.006);return H(g)};
 const st=o.style;
 if(st=='patka'){add(cap(.166,1.45,-.3),one(2),cc(o.patka||'#1a237e'));add(H(sph(.055,0,1.255,.02,1,.85,1)),one(2),cc(o.patka||'#1a237e'))}
 else if(st=='turban'){for(let i=0;i<4;i++){const g=new THREE.TorusGeometry(.12-i*.018,.05,8,22);g.rotateX(Math.PI/2-.28);g.translate(0,1.13+i*.035,-.012);add(H(g),one(2),cc(o.patka||'#7b1f3a'))}add(H(sph(.14,0,1.13,-.01,1,.95,1)),one(2),cc(o.patka||'#7b1f3a'));add(H(sph(.1,0,.975,.05,1.15,.65,1)),one(2),cc('#2a201c'))}
 else{add(cap(.163,1.62,-.42),one(2),hair);
  for(let i=0;i<7;i++){const a=(i-3)*.27;add(H(sph(.036,Math.sin(a)*.137,1.172-Math.abs(i-3)*.007+(o.girl?0:R(.014)),Math.cos(a)*.108,1.05,.62,.8,8,6)),one(2),hair)}
  if(!o.girl&&!ad)for(let i=0;i<7;i++)add(H(sph(.045,R(-.09,.09),1.225+R(-.012,.012),R(-.08,.06),1.2,.55,1.1,8,6)),one(2),hair);
  if(st=='pony')for(const s of [1,-1]){add(H(sph(.026,.15*s,1.115,-.05)),one(2),cc(o.ribbon||'#e53935'));[[.178,1.07,.045],[.19,1.01,.043],[.185,.955,.033],[.178,.915,.02]].forEach(q=>add(H(sph(q[2],q[0]*s,q[1],-.055,1,1.15,1,10,8)),one(2),hair));for(const k of [-1,1])add(H(sph(.026,.158*s,1.125,-.05+k*.03,.6,.9,1,8,6)),one(2),cc(o.ribbon||'#e53935'))}
  if(st=='plait')for(let i=0;i<6;i++)add(H(sph(.04-i*.003,0,1.0-i*.045,-.135-i*.006,1,.8,.8,8,6)),(x,y)=>[2,1,clamp((.95-y)/.2,0,.7)],i==5?cc(o.ribbon||'#e53935'):hair);
  if(st=='bob')add(H(sph(.165,0,1.035,-.03,1.04,.82,.86,18,12)),one(2),hair);
  if(st=='bun'){add(H(sph(.07,0,1.08,-.165)),one(2),hair);add(H(sph(.03,.05,1.13,-.17,1,1,1,8,6)),one(2),w);add(H(sph(.007,0,1.125,.147)),one(2),cc('#c62828'))}
  if(o.tache)for(const s of [1,-1])add(H(sph(.022,.02*s,1.018,.143,1.3,.45,.5,8,6)),one(2),hair)}
 // bag
 if(o.bag){const b=new THREE.SphereGeometry(1,20,16);{const p=b.attributes.position,q=v=>Math.sign(v)*Math.pow(Math.abs(v),.62);for(let i=0;i<p.count;i++)p.setXYZ(i,q(p.getX(i))*.115,q(p.getY(i))*.145+.735,q(p.getZ(i))*.062-.165)}b.computeVertexNormals();add(b,one(1),cc(o.bag));add(sph(.075,0,.68,-.222,1.05,.85,.35,12,8),one(1),cc(o.bag).multiplyScalar(.75));for(const s of [1,-1]){const t=new THREE.TorusGeometry(.1,.013,6,14,Math.PI);t.rotateY(Math.PI/2);t.rotateZ(0);t.scale(1,1.15,1.05);t.rotateX(Math.PI/2*0);t.translate(.082*s,.77,-.005);add(t,one(1),cc(o.bag).multiplyScalar(.6))}}
 const g=mergeGeometries(G);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.7,0),1.2);return g}
const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,side:2});
mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','float rim=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);outgoingLight+=diffuseColor.rgb*rim*vec3(.55,.5,.4);\n#include <opaque_fragment>')};
import AN from './anims.json';
const CL={};for(const k in AN){const c=AN[k],bin=atob(c.q),u=new Uint8Array(bin.length);for(let i=0;i<u.length;i++)u[i]=bin.charCodeAt(i);const q=new Int16Array(u.buffer),fq=new Float32Array(q.length);for(let i=0;i<q.length;i++)fq[i]=q[i]/32000;CL[k]={n:c.n,d:c.d,v:c.v,h:c.h,q:fq}}
const QS=()=>Array.from({length:11},()=>new THREE.Quaternion()),qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),eu=new THREE.Euler();
function sample(c,t,loop,out,mask){const u=loop?((t%c.d)+c.d)%c.d:clamp(t,0,c.d),x=u/c.d*(c.n-1),k=Math.min(x|0,c.n-2),f=x-k;for(let i=0;i<11;i++){if(mask&&!mask[i])continue;const o=(k*11+i)*4;qa.fromArray(c.q,o);qb.fromArray(c.q,o+44);out[i].copy(qa.slerp(qb,f))}return c.h[k]+(c.h[k+1]-c.h[k])*f}
const RL=QS();for(const [i,x,z] of [[3,.04,.1],[4,-.16,0],[5,.04,-.1],[6,-.16,0]])RL[i].setFromEuler(new THREE.Euler(x,0,z));
const UP=[0,1,1,1,1,1,1,0,0,0,0],ARMS=[0,0,0,1,1,1,1,0,0,0,0];
const ACT={throw:['Throw',1.5,UP],bonk:['2H_Melee_Attack_Slice',1.5,UP],kick:['Unarmed_Melee_Attack_Kick',1.5],hit:['Hit_A',1],pick:['PickUp',1.3],use:['Use_Item',1.2,UP],interact:['Interact',1.2,UP],bat:['1H_Melee_Attack_Slice_Horizontal',1.7]};
const BASE={idle:'Idle',sit:'Sit_Chair_Idle',eat:'Sit_Chair_Idle',cheer:'Cheer',air:'Jump_Idle',slip:'Death_A',getup:'Lie_StandUp',stun:'Hit_B',swing:'Sit_Chair_Idle',floor:'Sit_Floor_Idle',magic:'Spellcast_Long'};
export class Char{constructor(o){this.o=o;this.g=new THREE.Group();const g=charGeo(o);this.b=BP.map(()=>new THREE.Bone());BP.forEach((p,i)=>{const q=p[3]<0?[0,0,0]:BP[p[3]];this.b[i].position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);if(p[3]>=0)this.b[p[3]].add(this.b[i])});const m=this.m=new THREE.SkinnedMesh(g,mat);m.add(this.b[0]);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(this.b));m.castShadow=m.receiveShadow=true;this.g.add(m);this.s=o.scale||1;this.g.scale.setScalar(this.s);this.ph=R(6);this.bt=R(6);this.lt=0;this.key='';this.w=1;this.tg=QS();this.tm=QS();this.from=QS();this.cur=QS();this.hf=0;this.hc=0;this.pose='idle';this.sp=0;this.vs=0;this.act=null;this.arm=0;this.armE=[0,0,0,0,0,0,0,0,0,0,0,0];this.bl=R(4);this.talk=0;this.look=0;this.lookC=0}
 play(n){const a=ACT[n];if(a)this.act={c:CL[a[0]],r:a[1],m:a[2],t:0,w:0}}
 throw_(){this.play('throw')}bonk(){this.play('bonk')}kick(){this.play('kick')}
 hand(v){return this.b[6].localToWorld(v.set(0,-.19,.03))}
 update(dt,time){const v=this.vs=damp(this.vs,this.sp,10,dt),loco=this.pose=='idle'||this.pose=='aim'||this.pose=='pray'||this.pose=='teach'||this.pose=='write'||this.pose=='scold';
  let key=loco?(v>.18?'move':'idle'):this.pose;if(key!=this.key){if(this.key){for(let i=0;i<11;i++)this.from[i].copy(this.cur[i]);this.hf=this.hc;this.w=0}this.key=key;this.lt=0}
  this.lt+=dt;this.bt+=dt;let h=0;const T=this.tg;
  if(key=='move'){const W=CL.Walking_A,Rn=CL.Running_A,u=v/this.s,k=clamp((u-1.7)/1.3,0,1);const wv=W.v*W.d*1.25,rv=Rn.v*Rn.d*1.25,st=wv+(rv-wv)*k;this.ph=(this.ph+dt*u/st)%1;const hw=sample(W,this.ph*W.d,true,T);if(k>0){const hr=sample(Rn,this.ph*Rn.d,true,this.tm);for(let i=0;i<11;i++)T[i].slerp(this.tm[i],k);h=hw+(hr-hw)*k}else h=hw}
  else{const c=CL[BASE[key]]||CL.Idle,one=['slip','getup','stun'].includes(key);h=sample(c,one?this.lt*(key=='slip'?1.2:1):this.bt*(key=='idle'?.75:1),!one||key=='stun',T);if(key=='sit'||key=='eat'||key=='swing')h=-.15;if(key=='idle'){for(let i=0;i<11;i++)T[i].slerp(RL[i],i<3?.45:.72);h*=.3}}
  // arm layers drawn by hand for classroom jobs
  const E=this.armE,s=(o,x,y,z)=>{E[o]=x;E[o+1]=y;E[o+2]=z};let aw=0;const n=this.ph+this.bt;
  if(this.pose=='write'){aw=1;s(0,.05,0,.12);s(3,-.3,0,0);s(6,-2.2,0,-.1+Math.sin(n*5)*.12);s(9,-.5+Math.sin(n*7)*.12,0,0)}
  else if(this.pose=='teach'){aw=.85;s(0,-.45,0,.15);s(3,-1.25,0,0);s(6,-.95+Math.sin(n*1.7)*.35,0,-.35);s(9,-.8+Math.sin(n*2.3)*.3,0,0)}
  else if(this.pose=='pray'){aw=1;s(0,-.72,0,-.3);s(3,-1.4,0,0);s(6,-.72,0,.3);s(9,-1.4,0,0)}
  else if(this.pose=='scold'){aw=1;s(0,.15,0,.75);s(3,-.4,0,-1.5);s(6,-1.5,0,-.15);s(9,-.35+Math.sin(n*12)*.3,0,0)}
  else if(this.pose=='aim'){aw=1;s(0,-1.25,0,.1);s(3,-.2,0,0);s(6,-2.1,0,-.55);s(9,-1.35,0,0)}
  else if(this.pose=='sit'){aw=.92;s(0,-.72+Math.sin(n*.9)*.03,0,-.08);s(3,-.85,0,0);s(6,-.72+Math.sin(n*3.1)*.05,0,.08);s(9,-.85+Math.sin(n*4)*.05,0,0)}
  else if(this.pose=='eat'){aw=1;const e=Math.max(0,Math.sin(n*2.2));s(0,-.75,0,-.05);s(3,-.8,0,0);s(6,-.7-e*.35,0,.12);s(9,-1.0-e*1.05,0,0)}
  else if(this.pose=='swing'){aw=1;s(0,-1.7,0,.25);s(3,-1.0,0,0);s(6,-1.7,0,-.25);s(9,-1.0,0,0)}
  this.arm=damp(this.arm,aw,9,dt);if(this.arm>.01)for(let i=0;i<4;i++){eu.set(E[i*3],E[i*3+1],E[i*3+2]);T[3+i].slerp(qa.setFromEuler(eu),aw?this.arm:0)}
  // one-shot actions on top
  const A=this.act;if(A){A.t+=dt*A.r;const c=A.c,end=c.d;A.w=Math.min(1,A.t/.12,(end-A.t)/.22);if(A.t>=end)this.act=null;else{const hh=sample(c,A.t,false,this.tm,A.m);for(let i=0;i<11;i++)if(!A.m||A.m[i])T[i].slerp(this.tm[i],Math.max(0,A.w));if(!A.m&&v<.3)h+=(hh-h)*A.w}}
  // cross-fade
  this.w=Math.min(1,this.w+dt/(key=='slip'?.1:.24));const k=this.w*this.w*(3-2*this.w);this.lookC=damp(this.lookC,this.look,6,dt);
  for(let i=0;i<11;i++){const c=this.cur[i];if(k<1)c.copy(this.from[i]).slerp(T[i],k);else c.copy(T[i]);this.b[i].quaternion.copy(c)}
  const idle=key=='idle'||key=='sit'||key=='eat';eu.set(idle?Math.sin(time*.6+this.ph)*.05:0,clamp(this.lookC,-.9,.9)+(idle&&!this.look?Math.sin(time*.41+this.bt*.02)*.28:0),0);this.b[2].quaternion.multiply(qa.setFromEuler(eu));
  this.hc=k<1?this.hf+(h-this.hf)*k:h;this.b[0].position.y=BP[0][1]+this.hc;
  this.bl-=dt;if(this.bl<0)this.bl=R(2,5);this.b[11].scale.y=this.pose=='stun'||this.pose=='slip'?.25:this.bl<.12?.1:1;this.talk=Math.max(0,this.talk-dt);this.b[12].scale.set(1,this.talk>0?1.3+Math.sin(time*19)*1.3:1,1)}
 dispose(){this.m.geometry.dispose();this.m.skeleton.dispose();this.g.removeFromParent()}}
// ---------- the furry school dog
export class Dog{constructor(scene){const noise=cv(128,128,g=>{g.fillStyle='#000';g.fillRect(0,0,128,128);for(let i=0;i<2600;i++){const v=R(60,255)|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(R(128),R(128),1.6,1.6)}});const t=tx(noise,4,false);const N=16;
 const m=this.mat=new THREE.MeshStandardMaterial({color:'#f6ead6',roughness:.9});this.u={value:0};m.onBeforeCompile=s=>{s.uniforms.uF={value:t};s.uniforms.uT=this.u;s.vertexShader='attribute float sh;uniform float uT;varying float vS;varying vec2 vF;\n'+s.vertexShader.replace('#include <begin_vertex>','vS=sh;vF=uv;vec3 transformed=position+normal*sh*.075;transformed.y-=sh*sh*.035;transformed.x+=sin(uT*3.+position.z*9.)*.012*sh*sh;');s.fragmentShader='uniform sampler2D uF;varying float vS;varying vec2 vF;\n'+s.fragmentShader.replace('#include <color_fragment>','float f=texture2D(uF,vF*vec2(5.,3.5)).r;if(f<vS*.95+.03&&vS>.01)discard;diffuseColor.rgb*=mix(vec3(.55,.47,.38),vec3(1.08,1.05,1.),vS);')};
 const fur=(r,x,y,z,sx=1,sy=1,sz=1,par)=>{const b=new THREE.SphereGeometry(r,20,14);b.scale(sx,sy,sz);const g=new THREE.InstancedBufferGeometry();g.index=b.index;for(const k in b.attributes)g.setAttribute(k,b.attributes[k]);g.setAttribute('sh',new THREE.InstancedBufferAttribute(Float32Array.from({length:N},(_,i)=>i/(N-1)),1));g.instanceCount=N;const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.receiveShadow=true;q.frustumCulled=false;const sh=new THREE.Mesh(b,new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));sh.castShadow=true;q.add(sh);par.add(q);return q};
 const g=this.g=new THREE.Group();scene.add(g);fur(.13,0,.32,0,1,.95,1.75,g);this.h=new THREE.Group();this.h.position.set(0,.47,.24);g.add(this.h);fur(.105,0,0,0,1,.95,1,this.h);fur(.05,0,-.035,.1,1,.8,1.1,this.h);for(const s of [-1,1])fur(.045,.1*s,-.005,-.01,.55,1.5,.9,this.h).rotation.z=s*.25;
 const bl=new THREE.MeshStandardMaterial({color:'#120c0a',roughness:.15});const b=(r,x,y,z)=>{const q=new THREE.Mesh(new THREE.SphereGeometry(r,12,10),bl);q.position.set(x,y,z);this.h.add(q)};b(.024,0,-.01,.215);b(.021,.05,.035,.155);b(.021,-.05,.035,.155);
 const c=new THREE.Mesh(new THREE.TorusGeometry(.115,.014,8,20),new THREE.MeshStandardMaterial({color:'#e53935'}));c.position.set(0,.4,.19);c.rotation.x=1.1;g.add(c);
 this.legs=[[.07,.17],[-.07,.17],[.07,-.16],[-.07,-.16]].map(([x,z])=>{const l=new THREE.Group();l.position.set(x,.26,z);g.add(l);fur(.04,0,-.12,0,1,2.7,1,l);return l});this.tail=new THREE.Group();this.tail.position.set(0,.4,-.22);g.add(this.tail);fur(.045,0,.08,-.04,1,2.1,1,this.tail);this.p=g.position;this.h0=0;this.happy=0}
 update(dt,t,v){this.u.value=t;const a=t*(5+v*2.6),k=Math.min(1,v/2)*.75;[0,1,1,0].forEach((q,i)=>this.legs[i].rotation.x=Math.sin(a+q*Math.PI)*k);this.g.children[0].position.y=.32+Math.abs(Math.sin(a))*.02*k;this.tail.rotation.set(-.5,0,Math.sin(t*(this.happy>0?18:8))*.6);this.happy=Math.max(0,this.happy-dt);this.h.rotation.set(Math.sin(t*1.3)*.08,Math.sin(t*.6)*.3,this.happy>0?Math.sin(t*6)*.25:0)}}
