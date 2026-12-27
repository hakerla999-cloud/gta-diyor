// The map of DIYOR CITY. Shared by the game and the server, so places are the same for everyone.
export const P=120,N=8,H=480,AV=8,ST=5.5,SW=4,RING=640;
export const hw=i=>i%2?ST:AV,line=i=>-H+i*P;
export const rng=s=>()=>((s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61)),((s^s>>>14)>>>0)/4294967296);
export const hash=(a,b)=>(Math.imul(a+4096,73856093)^Math.imul(b+4096,19349663))>>>0;
export const GRID=[
 'RES RES MHL TSH TSH HOU HOU PLT','PL1 SCH REG BAZ PRK HOU HOU PLT','ITP HSP TVT HAL DWN PL4 APT HOU','NEO DBI DWN BNK UZB TWR LOT DLR',
 'NEO NEO SHP SH2 PRK MAL DWN WSH','NEO HOT PL5 DWN DWN DWN TAX POS','RES YPX RES DWN STD RES FIR CST','CHL RES PL2 RES LO2 PL3 RES TRK'].map(r=>r.split(' '));
export const block=(i,j)=>{const x0=line(i)+hw(i),x1=line(i+1)-hw(i+1),z0=line(j)+hw(j),z1=line(j+1)-hw(j+1);return{i,j,k:GRID[j]?.[i],x0,x1,z0,z1,cx:(x0+x1)/2,cz:(z0+z1)/2,w:x1-x0,d:z1-z0}};
export const find=k=>{for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(GRID[j][i]===k)return block(i,j)};
const at=(k,dx,dz)=>{const b=find(k);return[b.cx+dx,b.cz+dz]};
/* входы в здания: p — точка у двери снаружи, ry — куда смотрит фасад (0 = на юг, +z) */
export const PLACES={
  spawn:{p:at('SHP',0,46)},
  bank:{p:at('BNK',0,36),i:'🏦',n:'p_bank'},clothes:{p:at('SHP',-26,33),i:'👕',n:'p_clothes'},electro:{p:at('SHP',24,33),i:'📱',n:'p_electro'},
  market:{p:at('SH2',-27,33),i:'🛒',n:'p_market'},furn:{p:at('SH2',5,33),i:'🛋️',n:'p_furn'},cafe:{p:at('SH2',35,33),i:'🍲',n:'p_cafe'},
  dealer:{p:at('DLR',0,12),i:'🚘',n:'p_dealer'},it:{p:at('ITP',0,22),i:'💻',n:'p_it'},disp:{p:at('ITP',0,-51),i:'☎️',n:'p_disp'},palace:{p:[-1356,-420],i:'🏛️',n:'p_palace'},evs:{p:at('POS',0,-49.5),i:'🔋',n:'p_evs'},tuning:{p:at('WSH',-18,24),i:'🔧',n:'p_tuning'},fuel:{p:at('WSH',30,20),i:'⛽',n:'p_fuel'},
  ypx:{p:at('YPX',0,20),i:'🚓',n:'p_ypx'},dbi:{p:at('DBI',0,22),i:'🕵️',n:'p_dbi'},hall:{p:at('HAL',0,10),i:'🏛️',n:'p_hall'},hosp:{p:at('HSP',0,20),i:'🏥',n:'p_hosp'},
  fire:{p:at('FIR',0,22),i:'🚒',n:'p_fire'},tower:{p:at('TWR',0,26),i:'🏢',n:'p_tower'},apt:{p:at('APT',0,22),i:'🏙️',n:'p_apt'},school:{p:at('SCH',0,16),i:'🎓',n:'p_school'},
  taxi:{p:at('TAX',-24,10),i:'🚕',n:'p_taxi'},bus:{p:at('TAX',26,10),i:'🚌',n:'p_bus'},post:{p:at('POS',0,14),i:'📦',n:'p_post'},truck:{p:at('TRK',0,10),i:'🚛',n:'p_truck'},
  build:{p:at('CST',-30,40),i:'🏗️',n:'p_build'},park:{p:at('LOT',-38,0),i:'🅿️',n:'p_park'},ugp:{p:at('MAL',-30,44),i:'🅿️',n:'p_ugp'},chal:{p:at('CHL',0,44),i:'🎯',n:'p_chal'},
  mall:{p:at('MAL',12,38),i:'🛍️',n:'p_mall'},stad:{p:at('STD',0,46),i:'🏟️',n:'p_stad'},bazaar:{p:at('BAZ',0,44),i:'🕌',n:'p_bazaar'},hotel:{p:at('HOT',0,40),i:'🏨',n:'p_hotel'},
  uzb:{p:at('UZB',0,30),i:'🏨',n:'p_uzb'},reg:{p:at('REG',0,40),i:'🕌',n:'p_reg'},mhl:{p:at('MHL',0,44),i:'🫖',n:'p_mhl'},tvt:{p:at('TVT',0,40),i:'📡',n:'p_tvt'},
  pl1:{p:at('PL1',0,20),i:'🛍️',n:'p_pl1'},pl2:{p:at('PL2',0,20),i:'🛍️',n:'p_pl2'},pl3:{p:at('PL3',0,20),i:'🛍️',n:'p_pl3'},pl4:{p:at('PL4',0,20),i:'🛍️',n:'p_pl4'},pl5:{p:at('PL5',0,20),i:'🛍️',n:'p_pl5'},
  news:{p:at('NEO',20,33),i:'📰',n:'p_news'},neon:{p:at('NEO',0,46),i:'🌃',n:'p_neon'},plots:{p:at('PLT',-44,0),i:'🏠',n:'p_plots'},airport:{p:[790,0],i:'✈️',n:'p_airport'},beach:{p:[20,728],i:'🏖️',n:'p_beach'},
  village:{p:[-880,14],i:'🐑',n:'p_village'},mount:{p:[0,-662],i:'⛰️',n:'p_mount'},view:{p:[180,-1088],i:'🔭',n:'p_view'},highway:{p:[-628,150],i:'🛣️',n:'p_highway'}
};
/* 10 районов для быстрого перехода */
export const MAPS=[['m_big','tower',0],['m_tash','bazaar',0],['m_under','ugp',0],['m_mount','view',1],['m_high','highway',1],['m_beach','beach',1],['m_neon','neon',0],['m_air','airport',1],['m_vill','village',1],['m_chal','chal',0]];
/* ---------- дороги ---------- */
export const nodes=[],edges=[];
const nd=(x,z,k='')=>{let i=nodes.findIndex(n=>Math.abs(n.x-x)<1&&Math.abs(n.z-z)<1);if(i<0){i=nodes.length;nodes.push({x,z,k,e:[]})}return i};
const ed=(a,b,t,pts)=>{const e={a,b,t,pts:pts||[[nodes[a].x,nodes[a].z],[nodes[b].x,nodes[b].z]]};e.len=0;for(let i=1;i<e.pts.length;i++)e.len+=Math.hypot(e.pts[i][0]-e.pts[i-1][0],e.pts[i][1]-e.pts[i-1][1]);nodes[a].e.push(edges.length);nodes[b].e.push(edges.length);edges.push(e);return e};
for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const k=nd(line(i),line(j),'x');nodes[k].i=i;nodes[k].j=j}
for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){if(i<N)ed(nd(line(i),line(j)),nd(line(i+1),line(j)),j%2?'st':'av');if(j<N)ed(nd(line(i),line(j)),nd(line(i),line(j+1)),i%2?'st':'av')}
const arc=(cx,cz,r,a0,a1)=>Array.from({length:9},(_,i)=>{const a=a0+(a1-a0)*i/8;return[cx+Math.cos(a)*r,cz+Math.sin(a)*r]});
for(const s of[-240,0,240])for(const[a,b]of[[[s,-H],[s,-RING]],[[s,H],[s,RING]],[[-H,s],[-RING,s]],[[H,s],[RING,s]]])ed(nd(...a),nd(...b,'r'),'av');
nd(560,-RING,'r');
{const R=RING,c=R-60,s=[[-240,-R],[0,-R],[240,-R],[560,-R]],q=Math.PI/2;
 for(let i=0;i<3;i++)ed(nd(...s[i]),nd(...s[i+1]),'hw');
 ed(nd(560,-R),nd(R,-240),'hw',[[560,-R],...arc(c,-c,60,-q,0),[R,-240]]);ed(nd(R,-240),nd(R,0),'hw');ed(nd(R,0),nd(R,240),'hw');
 ed(nd(R,240),nd(240,R),'hw',[[R,240],...arc(c,c,60,0,q),[240,R]]);ed(nd(240,R),nd(0,R),'hw');ed(nd(0,R),nd(-240,R),'hw');
 ed(nd(-240,R),nd(-R,240),'hw',[[-240,R],...arc(-c,c,60,q,2*q),[-R,240]]);ed(nd(-R,240),nd(-R,0),'hw');ed(nd(-R,0),nd(-R,-240),'hw');
 ed(nd(-R,-240),nd(-240,-R),'hw',[[-R,-240],...arc(-c,-c,60,2*q,3*q),[-240,-R]])}
