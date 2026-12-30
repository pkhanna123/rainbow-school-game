import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {R,pick,clamp,damp,cv,tx} from './tex.js';
// bones: 0 hips 1 spine 2 head 3 armL 4 foreL 5 armR 6 foreR 7 legL 8 shinL 9 legR 10 shinR 11 eyes 12 mouth
const BP0=[[0,.56,0,-1],[0,.62,0,0],[0,.9,0,1],[.135,.845,0,1],[.15,.69,0,3],[-.135,.845,0,1],[-.15,.69,0,5],[.062,.55,0,0],[.062,.3,0,7],[-.062,.55,0,0],[-.062,.3,0,9],[0,1.073,.086,2],[0,1.003,.11,2]];
const cc=c=>new THREE.Color(c);
function skin(g,fw,fc,gl=.85){const p=g.attributes.position,n=p.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4),co=new Float32Array(n*3);for(let i=0;i<n;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),w=fw(x,y,z);si[i*4]=w[0];si[i*4+1]=w[1]??0;sw[i*4]=1-(w[2]??0);sw[i*4+1]=w[2]??0;const c=typeof fc=='function'?fc(x,y,z):fc;co[i*3]=c.r;co[i*3+1]=c.g;co[i*3+2]=c.b}g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setAttribute('color',new THREE.BufferAttribute(co,3));g.setAttribute('gl',new THREE.BufferAttribute(new Float32Array(n).fill(gl),1));g.deleteAttribute('uv');return g}
// ---------- sculpted head: az = angle round the head (0 is the nose), k = height from chin -1 to crown 1
let KD=1;const HC=1.085,HH=.155,EX=.0425,EY=HC-.012,EZ=.086,ER=.0225,MY=HC-.082,ga=(x,y,cx,cy,sx,sy,a)=>a*Math.exp(-((x-cx)**2)/(2*sx*sx)-((y-cy)**2)/(2*sy*sy));
const hw=k=>.117*Math.sqrt(Math.max(0,1-Math.abs(k)**2.3))*(k<0?1-(KD?.2:.28)*(-k)**1.6:1)*(KD?1.05:1),hf=k=>.113*Math.sqrt(Math.max(0,1-Math.abs(k)**(k<0?5:2.5))),hb=k=>.13*Math.sqrt(Math.max(0,1-Math.abs(k)**2.2))*(k<0?1+.42*k:1);
function headPt(az,k,off=0,m=1){const c=Math.cos(az),y=k*HH;let x=Math.sin(az)*hw(k),z=c>0?c*hf(k):c*hb(k);if(c>0&&m){const X=Math.abs(x);let d=ga(X,y,EX,-.011,.025,.0165,-.021)+ga(X,y,.045,.019,.024,.007,.0035)+ga(x,y,0,-.018,.0085,.024,KD?.0045:.009)+ga(x,y,0,-.047,.0115,.0095,KD?.0125:.0175)+ga(X,y,.0125,-.051,.006,.0055,.0065)+ga(X,y,.056,-.048,.025,.021,KD?.0085:.005)+ga(x,y,0,-.083,.027,.014,.0055)+ga(x,y,0,-.128,.021,.012,.0065)+ga(x,y,0,-.066,.004,.006,-.0015);z+=d*Math.min(1,c*2.5)}
 if(off){const q=Math.sqrt(Math.max(0,1-k*k)),n=Math.hypot(Math.sin(az)*q,k,c*q)||1;x+=Math.sin(az)*q/n*off;z+=c*q/n*off;return[x,HC+y+k/n*off,z]}return[x,HC+y,z]}
