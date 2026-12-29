// The city itself: solid colliders, ground, roads and cells that are built around the player.
import{FAR}from'./fardata.js';
import * as THREE from 'three';
import{Batch,merged}from'./geo.js';
import{P,N,H,AV,ST,SW,hw,line,block,rng,hash,nodes,edges,MROAD,WID,PLOTS,METRO}from'../shared/layout.js';
import{postCell}from'./post.js';
import{BLOCK,outer,metro,infill,infillRects}from'./blocks.js';
import{PREF,prefGeo,prefBoxes}from'./prefabs.js';
import{U}from'./tex.js';import{sergFar}from'./serg.js';import{timers,updTimers,camCell}from'./ypx.js';import{NY,nyProtos,nyCell}from'./ny.js';import{portalCell}from'./tunnel.js';
const LK=i=>i===2||i===4||i===6;
const CS=24,kk=(x,z)=>Math.floor(x/CS)*8192+Math.floor(z/CS);
export const DR=[3,5,8];
const FINE=new Set(['metal','mark','matte','pool','gloss','lamp','fabric','sign','glow','wood','twk']),KEEP=new Set(['TVT','STD','UZB','REG','CST','BAZ','HAL']),MN=(M,m)=>{let k=MNS.get(m);if(k===undefined){k=Object.keys(M).find(q=>M[q]===m)||'';MNS.set(m,k)}return k},MNS=new Map();
/* ---------- высота гор ---------- */
const MX0=-1000,MZ0=-1400,MC=5,MW=401,MH=147;let HM=null;
function heights(){
  HM=new Float32Array(MW*MH);const h=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},n=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return(h(i,j)*(1-f)+h(i+1,j)*f)*(1-g)+(h(i,j+1)*(1-f)+h(i+1,j+1)*f)*g};
  for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const x=MX0+i*MC,z=MZ0+j*MC;let a=1,s=0,q=.0052;for(let o=0;o<5;o++){s+=a*(1-Math.abs(n(x*q,z*q)*2-1));a*=.48;q*=2.03}const m=Math.min(1,Math.max(0,(-692-z)/130)),b=m*m*(3-2*m);HM[j*MW+i]=b*(18+Math.pow(s/1.9,2.1)*150)}
  const near=new Float32Array(MW*MH).fill(1e9),hy=new Float32Array(MW*MH);
  for(let k=1;k<MROAD.length;k++){const a=MROAD[k-1],b=MROAD[k],r=34;for(let j=Math.max(0,Math.floor((Math.min(a.z,b.z)-r-MZ0)/MC));j<=Math.min(MH-1,(Math.max(a.z,b.z)+r-MZ0)/MC);j++)for(let i=Math.max(0,Math.floor((Math.min(a.x,b.x)-r-MX0)/MC));i<=Math.min(MW-1,(Math.max(a.x,b.x)+r-MX0)/MC);i++){const x=MX0+i*MC,z=MZ0+j*MC,dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz))),d=Math.hypot(a.x+dx*t-x,a.z+dz*t-z),o=j*MW+i;if(d<near[o]){near[o]=d;hy[o]=a.y+(b.y-a.y)*t}}}
  for(let o=0;o<HM.length;o++){const d=near[o];if(d<34){const w=Math.max(0,Math.min(1,(d-8.500)/24)),s=w*w*(3-2*w);HM[o]=hy[o]+(HM[o]-hy[o])*s}}
  // смотровая площадка
  for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const d=Math.hypot(MX0+i*MC-188,MZ0+j*MC+1083);if(d<34){const w=Math.max(0,Math.min(1,(d-20)/14));HM[j*MW+i]=87.2+(HM[j*MW+i]-87.2)*w}}
}
export function terrain(x,z){if(x>4e3)return 0;if(z<-690&&x>MX0&&x<-MX0&&z>MZ0){const u=(x-MX0)/MC,v=(z-MZ0)/MC,i=Math.min(MW-2,u|0),j=Math.min(MH-2,v|0),a=u-i,b=v-j,o=j*MW+i;return(HM[o]*(1-a)+HM[o+1]*a)*(1-b)+(HM[o+MW]*(1-a)+HM[o+MW+1]*a)*b}if(z>742)return z<800?-(z-742)*.03:-1.74-(z-800)*.07;return 0}
const SOFT=new Set(['shopF','flagU','mark','pool','leaf','palm','fir','water','far','asphalt','grass','sand','dirt','walk','sign']);
/* ---------- мир ---------- */
export class World{
  constructor(scene,M,Q){Object.assign(this,{scene,M,Q});heights();this.col=new Map();this.sf=new Map();this.holes=[];this.cells=new Map();this.doors=[];this.gates=[];this.acts=[];this.npcs=[];this.bots=[];this.ways=[];this.lights=[];this.stops=[];this.parked=[];this.spots=[];this.belts=[];this.movers=[];this.dyn=[];this.tl=[];this.stamp=0;this.RS=[36,50,74][Q];U.rs.value=this.RS;this.protos();nyProtos(this);this.backdrop();this.signals()}
  /* --- столкновения --- */
  addCol(x,z,w,d,ry=0,y0=0,y1=4,o={}){const c={x,z,hw:w/2,hd:d/2,c:Math.cos(ry),s:Math.sin(ry),ry,y0,y1,on:true,q:0,...o};const r=Math.hypot(w,d)/2;c.k=[];for(let a=Math.floor((x-r)/CS);a<=Math.floor((x+r)/CS);a++)for(let b=Math.floor((z-r)/CS);b<=Math.floor((z+r)/CS);b++){const k=a*8192+b;let l=this.col.get(k);if(!l)this.col.set(k,l=[]);l.push(c);c.k.push(k)}return c}
  delCol(c){for(const k of c.k){const l=this.col.get(k),i=l?.indexOf(c);if(i>=0)l.splice(i,1)}}
  addSurf(x,z,w,d,ry,ya,yb=ya,o={}){const c={x,z,hw:w/2,hd:d/2,c:Math.cos(ry),s:Math.sin(ry),ya,yb,...o};const r=Math.hypot(w,d)/2;c.k=[];for(let a=Math.floor((x-r)/CS);a<=Math.floor((x+r)/CS);a++)for(let b=Math.floor((z-r)/CS);b<=Math.floor((z+r)/CS);b++){const k=a*8192+b;let l=this.sf.get(k);if(!l)this.sf.set(k,l=[]);l.push(c);c.k.push(k)}return c}
  delSurf(c){for(const k of c.k){const l=this.sf.get(k),i=l?.indexOf(c);if(i>=0)l.splice(i,1)}}
  base(x,z){if(x>-H-AV-SW&&x<H+AV+SW&&z>-H-AV-SW&&z<H+AV+SW){const i=Math.round((x+H)/P),j=Math.round((z+H)/P),a=Math.abs(x-line(i))<hw(i),b=Math.abs(z-line(j))<hw(j);if(a&&(Math.abs(z)<H+AV||LK(i))||b&&(Math.abs(x)<H+AV||LK(j)))return 0;return .15}return terrain(x,z)}
  /* пол под точкой: самая высокая поверхность не выше y+шаг */
  ground(x,z,y=1e9,step=.5){let b=-99;let hole=false;for(const h of this.holes)if(x>h[0]&&x<h[2]&&z>h[1]&&z<h[3]){hole=true;break}if(!hole){const g=this.base(x,z);if(g<=y+step||y>1e8)b=g;else if(!this.sf.has(kk(x,z)))b=g}
    const l=this.sf.get(kk(x,z));if(l)for(const s of l){const dx=x-s.x,dz=z-s.z,a=dx*s.c-dz*s.s,c=dx*s.s+dz*s.c;if(Math.abs(a)>s.hw||Math.abs(c)>s.hd)continue;const h=s.ya+(s.yb-s.ya)*(c/s.hd*.5+.5);if(h<=y+step&&h>b)b=h}
    return b<-90?(hole?-20:this.base(x,z)):b}
  near(x,z,r,f){this.stamp++;for(let a=Math.floor((x-r)/CS);a<=Math.floor((x+r)/CS);a++)for(let b=Math.floor((z-r)/CS);b<=Math.floor((z+r)/CS);b++){const l=this.col.get(a*8192+b);if(l)for(const c of l)if(c.q!==this.stamp){c.q=this.stamp;if(c.on)f(c)}}}
  /* круг (человек) выталкивается из стен */
  push(p,r,y0,y1,skip){let hit=null;for(let it=0;it<3;it++){let moved=false;this.near(p.x,p.z,r+.5,c=>{if(c.y1<=y0||c.y0>=y1||c===skip)return;const dx=p.x-c.x,dz=p.z-c.z,a=dx*c.c-dz*c.s,b=dx*c.s+dz*c.c,qa=Math.max(-c.hw,Math.min(c.hw,a)),qb=Math.max(-c.hd,Math.min(c.hd,b));let na=a-qa,nb=b-qb,d=Math.hypot(na,nb);if(d>=r)return;let m;if(d<1e-5){const ex=c.hw-Math.abs(a),ez=c.hd-Math.abs(b);if(ex<ez){na=Math.sign(a)||1;nb=0;m=ex+r}else{na=0;nb=Math.sign(b)||1;m=ez+r}}else{na/=d;nb/=d;m=r-d}p.x+=(na*c.c+nb*c.s)*m;p.z+=(-na*c.s+nb*c.c)*m;moved=true;hit=c});if(!moved)break}return hit}
  /* движущаяся лента эскалатора под ногами */
  belt(x,z,y){for(const s of this.belts){const dx=x-s.x,dz=z-s.z,a=dx*s.c-dz*s.s,c=dx*s.s+dz*s.c;if(Math.abs(a)>s.hw||Math.abs(c)>s.hd)continue;if(Math.abs(s.ya+(s.yb-s.ya)*(c/s.hd*.5+.5)-y)<.35)return s}return null}
  move(t,f){for(const m of this.movers){if(Math.abs(m.x-f.x)>60||Math.abs(m.z-f.z)>60)continue;m.f(t)}}
  /* свободен ли круг на этой высоте */
  clear(x,z,r,y0,y1){let ok=true;this.near(x,z,r,c=>{if(!ok||c.y1<=y0||c.y0>=y1)return;const dx=x-c.x,dz=z-c.z,a=Math.max(0,Math.abs(dx*c.c-dz*c.s)-c.hw),b=Math.max(0,Math.abs(dx*c.s+dz*c.c)-c.hd);if(a*a+b*b<r*r)ok=false});return ok}
  /* пересекает ли шаг хоть одну стену: последняя защита, чтобы никто не прошёл насквозь */
  cross(x0,z0,x1,z1,y0,y1){let hit=false;const m=Math.hypot(x1-x0,z1-z0)/2+.1;this.near((x0+x1)/2,(z0+z1)/2,m,c=>{if(hit||c.y1<=y0||c.y0>=y1)return;const f=(x,z)=>[(x-c.x)*c.c-(z-c.z)*c.s,(x-c.x)*c.s+(z-c.z)*c.c],[a0,b0]=f(x0,z0),[a1,b1]=f(x1,z1),w=Math.max(.005,c.hw-.01),d=Math.max(.005,c.hd-.01);if(Math.abs(a0)<w&&Math.abs(b0)<d)return;let t0=0,t1=1;for(const[p,v,h]of[[a0,a1-a0,w],[b0,b1-b0,d]]){if(Math.abs(v)<1e-9){if(Math.abs(p)>h)return;continue}let q=(-h-p)/v,r=(h-p)/v;if(q>r)[q,r]=[r,q];t0=Math.max(t0,q);t1=Math.min(t1,r);if(t0>t1)return}hit=true});return hit}
  /* луч до ближайшей стены (для камеры, датчиков и стройки) */
  ray(o,d,max,f){let best=max;const L=Math.hypot(d.x,d.z),n=Math.max(1,Math.ceil(max*L/CS*2)),seen=++this.stamp;for(let i=0;i<=n;i++){const t=max*i/n;for(const[ex,ez]of[[0,0],[2,0],[-2,0],[0,2],[0,-2]]){const l=this.col.get(kk(o.x+d.x*t+ex,o.z+d.z*t+ez));if(!l)continue;for(const c of l){if(c.q===seen||!c.on)continue;c.q=seen;if(f&&!f(c))continue;const h=rayBox(o,d,c,best);if(h<best){best=h;this.hitC=c}}}}return best}
  /* --- прототипы повторяющихся предметов --- */
  protos(){const M=this.M,r=rng(5),q=this.Q,PR=this.PR={};
    PR.lamp=merged(M,b=>{b.cyl('metal',0,0,0,.11,.07,7.2,8,'#50565c');b.cyl('metal',0,0,0,.2,.16,.5,8,'#3d4246');b.box('metal',0,7.1,.85,.08,.08,1.9,'#50565c');b.box('metal',0,7.06,1.75,.26,.10,.7,'#50565c');b.box('lamp',0,7.02,1.75,.2,.05,.6,'#ffdca0',{bot:1})});
    const blob=(b,x,y,z,s,n)=>{for(let i=0;i<n;i++){const u=r()*6.283,v=Math.acos(r()*1.7-.85),X=Math.sin(v)*Math.cos(u),Y=Math.cos(v),Z=Math.sin(v)*Math.sin(u),c=new THREE.Vector3(x+X*s*.72,y+Y*s*.6,z+Z*s*.72),nrm=new THREE.Vector3(X,Y*.9+.25,Z).normalize(),t=new THREE.Vector3(r()-.5,r()-.5,r()-.5).cross(nrm).normalize(),w=t.clone().cross(nrm),k=s*(.55+r()*.35),p=(a,e)=>[c.x+t.x*a*k+w.x*e*k,c.y+t.y*a*k+w.y*e*k,c.z+t.z*a*k+w.z*e*k],sh=(.55+.45*(Y*.5+.5))*(.8+r()*.35);b.quad('leaf',p(-1,-1),p(1,-1),p(1,1),p(-1,1),'#'+new THREE.Color(sh,sh,sh*.95).getHexString(),[0,0,1,1],[nrm.x,nrm.y,nrm.z])}};
    const nq=[16,30,46][q];for(const[k,h,s]of[['tree',6.2,2.5],['tree2',8.4,3.1]])PR[k]=merged(M,b=>{b.cyl('matte',0,0,0,.24,.13,h-1.5,7,'#5d4a38');b.cyl('matte',.1,h-2.6,0,.1,.04,1.8,5,'#5d4a38',{});blob(b,0,h,0,s,nq);blob(b,.9,h-1,.5,s*.6,nq/3|0);blob(b,-.9,h-.7,-.6,s*.6,nq/3|0)});
    PR.palm=merged(M,b=>{let x=0;for(let i=0;i<7;i++){b.cyl('matte',x,i*1.25,0,.23-i*.012,.205-i*.012,1.32,7,i%2?'#7b6650':'#6c5844');x+=.045*i}for(let i=0;i<19;i++){const a=i/19*6.283*2+r()*.3,el=.75-r()*1.15,L=2.9+r()*.8;let p=[x,8.7,0];for(let k=0;k<4;k++){const e=el-k*.42,s=L/4,n=[p[0]+Math.cos(a)*Math.cos(e)*s,p[1]+Math.sin(e)*s,p[2]+Math.sin(a)*Math.cos(e)*s],w=.75,sx=-Math.sin(a)*w,sz=Math.cos(a)*w,dr=.22;b.quad('palm',[p[0]-sx,p[1]-dr,p[2]-sz],[n[0]-sx,n[1]-dr,n[2]-sz],[n[0],n[1],n[2]],[p[0],p[1],p[2]],'#e6e6d8',[k/4,0,(k+1)/4,.5],[-Math.cos(a)*Math.sin(e)*.5-sx*.3,.85,-Math.sin(a)*Math.sin(e)*.5-sz*.3]);b.quad('palm',[p[0],p[1],p[2]],[n[0],n[1],n[2]],[n[0]+sx,n[1]-dr,n[2]+sz],[p[0]+sx,p[1]-dr,p[2]+sz],'#e6e6d8',[k/4,.5,(k+1)/4,1],[-Math.cos(a)*Math.sin(e)*.5+sx*.3,.85,-Math.sin(a)*Math.sin(e)*.5+sz*.3]);p=n}}});
    PR.fir=merged(M,b=>{b.cyl('matte',0,0,0,.2,.1,2,6,'#4b3a2c');for(let i=0;i<3;i++){const a=i*Math.PI/3,c=Math.cos(a)*2.1,s=Math.sin(a)*2.1;b.quad('fir',[-c,.6,-s],[c,.6,s],[c,8,s],[-c,8,-s],'#dfe6dc',[0,0,1,1],[0,.8,.3])}});
    PR.bush=merged(M,b=>blob(b,0,.45,0,.75,[6,10,14][q]));
    PR.bench=merged(M,b=>{for(const z of[-.15,0,.15])b.box('wood',0,.42,z,1.8,.05,.12,'#c79a6a');for(const y of[.62,.78])b.box('wood',0,y,-.28,1.8,.11,.04,'#c79a6a');for(const x of[-.75,.75]){b.box('metal',x,0,0,.06,.42,.5,'#33373a');b.box('metal',x,.42,-.26,.06,.5,.05,'#33373a')}});
    PR.bin=merged(M,b=>{b.cyl('metal',0,0,0,.25,.28,.8,10,'#3f5c4d');b.cyl('metal',0,.8,0,.3,.3,.06,10,'#2c3a33')});
    PR.cone=merged(M,b=>{b.box('matte',0,0,0,.42,.05,.42,'#e8551c');b.cyl('matte',0,.05,0,.16,.03,.62,10,'#ee5a1e');b.cyl('matte',0,.28,0,.115,.085,.15,10,'#f4f2ec')});
    PR.planter=merged(M,b=>{b.box('concrete',0,0,0,1.5,.5,1.5,'#d8d2c6');blob(b,0,.8,0,.75,[6,10,14][q])});
    PR.bollard=merged(M,b=>{b.cyl('metal',0,0,0,.09,.09,.85,8,'#2f3437');b.cyl('matte',0,.62,0,.093,.093,.12,8,'#f0b429')});
    PR.tl=merged(M,b=>{b.cyl('metal',0,0,0,.12,.09,5.6,8,'#3e4347');b.box('metal',-2.1,5.5,0,4.3,.1,.1,'#3e4347');for(const x of[-4,-.0]){b.box('matte',x,x?4.72:3.1,.0,.36,1.02,.26,'#17191b');b.box('matte',x-.62,(x?5.24:3.62)-.33,0,.68,.66,.2,'#0b0d0e')}b.box('paint',.02,5.62,.12,.2,.2,.42,'#f4f4ef');b.box('matte',.02,5.66,.34,.13,.13,.03,'#0c0f11')});
    PR.hyd=merged(M,b=>{b.cyl('gloss',0,0,0,.13,.12,.6,10,'#c3261f');b.cyl('gloss',0,.6,0,.15,.02,.14,10,'#c3261f');b.box('gloss',0,.36,0,.42,.1,.1,'#c3261f')})
  }
  inst(cell,k,x,y,z,s=1,ry=0){(cell.ins[k]||(cell.ins[k]=[])).push(x,y,z,s,ry)}
  /* --- дальний план и рельеф --- */
  backdrop(){const M=this.M,b=new Batch(M),s=this.scene,E=1500;
    const add=(k,x0,z0,x1,z1,y,c)=>b.flat(k,x0,z0,x1,z1,y,c),C=H+AV+SW;
    for(const[x0,z0,x1,z1]of[[-E,-690,E,-C],[-E,-C,-C,C],[C,-C,E,C],[-E,C,E,742]])for(let x=x0;x<x1;x+=300)for(let z=z0;z<z1;z+=300)add('grass',x,z,Math.min(x+300,x1),Math.min(z+300,z1),-.03,'#fff');
    for(const[a,d]of[[-E,MX0],[-MX0,E]])add('grass',a,-1400,d,-690,-.03,'#fff');
    const st=this.Q?1:2,g=b.g('rock'),ok=b.g('grass');for(let j=0;j<MH-st;j+=st)for(let i=0;i<MW-st;i+=st){const x=MX0+i*MC,z=MZ0+j*MC,q=st*MC,h=(a,c)=>HM[(j+c*st)*MW+i+a*st],n=[h(0,0)-h(1,0),q,h(0,0)-h(0,1)],l=Math.hypot(...n),t=n[1]/l>.86&&h(0,0)<70?ok:g,o=t.p.length/3,sh=t===ok?1:.8+.35*Math.min(1,h(0,0)/120);for(const[a,c]of[[0,1],[1,1],[1,0],[0,0]]){const ii=Math.min(MW-2,Math.max(1,i+a*st)),jj=Math.min(MH-2,Math.max(1,j+c*st)),nx=HM[jj*MW+ii-1]-HM[jj*MW+ii+1],nz=HM[(jj-1)*MW+ii]-HM[(jj+1)*MW+ii],L=Math.hypot(nx,2*MC,nz);t.p.push(x+a*q,h(a,c)-.02,z+c*q);t.n.push(nx/L,2*MC/L,nz/L);t.c.push(sh,sh,sh);const w=t===ok?7:16;t.u.push((x+a*q)/w,(z+c*q)/w)}t.i.push(o,o+1,o+2,o,o+2,o+3)}
    const ms=b.build(s,{shadow:false});for(const m of ms){m.receiveShadow=true;if(m.material===M.rock)m.castShadow=this.Q>1}
    const r=new Batch(M);r.ribbon('asphalt',MROAD.map(p=>({x:p.x,z:p.z,y:p.y})),9,.05);for(const o of[-4.2,4.2])r.ribbon('mark',MROAD,.14,.07,'#e9e7df',o);r.ribbon('mark',MROAD,.14,.07,'#e7b93a',0);
    for(let i=3;i<MROAD.length-3;i+=1){const p=MROAD[i],q=MROAD[i+1],a=Math.atan2(q.x-p.x,q.z-p.z),L=Math.hypot(q.x-p.x,q.z-p.z),my=(p.y+q.y)/2;if(my<5)continue;for(const e of[-1,1]){const x=(p.x+q.x)/2+Math.cos(a)*5.1*e,z=(p.z+q.z)/2-Math.sin(a)*5.1*e;if(Math.hypot(x-188,z+1083)<22)continue;r.box('metal',x,my+.45,z,.08,.32,L+.1,'#b9bdc0',{ry:a});r.box('metal',x,my-.2,z,.1,.7,.1,'#8d9194',{ry:a});this.addCol(x,z,.2,L+.2,a,my-1,my+1.1)}}
    // пляж и море
    for(let x=-900;x<900;x+=150){r.quad('sand',[x,0,742],[x,-1.74,800],[x+150,-1.74,800],[x+150,0,742].slice(),'#fff',[0,0,10,25]);r.quad('sand',[x,-1.74,800],[x,-8.74,900],[x+150,-8.74,900],[x+150,-1.74,800],'#e9dcc0',[0,0,10,25])}
    for(const m of r.build(s,{shadow:false}))m.receiveShadow=true;
    const w=this.sea=new THREE.Mesh(new THREE.PlaneGeometry(6000,2600),M.water.clone());w.material.normalMap=M.water.normalMap.clone();w.material.normalMap.repeat.set(420,180);w.rotation.x=-Math.PI/2;w.position.set(0,-1.02,742+26+1300);w.matrixAutoUpdate=false;w.updateMatrix();s.add(w);
    // далёкие горы и силуэт города
    const d=new Batch({far:M.far}),R=rng(12);for(let i=0;i<46;i++){const a=-Math.PI*1.12+i/45*Math.PI*1.24,rr=2100+R()*700,x=Math.cos(a)*rr,z=Math.sin(a)*rr,hh=170+R()*330;if(z>500)continue;d.cyl('far',x,-20,z,420+R()*260,30,hh,7,i%2?'#6d7a86':'#7a8791')}d.build(s,{shadow:false});
    this.farN=0;this.farM=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),M.far,1500);this.farM.frustumCulled=false;this.farM.count=0;this.far={};s.add(this.farM);this.farAll()
  }
  /* весь город виден сразу: силуэты домов и земля кварталов, пока сам квартал не загружен */
  farAll(){for(const k in FAR)for(const a of FAR[k])this.farBox(k,...a);for(let i=0;i<N;i++)for(let j=0;j<N;j++){const k=i+','+j,x=line(i)+P/2,z=line(j)+P/2;this.farBox(k,x,-.3,z,P,.3,P,0,'#4a4d52');this.farBox(k,x,-.2,z,P-13,.35,P-13,0,['HOU','PLT','PRK','RES','CHL','TVT','SCH'].includes(block(i,j).k)?'#5f7a44':'#8d877c')}
    const C=H+AV;for(let i=-1;i<=N;i++)for(let j=-1;j<=N;j++){if(i>=0&&i<N&&j>=0&&j<N)continue;/* край города: проспект и тротуар по периметру */const x0=Math.max(-C-SW,line(0)+i*P),x1=Math.min(C+SW,line(0)+(i+1)*P),z0=Math.max(-C-SW,line(0)+j*P),z1=Math.min(C+SW,line(0)+(j+1)*P);if(x1-x0>.5&&z1-z0>.5)this.farBox('0r',(x0+x1)/2,-.4,(z0+z1)/2,x1-x0,.34,z1-z0,0,'#5b5d60')}this.known=new Set(Object.keys(this.far))}
  farBox(key,x,y,z,w,h,d,ry,col){if(this.dump){this.dump.push([+x.toFixed(2),+y.toFixed(2),+z.toFixed(2),+w.toFixed(2),+h.toFixed(2),+d.toFixed(2),+ry.toFixed(4),col]);return}if(this.farN>=1500||this.known?.has(key))return;const i=this.farN++,m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),ry),new THREE.Vector3(w,h,d));(this.far[key]||(this.far[key]=[])).push([i,m]);this.farM.setMatrixAt(i,m);this.farM.setColorAt(i,new THREE.Color(col));this.farM.count=this.farN;this.farM.instanceMatrix.needsUpdate=true;this.farM.instanceColor.needsUpdate=true}
  farShow(key,on){sergFar(key,on);const z=new THREE.Matrix4().makeScale(0,0,0);for(const[i,m]of this.far[key]||[])this.farM.setMatrixAt(i,on?m:z);this.farM.instanceMatrix.needsUpdate=true}
  /* --- светофоры: общий такт 26 секунд --- */
  signals(){for(const n of nodes){if(n.k==='s'){if(n.e.length<3&&!n.px)continue;n.tl=1;n.off=hash(n.x|0,n.z|0)%13;for(const l of n.L){/* столб справа перед стоп-линией */const w=l.w+1.1,r=n.r+1.4;this.tl.push({n,ax:n.ax[l.k],e:l.k,x:n.x+l.dx*r+l.dz*w,z:n.z+l.dz*r-l.dx*w,ry:Math.atan2(l.dx,l.dz)})}continue}if(n.k!=='x'&&n.k!=='r')continue;const c=n.e.length;if(c<3)continue;if(n.k==='x'&&n.i%2&&n.j%2)continue;n.tl=1;n.off=(hash(n.x,n.z)%13);const ix=n.k==='x'?hw(n.i):14,jz=n.k==='x'?hw(n.j):14;for(const[ax,sx,sz,ry]of[['z',-1,-1,Math.PI],['z',1,1,0],['x',1,-1,Math.PI/2],['x',-1,1,-Math.PI/2]])this.tl.push({n,ax,x:n.x+sx*(ix+1),z:n.z+sz*(jz+1),ry})}
    const g=new THREE.CircleGeometry(.13,12);this.tlM=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({toneMapped:false}),this.tl.length*6);this.tlM.frustumCulled=false;const d=new THREE.Object3D();this.tl.forEach((t,i)=>{for(let h=0;h<2;h++)for(let k=0;k<3;k++){const lx=h?-4:0,y=(h?4.72:3.1)+.17+(2-k)*.33,c=Math.cos(t.ry),s=Math.sin(t.ry),lz=.14;d.position.set(t.x+lx*c+lz*s,y,t.z-lx*s+lz*c);d.rotation.set(0,t.ry,0);d.updateMatrix();this.tlM.setMatrixAt(i*6+h*3+k,d.matrix);this.tlM.setColorAt(i*6+h*3+k,new THREE.Color(0,0,0))}});this.scene.add(this.tlM);this.tlS=-1;timers(this)}
  /* 0 красный, 1 жёлтый, 2 зелёный */
  light(n,ax,t){if(n.force&&n.force.until>t)return n.force.ax===ax?2:0;const q=((t+n.off)%26+26)%26,a=q<11?2:q<13?1:0,b=q<13?0:q<24?2:1;return ax==='z'?a:b}
  updSignals(t){updTimers(this,t);const s=Math.floor(t*2);if(s===this.tlS)return;this.tlS=s;const c=new THREE.Color(),on=['#ff2a1a','#ffc21a','#25e06a'],of=['#2a0503','#2a2003','#032a10'];this.tl.forEach((q,i)=>{const v=this.light(q.n,q.ax,t);if(v===q.v)return;q.v=v;for(let h=0;h<2;h++)for(let k=0;k<3;k++)this.tlM.setColorAt(i*6+h*3+k,c.set(k===v?on[k]:of[k]))});this.tlM.instanceColor.needsUpdate=true}
  /* --- ячейки --- */
  edgeT(k){return edges[k].t}
  key(x,z){return[Math.floor((x+H)/P),Math.floor((z+H)/P)]}
  build(i,j){const k=i+','+j;let c=this.cells.get(k);if(c)return c;c={i,j,k,ins:{},g:new THREE.Group(),n:new THREE.Group(),s:new THREE.Group(),first:!this.done?.has(k),meshes:[],x:line(i)+P/2,z:line(j)+P/2};(this.done||(this.done=new Set())).add(k);this.cells.set(k,c);c.g.add(c.s);c.bk=i>=0&&i<N&&j>=0&&j<N?block(i,j).k:'';
    const B=new Batch(this.M),I=new Batch(this.M.inside),X=new Ctx(this,c,B,I,rng(hash(i,j)+9));if(c.first){B.rec=[];I.rec=[]}
    if(i>=0&&i<N&&j>=0&&j<N){const b=block(i,j);cityGround(X,b);X.no=infillRects(b.k).map(q=>[q[0]+b.cx,q[1]+b.cz,q[2],q[3]]);(BLOCK[b.k]||BLOCK.RES)(X,b);const no=X.no;X.no=null;infill(X,b);X.no=no}else outer(X,i,j);camCell(X,line(i),line(j));postCell(X,line(i),line(j));nyCell(X,line(i),line(j));portalCell(X,line(i),line(j));
    for(const t of this.tl)if(Math.floor((t.x+H)/P)===i&&Math.floor((t.z+H)/P)===j){X.in('tl',t.x,this.base(t.x,t.z),t.z,1,t.ry);if(NY)X.in('nytl',t.x,this.base(t.x,t.z),t.z,1,t.ry);if(c.first)this.addCol(t.x,t.z,.3,.3,0,0,5)}
    if(c.first){this.solidify(B.rec.concat(I.rec));B.rec=I.rec=null}B.build(c.g);I.build(c.n,{shadow:false});const o=new THREE.Object3D();for(const t in c.ins){const a=c.ins[t],n=a.length/5,p=this.PR[t];for(const m in p){const im=new THREE.InstancedMesh(p[m],this.M[m],n);for(let q=0;q<n;q++){o.position.set(a[q*5],a[q*5+1],a[q*5+2]);o.rotation.set(0,a[q*5+4],0);o.scale.setScalar(a[q*5+3]);o.updateMatrix();im.setMatrixAt(q,o.matrix)}im.castShadow=!['lamp','glass'].includes(m);im.receiveShadow=true;im.computeBoundingSphere();im.matrixAutoUpdate=false;(FINE.has(m)?c.s:c.g).add(im)}}
    /* мелочи квартала отдельно: вдали их не рисуем, дома и земля остаются */for(const m of[...c.g.children])if(m!==c.s&&!m.isMesh)c.s.add(m);if(!KEEP.has(c.bk))for(const m of[...c.g.children])if(m!==c.s&&FINE.has(MN(this.M,m.material)))c.s.add(m);
    this.scene.add(c.g,c.n);c.n.visible=false;this.farShow(k,false);this.onCell?.(c,true);return c}
  /* вещи и люди в комнатах первого этажа: собираются по частям, когда игрок рядом, и убираются, когда он далеко */
  rooms(x,z,ms=3.5,y){const Q=this.Q,RB=[48,66,90][Q],RS=this.RS,L=this.rq||(this.rq=[]);let b=null,bd=RB,left=0;for(const c of this.cells.values()){if(!c.rooms||Math.abs(x-c.x)>P/2+RB*1.8||Math.abs(z-c.z)>P/2+RB*1.8)continue;for(const r of c.rooms){let d=Math.hypot(x-r.x,z-r.z)-r.R;if(r.y!==undefined&&y!==undefined&&Math.abs(y-r.y)>2.6)d+=RB*.62;if(r.on){if(d>RB*1.75)this.dropRoom(r);else r.on.g.visible=d<RS+6}else if(d<RB){left++;if(d<bd){bd=d;b=r}}if(r.cov)r.cov.visible=!(r.on&&r.on.g.visible)}}
    if(!b)return 0;const t=performance.now();do{if(this.stepRoom(b))return left-1}while(performance.now()-t<ms);return left}
  stepRoom(r){let w=r.w;if(!w){const first=!this.done.has(r.k);this.done.add(r.k);const tok={g:new THREE.Group(),ins:{},first,k:r.k},B=new Batch(this.M.inside);if(first)B.rec=[];const X=new Ctx(this,tok,B,B,rng(r.seed));w=r.w={tok,B,first,it:r.fn(X)}}if(w.it?.next&&!w.it.next().done)return false;if(w.first){this.solidify(w.B.rec);w.B.rec=null}w.B.build(w.tok.g,{shadow:false});this.scene.add(w.tok.g);r.on=w.tok;r.w=null;return true}
  dropRoom(r){const t=r.on||r.w?.tok;if(!t)return;t.g.traverse(m=>m.geometry?.dispose());t.g.removeFromParent();for(const l of['acts','npcs','bots','ways','lights'])this[l]=this[l].filter(e=>e.cell!==t);r.on=r.w=null}
  /* всё, что нарисовано на уровне тела, твёрдое: если рядом с предметом человек мог бы пройти насквозь, ставится стена по его размеру */
  solidify(L){const doors=this.doors.map(d=>d.c).filter(c=>c.on);for(const c of doors)c.on=false;const free=(x,z,y,r=.24)=>this.clear(x,z,r,y+.46,y+1.72);let n=0;L.sort((a,b)=>b[3]*b[5]-a[3]*a[5]);for(const[x,y,z,w,h,d,ry,k]of L){const y1=y+h;if(SOFT.has(k)||Math.max(w,d)<.1&&h<.5||Math.max(w,d)<.045)continue;const c=Math.cos(ry),s=Math.sin(ry),nx=Math.min(60,Math.max(1,Math.ceil(w/.6))),nz=Math.min(60,Math.max(1,Math.ceil(d/.6)));let need=false;for(let i=0;i<=nx&&!need;i++)for(let j=0;j<=nz&&!need;j++){if(i&&j&&i<nx&&j<nz)continue;const a=(i/nx-.5)*w*.98,b=(j/nz-.5)*d*.98,u=x+a*c+b*s,v=z-a*s+b*c,g=this.ground(u,v,y1-.62,0);if(g<-50||g>y1-.6||g<y-1.5)continue;if(free(u,v,g,h>2&&Math.max(w,d)>2?.08:.24))need=true}if(need){this.addCol(x,z,Math.max(w,.05),Math.max(d,.05),ry,y,y1,{auto:1});n++}}for(const c of doors)c.on=true;this.autoN=(this.autoN||0)+n}
  drop(c){this.onCell?.(c,false);if(c.rooms)for(const r of c.rooms)this.dropRoom(r);for(const G of[c.g,c.n]){G.traverse(m=>{if(m.isInstancedMesh)m.dispose();else if(m.geometry)m.geometry.dispose()});G.removeFromParent()}for(const l of['doors','gates','acts','npcs','bots','ways','lights','parked','dyn','belts','movers'])this[l]=this[l].filter(e=>{if(e.cell!==c)return true;e.free?.();return false});this.cells.delete(c.k);this.farShow(c.k,true)}
  /* подгружает мир вокруг игрока; возвращает, сколько осталось */
  stream(x,z,n=1,y){const[i,j]=this.key(x,z),R=DR[this.DQ??this.Q],FD=(this.cut?[.95,1.3,1.8]:[1.45,2.4,5])[this.DQ??this.Q]*P,L=[];for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){const d=Math.hypot(a,b);if(d<=R+.3&&!this.cells.has((i+a)+','+(j+b)))L.push([d,i+a,j+b])}L.sort((p,q)=>p[0]-q[0]);for(const q of L.slice(0,n))this.build(q[1],q[2]);for(const c of[...this.cells.values()])if(Math.hypot(c.i-i,c.j-j)>R+1.6)this.drop(c);for(const c of this.cells.values()){const q=Math.hypot(Math.max(0,Math.abs(x-c.x)-P/2),Math.max(0,Math.abs(z-c.z)-P/2));c.s.visible=q<(this.cut>1?P*.45:FD-P/2)}for(const c of this.cells.values())c.n.visible=Math.abs(x-c.x)<P/2+34&&Math.abs(z-c.z)<P/2+34;return Math.max(0,L.length-n)+this.rooms(x,z,n>1?14:[2.5,3.5,4][this.Q],y)}
}
export function rayBox(o,d,c,max){const dx=o.x-c.x,dz=o.z-c.z,a=dx*c.c-dz*c.s,b=dx*c.s+dz*c.c,da=d.x*c.c-d.z*c.s,db=d.x*c.s+d.z*c.c;let t0=0,t1=max;for(const[p,v,h]of[[a,da,c.hw],[b,db,c.hd]]){if(Math.abs(v)<1e-9){if(Math.abs(p)>h)return max;continue}let q=(-h-p)/v,r=(h-p)/v;if(q>r)[q,r]=[r,q];t0=Math.max(t0,q);t1=Math.min(t1,r);if(t0>t1)return max}if(Math.abs(d.y||0)<1e-9){if(o.y<c.y0||o.y>c.y1)return max}else{let q=(c.y0-o.y)/d.y,r=(c.y1-o.y)/d.y;if(q>r)[q,r]=[r,q];t0=Math.max(t0,q);t1=Math.min(t1,r);if(t0>t1)return max}return t0>0?t0:(t1<max&&t0===0?0:max)}
/* инструменты строителя: рисует и сразу ставит твёрдую стену */
export class Ctx{
  constructor(W,cell,B,I,r){Object.assign(this,{W,cell,B,I,r,f:cell.first})}
  out(x,z){for(const q of this.no||[])if(Math.abs(x-q[0])<q[2]&&Math.abs(z-q[1])<q[3])return true}
  in(k,x,y,z,s,ry){if(this.no&&this.out(x,z))return;this.W.inst(this.cell,k,x,y,z,s,ry)}
  col(x,z,w,d,ry,y0,y1,o){if(this.f)return this.W.addCol(x,z,w,d,ry,y0,y1,o)}
  solid(k,x,y,z,w,h,d,c,o={}){this.B.box(k,x,y,z,w,h,d,c,o);this.col(x,z,w,d,o.ry||0,y,y+h,o.co)}
  far(x,y,z,w,h,d,ry,c){if(this.f&&!this.nf)this.W.farBox(this.cell.k,x,y,z,w,h,d,ry,c)}
  act(o){o.cell=this.cell;this.W.acts.push(o);return o}
  npc(o){o.cell=this.cell;this.W.npcs.push(o);return o}
  bot(o){o.cell=this.cell;this.W.bots.push(o);return o}
  /* комната, которую наполняет fn (можно по частям: function*) */
  room(x,z,R,fn,o={}){const c=this.cell,L=c.rooms||(c.rooms=[]);L.push({...o,x,z,R,fn,k:(c.k??'')+':'+L.length,seed:hash(x*10|0,z*10|0)+3})}
  light(x,y,z,c='#ffe2b8',p=14,o={}){this.W.lights.push({x,y,z,c,p,cell:this.cell,...o})}
  tree(k,x,z,s=1,y){if(this.no&&this.out(x,z)){this.r();this.r();return}this.in(k,x,y??this.W.base(x,z),z,s*(.85+this.r()*.35),this.r()*6.3);this.col(x,z,.5,.5,0,0,4)}
  lamp(x,z,ry){const y=this.W.base(x,z);this.in('lamp',x,y,z,1,ry);if(NY)this.in('nylamp',x,y,z,1,ry);this.col(x,z,.25,.25,0,0,7);this.light(x+Math.sin(ry)*1.75,y+4.9,z+Math.cos(ry)*1.75,'#ffd9a0',19,{street:1});this.pool(x+Math.sin(ry)*2,y,z+Math.cos(ry)*2,13)}
  pool(x,y,z,s){this.B.quad('pool',[x-s/2,y+.05,z+s/2],[x+s/2,y+.05,z+s/2],[x+s/2,y+.05,z-s/2],[x-s/2,y+.05,z-s/2])}
  frame(x,z,ry=0,y=0){return new Frame(this,x,z,ry,y)}
}
/* местные координаты здания: перед смотрит на +z */
export class Frame{
  constructor(X,x,z,ry,y=0){Object.assign(this,{X,x,z,ry,y,c:Math.cos(ry),s:Math.sin(ry)});this.T=I=>I;this.n=X.I}
  p(a,b){return[this.x+a*this.c+b*this.s,this.z-a*this.s+b*this.c]}
  b(k,a,y,b,w,h,d,c,o={}){const[x,z]=this.p(a,b);this.X.B.box(k,x,this.y+y,z,w,h,d,c,{...o,ry:this.ry+(o.ry||0)})}
  s_(k,a,y,b,w,h,d,c,o={}){this.b(k,a,y,b,w,h,d,c,o);const[x,z]=this.p(a,b);return this.X.col(x,z,w,d,this.ry+(o.ry||0),this.y+y,this.y+y+h,o.co)}
  /* предмет интерьера: рисуется только вблизи */
  i(k,a,y,b,w,h,d,c,o={}){const[x,z]=this.p(a,b);this.X.I.box(k,x,this.y+y,z,w,h,d,c,{...o,ry:this.ry+(o.ry||0)})}
  is(k,a,y,b,w,h,d,c,o={}){this.i(k,a,y,b,w,h,d,c,o);const[x,z]=this.p(a,b);return this.X.col(x,z,w,d,this.ry+(o.ry||0),this.y+y,this.y+y+h,o.co)}
  col(a,b,w,d,y0,y1,o){const[x,z]=this.p(a,b);return this.X.col(x,z,w,d,this.ry,this.y+y0,this.y+y1,o)}
  surf(a,b,w,d,ya,yb=ya,r=0){const[x,z]=this.p(a,b);if(this.X.f)return this.X.W.addSurf(x,z,w,d,this.ry+r,this.y+ya,this.y+yb)}
  cyl(k,a,y,b,r0,r1,h,seg,c,o={}){const[x,z]=this.p(a,b);(o.in?this.X.I:this.X.B).cyl(k,x,this.y+y,z,r0,r1,h,seg,c,{...o,ry:this.ry+(o.ry||0)})}
  ball(k,a,y,b,rx,ry,rz,c,o={}){const[x,z]=this.p(a,b);(o.in?this.X.I:this.X.B).ball(k,x,this.y+y,z,rx,ry,rz,12,8,c,o)}
  rect(k,a,b,w,d,y,c,o={}){const[x,z]=this.p(a,b);(o.in?this.X.I:this.X.B).rect(k,x,z,w,d,this.y+y,c,this.ry+(o.ry||0))}
  sign(t,a,y,b,w,h,bg,fg,o={}){const[x,z]=this.p(a,b),ry=this.ry+(o.ry||0),c=Math.cos(ry),s=Math.sin(ry),uv=this.X.W.M.signs.uv(t,bg,fg),q=(u,v)=>[x+u*c,this.y+y+v,z-u*s];this.X.B.quad('sign',q(-w/2,0),q(w/2,0),q(w/2,h),q(-w/2,h),'#fff',uv,[s,0,c])}
  act(a,y,b,r,f,o={}){const[x,z]=this.p(a,b);return this.X.act({x,y:this.y+y,z,r,f,...o})}
  /* дорожка для гуляющих: точки [a,b,y], n — сколько людей */
  way(pts,n,o={}){const P=pts.map(([a,b,y])=>{const[x,z]=this.p(a,b);return[x,z,this.y+(y??o.y??0)]}),xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2;this.X.W.ways.push({pts:P,n,one:o.one,loop:o.loop??1,w:o.w,x,z,y:P[0][2],r:Math.max(...xs)-x+Math.max(...zs)-z,cell:this.X.cell})}
  npc(a,b,ry,o){const[x,z]=this.p(a,b);return this.X.npc({...o,x,y:this.y+(o.y||0),z,ry:this.ry+ry})}
  /* робот: kind — вид, go — куда катается [[a,b],…] */
  bot(a,b,ry,kind,o={}){const[x,z]=this.p(a,b);return this.X.bot({...o,kind,x,y:this.y+(o.y||0),z,ry:this.ry+ry,go:o.go?.map(q=>this.p(q[0],q[1]))})}
  light(a,y,b,c,p){const[x,z]=this.p(a,b);this.X.light(x,this.y+y,z,c,p)}
  put(id,a,b,ry=0,o={}){if(!PREF[id])return;const[x,z]=this.p(a,b);return placePref(this.X,o.out?this.X.B:this.X.I,id,x,this.y+(o.y||0),z,this.ry+ry,o.col,o)}
  door(a,b,w,h,o={}){const[x,z]=this.p(a,b);this.X.W.doors.push(makeDoor(this.X,x,this.y+(o.y||0),z,this.ry+(o.ry||0),w,h,o))}
  gate(a,b,len,ry=0,o={}){const[x,z]=this.p(a,b);this.X.W.gates.push(makeGate(this.X,x,this.y,z,this.ry+ry,len,o))}
}
const prefBox=G=>{if(G.bb_)return G.bb_;const b=new THREE.Box3();for(const k in G){if(!G[k].isBufferGeometry)continue;G[k].computeBoundingBox();b.union(G[k].boundingBox)}Object.defineProperty(G,'bb_',{value:b,enumerable:false});return b};
export function placePref(X,B,id,x,y,z,ry,col,o={}){const p=PREF[id],W=X.W,G=prefGeo(W.M,id,col),q=p.door||p.gate?1:o.m||1,m=new THREE.Matrix4().makeRotationY(ry).scale(new THREE.Vector3(q,q,q)).setPosition(x,y,z),c=Math.cos(ry),s=Math.sin(ry),at=(a,b)=>[x+(a*c+b*s)*q,z+(b*c-a*s)*q];for(const k in G)B.add(k,G[k],m);if(B.rec&&!p.door&&!p.gate){const b=prefBox(G);B.rec.push([...(([u,v])=>[u,y+b.min.y,v])(at((b.min.x+b.max.x)/2,(b.min.z+b.max.z)/2)),b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z,ry,'pref:'+id])}
  for(const[a,b,w,d,y0,y1]of prefBoxes(p)){const[u,v]=at(a,b);X.col(u,v,w*q,d*q,ry,y+y0*q,y+y1*q,o.co)}if(p.surf&&X.f){const[a,b,w,d,ya,yb]=p.surf,[u,v]=at(a,b);X.surf?X.surf(u,v,w*q,d*q,ry,y+ya*q,y+yb*q):W.addSurf(u,v,w*q,d*q,ry,y+ya*q,y+yb*q)}
  if(p.door){const[a,b,w,h,kind]=p.door,[u,v]=at(a,b);W.doors.push(makeDoor(X,u,y,v,ry,w,h,{kind,auto:kind==='roll'}))}if(p.gate){const[a,b,len]=p.gate,[u,v]=at(a,b);W.gates.push(makeGate(X,u,y,v,ry,len,{}))}if(p.light){const[a,h,b,lc,w]=p.light,[u,v]=at(a,b);W.lights.push({x:u,y:y+h*q,z:v,c:lc,p:w,cell:X.cell})}
  if(p.sign||o.sign){const[t,a,h0,b,w0,e0]=o.sign?[o.sign,...(p.sign||[0,0,1,.1,2,.5]).slice(1)]:p.sign,h=h0*q,w=w0*q,e=e0*q,[u,v]=at(a,b),uv=W.M.signs.uv(t,p.id==='neon'?'#15161b':'#0e7f86',p.id==='neon'?(col||p.col):'#fff'),Q=(i,j)=>[u+i*c,y+h+j,v-i*s];B.quad('sign',Q(-w/2,0),Q(w/2,0),Q(w/2,e),Q(-w/2,e),'#fff',uv,[s,0,c])}return p}