// пляж, аэропорт, деревня
ed(nd(0,RING),nd(0,720),'st');ed(nd(0,720),nd(-480,720),'st');ed(nd(0,720),nd(480,720),'st');
ed(nd(RING,0),nd(800,0),'av');ed(nd(800,0),nd(800,-190),'st');ed(nd(800,0),nd(800,190),'st');
ed(nd(-RING,0),nd(-760,0),'st');ed(nd(-760,0),nd(-880,0),'st');ed(nd(-880,0),nd(-1000,0),'st');ed(nd(-1000,0),nd(-1120,0),'st');
for(const x of[-760,-880,-1000,-1120])for(const z of[-200,200])ed(nd(x,0),nd(x,z),'dr');
/* горная дорога: сглаженная кривая, высота растёт до смотровой и падает к трассе */
const MP=[[0,-640],[0,-700],[-30,-745],[-130,-775],[-260,-785],[-345,-820],[-350,-875],[-270,-905],[-150,-900],[-40,-890],[60,-905],[110,-950],[70,-1000],[-40,-1010],[-150,-1015],[-210,-1060],[-160,-1115],[-40,-1125],[80,-1120],[180,-1100],[280,-1070],[360,-1010],[370,-940],[310,-890],[300,-835],[380,-800],[480,-790],[540,-760],[560,-715],[560,-680],[560,-640]];
const crv=(p,n)=>{const o=[];for(let i=0;i<p.length-1;i++)for(let k=0;k<n;k++){const t=k/n,a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t)))}o.push(p[p.length-1]);return o};
export const MROAD=crv(MP,8).map(p=>({x:p[0],z:p[1]}));
{let s=0,top=0;MROAD.forEach((p,i)=>{if(i)s+=Math.hypot(p.x-MROAD[i-1].x,p.z-MROAD[i-1].z);p.s=s;if(i===19*8)top=s});const L=s,e=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)*.35+t*.65};for(const p of MROAD)p.y=88*(p.s<=top?e((p.s-45)/(top-70)):e((L-40-p.s)/(L-40-top-25)))}
ed(nd(0,-RING),nd(560,-RING),'mt',MROAD.map(p=>[p.x,p.z]));
/* длинный проспект к дворцу президента: от кольцевой на запад, в конце площадь с кольцом */
export const GOV={x:-1384,z:-420,sq:[-1255,-420],flags:[[-1255,-447],[-1255,-393]],pad:[-1340,-463]};
{const A=crv([[-640,-240],[-690,-240],[-735,-262],[-765,-310],[-790,-365],[-835,-405],[-895,-420],[-960,-420],[-1200,-420]],6),n1=nd(-1200,-420,'p'),m=nd(-1310,-420),L=s=>[[-1200,-420],[-1200,-420-s*30],...[1,2,3,4].map(i=>[-1215+15*Math.cos(i*Math.PI/8),-420-s*(30+15*Math.sin(i*Math.PI/8))]),...[4,3,2,1].map(i=>[-1295-15*Math.cos(i*Math.PI/8),-420-s*(30+15*Math.sin(i*Math.PI/8))]),[-1310,-420-s*30],[-1310,-420]];
 GOV.av=edges.length;ed(nd(-640,-240),n1,'av',A);GOV.n=edges.length;ed(n1,m,'av',L(1));GOV.s=edges.length;ed(m,n1,'av',L(-1).reverse())}
