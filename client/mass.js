// Draws hundreds of people at once: ready movements live in a texture, the video card poses every body itself.
import * as THREE from 'three';
import{bodyGeo,makeHuman,animate,atlasCanvas,bones0}from'./human.js';
/* ---------- рабочая форма ---------- */
export const UNI={suit:{top:'jacket',topCol:'#23272e',art:'suit',bot:'jeans',botCol:'#1d2026',shoes:'#15171a'},spec:{top:'jacket',topCol:'#1b2229',art:'vest',artCol:'#2c3a45',bot:'jeans',botCol:'#1b2229',hat:'helmet',hatCol:'#14191e',shoes:'#0c0d0f'},police:{top:'jacket',topCol:'#1d3a66',art:'badge',bot:'jeans',botCol:'#16243b',hat:'police',hatCol:'#16243b',shoes:'#101114'},medic:{top:'jacket',topCol:'#f3f6f6',art:'medic',artCol:'#d0312a',bot:'jeans',botCol:'#dfe8ea',shoes:'#eef1f2'},fire:{top:'jacket',topCol:'#b3291c',art:'vest',artCol:'#b3291c',bot:'jeans',botCol:'#3a2a22',hat:'helmet',hatCol:'#e0a12e',shoes:'#15171a'},builder:{top:'long',topCol:'#d97a1e',art:'vest',artCol:'#e0752a',bot:'jeans',botCol:'#34475c',hat:'helmet',hatCol:'#f0b429',shoes:'#6b4a2e'},apron:{top:'tshirt',topCol:'#2f5d3a',art:'apron',artCol:'#e9e2cf',bot:'jeans',botCol:'#23272e',shoes:'#e8e8e4'},cook:{top:'long',topCol:'#f4f4f0',art:'apron',artCol:'#b3261e',bot:'jeans',botCol:'#2b2f34',hat:'chef',hatCol:'#ffffff',shoes:'#15171a'},vest:{top:'long',topCol:'#34475c',art:'vest',artCol:'#e0a12e',bot:'jeans',botCol:'#2b3440',shoes:'#15171a'},vest2:{top:'tshirt',topCol:'#0e7f86',art:'logo',artCol:'#ffffff',bot:'jeans',botCol:'#1d2026',shoes:'#f0f0ec'},mech:{top:'long',topCol:'#3b4550',art:'zip',bot:'jeans',botCol:'#333c46',hat:'cap',hatCol:'#f0b429',shoes:'#15171a'},racer:{top:'jacket',topCol:'#c2161b',art:'race',bot:'jeans',botCol:'#a01217',shoes:'#f0f0ec'},doppi:{top:'long',topCol:'#e8e2d0',art:'adras',artCol:'#b3261e',bot:'jeans',botCol:'#3a352c',hat:'doppi',hatCol:'#15171a',shoes:'#3a2a1e'},
 waiter:{top:'long',topCol:'#f4f4f0',art:'apron',artCol:'#23272e',bot:'jeans',botCol:'#1d2026',shoes:'#15171a'},guard:{top:'jacket',topCol:'#1b1e24',art:'badge',artCol:'#fff',txt:'QORIQCHI',bot:'jeans',botCol:'#1b1e24',shoes:'#101114'},pilot:{top:'jacket',topCol:'#16243b',art:'suit',artCol:'#d9a441',bot:'jeans',botCol:'#16243b',hat:'police',hatCol:'#16243b',shoes:'#101114'},bell:{top:'jacket',topCol:'#8f2431',art:'suit',artCol:'#d9a441',bot:'jeans',botCol:'#23272e',hat:'beanie',hatCol:'#8f2431',shoes:'#15171a'},barber:{top:'tshirt',topCol:'#17191d',art:'apron',artCol:'#8a2f2a',bot:'jeans',botCol:'#23272e',shoes:'#f0f0ec'},jail:{top:'long',topCol:'#d97a1e',art:'',bot:'jeans',botCol:'#d97a1e',shoes:'#e8e8e4'},sport:{top:'tshirt',topCol:'#1f4fa3',art:'stripe',artCol:'#ffffff',bot:'shorts',botCol:'#15171a',shoes:'#f2f2f0'}};