const surf=(x,y)=>{const k=(y-HC)/HH;return headPt(Math.asin(clamp(x/hw(k),-1,1)),k)[2]};
function grid(nu,nv,f){const p=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)p.push(...f(i/nu,j/nv));for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;ix.push(a,b,a+1,b,b+1,a+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
const KS=[1,.985,.93,.84,.72,.58,.44,.32];for(let k=.23;k>-.74;k-=.0325)KS.push(k);KS.push(-.79,-.85,-.91,-.96,-.99,-1);const KL=[1,.9,.65,.35,.1,-.15,-.3,-.45,-.7,-.9,-1];
const warp=u=>{const t=u*2-1;return Math.PI*(.27*t+.73*t*t*t)};
const lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const lathe=(pts,x=0,z=0,sx=1,sz=1,seg=12)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);g.scale(sx,1,sz);g.translate(x,0,z);return g};
const sph=(r,x,y,z,sx=1,sy=1,sz=1,a=14,b=10)=>{const g=new THREE.SphereGeometry(r,a,b);g.scale(sx,sy,sz);g.translate(x,y,z);return g};
export const SK=['#e9b78d','#d6a076','#bb8353','#966038'];
export function charGeo(o){const G=[],sk=cc(o.skin),hair=cc(o.hair||'#1a120e'),sh=cc(o.shirt),low=cc(o.low),w=cc('#fff'),add=(g,f,c,gl)=>G.push(skin(g,f,c,gl));
 const ad=o.adult,one=i=>()=>[i];const sareeC=cc(o.saree||'#a33'),skirt=o.girl&&!ad;
 // torso
 const bw=ad?.98:.95,F=o.girl?.95:1;add(lathe([[0,.53],[.095,.535],[.111,.58],[.103*F,.66],[.112*F,.75],[.113,.8],[.104,.84],[.075,.868],[.044,.884],[.036,.9],[.035,.955]],0,0,1.14*bw,.84*bw,20),(x,y)=>y>.9?[1,2,clamp((y-.9)/.04,0,1)]:[0,1,clamp((y-.56)/.1,0,1)],(x,y)=>y>.887?sk:(y<.6&&!o.saree?low:(o.saree?(y>.72?sh:sareeC):sh)));
 // arms
 for(const s of [1,-1]){const a=s>0?3:5,x=.15*s;add(lathe([[0,.515],[.017,.52],[.0195,.545],[.023,.6],[.0265,.66],[.027,.7],[.03,.73],[.039,.736],[.041,.78],[.041,.82],[.031,.852],[0,.864]],x-.012*s,0,1,1.05,12),(x,y)=>[a,a+1,clamp((.73-y)/.08,0,1)],(x,y)=>y>(o.full?.565:.735)?(o.sweater?cc(o.sweater):sh):sk);const hx=x-.013*s;add(sph(.024,hx,.503,.003,.55,1.05,.95,10,8),one(a+1),sk,.56);if(!o.lod){for(let f=0;f<4;f++)add(sph(.0066,hx-.003*s,.471-(f==1||f==2?.004:0),-.0155+f*.0118,1,2.6,1,6,6),one(a+1),sk,.56);const t=sph(.0072,0,0,0,1,2.4,1,6,6);t.rotateX(-.55);t.translate(hx-.006*s,.499,.026);add(t,one(a+1),sk,.56)}}
 // legs
 for(const s of [1,-1]){const a=s>0?7:9,x=.062*s;add(lathe([[0,.03],[.036,.035],[.034,.09],[.038,.17],[.037,.25],[.041,.3],[.05,.36],[.06,.46],[.062,.55],[0,.57]],x,0,1,1,10),(x,y)=>[a,a+1,clamp((.34-y)/.08,0,1)],(x,y)=>(ad||o.pants)?(y>.05?low:sk):y>(skirt?.6:.36)?low:y<.2?w:sk);
  add(sph(.05,x,.035,.03,.82,.62,1.5,12,8),one(a+1),cc(ad?'#2a1a12':'#111'))}
 if(!ad&&!skirt)for(const s of [1,-1])add(lathe([[.066,.33],[.07,.335],[.066,.5],[.06,.55]],.062*s,0,1,1,12),(x,y)=>[s>0?7:9,0,clamp((y-.5)/.08,0,1)],low);
 const legW=(x,y,top)=>{const t=clamp((top-y)/.22,0,1)*.75*clamp(Math.abs(x)/.1,0,1);return[0,x>=0?7:9,t]};
 if(skirt){const pts=[[.108,.6],[.118,.585],[.132,.53],[.152,.45],[.17,.35],[.163,.35]],g=lathe(pts,0,0,1.1,.88,o.lod?14:36);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<.5){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.07*Math.sin(a*12)*(.5-y)/.15;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}}g.computeVertexNormals();add(g,(x,y)=>legW(x,y,.57),low)}
 if(o.saree){add(lathe([[.115,.68],[.13,.58],[.135,.45],[.13,.3],[.135,.12],[.15,.03],[.14,.03]],0,0,1.1,.92,22),(x,y)=>[0,x>=0?7:9,clamp((.55-y)/.25,0,1)*.55*clamp(Math.abs(x)/.09,0,1)],(x,y)=>y<.075?cc(o.border||'#f2c94c'):sareeC);
  const g=new THREE.TorusGeometry(.155,.05,8,20,Math.PI*1.05);g.scale(.92,1.05,.62);g.rotateZ(-.72);g.scale(.9,.95,.92);g.translate(.0,.725,.026);add(g,one(1),sareeC);const q=new THREE.BoxGeometry(.13,.42,.02,2,6);q.translate(.09,.66,-.115);add(q,(x,y)=>[1,0,clamp((.6-y)/.2,0,1)],(x,y)=>y<.48?cc(o.border||'#f2c94c'):sareeC)}
 // collar, tie, belt
 if(!ad){for(const s of [1,-1]){const c=new THREE.BoxGeometry(.055,.012,.045);c.rotateZ(-s*.5);c.rotateX(.75);c.translate(s*.03,.877,.05);add(c,one(1),w)}
  const cs=['#e53935','#fb8c00','#fdd835','#43a047','#1e88e5','#8e24aa'];cs.forEach((k,i)=>{const t=new THREE.BoxGeometry(.03+i*.0025,.03,.012);t.rotateX(-.06);t.translate(0,.842-i*.03,[.079,.0885,.0925,.0935,.0925,.0905][i]);add(t,one(1),cc(k))});
  if(!skirt)add(lathe([[.111,.565],[.1145,.58],[.111,.595]],0,0,1.14*.95,.86*.95,18),(x,y)=>[0,1,.2],cc('#222'))}
 else if(!o.saree){add(lathe([[.121,.565],[.124,.58],[.121,.595]],0,0,1.14*.98*1.0,.86*.98,18),(x,y)=>[0,1,.2],cc('#2a1a12'));if(o.tie){const t=new THREE.BoxGeometry(.035,.2,.012);t.rotateX(-.05);t.translate(0,.765,.0975);add(t,one(1),cc(o.tie))}}
 // head
 KD=ad?0:1;const hs=ad?.76:.86,H=g=>{g.translate(0,-.93,0);g.scale(hs,hs,hs);g.translate(0,.93,0);return g},HB=one(2),lo=o.lod,un=(x,y,z)=>[x/hs,(y-.93)/hs+.93,z/hs],mix=(c,k,t)=>c.clone().lerp(cc(k),t);
 const kk=lo?KL:KS,red=mix(sk,'#c8453a',.32),dark=sk.clone().multiplyScalar(.78);
 add(H(grid(lo?14:46,kk.length-1,(u,v)=>headPt(lo?(u*2-1)*Math.PI:warp(u),kk[Math.round(v*(kk.length-1))]))),HB,(X,Y,Z)=>{const [x,y,z]=un(X,Y,Z),q=Math.abs(x);if(z<.02)return sk;const c=sk.clone();c.lerp(red,ga(q,y,.057,HC-.05,.018,.014,.55)+ga(x,y,0,HC-.049,.011,.008,.4)).lerp(dark,Math.min(.6,ga(q,y,EX,HC-.004,.022,.011,.5)+ga(q,y,.0065,HC-.0575,.0028,.0022,.9)));return c},.56);
 for(const q of [1,-1]){add(H(sph(.029,.112*q,HC-.018,-.008,.36,1.12,.72,10,8)),HB,sk,.6);if(!lo)add(H(sph(.017,.1185*q,HC-.016,-.004,.3,1.15,.7,8,6)),HB,dark,.7)}
 const iris=cc(o.eye||'#4a2610'),irD=cc('#1d0d05'),scl=cc('#f3eee8');
 if(lo){for(const q of [1,-1]){add(H(sph(.016,EX*q,EY,.1,1.1,.7,.5,8,6)),HB,scl,.3);add(H(sph(.0095,EX*q,EY,.107,1,1,.4,6,5)),HB,irD,.3)}}
 else for(const q of [1,-1]){const an=[.001,.15,.2,.215,.33,.45,.475,.53,.56,.75,1.1,1.5],e=new THREE.LatheGeometry(an.map(t=>new THREE.Vector2(Math.sin(t)*ER,Math.cos(t)*ER)),18);e.rotateX(Math.PI/2);const n=e.attributes.position.count/an.length;e.rotateY(-.04*q);e.translate(EX*q,EY,EZ);e.computeVertexNormals();{const N=e.attributes.normal,p=e.attributes.position;for(let i=0;i<p.count;i++)N.setXYZ(i,(p.getX(i)-EX*q)/ER,(p.getY(i)-EY)/ER,(p.getZ(i)-EZ)/ER)}
  let vi=0;add(H(e),HB,()=>{const t=an[vi++%an.length];return t<.21?cc('#050302'):t<.4?iris.clone().lerp(irD,.12):t<.46?iris.clone().multiplyScalar(1.15):t<.54?irD:scl.clone().lerp(cc('#d9a79a'),t>1?.35:0)},.8);
  add(H(sph(.0032,EX*q+.005,EY+.0065,EZ+ER-.0012,1,1,.4,6,5)),HB,cc('#fff'),.2);
  const lid=(up,rr,ang,g)=>{g.rotateX(up?-ang:ang);g.rotateZ(q*(up?.05:.04));g.translate(EX*q,EY,EZ);return H(g)},half=u=>new THREE.SphereGeometry(ER*1.075,18,8,0,6.2832,u?0:Math.PI/2,Math.PI/2);
  add(lid(1,1,KD?.66:.55,half(1)),one(11),(X,Y)=>sk.clone().lerp(dark,.3),.55);add(lid(0,1,.46,half(0)),HB,sk.clone().lerp(red,.25),.55);
  const la=new THREE.TorusGeometry(ER*1.085,o.girl?.0019:.0013,5,16,Math.PI);la.rotateX(Math.PI/2);add(lid(1,1,KD?.65:.54,la),one(11),cc('#1a0f0a'),.6);
  add(H(grid(9,2,(u,v)=>{const x=lerp(.02,.068,u),th=(ad&&!o.girl?.0052:.0042)*(1-.72*u**1.7)*(o.girl?.72:1),y=HC+.0195+.0085*Math.sin(u*2.2)-.004*u+(1-v*2)*th,z=surf(x,y);return[(q>0?x:x)*q,y,z+.0012+(v==.5?.0016:0)]})),HB,()=>hair.clone().lerp(sk,R(.12,.3)),.8)}
 {const lip=mix(sk,o.girl&&ad?'#b0303a':'#b4524c',o.girl&&ad?.62:.46),W=.0265,sm=x=>(ad?.0036:.0062)*x*x,edge=x=>Math.sqrt(Math.max(0,1-x*x));
  const rib=(top,bot,bul,n=10,m=3)=>grid(n,m,(u,v)=>{const t=u*2-1,x=t*W,y=lerp(top(t),bot(t),v);return[x,y,surf(x,y)+.0008+bul*Math.sin(v*Math.PI)*edge(t)]});
  if(lo)add(H(rib(t=>MY+.005*edge(t)+sm(t),t=>MY-.006*edge(t)+sm(t),.002,4,1)),HB,lip,.5);
  else{add(H(rib(t=>MY+.003+sm(t),t=>MY-.013*edge(t)+sm(t),-.0004)),HB,cc('#3a0f10'),.7);add(H(rib(t=>MY+.002+sm(t),t=>MY-.0045*edge(t)+sm(t),.0003)),HB,cc('#f4efe6'),.3);
   add(H(rib(t=>MY+.0078*edge(t)**.8-.0022*Math.exp(-((t/.16)**2))+sm(t),t=>MY-.0006+sm(t),.0036)),HB,lip.clone().multiplyScalar(.92),.42);add(H(rib(t=>MY+.0004+sm(t),t=>MY-.0098*edge(t)**.75+sm(t),.0046)),one(12),lip,.38)}
  if(o.tache)add(H(rib(t=>MY+.0165-.003*t*t,t=>MY+.0065-.004*t*t,.004,12,2)),HB,()=>hair.clone().multiplyScalar(R(.8,1.2)),.8)}
 if(o.specs){for(const q of [1,-1]){const t=new THREE.TorusGeometry(.029,.0022,6,22);t.scale(1.08,.9,1);t.translate(EX*q,EY,.119);add(H(t),HB,cc('#1d1d24'),.3);const a=new THREE.BoxGeometry(.0025,.0035,.12);a.rotateY(-.24*q);a.translate(.092*q,EY+.004,.06);add(H(a),HB,cc('#1d1d24'),.3)}const b=new THREE.BoxGeometry(.024,.003,.003);b.translate(0,EY+.004,.124);add(H(b),HB,cc('#1d1d24'),.3)}
 if(o.girl&&ad)add(H(sph(.0042,0,HC+.032,surf(0,HC+.032),1,1,.4,8,6)),HB,cc('#b3121d'),.5);
 // hair: a shell that ends exactly on the hairline, with combed strands
 const st=o.style,ph=R(6),pat=cc(o.patka||'#1a237e');
 const shell=(line,th,col,gl,str)=>H(grid(lo?16:56,lo?5:15,(u,v)=>{const az=(u*2-1)*Math.PI,e=line(az),k=lerp(1,e,v**.9),off=lerp(th*(1+(str?.12*Math.sin(az*2+ph):0)),.0018,v**5)+(str?(Math.sin(az*31+k*5+ph)*.0011+Math.sin(az*17-k*7)*.0012)*(1-v**6)*Math.min(1,(1-k)*6):0);return headPt(az,k,off,0)}));
 const strands=g=>{const p=g.attributes.position,n=(lo?16:56)+1,sh=Array.from({length:n},()=>R(.72,1.3));sh[n-1]=sh[0];let i=0;return(X,Y,Z)=>{const c=hair.clone().multiplyScalar(sh[i++%n]);if(o.girl){const [x,y,z]=un(X,Y,Z);if(Math.abs(x)<.0035&&z>-.05&&y>HC+.06)c.lerp(sk,.45)}return c}};
 const boy=a=>{const q=Math.abs(a);let l=lerp(.5,.02,sst(.75,1.25,q));l=lerp(l,-.06,sst(1.25,1.5,q));l=lerp(l,-.52,sst(1.65,2.2,q));return q<1?l+.075*Math.sin(a*1.7+.6)+.018*Math.sin(a*13+ph):l},girl=a=>{const q=Math.abs(a);let l=lerp(.66,.12,sst(0,1.05,q));l=lerp(l,-.12,sst(1.05,1.5,q));return lerp(l,-.62,sst(1.65,2.2,q))},bob=a=>{const q=Math.abs(a);let l=q<.95?.43+.015*Math.sin(a*15):lerp(.43,-.62,sst(.95,1.3,q));return lerp(l,-.8,sst(1.4,2,q))};
 if(st=='patka'||st=='turban'){const f=a=>{const q=Math.abs(a);return lerp(lerp(.4,-.02,sst(.6,1.45,q)),-.4,sst(1.6,2.3,q))};add(shell(f,.012,0),HB,pat,.9);
  if(st=='patka')add(H(sph(.036,0,HC+HH+.03,.012,1,.95,1)),HB,pat,.9);
  else{for(let i=0;i<5;i++){const g=new THREE.TorusGeometry(.108-i*.013,.026,8,26);g.scale(1,1.14,1);g.rotateX(Math.PI/2-.24+(i%2?.12:-.05));g.rotateZ((i%2?1:-1)*.12);g.translate(0,HC+.06+i*.027,-.008);add(H(g),HB,pat.clone().multiplyScalar(1-i%2*.1),.9)}add(H(sph(.075,0,HC+.155,-.01,1,.7,1.1)),HB,pat,.9);add(H(grid(24,8,(u,v)=>{const a=(u*2-1)*1.75;return headPt(a,lerp(-.42-.1*Math.cos(a),-1,v),.012*Math.sin(v*3.1)+.003,0)})),HB,()=>cc('#2a201c').multiplyScalar(R(.7,1.4)),.8)}}
 else if(st!='none'){const f=st=='bob'?bob:o.girl?girl:boy,g=shell(f,st=='bob'?.02:o.girl?.0095:ad?.011:.0165,0,0,1);add(g,HB,strands(g),.46);
  const tail=(x,y,z,l,w)=>{const g=lathe([[0,0],[w*.55,-.012],[w,-l*.3],[w*.92,-l*.6],[w*.5,-l*.88],[0,-l]].reverse(),0,0,1,1,14),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),q=1+.09*Math.sin(a*7);p.setX(i,p.getX(i)*q);p.setZ(i,p.getZ(i)*q)}g.computeVertexNormals();g.rotateZ(Math.sign(x)*.2);g.translate(x,y,z);return H(g)},hs2=()=>hair.clone().multiplyScalar(R(.75,1.3)),bow=cc(o.ribbon||'#e53935');
  if(st=='pony')for(const q of [1,-1]){add(tail(.128*q,HC+.035,-.05,.17,.031),HB,hs2,.46);add(H(sph(.017,.124*q,HC+.036,-.048)),HB,bow);for(const w of [-1,1])add(H(sph(.02,.132*q,HC+.043,-.048+w*.023,.5,.8,1,8,6)),HB,bow)}
  if(st=='plait')for(let i=0;i<8;i++)add(H(sph(.026-i*.0016,(i%2?1:-1)*.006,HC-.075-i*.034,-.118-i*.004,1.05,.95,.8,8,6)),(x,y)=>[2,1,clamp((.93-y)/.2,0,.7)],i==7?bow:hs2,.46);
  if(st=='bun'){add(H(sph(.047,0,HC-.005,-.152,1.1,1,.8)),HB,hs2,.46);for(let i=0;i<7;i++){const a=i/6*Math.PI;add(H(sph(.0095,Math.cos(a)*.047,HC-.005+Math.sin(a)*.045,-.15,1,1,1,6,5)),HB,cc('#fff8ea'))}}}
 // bag
 if(o.bag){const b=new THREE.SphereGeometry(1,20,16);{const p=b.attributes.position,q=v=>Math.sign(v)*Math.pow(Math.abs(v),.62);for(let i=0;i<p.count;i++)p.setXYZ(i,q(p.getX(i))*.115,q(p.getY(i))*.145+.735,q(p.getZ(i))*.062-.165)}b.computeVertexNormals();add(b,one(1),cc(o.bag));add(sph(.075,0,.68,-.222,1.05,.85,.35,12,8),one(1),cc(o.bag).multiplyScalar(.75));for(const s of [1,-1]){const t=new THREE.TorusGeometry(.1,.013,6,14,Math.PI);t.rotateY(Math.PI/2);t.rotateZ(0);t.scale(1,1.15,1.05);t.rotateX(Math.PI/2*0);t.translate(.082*s,.77,-.005);add(t,one(1),cc(o.bag).multiplyScalar(.6))}}
 const g=mergeGeometries(G);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.7,0),1.2);return g}
