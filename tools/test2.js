// checks for chat closing, sitting and the school-life features; returns a table of results
const w=t=>new Promise(r=>setTimeout(r,t)),R={},E=[],g=__g,$=i=>document.getElementById(i);window.addEventListener('error',e=>E.push(e.message));
const sim=s=>{for(let i=0;i<s*30;i++)g.sim(1/30)},key=c=>{window.dispatchEvent(new KeyboardEvent('keydown',{code:c,bubbles:true}));window.dispatchEvent(new KeyboardEvent('keyup',{code:c,bubbles:true}))},btn=t=>[...document.querySelectorAll('#dlg button,#panel button')].find(b=>b.textContent.includes(t));
const T=async(n,f)=>{try{R[n]=await f()}catch(e){R[n]='ERR '+e.message}};
if(g.mode=='title'){$('go').click();await w(1500)}__hold=1;sim(1);
const k0=g.kids.find(k=>!k.hid);
for(const [n,t] of [['kid',k0],['teacher',g.teachers.find(t=>!t.hid)]]){
 await T('close_button_'+n,()=>{g.talk(t);const a=g.mode;btn('Close').click();return a=='dialog'&&g.mode=='play'&&$('dlg').hidden});
 await T('close_esc_'+n,()=>{g.talk(t);key('Escape');return g.mode=='play'});await T('close_walk_'+n,()=>{g.talk(t);key('KeyW');return g.mode=='play'})}
await T('bye_always',()=>{g.talk(k0);const r=!!btn('Bye');g.endDlg();return r});
await T('sit_from_chat',async()=>{g.setPeriod?.(1);sim(1);g.talk(k0);btn('Sit in class').click();await w(1200);sim(.5);return!!g.P.seat&&g.W.roomAt(g.P)?.id});
await T('sit_every_period',async()=>{const o=[];for(let i=0;i<9;i++){g.stand();g.setPeriod(i);g.P.x=0;g.P.z=10;g.P.y=0;sim(.1);if(g.cur.k=='home')continue;g.goClass();await w(1100);o.push(g.cur.k+':'+(g.P.seat?g.W.roomAt(g.P)?.id:'NO SEAT'))}g.stand();g.setPeriod(1);g.goClass();await w(1100);return o.join(' ')});
await T('seat_free',()=>!g.ALL.some(n=>n.seat===g.P.seat));
await T('stand_btn',()=>{$('bStand').click();return!g.P.seat});
await T('sit_key_same_room',()=>{key('KeyC');return!!g.P.seat});
await T('raise_hand',()=>{sim(25);const q=!!g.L?.q;key('KeyH');sim(2);const r=[g.D.hand,g.mode,q];if(g.mode=='dialog')g.endDlg();return r});
await T('any_seat_prompt',()=>{g.stand();const m=g.W.roomAt(g.P);const s=m.seats.find(q=>g.freeSeat(q));g.P.x=s.ax;g.P.z=s.az;sim(.2);const a=g.act;return a&&(a.l||a.label||Object.keys(a).join())});
await T('homework',async()=>{g.S.hw=[{k:'english',q:[0,1],d:g.S.day}];const k=Object.keys(g.S.hw).length;g.S.hw[0].k=g.teachers.map(t=>t.id).find(i=>{try{g.doHw({k:i,q:[0,1],d:0});return $('panel').querySelector('.op')}catch{return 0}});g.closeP();g.doHw(g.S.hw[0]);for(let i=0;i<2;i++){$('panel').querySelector('.op button').click();await w(1600)}g.closeP();const t=g.teachers.find(t=>t.id==g.S.hw[0].k);const d=g.S.hw[0].done;g.talk(t);btn('homework').click();if(g.mode=='dialog')g.endDlg();return[k,d,g.D.hw]});
await T('monitor',()=>{g.S.conduct=80;g.talk(g.teachers.find(t=>!['cook','guard','nurse'].includes(t.id)));btn('monitor').click();g.endDlg();return g.D.monitor});
await T('lost',()=>{const p=g.lostM.position;g.P.x=p.x;g.P.z=p.z;g.P.y=0;g.stand();sim(.2);const v=g.lostM.visible;g.interact();const h=g.D.has;g.talk(g.owner());btn('I found').click();if(g.mode=='dialog')g.endDlg();return[v,h,g.D.lost]});
await T('birthday',()=>{g.talk(g.bday());btn('Happy birthday').click();if(g.mode=='dialog')g.endDlg();return g.D.bday});
await T('litter',()=>{let n=0;for(const m of g.litM){g.P.x=m.position.x+.2;g.P.z=m.position.z;g.P.y=0;sim(.1);g.interact();if(!m.visible)n++;if(g.mode!='play'){g.endDlg();}}return[n,g.D.lit]});
await T('life_panel',()=>{key('KeyL');const r=$('panel').innerText.length;g.closeP();return r});
await T('recess_catch',()=>{for(let i=0;i<14&&g.cur.k!='recess';i++){g.setPeriod(i);sim(.1)}sim(25);const n=g.kids.find(k=>!k.hid&&!k.stun);g.P.x=5;g.P.z=30;g.P.y=0;g.talk(n);btn('Play catch').click();let i=0;while(g.tag&&i++<900){const q=g.tag.n;if(i>60){g.P.x=q.x+.3;g.P.z=q.z}g.sim(1/30)}return[g.cur.k,g.D.catch]});
await T('race',()=>{g.P.x=-19;g.P.z=51;g.P.y=0;sim(.2);const s=g.act;g.interact();if(!g.race)return['no race',s&&s.l];g.P.yaw=-Math.PI/2;g.K.KeyW=1;g.K.ShiftLeft=1;let i=0;while(g.race&&i++<900)g.sim(1/30);g.K.KeyW=0;g.K.ShiftLeft=0;return[g.D.race,g.S.hp.map(Math.round)]});
await T('speed',()=>{g.stand();g.P.x=-10;g.P.z=30;g.P.y=0;g.K.KeyW=1;sim(.3);const a=Math.hypot(g.P.vx,g.P.vz);g.K.KeyW=0;sim(.3);return[a.toFixed(2),Math.hypot(g.P.vx,g.P.vz).toFixed(2)]});
R.errors=E;R