export const uniform=(u,fit)=>({...fit,hat:'',glasses:'',bag:null,sbag:null,...UNI[u]});
/* ---------- горожане: белая одежда красится в цвет каждого человека ---------- */
const W='#f4f4f1',CIV=[
 [{skin:2,hair:'h_top',beard:1,seed:11},{top:'tshirt',topCol:W,art:'',bot:'jeans',botCol:W,shoes:'#f0f0ee'}],
 [{sex:1,skin:1,hair:'h_long',hairCol:2,seed:12},{top:'tshirt',topCol:W,art:'',bot:'jeans',botCol:W,shoes:'#f0f0ee'}],
 [{skin:1,hair:'h_short',hairCol:1,seed:13},{top:'jacket',topCol:W,art:'zip',artCol:'#2a2c30',bot:'jeans',botCol:W,shoes:'#1a1b1f'}],
 [{sex:1,skin:2,hair:'h_bun',seed:14},{top:'long',topCol:'#e8e2d0',art:'adras',artCol:'#b3261e',bot:'skirt',botCol:W,shoes:'#7a2230'}],
 [{old:1,skin:2,hair:'h_short',hairCol:7,beard:2,seed:15},{top:'jacket',topCol:W,art:'zip',artCol:'#2a2c30',bot:'jeans',botCol:W,hat:'doppi',hatCol:'#15171c',shoes:'#2a211a'}],
 [{sex:1,skin:2,hair:'h_long',hairCol:0,seed:16},{top:'long',topCol:W,art:'',bot:'jeans',botCol:W,shoes:'#1a1b1f',sbag:'#c2413b'}],
 [{skin:3,hair:'h_curly',seed:17},{top:'long',topCol:W,art:'stripe',artCol:'#23272e',bot:'jeans',botCol:W,shoes:'#f0f0ee',bag:'#2b3f5c'}],
 [{sex:1,skin:3,hair:'h_bob',hairCol:1,seed:18},{top:'jacket',topCol:W,art:'zip',artCol:'#2a2c30',bot:'skirt',botCol:W,shoes:'#1a1b1f'}],
 [{skin:2,hair:'h_short',beard:2,seed:19},{top:'jacket',topCol:'#2a2f38',art:'suit',artCol:'#7c1420',bot:'jeans',botCol:'#23272e',shoes:'#15171a'}],
 [{sex:1,old:1,skin:2,hair:'h_bun',hairCol:7,seed:20},{top:'long',topCol:W,art:'block',artCol:'#8a5a7d',bot:'skirt',botCol:W,shoes:'#3a2a1e',sbag:'#e9e2cf'}],
 [{skin:4,hair:'h_buzz',seed:21},{top:'tshirt',topCol:W,art:'diyor',artCol:'#15171a',bot:'shorts',botCol:W,shoes:'#b8322c'}],
 [{sex:1,skin:1,hair:'h_long',hairCol:4,seed:22},{top:'tshirt',topCol:W,art:'stripe',artCol:'#25456b',bot:'skirt',botCol:W,shoes:'#f0f0ee',glasses:'dark'}],
 [{skin:1,hair:'h_short',hairCol:2,seed:23},{top:'tshirt',topCol:W,art:'logo',artCol:'#15171a',bot:'jeans',botCol:W,hat:'cap',hatCol:'#1b2333',shoes:'#f0f0ee',bag:'#7c2230'}],
 [{sex:1,skin:4,hair:'h_curly',seed:24},{top:'long',topCol:W,art:'block',artCol:'#23272e',bot:'jeans',botCol:W,shoes:'#6b4a2f'}],
 [{skin:2,hair:'h_top',hairCol:1,seed:25},{top:'long',topCol:W,art:'block',artCol:'#23272e',bot:'jeans',botCol:W,shoes:'#6b4a2f',glasses:'clear',sbag:'#19b5bd'}],
 [{sex:1,skin:2,hair:'h_bob',hairCol:0,seed:26},{top:'jacket',topCol:'#31343c',art:'suit',artCol:'#b3273a',bot:'skirt',botCol:'#23262d',shoes:'#15171a',glasses:'clear'}],
 [{skin:3,hair:'h_short',beard:1,seed:27},{top:'jacket',topCol:W,art:'zip',artCol:'#2a2c30',bot:'jeans',botCol:W,hat:'beanie',hatCol:'#25456b',shoes:'#1a1b1f'}],
 [{sex:1,skin:1,hair:'h_bun',hairCol:2,seed:28},{top:'tshirt',topCol:W,art:'logo',artCol:'#15171a',bot:'jeans',botCol:W,shoes:'#f0f0ee',bag:'#333a44'}]];