export const WID={av:AV,st:ST,hw:14,dr:3,mt:4.5},LANES={av:2,st:1,hw:3,dr:1,mt:1},VMAX={av:60,st:40,hw:100,dr:25,mt:50};
/* кратчайший путь по дорогам */
const npos=i=>[nodes[i].x,nodes[i].z];
export function nearestEdge(x,z){let b=null,bd=1e9;edges.forEach((e,k)=>{for(let i=1;i<e.pts.length;i++){const[x0,z0]=e.pts[i-1],[x1,z1]=e.pts[i],dx=x1-x0,dz=z1-z0,l=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((x-x0)*dx+(z-z0)*dz)/l)),px=x0+dx*t,pz=z0+dz*t,d=(px-x)**2+(pz-z)**2;if(d<bd){bd=d;b={k,i,t,x:px,z:pz}}}});b.d=Math.sqrt(bd);return b}
export function route(x0,z0,x1,z1,av){
  const A=nearestEdge(x0,z0),B=nearestEdge(x1,z1),cut=(q,end)=>{const e=edges[q.k];return end==='b'?[[q.x,q.z],...e.pts.slice(q.i)]:[[q.x,q.z],...e.pts.slice(0,q.i).reverse()]},len=p=>{let l=0;for(let i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return l};
  if(A.k===B.k)return[[x0,z0],[A.x,A.z],...(A.i===B.i?[]:A.i<B.i?edges[A.k].pts.slice(A.i,B.i):edges[A.k].pts.slice(B.i,A.i).reverse()),[B.x,B.z],[x1,z1]];
  const D=new Float64Array(nodes.length).fill(1e9),F=new Int32Array(nodes.length).fill(-1),FE=new Int32Array(nodes.length).fill(-1),open=new Set(),ea=edges[A.k],eb=edges[B.k];
  D[ea.a]=len(cut(A,'a'));D[ea.b]=len(cut(A,'b'));open.add(ea.a);open.add(ea.b);const done=new Set();
  while(open.size){let u=-1,m=1e9;for(const i of open)if(D[i]<m){m=D[i];u=i}open.delete(u);done.add(u);for(const k of nodes[u].e){const e=edges[k],v=e.a===u?e.b:e.a;if(done.has(v))continue;const c=D[u]+e.len*(e.t==='hw'?.75:e.t==='dr'?1.5:1)*(av?.has(k)?2.6:1);if(c<D[v]){D[v]=c;F[v]=u;FE[v]=k;open.add(v)}}}
  const la=D[eb.a]+len(cut(B,'a')),lb=D[eb.b]+len(cut(B,'b')),end=la<lb?'a':'b';let u=eb[end];const back=[],ek=[];
  while(F[u]>=0){ek.unshift(FE[u]);const e=edges[FE[u]],p=e.b===u?e.pts:[...e.pts].reverse();back.unshift(p.slice(1));u=F[u]}
  return Object.assign([[x0,z0],[A.x,A.z],...cut(A,ea.a===u?'a':'b').slice(1),...back.flat(),...cut(B,end).slice(0,-1).reverse(),[x1,z1]],{ek});
}
/* жильё: p — вход, f — этаж */
export const HOMES=[
  {id:'a1',t:'apt',fl:1,price:38000,area:42,rooms:1},{id:'a2',t:'apt',fl:2,price:64000,area:60,rooms:2},{id:'a3',t:'apt',fl:3,price:150000,area:96,rooms:3,pent:1},
  {id:'h1',t:'house',at:['HOU',0],price:90000,area:110,rooms:3},{id:'h2',t:'house',at:['HOU',1],price:120000,area:140,rooms:4,two:1},{id:'h3',t:'house',at:['HOU',2],price:210000,area:190,rooms:5,two:1,pool:1},{id:'v1',t:'house',at:['VIL',0],price:26000,area:70,rooms:2}];
/* участки под строительство: 2 квартала по 6 */
export const PLOTS=[];for(const j of[0,1]){const b=block(7,j);for(let r=0;r<2;r++)for(let c=0;c<3;c++)PLOTS.push({id:'pl'+PLOTS.length,x:b.cx-31+c*31,z:b.cz+(r?25:-25),w:28,d:34,price:15000+PLOTS.length*1500})}

/* метро: кольцо из восьми станций, вход — павильон с лифтом; r=1 — фасад смотрит на восток, иначе на юг */
export const METRO=[
  {id:'center',n:['Марказ','Markaz','Markaz'],x:-166.8,z:105.3,r:0},{id:'neon',n:['Неон','Neon','Neon'],x:-400.8,z:-21.3,r:0},{id:'hosp',n:['Шифохона','Shifoxona','Shifoxona'],x:-321.3,z:-154.8,r:1},{id:'bazaar',n:['Бозор','Bozor','Bozor'],x:-43.3,z:-255.3,r:0},
  {id:'apt',n:['Резиденция','Rezidensiya','Residence'],x:319.3,z:-150.8,r:0},{id:'dealer',n:['Автосалон','Avtosalon','Avtosalon'],x:400.8,z:-45.3,r:1},{id:'mall',n:['Diyor Mall','Diyor Mall','Diyor Mall'],x:206.8,z:103.3,r:0},{id:'stad',n:['Стадион','Stadion','Stadion'],x:81.3,z:345.3,r:0}];
