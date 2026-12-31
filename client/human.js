// People: realistic bodies, clothes, hair and hand-written motion on a 28-bone skeleton.
import * as THREE from 'three';
import{Batch}from'./geo.js';
let D=null,B=null;
export const humanReady=()=>!!D;
/* some hosts do not serve .bin files: there the shapes travel inside the json */
export async function loadHuman(){if(D)return;const j=await fetch('human.json').then(r=>r.json()),b=j.b64?Uint8Array.from(atob(j.b64),c=>c.charCodeAt(0)).buffer:await fetch('human.bin').then(r=>r.arrayBuffer());delete j.b64;setHuman(j,b)}
export function setHuman(j,b){D=j;B=b;D.map={};for(const p of D.parts)D.map[p.n]=p;D.ix={};D.bones.forEach((q,i)=>D.ix[q.n]=i)}
export const SKINS=['#f3d0b5','#e8bd9c','#dba883','#c68f67','#a9744f','#85573a','#5f3c28','#3f281c'];
export const HAIRS={m:['h_short','h_top','h_buzz','h_curly',''],f:['h_long','h_bob','h_bun','h_short','h_curly']};
export const HAIRCOL=['#241b16','#2c1d14','#4a2f1d','#7a4d2a','#b98a4e','#e2c48c','#8d2f1e','#8f9094','#2b4fa8','#c2417c'];
export const EYECOL=['#3b2415','#5b3a1e','#4d6b3a','#4f7fa6','#6c7780'];
const lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const mix=(a,b,t)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),t).getHexString();
/* ---------- рисунок лица и одежды ---------- */
function text(g,t,x,y,s,c,w=230){g.fillStyle=c;g.font=`800 ${s}px Onest,Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y,w)}
export const ARTS={
  '':()=>{},
  logo:(g,f,c)=>{if(f)text(g,'DIYOR',92,92,13,c)},
  diyor:(g,f,c)=>f?text(g,'DIYOR',128,118,34,c):text(g,'2026',128,92,60,c),
  stripe:(g,f,c)=>{g.fillStyle=c;for(let y=40;y<250;y+=44)g.fillRect(0,y,256,16)},
  block:(g,f,c)=>{g.fillStyle=c;g.fillRect(0,120,256,136)},
  adras:(g,f,c)=>{const k=[c,'#f4e9d8','#1e2a5a'];for(let i=-1;i<7;i++)for(let j=-1;j<7;j++){g.fillStyle=k[(i+j*2+20)%3];g.beginPath();const x=i*42+(j%2)*21,y=j*44;g.moveTo(x,y-30);g.lineTo(x+15,y);g.lineTo(x,y+30);g.lineTo(x-15,y);g.fill()}},
  brand:(g,f,c,t)=>text(g,String(t||'').toUpperCase(),128,f?118:92,f?34:44,c,170),
  zip:(g,f,c)=>{if(f){g.fillStyle=c;g.fillRect(125,20,6,236);g.fillRect(64,150,34,3);g.fillRect(158,150,34,3)}},
  suit:(g,f,c)=>{if(!f)return;g.fillStyle='#f5f5f2';g.beginPath();g.moveTo(92,0);g.lineTo(164,0);g.lineTo(130,150);g.lineTo(126,150);g.fill();g.fillStyle=c;g.beginPath();g.moveTo(120,26);g.lineTo(136,26);g.lineTo(133,40);g.lineTo(139,128);g.lineTo(128,146);g.lineTo(117,128);g.lineTo(123,40);g.fill();g.strokeStyle='#0007';g.lineWidth=3;for(const s of[-1,1]){g.beginPath();g.moveTo(128+s*38,0);g.lineTo(128+s*46,60);g.lineTo(128+s*2,152);g.stroke()}g.fillStyle='#0009';for(const y of[168,198]){g.beginPath();g.arc(132,y,3,0,7);g.fill()}},
  vest:(g,f,c)=>{g.fillStyle=c;g.fillRect(0,0,256,256);g.fillStyle='#f2f4ee';g.fillRect(0,130,256,22);for(const x of[70,164])g.fillRect(x,0,20,256)},
  badge:(g,f,c,t)=>{g.fillStyle='#e8ebe6';g.fillRect(0,118,256,12);if(f){g.fillStyle='#e7c24a';g.beginPath();g.arc(162,84,10,0,7);g.fill();text(g,t||'',86,86,20,c,70)}else text(g,t||'',128,86,40,c)},
  medic:(g,f,c,t)=>{g.fillStyle=c;if(f){g.fillRect(150,74,26,8);g.fillRect(159,65,8,26)}else{g.fillRect(96,70,64,20);g.fillRect(118,48,20,64)}g.fillRect(0,150,256,14)},
  apron:(g,f,c)=>{if(f){g.fillStyle=c;g.fillRect(66,60,124,196);g.fillRect(86,0,10,64);g.fillRect(160,0,10,64);g.fillStyle='#0002';g.fillRect(92,160,72,4)}},
  race:(g,f,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,40);g.lineTo(256,110);g.lineTo(256,150);g.lineTo(0,80);g.fill();for(let i=0;i<16;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#111':'#fff';g.fillRect(i*16,170+j*12,16,12)}if(!f)text(g,'26',128,60,56,'#fff')}
};
export function atlasCanvas(L,F,size=512){
  const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');g.scale(size/512,size/512);const R=rnd((L.seed||7)*97+13);
  const sk=SKINS[L.skin??2],dk=mix(sk,'#5a1f10',.28),hc=HAIRCOL[L.hairCol??0];
  g.fillStyle='#fff';g.fillRect(0,0,512,512);
  // лицо
  g.save();g.beginPath();g.rect(0,0,256,256);g.clip();g.fillStyle=sk;g.fillRect(0,0,256,256);
  const V=D.eyes[vi(L)],ax=V[0][2]-.1,px=(x,z)=>128+Math.atan2(x,z-ax)/4.2*256,py=y=>256-(y-(V[0][1]-.24))/.36*256;
  const ex=px(V[0][0],V[0][2]+.012),ey=py(V[0][1]),my=py(V[1][1]),dx=ex-128;
  const blob=(x,y,rx,ry,col,a)=>{const q=g.createRadialGradient(0,0,0,0,0,1);const k=new THREE.Color(col),s=`${k.getStyle().slice(4,-1)}`;q.addColorStop(0,`rgba(${s},${a})`);q.addColorStop(1,`rgba(${s},0)`);g.save();g.translate(x,y);g.scale(rx,ry);g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()};
  for(let i=0;i<260;i++)blob(R()*256,R()*256,5+R()*9,5+R()*9,R()<.5?dk:mix(sk,'#ffffff',.3),.05);
  for(const s of[-1,1]){blob(128+s*dx*1.15,ey+34,20,15,'#c4523c',L.sex?.20:.10);blob(128+s*dx,ey+1,15,10,dk,.42);blob(128+s*dx,ey-9,15,7,dk,.25)}
  blob(128,ey+33,12,7,dk,.35);blob(128,my+15,16,6,dk,.28);
  if(L.beard){const k=L.beard>1;for(let i=0;i<70;i++){const a=i/69*2-1;blob(128+a*60,my+14-Math.abs(a)**2.4*38,17,k?25:21,hc,k?.20:.085)}blob(128,my-11,24,7,hc,k?.55:.2);g.fillStyle=hc;for(let i=0;i<(k?2600:1200);i++){const a=R()*2-1,x=128+a*62,y=my-13-Math.abs(a)**2.4*36+R()*46;if(Math.abs(x-128)<13&&Math.abs(y-my)<6)continue;g.globalAlpha=k?.34:.12;g.fillRect(x,y,.8,2.4)}g.globalAlpha=1}
  const lip=L.sex?mix(sk,'#b3273a',.62):mix(sk,'#8f4436',.42);g.fillStyle=lip;g.beginPath();g.moveTo(128-13,my);g.quadraticCurveTo(128-5,my-6,128,my-3.5);g.quadraticCurveTo(128+5,my-6,128+13,my);g.quadraticCurveTo(128,my+9,128-13,my);g.fill();g.strokeStyle=mix(lip,'#2a0c08',.55);g.lineWidth=1.4;g.beginPath();g.moveTo(128-13,my);g.quadraticCurveTo(128,my+1.6,128+13,my);g.stroke();
  g.lineCap='round';for(const s of[-1,1]){g.strokeStyle=mix(hc,sk,.25);for(let i=0;i<26;i++){const t=i/25,x=dx-12+t*28,y=ey-14-Math.sin(t*2.5)*(L.sex?7:5.5)+t*2,w=(L.sex?3.4:5.6)*(1-t*.6);g.lineWidth=1.3;g.globalAlpha=.85;g.beginPath();g.moveTo(128+s*x,y+w*.5);g.lineTo(128+s*(x+2.5+t*2),y-w*.5);g.stroke()}g.globalAlpha=1;g.strokeStyle='#1b1210';g.lineWidth=L.sex?2.2:1.2;g.globalAlpha=L.sex?.95:.6;g.beginPath();g.moveTo(128+s*(dx-9),ey-1);g.quadraticCurveTo(128+s*dx,ey-8,128+s*(dx+11),ey-2);g.stroke();g.globalAlpha=1}
  g.restore();
  // грудь и спина
  for(const f of[1,0]){g.save();g.translate(256,f?0:256);g.beginPath();g.rect(0,0,256,256);g.clip();g.fillStyle=F.topCol;g.fillRect(0,0,256,256);for(let i=0;i<2600;i++){g.fillStyle=R()<.5?'#00000009':'#ffffff0b';g.fillRect(R()*256,R()*256,.8,1+R()*5)}(ARTS[F.art||'']||ARTS[''])(g,f,F.artCol||'#fff',F.txt);g.restore()}
  // кожа, волосы, ткань, глаза
  g.fillStyle=sk;g.fillRect(0,256,128,128);for(let i=0;i<120;i++)blob(R()*128,256+R()*128,8,8,dk,.05);
  g.fillStyle='#e6e6e6';g.fillRect(128,256,128,128);for(let i=0;i<900;i++){g.fillStyle=R()<.55?'#00000030':'#ffffff40';g.fillRect(128+R()*128,256,1,128)}
  g.fillStyle='#fdfdfd';g.fillRect(0,384,128,128);for(let i=0;i<1500;i++){g.fillStyle=R()<.5?'#0000000f':'#ffffff22';g.fillRect(R()*128,384+R()*128,1,3+R()*6)}
  g.fillStyle='#fff';g.fillRect(128,384,64,128);g.fillStyle='#efe9e4';g.fillRect(192,384,64,64);g.fillStyle='#1a100c';g.beginPath();g.arc(224,416,14.5,0,7);g.fill();g.fillStyle=EYECOL[L.eye??0];g.beginPath();g.arc(224,416,13,0,7);g.fill();g.fillStyle='#050404';g.beginPath();g.arc(224,416,6.5,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(228.500,411,2.600,0,7);g.fill();
  return c;
}
const atlas=(L,F,size)=>{const t=new THREE.CanvasTexture(atlasCanvas(L,F,size));t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
const vi=L=>(L.sex?1:0)+(L.old?2:0);
/* ---------- сборка тела ---------- */
function extras(F,b,lod,body){const sg=lod==null?n=>n:n=>Math.max(4,Math.round(n/(lod>1?3.2:lod?2.2:1.4))); // шапки, очки, рюкзак, часы: жёсткие предметы на костях
  const o=[],h=b.head,add=(bone,geo,col,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz)));o.push([bone,geo,lin(col)])};
  const top=h.y+.17,hz=h.z+.045,cap=c=>add('head',new THREE.SphereGeometry(.104,sg(20),sg(8),0,7,0,1.45),c,0,top-.075,hz-.02,-.10,0,0,.98,1.05,1.16);
  const H=F.hatCol||'#222';
  if(F.hat==='cap'){cap(H);add('head',new THREE.CylinderGeometry(.092,.1,.012,sg(18),1,false,-1.25,2.5),H,0,top-.052,hz+.075,.16,0,0,1,1,1.15)}
  if(F.hat==='beanie'){cap(H);add('head',new THREE.CylinderGeometry(.106,.108,.05,sg(20)),mix(H,'#000000',.15),0,top-.055,hz-.015,-.12,0,0,.98,1,1.15)}
  if(F.hat==='doppi'){add('head',new THREE.CylinderGeometry(.074,.103,.085,4,1),H,0,top+.005,hz-.015,-.06,.785,0);add('head',new THREE.CylinderGeometry(.1,.106,.022,sg(20)),'#efece2',0,top-.045,hz-.015,-.06,0,0,1,1,1.12)}
  if(F.hat==='helmet'){add('head',new THREE.SphereGeometry(.125,sg(20),sg(10),0,7,0,1.7),H,0,top-.085,hz-.012,0,0,0,1,1.02,1.14);add('head',new THREE.CylinderGeometry(.134,.14,.012,sg(24)),H,0,top-.085,hz+.01,.05,0,0,1,1,1.16)}
  if(F.hat==='police'){add('head',new THREE.CylinderGeometry(.14,.105,.05,sg(22)),H,0,top+.01,hz-.01,.06);add('head',new THREE.CylinderGeometry(.106,.104,.045,sg(22)),'#12141a',0,top-.03,hz-.015,.02,0,0,1,1,1.1);add('head',new THREE.CylinderGeometry(.088,.096,.01,sg(18),1,false,-1.15,2.3),'#0b0c10',0,top-.052,hz+.06,.35);add('head',new THREE.SphereGeometry(.017,sg(8),sg(6)),'#e7c24a',0,top-.005,hz+.115)}
  if(F.hat==='chef'){add('head',new THREE.CylinderGeometry(.1,.104,.12,sg(20)),'#f5f5f2',0,top+.01,hz-.015);add('head',new THREE.SphereGeometry(.13,sg(18),sg(10)),'#f5f5f2',0,top+.09,hz-.015,0,0,0,1,.5,1)}
  if(F.hat==='racer'){add('head',new THREE.SphereGeometry(.148,sg(24),sg(14)),H,0,top-.085,hz+.005,0,0,0,.94,1.05,1.06);add('head',new THREE.SphereGeometry(.151,sg(20),sg(6),.82,1.5,1.28,.5),'#15181d',0,top-.085,hz+.005,0,0,0,.94,1.05,1.06)}
  if(F.glasses){const e=b.eye,g=F.glasses==='dark'?'#101114':'#3b3f45';for(const s of[-1,1]){add('head',new THREE.CylinderGeometry(.0245,.0245,.005,sg(14)),g,s*e[0]*1.08,e[1]-.002,e[2]+.03,Math.PI/2,0,s*.1);add('head',new THREE.BoxGeometry(.004,.006,.1),g,s*(e[0]*1.08+.03),e[1]+.004,e[2]-.028)}add('head',new THREE.BoxGeometry(.03,.004,.004),g,0,e[1]+.003,e[2]+.034)}
  if(F.bag){/* рюкзак: мягкие края, карманы, молнии, ручка и лямки */const s=b.spine_03,c=F.bag,d=mix(c,'#000000',.28),l=mix(c,'#ffffff',.10),Z='#8d9296',rb=(w,h,t,q,n=6)=>{const G=new THREE.BoxGeometry(w,h,t,sg(n),sg(n+2),sg(4)),p=G.attributes.position,N=G.attributes.normal,H=[w/2-q,h/2-q,t/2-q];for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)],k=v.map((x,j)=>Math.max(-H[j],Math.min(H[j],x))),e=v.map((x,j)=>x-k[j]),L=Math.hypot(...e)||1;if(Math.hypot(...e)>1e-5){p.setXYZ(i,...k.map((x,j)=>x+e[j]/L*q));N.setXYZ(i,...e.map(x=>x/L))}}return G},A=(G,col,x,y,z,rx=0,ry=0,rz=0)=>add('spine_03',G,col,x,s.y+y,s.z+z,rx,ry,rz);
    A(rb(.31,.44,.17,.07),c,0,-.02,-.185,.03);A(rb(.25,.19,.075,.032),l,0,-.115,-.282,.02);A(rb(.21,.10,.05,.022,4),c,0,.075,-.272,.05);for(const k of[-1,1])A(rb(.05,.17,.10,.022,4),d,k*.163,-.125,-.185);
    A(new THREE.BoxGeometry(.20,.006,.006),Z,0,-.028,-.321,.02);A(new THREE.BoxGeometry(.17,.005,.005),Z,0,.117,-.294);A(new THREE.TorusGeometry(.147,.0035,sg(5),sg(24),Math.PI),Z,0,.045,-.232,.03);A(new THREE.BoxGeometry(.006,.03,.006),'#d9dcdd',.08,-.044,-.323);A(new THREE.TorusGeometry(.034,.0075,sg(6),sg(12),Math.PI),d,0,.195,-.135);
    /* лямки лежат на теле: точки берутся с самой одежды */{const P=body.pos,Q=body.mk,sf=(x,y,g)=>{let m=-9;for(let i=0;i<Q.length;i++)if(Q[i]===1&&Math.abs(P[i*3]-x)<.035&&Math.abs(P[i*3+1]-y)<.03)m=Math.max(m,g*P[i*3+2]);return m>-9?m*g:null},tp=x=>{let m=0,z=0;for(let i=0;i<Q.length;i++)if(Q[i]===1&&Math.abs(P[i*3]-x)<.03&&P[i*3+1]>m){m=P[i*3+1];z=P[i*3+2]}return[m,z]};for(const k of[-1,1]){const x=k*.105,[ty,tz]=tp(x),L=[];for(const y of[ty-.10,ty-.04]){const z=sf(x,y,-1);if(z!==null)L.push([x,y,z-.016,0,.2,-1])}L.push([x,ty+.014,tz,0,1,0]);for(let i=0;i<11;i++){const y=ty-.035-i*.040,X=x+k*(i<7?i*.004:.024+(i-6)*.0135),z=sf(X,y,1);if(z!==null)L.push([X,y,z+.013,i>8?k*.5:0,.15,1])}const n=L.length,p=[],N=[],I=[];if(n<5)continue;for(const[X,Y,Z_,a,b_,c_]of L){const l=Math.hypot(a,b_,c_);for(const[e,q]of[[-.029,-.008],[-.024,0],[.024,0],[.029,-.008]]){p.push(X+e,Y+b_/l*q,Z_+c_/l*q);N.push(e*12,b_/l,c_/l)}}for(let i=1;i<n;i++)for(let j=0;j<3;j++){const u=(i-1)*4+j,w=i*4+j;I.push(u,w,u+1,u+1,w,w+1)}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setIndex(I);o.push(['spine_03',G,lin(d)]);const m=L[n-6];add('spine_03',new THREE.BoxGeometry(.062,.024,.012),'#8d9296',m[0],m[1],m[2]+.004)}}}
  if(F.duty){/* жезл в руке, кобура и наручники на поясе */const h=b.hand_r,p=b.pelvis;for(let i=0;i<7;i++)add('hand_r',new THREE.CylinderGeometry(.019,.019,.062,sg(10)),i<2?'#15171a':i%2?'#f4f4ef':'#1b1d20',h.x-.01,h.y-.06-i*.06,h.z+.03);add('pelvis',new THREE.CylinderGeometry(.176,.176,.05,sg(24)),'#15171a',0,p.y+.07,p.z,0,0,1,1,.78);add('pelvis',new THREE.BoxGeometry(.05,.17,.1),'#15171a',-.185,p.y-.02,p.z+.0);add('pelvis',new THREE.BoxGeometry(.036,.07,.05),'#2b3036',-.187,p.y+.085,p.z+.0);for(const s of[0,1])add('pelvis',new THREE.TorusGeometry(.03,.007,sg(6),sg(14)),'#cfd5d9',.155,p.y+.03-s*.045,p.z+.09,0,1.1,0);add('pelvis',new THREE.BoxGeometry(.05,.1,.04),'#23272c',.18,p.y+.03,p.z-.02)}
  if(F.watch){const w=b.hand_l;add('lowerarm_l',new THREE.CylinderGeometry(.034,.034,.026,sg(14)),F.watch,w.x,w.y+.035,w.z);add('lowerarm_l',new THREE.CylinderGeometry(.025,.025,.014,sg(14)),'#0b2f33',w.x+.03,w.y+.035,w.z,0,0,1.57)}
  if(F.sbag){const w=b.hand_l,c=F.sbag;add('hand_l',new THREE.BoxGeometry(.11,.26,.24),c,w.x+.02,w.y-.33,w.z+.01);add('hand_l',new THREE.BoxGeometry(.114,.06,.12),'#f4f1ea',w.x+.02,w.y-.30,w.z+.01);add('hand_l',new THREE.BoxGeometry(.012,.13,.012),mix(c,'#000000',.25),w.x+.02,w.y-.14,w.z-.06);add('hand_l',new THREE.BoxGeometry(.012,.13,.012),mix(c,'#000000',.25),w.x+.02,w.y-.14,w.z+.08)}
  if(F.mask)add('head',new THREE.SphereGeometry(.07,sg(14),sg(8),-.9+Math.PI/2*-1,1.8,1.2,.9),F.mask,0,b.eye[1]-.06,b.eye[2]-.015);
  return o;
}
export const DEFLOOK={sex:0,skin:2,hair:'h_short',hairCol:0,eye:0,beard:0,old:0,h:1,seed:7};
export const DEFFIT={top:'tshirt',topCol:'#f2f2ef',art:'logo',artCol:'#16181c',bot:'jeans',botCol:'#33527d',shoes:'#f2f2f0',sole:'#ffffff'};
const HLA=[0,.45,.85,1.25,1.65,2.05,2.5,3.15],HLE=[.50,.48,.26,.20,.02,-.30,-.42,-.42],hline=a=>{let i=0;while(i<6&&HLA[i+1]<a)i++;return HLE[i]+(HLE[i+1]-HLE[i])*Math.min(1,(a-HLA[i])/(HLA[i+1]-HLA[i]))};
/* форма тела: список точек общий, а треугольников меньше для дальних людей (lods: null — полная модель, 0, 1, 2 — всё легче) */
export function bodyGeo(look={},fit={},lods=[null]){
  const L={...DEFLOOK,...look},F={...DEFFIT,...fit},V=vi(L),bp=D.bones.map(q=>new THREE.Vector3(...q.x[V])),bm={};D.bones.forEach((q,i)=>bm[q.n]=bp[i]);bm.eye=D.eyes[V][0];
  const names=['head','hand_l','hand_r','eye_l','eye_r',F.top,F.bot,'shoes'];if(F.top==='tshirt')names.push('arms');if(F.bot!=='jeans')names.push('calves');
  const hidden=['police','racer','helmet','beanie','cap','chef'].includes(F.hat)&&['h_curly','h_top','h_short'].includes(L.hair);if(L.hair&&D.map[L.hair]&&F.hat!=='racer')names.push(hidden?'h_buzz':L.hair);
  const E=D.eyes[V],ax=E[0][2]-.1,topc=lin(F.topCol),botc=lin(F.botCol),shc=lin(F.shoes),soc=lin(F.sole||'#fff'),hc=lin(HAIRCOL[L.hairCol]);
  const armB=new Set(['upperarm_l','upperarm_r','lowerarm_l','lowerarm_r','hand_l','hand_r'].map(n=>D.ix[n])),sl=lin(F.sleeve||F.topCol),yW=bm.spine_01.y-.16,yN=bm.neck_01.y+.02;
  const R=lods.map(()=>({pos:[],nor:[],uv:[],col:[],si:[],sw:[],mk:[],idx:[]}));
  for(const n of names){const m=D.map[n];if(!m)continue;const HL=/^h_/.test(n);
    const P=new Int16Array(B,m.p[V],m.v*3),T0=new Uint16Array(B,m.i,m.t*3),O=new Uint8Array(B,m.o,m.v),BI=new Uint8Array(B,m.b,m.v*4),BW=new Uint8Array(B,m.w,m.v*4),N=new Float32Array(m.v*3);
    for(let t=0;t<T0.length;t+=3){const a=T0[t]*3,b=T0[t+1]*3,c=T0[t+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const k of[a,b,c]){N[k]+=x;N[k+1]+=y;N[k+2]+=z}}
    for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}
    lods.forEach((lod,li)=>{const{pos,nor,uv,col,si,sw,mk,idx}=R[li],T=lod==null||!m.l?T0:new Uint16Array(B,m.l[lod*2],m.l[lod*2+1]*3),seen=new Map();
    const vert=(i,k)=>{const key=i*8+k;let r=seen.get(key);if(r!==undefined)return r;r=pos.length/3;seen.set(key,r);
      const x=P[i*3]/1000;let y=P[i*3+1]/1000,z=P[i*3+2]/1000;/* линия роста волос ниже: лоб обычной высоты */if(HL){const f=Math.max(0,Math.min(1,(z-ax-.012)/.06));y-=.021*f*f*(3-2*f);z+=.002*f}const a0=Math.pow(O[i]/255,.9)*.86+.14,ao=lod==null||k<2||k>4?a0:.88+.12*a0;pos.push(x,y,z);nor.push(N[i*3],N[i*3+1],N[i*3+2]);
      let u=.31,v=.12,c=[1,1,1],q=0;
      if(k===0){const th=Math.max(-2.05,Math.min(2.05,Math.atan2(x,z-ax)));u=(.5+th/4.2)*.5;v=1-(256-Math.max(2,Math.min(254,(y-(E[0][1]-.24))/.36*256)))/512}
      else if(k===1){u=.02+(x+.5)*.2;v=.27+Math.min(y/2,1)*.2}
      else if(k===2||k===3){const a=Math.max(.01,Math.min(.99,.5+x/.42*(k===2?1:-1))),b=Math.max(.01,Math.min(.99,(y-yW)/(yN-yW)));u=.5+a*.5;v=(k===2?.5:0)+b*.5;q=1}
      else if(k===4){u=.02+((Math.abs(x)*1.1+z*.6+1)%1)*.2;v=.02+Math.min(y/1.6,1)*.2;c=n==='shoes'?(y<.024||y<.034&&z>.1?soc:shc):n===F.top?(armB.has(BI[i*4])?sl:topc):botc;q=n==='shoes'?0:n===F.top?(F.sleeve&&armB.has(BI[i*4])?0:1):2}
      else if(k===5){const a=Math.abs(Math.atan2(x,z-ax))/Math.PI;u=.25+(.02+a*.96)*.25;v=.26+Math.min(1,Math.max(0,(y-E[0][1]+.4)/.6))*.22;c=hc}
      else if(k===6){const e=E[0],cx=n==='eye_l'?e[0]:-e[0];u=.4375+(x-cx)/.0138*.0625*.95;v=.1875+(y-e[1])/.0138*.0625*.95;u=Math.max(.378,Math.min(.497,u));v=Math.max(.128,Math.min(.247,v))}
      uv.push(u,v);col.push(c[0]*ao,c[1]*ao,c[2]*ao);mk.push(q);for(let q=0;q<4;q++){si.push(BI[i*4+q]);sw.push(BW[i*4+q]/255)}return r};
    for(let t=0;t<T.length;t+=3){const a=T[t],b=T[t+1],c=T[t+2];let k;const cz=(P[a*3+2]+P[b*3+2]+P[c*3+2])/3000,cx=(P[a*3]+P[b*3]+P[c*3])/3000,cy=(P[a*3+1]+P[b*3+1]+P[c*3+1])/3000;
      if(m.uv==='face'){const dx=cx,dy=cy-E[0][1]-.025,dz=cz-ax+.005,az=Math.abs(Math.atan2(dx,dz)),el=Math.atan2(dy,Math.hypot(dx,dz));k=L.hair&&F.hat!=='racer'&&el>hline(az)+.03?5:Math.abs(Math.atan2(cx,cz-ax))<1.95&&cy>E[0][1]-.22?0:1}else if(m.uv==='skin')k=1;else if(m.uv==='eye')k=6;else if(m.uv==='hair')k=5;
      else if(m.uv==='torso'&&!armB.has(BI[a*4])&&!armB.has(BI[b*4])&&!armB.has(BI[c*4]))k=N[a*3+2]+N[b*3+2]+N[c*3+2]>0?2:3;else k=4;
      idx.push(vert(a,k),vert(b,k),vert(c,k))}})
  }
  lods.forEach((lod,li)=>{const{pos,nor,uv,col,si,sw,mk,idx}=R[li];for(const[bone,g,c]of extras(F,bm,lod,{pos,mk})){const o=pos.length/3,p=g.attributes.position,n=g.attributes.normal,b=D.ix[bone];for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i));uv.push(.31,.12);col.push(...c);mk.push(0);si.push(b,0,0,0);sw.push(1,0,0,0)}const q=g.index;for(let i=0;i<q.count;i++)idx.push(o+q.getX(i));g.dispose()}});
  return{L,F,V,bp,bm,R}}
export const bones0=V=>D.bones.map(q=>new THREE.Vector3(...q.x[V]));
const near=(mat,L,F)=>{const U={uEy:{value:new THREE.Vector2()},uHd:{value:9},uBg:{value:0},uBl:{value:0},uSk:{value:new THREE.Color(SKINS[L.skin??2]).multiplyScalar(.82)}};mat.userData.u=U;mat.customProgramCacheKey=()=>'human2';mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
  s.fragmentShader=`varying vec3 vO;uniform float uBl,uHd,uBg;uniform vec2 uEy;uniform vec3 uSk;float h1(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
  vec3 bmp(vec3 sp,vec3 N,float h,float fd){vec3 a=dFdx(sp),b=dFdy(sp),r=cross(b,N),t=cross(N,a);float d=dot(a,r)*fd;vec3 g=sign(d)*(dFdx(h)*r+dFdy(h)*t);return normalize(abs(d)*N-g);}\n`+s.fragmentShader
  .replace('#include <map_fragment>',`vec2 q=vMapUv;if(vO.y>uHd||uHd<5.&&(q.x>.5||q.x<.25&&q.y<.25&&vO.y>.84)||uBg>.5&&q.x>.25&&q.x<.375&&q.y<.25&&abs(vO.x)<.26&&vO.y>.8&&vO.y<1.62)discard;diffuseColor*=texture2D(map,q+uEy*step(.375,q.x)*step(q.x,.5)*step(.125,q.y)*step(q.y,.25));
  float kF=step(q.x,.5)*step(.5,q.y),kS=step(q.x,.25)*step(.25,q.y)*step(q.y,.5),kH=step(.25,q.x)*step(q.x,.5)*step(.25,q.y)*step(q.y,.5),kE=step(.375,q.x)*step(q.x,.5)*step(.125,q.y)*step(q.y,.25),kC=step(.5,q.x)+step(q.x,.25)*step(q.y,.25),kP=step(.25,q.x)*step(q.x,.375)*step(q.y,.25);
  float px=fwidth(vO.y)+fwidth(vO.x)+fwidth(vO.z),hh=0.;
  if(kC>.5){/* складки: у подмышек, на поясе, под коленом и у щиколоток */float w=.35+1.1*exp(-pow((vO.y-1.02)*9.,2.))+1.2*exp(-pow((vO.y-.50)*8.,2.))+1.3*exp(-pow((vO.y-.13)*10.,2.))+.8*smoothstep(.13,.2,abs(vO.x))*smoothstep(1.1,1.35,vO.y);float f1=n3(vec3(vO.x*7.+vO.y*3.,vO.y*26.+vO.x*9.,vO.z*7.)),f2=n3(vO*vec3(17.,46.,17.)+4.);hh=(f1*.0062+f2*.0022)*w;diffuseColor.rgb*=.90+.16*mix(.6,f1,min(1.,w));
    float den=step(vO.y,1.0);float tw=mix(sin(vO.y*2600.)*sin((vO.x+vO.z)*2600.),sin((vO.y*1.0+vO.x*.9+vO.z*.9)*2300.),den);float fade=smoothstep(.0016,.0005,px);diffuseColor.rgb*=1.+tw*fade*mix(.035,.085,den);hh+=tw*fade*.00006;
    if(den>.5){diffuseColor.rgb*=1.+.22*smoothstep(.35,.75,n3(vO*vec3(6.,4.,6.)))*step(0.,vO.z)*smoothstep(.95,.6,vO.y);}}
  if(kF+kS>.5){float p1=n3(vO*900.),p2=n3(vO*260.),fd=smoothstep(.0022,.0006,px);hh=(p1*.00022+p2*.00035)*fd;diffuseColor.rgb*=1.+(p2-.5)*.10*fd;diffuseColor.r*=1.+.05*n3(vO*38.);}
  if(kH>.5){float a=atan(vO.x,vO.z-.02)*46.,st=n3(vec3(a,vO.y*16.,3.))*.6+n3(vec3(a*3.3,vO.y*30.,7.))*.4;diffuseColor.rgb*=.66+.72*st;hh=st*.0015;}
  if(kE>.5){float lid=(q.y-.125)/.125;float c=smoothstep(1.02-uBl*1.1,1.-uBl*1.1,lid);diffuseColor.rgb=mix(diffuseColor.rgb*smoothstep(1.,.70,lid+.05)*.35+diffuseColor.rgb*.65,uSk,c*step(.01,uBl));}`)
  .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  roughnessFactor=mix(roughnessFactor,.52,min(1.,kF+kS));roughnessFactor=mix(roughnessFactor,.44,kH);roughnessFactor=mix(roughnessFactor,.07,kE*(1.-uBl));roughnessFactor=mix(roughnessFactor,.93,min(1.,kC));`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  if(hh>0.)normal=bmp(-vViewPosition,normal,hh,faceDirection);`)
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  /* свет чуть проходит сквозь кожу: тени тёплые */totalEmissiveRadiance+=diffuseColor.rgb*vec3(.055,.014,.008)*min(1.,kF+kS);`)}};
export function makeHuman(look={},fit={},opt={}){
  const{L,F,V,bp,bm,R:[{pos,nor,uv,col,si,sw,idx}]}=bodyGeo(look,fit,[opt.lod??null]),E=D.eyes[V];
  for(let i=0;i<nor.length;i+=3)if(!(nor[i]*nor[i]+nor[i+1]*nor[i+1]+nor[i+2]*nor[i+2]>.5)){nor[i]=0;nor[i+1]=1;nor[i+2]=0}Batch.check({p:pos,n:nor,i:idx});const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setAttribute('color',new THREE.Float32BufferAttribute(col,3));G.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));G.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));G.setIndex(idx);
  G.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.95,0),1.5);
  const mat=new THREE.MeshStandardMaterial({map:atlas(L,F,opt.low?256:opt.hi||512),vertexColors:true,roughness:.72,metalness:0}),hu=opt.low?null:near(mat,L,F),mesh=new THREE.SkinnedMesh(G,mat),bones=D.bones.map((q,i)=>{const b=new THREE.Bone();b.name=q.n;b.position.copy(bp[i]);if(q.p>=0)b.position.sub(bp[q.p]);return b});
  D.bones.forEach((q,i)=>{if(q.p>=0)bones[q.p].add(bones[i])});mesh.add(bones[0]);mesh.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones));mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=true;
  const root=new THREE.Group();root.add(mesh);root.scale.setScalar(L.h||1);
  const H={root,mesh,bl:mat.userData.u?.uBl,ey:mat.userData.u?.uEy,hd:mat.userData.u?.uHd,bg:mat.userData.u?.uBg,nk:bm.neck_01.y-.30,look:L,fit:F,b:{},hip0:bones[0].position.clone(),anim:newAnim(),dispose(){G.dispose();mat.map.dispose();mat.dispose();mesh.skeleton.dispose();root.removeFromParent()}};D.bones.forEach((q,i)=>H.b[q.n]=bones[i]);H.eyeY=E[0][1];return H;
}
/* ---------- движения ---------- */
const KT=[0,.1,.25,.4,.52,.62,.74,.87,1],cv=(k,p)=>{p-=Math.floor(p);let i=0;while(i<7&&KT[i+1]<p)i++;const t=(p-KT[i])/(KT[i+1]-KT[i]),n=j=>k[(j+8)%8],a=n(i-1),b=n(i),c=n(i+1),d=n(i+2);return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))};
const WK={hip:[28,24,10,-4,-13,-9,14,28],knee:[4,17,10,5,17,42,60,24],ank:[2,-5,4,9,-2,-17,-4,2]},RN={hip:[34,30,6,-16,-12,18,48,44],knee:[16,38,30,16,44,92,82,32],ank:[6,14,8,-22,-14,-4,4,6]};
export const newAnim=()=>({ph:0,t:Math.random()*9,c:{},act:'',actT:0,y:0});
const DG=Math.PI/180;
/* st: {speed, mode:'walk|sit|drive|fly|carry|phone|type|lie', act:'wave|...', look, steer} */
export function animate(H,dt,st={}){
  const A=H.anim,b=H.b,T={};A.t+=dt;if(H.bl){/* моргание раз в несколько секунд */A.bt=(A.bt??2)-dt;if(A.bt<-.17)A.bt=1.6+Math.random()*3.6;H.bl.value=A.bt<0?Math.sin(-A.bt/.17*3.1416):0;/* взгляд бегает: точка, пауза, другая точка */A.et=(A.et??1)-dt;if(A.et<0){A.et=.5+Math.random()*2.4;A.ex=(Math.random()-.5)*.022;A.ez=(Math.random()-.5)*.009}const E=H.ey.value;E.x+=((A.ex||0)-E.x)*Math.min(1,dt*22);E.y+=((A.ez||0)-E.y)*Math.min(1,dt*22)}const v=st.speed||0,run=Math.min(1,Math.max(0,(v-2.400)/2.200)),mv=Math.min(1,v/.9),mode=st.mode||'walk',str=v<.05?1:(1.18+(v-1.2)*.36)*(1-run)+(1.750+v*.2)*run;
  A.ph=(A.ph+dt*v/str*(st.back?-1:1))%1;const p=A.ph,br=Math.sin(A.t*1.700),set=(n,x=0,y=0,z=0)=>{T[n]=[x,y,z]};let hy=0,hz=0;
  const leg=(s,o)=>{const q=p+o,g=k=>(cv(WK[k],q)*(1-run)+cv(RN[k],q)*run)*mv;set('thigh_'+s,-g('hip')*DG+(1-mv)*-.02,0,(s==='l'?1:-1)*.02);set('calf_'+s,g('knee')*DG+(1-mv)*.04);set('foot_'+s,-g('ank')*DG-(1-mv)*.02);set('ball_'+s,-Math.max(0,cv(WK.hip,q)<-6?.35:0)*mv)};leg('l',0);leg('r',.5);
  const sw=Math.cos(p*6.283),am=(.36*(1-run)+.72*run)*mv,el=(.22*(1-run)+1.50*run)*mv+.14*(1-mv);
  set('upperarm_l',sw*am-.05*run+br*.012,0,.05+.05*run);set('upperarm_r',-sw*am-.05*run+br*.012,0,-.05-.05*run);set('lowerarm_l',-el-Math.max(0,-sw)*.25*mv);set('lowerarm_r',-el-Math.max(0,sw)*.25*mv);set('hand_l',-.05,0,0);set('hand_r',-.05,0,0);
  for(const s of['l','r']){set('index_01_'+s,0,0,(s==='l'?-1:1)*(.25+.7*run*mv));set('index_02_'+s,0,0,(s==='l'?-1:1)*(.3+.8*run*mv));set('thumb_01_'+s,0,0,0);set('clavicle_'+s,0,0,0)}
  hy=-Math.abs(Math.sin(p*6.283))*(.028*(1-run)+.015*run)*mv-.03*run*mv+Math.sin(p*12.566)*.022*run*mv+br*.002;
  set('pelvis',(.03+.07*run)*mv,-sw*.09*mv,Math.sin(p*6.283)*.04*mv);set('spine_01',(.02+.07*run)*mv,sw*.05*mv);set('spine_02',br*.008+.03*run*mv,sw*.06*mv);set('spine_03',br*.010,sw*.05*mv);set('neck_01',-.03-.06*run*mv,-sw*.02*mv);set('head',-(st.pitch||0)*.6-.04*run,(st.look||0)+Math.sin(A.t*.37)*.10*(1-mv));
  if(mode==='sit'||mode==='drive'){hy=0;const d=mode==='drive';set('pelvis',-.16);set('spine_01',-.02);set('spine_02',.04);set('spine_03',.03);for(const[s,k]of[['l',1],['r',-1]]){set('thigh_'+s,-1.42,0,k*(d?.12:.10));set('calf_'+s,d?1.02:1.42);set('foot_'+s,d?.18:.04);set('ball_'+s);if(d){const q=(st.steer||0)*k;set('upperarm_'+s,-1.02+q*.14,0,k*(.10+q*.05));set('lowerarm_'+s,-.62-q*.10,0,0);set('hand_'+s,.12)}else{set('upperarm_'+s,-.42,0,k*.06);set('lowerarm_'+s,-.95);}}}
  if(mode==='ride'){/* верхом на мотоцикле: руки на руле, ноги обнимают бак */hy=0;const S=st.st,sp=S==='sport',cr=S==='cruiser',L=sp?.62:S==='enduro'?.16:cr?.0:.26,q=(st.steer||0);set('pelvis',L*.7);set('spine_01',L*.25);set('spine_02',L*.2);set('spine_03',L*.1);set('neck_01',-L*.45);set('head',-L*.5);for(const[s,k]of[['l',1],['r',-1]]){set('thigh_'+s,(cr?-1.32:sp?-1.2:-1.28)-L*.7,0,k*.27);set('calf_'+s,cr?.72:sp?1.95:1.5);set('foot_'+s,cr?.1:sp?.45:.2);set('ball_'+s);set('upperarm_'+s,(cr?-.98:sp?-.98:-.86)-L*.55+q*k*.3,0,k*(cr?.3:.24));set('lowerarm_'+s,cr?-.28:sp?-.42:-.4,0,0);set('hand_'+s,.1)}}
  if(mode==='type'){for(const[s,k]of[['l',1],['r',-1]]){set('upperarm_'+s,-.62,0,k*.02);set('lowerarm_'+s,-.95+Math.sin(A.t*17+k)*.03);set('hand_'+s,.10+Math.sin(A.t*21+k*2)*.08)}set('head',.25)}
  if(mode==='carry'){for(const[s,k]of[['l',1],['r',-1]]){set('upperarm_'+s,-.55,0,-k*.03);set('lowerarm_'+s,-1.02);set('hand_'+s,-.1)}}
  if(mode==='fly'){const w=Math.sin(A.t*2);for(const[s,k]of[['l',1],['r',-1]]){set('thigh_'+s,.10+w*.04*k,0,k*.04);set('calf_'+s,.28-w*.05*k);set('foot_'+s,.5);set('upperarm_'+s,v>3?-2.850:-.25,0,k*(v>3?.12:.55));set('lowerarm_'+s,-.2)}if(v>3){set('pelvis',1.05);set('head',-.85)}}
  if(st.phone){set('upperarm_r',-.72,0,.12);set('lowerarm_r',-1.350,.0,.20);set('hand_r',-.1);set('head',.34,-.10);set('neck_01',.16)}
  if(st.hold&&mode!=='drive'){set('upperarm_l',-.80+Math.sin(A.t*6)*.06,0,-.05);set('upperarm_r',-.80+Math.sin(A.t*6+1)*.06,0,.05);set('lowerarm_l',-.75);set('lowerarm_r',-.75);set('head',.25)}
  if(A.act){A.actT+=dt;const q=A.actT,e=Math.min(1,q*5)*Math.min(1,Math.max(0,(ACTS[A.act].t-q)*5));const P={};ACTS[A.act].f(q,(n,x=0,y=0,z=0)=>P[n]=[x,y,z]);for(const n in P){const a=T[n]||[0,0,0];T[n]=a.map((w,i)=>w+(P[n][i]-w)*e)}if(P.hy)hy+=P.hy[0]*e;if(q>ACTS[A.act].t&&!ACTS[A.act].loop)A.act='';else if(ACTS[A.act]?.loop&&v>.3)A.act=''}
  const k=1-Math.exp(-dt*(v>.2?18:10));for(const n in T){if(!b[n])continue;const c=A.c[n]||(A.c[n]=[0,0,0]),t=T[n];for(let i=0;i<3;i++)c[i]+=(t[i]-c[i])*k;b[n].rotation.set(c[0],c[1],c[2])}
  A.y+=(hy-A.y)*k;b.pelvis.position.set(H.hip0.x,H.hip0.y+A.y,H.hip0.z+hz);
}
export const ACTS={
  wave:{t:2.2,f:(q,s)=>{s('upperarm_r',-.2,0,-2.35);s('lowerarm_r',-.25,0,-.35+Math.sin(q*11)*.35)}},
  salam:{t:1.800,f:(q,s)=>{s('upperarm_r',-.62,0,.35);s('lowerarm_r',-1.800,0,.55);s('spine_02',.22);s('head',.18)}},
  clap:{t:2.600,f:(q,s)=>{const w=Math.abs(Math.sin(q*10))*.16;s('upperarm_l',-.95,0,-.12+w);s('upperarm_r',-.95,0,.12-w);s('lowerarm_l',-1.050,0,-.28);s('lowerarm_r',-1.050,0,.28)}},
  dance:{t:99,loop:1,f:(q,s)=>{const a=Math.sin(q*7),c=Math.cos(q*7);s('pelvis',0,a*.28,c*.10);s('spine_02',0,-a*.3,0);s('upperarm_l',-1.1+a*.6,0,.75);s('upperarm_r',-1.1-a*.6,0,-.75);s('lowerarm_l',-1.2);s('lowerarm_r',-1.2);s('thigh_l',-.22+a*.2,0,.08);s('thigh_r',-.22-a*.2,0,-.08);s('calf_l',.42-a*.25);s('calf_r',.42+a*.25);s('hy',-.05+Math.abs(c)*.04)}},
  sitidle:{t:99,loop:1,f:(q,s)=>{ACTS.sitdown.f(q,s);s('upperarm_l',-.5,0,-.06);s('upperarm_r',-.5,0,.06);s('lowerarm_l',-.95,0,-.1);s('lowerarm_r',-.95,0,.1);s('head',.06+Math.sin(q*1.7)*.05,Math.sin(q*.85)*.35)}},
  sittype:{t:99,loop:1,f:(q,s)=>{ACTS.sitdown.f(q,s);for(const[x,k]of[['l',1],['r',-1]]){s('upperarm_'+x,-.62,0,k*.02);s('lowerarm_'+x,-1.02+Math.sin(q*13.6+k)*.04);s('hand_'+x,.10+Math.sin(q*20.4+k*2)*.09)}s('head',.18)}},
  siteat:{t:99,loop:1,f:(q,s)=>{ACTS.sitdown.f(q,s);const w=Math.max(0,Math.sin(q*1.7))**2;s('upperarm_r',-.55-.45*w,0,.06+.2*w);s('lowerarm_r',-1.05-1.0*w,0,.1+.15*w);s('upperarm_l',-.55,0,-.02);s('lowerarm_l',-1.05);s('head',.2-.12*w)}},
  sittalk:{t:99,loop:1,f:(q,s)=>{ACTS.sitdown.f(q,s);const a=Math.sin(q*3.4),c=Math.sin(q*5.1+1);s('upperarm_r',-.45-.2*a,0,-.06);s('lowerarm_r',-1.25+.35*c,0,-.15*a);s('upperarm_l',-.5,0,-.06);s('lowerarm_l',-.95);s('head',.04+.06*c,.25*Math.sin(q*1.7));s('spine_02',.05,.08*a)}},
  cross:{t:99,loop:1,f:(q,s)=>{for(const[x,k]of[['l',1],['r',-1]]){s('thigh_'+x,-1.50,0,k*.62);s('calf_'+x,2.30,0,0);s('foot_'+x,.5);s('upperarm_'+x,-.55,0,k*.10);s('lowerarm_'+x,-.75)}s('hy',-.84);s('pelvis',-.06);s('spine_02',.10+.02*Math.sin(q*1.7));s('head',.05,Math.sin(q*.85)*.35)}},
  crosst:{t:99,loop:1,f:(q,s)=>{ACTS.cross.f(q,s);const a=Math.sin(q*3.4),c=Math.sin(q*5.1+1);s('upperarm_r',-.6-.25*a,0,-.05);s('lowerarm_r',-1.3+.4*c,0,-.2*a);s('head',.02+.06*c,.25*Math.sin(q*1.7))}},
  talk:{t:99,loop:1,f:(q,s)=>{const a=Math.sin(q*3.4),c=Math.sin(q*5.1+1);s('upperarm_r',-.35-.22*a,0,-.10);s('lowerarm_r',-1.15+.40*c,0,-.2*a);s('upperarm_l',-.2-.12*c,0,.10);s('lowerarm_l',-.75+.3*a);s('head',.03+.07*c,.22*Math.sin(q*1.7));s('spine_02',.03,.08*a)}},
  work:{t:99,loop:1,f:(q,s)=>{const a=Math.sin(q*3.4),c=Math.sin(q*6.8);s('upperarm_l',-.55+.12*a,0,-.02);s('upperarm_r',-.55-.14*a,0,.02);s('lowerarm_l',-.95+.12*c);s('lowerarm_r',-.95-.12*c);s('head',.24,.12*a);s('spine_02',.08,.06*a)}},
  cheer:{t:99,loop:1,f:(q,s)=>{const a=Math.sin(q*7),c=Math.abs(Math.sin(q*3.5));s('upperarm_l',-2.75+.25*a,0,.25);s('upperarm_r',-2.75-.25*a,0,-.25);s('lowerarm_l',-.35);s('lowerarm_r',-.35);s('thigh_l',-.2*(1-c));s('thigh_r',-.2*(1-c));s('calf_l',.4*(1-c));s('calf_r',.4*(1-c));s('hy',-.05+.10*c);s('head',-.12)}},
  /* драка и оружие */
  guard:{t:99,loop:1,f:(q,s)=>{const a=Math.sin(q*7.4)*.05;for(const[x,k]of[['l',1],['r',-1]]){s('upperarm_'+x,-.95+a*k,0,-k*.10);s('lowerarm_'+x,-1.75,0,-k*.12)}s('spine_02',.12,.18);s('thigh_l',-.32);s('calf_l',.42);s('thigh_r',.14);s('calf_r',.34);s('hy',-.05+a*.4);s('head',-.05,-.12)}},
  punch:{t:.42,f:(q,s)=>{ACTS.guard.f(q,s);const w=Math.sin(Math.min(1,q/.34)*Math.PI);s('upperarm_r',-.95-.6*w,0,.10-.02*w);s('lowerarm_r',-1.75+1.68*w,0,.12*(1-w));s('spine_02',.14+.1*w,.18+.42*w);s('pelvis',0,.2*w)}},
  punchl:{t:.42,f:(q,s)=>{ACTS.guard.f(q,s);const w=Math.sin(Math.min(1,q/.34)*Math.PI);s('upperarm_l',-.95-.6*w,0,-.10+.02*w);s('lowerarm_l',-1.75+1.68*w,0,-.12*(1-w));s('spine_02',.14+.1*w,.18-.55*w);s('pelvis',0,-.2*w)}},
  kick:{t:.6,f:(q,s)=>{ACTS.guard.f(q,s);const w=Math.sin(Math.min(1,q/.5)*Math.PI);s('thigh_r',.14-1.65*w);s('calf_r',.34+.5*w*(1-w)*2);s('foot_r',-.3*w);s('spine_01',-.22*w)}},
  swing:{t:.6,f:(q,s)=>{const w=Math.min(1,q/.42),e=w<.35?w/.35:1-(w-.35)/.65*2;s('upperarm_r',-1.25-.5*e,0,.35+.45*e);s('lowerarm_r',-.7-.5*Math.max(0,e));s('upperarm_l',-1.2-.45*e,0,-.5+.35*e);s('lowerarm_l',-.8-.4*Math.max(0,e));s('spine_02',.1,-.75*e);s('thigh_l',-.3);s('calf_l',.35)}},
  hitb:{t:.4,f:(q,s)=>{const w=Math.sin(Math.min(1,q/.36)*Math.PI);s('spine_01',-.22*w);s('spine_02',-.25*w,.35*w);s('head',-.45*w,.3*w);s('upperarm_l',-.4*w,0,.5*w);s('upperarm_r',-.4*w,0,-.5*w);s('thigh_r',.35*w);s('calf_r',.4*w)}},
  aim:{t:99,loop:0,f:(q,s)=>{s('upperarm_r',-1.42,0,.10);s('lowerarm_r',-.10);s('hand_r',0);s('upperarm_l',-1.24,0,-.42);s('lowerarm_l',-.42,0,-.35);s('spine_02',.05,.06);s('head',.04)}},
  fall:{t:.7,f:(q,s)=>{const w=Math.min(1,q/.55),e=w*w;s('pelvis',-1.5*e);s('hy',-.80*e);s('upperarm_l',-.8*w*(1-w)*3,0,.6*w);s('upperarm_r',-.8*w*(1-w)*3,0,-.6*w);s('thigh_r',-.35*w);s('calf_r',.6*w);s('head',.12*w)}},
  baton:{t:99,loop:1,f:(q,s)=>{const w=Math.sin(q*5)*.16;s('upperarm_r',-2.15+w*.3,0,-.28+w);s('lowerarm_r',-.35);s('hand_r',2.55);s('upperarm_l',-.15,0,.12);s('spine_02',-.03);s('head',.04)}},
  point:{t:99,loop:1,f:(q,s)=>{const w=Math.sin(q*4)*.12;s('upperarm_r',-1.05,0,-1.0+w);s('lowerarm_r',-.18);s('hand_r',.1);s('spine_02',0,-.18);s('head',0,-.25)}},
  hands:{t:99,loop:1,f:(q,s)=>{s('upperarm_l',-2.4,0,.35);s('upperarm_r',-2.4,0,-.35);s('lowerarm_l',-.9);s('lowerarm_r',-.9)}},
  push:{t:99,loop:1,f:(q,s)=>{const w=.5-.5*Math.cos(q*4);s('pelvis',1.42);s('hy',-.72-.12*w);s('upperarm_l',-1.45,0,.2);s('upperarm_r',-1.45,0,-.2);s('lowerarm_l',-1.3*w);s('lowerarm_r',-1.3*w);s('head',-.5)}},
  lie:{t:99,loop:1,f:(q,s)=>{s('pelvis',-1.5);s('hy',-.80);s('head',.12);s('upperarm_l',-.1,0,.35);s('upperarm_r',-.1,0,-.35);s('lowerarm_l',-.25);s('lowerarm_r',-.25);s('thigh_l',.02,0,.05);s('thigh_r',-.35,0,-.05);s('calf_r',.6)}},
  yes:{t:1.500,f:(q,s)=>s('head',Math.sin(q*12)*.22)},no:{t:1.500,f:(q,s)=>s('head',0,Math.sin(q*12)*.4)},
  reach:{t:.9,f:(q,s)=>{s('upperarm_r',-1.250);s('lowerarm_r',-.25)}},
  eat:{t:1.800,f:(q,s)=>{s('upperarm_r',-.95,0,.25);s('lowerarm_r',-2.050+Math.sin(q*7)*.1,0,.2)}},
  sitdown:{t:99,loop:1,f:(q,s)=>{s('thigh_l',-1.45);s('thigh_r',-1.45);s('calf_l',1.45);s('calf_r',1.45);s('hy',-.44);s('upperarm_l',-.4);s('upperarm_r',-.4);s('lowerarm_l',-.9);s('lowerarm_r',-.9)}}
};
/* случайный прохожий */
export function randomPerson(s){const r=rnd((s*7919)%2147483646+1),sex=r()<.48?1:0,P=a=>a[r()*a.length|0],old=r()<.16?1:0,win=r();const tops=['#e9e6df','#1d1f24','#7c2230','#25456b','#3f6b4a','#c58b2c','#8a8d92','#b9475a','#4d3a6b','#2f8f8a'];
  return[{sex,old,skin:P([0,1,1,2,2,2,3,3,4,5]),hair:P(sex?HAIRS.f:HAIRS.m),hairCol:old?P([7,7,0]):P([0,0,0,1,1,2,3]),eye:P([0,0,1,2,3]),beard:sex?0:P([0,0,0,1,1,2]),h:.96+r()*.08,seed:s},
    {top:P(sex?['tshirt','long','jacket']:['tshirt','tshirt','long','jacket']),topCol:P(tops),art:P(['','logo','stripe','zip',sex?'adras':'suit','block','']),artCol:P(['#f2efe6','#14161a','#c8332f','#e0a92e']),bot:P(sex?['jeans','skirt','jeans']:['jeans','jeans','shorts']),botCol:P(['#2f4c75','#22252b','#5b5f66','#6b5a45','#3a3f2e']),shoes:P(['#f0f0ee','#1a1b1f','#6b4a2f','#b8322c']),hat:r()<.14?P(['cap','doppi','beanie']):null,hatCol:P(['#1b2333','#111','#7c2230']),glasses:r()<.16?P(['dark','clear']):null,bag:r()<.14?P(['#2b3f5c','#7c2230','#333']):null}]}
