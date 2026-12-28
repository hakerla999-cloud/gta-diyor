// helper for screenshots: starts solo play with a rich test profile
window.T={
 wait:ms=>new Promise(r=>setTimeout(r,ms)),
 async start(o={}){const p=JSON.parse(localStorage.getItem('gta.solo')||'null');G.ui.solo();await T.wait(900);for(let i=0;i<4&&G.mode!=='play';i++){document.querySelector('.win [data-a="ok"]')?.click();await T.wait(1500)}while(G.mode!=='play')await T.wait(300);for(let i=0;i<40&&!G.p.pk;i++){document.querySelector('.win [data-a="ok"]')?.click();await T.wait(150)}for(let i=0;i<12;i++){const b=document.querySelector('.win [data-a="gg"]');if(b){b.click();break}await T.wait(100)}for(let i=0;i<60&&(G.story?.on||i<3);i++){document.querySelector('#cine button')?.click();await T.wait(150)}Object.assign(G.p,o.p||{});if(o.cash)G.p.cash=o.cash;G.p.st.seen=1;await T.wait(400);G.ui.closeAll();G.cfg.hints=0;G.ui.$('#hint')?.classList.add('hid');G.hourF=o.h??13;G.wxF=o.wx||'clear';return 1},
 async car(m='lochin',col){G.p.gar=6;const r=await G.act('cbuy',{m,col:col||'#19b5bd'});const c=G.p.cars.find(c=>c.id===r.id);const s=G.roadSpot(G.P.x,G.P.z,5);const e=G.spawnCar(c,s[1],0,s[2],s[3]);T.e=e;return e},
 async drive(g,sec,s=0,b=0){const I=G.input,n=Date.now()+sec*1000;I.gas=g;I.brk=b;I.st=s;while(Date.now()<n)await T.wait(60);I.gas=I.brk=I.st=0},
 // fast simulation without drawing: the same code as in the game, 60 steps a second
 async sim(sec,f){G.lost=1;G.norender=1;const n=Math.round(sec*60);for(let i=0;i<n;i++){if(f&&f(i/60,i)===false)break;G.step(1/60);if(i%40===39)await T.wait(0)}G.norender=0;for(let i=0;i<3;i++)G.step(1/60);return T.pos()},
 async go(sec,g=1,s=0,b=0,f){const I=G.input;I.gas=g;I.brk=b;I.st=s;const r=await T.sim(sec,f);I.gas=I.brk=I.st=0;return r},
 live(){G.lost=0},
 key(c,d=80){const t=document.body;t.dispatchEvent(new KeyboardEvent('keydown',{code:c,key:c,bubbles:true}));return new Promise(r=>setTimeout(()=>{t.dispatchEvent(new KeyboardEvent('keyup',{code:c,key:c,bubbles:true}));r()},d))},
 pos(){const v=G.V||G.P;return[+v.x.toFixed(2),+v.y.toFixed(2),+v.z.toFixed(2),+(v.kmh||0).toFixed(1)]},
 err(){return G.errs||[]}
};