const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,side:2,envMapIntensity:.8});
mat.onBeforeCompile=s=>{s.vertexShader='attribute float gl;varying float vGl;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGl=gl;');s.fragmentShader='varying float vGl;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=vGl;').replace('#include <opaque_fragment>','float rim=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);outgoingLight+=diffuseColor.rgb*rim*vec3(.34,.29,.24);\n#include <opaque_fragment>')};
import AN from './anims.json';
const CL={};for(const k in AN){const c=AN[k],bin=atob(c.q),u=new Uint8Array(bin.length);for(let i=0;i<u.length;i++)u[i]=bin.charCodeAt(i);const q=new Int16Array(u.buffer),fq=new Float32Array(q.length);for(let i=0;i<q.length;i++)fq[i]=q[i]/32000;CL[k]={n:c.n,d:c.d,v:c.v,h:c.h,q:fq}}
const QS=()=>Array.from({length:11},()=>new THREE.Quaternion()),qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),eu=new THREE.Euler();
function sample(c,t,loop,out,mask){const u=loop?((t%c.d)+c.d)%c.d:clamp(t,0,c.d),x=u/c.d*(c.n-1),k=Math.min(x|0,c.n-2),f=x-k;for(let i=0;i<11;i++){if(mask&&!mask[i])continue;const o=(k*11+i)*4;qa.fromArray(c.q,o);qb.fromArray(c.q,o+44);out[i].copy(qa.slerp(qb,f))}return c.h[k]+(c.h[k+1]-c.h[k])*f}
const RL=QS();for(const [i,x,z] of [[3,.04,.05],[4,-.2,0],[5,.04,-.05],[6,-.2,0]])RL[i].setFromEuler(new THREE.Euler(x,0,z));
const UP=[0,1,1,1,1,1,1,0,0,0,0],ARMS=[0,0,0,1,1,1,1,0,0,0,0];
const ACT={throw:['Throw',1.5,UP],bonk:['2H_Melee_Attack_Slice',1.5,UP],kick:['Unarmed_Melee_Attack_Kick',1.5],hit:['Hit_A',1],pick:['PickUp',1.3],use:['Use_Item',1.2,UP],interact:['Interact',1.2,UP],bat:['1H_Melee_Attack_Slice_Horizontal',1.7]};
const BASE={idle:'Idle',sit:'Sit_Chair_Idle',eat:'Sit_Chair_Idle',cheer:'Cheer',air:'Jump_Idle',slip:'Death_A',getup:'Lie_StandUp',stun:'Hit_B',swing:'Sit_Chair_Idle',floor:'Sit_Floor_Idle',raise:'Sit_Chair_Idle',magic:'Spellcast_Long'};
export class Char{constructor(o){this.o=o;this.g=new THREE.Group();const g=this.g0=charGeo(o);this.g1=charGeo({...o,lod:1});const hs=o.adult?.76:.86,BP=BP0.map((p,i)=>i>10?[0,(p[1]-.93)*hs+.93,p[2]*hs,p[3]]:p);this.b=BP.map(()=>new THREE.Bone());BP.forEach((p,i)=>{const q=p[3]<0?[0,0,0]:BP[p[3]];this.b[i].position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);if(p[3]>=0)this.b[p[3]].add(this.b[i])});const m=this.m=new THREE.SkinnedMesh(g,mat);m.add(this.b[0]);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(this.b));m.castShadow=m.receiveShadow=true;this.g.add(m);this.s=o.scale||1;this.g.scale.setScalar(this.s);this.ph=R(6);this.bt=R(6);this.lt=0;this.key='';this.w=1;this.tg=QS();this.tm=QS();this.from=QS();this.cur=QS();this.hf=0;this.hc=0;this.pose='idle';this.sp=0;this.vs=0;this.act=null;this.arm=0;this.armE=[0,0,0,0,0,0,0,0,0,0,0,0];this.bl=R(4);this.talk=0;this.look=0;this.lookC=0;this.my=this.b[12].position.y;this.lid=0}
 lod(f){const g=f?this.g1:this.g0;if(this.m.geometry!==g)this.m.geometry=g}
 play(n){const a=ACT[n];if(a)this.act={c:CL[a[0]],r:a[1],m:a[2],t:0,w:0}}
 throw_(){this.play('throw')}bonk(){this.play('bonk')}kick(){this.play('kick')}
 hand(v){return this.b[6].localToWorld(v.set(0,-.19,.03))}
 update(dt,time){const v=this.vs=damp(this.vs,this.sp,10,dt),loco=this.pose=='idle'||this.pose=='aim'||this.pose=='pray'||this.pose=='teach'||this.pose=='write'||this.pose=='scold';
  let key=loco?(v>.18?'move':'idle'):this.pose;if(key!=this.key){if(this.key){for(let i=0;i<11;i++)this.from[i].copy(this.cur[i]);this.hf=this.hc;this.w=0}this.key=key;this.lt=0}
  this.lt+=dt;this.bt+=dt;let h=0;const T=this.tg;
  if(key=='move'){const W=CL.Walking_A,Rn=CL.Running_A,u=v/this.s,k=clamp((u-1.7)/1.3,0,1);const wv=W.v*W.d*1.25,rv=Rn.v*Rn.d*1.25,st=wv+(rv-wv)*k;this.ph=(this.ph+dt*u/st)%1;const hw=sample(W,this.ph*W.d,true,T);if(k>0){const hr=sample(Rn,this.ph*Rn.d,true,this.tm);for(let i=0;i<11;i++)T[i].slerp(this.tm[i],k);h=hw+(hr-hw)*k}else h=hw}
  else{const c=CL[BASE[key]]||CL.Idle,one=['slip','getup','stun'].includes(key);h=sample(c,one?this.lt*(key=='slip'?1.2:1):this.bt*(key=='idle'?.75:1),!one||key=='stun',T);if(key=='sit'||key=='eat'||key=='swing'||key=='raise')h=-.15;if(key=='idle'){for(let i=0;i<11;i++)T[i].slerp(RL[i],i<3?.45:.72);h*=.3}}
  // arm layers drawn by hand for classroom jobs
  const E=this.armE,s=(o,x,y,z)=>{E[o]=x;E[o+1]=y;E[o+2]=z};let aw=0;const n=this.ph+this.bt;
  if(this.pose=='write'){aw=1;s(0,.05,0,.12);s(3,-.3,0,0);s(6,-2.2,0,-.1+Math.sin(n*5)*.12);s(9,-.5+Math.sin(n*7)*.12,0,0)}
  else if(this.pose=='teach'){aw=.85;s(0,-.45,0,.15);s(3,-1.25,0,0);s(6,-.95+Math.sin(n*1.7)*.35,0,-.35);s(9,-.8+Math.sin(n*2.3)*.3,0,0)}
  else if(this.pose=='pray'){aw=1;s(0,-.72,0,-.3);s(3,-1.4,0,0);s(6,-.72,0,.3);s(9,-1.4,0,0)}
  else if(this.pose=='scold'){aw=1;s(0,.15,0,.75);s(3,-.4,0,-1.5);s(6,-1.5,0,-.15);s(9,-.35+Math.sin(n*12)*.3,0,0)}
  else if(this.pose=='aim'){aw=1;s(0,-1.25,0,.1);s(3,-.2,0,0);s(6,-2.1,0,-.55);s(9,-1.35,0,0)}
  else if(this.pose=='sit'){aw=.92;s(0,-.72+Math.sin(n*.9)*.03,0,-.08);s(3,-.85,0,0);s(6,-.72+Math.sin(n*3.1)*.05,0,.08);s(9,-.85+Math.sin(n*4)*.05,0,0)}
  else if(this.pose=='raise'){aw=1;s(0,-.72,0,-.08);s(3,-.85,0,0);s(6,-2.95+Math.sin(n*5)*.05,0,-.08);s(9,-.1,0,Math.sin(n*5)*.08)}
  else if(this.pose=='eat'){aw=1;const e=Math.max(0,Math.sin(n*2.2));s(0,-.75,0,-.05);s(3,-.8,0,0);s(6,-.7-e*.35,0,.12);s(9,-1.0-e*1.05,0,0)}
  else if(this.pose=='swing'){aw=1;s(0,-1.7,0,.25);s(3,-1.0,0,0);s(6,-1.7,0,-.25);s(9,-1.0,0,0)}
  this.arm=damp(this.arm,aw,9,dt);if(this.arm>.01)for(let i=0;i<4;i++){eu.set(E[i*3],E[i*3+1],E[i*3+2]);T[3+i].slerp(qa.setFromEuler(eu),aw?this.arm:0)}
  // one-shot actions on top
  const A=this.act;if(A){A.t+=dt*A.r;const c=A.c,end=c.d;A.w=Math.min(1,A.t/.12,(end-A.t)/.22);if(A.t>=end)this.act=null;else{const hh=sample(c,A.t,false,this.tm,A.m);for(let i=0;i<11;i++)if(!A.m||A.m[i])T[i].slerp(this.tm[i],Math.max(0,A.w));if(!A.m&&v<.3)h+=(hh-h)*A.w}}
  // cross-fade
  this.w=Math.min(1,this.w+dt/(key=='slip'?.1:.24));const k=this.w*this.w*(3-2*this.w);this.lookC=damp(this.lookC,this.look,6,dt);
  for(let i=0;i<11;i++){const c=this.cur[i];if(k<1)c.copy(this.from[i]).slerp(T[i],k);else c.copy(T[i]);this.b[i].quaternion.copy(c)}
  const idle=key=='idle'||key=='sit'||key=='eat';eu.set(idle?Math.sin(time*.6+this.ph)*.05:0,clamp(this.lookC,-.9,.9)+(idle&&!this.look?Math.sin(time*.41+this.bt*.02)*.28:0),0);this.b[2].quaternion.multiply(qa.setFromEuler(eu));
  this.hc=k<1?this.hf+(h-this.hf)*k:h;this.b[0].position.y=BP0[0][1]+this.hc;
  this.bl-=dt;if(this.bl<0)this.bl=R(2,5);this.lid=damp(this.lid,this.pose=='stun'||this.pose=='slip'||this.bl<.13?1:0,30,dt);this.b[11].rotation.x=this.lid*1.12;this.talk=Math.max(0,this.talk-dt);this.b[12].position.y=this.my-(this.talk>0?.0045*Math.max(0,.6+Math.sin(time*17)*.7+Math.sin(time*7.3)*.5):0)}
 dispose(){this.g0.dispose();this.g1.dispose();this.m.skeleton.dispose();this.g.removeFromParent()}}
