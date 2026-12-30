import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {R,pick,clamp,cv,tx,materials,leafTex,posterAtlas,FONT} from './tex.js';
export const F0=.15,FH=4,BAY=10,CD=3.5,D=12.5;
const C=c=>new THREE.Color(c);
export function buildWorld(scene,Q){
const mats=materials(),bat={},colliders=[],surfaces=[],rooms=[],nodes=[],spots=[],rects=[],W={mats,colliders,surfaces,rooms,nodes,spots,rects};
const wind={value:0},pp={value:new THREE.Vector3()};W.wind=wind;W.pp=pp;
function put(m,g,color=0xffffff){if(g.index)g=g.toNonIndexed();const n=g.attributes.position.count,c=C(color),a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));for(const k in g.attributes)if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);(bat[m]??=[]).push(g)}
function wuv(g){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i));ny>.5?u.setXY(i,p.getX(i),p.getZ(i)):nx>.5?u.setXY(i,p.getZ(i),p.getY(i)):u.setXY(i,p.getX(i),p.getY(i))}}
const col=(x0,x1,y0,y1,z0,z1,o)=>{const c={x0,x1,y0,y1,z0,z1,...o};colliders.push(c);return c};
function box(m,x0,x1,y0,y1,z0,z1,color,solid=true){if(x1-x0<1e-3||y1-y0<1e-3||z1-z0<1e-3)return;if(m){const g=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);wuv(g);put(m,g,color)}if(solid)col(x0,x1,y0,y1,z0,z1)}
function cyl(m,x,y0,y1,z,r0,r1,color,solid,seg=12){const g=new THREE.CylinderGeometry(r1,r0,y1-y0,seg);g.translate(x,(y0+y1)/2,z);put(m,g,color);if(solid)col(x-r0,x+r0,y0,y1,z-r0,z+r0)}
function ball(m,x,y,z,r,color,sy=1){const g=new THREE.SphereGeometry(r,14,10);g.scale(1,sy,1);g.translate(x,y,z);put(m,g,color)}
const surf=(x0,x1,z0,z1,y)=>surfaces.push({x0,x1,z0,z1,y});
const node=(x,y,z,tag)=>{const n={x,y,z,l:[],tag,i:nodes.length};nodes.push(n);return n};
const link=(a,b)=>{a.l.push(b);b.l.push(a)};
// frames: local u along the block, v away from its facade
const fr=(ox,oz,th)=>({ox,oz,th,w:(u,v)=>th?[ox-v,oz-u]:[ox+u,oz-v]});
const main=fr(-35,-18,0),wing=fr(-35,12,Math.PI/2);
function fb(f,m,u0,u1,y0,y1,v0,v1,color,solid=true){const a=f.w(u0,v0),b=f.w(u1,v1);box(m,Math.min(a[0],b[0]),Math.max(a[0],b[0]),y0,y1,Math.min(a[1],b[1]),Math.max(a[1],b[1]),color,solid)}
function wall(f,ax,a0,a1,c0,c1,y0,y1,holes,m,color){const e=(p,q,r,s)=>ax=='u'?fb(f,m,p,q,r,s,c0,c1,color):fb(f,m,c0,c1,r,s,p,q,color);
 let p=a0;for(const h of holes){e(p,h.a0,y0,y1);e(h.a0,h.a1,y0,h.y0);e(h.a0,h.a1,h.y1,y1);
  if(h.arch&&ax=='u'){const r=(h.a1-h.a0)/2,s=new THREE.Shape();s.moveTo(-r,0);s.lineTo(-r,r);s.lineTo(r,r);s.lineTo(r,0);s.absarc(0,0,r,0,Math.PI,false);const g=new THREE.ExtrudeGeometry(s,{depth:c1-c0,bevelEnabled:false,curveSegments:10});g.translate((h.a0+h.a1)/2,h.y1-r,-c1);g.rotateY(f.th);g.translate(f.ox,0,f.oz);put(m,g,color);
   const t=new THREE.TorusGeometry(r+.04,.07,6,14,Math.PI);t.translate((h.a0+h.a1)/2,h.y1-r,-c0+.01);t.rotateY(f.th);t.translate(f.ox,0,f.oz);put('plaster',t,'#f0e6d0')}
  if(h.glass){const g0=(c0+c1)/2;ax=='u'?fb(f,null,h.a0,h.a1,h.y0,h.y1,g0-.02,g0+.02):0;const a=f.w(h.a0,g0),b=f.w(h.a1,g0);const pg=new THREE.PlaneGeometry(h.a1-h.a0,h.y1-h.y0);pg.rotateY(f.th);pg.translate((a[0]+b[0])/2,(h.y0+h.y1)/2,(a[1]+b[1])/2);put('glass',pg);for(let k=0;k<=3;k++){const u=h.a0+(h.a1-h.a0)*k/3;fb(f,'plain',u-.025,u+.025,h.y0,h.y1,g0-.04,g0+.04,'#5b3a22',false)}}
  p=h.a1}e(p,a1,y0,y1)}
