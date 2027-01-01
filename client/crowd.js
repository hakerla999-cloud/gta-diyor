// People of the city: they walk the pavements, stroll through malls and parks, chat, shop, eat and work.
import{P,H,N,line,block,nodes,hash}from'../shared/layout.js';
import{makeHuman,randomPerson}from'./human.js';
import{Mass,uniform}from'./mass.js';
const HOMEY=[0,1,3,4,7,10,13];
const wrap=a=>{while(a>Math.PI)a-=6.2832;while(a<-Math.PI)a+=6.2832;return a},R=Math.random;
export class Crowd{
  constructor(G){this.G=G;this.m=new Mass(G);this.w=[];this.s=[];this.g=[];this.k=0;this.R=[62,78,98][G.Q];this.Rs=[60,85,120][G.Q]}
  get max(){const G=this.G,c=G.cfg.ppl;if(G.race)return 0;return Math.round([46,92,150][G.Q]*[.4,1,1.7][c>=0?c:1]*(G.den??1))}
  /* подробный человек со скелетом: пассажиры, пациенты, участники заданий */
  mk(seed,uni,low){const G=this.G,[l,f]=randomPerson(seed),h=makeHuman(l,uni?uniform(uni,f):f,{low:low||G.Q<2,lod:G.Q<1?0:undefined});h.root.traverse(o=>{if(o.isMesh)o.castShadow=G.Q>0});G.scene.add(h.root);return h}
  person(seed,uni,o){const p=this.m.who(seed,uni,o);p.ph=R();p.sd=seed;return p}
  loop(b,u){u=((u%4)+4)%4;const x0=b.x0+2,x1=b.x1-2,z0=b.z0+2,z1=b.z1-2,k=u|0,f=u-k;return k===0?{x:x0+(x1-x0)*f,z:z0,dx:1,dz:0}:k===1?{x:x1,z:z0+(z1-z0)*f,dx:0,dz:1}:k===2?{x:x1-(x1-x0)*f,z:z1,dx:-1,dz:0}:{x:x0,z:z1-(z1-z0)*f,dx:0,dz:-1}}
  spawn(px,pz){const G=this.G,i=Math.floor((px+H)/P)+(R()*3|0)-1,j=Math.floor((pz+H)/P)+(R()*3|0)-1;if(i<0||j<0||i>=N||j>=N)return;const b=block(i,j),u=R()*4,p=this.loop(b,u),d=Math.hypot(p.x-px,p.z-pz);if(d>this.R||this.full&&(d<24||d<46&&G.inView?.(p.x,1,p.z)))return;
    const mk=(o)=>{const w=Object.assign(this.person(R()*1e6|0),{bl:b,u,dir:R()<.5?1:-1,v:1.1+R()*.5,x:p.x,z:p.z,y:.15,ry:R()*6,st:'walk',t:0,off:0},o);w.off=w.off||w.dir*(.35+R()*.5);w.x+=p.dz*w.off;w.z-=p.dx*w.off;this.w.push(w);return w},r=R();
    /* пеший патруль: двое полицейских идут рядом */if(this.w.filter(w=>w.cop&&!w.gh).length<Math.max(2,Math.round(this.max*.07))&&R()<.4){const u=R()<.5?'ypx':'police',c=()=>{const s=R()*1e6|0;return{...this.person(s,u),sd:s+(u==='ypx'?4e6:2e6),cop:u}},a=mk({...c(),v:1.15}),w=mk({...c(),dir:a.dir,v:1.15});w.off=a.off+(a.dir>0?.7:-.7)*(a.off*a.dir>.6?-1:1);w.x=p.x+p.dz*w.off;w.z=p.z-p.dx*w.off;return}
    if(r<.15){/* компания болтает у дороги */const n=R()<.5?2:3,a0=R()*6,q=1.15+R()*.5,ox=p.x-p.dz*q,oz=p.z+p.dx*q;for(let k=0;k<n;k++){const a=a0+k/n*6.283,w=mk({st:'chat',t:25+R()*50,sp:0,say:R()<.6?'talk':'idle'});w.x=ox+Math.sin(a)*.62;w.z=oz+Math.cos(a)*.62;w.ry=w.rt=a+Math.PI}}
    else if(r<.36){const a=mk();const w=mk({dir:a.dir,v:a.v,ph:a.ph+.5});w.off=a.off+(a.dir>0?.62:-.62)*(a.off*a.dir>.6?-1:1)}
    else if(r<.41)mk({v:3.1+R()*.5,jog:1});else if(r<.5)mk({v:1.05+R()*.2,tel:1});else mk()}
  /* толпа держится вокруг игрока */
  update(dt,t){const G=this.G,f=G.focus,px=f.x,pz=f.z,lay=G.P?.layer&&G.build?.LW,W=lay||G.W;this.k++;const out=Math.abs(px)>H+20||Math.abs(pz)>H+20||lay,want=G.calm||f.y<-2||out?0:Math.round(this.max*(G.sky.night>.8?.55:1)*(G.sky.cur.rain>.5?.6:1));
    if(G.share?.f)G.share.people(dt);else{if(this.w.length<want){const n=this.full?1:24;for(let i=0;i<n&&this.w.length<want;i++)this.spawn(px,pz);if(this.w.length>want*.8)this.full=1}if(f.jump)this.full=0;
    const cars=G.obst||[];for(let i=this.w.length-1;i>=0;i--){const w=this.w[i],d=Math.hypot(w.x-px,w.z-pz);if(w.gh||d>this.R+18||this.w.length>want+4&&d>30||want===0){this.w[i]=this.w[this.w.length-1];this.w.pop();continue}this.walk(w,dt,t,cars,G.W)}}
    if(this.k%14===0||lay!==this.lay){this.lay=lay;const y=f.y,up=y<-2,ok=n=>Math.abs(n.x-px)<this.Rs&&Math.abs(n.z-pz)<this.Rs&&(up||n.y<-2?Math.abs(n.y-y)<3.4:Math.abs(n.y-y)<26),L=[];for(const n of W.npcs)if(ok(n)){if(!n.p)this.seat(n);L.push(n.p)}this.s=L;const V=[];for(const q of W.ways||[]){if(Math.abs(q.x-px)>this.Rs+q.r||Math.abs(q.z-pz)>this.Rs+q.r||(up||q.y<-2)&&Math.abs(q.y-y)>3.4)continue;if(!q.ppl)this.fill(q);V.push(...q.ppl)}this.g=V}
    for(const p of this.s)this.stand(p,dt);for(const p of this.g)this.stroll(p,dt)}
  fade(p,dt){if(p.k>0)p.k=Math.max(0,p.k-dt*4.5);if(p.act){p.act.t-=dt;this.m.set(p,p.act.n);if(p.act.t<=0)p.act=null;return true}}
  /* прохожий на тротуаре */
  walk(w,dt,t,cars,W){const G=this.G;let sp=0;w.t-=dt;
    if(w.st!=='dodge')for(const c of cars){const v=Math.hypot(c.vx,c.vz);if(v<2.2)continue;const rx=w.x-c.x,rz=w.z-c.z,f=(rx*c.vx+rz*c.vz)/v,l=(rx*c.vz-rz*c.vx)/v;if(f>-1&&f<c.l+2+v*.55&&Math.abs(l)<c.r+1){w.st='dodge';w.t=.65;const s=l>=0?1:-1;w.dx=c.vz/v*s;w.dz=-c.vx/v*s;G.scare?.(w,c);break}}
    if(w.st==='dodge'){sp=4.6;w.x+=w.dx*sp*dt;w.z+=w.dz*sp*dt;const p={x:w.x,z:w.z};W.push(p,.3,w.y+.4,w.y+1.6);w.x=p.x;w.z=p.z;w.rt=Math.atan2(w.dx,w.dz);if(w.t<=0)w.st='walk'}
    else if(w.st==='chat'){if(w.t<=0){w.st='walk';w.off=w.dir*(.35+R()*.5)}}
    else if(w.st==='talk'){if(w.t<=0)w.st='walk'}
    else if(w.st==='cross'){const dx=w.to.x-w.x,dz=w.to.z-w.z,D=Math.hypot(dx,dz);sp=Math.max(w.v,1.35);if(D<.3){w.st='walk';w.bl=w.nbl;w.u=w.nu}else{w.x+=dx/D*sp*dt;w.z+=dz/D*sp*dt;w.rt=Math.atan2(dx,dz)}}
    else if(w.st==='wait'){if(w.t<=0){const ax=Math.abs(w.to.x-w.x)>3?'x':'z',n=w.n;w.rt=Math.atan2(w.to.x-w.x,w.to.z-w.z);if(!n||!n.tl||W.light(n,ax,t)===2&&((t+n.off)%13)<7)w.st='cross'}}
    else{const p=this.loop(w.bl,w.u),L=106,q=G.P&&!G.V?Math.hypot(G.P.x-w.x,G.P.z-w.z):9,ahead=q<1.1&&((G.P.x-w.x)*p.dx*w.dir+(G.P.z-w.z)*p.dz*w.dir)>0;sp=ahead?0:w.v;const u0=w.u;w.u+=w.dir*sp*dt/L;const k0=Math.floor(u0+(w.dir<0?1e-6:0)),k1=Math.floor(w.u),tx=p.x+p.dz*w.off,tz=p.z-p.dx*w.off,k=Math.min(1,dt*3);w.x+=(tx-w.x)*k+p.dx*w.dir*sp*dt*(1-k);w.z+=(tz-w.z)*k+p.dz*w.dir*sp*dt*(1-k);if(sp)w.rt=Math.atan2(p.dx*w.dir,p.dz*w.dir);if(k0!==k1&&R()<.4)this.cross(w,p)}
    if((this.k+w.s*997|0)%4===0)w.gy=W.ground(w.x,w.z,w.y+.5);if(w.gy!==undefined)w.y+=(w.gy-w.y)*Math.min(1,dt*10);w.ry+=wrap((w.rt??w.ry)-w.ry)*Math.min(1,dt*7);w.nm=sp>2.4?'run':sp>.1?(w.tel?'pwalk':'walk'):w.st==='chat'?w.say:w.tel?'phone':w.st==='talk'?'talk':'idle';w.sp=sp;if(!this.fade(w,dt))this.m.set(w,w.nm,sp)}
  cross(w,p){const b=w.bl,cx=w.x<b.cx?-1:1,cz=w.z<b.cz?-1:1,alongX=R()<.5,ni=b.i+(alongX?cx:0),nj=b.j+(alongX?0:cz);if(ni<0||nj<0||ni>=N||nj>=N)return;const nb=block(ni,nj),to=alongX?{x:cx>0?nb.x0+2:nb.x1-2,z:cz>0?nb.z1-2.2:nb.z0+2.2}:{x:cx>0?nb.x1-2.2:nb.x0+2.2,z:cz>0?nb.z0+2:nb.z1-2},x=line(b.i+(cx>0?1:0)),z=line(b.j+(cz>0?1:0));w.n=nodes.find(n=>n.x===x&&n.z===z);w.to=to;w.nbl=nb;const U=[0,1,2,3].map(k=>[k,this.loop(nb,k+.02)]).concat([0,1,2,3].map(k=>[k+.98,this.loop(nb,k+.98)])).sort((a,c)=>Math.hypot(a[1].x-to.x,a[1].z-to.z)-Math.hypot(c[1].x-to.x,c[1].z-to.z));w.nu=U[0][0];w.st='wait';w.t=.2}
  /* люди на своих местах: продавцы, врачи, гости кафе */
  seat(n){const s=hash(n.x*10|0,n.z*10|0)%99991,p=this.person(s,n.uni,n.home?{ar:HOMEY[s%HOMEY.length]}:undefined);n.p=p;p.n=n;p.x=n.x;p.y=n.y;p.z=n.z;p.ry=n.ry;p.ph=(s%97)/97;p.def=n.an||(n.sit?(n.uni||n.young?'sittype':['siteat','sittalk','sit','siteat'][s%4]):n.uni?['idle','work','idle'][s%3]:['idle','phone','talk','idle'][s%4]);p.nb=!!(n.sit||n.nosh)}
  stand(p,dt){const n=p.n,P=this.G.P;if(!n.sit&&!n.still&&P&&!this.G.V){const dx=P.x-n.x,dz=P.z-n.z,d=dx*dx+dz*dz,a=d<14&&Math.abs(P.y-n.y)<1.5?wrap(Math.atan2(dx,dz)-n.ry):0,to=n.ry+(Math.abs(a)<2?a:0);p.ry+=wrap(to-p.ry)*Math.min(1,dt*4);p.look=d<14}if(!this.fade(p,dt))this.m.set(p,p.look&&(p.def==='work'||p.def==='phone')?'idle':p.def,n.v)}
  /* дорожки внутри торговых центров, парков и базара */
  fill(q){const L=[];let s=0;q.seg=[];const P=q.pts,n=q.loop?P.length:P.length-1;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);q.seg.push([s,l,a,b]);s+=l}q.len=s;const c=this.G.cfg.ppl,m=Math.round(q.n*[.6,1,1.25][this.G.Q]*[.5,1,1.5][c>=0?c:1]);for(let i=0;i<m;i++){const p=this.person(hash(q.x+i*37|0,q.z+i*91|0)%99991);Object.assign(p,{q,u:R()*s,dir:q.one||R()<.5?1:-1,v:.75+R()*.5,t:R()*8,off:(R()-.5)*(q.w||1.4),tel:R()<.12,st:'go',ry:0});p.off+=p.dir*.2;this.step(p,0,1);L.push(p)}q.ppl=L}
  step(p,d,set){const q=p.q;p.u+=d*p.dir;if(q.loop)p.u=(p.u%q.len+q.len)%q.len;else if(p.u<0||p.u>q.len){p.u=Math.max(0,Math.min(q.len,p.u));p.dir*=-1;p.off*=-1}let i=p.i||0;if(!(q.seg[i]&&p.u>=q.seg[i][0]&&p.u<=q.seg[i][0]+q.seg[i][1])){i=q.seg.findIndex(e=>p.u<=e[0]+e[1]);if(i<0)i=q.seg.length-1;if(p.i!==undefined&&i!==p.i)p.node=1;p.i=i}const[s,l,a,b]=q.seg[i],f=l?(p.u-s)/l:0,dx=(b[0]-a[0])/(l||1),dz=(b[1]-a[1])/(l||1),y0=a[2]??q.y,y1=b[2]??q.y;p.esc=Math.abs(y1-y0)>.6;const o=p.esc?p.off*.25:p.off,x=a[0]+(b[0]-a[0])*f+dz*o,z=a[1]+(b[1]-a[1])*f-dx*o;p.y=y0+(y1-y0)*f;const k=set?1:.2;p.x=set?x:p.x+(x-p.x)*k;p.z=set?z:p.z+(z-p.z)*k;p.rt=Math.atan2(dx*p.dir,dz*p.dir);if(set)p.ry=p.rt}
  stroll(p,dt){const P=this.G.P;p.t-=dt;let sp=0;if(p.st==='talk'){if(p.t<=0)p.st='go'}else if(p.st==='stop'){if(p.t<=0){p.st='go';p.t=6+R()*16}}else{const q=P&&!this.G.V&&Math.abs(P.y-p.y)<1.5?Math.hypot(P.x-p.x,P.z-p.z):9,ah=q<1.05&&((P.x-p.x)*Math.sin(p.rt)+(P.z-p.z)*Math.cos(p.rt))>0;sp=ah?0:p.esc?(p.q.one?1.25:.62):p.v;this.step(p,sp*dt);if(!p.esc&&!p.q.one&&(p.t<=0||p.node&&R()<.3)){p.st='stop';p.t=2.5+R()*6;p.rt+=(R()<.5?1:-1)*1.57;p.say=R()<.4?'phone':'idle'}p.node=0}
    p.ry+=wrap(p.rt-p.ry)*Math.min(1,dt*6);if(!this.fade(p,dt))this.m.set(p,sp>.1&&!p.esc?(p.tel?'pwalk':'walk'):p.st==='talk'?'talk':p.st==='stop'?p.say:'idle',sp)}
  *all(){yield*this.w;yield*this.s;yield*this.g}
  /* сквозь людей пройти нельзя: игрок мягко обходит */
  push(p,y){const f=q=>{const dx=p.x-q.x,dz=p.z-q.z;if(dx>.5||dx<-.5||dz>.5||dz<-.5||Math.abs(q.y-y)>1)return;const d=Math.hypot(dx,dz);if(d<.46&&d>.01){p.x+=dx/d*(.46-d);p.z+=dz/d*(.46-d)}};for(const q of this.w)f(q);for(const q of this.s)f(q);for(const q of this.g)f(q)}
  /* с кем можно поговорить */
  near(x,z,y,r){let b=null;for(const q of this.all()){if(q.n&&(q.n.uni||q.n.mute)||Math.abs(q.y-y)>1.4)continue;const d=Math.hypot(q.x-x,q.z-z);if(d<r){r=d;b=q}}return b}
  act(w,n){if(w?.h){w.h.anim.act=n;w.h.anim.actT=0}else if(w)w.act={n,t:{salam:1.75,wave:2.15,clap:2.4,cheer:2.6}[n]||2}}
  draw(T){const m=this.m;m.begin(T);if(!this.lay)for(const p of this.w)m.put(p);for(const p of this.s)m.put(p);for(const p of this.g)m.put(p);for(const p of this.G.action?.e||[])if(!p.hid)m.put(p);m.end()}
  clear(){this.w=[];this.full=0}
}
