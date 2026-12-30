import * as THREE from 'three';
export const R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
export const pick=a=>a[Math.random()*a.length|0];
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const damp=(a,b,l,dt)=>a+(b-a)*(1-Math.exp(-l*dt));
export const angd=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
export function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
export function tx(c,rep=0,srgb=true){const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep)}t.anisotropy=8;return t}
function speck(g,w,h,n,cols,s0,s1,al=.3){for(let i=0;i<n;i++){g.globalAlpha=R(al);g.fillStyle=pick(cols);const s=R(s0,s1);g.fillRect(R(w),R(h),s,s)}g.globalAlpha=1}
function normalFrom(c,k){const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;return cv(w,h,g=>{const o=g.createImageData(w,h);const H=(x,y)=>{const i=(((y+h)%h)*w+(x+w)%w)*4;return(d[i]+d[i+1]+d[i+2])/765};
for(let y=0;y<h;y++)for(let x=0;x<w;x++){let nx=(H(x-1,y)-H(x+1,y))*k,ny=(H(x,y+1)-H(x,y-1))*k;const l=Math.hypot(nx,ny,1),i=(y*w+x)*4;o.data[i]=(nx/l*.5+.5)*255;o.data[i+1]=(ny/l*.5+.5)*255;o.data[i+2]=(1/l*.5+.5)*255;o.data[i+3]=255}g.putImageData(o,0,0)})}
const std=(c,rep,o={},nk=0)=>new THREE.MeshStandardMaterial({map:tx(c,rep),vertexColors:true,roughness:.9,...(nk?{normalMap:tx(normalFrom(c,nk),rep,false)}:{}),...o});
export function materials(){
 const brick=cv(512,512,(g,w,h)=>{g.fillStyle='#a8876f';g.fillRect(0,0,w,h);const bw=64,bh=512/24;for(let r=0;r<24;r++)for(let i=-1;i<9;i++){const l=R(26,40);g.fillStyle=`hsl(${R(6,14)} ${R(48,62)}% ${l}%)`;g.fillRect(i*bw+(r%2?32:0)+1.5,r*bh+1.5,bw-3,bh-3)}speck(g,w,h,5000,['#000','#fff','#4a1c10'],1,3,.13)});
 const plaster=cv(256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);speck(g,w,h,2600,['#d9d0c0','#fff','#b5ab9a'],1,5,.06)});
 const terra=cv(512,512,(g,w,h)=>{g.fillStyle='#d9d0c0';g.fillRect(0,0,w,h);speck(g,w,h,9000,['#7a6b5a','#fff','#a8533c','#5c5f66'],1,4,.55);g.strokeStyle='rgba(70,60,50,.55)';g.lineWidth=2;g.strokeRect(0,0,w,h)});
 const sand=cv(512,512,(g,w,h)=>{g.fillStyle='#cdb28a';g.fillRect(0,0,w,h);speck(g,w,h,14000,['#a88a60','#e6d2ae','#8f744f','#b99c70'],1,6,.3)});
 const paver=cv(512,512,(g,w,h)=>{g.fillStyle='#8a6d5c';g.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.fillStyle=(x+y)%2?`hsl(10 45% ${R(38,46)}%)`:`hsl(28 30% ${R(56,64)}%)`;g.fillRect(x*64+2,y*64+2,60,60)}speck(g,w,h,5000,['#000','#fff'],1,4,.1)});
 const soil=cv(512,512,(g,w,h)=>{g.fillStyle='#5f7a35';g.fillRect(0,0,w,h);speck(g,w,h,16000,['#3f5a22','#7d9444','#8a8350','#4d6a2a'],2,9,.35)});
 const must=cv(512,512,(g,w,h)=>{g.fillStyle='#8d9a2e';g.fillRect(0,0,w,h);speck(g,w,h,16000,['#f2cf1d','#ffe04a','#5d7a26','#d9b514'],2,6,.8)});
 const road=cv(256,256,(g,w,h)=>{g.fillStyle='#55555a';g.fillRect(0,0,w,h);speck(g,w,h,9000,['#333','#888','#222'],1,3,.4)});
 const wood=cv(256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<90;i++){g.globalAlpha=R(.05,.22);g.fillStyle=pick(['#6b3f1d','#a8713c','#3f230f']);g.fillRect(0,R(h),w,R(1,4))}g.globalAlpha=1});
 const tin=cv(256,64,(g,w,h)=>{for(let x=0;x<w;x++){g.fillStyle=`hsl(210 8% ${74+18*Math.sin(x/w*Math.PI*16)}%)`;g.fillRect(x,0,1,h)}});
 return{brick:std(brick,.5,{},2.5),plaster:std(plaster,.4),floor:std(terra,.5,{roughness:.45}),sand:std(sand,.18,{},1),paver:std(paver,.25,{},1.5),soil:std(soil,.12),must:std(must,.1),road:std(road,.25),wood:std(wood,.8,{roughness:.6}),tin:std(tin,.5,{roughness:.45,metalness:.35}),
  plain:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.65}),metal:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.7}),
  glow:new THREE.MeshStandardMaterial({vertexColors:true,emissive:0xfff1d0,emissiveIntensity:.9}),
  glass:new THREE.MeshStandardMaterial({color:0xbfe0ee,transparent:true,opacity:.22,roughness:.08,metalness:.2,depthWrite:false})}
}
export function leafTex(cols){return tx(cv(256,256,(g,w,h)=>{for(let i=0;i<150;i++){const a=R(6.28),r=Math.sqrt(R())*104;g.save();g.translate(128+Math.cos(a)*r,128+Math.sin(a)*r);g.rotate(R(6.28));g.fillStyle=pick(cols);g.beginPath();g.ellipse(0,0,R(6,10),R(13,20),0,0,7);g.fill();g.strokeStyle='rgba(20,40,5,.35)';g.beginPath();g.moveTo(0,-14);g.lineTo(0,14);g.stroke();g.restore()}}))}
export const FONT='"Baloo 2","Nirmala UI","Trebuchet MS",sans-serif';
export function posterAtlas(){return cv(2048,1024,g=>{const S=512;const P=(i,bg,f)=>{g.save();g.translate(i%4*S,(i/4|0)*S);g.beginPath();g.rect(0,0,S,S);g.clip();g.fillStyle=bg;g.fillRect(0,0,S,S);g.textAlign='center';f();g.strokeStyle='#5a3a20';g.lineWidth=16;g.strokeRect(0,0,S,S);g.restore()};
 const T=(t,x,y,s,c='#222')=>{g.fillStyle=c;g.font=`bold ${s}px ${FONT}`;g.fillText(t,x,y)};
 P(0,'#fff8e0',()=>{T('A B C',256,80,64,'#c0392b');'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach((c,i)=>T(c,60+i%6*78,160+(i/6|0)*76,56,`hsl(${i*37} 70% 40%)`))});
 P(1,'#eaf6ff',()=>{T('Table of 7',256,80,56,'#1c4e80');for(let i=1;i<=10;i++)T(`7 x ${i} = ${7*i}`,i<6?140:372,150+((i-1)%5)*72,40)});
 P(2,'#0b1030',()=>{T('Solar System',256,70,48,'#ffd76a');g.fillStyle='#ffb52e';g.beginPath();g.arc(0,290,110,0,7);g.fill();['#aaa','#e8b36b','#4a90d9','#d9583b','#d8a878','#e8d08a','#9fe0e0','#4a6ad9'].forEach((c,i)=>{g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=2;g.beginPath();g.arc(0,290,150+i*46,0,7);g.stroke();g.fillStyle=c;g.beginPath();g.arc(145+i*46,290+Math.sin(i*2)*60,[8,12,13,10,26,22,16,16][i],0,7);g.fill()})});
 P(3,'#bfe6ff',()=>{['#e53935','#fb8c00','#fdd835','#43a047','#1e88e5','#3949ab','#8e24aa'].forEach((c,i)=>{g.strokeStyle=c;g.lineWidth=26;g.beginPath();g.arc(256,400,220-i*26,Math.PI,0);g.stroke()});T('VIBGYOR',256,470,60,'#333')});
 P(4,'#f0fff0',()=>{T('स्वर',256,80,64,'#2e7d32');['अ','आ','इ','ई','उ','ऊ','ऋ','ए','ऐ','ओ','औ','अं'].forEach((c,i)=>T(c,80+i%4*118,190+(i/4|0)*110,72,`hsl(${i*50} 65% 38%)`))});
 P(5,'#fff',()=>{T('Be Kind',256,130,92,'#d81b60');T('Say Sorry',256,240,72,'#1e88e5');T('Share Tiffin',256,340,66,'#43a047');T('☺',256,470,120,'#fb8c00')});
 P(6,'#fffbe8',()=>{T('Good Habits',256,76,56,'#8e24aa');['Wash your hands','Drink clean water','Keep class clean','Listen to others','Plant a tree'].forEach((t,i)=>T('✓ '+t,256,165+i*68,40))});
 P(7,'#fff',()=>{g.fillStyle='#ff9933';g.fillRect(50,110,412,90);g.fillStyle='#138808';g.fillRect(50,290,412,90);g.strokeStyle='#000080';g.lineWidth=5;g.beginPath();g.arc(256,245,38,0,7);g.stroke();for(let i=0;i<24;i++){g.beginPath();g.moveTo(256,245);g.lineTo(256+Math.cos(i*Math.PI/12)*38,245+Math.sin(i*Math.PI/12)*38);g.lineWidth=2;g.stroke()}T('Our Flag',256,455,56)});
})}