function plane(f,u,y,v,w,h,mat,yaw=0){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);const p=f.w(u,v);m.position.set(p[0],y,p[1]);m.rotation.y=f.th+yaw;m.receiveShadow=true;scene.add(m);return m}
const id=fr(0,0,0);
// ---------- ground
const flat=(m,x0,x1,z0,z1,y,c=0xffffff)=>{const g=new THREE.PlaneGeometry(x1-x0,z1-z0,1,1);g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,y,(z0+z1)/2);wuv(g);put(m,g,c)};
flat('must',-400,400,-400,400,-.1);flat('soil',-60,66,-38,70,-.03);flat('road',-78,-66,-400,400,-.05);flat('plain',-72.1,-71.9,-400,400,-.04,'#eee');flat('sand',-66,-58,-60,90,-.04);
flat('sand',-58,64,-36,9,0);flat('sand',-58,-35,9,22,.005);flat('sand',-35,-25,9,66,.005);flat('paver',-35,35,-18,-9,.015);flat('paver',-35,-29,-18,14,.02);flat('paver',-58,-29,14.5,20.5,.02);
// ---------- building
const LAY=[[main,0,['c1:Class 1','c2:Class 2','c3a:Class 3-A','st','pr:Principal Office','sr:Staff Room','me:Medical Room']],[wing,0,['ca:Canteen','ar:Art Room','mu:Music Room']],
[main,1,['c3b:Class 3-B','c4:Class 4','c5:Class 5','st','li:Library','co:Computer Lab','c6:Class 6']],[wing,1,['c7a:Class 7-A','c7b:Class 7-B','c8a:Class 8-A']],
[main,2,['c8b:Class 8-B','c9:Class 9','c10:Class 10','st','sc:Science Lab','ma:Maths Lab','sm:Smart Class']],[wing,2,['c11s:Class 11 Science','c11c:Class 11 Commerce','c12:Class 12']]];
const tints=['#ffe9b8','#cfe9ff','#d8f3d0','#ffd9dc','#e6dcff','#fff3c4','#c9f0ea'];const fans=[];
const signT=[],posters=tx(posterAtlas()),pmat=new THREE.MeshStandardMaterial({map:posters,roughness:.8});
const corr={};
for(const [f,l,list] of LAY){const y=F0+FH*l,n=list.length,L=n*BAY,isM=f===main,top=y+FH;
 fb(f,'floor',0,L,y-.25,y,0,CD,'#fff');{const a=f.w(0,0),b=f.w(L,CD);surf(Math.min(a[0],b[0]),Math.max(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[1],b[1]),y)}
 fb(f,'plaster',-.15,L+(isM?.15:0),y-.42,y+.02,-.16,.02,'#f3e9d3',false);
 const cn=[];corr[(isM?'m':'w')+l]=cn;
 for(let b=0;b<n;b++){const u=b*BAY,[key,name]=list[b].split(':'),st=key=='st';
  // facade
  const door=l==0&&(isM?b==3:b==1);const hs=door?[{a0:u+(isM?2:3.6),a1:u+(isM?8:6.4),y0:y,y1:y+3.1,arch:!isM}]:[1.9,5,8.1].map(c=>({a0:u+c-1.1,a1:u+c+1.1,y0:y+.95,y1:y+3.15,arch:true}));
  wall(f,'u',u,u+BAY,0,.3,y,top-.25,hs,'brick','#fff');
  if(!door)hs.forEach(h=>{fb(f,'plaster',h.a0-.1,h.a1+.1,y+.87,y+.97,-.1,.36,'#f0e6d0',false);fb(f,'metal',h.a0,h.a1,y+1.15,y+1.19,.12,.16,'#444',false)});
  fb(f,'brick',u-.3,u+.3,y,top,-.2,0,'#e8d5c8',false);
  // slab, back wall
  const slab=(v0,v1)=>{fb(f,'floor',u,u+BAY,y-.25,y,v0,v1,'#fff');const a=f.w(u,v0),c=f.w(u+BAY,v1);surf(Math.min(a[0],c[0]),Math.max(a[0],c[0]),Math.min(a[1],c[1]),Math.max(a[1],c[1]),y)};
  slab(CD,st&&l>0?4.5:D);
  wall(f,'u',u,u+BAY,D-.25,D,y,top-.25,[{a0:u+1.4,a1:u+4.2,y0:y+1,y1:y+3,glass:1},{a0:u+5.8,a1:u+8.6,y0:y+1,y1:y+3,glass:1}],'brick','#fff');
  {const Y=y,w=(a,b,p,q)=>fb(f,'plaster',u+a,u+b,Y+p,Y+q,D-.27,D-.25,'#fbf6ea',false);w(0,10,0,1);w(0,10,3,3.75);w(0,1.4,1,3);w(4.2,5.8,1,3);w(8.6,10,1,3)}
  const tint=tints[(b+l*2+(isM?0:3))%7];
  // partitions
  const part=(uu,t0,t1)=>{fb(f,'plaster',uu-t0,uu+t1,y,top-.25,CD,D,'#fbf6ea');fb(f,'plaster',uu-t0-.015,uu+t1+.015,y,y+1.1,CD+.1,D-.25,tint,false)};
  if(b>0)part(u,.1,.1);if(b==0)part(u,0,.25);if(b==n-1&&isM)part(u+BAY,.25,0);if(b==n-1&&!isM)part(u+BAY,.2,0);if(b==0)fb(f,'brick',u-.14,u+.01,y,top-.25,CD-.3,D,'#fff',false);if(b==n-1&&isM)fb(f,'brick',u+BAY-.01,u+BAY+.14,y,top-.25,CD-.3,D,'#fff',false);
  const c=node(...at(f,u+(st?5:1.85),y,1.75));cn.push({n:c,u:u+(st?5:1.85)});
  if(st){ if(l<2){const S=(u0,u1,va,vb,ya,yb)=>{for(let i=0;i<11;i++){const t=(i+1)/11,v0=va+(vb-va)*i/11,v1=va+(vb-va)*(i+1)/11,yt=ya+(yb-ya)*t;fb(f,'floor',u+u0,u+u1,yt-.32,yt,Math.min(v0,v1),Math.max(v0,v1),i%2?'#e9dccb':'#fff',false)}const p=f.w(u+u0,va),q=f.w(u+u1,vb);surfaces.push({x0:Math.min(p[0],q[0]),x1:Math.max(p[0],q[0]),z0:Math.min(p[1],q[1]),z1:Math.max(p[1],q[1]),za:p[1],zb:q[1],ya,yb,ramp:1})};
    S(.1,4.9,4.5,10,y,y+2);S(5.1,9.9,10,4.5,y+2,y+4);
    fb(f,'floor',u,u+BAY,y+1.75,y+2,10,D-.2,'#fff');const a=f.w(u,10),q=f.w(u+BAY,D);surf(a[0],q[0],q[1],a[1],y+2);
    fb(f,'plaster',u+4.9,u+5.1,y,y+4,4.5,10,'#f6ead2');
    const s1=node(...at(f,u+2.5,y,4)),s2=node(...at(f,u+2.5,y+2,11)),s3=node(...at(f,u+7.5,y+2,11)),s4=node(...at(f,u+7.5,y+4,4));link(c,s1);link(s1,s2);link(s2,s3);link(s3,s4);c.up=s4}
   else fb(f,'plaster',u,u+4.9,y,y+1,4.4,4.55,'#f6ead2');
   if(l>0)link(c,nodes.find(q=>q.tag=='x')||prevUp(l));
   function prevUp(l){return corr['m'+(l-1)].find(q=>q.n.up).n.up}
  }else{
   // inner wall: door and windows
   wall(f,'u',u,u+BAY,CD-.1,CD+.1,y,top-.25,[{a0:u+1.2,a1:u+2.5,y0:y,y1:y+2.5},{a0:u+3.6,a1:u+6,y0:y+1.1,y1:y+2.6,glass:1},{a0:u+6.8,a1:u+9.2,y0:y+1.1,y1:y+2.6,glass:1}],'plaster','#fdf3dc');
   fb(f,'plain',u+1.1,u+1.2,y,y+2.6,CD-.14,CD+.14,'#7b4a26',false);fb(f,'plain',u+2.5,u+2.6,y,y+2.6,CD-.14,CD+.14,'#7b4a26',false);fb(f,'plain',u+1.1,u+2.6,y+2.5,y+2.6,CD-.14,CD+.14,'#7b4a26',false);
   fb(f,'wood',u+1.13,u+1.2,y,y+2.48,CD+.1,CD+1.3,'#8b5a33',false);
   signT.push({f,u:u+1.85,y:y+2.85,name});
   const inn=node(...at(f,u+1.85,y,CD+1.2));link(c,inn);
   const P=(uu,v)=>f.w(u+uu,v),a=P(0,CD),q=P(BAY,D);
   const rm={id:key,name,f,l,u,y,seats:[],doorN:c,inN:inn,P,x0:Math.min(a[0],q[0]),x1:Math.max(a[0],q[0]),z0:Math.min(a[1],q[1]),z1:Math.max(a[1],q[1]),tint};
   rm.cx=(rm.x0+rm.x1)/2;rm.cz=(rm.z0+rm.z1)/2;rm.k=(a,b,ya,yb,v0,v1,cc,m='plain',so=false)=>fb(f,m,u+a,u+b,y+ya,y+yb,v0,v1,cc,so);
   rm.pl=(uu,yy,v,w,h,mat,yaw)=>plane(f,u+uu,y+yy,v,w,h,mat,yaw);
   rooms.push(rm);furnish(rm);fans.push([...at(f,u+3.3,top-.75,8)],[...at(f,u+7,top-.75,8)]);
   rm.k(2.5,3.9,3.55,3.62,5.6,5.72,'#fff','glow');rm.k(6.3,7.7,3.55,3.62,10.2,10.32,'#fff','glow');
  }}
 for(let i=1;i<cn.length;i++)link(cn[i-1].n,cn[i].n);
 // corridor ends
 if(isM)wall(f,'v',.0,CD,L-.25,L,y,top-.25,l?[{a0:1,a1:2.5,y0:y+1,y1:y+2.8}]:[{a0:.9,a1:2.6,y0:y,y1:y+2.8}],'brick','#fff');
 else{wall(f,'v',.0,CD,0,.25,y,top-.25,l?[{a0:1,a1:2.5,y0:y+1,y1:y+2.8}]:[{a0:.9,a1:2.6,y0:y,y1:y+2.8}],'brick','#fff');
  // corner joint
  box('floor',-38.5,-35,y-.25,y,-21.5,-18,'#fff');surf(-38.5,-35,-21.5,-18,y);box('brick',-38.75,-38.5,y,top-.25,-21.5,-18,'#fff');box('brick',-38.75,-35,y,top-.25,-21.75,-21.5,'#fff');
  const j=node(-36.75,y,-19.75);link(j,corr['m'+l][0].n);link(j,cn[cn.length-1].n)}
}
function at(f,u,y,v){const p=f.w(u,v);return[p[0],y,p[1]]}
// roofs
for(const [f,L] of [[main,70],[wing,30]]){const y=F0+12;fb(f,'floor',f===main?0:0,L,y-.25,y,0,D,'#d8cfc0');fb(f,'brick',0,L,y,y+.9,-.05,.2,'#fff');fb(f,'plaster',-.1,L+.1,y+.9,y+1.02,-.14,.28,'#f3e9d3',false);fb(f,'brick',0,L,y,y+.9,D-.25,D,'#fff');fb(f,'plaster',-.15,L,y-.42,y+.02,-.18,.02,'#f3e9d3',false)}
box('floor',-38.75,-35,F0+11.75,F0+12,-21.75,-18,'#d8cfc0');cyl('plain',-28,F0+12,F0+14.2,-27,1.1,1.1,'#222');cyl('plain',28,F0+12,F0+14.2,-27,1.1,1.1,'#222');
// porch and sign
box('plaster',-5.6,5.6,3.7,4.05,-18,-12.6,'#f3e9d3');for(const x of [-5,5])for(const z of [-13.2])box('brick',x-.35,x+.35,0,3.7,z-.35,z+.35,'#fff');for(const x of [-1.9,1.9])box('brick',x-.22,x+.22,0,3.7,-13.42,-12.98,'#fff');
box('floor',-5.6,5.6,0,.1,-18,-12.6,'#eadfce',false);surf(-5.6,5.6,-18,-12.6,.1);
const sg=(t,s,w=1024,h=160,bg='#1f6fb5')=>tx(cv(w,h,(g)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=8;g.strokeRect(6,6,w-12,h-12);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font=`bold ${s}px ${FONT}`;g.fillText(t,w/2,h/2+4,w-50)}));
const SM=(t)=>new THREE.MeshStandardMaterial({map:t,roughness:.6,side:2});
plane(id,0,14.6,18-.1,14,2.1,SM(sg('RAINBOW SCHOOL',112)));for(const x of [-6,0,6])box('metal',x-.06,x+.06,12.9,14.4,-18.2,-18.1,'#555',false);
plane(id,0,4.45,12.55,8,.8,SM(sg('शिक्षा  •  संस्कार  •  मुस्कान',84,1024,110,'#7a2417')));
// room signs
{const a=cv(1024,1024,g=>{signT.forEach((s,i)=>{const x=i%4*256,y=(i/4|0)*128;g.fillStyle='#14406b';g.fillRect(x,y,256,128);g.strokeStyle='#ffd45e';g.lineWidth=6;g.strokeRect(x+6,y+6,244,116);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font=`bold 44px ${FONT}`;g.fillText(s.name,x+128,y+66,230)})});const m=SM(tx(a));
signT.forEach((s,i)=>{const p=plane(s.f,s.u,s.y,CD-.13,1.5,.55,m),uv=p.geometry.attributes.uv;for(let k=0;k<4;k++)uv.setXY(k,(i%4+uv.getX(k))/4,1-((i/4|0)+1-uv.getY(k))/8)})}
// ---------- furnishing
function poster(r,i,uu,yy,v,yaw,s=1.1){const p=r.pl(uu,yy,v,s,s,pmat,yaw),uv=p.geometry.attributes.uv;for(let k=0;k<4;k++)uv.setXY(k,(i%4+uv.getX(k))/4,1-((i/4|0)+1-uv.getY(k))/2)}
function furnish(r){const k=r.k,t=r.id;
 const teach=!['pr','sr','me','ca'].includes(t);
 if(teach){
  const bc=cv(1024,512,g=>{});const bt=tx(bc);r.board={c:bc,t:bt};drawBoard(r,r.name,'Welcome!');
  r.pl(.3,1.75,8,4.4,2,new THREE.MeshStandardMaterial({map:bt,roughness:.85,...(t=='sm'?{emissive:0xffffff,emissiveMap:bt,emissiveIntensity:.5}:{})}),Math.PI/2);
  k(.26,.29,.66,2.84,5.7,10.3,'#6b3f1d','wood');k(.29,.4,.62,.7,5.8,10.2,'#6b3f1d','wood');
  k(.7,1.5,.72,.78,10.6,12,'#a06a3a','wood',true);k(.75,1.45,0,.72,10.7,10.76,'#7a4a24','wood');k(.75,1.45,0,.72,11.9,11.96,'#7a4a24','wood');ball2(r,1.05,.86,11,.07,'#d33');
  for(const v of [5.3,7.95,10.6])for(const u of [3.7,5.2,6.7,8.2]){k(u-.24,u+.24,.6,.65,v-.68,v+.68,'#c58a4c','wood',false);k(u+.46,u+.78,.32,.36,v-.68,v+.68,'#c58a4c','wood');for(const w of [v-.6,v+.6]){k(u-.2,u-.15,0,.6,w-.03,w+.03,'#3c4a55','metal');k(u+.6,u+.65,0,.33,w-.03,w+.03,'#3c4a55','metal');k(u-.2,u+.65,.08,.12,w-.02,w+.02,'#3c4a55','metal')}
   const a=r.P(u-.24,v-.68),b=r.P(u+.24,v+.68);col(Math.min(a[0],b[0]),Math.max(a[0],b[0]),r.y,r.y+.75,Math.min(a[1],b[1]),Math.max(a[1],b[1]));
   for(const w of [v-.34,v+.34]){const p=r.P(u+.6,w);r.seats.push({x:p[0],z:p[1],y:r.y,h:-Math.PI/2+r.f.th,av:v+(v>10?-1.33:1.33)});
    if(t=='co'){k(u-.2,u-.15,.8,1.08,w-.24,w+.24,'#22262b');k(u-.149,u-.145,.83,1.05,w-.21,w+.21,pick(['#4fc3f7','#81c784','#ffb74d','#9575cd']),'glow');k(u-.2,u-.17,.65,.8,w-.03,w+.03,'#22262b');k(u,u+.14,.65,.67,w-.2,w+.2,'#30353c')}
    else if(t=='sc'){const q=r.P(u-.1,w);cyl('plain',q[0],r.y+.65,r.y+.8,q[1],.07,.025,pick(['#4fc3f7','#81c784','#ffb74d','#e57373']));cyl('plain',q[0],r.y+.8,r.y+.88,q[1],.025,.025,'#dff')}
    else if(t=='ar')for(let i=0;i<3;i++){const q=r.P(u-.12,w-.15+i*.12);cyl('plain',q[0],r.y+.65,r.y+.72,q[1],.04,.04,pick(['#e53935','#fdd835','#1e88e5','#43a047']))}
    else if(Math.random()<.5)k(u-.12,u+.12,.65,.675,w-.13,w+.1,pick(['#d35','#38c','#fa3','#4a6','#fff']))}}
  r.teach={p:r.P(1.5,7.6),h:Math.PI/2+r.f.th,p2:r.P(1,9)};
  [0,1,2,3,4,5,6,7].sort(()=>Math.random()-.5).slice(0,5).forEach((i,j)=>j<4?poster(r,i,9.88,1.95,4.9+j*2,-Math.PI/2):0);
  if(t=='li'){for(const v of [12.05])for(let u=3;u<9.3;u+=2)shelf(r,u,v);for(let v=4.4;v<11;v+=2)shelf(r,9.7,v,true)}
  if(t=='mu'){k(2,3,0,.95,4,5.4,'#1c1410','plain');}
  if(t=='mu'){k(.5,1.1,0,.75,4.6,6.2,'#1c1410','plain',true);k(1.1,1.35,.68,.74,4.6,6.2,'#fff');for(let i=0;i<10;i++)k(1.1,1.25,.74,.77,4.72+i*.15,4.78+i*.15,'#111')}
 }
 if(t=='pr'){k(6,7,0,.78,6.2,10,'#6b3f1d','wood',true);k(7.7,8.3,.4,.5,7.6,8.6,'#701f1f');k(8.3,8.45,.4,1.4,7.6,8.6,'#701f1f');k(3,3.7,0,.45,5.5,8,'#2f5d50','plain',true);k(3,3.7,0,.45,8.8,11.2,'#2f5d50','plain',true);k(1.2,2.6,0,.9,11.6,12.2,'#5b3a22','wood',true);for(let i=0;i<4;i++){const p=r.P(1.4+i*.33,11.9);cyl('metal',p[0],r.y+.9,r.y+1.2,p[1],.05,.1,'#ffc93c')}poster(r,7,9.7,1.9,8,-Math.PI/2,1.4);poster(r,5,.3,1.9,8,Math.PI/2,1.4);r.teach={p:r.P(8,9.6),h:-Math.PI/2+r.f.th}}
 if(t=='sr'){k(3.5,8,.7,.78,7,9.4,'#a06a3a','wood',true);k(4,7.5,0,.7,7.9,8.5,'#7a4a24','wood');for(const v of [6.4,10])for(let u=4;u<8;u+=1.2)k(u,u+.5,0,.45,v-.25,v+.25,'#476');shelf(r,3,12.05);shelf(r,5.2,12.05);r.teach={p:r.P(2.5,8),h:0}}
 if(t=='me'){for(const u of [4,7.4]){k(u,u+1,.3,.6,9,11.2,'#fff','plain',true);k(u+.1,u+.9,.6,.72,10.6,11.1,'#aee');k(u,u+1,0,.3,9.1,9.2,'#888','metal')}k(3.4,4.8,0,.78,5.4,6.2,'#fff','plain',true);k(9.4,9.7,.8,2,6,7.4,'#fff');k(9.38,9.4,1.3,1.5,6.4,7,'#d22');k(9.38,9.4,1.1,1.7,6.6,6.8,'#d22');r.teach={p:r.P(3,5.8),h:Math.PI/2+r.f.th}}
 if(t=='ca'){k(.4,1.1,0,1.05,6,11.5,'#c0562f','plain',true);k(.35,1.2,1.05,1.12,5.9,11.6,'#eee');for(let i=0;i<6;i++){const p=r.P(.8,6.6+i*.9);ball('plain',p[0],r.y+1.2,p[1],.13,pick(['#c98a3a','#d99a45','#e0b060']),.7)}
  for(const v of [6,9.6])for(const u of [4,7.2]){k(u-.4,u+.4,.6,.66,v-1.1,v+1.1,'#2a9d8f','plain',true);k(u-.05,u+.05,0,.6,v-.8,v+.8,'#444','metal');for(const s of [-1,1]){k(u+s*.75-.17,u+s*.75+.17,.32,.38,v-1.1,v+1.1,'#e9c46a');for(const w of [-.7,0,.7]){const p=r.P(u+s*.75,v+w);r.seats.push({x:p[0],z:p[1],y:r.y,h:(s>0?-1:1)*Math.PI/2+r.f.th,av:7.8})}}}
  r.teach={p:r.P(.65,5),h:Math.PI/2+r.f.th};poster(r,6,9.88,1.9,8,-Math.PI/2,1.3)}
}
function ball2(r,u,y,v,rad,c){const p=r.P(u,v);ball('plain',p[0],r.y+y,p[1],rad,c)}
function shelf(r,u,v,side){const [a,b,c,d]=side?[u-.2,u+.15,v,v+1.8]:[u,u+1.8,v-.15,v+.2];r.k(a,b,0,2.1,c,d,'#6b4526','wood',true);for(let s=0;s<4;s++)for(let i=0;i<14;i++){const o=.08+i*.12,cc=`hsl(${R(360)} 55% ${R(30,60)}%)`,h=R(.28,.4);side?r.k(u-.25,u-.19,.15+s*.5,.15+s*.5+h,v+o,v+o+.1,cc):r.k(u+o,u+o+.1,.15+s*.5,.15+s*.5+h,v-.2,v-.14,cc)}}
function drawBoard(r,title,...lines){const g=r.board.c.getContext('2d');g.fillStyle=r.id=='sm'?'#0c2a4a':'#1d4436';g.fillRect(0,0,1024,512);for(let i=0;i<30;i++){g.fillStyle='rgba(255,255,255,.025)';g.fillRect(R(1024),R(512),R(200,400),R(10,40))}g.textAlign='center';g.fillStyle='#ffe98a';g.font=`bold 64px ${FONT}`;g.fillText(title,512,86,960);g.fillStyle='#f4f4ee';g.font=`52px ${FONT}`;lines.forEach((t,i)=>g.fillText(t,512,190+i*82,960));r.board.t.needsUpdate=true}
W.drawBoard=drawBoard;
// ---------- hall (long tin shed)
{const x0=-54,x1=-40,z0=26,z1=62;flat('floor',x0,x1,z0,z1,.06);surf(x0,x1,z0,z1,.06);box('brick',x0,x0+.25,0,4.4,z0,z1,'#fff');box('brick',x0,x1,0,4.4,z1-.25,z1,'#fff');box('brick',x0,x1,0,4.4,z0,z0+.25,'#fff');
for(let z=z0;z<=z1;z+=6)box('plaster',x1-.4,x1,0,4.4,Math.min(z,z1-.4),Math.min(z,z1-.4)+.4,'#f3e9d3');box('plaster',x1-.4,x1,3.9,4.4,z0,z1,'#f3e9d3');
for(const s of [-1,1]){const g=new THREE.BoxGeometry(7.8,.1,z1-z0+1.4);g.rotateZ(s*-.28);g.translate(-47+s*3.7,5.35,44);wuv(g);put('tin',g,'#dfe8ee')}
box('wood',-53.7,-49.5,0,.7,z1-9,z1-.3,'#a8713c');surf(-53.7,-49.5,z1-9,z1-.3,.7);box('plain',-53.7,-53.5,.7,4,z1-9,z1-.4,'#8e1b2d');
for(const z of [33,41]){box('plain',-48.6,-45.9,.72,.8,z,z+1.5,'#1e6b4a');box('metal',-48.2,-48.1,0,.72,z+.2,z+1.3,'#333',false);box('metal',-46.4,-46.3,0,.72,z+.2,z+1.3,'#333',false);box('plain',-47.27,-47.23,.8,.95,z-.05,z+1.55,'#fff',false)}
plane(id,-40+.03,3.6,-44,9,.9,SM(sg('ACTIVITY HALL',90,1024,110,'#7a2417')),Math.PI/2);rects.push({x0,x1,z0,z1,name:'Activity Hall',l:0})}
// ---------- compound wall, gate
const cw=(x0,x1,z0,z1)=>{box('brick',x0,x1,0,2,z0,z1,'#fff');box('plaster',x0-.06,x1+.06,2,2.12,z0-.06,z1+.06,'#f3e9d3',false);col(x0,x1,2,9,z0,z1)};
cw(-58,64,-36.3,-36);cw(-58,64,68,68.3);cw(64,64.3,-36,68);cw(-58.3,-58,-36,14);cw(-58.3,-58,21,68);col(-58.3,-58,0,9,14,21);
for(const z of [13.6,21.4])box('brick',-58.6,-57.7,0,4.6,z-.45,z+.45,'#fff');box('plaster',-58.5,-57.8,4.6,5.5,13,22,'#1f6fb5');
for(const s of [1,-1])plane(id,-58.15+s*.38,5.05,-17.5,8.6,.8,SM(sg('RAINBOW SCHOOL',74,1024,100)),s*Math.PI/2);
for(let z=14.2;z<21;z+=.35)box('metal',-58.2,-58.14,.1,2.4,z,z+.05,'#1b3a5a',false);box('metal',-58.22,-58.12,2.35,2.43,14,21,'#1b3a5a',false);
// ---------- field sports
for(const x of [-21,34]){const s=x<0?-1:1;for(const z of [32.5,39.5])cyl('plain',x,0,2.4,z,.07,.07,'#fff',true);box('plain',x-.07,x+.07,2.33,2.47,32.5,39.5,'#fff');const net=new THREE.Mesh(new THREE.PlaneGeometry(7,2.4,14,6),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.35}));net.position.set(x+s*1.2,1.2,36);net.rotation.y=Math.PI/2;scene.add(net);col(x+s*1.2-.05,x+s*1.2+.05,0,2.4,32.5,39.5,{net:1})}
W.goals=[{x0:-22.2,x1:-21,z0:32.6,z1:39.4},{x0:34,x1:35.2,z0:32.6,z1:39.4}];
flat('sand',4,7,20,42,.012,'#e8d2a8');for(const z of [21.5,40.5])for(const x of [5.3,5.5,5.7])cyl('plain',x,0,.72,z,.022,.022,'#f3d08a');
flat('road',44,60,2,30,.012,'#7aa08a');const ln=(x0,x1,z0,z1)=>flat('plain',x0,x1,z0,z1,.02,'#fff');ln(44,60,2,2.1);ln(44,60,29.9,30);ln(44,44.1,2,30);ln(59.9,60,2,30);ln(44,60,15.95,16.05);
W.hoops=[];for(const [z,s] of [[2.6,1],[29.4,-1]]){cyl('metal',52,0,3,z-s*.7,.09,.09,'#345',true);box('plain',51.1,52.9,2.35,3.4,z-.04-s*.25,z+.04-s*.25,'#fff');const g=new THREE.TorusGeometry(.32,.03,8,20);g.rotateX(Math.PI/2);g.translate(52,2.45,z+s*.2);put('plain',g,'#ff5a1f');W.hoops.push({x:52,y:2.45,z:z+s*.2})}
// play area
{const [x,z]=[46,42];for(const dx of [0,1.2])for(const dz of [0,1.2])cyl('metal',x+dx,0,2.6,z+dz,.05,.05,'#e53935',true);box('plain',x-.1,x+1.3,1.75,1.85,z-.1,z+1.3,'#fdd835',false);surf(x-.1,x+1.3,z-.1,z+1.3,1.85);const g=new THREE.BoxGeometry(.9,.06,4);g.rotateX(.46);g.translate(x+.6,.95,z+3.1);put('plain',g,'#1e88e5');for(const s of [-.45,.45]){const q=new THREE.BoxGeometry(.06,.25,4);q.rotateX(.46);q.translate(x+.6+s,1.05,z+3.1);put('plain',q,'#ff7043')}for(let i=0;i<6;i++)box('plain',x+.2,x+1,.25+i*.28,.3+i*.28,z-.75+i*.11,z-.62+i*.11,'#43a047',false);W.slide={x:x+.6,z,top:1.85}}
for(const x of [51,57])for(const z of [44,46])cyl('metal',x,0,2.8,z,.06,.06,'#8e24aa',true);box('metal',50.9,57.1,2.75,2.87,44.9,45.1,'#8e24aa',false);for(const x of [51,57])box('metal',x-.05,x+.05,2.7,2.8,44,46,'#8e24aa',false);
W.swings=[52.7,55.3].map(x=>{const g=new THREE.Group();g.position.set(x,2.78,45);const m=new THREE.MeshStandardMaterial({color:'#333'});for(const s of [-.25,.25]){const r=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,2.3),m);r.position.set(s,-1.15,0);g.add(r)}const b=new THREE.Mesh(new THREE.BoxGeometry(.6,.05,.28),new THREE.MeshStandardMaterial({color:'#e53935'}));b.position.y=-2.3;b.castShadow=true;g.add(b);scene.add(g);return g});
{const g=new THREE.Group();g.position.set(49,.35,55);const cs=['#e53935','#fb8c00','#fdd835','#43a047','#1e88e5','#8e24aa'];cs.forEach((c,i)=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.5,.12,8,1,false,i*Math.PI/3,Math.PI/3),new THREE.MeshStandardMaterial({color:c}));s.castShadow=true;g.add(s);const h=new THREE.Mesh(new THREE.TorusGeometry(.3,.03,6,12,Math.PI),new THREE.MeshStandardMaterial({color:'#ddd',metalness:.6,roughness:.3}));h.position.set(Math.cos(i)*1.2,.06,Math.sin(i)*1.2);g.add(h)});scene.add(g);W.merry=g}
// flag pole on a plinth
box('plaster',9,13,0,.35,-5,-1,'#f3e9d3');surf(9,13,-5,-1,.35);cyl('metal',11,.35,9,-3,.06,.05,'#ddd',true);
const flagT=tx(cv(300,200,g=>{g.fillStyle='#ff9933';g.fillRect(0,0,300,67);g.fillStyle='#fff';g.fillRect(0,67,300,67);g.fillStyle='#138808';g.fillRect(0,134,300,66);g.strokeStyle='#000080';g.lineWidth=2.5;g.beginPath();g.arc(150,100,28,0,7);g.stroke();for(let i=0;i<24;i++){g.lineWidth=1.2;g.beginPath();g.moveTo(150,100);g.lineTo(150+Math.cos(i*Math.PI/12)*28,100+Math.sin(i*Math.PI/12)*28);g.stroke()}}));
{const g=new THREE.PlaneGeometry(2.7,1.8,24,10);g.translate(1.35,0,0);const m=new THREE.MeshStandardMaterial({map:flagT,side:2,roughness:.8});m.onBeforeCompile=s=>{s.uniforms.uT=wind;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;float k=position.x/2.7;transformed.z+=sin(position.x*3.2-uT*6.+position.y*.8)*.22*k;transformed.y+=sin(position.x*2.-uT*4.)*.08*k-k*k*.18;')};const f=new THREE.Mesh(g,m);f.position.set(11.06,7.9,-3);f.castShadow=true;scene.add(f)}
// water cooler, benches, bell, notice board
box('metal',-28.6,-27.6,0,1.3,-17.6,-16.9,'#b8c4cc');box('metal',-34.4,-33.4,F0,F0+1.3,-19,-18.4,'#b8c4cc');box('metal',-34.4,-33.4,F0+4,F0+5.3,-19,-18.4,'#b8c4cc');
for(const [x,z] of [[-24,-7],[20,-7],[26,-7],[-24,3],[39,16],[39,26],[39,46],[-27,30]]){box('wood',x,x+1.8,.4,.47,z,z+.45,'#8b5a33');box('plain',x+.1,x+.2,0,.4,z+.05,z+.4,'#555',false);box('plain',x+1.6,x+1.7,0,.4,z+.05,z+.4,'#555',false)}
{const g=new THREE.CylinderGeometry(.3,.3,.05,24);g.rotateX(Math.PI/2);g.translate(3.6,2.5,-13.1);put('metal',g,'#d9a520')}
box('wood',-14,-10,.9,2.3,-17.95,-17.75,'#7a4a24');
W.notice={c:cv(512,180,()=>{})};W.notice.t=tx(W.notice.c);plane(id,-12,1.6,17.72,3.8,1.25,new THREE.MeshStandardMaterial({map:W.notice.t}));
// buses on the road
for(const z of [2,31]){const x=-64;box('plain',x-1.2,x+1.2,.6,2.9,z-4,z+4,'#ffc21a');box('plain',x-1.22,x+1.22,1.1,1.25,z-4.02,z+4.02,'#222',false);for(let i=0;i<6;i++)box('plain',x-1.23,x+1.23,1.7,2.45,z-3.6+i*1.22,z-2.6+i*1.22,'#24323c',false);box('plain',x-1,x+1,1.6,2.6,z-4.03,z-3.9,'#24323c',false);for(const dz of [-2.6,2.6])for(const s of [-1,1]){const g=new THREE.CylinderGeometry(.5,.5,.3,18);g.rotateZ(Math.PI/2);g.translate(x+s*1.08,.5,z+dz);put('plain',g,'#1a1a1a')}plane(id,x+1.24,1.45,-z,4,.4,SM(sg('SCHOOL BUS',80,1024,100,'#ffc21a')),Math.PI/2)}
// town across the road, far houses
for(let i=0;i<70;i++){const x=-R(86,190),z=R(-190,220),w=R(6,12),h=R(3,10),d=R(6,12);box('plaster',x,x+w,0,h,z,z+d,pick(['#e8c9a0','#d9b48f','#c7d3cf','#e6d8c4','#b98f78','#cfa27e','#a9c0c9']),false);box('plain',x+w-.02,x+w+.05,.1,2.2,z+d*.4,z+d*.4+1.2,'#4a3424',false);if(h>5)for(const q of [.15,.6])box('plain',x+w-.02,x+w+.05,h-2.4,h-1.2,z+d*q,z+d*q+1.4,'#2d3a44',false)}
for(let i=0;i<14;i++){const x=R(90,240),z=R(-160,200),w=R(8,16);box('plaster',x,x+w,0,R(3,6),z,z+R(6,10),'#dccbb2',false)}
// ---------- merge
for(const m in bat){const g=mergeGeometries(bat[m]);const me=new THREE.Mesh(g,mats[m]);me.receiveShadow=true;me.castShadow=!['glass','sand','paver','soil','must','road','glow'].includes(m);if(m=='glass'){me.renderOrder=2}scene.add(me)}
// fans
{const parts=[new THREE.CylinderGeometry(.13,.16,.14,12)];for(let i=0;i<3;i++){const b=new THREE.BoxGeometry(.75,.015,.16);b.translate(.48,0,0);b.rotateY(i*Math.PI*2/3);parts.push(b)}const g=mergeGeometries(parts.map(q=>q.toNonIndexed()));const im=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:'#efe7d6',roughness:.5}),fans.length);im.frustumCulled=false;scene.add(im);const m=new THREE.Matrix4();W.fan=t=>{for(let i=0;i<fans.length;i++){m.makeRotationY(t*9+i);m.setPosition(...fans[i]);im.setMatrixAt(i,m)}im.instanceMatrix.needsUpdate=true}}
// ---------- trees
const swayV=`vec4 wp0=instanceMatrix*vec4(position,1.);float sw=max(0.,position.y-1.5)*.02;transformed.x+=sin(uT*1.4+wp0.x*.3+position.y)*sw+sin(uT*5.+position.x*4.+wp0.z)*.02;transformed.z+=cos(uT*1.1+wp0.z*.3)*sw;`;
const leafy=(m)=>{m.onBeforeCompile=s=>{s.uniforms.uT=wind;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+swayV)};return m};
const TP=[];const tr=(x,z,s=1)=>{TP.push([x,z,s]);cyl(null0,x,0,1,z,.25,.25,0,0)};const null0='plain';
const spotsT=[];for(let x=-54;x<62;x+=8.5){spotsT.push([x,65+R(-1,1)]);if(x>40||x<-52)spotsT.push([x,-33])}for(let z=-28;z<64;z+=9)spotsT.push([61.5,z]);for(let z=26;z<66;z+=9)spotsT.push([-37,z]);for(const p of [[-20,5],[-8,6],[24,5],[36,4],[-30,3],[40,36],[41,58],[-50,-4],[-52,6],[-55,-20],[42,-8],[50,-14],[56,-24]])spotsT.push(p);
spotsT.forEach(([x,z])=>{TP.push([x,z,R(.8,1.25)]);col(x-.28,x+.28,0,3,z-.28,z+.28)});for(let i=0;i<150;i++){const a=R(6.28),d=R(95,230),x=Math.cos(a)*d,z=16+Math.sin(a)*d;if(x<-60&&x>-84)continue;TP.push([x,z,R(.9,1.7)])}
[['#3f7a2a','#5f9a38','#2f6420','#7db34a'],['#2e5f28','#4b8a3a','#6aa04a','#23501f'],['#6f9a34','#8fb848','#4f7a26','#a9c95e']].forEach((cols,k)=>{const lt=leafTex(cols),cards=[];const cy=[4.6,5,4.2][k];for(let i=0;i<64;i++){const th=R(6.28),ph=Math.acos(R(-1,1)),r=Math.cbrt(R(.25,1))*[2.5,2.1,2.7][k],px=Math.sin(ph)*Math.cos(th)*r,py=Math.cos(ph)*r*[.75,1.15,.62][k],pz=Math.sin(ph)*Math.sin(th)*r;const g=new THREE.PlaneGeometry(1.9,1.9);g.rotateX(R(-1,1));g.rotateY(R(6.28));g.translate(px,cy+py,pz);const p=g.attributes.position,n=g.attributes.normal;for(let j=0;j<4;j++){const v=new THREE.Vector3(p.getX(j),(p.getY(j)-cy)*1.2+.9,p.getZ(j)).normalize();n.setXYZ(j,v.x,v.y,v.z)}cards.push(g)}
 const lg=mergeGeometries(cards),tp=[new THREE.CylinderGeometry(.13,.26,cy,8)];tp[0].translate(0,cy/2,0);for(let i=0;i<4;i++){const b=new THREE.CylinderGeometry(.04,.1,2.2,6);b.translate(0,1.1,0);b.rotateZ(.75);b.rotateY(i*1.6+k);b.translate(0,cy-1.6,0);tp.push(b)}const tg=mergeGeometries(tp);
 const L=TP.filter((_,i)=>i%3==k),lm=leafy(new THREE.MeshStandardMaterial({map:lt,alphaTest:.5,side:2,roughness:.85})),im=new THREE.InstancedMesh(lg,lm,L.length),tm=new THREE.InstancedMesh(tg,new THREE.MeshStandardMaterial({color:'#6b4a30',roughness:1}),L.length),m=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0);
 im.customDepthMaterial=leafy(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:lt,alphaTest:.5,side:2}));
 L.forEach((t,i)=>{q.setFromAxisAngle(up,R(6.28));m.compose(new THREE.Vector3(t[0],0,t[1]),q,new THREE.Vector3(t[2],t[2]*R(.9,1.2),t[2]));im.setMatrixAt(i,m);tm.setMatrixAt(i,m);im.setColorAt(i,new THREE.Color().setHSL(.25,.3,R(.75,1)))});im.castShadow=tm.castShadow=true;im.receiveShadow=true;im.frustumCulled=tm.frustumCulled=false;scene.add(im,tm)});
