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
  fab:{p:[-1040,-399],c:[-1040,-384],i:'🏭',n:'p_fab'},serv:{p:[-985,-398],c:[-985,-386],i:'🔧',n:'p_serv'},
  taxi:{p:at('TAX',-24,10),i:'🚕',n:'p_taxi'},bus:{p:at('TAX',26,10),i:'🚌',n:'p_bus'},post:{p:at('POS',0,14),i:'📦',n:'p_post'},truck:{p:at('TRK',0,10),i:'🚛',n:'p_truck'},
  build:{p:at('CST',-30,40),i:'🏗️',n:'p_build'},park:{p:at('LOT',-38,0),i:'🅿️',n:'p_park'},ugp:{p:at('MAL',-30,44),i:'🅿️',n:'p_ugp'},chal:{p:at('CHL',0,44),i:'🎯',n:'p_chal'},
  mall:{p:at('MAL',12,38),i:'🛍️',n:'p_mall'},stad:{p:at('STD',0,46),i:'🏟️',n:'p_stad'},bazaar:{p:at('BAZ',0,44),i:'🕌',n:'p_bazaar'},hotel:{p:at('HOT',0,40),i:'🏨',n:'p_hotel'},
  uzb:{p:at('UZB',0,30),i:'🏨',n:'p_uzb'},reg:{p:at('REG',0,40),i:'🕌',n:'p_reg'},mhl:{p:at('MHL',0,44),i:'🫖',n:'p_mhl'},tvt:{p:at('TVT',0,40),i:'📡',n:'p_tvt'},
  pl1:{p:at('PL1',0,20),i:'🛍️',n:'p_pl1'},pl2:{p:at('PL2',0,20),i:'🛍️',n:'p_pl2'},pl3:{p:at('PL3',0,20),i:'🛍️',n:'p_pl3'},pl4:{p:at('PL4',0,20),i:'🛍️',n:'p_pl4'},pl5:{p:at('PL5',0,20),i:'🛍️',n:'p_pl5'},
  news:{p:at('NEO',20,33),i:'📰',n:'p_news'},neon:{p:at('NEO',0,46),i:'🌃',n:'p_neon'},plots:{p:at('PLT',-44,0),i:'🏠',n:'p_plots'},airport:{p:[790,0],i:'✈️',n:'p_airport'},beach:{p:[20,728],i:'🏖️',n:'p_beach'},
  village:{p:[-880,14],i:'🐑',n:'p_village'},mount:{p:[0,-662],i:'⛰️',n:'p_mount'},view:{p:[180,-1088],i:'🔭',n:'p_view'},highway:{p:[-628,150],i:'🛣️',n:'p_highway'}
};
/* 10 районов для быстрого перехода */
export const MAPS=[['m_big','tower',0],['m_tash','bazaar',0],['m_under','ugp',0],['m_mount','view',1],['m_high','highway',1],['m_beach','beach',1],['m_neon','neon',0],['m_air','airport',1],['m_vill','village',1],['m_nova','nova',1],['m_sahro','sahro',1],['m_chal','chal',0]];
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
/* ---------- вторая карта: Сергели и Янгихаёт. Улицы сняты с открытой карты OpenStreetMap (© участники OpenStreetMap, ODbL), масштаб 1:1. Начало координат — дом 11 ---------- */
export const SERG={x:8040,z:-2040,L:[-576,.5474],st:[['cho',['Чоштепа','Choshtepa','Choshtepa'],-1004],['uzg',['Узгариш','O‘zgarish','Ozgarish'],212],['ser',['Сергели','Sergeli','Sergeli'],960],['yan',['Янгихаёт','Yangihayot','Yangihayot'],1756],['chi',['Чинор','Chinor','Chinor'],2512]]};
export const inS=x=>x>4000;
/* линия метро: точка в метрах вдоль пути */
export const MLINE=(()=>{const a=SERG.L[1],l=Math.hypot(a,1);return{dx:a/l,dz:1/l,ry:Math.atan2(a,1),at:z=>[SERG.x+SERG.L[0]+a*z,SERG.z+z],s:z=>z*l,z:s=>s/l}})();
{const J={'TN':[122,-1091],'T1':[-78,-672],'T2':[-232,-391],'T3':[-434,-127],'TM':[-555,38],'T5':[-640,130],'TR':[-795,208],'TW':[-1400,228],'M1':[-150,778],'M2':[292,1585],'M3':[524,2010],'M4':[638,2218],'M5':[874,2650],'RQ':[-1025,1152],'RS':[-1440,1780],'Q1':[-861,1229],'Q2':[-505,1935],'J1':[325,520],'J2':[757,1342],'Y0':[474,-528],'Y1':[861,268],'Y2':[1255,1105],'Y3':[1468,1479],'Y4':[1592,1705],'Y5':[1870,2178],'L3':[158,2452],'Q5':[412,2920],'C0':[-1450,-1014],'C1':[-1200,-1160],'C2':[-1040,-1285],'N0':[-181,-1200],'N1':[-662,-195],'N2':[-355,-801],'a':[-58,-307],'b':[77,-430],'c':[193,-158],'d':[283,-4],'e':[184,63],'f':[50,131],'g':[-75,205],'k':[-42,-42],'m':[94,-108],'n':[-88,-130]},W2={av:8,st:5.5,hw:14,mb:15},id={},g=n=>id[n]??(id[n]=(()=>{const k=nodes.length;nodes.push({x:J[n][0]+SERG.x,z:J[n][1]+SERG.z,k:'s',e:[],jn:n});return k})());
 for(const[t,...P]of [['hw','TN',[94,-1000],[8,-830],'T1'],['hw','T1','T2'],['hw','T2',[-327,-260],'T3'],['hw','T3',[-501,-25],'TM'],['hw','TM','T5'],['hw','T5',[-715,175],'TR'],['hw','TR',[-925,234],[-1000,231],[-1100,215],[-1279,202],'TW'],['hw','TR',[-789,274],[-788,436],[-776,599],[-794,761],[-850,873],[-950,1023],'RQ'],['hw','RQ',[-1240,1460],'RS'],['mb','TM','M1'],['mb','M1','M2'],['mb','M2','M3'],['mb','M3','M4'],['mb','M4','M5'],['av','RQ','Q1'],['av','Q1',[-793,1412],[-579,1796],'Q2'],['av','Q1',[-748,1124],[-690,1050],[-560,975],[-420,900],'M1'],['av','M1',[-60,728],[100,640],[170,600],'J1'],['av','J1',[500,440],[700,345],'Y1'],['av','Y0',[689,-80],'Y1'],['av','Y1',[1005,609],'Y2'],['av','Y2','Y3'],['av','Y3','Y4'],['av','Y4',[1736,1946],'Y5'],['av','Y2',[1000,1228],'J2'],['av','J2',[480,1480],[370,1540],'M2'],['av','M2',[180,1640],[0,1715],[-246,1824],'Q2'],['st','J1',[385,649],[470,810],[585,1023],[660,1180],'J2'],['av','Y4',[1250,1880],[1010,1995],[740,2150],'M4'],['av','M4',[400,2325],[200,2430],'L3'],['st','L3',[323,2744],'Q5'],['av','Q5',[640,2790],'M5'],['av','M5',[1265,2500],[1735,2246],'Y5'],['st','M3',[787,1883],[915,1818],[1095,1660],[1276,1592],'Y3'],['av','C0','C1'],['av','C1','C2'],['st','C1',[-1095,-1000],[-1035,-880],[-840,-535],'N1'],['st','N0','N2'],['st','N2',[-484,-520],'N1'],['st','N1',[-772,12],'T5'],['st','N2','T1'],['st','T2','a'],['st','a','b'],['st','b','c'],['st','c','d'],['st','d','e'],['st','e','f'],['st','f','g'],['st','g',[-110,130],[-148,63],[-242,-31],[-314,-76],'T3'],['st','c','m'],['st','m','k'],['st','k','n'],['st','n',[-144,-222],'a'],['st','k',[-31,-20],[6,48],'f'],['st','m',[139,-31],'e']]){const a=g(P[0]),b=g(P[P.length-1]),L=P.map((q,i)=>i===0?[nodes[a].x,nodes[a].z]:i===P.length-1?[nodes[b].x,nodes[b].z]:[q[0]+SERG.x,q[1]+SERG.z]);let T=0;for(let i=1;i<L.length;i++)T+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);
  /* длинная улица: посередине пешеходные переходы со светофором */const m=t==='hw'||T<430?1:Math.min(4,Math.round(T/300));let pa=a,cur=[L[0]],S=0,c=1;for(let i=1;i<L.length;i++){let[x0,z0]=L[i-1];const[x1,z1]=L[i];let l=Math.hypot(x1-x0,z1-z0);while(c<m&&S+l>=T*c/m-1e-6){let u=Math.max(9,Math.min(l-9,T*c/m-S));if(l<20)break;const x=x0+(x1-x0)*u/l,z=z0+(z1-z0)*u/l,k=nodes.length;nodes.push({x,z,k:'s',e:[],px:1});cur.push([x,z]);ed(pa,k,t,cur);pa=k;cur=[[x,z]];x0=x;z0=z;S+=u;l-=u;c++}cur.push([x1,z1]);S+=l}ed(pa,b,t,cur)}
 /* перекрёсток: размер по самой широкой улице; главная дорога — ось z, поперечная — ось x */
 for(const n of nodes){if(n.k!=='s')continue;const L=n.e.map(k=>{const e=edges[k],A=nodes[e.a]===n,p=A?e.pts[0]:e.pts[e.pts.length-1],q=A?e.pts[1]:e.pts[e.pts.length-2],l=Math.hypot(q[0]-p[0],q[1]-p[1]);return{k,w:W2[e.t],t:e.t,dx:(q[0]-p[0])/l,dz:(q[1]-p[1])/l}});n.L=L;n.r=n.px?4.5:L.length<2?0:Math.max(...L.map(l=>l.w))+(L.length>2?3:0);n.ax={};let m=[0,1],b=-9;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const c=-(L[i].dx*L[j].dx+L[i].dz*L[j].dz)*3+(L[i].w+L[j].w)*.12;if(c>b){b=c;m=[i,j]}}L.forEach((l,i)=>n.ax[l.k]=m.includes(i)?'z':'x')}}
