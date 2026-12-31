// Real depth on house walls near the player: frames, sills, balconies, railings, air conditioners, drain pipes and cornices as solid geometry over the painted facade.
import*as THREE from'three';
import{Batch}from'./geo.js';
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
/* для каждого вида фасада: окна клетки [x,y,w,h] (y сверху) и что вокруг них */
const K=[
 {w:[[0,0,1,.80]],curt:1,c:'#1a242b',fin:.16,sp:'#33454f'},
 {w:[[.04,.04,.92,.74]],curt:1,c:'#241d17',fin:.12,sp:'#54483c'},
 {w:[[.10,.16,.80,.60]],fr:'#4a4d4e',sill:'#cfcac0',pil:'#cdc8be'},
 {w:[[.24,.18,.52,.58]],fr:'#e6e0d4',sill:'#d9d0c0',lin:'#d9d0c0',ac:.30,pipe:1,corn:'#cfc5b4'},
 {w:[[.10,.22,.34,.48],[.54,.22,.36,.64]],fr:'#f0ece2',sill:'#b7b0a2',ac:.26,pipe:1,bal:['#3f8f99','#c98a3f','#b9b2a2','#8f9aa0'],seam:1},
 {w:[[.08,.14,.50,.74],[.68,.30,.24,.42]],fr:'#33373a',sill:'#d5d2ca',rail:1,band:'#d6d3cb',ac:.12},
 {w:[[.27,.20,.46,.62]],arch:1,fr:'#b99a62',sill:'#f0e2c2',band:'#e7d3a6',pipe:1},
 {w:[[.06,.12,.40,.62],[.54,.12,.40,.62]],fr:'#0c0d12',sill:'#2c2e38',ac:.2},
 {w:[],rib:'#efe9dc'}];