// ---------- grass that follows the player
{const S=256,ext=80;const mask=cv(S,S,g=>{const r=(x0,x1,z0,z1,v)=>{g.fillStyle=`rgb(${v},${v},${v})`;const k=S/(2*ext);g.fillRect((x0+62)*k,(z0+50)*k,(x1-x0)*k,(z1-z0)*k)};g.fillStyle='#000';g.fillRect(0,0,S,S);r(-24,38,10,63,70);r(-57,63,63,67.5,190);r(39,63,33,67,95);r(38,43,2,33,110);r(60.5,63.5,-35,67,190);r(-57,-49,-35,12,170);r(-49,63,-35.5,-31.2,190);r(-40,-36,24,64,150);r(-57.5,-55,24,64,160);r(3.6,7.4,19.5,42.5,0);r(45,50.5,39,48,0);r(50,58,42,48,40)});
const mt=tx(mask,0,false);mt.flipY=false;const N=Q.grass,A=Q.grassArea;const g=new THREE.InstancedBufferGeometry();const pos=[],idx=[],hv=[];for(let b=0;b<5;b++){const a=b*2.4,ox=Math.cos(a)*.09*(b%3),oz=Math.sin(a)*.09*(b%3),dx=Math.cos(a+1)*.016,dz=Math.sin(a+1)*.016,lean=.25+.1*(b%2),o=pos.length/3;for(let s=0;s<3;s++){const t=s/3,w=1-t*.7;for(const e of [-1,1])pos.push(ox+dx*e*w+Math.cos(a)*lean*t*t,t,oz+dz*e*w+Math.sin(a)*lean*t*t)}pos.push(ox+Math.cos(a)*lean,1,oz+Math.sin(a)*lean);for(let s=0;s<2;s++){const i=o+s*2;idx.push(i,i+1,i+2,i+1,i+3,i+2)}idx.push(o+4,o+5,o+6)}
g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((_,i)=>i%3==1?1:0),3));g.setIndex(idx);const off=new Float32Array(N*4);for(let i=0;i<N;i++)off.set([R(A),R(A),R(),R()],i*4);g.setAttribute('off',new THREE.InstancedBufferAttribute(off,4));g.instanceCount=N;
const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.75,side:2});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:wind,uP:pp,uM:{value:mt},uA:{value:A}});s.vertexShader='attribute vec4 off;uniform float uT,uA;uniform vec3 uP;uniform sampler2D uM;varying vec3 vG;\n'+s.vertexShader.replace('#include <begin_vertex>',`
 vec2 c=mod(off.xy-uP.xz,uA)-uA*.5+uP.xz;float h=texture2D(uM,(c+vec2(62.,50.))/160.).r*255./100.*.135;h*=.6+off.z*.8;float d=distance(c,uP.xz);h*=smoothstep(uA*.5,uA*.38,d);if(h<.03)h=0.;
 float a=off.w*6.283;mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));vec3 transformed=vec3(position.x,position.y*h,position.z);transformed.xz=r*transformed.xz*(h>0.?.42+h*1.3:0.);
 float g1=sin(c.x*.22+c.y*.13-uT*1.7),g2=sin(c.x*1.3+uT*3.+off.z*6.);float k=position.y*position.y*h;transformed.x+=(g1*.45+g2*.12+.25)*k;transformed.z+=(g1*.2+g2*.1)*k;
 vec2 aw=c-uP.xz;float pd=length(aw);float ps=smoothstep(.75,.1,pd)*step(uP.y,.4);transformed.xz+=normalize(aw+.001)*ps*k*1.6;transformed.y*=1.-ps*.6;transformed.xz+=c;
 float fl=step(.965,off.z)*step(.7,position.y);vec3 base=mix(vec3(.13,.24,.05),vec3(.36,.52,.13),position.y);base=mix(base,vec3(.55,.56,.2),off.w*.35*position.y);vG=mix(base,off.w>.5?vec3(1.,.95,.8):vec3(1.,.75,.05),fl);`);
 s.fragmentShader='varying vec3 vG;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=vG;').replace('#include <normal_fragment_begin>','vec3 normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);vec3 nonPerturbedNormal=normal;')};