Object.assign(PLACES,Object.fromEntries([['s_home',[9,14],'🏠'],['s_school',[402,905],'🏫'],['s_coddy',[416,1759],'💻'],['s_avto',[385,-215],'🔩'],['s_bozor',[745,215],'🛒'],['s_park',[1400,1230],'🌳'],['s_shop',[-62,700],'🛍️'],...SERG.st.map(q=>['s_'+q[0],[SERG.L[0]+SERG.L[1]*q[2]+26,q[2]-14],'🚇'])].map(([k,p,i])=>[k,{p:[p[0]+SERG.x,p[1]+SERG.z],i,n:'p_'+k,r:1}])));
/* новый район YANGI TEXNOPOLIS между аэропортом и морем: четыре улицы, выезд к пляжу и к аэропорту */
{const e=(a,b,t='st')=>ed(nd(...a),nd(...b),t);e([800,190],[800,450]);e([800,450],[800,590]);e([800,590],[800,720]);e([800,450],[985,450]);e([800,590],[985,590]);e([800,720],[985,720]);e([985,450],[985,590]);e([985,590],[985,720]);e([480,720],[800,720])}
Object.assign(PLACES,{fphone:{p:[862,470],c:[862,490],ry:Math.PI,i:'📲',n:'p_fphone'},fpc:{p:[928,470],c:[928,490],ry:Math.PI,i:'🖥️',n:'p_fpc'},fcar:{p:[892,694],c:[892,670],ry:0,i:'🏎️',n:'p_fcar'},moto:{p:[846,570],c:[846,556],i:'🏍️',n:'p_moto'},detail:{p:[928,574],c:[928,558],i:'🧽',n:'p_detail'},pets:{p:[846,606],c:[846,620],i:'🐶',n:'p_pets'},fm:{p:[925,606],c:[925,620],i:'📻',n:'p_fm'},air:{p:[914,300],c:[890,300],i:'🚁',n:'p_air'},nova:{p:[770,585],i:'🏙️',n:'p_nova'}});
/* площадки: вертолётные и стоянки самолётов */
export const PADS={heli:[[958,262,1.57],[958,292,1.57],[946,430,0],[-1340,-463,0]],plane:[[1000,325,1.57],[1000,235,1.57]],run:{x:1060,z0:-350,z1:350}};
/* туннель между двумя городами: ворота с каждой стороны */
{const b=nd(-1010,430,'t');ed(nd(-RING,240),b,'av',[[-RING,240],[-745,268],[-890,348],[-1010,430]])}
/* Сахро бульвари: солнечная пустынная улица к востоку от Технополиса */
{const e=(a,b,t='st')=>ed(nd(...a),nd(...b),t);e([985,590],[1200,590],'av');e([1200,590],[1400,590],'av');e([985,450],[1200,450]);e([1200,450],[1200,590]);e([1200,590],[1200,720]);e([985,720],[1200,720]);e([1200,450],[1400,450]);e([1400,450],[1400,590]);for(const q of[[1200,590],[985,590]])nodes[nd(...q)].k='r'}
Object.assign(PLACES,{sahro:{p:[1018,600],i:'🌴',n:'p_sahro'},sah_m:{p:[1040,603.4],i:'🛒',n:'p_sah_m'},sah_k:{p:[1114,602.6],i:'☕',n:'p_sah_k'},sah_t:{p:[1034,573.6],i:'🛞',n:'p_sah_t'}});
export const PORT=(()=>{const f=(x,z,x0,z0,w)=>{const l=Math.hypot(x-x0,z-z0);return{x,z,dx:(x-x0)/l,dz:(z-z0)/l,ry:Math.atan2(x-x0,z-z0),w}};return{C:f(-1010,430,-890,348,8),S:f(SERG.x+122,SERG.z-1091,SERG.x+94,SERG.z-1000,14)}})();
/* службы Сергели: [ключ, x, z, поворот, ширина, глубина, что внутри, значок] */
export const SVC=[['s_bank',8063.6,-1915,.491,18,12,'bank','🏦'],['s_clin',8032.8,-1903,.491,24,12,'heal','🏥'],['s_fuel',7898.3,-2006.1,5.498,22,15,'fuel','⛽'],['s_taxi',8121,-1901.3,3.632,16,9,'taxi','🚕'],['s_ypx',8501.4,-1194.4,2.062,16,11,'ypx','👮'],['s_tune',8646.7,-2346.9,5.203,26,14,'tune','🔧'],['s_deal',8674.8,-2287.9,5.203,30,18,'deal','🚗'],['s_fuel2',8384,-454.7,3.632,22,15,'fuel','⛽'],['s_bank2',8406.3,-466.5,3.632,18,12,'bank','🏦'],['s_gym',7969.5,-1331.5,.491,22,14,'gym','💪']];
for(const[k,x,z,ry,w,d,t,i]of SVC)PLACES[k]={p:[x+Math.sin(ry)*(d/2+3),z+Math.cos(ry)*(d/2+3)],i,n:'p_'+k,r:1};
Object.assign(PLACES,{elka:{p:[line(4)+60,line(4)+88],i:'🎄',n:'p_elka'},tun:{p:[-1000,423],i:'🛣️',n:'p_tun'},s_tun:{p:[SERG.x+119,SERG.z-1081],i:'🛣️',n:'p_s_tun',r:1},thief:{p:[find('BAZ').cx+44,find('BAZ').cz-12],i:'🕶️',n:'p_thief'},cust:{p:[-818,308],i:'🛃',n:'p_cust'}});
export const WID={av:AV,st:ST,hw:14,dr:3,mt:4.5,mb:15},LANES={av:2,st:1,hw:3,dr:1,mt:1,mb:2},VMAX={av:60,st:40,hw:100,dr:25,mt:50,mb:70};/* светофор: какая ось у этой улицы */export const axOf=(n,e,ry)=>n.ax?.[e]??(Math.abs(Math.sin(ry))>.7?'x':'z');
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
  {id:'a1',t:'apt',fl:1,price:38000,area:42,rooms:1},{id:'a2',t:'apt',fl:2,price:64000,area:60,rooms:2},{id:'a3',t:'apt',fl:3,price:150000,area:96,rooms:3,pent:1},{id:'s41',t:'apt',fl:7,price:0,area:78,rooms:3,s:1},
  {id:'h1',t:'house',at:['HOU',0],price:90000,area:110,rooms:3},{id:'h2',t:'house',at:['HOU',1],price:120000,area:140,rooms:4,two:1},{id:'h3',t:'house',at:['HOU',2],price:210000,area:190,rooms:5,two:1,pool:1},{id:'v1',t:'house',at:['VIL',0],price:26000,area:70,rooms:2}];
