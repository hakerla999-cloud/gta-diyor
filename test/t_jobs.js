// a robot that plays every profession from start to pay
window.CLR=[];window.jobTest=async ids=>{const out=[],D0=Date.now.bind(Date);let off=0;Date.now=()=>D0()+off;const sim=async s=>{off+=s*1000;await T.sim(s)};const m0=G.ui.mini,a0=G.ui.ask;G.ui.mini=async()=>({q:1});G.ui.ask=async()=>true;const J=G.jobs,put=(x,z,ry)=>{const V=G.V;V.x=x;V.z=z;V.vx=V.vz=V.r=0;if(ry!=null)V.ry=ry;G.load(x,z);V.y=G.W.ground(x,z,1e9)};
 for(const id of ids){const L=G.lib.JOBS[id],pl=G.lib.PLACES[L[1]].p;if(G.V)G.exitCar(1);G.tp(pl[0],pl[1]);await sim(.3);const c0=G.p.cash+G.p.bank,n0=G.p.jobs[id]?.n||0,log=[];let g=0;await J.start(id);const uni=G.P.H.fit&&JSON.stringify(G.P.H.fit).length;
  while((G.p.jobs[id]?.n||0)===n0&&g++<70&&J.run){const s=J.st;if(!s||J.i>=(J.steps?.length||0)){off+=4000;await T.wait(2100);await sim(.2);continue}const p=J.sp_,nm=(s.act||s.t||['…'])[0];if(log[log.length-1]!==nm)log.push(nm);if(p&&(s.go||s.act)){const car=!!(s.car||s.go&&G.V),r=car?1.15:.3,R=car?3.5:1.1;let ok=false;for(let a=-R;a<=R&&!ok;a+=.3)for(let b=-R;b<=R&&!ok;b+=.3){const y=G.W.ground(p[0]+a,p[1]+b,G.focus.y+2);if(Math.hypot(a,b)<=R&&G.W.clear(p[0]+a,p[1]+b,r,y+.46,y+1.5))ok=true}if(!ok)CLR.push(id+' '+nm+' '+p.map(q=>q.toFixed(1)))}
   if(s.in){if(G.V)G.exitCar(1);G.tp(p[0]+2,p[1]);await sim(.2);G.enterCar(s.in,1);await sim(.4);continue}
   if(s.go){if(s.car&&G.ent!==s.car){if(G.V)G.exitCar(1);G.enterCar(s.car,1)}if(G.V)put(p[0],p[1]);else G.tp(p[0],p[1]);await sim(s.run?6:2);for(let i=0;i<30&&J.wait;i++)await sim(1);continue}
   if(s.act){if(G.V)G.exitCar(1);G.tp(p[0]+.25,p[1]+.25);await sim(.4);const c=J.can();if(!c){log.push('!! нет действия');break}c.f();await sim(.6);for(let i=0;i<8&&J.wait;i++){const b=document.querySelector('.win [data-a="p:0"]');if(!b)break;b.click();await T.wait(120);await sim(.2)}
    if(id==='ypx'&&J.wait)await sim(34);
    if(id==='news'&&J.wait){for(let i=0;i<6&&J.wait;i++){const e=J.h.find(h=>!h.keep);G.camYaw=Math.atan2(e.x-G.P.x,e.z-G.P.z);G.camPitch=.02;await sim(.2);G.phone.snap();await sim(.3)}}
    for(let i=0;i<12&&J.wait;i++)await sim(1);continue}
   if(J.sp.visible&&G.V){const f=J.sp;put(f.position.x-Math.sin(f.rotation.y)*G.V.c.cz,f.position.z-Math.cos(f.rotation.y)*G.V.c.cz,f.rotation.y);G.V.y=f.position.y;await sim(.3);G.V.setGear('P');await sim(1);continue}
   if(id==='fire'&&!p){G.input.k.add('KeyE');for(let k=0;k<18&&J.st===s;k++){const q=G.extraL[0];G.camYaw=Math.atan2(q.x-G.P.x,q.z-G.P.z)-1.2+2.4*((k*7)%18)/17;await sim(1)}G.input.k.delete('KeyE');continue}
   await sim(2)}
  out.push({id,ok:(G.p.jobs[id]?.n||0)>n0,pay:G.p.cash+G.p.bank-c0,steps:log.length,car:!!J.run?.car,uni:J.run?.uni,log:(G.p.jobs[id]?.n||0)>n0?undefined:log.slice(-6),wait:J.wait});await J.stop(1);await sim(.2)}
 G.ui.mini=m0;G.ui.ask=a0;Date.now=D0;return out};
