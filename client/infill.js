// Fills the empty lots: homes with entrances, shops with real rooms, lawns and trees, so the streets have buildings on both sides.
import{P,H,line}from'../shared/layout.js';
import{kit}from'./blocks.js';
const Q=Math.PI/2,S=0,NO=Math.PI,E=Q,W=-Q;
/* [x, z, ширина, глубина, этажей, куда смотрит вход, 'res' — жилой дом или вид магазинов], координаты от центра квартала */
const T={
 APT:[[-40,8,46,13,7,W,'res'],[40,8,46,13,9,E,'res']],
 BNK:[[-38,24,40,18,7,W,'dwn'],[39,20,36,14,6,E,'res']],
 DBI:[[-39,18,50,13,7,W,'res'],[39,18,50,13,9,E,'res']],
 DLR:[[-24,-37,42,18,7,NO,'dwn'],[24,-37,42,18,9,NO,'dwn']],
 FIR:[[-21,-37,46,13,8,NO,'res'],[27,-35,38,20,6,NO,'res_'],[-40,16,44,12,6,W,'res']],
 HAL:[[-38,-6,54,16,5,W,'tsh'],[38,-6,54,16,5,E,'tsh'],[0,-38,50,16,6,NO,'tsh']],
 HOT:[[39,-12,48,14,8,E,'res'],[-38,32,28,16,6,W,'dwn'],[38,32,26,16,7,E,'dwn']],
 HSP:[[-24,-35,42,18,6,NO,'res_'],[24,-37,42,13,9,NO,'res'],[-40,8,44,12,6,W,'res'],[41,-4,36,12,7,E,'res']],
 PL1:[[-40.500,-14,54,12,7,W,'res'],[40.500,-14,54,12,9,E,'res']],PL2:[[-40.500,-14,54,12,9,W,'res'],[40.500,-14,54,12,6,E,'res']],PL3:[[-40.500,-14,54,12,6,W,'res'],[40.500,-14,54,12,8,E,'res']],PL4:[[-40.500,-14,54,12,10,W,'res'],[40.500,-14,54,12,8,E,'res']],PL5:[[-40.500,-14,54,12,8,W,'res'],[40.500,-14,54,12,10,E,'res']],
 POS:[[-23,-36,46,13,8,NO,'res'],[25,-34,40,20,6,NO,'res_'],[-39.500,14,46,13,7,W,'res'],[39.500,14,46,13,9,E,'res']],
 SCH:[[-40,20,48,13,7,W,'res'],[-40,-32,28,13,5,W,'res'],[10,-37,28,18,5,NO,'res_']],
 TWR:[[-38,4,52,18,8,W,'dwn'],[38,4,52,18,10,E,'dwn']],
 YPX:[[-39.500,8,48,13,7,W,'res'],[39.500,2,42,13,8,E,'res']],
 RES:[[42,0,22,11,5,E,'res']]};
/* газоны: x, z, ширина, глубина */
const LAWN={DBI:[[0,-7,18,10],[0,44,60,6]],HSP:[[0,-18,56,14],[-12,43.500,52,8]],YPX:[[0,-18,48,18],[-6,43.500,54,8]],FIR:[[0,-19,50,14],[21,43.500,20,8]],POS:[[0,-19,50,9],[0,45,50,4]],BNK:[[0,-6,18,26],[0,44,42,5]],HOT:[[4,-39,60,7]],DLR:[[0,-26,60,5]],HAL:[[-24,30,10,24],[24,30,10,24]],TWR:[[0,46,40,4]]};
const FA={res:['fac4','fac3','fac5','fac6'],dwn:['fac0','fac1','fac2','fac5'],tsh:['fac6','fac2'],res_:['fac5','fac2','fac3']};
export const infillRects=k=>(T[k]||[]).map(([x,z,w,d,,ry])=>Math.abs(Math.sin(ry))>.5?[x,z,d/2+2.4,w/2+1.2]:[x,z,w/2+1.2,d/2+2.4]);
export function infill(X,b){const L=T[b.k]||[],r=X.r;if(b.k==='DBI')range(X,b.cx+27,b.cz-30);
  for(const[x,z,w,d]of LAWN[b.k]||[]){X.B.flat('grass',b.cx+x-w/2,b.cz+z-d/2,b.cx+x+w/2,b.cz+z+d/2,.168,'#fff');const n=Math.max(2,Math.round(w*d/60));for(let i=0;i<n;i++){const a=b.cx+x+(r()-.5)*(w-2),c=b.cz+z+(r()-.5)*(d-2);i%3?X.tree(r()<.5?'tree':'tree2',a,c,.75+r()*.3,.15):X.in('bush',a,.15,c,1,r()*6)}}
  L.forEach(([x,z,w,d,n,ry,t],i)=>{const f=FA[t],fac=f[(b.i*3+b.j*5+i)%f.length],res=t==='res',F=kit.tower(X,b.cx+x,b.cz+z,w,d,res?n*3.4+.9:4.4+(n-1)*3.4,fac,{ry,res:res?1:0,mix:t==='res_'?'res':t,n:i+2,lob:n>7?1:0});F.rect('walk',0,d/2+2.2,w,4.2,.022,'#e2ded4')})}
