// Plays the whole story by itself: walks to every marker, fights, drives, hides, shoots, goes to prison and comes out.
window.storyTest=async()=>{const A=G.action,S=G.story,P=G.P,o={ch:[],log:[]};G.lost=1;G.norender=1;const t0=Date.now();let last='',stuck=0;const go=setInterval(()=>{for(let i=0;i<4;i++)G.step(1/60)},16);
 try{while(S.i<8&&Date.now()-t0<540000){await T.wait(250);const txt=(document.querySelector('#obj')?.innerText||'').replace(/\n/g,' | ').slice(0,90);if(txt!==last){last=txt;if(o.log.length<90)o.log.push(S.i+': '+txt)}
  document.querySelector('#cine button')?.click();const d=document.querySelector('#dlg');if(d){d.dispatchEvent(new PointerEvent('pointerdown'));continue}
  const m=document.querySelector('.win .mini');if(m){const z=m.querySelector('.z'),q=m.querySelector('.m'),x=parseFloat(q.style.left),a=parseFloat(z.style.left),w=parseFloat(z.style.width);for(let k=0;k<60;k++){const x=parseFloat(q.style.left);if(x>a&&x<a+w)break;await T.wait(12)}document.querySelector('.win [data-a="tap"]')?.click();continue}
  if(o.ch.length<S.i)o.ch.push([S.i,Math.round((Date.now()-t0)/1000)]);
  if(G.p.jail&&P.layer){const w=G.build.A?.[0];if(!document.querySelector('.win')&&S.on&&A.story8&&G.p.jail&&!d){if(!window.jw||Date.now()-jw>4200){window.jw=Date.now();w.go()}}if(G.p.jail&&G.p.jail.t>Date.now()+3000&&window.jw&&(window.jn=(window.jn||0)+1)>120)G.p.jail.t=Date.now();continue}
  if(!S.on){const p=S.at();if(Math.hypot(P.x-p[0],P.z-p[1])>2)G.tp(p[0]+1,p[1]+1);continue}
  if(A.rng){for(const t of A.tg)if(t.up)A.onTg(t);continue}
  if(A.train){const c=A.e.find(a=>a.kind==='train');if(c&&Math.hypot(c.x-P.x,c.z-P.z)>1.3)G.tp(c.x+1,c.z);A.cd=0;A.atk(1);A.atk(0);continue}
  const foes=A.e.filter(a=>(a.kind==='thug'||a.kind==='boss')&&a.hp>0&&a.st==='fight');if(foes.length){A.hp=100;A.hurt(foes[0],40,P,'fist');continue}
  const id=A.e.filter(a=>a.kind==='thug'&&a.hp>0);if(id.length&&A.lawless){G.tp(id[0].x+2,id[0].z);continue}
  if(A.star){if(S.i===3){A.calm()}continue}
  if(S.car&&!G.V){if(!P.busy)G.enterCar(S.car);continue}
  if(/Прыгни/.test(txt)){G.input.k.add('Space');await T.wait(120);G.input.k.delete('Space');continue}
  const k=G.jobs.mk;if(k.visible){const f=G.V||P;if(Math.hypot(k.position.x-f.x,k.position.z-f.z)>1)G.tp(k.position.x,k.position.z)}
 }}finally{clearInterval(go);G.norender=0}
 o.i=S.i;o.sec=Math.round((Date.now()-t0)/1000);o.guns=G.p.guns;o.jail=G.p.jail;o.left=A.e.length;S.swap();o.hero=G.hero;S.swap();return o};1

/* бой, розыск, арест, тюрьма */
window.fightTest=async()=>{const A=G.action,P=G.P,o={};G.lost=1;G.norender=1;for(let i=0;i<20&&G.story.on;i++){document.querySelector('#cine button')?.click();await T.sim(.2);await T.wait(80)}A.lawless=1;const a=A.add('thug',P.x+3,P.z,{st:'fight'});const h=A.hp;await T.sim(6);const hit=h>A.hp;for(let i=0;i<30&&a.hp>0;i++){A.cd=0;A.hp=100;A.atk(1);A.atk(0);await T.wait(190);await T.sim(.3)}o.fist=hit&&a.hp<=0;A.drop(()=>1);
 G.p.guns={pistol:48};A.pick('pistol');const b=A.add('thug',P.x+9,P.z,{st:'idle'});b.look=0;G.camYaw=Math.PI/2;G.camPitch=.05;await T.sim(.6);for(let i=0;i<12&&b.hp>0;i++){A.cd=0;A.atk(1);A.atk(0);await T.sim(.35)}o.gun=b.hp<=0&&G.p.guns.pistol<48;o.hp=b.hp;A.drop(()=>1);A.lawless=0;
 A.hp=100;A.setStar(3);o.cops=o.cars=0;await T.sim(40,()=>{A.hp=Math.max(A.hp,60);o.cops=Math.max(o.cops,A.e.length);o.cars=Math.max(o.cars,A.pc.length);return!A.out});for(let i=0;i<60&&!P.layer;i++){await T.wait(200);await T.sim(.1)}o.jail=!!G.p.jail&&P.layer.startsWith('jail');if(G.p.jail){G.p.jail.t=Date.now()-1000;await A.jout();await T.sim(.5)}o.free=!G.p.jail&&!P.layer;
 A.setStar(1);G.tp(-1000,30);await T.sim(14);o.lost=!A.star;A.pick('fist');A.hp=100;const s=G.lib.PLACES.spawn.p;G.tp(s[0],s[1]);G.p.guns={};G.norender=0;return o};1