// ---------- the furry school dog
export class Dog{constructor(scene){const noise=cv(128,128,g=>{g.fillStyle='#000';g.fillRect(0,0,128,128);for(let i=0;i<2600;i++){const v=R(60,255)|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(R(128),R(128),1.6,1.6)}});const t=tx(noise,4,false);const N=16;
 const m=this.mat=new THREE.MeshStandardMaterial({color:'#f6ead6',roughness:.9});this.u={value:0};m.onBeforeCompile=s=>{s.uniforms.uF={value:t};s.uniforms.uT=this.u;s.vertexShader='attribute float sh;uniform float uT;varying float vS;varying vec2 vF;\n'+s.vertexShader.replace('#include <begin_vertex>','vS=sh;vF=uv;vec3 transformed=position+normal*sh*.075;transformed.y-=sh*sh*.035;transformed.x+=sin(uT*3.+position.z*9.)*.012*sh*sh;');s.fragmentShader='uniform sampler2D uF;varying float vS;varying vec2 vF;\n'+s.fragmentShader.replace('#include <color_fragment>','float f=texture2D(uF,vF*vec2(5.,3.5)).r;if(f<vS*.95+.03&&vS>.01)discard;diffuseColor.rgb*=mix(vec3(.55,.47,.38),vec3(1.08,1.05,1.),vS);')};
 const fur=(r,x,y,z,sx=1,sy=1,sz=1,par)=>{const b=new THREE.SphereGeometry(r,20,14);b.scale(sx,sy,sz);const g=new THREE.InstancedBufferGeometry();g.index=b.index;for(const k in b.attributes)g.setAttribute(k,b.attributes[k]);g.setAttribute('sh',new THREE.InstancedBufferAttribute(Float32Array.from({length:N},(_,i)=>i/(N-1)),1));g.instanceCount=N;const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.receiveShadow=true;q.frustumCulled=false;const sh=new THREE.Mesh(b,new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));sh.castShadow=true;q.add(sh);par.add(q);return q};
 const g=this.g=new THREE.Group();scene.add(g);fur(.13,0,.32,0,1,.95,1.75,g);this.h=new THREE.Group();this.h.position.set(0,.47,.24);g.add(this.h);fur(.105,0,0,0,1,.95,1,this.h);fur(.05,0,-.035,.1,1,.8,1.1,this.h);for(const s of [-1,1])fur(.045,.1*s,-.005,-.01,.55,1.5,.9,this.h).rotation.z=s*.25;
 const bl=new THREE.MeshStandardMaterial({color:'#120c0a',roughness:.15});const b=(r,x,y,z)=>{const q=new THREE.Mesh(new THREE.SphereGeometry(r,12,10),bl);q.position.set(x,y,z);this.h.add(q)};b(.024,0,-.01,.215);b(.021,.05,.035,.155);b(.021,-.05,.035,.155);
 const c=new THREE.Mesh(new THREE.TorusGeometry(.115,.014,8,20),new THREE.MeshStandardMaterial({color:'#e53935'}));c.position.set(0,.4,.19);c.rotation.x=1.1;g.add(c);
 this.legs=[[.07,.17],[-.07,.17],[.07,-.16],[-.07,-.16]].map(([x,z])=>{const l=new THREE.Group();l.position.set(x,.26,z);g.add(l);fur(.04,0,-.12,0,1,2.7,1,l);return l});this.tail=new THREE.Group();this.tail.position.set(0,.4,-.22);g.add(this.tail);fur(.045,0,.08,-.04,1,2.1,1,this.tail);this.p=g.position;this.h0=0;this.happy=0}
 update(dt,t,v){this.u.value=t;const a=t*(5+v*2.6),k=Math.min(1,v/2)*.75;[0,1,1,0].forEach((q,i)=>this.legs[i].rotation.x=Math.sin(a+q*Math.PI)*k);this.g.children[0].position.y=.32+Math.abs(Math.sin(a))*.02*k;this.tail.rotation.set(-.5,0,Math.sin(t*(this.happy>0?18:8))*.6);this.happy=Math.max(0,this.happy-dt);this.h.rotation.set(Math.sin(t*1.3)*.08,Math.sin(t*.6)*.3,this.happy>0?Math.sin(t*6)*.25:0)}}
