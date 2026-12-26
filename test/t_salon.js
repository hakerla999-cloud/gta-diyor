window.PLS={"evs":[418.75,129.25],"dealer":[418.75,-49.25],"pos":{"i":7,"j":5,"k":"POS","x0":365.5,"x1":472,"z0":125.5,"z1":232,"cx":418.75,"cz":178.75,"w":106.5,"d":106.5}};
// Two dealerships: each shows its own cars, you can sit inside, get out and take a test drive.
window.salonTest=async()=>{const o={bad:[]};G.lost=1;G.norender=1;const W=G.W,ok=(n,c)=>{if(!c)o.bad.push(n)};
 for(const[pl,br]of[['evs','ev'],['dealer','gas']]){G.p.pos=null;const p=(await G.net,window.PLS)[pl];if(!p){o.bad.push('place '+pl);continue}
  await G.start(G.p,[p[0],p[1]]);await T.sim(1);const L=W.parked.filter(q=>q.show&&Math.hypot(q.x-p[0],q.z-p[1])<60);ok(pl+' cars '+L.length,L.length===7);
  const q=L[0],n=W.parked.length;G.P.x=q.x+3;G.P.z=q.z+1;G.P.y=W.ground(G.P.x,G.P.z,1.5);await T.sim(.5);
  G.ui.dealer(q.model,br,true);await T.wait(200);const w=document.querySelector('.win,[class*=win]');ok(pl+' sit button',!!document.querySelector('[data-a="sit"]'));
  const names=[...document.querySelectorAll('[data-a^="m:"] b')].map(x=>x.textContent);o[pl]=names;ok(pl+' brand',names.length>2&&names.every(x=>/^DYR/.test(x)===(br==='ev')));
  document.querySelector('[data-a="sit"]')?.click();await T.wait(200);ok(pl+' sat',G.V&&G.ent?.show);
  if(G.V){const x0=G.V.x;G.input.gas=1;await T.sim(2);G.input.gas=0;ok(pl+' stays '+(G.V.x-x0),Math.abs(G.V.x-x0)<.01);if(window.SHOTS&&pl==='evs'){G.norender=0;await PIC('/tmp/v/sit.jpg');G.norender=1}G.exitCar(1);await T.sim(.5)}
  ok(pl+' out',!G.V&&G.P.st==='foot');ok(pl+' car back '+W.parked.length+'/'+n,W.parked.filter(k=>k.show&&k.model===q.model).length>=1);
  G.ui.closeAll?.();await G.jobs.test(L[1].model,'#ffffff',br);await T.sim(1);ok(pl+' test drive',G.ent?.kind==='test');if(G.V){const y=G.V.y;ok(pl+' test y '+y.toFixed(1),Math.abs(y)<1);G.exitCar(1)}G.dropCar('me:test');G.jobs.tst=null}
 G.norender=0;return o};1