const TOPS=['#e9e6df','#2b2f37','#7c2230','#2f5583','#3f6b4a','#c58b2c','#8f9297','#b9475a','#5d4a7d','#2f8f8a','#2e7d9a','#9db4c0','#f2f2ef','#54402f','#9fb08c'],BOTS=['#38588a','#2a2d35','#5b5f66','#7a6850','#4a5038','#9a8a6d','#22252b','#6d7f94'];
const lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]},pk=h=>{const c=lin(h).map(v=>Math.round(v*255));return c[0]*65536+c[1]*256+c[2]},WT=255*65536+255*256+255,TP=TOPS.map(pk),BP=BOTS.map(pk);
const h01=(s,k)=>{const v=Math.sin(s*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)};
/* ---------- движения: [имя, кадров, длина круга в секундах, состояние, жест, один раз] ---------- */
const BR=Math.PI*2/1.7;
export const AN=[['idle',16,BR*2,{}],['walk',24,.9141,{speed:1.35}],['run',16,.6412,{speed:3.4}],['phone',6,BR,{phone:1}],['pwalk',24,1.0104,{speed:1.15,phone:1}],['talk',24,BR,{},'talk'],['work',16,BR,{},'work'],['sit',12,BR*2,{},'sitidle'],['sittype',24,BR,{},'sittype'],['siteat',16,BR,{},'siteat'],['sittalk',24,BR,{},'sittalk'],['dance',12,.8976,{},'dance'],['cheer',12,.8976,{},'cheer'],['clap',8,.6283,{},'clap'],['salam',12,1.8,{},'salam',1],['wave',16,2.2,{},'wave',1],['lie',2,BR,{},'lie'],['cross',12,BR*2,{},'cross'],['crosst',24,BR,{},'crosst'],['guard',10,.849,{},'guard'],['punch',10,.42,{},'punch',1],['punchl',10,.42,{},'punchl',1],['swing',12,.6,{},'swing',1],['hitb',8,.4,{},'hitb',1],['fall',12,.7,{},'fall',1],['aim',2,BR,{},'aim'],['hands',2,BR,{},'hands']];
export const AI={};let NR=0;AN.forEach((a,i)=>{AI[a[0]]=i;a.row=NR;NR+=a[1]});
const V0=[0,1.35,3.4,0,1.15];
function bakeAll(){
  const NB=bones0(0).length,w=NB*3,data=new Float32Array(w*NR*4*4),m=new THREE.Matrix4();
  for(let V=0;V<4;V++){const H=makeHuman({sex:V&1,old:V>>1,hair:''},{},{lod:2,low:1}),bs=H.mesh.skeleton;
    for(const[name,n,T,st,act,once]of AN){const A=H.anim,dt=T/n,row=(V*NR+AN[AI[name]].row);A.c={};A.ph=0;A.y=0;A.act='';A.t=0;const mv=!!st.speed,step=(t,d)=>{if(mv)A.t=0;else A.t=t-d;animate(H,d,{...st,look:mv?0:-Math.sin(A.t*.37+d*.37)*.10+(act?0:.22*Math.sin(t/T*Math.PI*2))})};
      const warm=once?24:n*3;let t=-warm*dt;if(act&&!once){A.act=act;A.actT=-warm*dt}for(let i=0;i<warm;i++){t+=dt;step(t,dt)}if(once){A.act=act;A.actT=0}if(mv)A.ph=0;
      for(let i=0;i<n;i++){if(i){t+=dt;step(t,dt)}else if(mv||!once){/* первый кадр совпадает с концом круга */}H.root.updateMatrixWorld(true);for(let b=0;b<NB;b++){m.multiplyMatrices(bs.bones[b].matrixWorld,bs.boneInverses[b]);const e=m.elements,o=((row+i)*w+b*3)*4;data[o]=e[0];data[o+1]=e[4];data[o+2]=e[8];data[o+3]=e[12];data[o+4]=e[1];data[o+5]=e[5];data[o+6]=e[9];data[o+7]=e[13];data[o+8]=e[2];data[o+9]=e[6];data[o+10]=e[10];data[o+11]=e[14]}}}
    H.dispose()}
  const t=new THREE.DataTexture(data,w,NR*4,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t}
/* ---------- шейдер: поза, поворот и цвет одежды ---------- */
const HEAD=(n,lerp)=>`attribute vec4 iP,iA,iB,iC;attribute vec2 iT;attribute vec4 aC,sI,sW;uniform highp sampler2D uB;uniform float uT;
void pRow(int r,float k,inout vec4 a,inout vec4 b,inout vec4 c){for(int i=0;i<${n};i++){float q=sW[i]*k;if(q>.002){int o=int(sI[i]+.5)*3;a+=texelFetch(uB,ivec2(o,r),0)*q;b+=texelFetch(uB,ivec2(o+1,r),0)*q;c+=texelFetch(uB,ivec2(o+2,r),0)*q;}}}
void pAn(vec4 A,float k,inout vec4 a,inout vec4 b,inout vec4 c){float f=fract(A.z+uT*A.w)*A.y;int n=int(A.y+.5),i=min(int(f),n-1),r=int(A.x+.5);${lerp?'float t=f-float(i);pRow(r+i,k*(1.-t),a,b,c);pRow(r+(i+1)%n,k*t,a,b,c);':'pRow(r+i,k,a,b,c);'}}
vec3 unp(float v){float r=floor(v/65536.);v-=r*65536.;float g=floor(v/256.);return vec3(r,g,v-g*256.)/255.;}
vec4 pA,pB,pC;void pose(){pA=pB=pC=vec4(0.);${lerp?'if(iC.x<.99)pAn(iA,1.-iC.x,pA,pB,pC);if(iC.x>.01)pAn(iB,iC.x,pA,pB,pC);':'pAn(iC.x>.5?iB:iA,1.,pA,pB,pC);'}}
vec3 turn(vec3 v){float c=cos(iP.w),s=sin(iP.w);return vec3(v.x*c+v.z*s,v.y,-v.x*s+v.z*c);}\n`;
function matOf(u,n,lerp,depth){const m=depth?new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}):new THREE.MeshStandardMaterial({roughness:.78,metalness:0});m.customProgramCacheKey=()=>'ppl'+n+lerp+depth;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);const P='vec4 q0=vec4(position,1.);vec3 transformed=turn(vec3(dot(pA,q0),dot(pB,q0),dot(pC,q0))*iC.y)+iP.xyz;';
    if(depth){s.vertexShader=HEAD(n,lerp)+s.vertexShader.replace('#include <begin_vertex>','pose();'+P);return}
    s.vertexShader=HEAD(n,lerp)+'varying vec3 vPC,vPU;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','pose();vec3 objectNormal=turn(vec3(dot(pA.xyz,normal),dot(pB.xyz,normal),dot(pC.xyz,normal)));').replace('#include <begin_vertex>',P+'vPU=vec3(uv,iC.z);float mk=aC.a*255.;vPC=aC.rgb*(mk<40.?vec3(1.):mk<160.?unp(iT.x):unp(iT.y));');
    s.fragmentShader='varying vec3 vPC,vPU;uniform mediump sampler2DArray uM;\n'+s.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb*=texture(uM,vPU).rgb*vPC;')};return m}
