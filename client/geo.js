// Collects thousands of simple shapes into a few big meshes (one per material), so the city draws fast.
import * as THREE from 'three';
const lin={};export const C=h=>lin[h]||(lin[h]=(c=>[c.r,c.g,c.b])(new THREE.Color(h)));
const F6=[[0,0,1,[-1,0],[1,0]],[0,0,-1,[1,0],[-1,0]],[1,0,0,[0,1],[0,-1]],[-1,0,0,[0,-1],[0,1]]];
export class Batch{
  constructor(M){this.M=M;this.m=new Map();this.rec=null}
  g(k){let g=this.m.get(k);if(!g)this.m.set(k,g={p:[],n:[],u:[],c:[],i:[]});return g}
  quad(k,a,b,c,d,col='#fff',uv=[0,0,1,1],n){
    const g=this.g(k),o=g.p.length/3,q=C(col);if(!n){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];const l=Math.hypot(...n)||1;n=[n[0]/l,n[1]/l,n[2]/l]}
    g.p.push(...a,...b,...c,...d);for(let i=0;i<4;i++){g.n.push(n[0],n[1],n[2]);g.c.push(q[0],q[1],q[2])}g.u.push(uv[0],uv[1],uv[2],uv[1],uv[2],uv[3],uv[0],uv[3]);g.i.push(o,o+1,o+2,o,o+2,o+3);
  }
  /* коробка: x,z — центр, y — низ; o: {ry,fit:[ширина окна,высота этажа],no:'tbnsew',uv,v0} */
  box(k,x,y,z,w,h,d,col='#fff',o={}){if(this.rec&&!o.soft)this.rec.push([x,y,z,w,h,d,o.ry||0,k]);
    const s=this.M[k]?.userData.s||1,c=Math.cos(o.ry||0),n=Math.sin(o.ry||0),hwx=w/2,hd=d/2,T=(a,b)=>[x+a*c+b*n,z-a*n+b*c],no=o.no||'',y1=y+h,u0=o.u0||0,v0=o.v0||0;
    const P=[T(-hwx,hd),T(hwx,hd),T(hwx,-hd),T(-hwx,-hd)],nm=['s','e','n','w'];
    for(let i=0;i<4;i++){if(no.includes(nm[i]))continue;const A=P[i],B=P[(i+1)%4],L=i%2?d:w;let U=L/s,V=h/s;if(o.fit){U=Math.max(1,Math.round(L/o.fit[0]))/4;V=Math.max(1,Math.round(h/o.fit[1]))/4}else if(o.uv){U=o.uv[0];V=o.uv[1]}
      const N=[(i===0?n:i===1?c:i===2?-n:-c),0,(i===0?c:i===1?-n:i===2?-c:n)];this.quad(k,[A[0],y,A[1]],[B[0],y,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]],col,[u0+i*.25,v0,u0+i*.25+U,v0+V],N)}
    const kt=o.top||k,st=this.M[kt]?.userData.s||1,tc=o.topCol||col;
    if(!no.includes('t'))this.quad(kt,[P[0][0],y1,P[0][1]],[P[1][0],y1,P[1][1]],[P[2][0],y1,P[2][1]],[P[3][0],y1,P[3][1]],tc,[0,0,w/st,d/st],[0,1,0]);
    if(o.bot)this.quad(k,[P[3][0],y,P[3][1]],[P[2][0],y,P[2][1]],[P[1][0],y,P[1][1]],[P[0][0],y,P[0][1]],col,[0,0,w/s,d/s],[0,-1,0]);
  }
  /* плоский прямоугольник на земле */
  flat(k,x0,z0,x1,z1,y,col='#fff',o={}){const s=this.M[k]?.userData.s||1,u=o.uv||[x0/s,-z1/s,x1/s,-z0/s];this.quad(k,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],col,u,[0,1,0])}
  rect(k,x,z,w,d,y,col,ry=0){const c=Math.cos(ry),n=Math.sin(ry),s=this.M[k]?.userData.s||1,T=(a,b)=>[x+a*c+b*n,y,z-a*n+b*c];this.quad(k,T(-w/2,d/2),T(w/2,d/2),T(w/2,-d/2),T(-w/2,-d/2),col,[0,0,w/s,d/s],[0,1,0])}
  cyl(k,x,y,z,r0,r1,h,seg=10,col='#fff',o={}){if(this.rec&&!o.soft){const r=Math.max(r0,r1),q=o.ry||0,c=Math.cos(q),s=Math.sin(q);this.rec.push(o.ax==='x'?[x+h/2*c,y-r,z-h/2*s,h,2*r,2*r,q,k]:o.ax==='z'?[x+h/2*s,y-r,z+h/2*c,2*r,2*r,h,q,k]:[x,y,z,r*1.8,h,r*1.8,q,k])}
    const g=this.g(k),b=g.p.length/3,q=C(col),s=this.M[k]?.userData.s||1,ax=o.ax||'y',sl=(r0-r1)/h;
    const put=(a,r,t,n,u,v)=>{const X=Math.cos(a)*r,Z=Math.sin(a)*r;let p=[X,t,Z],m=n;if(ax==='x'){p=[t,X,Z];m=[n[1],n[0],n[2]]}if(ax==='z'){p=[X,Z,t];m=[n[0],n[2],n[1]]}if(o.ry){const c=Math.cos(o.ry),e=Math.sin(o.ry);p=[p[0]*c+p[2]*e,p[1],-p[0]*e+p[2]*c];m=[m[0]*c+m[2]*e,m[1],-m[0]*e+m[2]*c]}g.p.push(x+p[0],y+p[1],z+p[2]);g.n.push(...m);g.c.push(q[0],q[1],q[2]);g.u.push(u,v)};
    const fl=ax==='y'?1:-1,tri=(a,b_,c)=>fl>0?g.i.push(b+a,b+b_,b+c):g.i.push(b+a,b+c,b+b_);
    for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,l=Math.hypot(1,sl),n=[Math.cos(a)/l,sl/l,Math.sin(a)/l],u=i/seg*Math.max(1,Math.round(6.283*Math.max(r0,r1)/s));put(a,r0,0,n,u,0);put(a,r1,h,n,u,h/s)}
    for(let i=0;i<seg;i++){const a=i*2;tri(a,a+1,a+3);tri(a,a+3,a+2)}
    for(const[r,t,ny]of[[r1,h,1],[r0,0,-1]]){if(r<.001||(ny<0&&!o.bot))continue;const c=g.p.length/3-b;put(0,0,t,[0,ny,0],.5,.5);for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2;put(a,r,t,[0,ny,0],.5+Math.cos(a)*r/s,.5+Math.sin(a)*r/s)}for(let i=0;i<seg;i++)ny>0?tri(c,c+i+2,c+i+1):tri(c,c+i+1,c+i+2)}
  }
  ball(k,x,y,z,rx,ry,rz,a=10,e=7,col='#fff',o={}){if(this.rec&&!o.soft)this.rec.push([x,y-ry,z,rx*1.7,ry*2,rz*1.7,0,k]);const g=this.g(k),b=g.p.length/3,q=C(col),e0=o.e0??-Math.PI/2;for(let j=0;j<=e;j++)for(let i=0;i<=a;i++){const u=i/a*Math.PI*2,v=e0+(Math.PI/2-e0)*j/e,c=Math.cos(v),X=Math.cos(u)*c,Y=Math.sin(v),Z=Math.sin(u)*c;g.p.push(x+X*rx,y+Y*ry,z+Z*rz);const l=Math.hypot(X/rx,Y/ry,Z/rz)||1;g.n.push(X/rx/l,Y/ry/l,Z/rz/l);g.c.push(q[0],q[1],q[2]);g.u.push(i/a*(o.uu||4),j/e*(o.vv||2))}
    for(let j=0;j<e;j++)for(let i=0;i<a;i++){const p=b+j*(a+1)+i;g.i.push(p,p+a+1,p+a+2,p,p+a+2,p+1)}}
  /* двускатная крыша вдоль x */
  gable(k,x,y,z,w,h,d,col,wall='plaster',wc='#eee',ry=0,ov=.5){const c=Math.cos(ry),n=Math.sin(ry),T=(a,b,t)=>[x+a*c+b*n,y+t,z-a*n+b*c],W=w/2+ov,D=d/2+ov,e=-h*ov/(d/2),s=this.M[k].userData.s||1,L=Math.hypot(D,h-e);
    this.quad(k,T(-W,D,e),T(W,D,e),T(W,0,h),T(-W,0,h),col,[0,0,2*W/s,L/s]);this.quad(k,T(W,-D,e),T(-W,-D,e),T(-W,0,h),T(W,0,h),col,[0,0,2*W/s,L/s]);this.quad(k,T(W,D,e-.08),T(-W,D,e-.08),T(-W,0,h-.08),T(W,0,h-.08),'#8a8378',[0,0,1,1]);this.quad(k,T(-W,-D,e-.08),T(W,-D,e-.08),T(W,0,h-.08),T(-W,0,h-.08),'#8a8378',[0,0,1,1]);
    for(const q of[-1,1])this.quad(wall,T(q*w/2,q*d/2,0),T(q*w/2,-q*d/2,0),T(q*w/2,0,h),T(q*w/2,0,h),wc,[0,0,d/4,h/4])}
  /* лента вдоль ломаной: pts [{x,z,y}] */
  ribbon(k,pts,w,dy,col='#fff',off=0){const g=this.g(k),b=g.p.length/3,q=C(col),s=this.M[k]?.userData.s||1;let L=0;pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],c=pts[Math.min(pts.length-1,i+1)],l=Math.hypot(c.x-a.x,c.z-a.z)||1,nx=-(c.z-a.z)/l,nz=(c.x-a.x)/l;if(i)L+=Math.hypot(p.x-pts[i-1].x,p.z-pts[i-1].z);for(const e of[-1,1]){const o=off+e*w/2;g.p.push(p.x+nx*o,(p.y||0)+dy,p.z+nz*o);g.n.push(0,1,0);g.c.push(q[0],q[1],q[2]);g.u.push(e*w/2/s,L/s)}if(i){const j=b+i*2;g.i.push(j-2,j-1,j+1,j-2,j+1,j)}})}
  add(k,geo,m,col){const g=this.g(k),b=g.p.length/3,p=geo.attributes.position,n=geo.attributes.normal,u=geo.attributes.uv,cc=geo.attributes.color,v=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(m),q=col?C(col):[1,1,1];for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);g.p.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();g.n.push(v.x,v.y,v.z);g.u.push(u?u.getX(i):0,u?u.getY(i):0);g.c.push(q[0]*(cc?cc.getX(i):1),q[1]*(cc?cc.getY(i):1),q[2]*(cc?cc.getZ(i):1))}if(geo.index)for(let i=0;i<geo.index.count;i++)g.i.push(b+geo.index.getX(i));else for(let i=0;i<p.count;i++)g.i.push(b+i)}
  geom(k){const g=this.m.get(k);if(!g)return null;const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));G.setAttribute('color',new THREE.Float32BufferAttribute(g.c,3));G.setIndex(g.p.length/3>65535?new THREE.Uint32BufferAttribute(g.i,1):new THREE.Uint16BufferAttribute(g.i,1));return G}
  build(parent,{shadow=true}={}){const r=[];for(const k of this.m.keys()){const M=this.M[k];if(!M){console.warn('нет материала',k);continue}const m=new THREE.Mesh(this.geom(k),M);m.geometry.computeBoundingSphere();m.castShadow=shadow&&!M.userData.noCast;m.receiveShadow=!M.userData.noRecv;m.matrixAutoUpdate=false;m.renderOrder=M.userData.order||0;parent.add(m);r.push(m)}this.m.clear();return r}
}
/* одна геометрия с цветами вершин: для фонарей, деревьев, мебели */
export function merged(M,fn){const b=new Batch(M);fn(b);const o={};for(const k of b.m.keys())o[k]=b.geom(k);return o}