const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.receiveShadow=true;scene.add(me);W.grass=me}
// ---------- sky dome
const sky=new THREE.Mesh(new THREE.SphereGeometry(700,32,20),new THREE.ShaderMaterial({side:1,depthWrite:false,fog:false,uniforms:{uT:wind,uS:{value:new THREE.Vector3(.4,.6,.5)},uW:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform float uT,uW;uniform vec3 uS;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p*=2.1;a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(vec3(.66,.84,.96),vec3(.10,.36,.80),pow(y,.5));c=mix(c,mix(vec3(1.,.80,.55),vec3(.42,.52,.75),pow(y,.6)),uW);float s=max(dot(v,normalize(uS)),0.);c+=vec3(1.,.82,.5)*(pow(s,6.)*.18+pow(s,60.)*.35+pow(s,1500.)*6.);
if(v.y>.02){vec2 q=v.xz/(v.y+.12)*1.4+uT*.01;float k=smoothstep(.53,.85,fb(q));c=mix(c,vec3(1.,.98,.95)*(.85+.35*s),k*smoothstep(.02,.2,v.y)*.85);}
float a=atan(v.x,-v.z);float hl=.035+.03*fb(vec2(a*6.,3.))+.02*n(vec2(a*22.,1.));if(v.z<.2&&v.y<hl)c=mix(c,vec3(.50,.60,.68),.6*smoothstep(.2,-.3,v.z));gl_FragColor=vec4(pow(c,vec3(2.1))*1.45,1.);}`}));sky.frustumCulled=false;scene.add(sky);W.sky=sky;
// ---------- outdoor navigation
const out=[[0,-11,'porch'],[0,-15.5],[-15,-10],[-31.5,-10],[-31.5,2],[-31.5,7],[-31.5,17],[-45,17],[-55,17,'gate'],[-15,0],[0,0,'court'],[17,-9],[18,0],[33,-9],[40,-14],[40,-19.75],[42,0],[-28,24],[-28,36],[-28,50],[-38.5,17],[-39,29,'hall'],[-44,29],[-44,45],[-44,57],[-15,16],[0,14],[12,14],[25,14],[37,14],[-12,28],[-12,46],[0,30],[0,50],[14,30],[14,48],[28,28],[28,48],[-4,60],[20,60],[41,30.8],[43,16],[52,16,'bb'],[42,36],[49,37],[44,50,'play'],[54,50],[50,60],[-36.75,14],[36.5,-19.75]].map(([x,z,t])=>node(x,0,z,t));
W.rayHit=(ax,ay,az,bx,by,bz,skip)=>{let best=1;const dx=bx-ax,dy=by-ay,dz=bz-az;for(const c of colliders){if(skip&&c.net)continue;let t0=0,t1=best;let a=(c.x0-ax)/dx,b=(c.x1-ax)/dx;if(Math.abs(dx)<1e-6){if(ax<c.x0||ax>c.x1)continue}else{if(a>b)[a,b]=[b,a];if(a>t0)t0=a;if(b<t1)t1=b;if(t0>t1)continue}
 a=(c.y0-ay)/dy;b=(c.y1-ay)/dy;if(Math.abs(dy)<1e-6){if(ay<c.y0||ay>c.y1)continue}else{if(a>b)[a,b]=[b,a];if(a>t0)t0=a;if(b<t1)t1=b;if(t0>t1)continue}
 a=(c.z0-az)/dz;b=(c.z1-az)/dz;if(Math.abs(dz)<1e-6){if(az<c.z0||az>c.z1)continue}else{if(a>b)[a,b]=[b,a];if(a>t0)t0=a;if(b<t1)t1=b;if(t0>t1)continue}
 if(t0<best)best=t0}return best};
const clear=(a,b,off=.32)=>{const l=Math.hypot(b.x-a.x,b.z-a.z)||1,ox=-(b.z-a.z)/l*off,oz=(b.x-a.x)/l*off;return[-1,1].every(s=>W.rayHit(a.x+ox*s,.65,a.z+oz*s,b.x+ox*s,.65,b.z+oz*s)>=1)};W.clear=clear;
const ground=[...out,corr.m0[3].n,corr.w0[1].n,corr.w0[0].n,corr.m0[6].n];for(let i=0;i<ground.length;i++)for(let j=i+1;j<ground.length;j++){const a=ground[i],b=ground[j];if(i>=out.length)continue;if(Math.hypot(a.x-b.x,a.z-b.z)<26&&clear(a,b)&&!a.l.includes(b))link(a,b)}
W.out=out;
// ---------- queries
const G=4,grid=new Map();colliders.forEach(c=>{if(c.x0<-90||c.x1>90)return;for(let x=Math.floor((c.x0-.5)/G);x<=Math.floor((c.x1+.5)/G);x++)for(let z=Math.floor((c.z0-.5)/G);z<=Math.floor((c.z1+.5)/G);z++){const k=x*1000+z;grid.has(k)?grid.get(k).push(c):grid.set(k,[c])}});
W.near=(x,z)=>grid.get(Math.floor(x/G)*1000+Math.floor(z/G))||[];
W.groundAt=(x,z,y)=>{let b=0;for(const s of surfaces){if(x<s.x0||x>s.x1||z<s.z0||z>s.z1)continue;const h=s.ramp?s.ya+(s.yb-s.ya)*clamp((z-s.za)/(s.zb-s.za),0,1):s.y;if(h<=y+.6&&h>b)b=h}return b};
W.collide=(p,r,h=1.1)=>{for(let k=0;k<2;k++)for(const c of W.near(p.x,p.z)){if(c.y0>p.y+h||c.y1<p.y+.45)continue;const qx=clamp(p.x,c.x0,c.x1),qz=clamp(p.z,c.z0,c.z1),dx=p.x-qx,dz=p.z-qz,d=dx*dx+dz*dz;if(d>=r*r)continue;if(d>1e-8){const l=Math.sqrt(d);p.x=qx+dx/l*r;p.z=qz+dz/l*r}else{const m=[p.x-c.x0,c.x1-p.x,p.z-c.z0,c.z1-p.z],i=m.indexOf(Math.min(...m));if(i==0)p.x=c.x0-r;if(i==1)p.x=c.x1+r;if(i==2)p.z=c.z0-r;if(i==3)p.z=c.z1+r}}};
W.roomAt=p=>rooms.find(r=>p.x>r.x0&&p.x<r.x1&&p.z>r.z0&&p.z<r.z1&&Math.abs(p.y-r.y)<1.5);
W.room=i=>rooms.find(r=>r.id==i);
W.nearest=(p,room)=>{if(room)return room.inN;if(p.y===undefined)p={x:p.x,y:0,z:p.z};let b,bd=1e9;for(const n of nodes){const dy=Math.abs(n.y-p.y);let d=Math.hypot(n.x-p.x,n.z-p.z)+dy*12;if(d<bd-6||(d<bd&&true)){if(p.y<1&&n.y<1&&d>1.5&&!clear(p,n,.1))d+=30;if(d<bd){bd=d;b=n}}}return b};
W.path=(from,to,rFrom,rTo)=>{const s=W.nearest(from,rFrom),e=W.nearest(to,rTo);const dist=new Map([[s,0]]),prev=new Map(),open=[s];while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(dist.get(open[i])<dist.get(open[bi]))bi=i;const n=open.splice(bi,1)[0];if(n===e)break;for(const m of n.l){const d=dist.get(n)+Math.hypot(m.x-n.x,m.y-n.y,m.z-n.z);if(d<(dist.get(m)??1e9)){dist.set(m,d);prev.set(m,n);if(!open.includes(m))open.push(m)}}}const o=[];let n=e;if(s!==e&&!prev.has(e))return[e];while(n){o.unshift(n);n=prev.get(n)}return o.map(q=>({x:q.x,y:q.y,z:q.z}))};
rooms.forEach(r=>rects.push({x0:r.x0,x1:r.x1,z0:r.z0,z1:r.z1,name:r.name,l:r.l,room:r}));
return W}