const LAY=48,ST=18;
export class Mass{
  constructor(G){this.G=G;const Q=G.Q,S=this.S=[256,256,384][Q];this.arch=[];this.key={};this.data=new Uint8Array(LAY*S*S*4);const t=this.tex=new THREE.DataArrayTexture(this.data,S,S,LAY);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.colorSpace=THREE.SRGBColorSpace;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=Q?4:1;
    this.u={uB:{value:bakeAll()},uT:{value:0},uM:{value:t}};this.mA=matOf(this.u,4,1,0);this.mB=matOf(this.u,2,0,0);this.dA=matOf(this.u,4,1,1);this.dB=matOf(this.u,2,0,1);
    this.lods=[[0,1],[0,1],[null,0,1]][Q];this.ds=[[5.5,17],[11,30],[5,17,44]][Q].map(v=>v*v);this.far=[85,125,170][Q]**2;this.fr=new THREE.Frustum();this.pm=new THREE.Matrix4();this.sh=G.ren?.shadowMap.enabled;this.gen=[0,1].map(sex=>this.mesh(bodyGeo({sex,skin:2,hair:sex?'h_bob':'h_short'},{top:sex?'long':'jacket',topCol:W,art:'',bot:'jeans',botCol:W,shoes:'#2a2a2c'},[2]).R[0],this.mB,this.dB,96));
    if(!this.sh){this.bl=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),G.M.blob,220);this.bl.frustumCulled=false;this.bl.renderOrder=1;this.bl.count=0;G.scene.add(this.bl)}
    this.nc=[10,14,18][Q];for(let i=0;i<this.nc;i++)this.civ(i)}
  /* форма тела → буферы видеокарты */
  mesh(R,mat,dep,cap){const n=R.pos.length/3,g=new THREE.InstancedBufferGeometry(),nr=new Int8Array(n*4),uv=new Uint16Array(n*2),c=new Uint8Array(n*4),si=new Uint8Array(n*4),sw=new Uint8Array(n*4);
    for(let i=0;i<n;i++){for(let k=0;k<3;k++){nr[i*4+k]=Math.round(R.nor[i*3+k]*127);c[i*4+k]=Math.min(255,Math.round(R.col[i*3+k]*255))}uv[i*2]=R.uv[i*2]*65535;uv[i*2+1]=R.uv[i*2+1]*65535;c[i*4+3]=[0,100,220][R.mk[i]];const o=[0,1,2,3].sort((a,b)=>R.sw[i*4+b]-R.sw[i*4+a]),two=mat===this.mB,sum=two?R.sw[i*4+o[0]]+R.sw[i*4+o[1]]:1;o.forEach((q,k)=>{si[i*4+k]=R.si[i*4+q];sw[i*4+k]=two&&k>1?0:Math.round(R.sw[i*4+q]/sum*255)})}
    g.setAttribute('position',new THREE.Float32BufferAttribute(R.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nr,4,true));g.setAttribute('uv',new THREE.BufferAttribute(uv,2,true));g.setAttribute('aC',new THREE.BufferAttribute(c,4,true));g.setAttribute('sI',new THREE.BufferAttribute(si,4));g.setAttribute('sW',new THREE.BufferAttribute(sw,4,true));g.setIndex(n>65535?new THREE.Uint32BufferAttribute(R.idx,1):new THREE.Uint16BufferAttribute(R.idx,1));
    const m=new THREE.Mesh(g,mat);m.customDepthMaterial=dep;m.frustumCulled=false;m.matrixAutoUpdate=false;m.receiveShadow=true;m.castShadow=!!this.sh&&mat===this.mA;m.visible=false;m.n=0;this.grow(m,cap);this.G.scene.add(m);return m}
  grow(m,cap){const g=m.geometry,old=m.a;m.cap=cap;m.a=new Float32Array(cap*ST);if(old)m.a.set(old);const b=new THREE.InstancedInterleavedBuffer(m.a,ST,1);b.setUsage(THREE.DynamicDrawUsage);m.b=b;let o=0;for(const[k,n]of[['iP',4],['iA',4],['iB',4],['iC',4],['iT',2]]){g.setAttribute(k,new THREE.InterleavedBufferAttribute(b,n,o));o+=n}g.instanceCount=0}
  /* новый тип человека: лицо и одежда рисуются один раз */
  add(key,look,fit,tint){const i=this.arch.length;if(i>=LAY)return 0;const{L,F,V,R}=bodyGeo(look,fit,this.lods),S=this.S,c=atlasCanvas(L,F,S),d=c.getContext('2d').getImageData(0,0,S,S).data,o=i*S*S*4;for(let y=0;y<S;y++)this.data.set(d.subarray((S-1-y)*S*4,(S-y)*S*4),o+y*S*4);this.tex.addLayerUpdate(i);this.tex.needsUpdate=true;
    this.arch.push({i,V,look:L,fit:F,tint,m:R.map(r=>this.mesh(r,this.mA,this.dA,12))});this.key[key]=i;return i}
  civ(i){const[l,f]=CIV[i];return this.add('c'+i,{...l},{...f,tw:f.topCol===W,bw:f.botCol===W},1)}
  /* кто это: seed — всегда один и тот же человек */
  who(seed,uni,o={}){const r=k=>h01(seed%9973,k);if(uni){const k=r(1)*2|0,sex=uni==='racer'||uni==='builder'||uni==='fire'||uni==='mech'||uni==='doppi'&&k===0?0:k,id='u:'+uni+sex;let a=this.key[id];if(a===undefined){const l=sex?{sex:1,skin:[1,2,3][r(2)*3|0],hair:['h_bun','h_bob','h_long'][r(3)*3|0],hairCol:r(4)*3|0}:{skin:[1,2,2,3][r(2)*4|0],hair:['h_short','h_top'][r(3)*2|0],beard:r(4)*3|0};a=this.add(id,{...l,seed:30+this.arch.length},uniform(uni,{shoes:'#15171a'}),0)}return{ar:a,tt:WT,bt:WT,s:.96+r(5)*.08}}
    const a=o.ar??(r(1)*this.nc|0),A=this.arch[a];return{ar:a,tt:A.fit.tw?TP[r(6)*TP.length|0]:WT,bt:A.fit.bw?BP[r(7)*BP.length|0]:WT,s:.95+r(5)*.09}}
  /* тот же человек как подробная фигура со скелетом */
  full(w,opt){const A=this.arch[w.ar],un=v=>'#'+new THREE.Color((v>>16)/255,(v>>8&255)/255,(v&255)/255).getHexString(),f={...A.fit};if(f.tw)f.topCol=un(w.tt);if(f.bw)f.botCol=un(w.bt);return[{...A.look,h:w.s},f]}
  begin(T){const C=this.G.cam;C.updateMatrixWorld();C.matrixWorldInverse.copy(C.matrixWorld).invert();this.pm.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse);this.fr.setFromProjectionMatrix(this.pm);this.T=this.u.uT.value=T%3600;for(const a of this.arch)for(const m of a.m)m.n=0;this.gen[0].n=this.gen[1].n=0;this.nb=0;this.cnt=0;this.all=this.G.cab||this.G.studio;this.c=C.position}
  /* p: {x,y,z,ry,ar,tt,bt,s,a:[номер движения, сдвиг, темп],b:то же прошлое,k:доля прошлого} */
  put(p){const c=this.c,dx=p.x-c.x,dy=p.y+.9-c.y,dz=p.z-c.z,d=dx*dx+dy*dy+dz*dz;if(d>this.far)return false;if(!this.all||d>3600){const P=this.fr.planes,x=p.x,y=p.y+.9,z=p.z,r=this.sh&&d<500?7:1.15;for(let i=0;i<6;i++){const q=P[i],n=q.normal;if(n.x*x+n.y*y+n.z*z+q.constant<-r)return false}}
    const A=this.arch[p.ar];let l=0;while(l<this.ds.length&&d>this.ds[l])l++;const far=l>=this.ds.length,V=A.V,g=far?this.gen[V&1]:A.m[l],v=far?V&1:V;if(g.n>=g.cap)this.grow(g,g.cap*2);const a=g.a,o=g.n++*ST,X=AN[p.a[0]],Y=p.k>.01?AN[p.b[0]]:X,yb=p.k>.01?p.b:p.a;
    a[o]=p.x;a[o+1]=p.y;a[o+2]=p.z;a[o+3]=p.ry;a[o+4]=v*NR+X.row;a[o+5]=X[1];a[o+6]=p.a[1];a[o+7]=p.a[2]/X[2];a[o+8]=v*NR+Y.row;a[o+9]=Y[1];a[o+10]=yb[1];a[o+11]=yb[2]/Y[2];a[o+12]=p.k||0;a[o+13]=p.s;a[o+14]=p.ar;a[o+15]=0;a[o+16]=p.tt;a[o+17]=p.bt;this.cnt++;
    if(this.bl&&d<1600&&this.nb<220&&!p.nb){const e=this.bl.instanceMatrix.array,i=this.nb++*16;e[i]=.95;e[i+1]=e[i+2]=e[i+3]=e[i+4]=0;e[i+5]=1;e[i+6]=e[i+7]=e[i+8]=e[i+9]=0;e[i+10]=.95;e[i+11]=0;e[i+12]=p.x;e[i+13]=p.y+.025;e[i+14]=p.z;e[i+15]=1}return true}
  end(){const f=m=>{const g=m.geometry;m.visible=m.n>0;g.instanceCount=m.n;if(m.n){m.b.clearUpdateRanges();m.b.addUpdateRange(0,m.n*ST);m.b.needsUpdate=true}};for(const a of this.arch)a.m.forEach(f);this.gen.forEach(f);if(this.bl){this.bl.count=this.nb;this.bl.visible=this.nb>0;this.bl.instanceMatrix.needsUpdate=true}}
  /* новое движение с плавным переходом; once — сыграть с начала */
  set(p,name,v){const n=AI[name]??0,r=V0[n]?(v||V0[n])/V0[n]:1;if(p.a&&p.a[0]===n){if(Math.abs(p.a[2]-r)>.02){p.a[1]=(p.a[1]+this.T*(p.a[2]-r)/AN[n][2])%1;p.a[2]=r}return}p.b=p.a||[n,0,1];p.k=p.a?1:0;let ph=p.ph??(p.ph=Math.random());if(AN[n][5])ph=-(this.T/AN[n][2])%1;p.a=[n,(ph+2)%1,r]}
}
export const tints={TOPS,BOTS};