/* пояс между городом и кольцевой дорогой: дома вдоль внешних улиц */
export function belt(X,ci,cj,taken){const NN=8,ex=ci===-1||ci===NN,ez=cj===-1||cj===NN;if(ex===ez||(ex?cj<0||cj>=NN:ci<0||ci>=NN))return false;const r=X.r,sg=(ex?ci:cj)<0?-1:1,ry=ex?(sg<0?E:W):(sg<0?S:NO),cu=(ex?line(cj):line(ci))+P/2,at=(u,v)=>ex?[sg*v,cu+u]:[cu+u,sg*v];
  for(const e of[-1,1]){const res=(r()<.62),w=res?44:38,d=res?13:17,n=5+(r()*5|0),[x,z]=at(e*27,H+16+d/2),F=kit.tower(X,x,z,w,d,res?n*3.4+.9:4.4+(n-1)*3.4,FA[res?'res':'res_'][r()*3|0],{ry,res:res?1:0,mix:'res',n:e+3,lob:0});X.B.flat('walk',...((a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])])(at(e*27-w/2,H+11.9),at(e*27+w/2,H+16.2)),.02,'#e2ded4')}
  if(!taken)for(let i=0;i<4;i++){const[x,z]=at(-38+i*24,H+66);kit.house(X,x,z,ry,{...kit.HSTY[r()*6|0]},0);const[a,c]=at(-26+i*24,H+69);X.tree('tree2',a,c,.8)}
  for(let i=0;i<9;i++){const[x,z]=at(-46+i*11.5,H+45+r()*4);X.tree(r()<.5?'tree':'tree2',x,z,.8+r()*.3)}
  for(let i=0;i<6;i++){const[x,z]=at(-45+i*18,H+88+r()*18);X.tree('tree',x,z,.9+r()*.4)}return true}

/* тир: стойка с оружием, дорожки и мишени */
function range(X,x,z){const F=kit.shell(X,x,z,34,24,4.4,{name:'TIR · OXOTA',bg:'#3a2b22',wc:'#cfc6b4',fl:'wood',fc:'#a98a63',dx:-9,H:6,fac:'fac3'});for(let i=0;i<5;i++)F.is('wood',-9+i*5.2,0,-1.2,3.6,1,.5,'#6b4f35');F.is('wood',14.6,0,-1.2,3.4,1,.5,'#6b4f35');F.i('fabric',2,.1,-11.5,28,3.9,.1,'#3d4a44');for(let i=0;i<4;i++)F.i('concrete',-8+i*7,0,-10.6,5.4,.5,1.2,'#8d8a83');for(let i=0;i<6;i++)F.i('mark',-11.6+i*5.2,.03,-6,.08,.01,9,'#f0eee6',{no:'b'});
  F.put('recep',10,7,0,{col:'#3a2b22'});F.npc(10,6,0,{uni:'vest'});F.act(10,1.2,8.6,2,['guns'],{n:['Купить оружие и патроны','Qurol va o‘q sotib olish','Buy weapons and ammo']});F.act(1.2,1.2,.6,2.2,['range'],{n:['Пострелять по мишеням','Nishonga otish','Shoot at targets']});for(let i=0;i<4;i++){F.i('wood',12+i*1.1-3.4,1.7,11.5,.9,.08,.3,'#6b4f35');F.i('matte',12+i*1.1-3.4,1.95,11.45,.7,.09,.06,'#1b1e22')}F.put('sofa',-15.4,6,Q);F.put('plant',-15.8,10.6);
  if(X.W.G?.action)X.W.G.action.rf=F;X.W.rf=F}
