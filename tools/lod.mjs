// Makes light versions of the person model for crowds: node tools/lod.mjs [full human.json] [full human.bin]
// Only lists of triangles are added to human.bin; the points stay the same, so every body, age and outfit works.
import fs from 'node:fs';
import{MeshoptSimplifier as S}from'meshoptimizer';
await S.ready;
const R=new URL('../public/',import.meta.url).pathname,[ij=R+'human.json',ib=R+'human.bin']=process.argv.slice(2),j=JSON.parse(fs.readFileSync(ij)),src=fs.readFileSync(ib),N0=j.full||src.length,b=src.subarray(0,N0),B=b.buffer.slice(b.byteOffset,b.byteOffset+N0);
const K={head:[.26,.10,.030],hand_l:[.28,.09,.035],hand_r:[.28,.09,.035],eye_l:[.3,.16,0],eye_r:[.3,.16,0],shoes:[.26,.10,.035],def:[.26,.085,.026]},F=new Set(['skirt','h_long','h_bob','h_bun']),out=[b];let off=N0;const sum=[0,0,0,0];
if(off%2){out.push(Buffer.alloc(1));off++}
for(const p of j.parts){const v=F.has(p.n)?1:0,P=Float32Array.from(new Int16Array(B,p.p[v],p.v*3),q=>q/1000),T=new Uint16Array(B,p.i,p.t*3),k=K[p.n]||K.def;sum[0]+=p.t;p.l=[];k.forEach((r,q)=>{let I=new Uint32Array(0);if(r>0){const want=Math.max(4,Math.round(p.t*r))*3;[I]=S.simplify(new Uint32Array(T),P,3,want,q?.35:.12,q?[]:['LockBorder']);if(I.length>want*1.35)[I]=S.simplify(new Uint32Array(T),P,3,want,1,['Prune']);if(I.length>want*1.5||I.length<want*.6)[I]=S.simplifySloppy(new Uint32Array(T),P,3,null,want,1)}const u=Buffer.from(Uint16Array.from(I).buffer);out.push(u);p.l.push(off,I.length/3);off+=u.length;sum[q+1]+=I.length/3})}
j.full=N0;fs.writeFileSync(R+'human.bin',Buffer.concat(out));fs.writeFileSync(R+'human.json',JSON.stringify(j));console.log('triangles',sum,'bytes',N0,'→',off);for(const p of j.parts)console.log(p.n.padEnd(8),p.t,p.l.filter((_,i)=>i%2).join(' '));