export class Relief{
  constructor(G){this.G=G;this.M=G.M;this.R=[0,58,96][G.Q]*(G.U?1.4:1);this.L=new Map();this.t=0}
  drop(c){const L=this.L.get(c);if(L){for(const w of L)this.free(w);this.L.delete(c)}}
  free(w){if(w.g){w.g.traverse(o=>o.geometry?.dispose());w.g.removeFromParent();w.g=null}}
  walls(c){let L=this.L.get(c);if(L)return L;L=[];for(const[k,a,b,d,uv,n]of c.fw||[]){const w=Math.hypot(b[0]-a[0],b[2]-a[2]),h=d[1]-a[1];if(!K[k]||w<2.2||h<1.6||Math.abs(n?.[1]||0)>.3)continue;L.push({k,a,b,h,w,uv,n:n||[-(b[2]-a[2])/w*-1,0,-(b[0]-a[0])/w],x:(a[0]+b[0])/2,z:(a[2]+b[2])/2,g:null})}this.L.set(c,L);return L}
  /* стена ближе порога и смотрит на камеру: собирается; одна за кадр, чтобы не дёргалось */
  update(dt){if(!this.R)return;if(this.G.lite){if(this.L.size||this.L.length){for(const L of this.L.values())for(const w of L)this.free(w)}return}this.t-=dt;if(this.t>0)return;this.t=.12;const G=this.G,W=G.W,p=G.cam.position,R=this.R;let best=null,bd=1e9;for(const c of W.cells.values()){if(!c.fw?.length)continue;const dc=Math.hypot(Math.max(0,Math.abs(p.x-c.x)-60),Math.max(0,Math.abs(p.z-c.z)-60)),L=this.L.get(c);if(dc>R+20){if(L)for(const w of L)this.free(w);continue}for(const w of this.walls(c)){const ex=(w.b[0]-w.a[0])/w.w,ez=(w.b[2]-w.a[2])/w.w,t=Math.max(0,Math.min(w.w,(p.x-w.a[0])*ex+(p.z-w.a[2])*ez)),dx=p.x-w.a[0]-ex*t,dz=p.z-w.a[2]-ez*t,d=Math.hypot(dx,dz),f=dx*w.n[0]+dz*w.n[2];if(w.g){if(d>R*1.35)this.free(w);else w.g.visible=f>-.5&&d<R*1.2}else if(d<R&&f>-.2&&d<bd&&w.a[1]<p.y+34){bd=d;best=w}}}if(best)this.make(best)}
  make(w){const G=this.G,k=K[w.k],B=new Batch(this.M),ax=(w.b[0]-w.a[0])/w.w,az=(w.b[2]-w.a[2])/w.w,nx=w.n[0],nz=w.n[2],ry=Math.atan2(nx,nz),r=rnd((Math.abs(w.x*31+w.z*17+w.a[1]*7)|0)%99991+7),hi=G.Q>1,
      /* u вдоль стены (м), y от низа (м), выступ o, размеры */
      box=(m,u,y,o,bw,bh,bd,col)=>{if(u-bw/2<-.02||u+bw/2>w.w+.02||y<-.01||y+bh>w.h+.35)return;B.box(m,w.a[0]+ax*u+nx*(o+bd/2),w.a[1]+y,w.a[2]+az*u+nz*(o+bd/2),bw,bh,bd,col,{ry,no:'n',soft:1})},
      [u0,v0,u1,v1]=w.uv,cw=w.w/((u1-u0)*4),ch=w.h/((v1-v0)*4),c0=Math.floor(u0*4+1e-4),r0=Math.floor(v0*4+1e-4),nc=Math.ceil(u1*4-1e-4),nr=Math.ceil(v1*4-1e-4),top=Math.min(nr,r0+Math.ceil(30/ch)),px=i=>(i-u0*4)*cw,py=j=>(j-v0*4)*ch;
    if(k.curt){/* стеклянный фасад: вертикальные рёбра и пояса этажей */for(let i=c0;i<=nc;i++)box('metal',Math.max(.05,Math.min(w.w-.05,px(i))),0,0,.09,Math.min(w.h,py(top)),k.fin,k.c);for(let j=r0;j<=top;j++)box('metal',w.w/2,Math.max(0,py(j)),0,w.w,.09,k.fin*.75,k.c);if(hi)for(let j=r0;j<top;j++)box('gloss',w.w/2,py(j)+ch*.02,0,w.w,ch*.16,.05,k.sp)}
    else for(let j=r0;j<top;j++)for(let i=c0;i<nc;i++){const X=px(i),Y=py(j);if(X<-.05||X+cw>w.w+.05)continue;k.w.forEach((q,qi)=>{const x=X+q[0]*cw,W=q[2]*cw,y=Y+(1-q[1]-q[3])*ch,H=q[3]*ch,cx=x+W/2,t=.07;if(k.arch){/* арка из коротких блоков */const R=W/2+t/2,cy=y+H-W/2;for(const s of[-1,1])box('plaster',cx+s*R,y,0,t,H-W/2,.10,k.fr);const n=hi?9:7;for(let a=0;a<n;a++){const g=(a+.5)/n*Math.PI,u=cx+Math.cos(g)*R,v=cy+Math.sin(g)*R;box('plaster',u,v-.045,0,.17,.12,.10,k.fr)}box('metal',cx,y,0,.045,H-W*.08,.05,'#2f3a3e')}
        else{for(const s of[-1,1])box('paint',x+(s<0?0:W),y-t/2,0,t,H+t,.09,k.fr);box('paint',cx,y+H-t/2,0,W+t,t,.09,k.fr);box('paint',cx,y,0,W,t*.7,.08,k.fr);box('paint',cx,y,0,.05,H,.06,k.fr);if(hi)box('paint',cx,y+H*.70,0,W,.045,.055,k.fr)}
        if(k.sill&&!(k.rail&&qi===0))box('concrete',cx,y-.10,0,W+.24,.07,.22,k.sill);if(k.lin)box('concrete',cx,y+H+.03,0,W+.22,.15,.07,k.lin);
        if(k.rail&&qi===0){/* французский балкон: кованая решётка */const h=Math.min(1.05,H*.45);box('metal',cx,y+h,.13,W+.10,.05,.05,'#24272a');box('metal',cx,y+.10,.13,W+.10,.035,.04,'#24272a');for(const s of[-1,1])box('metal',cx+s*(W/2+.04),y+.05,.02,.045,h,.15,'#24272a');const n=Math.max(5,Math.round(W/(hi?.13:.24)));for(let a=1;a<n;a++)box('metal',cx-W/2+W*a/n,y+.12,.145,.02,h-.1,.02,'#24272a')}
        if(k.bal&&qi===1){/* балкон: плита, цветной экран, перила, перегородка */const bw=cw*.46,by=Y+(1-.90)*ch,b0=X+cw*.73;if(w.a[1]+by>1.8){box('concrete',b0,by-.14,0,bw+.1,.14,.95,'#c9c4b8');box('paint',b0,by,.88,bw+.06,.86,.05,k.bal[(i+j*3&3)]);for(const s of[-1,1])box('paint',b0+s*(bw/2+.005),by,.02,.045,.86,.88,k.bal[(i+j*3&3)]);box('metal',b0,by+.90,.87,bw+.1,.05,.07,'#e4e1d8');if(hi&&r()<.4){box('metal',b0-bw*.2,by+1.18,.55,bw*.5,.015,.015,'#aaa');for(let a=0;a<3;a++)if(r()<.7)box('fabric',b0-bw*.36+a*.24,by+.74,.55,.2,.44,.02,['#e8e4da','#b3523f','#4f7f9a','#d9b45a'][r()*4|0])}}}
        if(k.ac&&r()<k.ac&&w.a[1]+y>2.6){/* наружный блок кондиционера на кронштейнах */const ux=x+W+.02<w.w-.6&&!k.bal?cx+W*.1:cx,uy=y-.72;if(uy>.2&&!k.bal||uy>.2&&qi===0){box('paint',ux,uy,.10,.84,.56,.30,'#dcdcd7');box('matte',ux-.10,uy+.06,.402,.46,.44,.012,'#2c2f31');box('paint',ux-.10,uy+.25,.41,.46,.03,.012,'#cfcfca');for(const s of[-1,1])box('metal',ux+s*.28,uy-.05,0,.04,.05,.42,'#6e7376');box('paint',ux+.40,uy+.2,.0,.035,.75,.04,'#eceae4')}}})}
    if(k.seam&&hi){for(let i=c0+1;i<nc;i++)box('matte',px(i),0,-.005,.03,Math.min(w.h,py(top)),.012,'#8e887b');for(let j=r0+1;j<top;j++)box('matte',w.w/2,py(j)-.01,-.005,w.w,.03,.012,'#8e887b')}
    if(k.pil)for(let i=c0;i<=nc;i++)box('concrete',Math.max(.2,Math.min(w.w-.2,px(i))),0,0,.38,Math.min(w.h,py(top)),.16,k.pil);
    if(k.band)for(let j=r0+1;j<=top;j++)box('concrete',w.w/2,py(j)-.05,0,w.w,.14,.09,k.band);if(k.rib)for(let i=c0;i<=nc;i++)box('concrete',Math.max(.22,Math.min(w.w-.22,px(i))),0,0,.42,Math.min(w.h,py(top)),.22,k.rib);
    if(k.corn&&top===nr)box('concrete',w.w/2,w.h-.28,0,w.w,.28,.26,k.corn);
    if(k.pipe&&w.w>5)for(const u of[.22,w.w-.22]){const x=w.a[0]+ax*u+nx*.10,z=w.a[2]+az*u+nz*.10,H=Math.min(w.h,py(top));B.cyl('metal',x,w.a[1],z,.055,.055,H,hi?9:6,'#8b9296',{soft:1});for(let y=.6;y<H;y+=2.6)box('metal',u,y,0,.17,.05,.15,'#6d7478');if(w.a[1]<1.4){B.box('metal',x+nx*.09,w.a[1]+.02,z+nz*.09,.12,.12,.24,'#8b9296',{ry,soft:1})}}
    const g=w.g=new THREE.Group();B.build(g,{shadow:G.Q>1});g.matrixAutoUpdate=false;for(const m of g.children)m.castShadow=G.Q>1&&m.material!==this.M.matte;G.scene.add(g)}
}