/* участки под строительство: 2 квартала по 6 */
export const PLOTS=[];for(const j of[0,1]){const b=block(7,j);for(let r=0;r<2;r++)for(let c=0;c<3;c++)PLOTS.push({id:'pl'+PLOTS.length,x:b.cx-31+c*31,z:b.cz+(r?25:-25),w:28,d:34,price:15000+PLOTS.length*1500})}

/* метро: кольцо из восьми станций, вход — павильон с лифтом; r=1 — фасад смотрит на восток, иначе на юг */
export const METRO=[
  {id:'center',n:['Марказ','Markaz','Markaz'],x:-166.8,z:105.3,r:0},{id:'neon',n:['Неон','Neon','Neon'],x:-400.8,z:-21.3,r:0},{id:'hosp',n:['Шифохона','Shifoxona','Shifoxona'],x:-321.3,z:-154.8,r:1},{id:'bazaar',n:['Бозор','Bozor','Bozor'],x:-43.3,z:-255.3,r:0},
  {id:'apt',n:['Резиденция','Rezidensiya','Residence'],x:319.3,z:-150.8,r:0},{id:'dealer',n:['Автосалон','Avtosalon','Avtosalon'],x:400.8,z:-45.3,r:1},{id:'mall',n:['Diyor Mall','Diyor Mall','Diyor Mall'],x:206.8,z:103.3,r:0},{id:'stad',n:['Стадион','Stadion','Stadion'],x:81.3,z:345.3,r:0}];