/* ---------- двери ---------- */
export function makeDoor(X,x,y,z,ry,w,h,o){
  const W=X.W,M=W.M,g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;const kind=o.kind||'slide',m=o.mat||(kind==='slide'?'glassD':'wood'),cols=[];const L=kind==='slide'?[-1,1]:kind==='swing'?[0]:[0];
  const leaf=L.map(s=>{const b=new Batch(M),ww=kind==='slide'?w/2:w;if(kind==='roll'){for(let i=0;i<6;i++)b.box('metal',0,i*h/6,0,w,h/6-.03,.08,o.col||'#c9ced2')}else{b.box(m,kind==='swing'?ww/2:0,0,0,ww,h,.06,o.col||'#fff');if(kind==='slide'){b.box('metal',0,0,0,ww,.08,.08,'#3a3f43');b.box('metal',0,h-.08,0,ww,.08,.08,'#3a3f43');b.box('metal',-s*(ww/2-.04),0,0,.06,h,.08,'#3a3f43')}else b.box('metal',ww-.14,h*.46,0,.16,.03,.16,'#c9ced2')}const e=new THREE.Group();b.build(e);if(kind==='swing')e.position.x=-w/2;else e.position.x=s*ww/2;g.add(e);return e});
  X.cell.g.add(g);const c=W.addCol(x,z,w,.16,ry,y,y+h);
  return{x,y,z,ry,w,h,k:0,open:false,kind,c,cell:X.cell,lock:o.lock,auto:kind==='slide'||o.auto,free(){W.delCol(c)},upd(dt,near,snd){if(this.auto)this.want=near&&!this.lock?.();const t=this.want?1:0;if(t!==this.last){if(this.last!==undefined)snd?.(this,t);this.last=t}if(Math.abs(this.k-t)<.001)return;this.k+=Math.sign(t-this.k)*Math.min(Math.abs(t-this.k),dt*(kind==='roll'?.55:2.4));const q=this.k*this.k*(3-2*this.k);c.on=q<.55;leaf.forEach((e,i)=>{if(kind==='slide')e.position.x=L[i]*(w/4+q*w*.47);else if(kind==='swing')e.rotation.y=q*1.65;else{e.position.y=q*(h-.25);e.scale.y=1-q*.9}})}}
}
/* ---------- шлагбаум ---------- */
export function makeGate(X,x,y,z,ry,len,o){
  const W=X.W,b=new Batch(W.M),g=new THREE.Group(),arm=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;b.box('paint',0,0,0,.42,1.15,.42,'#f0b429');b.box('paint',0,1.15,0,.46,.06,.46,'#22262a');b.box('matte',len+.1,0,0,.12,.85,.12,'#3b4044');b.build(g);
  const a=new Batch(W.M);for(let i=0;i<Math.round(len/.6);i++)a.box('paint',.35+i*.6+.3,-.06,0,.6,.12,.07,i%2?'#f4f3ee':'#d0271d');a.box('paint',-.35,-.14,0,.5,.28,.12,'#22262a');a.build(arm);arm.position.set(0,1,.27);g.add(arm);const L=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),new THREE.MeshBasicMaterial({color:'#ff2a1a'}));L.position.set(0,1.3,0);g.add(L);X.cell.g.add(g);
  const cs=Math.cos(ry),sn=Math.sin(ry),mx=x+cs*(len/2+.2),mz=z-sn*(len/2+.2),c=W.addCol(mx,mz,len+.2,.22,ry,y+.75,y+1.25,{gate:1}),c2=W.addCol(x,z,.46,.46,ry,y,y+1.2);
  const G={x,y,z,ry,mx,mz,len,k:0,want:0,hold:0,cell:X.cell,fee:o.fee||0,staff:o.staff,name:o.name,admin:o.admin,free(){W.delCol(c);W.delCol(c2)},open(t=6){this.hold=t},
    upd(dt,cars,snd){if(this.hold>0)this.hold-=dt;let blocked=false;for(const q of cars)if(Math.hypot(q.x-mx,q.z-mz)<len*.5+1.8)blocked=true;const w=this.hold>0||blocked&&this.k>.6?1:0;if(w!==this.want){this.want=w;snd?.(this,w)}this.k+=Math.sign(w-this.k)*Math.min(Math.abs(w-this.k),dt*.75);const e=this.k*this.k*(3-2*this.k);arm.rotation.z=e*1.45;c.on=this.k<.7;L.material.color.set(this.k>.9?'#25e06a':this.k>.05?'#ffc21a':'#ff2a1a')}};
  return G}
/* ---------- улицы квартала ---------- */
function cityGround(X,b){
  const{B,r}=X,{i,j,x0,x1,z0,z1}=b,L=line(i)-(i===0?hw(0)+SW:0),R=line(i+1)+(i===N-1?hw(N)+SW:0),T=line(j)-(j===0?hw(0)+SW:0),D=line(j+1)+(j===N-1?hw(N)+SW:0);
  B.flat('asphalt',L,T,R,z0,0);B.flat('asphalt',L,z1,R,D,0);B.flat('asphalt',L,z0,x0,z1,0);B.flat('asphalt',x1,z0,R,z1,0);
  // тротуар и бордюр
  const c='#c9c5bb',s=SW,W=(a,e,f,g)=>B.flat('walk',a,e,f,g,.15,'#fff');if(b.k!=='MAL'){W(x0,z0,x1,z0+s);W(x0,z1-s,x1,z1);W(x0,z0+s,x0+s,z1-s);W(x1-s,z0+s,x1,z1-s)}else{W(x0,z0,x1,z0+s);W(x0,z1-s,b.cx-38,z1);W(b.cx-30,z1-s,x1,z1);W(x0,z0+s,x0+s,z1-s);W(x1-s,z0+s,x1,z1-s)}
  const cb=(x,z,w,d)=>B.box('concrete',x,0,z,w,.165,d,c,{no:'b'});if(b.k!=='MAL')cb(b.cx,z1+.1,b.w+.5,.28);else{cb((x0+b.cx-38)/2,z1+.1,b.cx-38-x0,.28);cb((x1+b.cx-30)/2,z1+.1,x1-b.cx+30,.28)}cb(b.cx,z0-.1,b.w+.5,.28);cb(x0-.1,b.cz,.28,b.d+.5);cb(x1+.1,b.cz,.28,b.d+.5);
  // внешний край города
  const cut=(v0,v1,q)=>[v0+(LK(q)?AV:0),v1-(LK(q+1)?AV:0)],ow=(a,e,f,g)=>{B.flat('walk',a,e,f,g,.15);B.box('concrete',(a+f)/2,-.05,(e+g)/2,f-a+.04,.19,g-e+.04,'#c9c5bb',{no:'tb'})},[tz,dz]=cut(T,D,j),[lx,rx]=cut(L,R,i);if(i===0)ow(L,tz,L+SW,dz);if(i===N-1)ow(R-SW,tz,R,dz);if(j===0)ow(lx,T,rx,T+SW);if(j===N-1)ow(lx,D-SW,rx,D);
  // разметка: [ось, начало, конец, центр дороги, знак половины, тип, направление к концу?]
  const mk=(ax,a0,a1,cen,sg,av,toEnd,edge)=>{const F=(u0,u1,v0,v1,col='#eceae2')=>{const p=Math.min(cen+sg*v0,cen+sg*v1),q=Math.max(cen+sg*v0,cen+sg*v1);ax==='x'?B.flat('mark',u0,p,u1,q,.012,col):B.flat('mark',p,u0,q,u1,.012,col)},w=av?AV:ST;
    const A=a0+7,E=a1-7;if(av){F(A,E,.10,.24,'#e7b93a');/* автобусная полоса: цвет, сплошная линия и буква «А»; у перекрёстка можно повернуть */const b0=toEnd?A:A+21,b1=toEnd?E-21:E;F(b0,b1,4.12,w-.45,'#8d5145');F(b0,b1,3.93,4.10);for(let u=toEnd?b1+2:A;u<(toEnd?E:b0)-3;u+=5)F(u,u+2.4,3.95,4.10);F(A,E,w-.42,w-.28);for(let k=0;k<2;k++){const u0=b0+(b1-b0)*(k*.5+.22),d=toEnd?1:-1,P=(u,v)=>{const a=u0+u*d,c=cen+sg*v;return ax==='x'?[a,.016,c]:[c,.016,a]},st=(p,q,r,s)=>{const A_=P(...p),B_=P(...q),C_=P(...r),D_=P(...s),up=(B_[2]-A_[2])*(C_[0]-A_[0])-(B_[0]-A_[0])*(C_[2]-A_[2]);B.quad('mark',...(up>0?[A_,B_,C_,D_]:[A_,D_,C_,B_]),'#f2f0e8',[0,0,1,1],[0,1,0])};st([0,5.05],[0,5.35],[3.4,5.98],[3.4,5.72]);st([0,6.65],[0,6.95],[3.4,6.28],[3.4,6.02]);st([1.05,5.4],[1.05,6.6],[1.5,6.5],[1.5,5.5])}}else{for(let u=A+1;u<E-3;u+=7)F(u,u+3,0,.08);if(edge!==0){for(let u=a0+16;u<=a1-15;u+=6.2)F(u,u+.12,w-2.05,w-.1);F(a0+16,a1-15.8,w-2.10,w-2.0)}}
    for(const u of[a0+.9,a1-3.9])for(let v=.35;v<w-.3;v+=1.1)F(u,u+3,v,v+.55);const su=toEnd?a1-5.2:a0+4.8;F(su,su+.42,.15,av?w-.3:w-2.1);if(av)for(const v of[2,6]){const q=toEnd?su-7:su+4.5,d=toEnd?1:-1;F(Math.min(q,q+d*2.4),Math.max(q,q+d*2.4),v-.08,v+.08);for(let k=0;k<4;k++)F(q+d*(2.4+k*.25)-(d<0?.25:0),q+d*(2.4+k*.25)+(d<0?0:.25),v-.34+k*.085,v+.34-k*.085)}};
  const av=q=>q%2===0;mk('x',x0,x1,line(j),1,av(j),true);mk('x',x0,x1,line(j+1),-1,av(j+1),false);mk('z',z0,z1,line(i),1,av(i),false);mk('z',z0,z1,line(i+1),-1,av(i+1),true);
  if(i===0)mk('z',z0,z1,line(0),-1,true,true);if(i===N-1)mk('z',z0,z1,line(N),1,true,false);if(j===0)mk('x',x0,x1,line(0),-1,true,false);if(j===N-1)mk('x',x0,x1,line(N),1,true,true);
  // фонари, деревья, лавки
  const gap=GAPS[b.k]||[],ok=(x,z)=>!gap.some(g=>Math.abs(x-b.cx-g[0])<g[2]&&Math.abs(z-b.cz-g[1])<g[3]),kind=['TSH','BAZ','PRK','HAL','RES','SCH','REG','MHL','TVT'].includes(b.k)?'tree':b.k==='NEO'||b.k==='SHP'||b.k==='SH2'||b.k==='DWN'?'palm':'tree2';
  const side=(u0,u1,f,ry,bx)=>{let n=0;for(let u=u0+9;u<u1-7;u+=7.2,n++){const[x,z]=f(u);if(!ok(x,z))continue;if(n%4===1)X.lamp(x,z,ry);else if(n%2===0){X.tree(kind,x,z,kind==='palm'?.95:.8);B.box('matte',x,.15,z,1.3,.02,1.3,'#4b3d2e',{no:'b'})}else if(r()<.3){const[p,q]=bx(u);X.in('bench',p,.15,q,1,ry+Math.PI);X.col(p,q,1.8,.6,ry,0,.9)}else if(r()<.35)X.in(r()<.5?'bin':'hyd',x,.15,z,1,ry)}};
  side(x0,x1,u=>[u,z0+.9],Math.PI,u=>[u,z0+2.9]);side(x0,x1,u=>[u,z1-.9],0,u=>[u,z1-2.9]);side(z0,z1,u=>[x0+.9,u],-Math.PI/2,u=>[x0+2.9,u]);side(z0,z1,u=>[x1-.9,u],Math.PI/2,u=>[x1-2.9,u]);
  // места для припаркованных машин вдоль узких улиц
  const pk=(a0,a1,f)=>{for(let u=a0+19.1;u<a1-16;u+=6.2)if(r()<.42){const[x,z,ry]=f(u);if(ok(x,z))X.W.parked.push({x,z,y:0,ry,seed:r()*1e6|0,cell:X.cell})}};if(!av(j))pk(x0,x1,u=>[u,z0-1.05,Math.PI/2]);if(!av(j+1))pk(x0,x1,u=>[u,z1+1.05,-Math.PI/2]);if(!av(i))pk(z0,z1,u=>[x0-1.05,u,Math.PI]);if(!av(i+1))pk(z0,z1,u=>[x1+1.05,u,0]);
  // остановки автобуса
  if(av(j+1)&&b.k!=='MAL'&&(i*3+j)%4===1){const F=X.frame(b.cx+20,z1-2.6,0,.15);F.s_('metal',0,0,-1,5,2.4,.08,'#4b5257');F.b('glassD',0,.3,-.95,4.8,1.9,.04,'#fff');F.b('metal',0,2.4,-.2,5.4,.12,1.9,'#2d6f78');F.b('wood',0,.45,-.6,3.6,.06,.4,'#b98a5a');for(const q of[-2.4,2.4])F.b('metal',q,0,.6,.08,2.4,.08,'#4b5257');F.sign('AVTOBUS',0,2.54,.76,2.6,.34,'#0e7f86','#fff');F.act(0,1.2,.6,2.3,['busstop']);if(X.f)X.W.stops.push({x:b.cx+20,z:z1+2,ry:-Math.PI/2})}
  METRO.forEach((m,k)=>{if(m.x>x0&&m.x<x1&&m.z>z0&&m.z<z1)metro(X,m,k)});
}
const GAPS={DLR:[[0,50,10,6]],WSH:[[0,50,47,6],[50,10,6,40]],LOT:[[-52,0,6,9]],LO2:[[0,-52,9,6]],MAL:[[-34,50,10,6]],FIR:[[0,50,30,6]],TAX:[[0,50,40,6]],POS:[[0,50,30,6]],TRK:[[0,50,44,6]],CST:[[-30,50,12,6]],CHL:[[0,50,14,6]],PLT:[[0,50,0,0]],YPX:[[34,50,8,6]],HSP:[[34,50,8,6]],SCH:[[38,50,8,6]],HOU:[]};
