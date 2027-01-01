// The police never vanish in front of the player: patrol cars drive away, officers walk back to their cars, a helicopter joins at four stars.
import*as THREE from'three';
import{CARS,newCar}from'../shared/cars.js';
import{nodes}from'../shared/layout.js';
import{SpView}from'./spview.js';
import*as AU from'./audio.js';
const hy=Math.hypot,R=Math.random,PI=Math.PI,wrap=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a};
export const police={
  side(c,s=1){const w=CARS[c.car.model].hw+.55;return[c.x+Math.cos(c.ry)*w*s,c.z-Math.sin(c.ry)*w*s]},
  /* экипаж бежит обратно к своей машине и садится */
  aboard(a,v=5){const c=a.pc;a.back=1;a.st='idle';a.look=0;a.an='idle';a.tv=v;a.t=0;a.bT=this.G.now;c.wait=(c.wait||0)+1;c.wT=this.G.now;a.to=this.side(c,a.s2||1);a.done=()=>{const ok=this.G.autos.has(c.id)&&hy(c.x-a.x,c.z-a.z)<5.5;c.wait=Math.max(0,c.wait-1);a.back=0;if(ok){a.rm=1;AU.sfx('door')}else if(this.star&&!a.off){a.st='fight';a.pc=null}else{a.pc=null;this.walkOff(a)}}},
  walkOff(a){const P=this.G.P,an=Math.atan2(a.x-P.x,a.z-P.z)+(R()-.5),d=70;a.off=1;a.st='idle';a.look=0;a.tv=1.6;a.t=0;a.to=[a.x+Math.sin(an)*d,a.z+Math.cos(an)*d];a.done=()=>{this.walkOff(a)}},
  /* розыск снят: полиция остаётся в городе и спокойно уезжает */
  standDown(){for(const a of this.e)if(a.kind==='cop'&&!a.tag&&a.hp>0&&!a.off){a.off=1;a.mad=0;if(a.back)continue;if(a.pc&&this.pc.includes(a.pc)&&hy(a.pc.x-a.x,a.pc.z-a.z)<60)this.aboard(a,2.2);else this.walkOff(a)}for(const c of[...this.pc])this.release(c);this.pc=[]},
  release(c){const i=this.pc.indexOf(c);if(i>=0)this.pc.splice(i,1);if(this.aw.includes(c)||!this.G.autos.has(c.id))return;c.siren=0;c.lv=this.G.now;c.to=null;c.path=null;c.rT=0;c.still=0;this.aw.push(c)},
  /* патруль ЮПХ не дождался водителя: та же машина продолжает погоню */
  adopt(c){const i=this.aw.indexOf(c);if(i>=0)this.aw.splice(i,1);c.siren=1;c.lv=0;c.to=null;c.path=null;c.rT=0;c.crew=0;if(!this.pc.includes(c))this.pc.push(c)},
  target(c){const L=nodes.filter(n=>{const d=hy(n.x-c.x,n.z-c.z);return n.k!=='mt'&&d>160&&d<420});const n=L[R()*L.length|0];c.to=n?[n.x,n.z]:[c.x,c.z]},
  leaving(dt){const G=this.G,P=G.focus;if(!this.aw.length)return;for(const c of[...this.aw]){if(!G.autos.has(c.id)){this.aw.splice(this.aw.indexOf(c),1);continue}if(c.wait>0&&G.now-c.lv<14){c.v=c.vv=c.vx=c.vz=0;continue}c.wait=0;if(!c.to||hy(c.to[0]-c.x,c.to[1]-c.z)<22)this.target(c);this.drive(c,dt);c.still=c.v<.3?(c.still||0)+dt:0;const d=hy(c.x-P.x,c.z-P.z),hid=!G.inView(c.x,1,c.z);if(c.still>6){c.still=0;this.target(c);c.path=null}if(d>300||d>120&&hid||this.aw.length>[2,4,6][G.Q]&&hid&&d>45){this.gone(c);this.aw.splice(this.aw.indexOf(c),1)}}},
  /* ближайший патруль из потока включает сирену и едет за игроком */
  call(){const G=this.G,P=G.P;if(G.share?.f)return null;let b=null,bd=150;for(const a of G.traffic.a){if(a.model!=='patrol'||a.pl||a.hold||a.hid||a.turn)continue;const d=hy(a.x-P.x,a.z-P.z);if(d>14&&d<bd){bd=d;b=a}}if(!b)return null;G.traffic.a.splice(G.traffic.a.indexOf(b),1);const c=this.car(b.x,b.z,1);if(!c){G.traffic.a.push(b);return null}c.ry=b.ry;c.v=b.v||0;c.car.model='patrol';return c},
  /* пеший патруль заметил нарушителя */
  join(){const G=this.G,P=G.P,W=G.crowd.w;for(let i=W.length-1;i>=0;i--){const w=W[i];if(!w.cop||w.gh||hy(w.x-P.x,w.z-P.z)>34)continue;if(!this.sees(w,34))continue;W.splice(i,1);this.e.push(Object.assign(w,{kind:'cop',hp:70,max:70,gun:0,v:4.9,st:'fight',t:0,cd:1+R(),hT:0}))}},
  copter(dt){const G=this.G,P=G.P,F=G.focus,on=this.star>=4&&!P.layer;let h=this.hel;if(!h&&!on)return;if(!h){const a=R()*6.28;h=this.hel={v:new SpView({...newCar('burgutx','pheli'),col:'#1d3f86'},G.Q),x:F.x+Math.sin(a)*190,z:F.z+Math.cos(a)*190,y:75,ry:a+PI,a,vx:0,vz:0};G.scene.add(h.v.root);const g=new THREE.ConeGeometry(1,1,28,1,true);g.translate(0,-.5,0);h.b=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:'#dfeeff',transparent:true,opacity:.07,depthWrite:false,side:2,blending:THREE.AdditiveBlending}));h.p=new THREE.Mesh(new THREE.CircleGeometry(1,40).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#eaf4ff',transparent:true,opacity:.2,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3}));h.r=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),new THREE.MeshBasicMaterial({color:'#ff2a1a',toneMapped:false}));G.scene.add(h.b,h.p,h.r);G.toast(['Над тобой полицейский вертолёт! Спрячься под крышей','Tepangda politsiya vertolyoti! Tom ostiga yashirin','A police helicopter is above you! Hide under a roof'],'err')}
    /* кружит над игроком, а после погони улетает */h.a+=dt*.22;const tx=on?F.x+Math.sin(h.a)*24:h.x+Math.sin(h.ry)*120,tz=on?F.z+Math.cos(h.a)*24:h.z+Math.cos(h.ry)*120,dx=tx-h.x,dz=tz-h.z,d=hy(dx,dz)||1,sp=Math.min(on?52:34,d*.9),k=Math.min(1,dt*1.1);h.vx+=(dx/d*sp-h.vx)*k;h.vz+=(dz/d*sp-h.vz)*k;h.x+=h.vx*dt;h.z+=h.vz*dt;h.y+=((on?(F.y||0)+58:130)-h.y)*Math.min(1,dt*.5);const v=hy(h.vx,h.vz);if(v>2)h.ry+=wrap(Math.atan2(h.vx,h.vz)-h.ry)*Math.min(1,dt*1.4);const r=h.v.root;r.position.set(h.x,h.y,h.z);r.rotation.set(Math.min(.2,v*.006),h.ry,0,'YXZ');h.v.update(dt,{v,drl:1});
    /* луч виден ночью и в сумерках; под крышей вертолёт тебя теряет */const gy=G.W.ground(F.x,F.z,(F.y||0)+1),see=on&&d<90&&!this.roof(F);h.see=see;const nt=Math.max(G.sky.night,.18);h.b.visible=h.p.visible=see;if(see){const from=new THREE.Vector3(h.x,h.y-1.2,h.z),to=new THREE.Vector3(F.x,gy,F.z),D=to.clone().sub(from),l=D.length();h.b.position.copy(from);h.b.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),D.divideScalar(l));h.b.scale.set(3.4,l,3.4);h.b.material.opacity=.035*nt;h.p.position.set(F.x,gy+.07,F.z);h.p.scale.setScalar(4);h.p.material.opacity=.34*nt;this.seen=G.now}
    h.r.position.set(h.x,h.y-.4,h.z);h.r.visible=(G.now*2|0)%2===0;if(!on&&hy(h.x-F.x,h.z-F.z)>320)this.hgone()},
  roof(F){const G=this.G;if((this.rfT||0)<G.now){this.rfT=G.now+.4;const o=new THREE.Vector3(F.x,(F.y||0)+2.2,F.z);this.rf_=(G.sky.indoor>.5)||G.W.ray(o,new THREE.Vector3(0,1,0),40)<39.5}return this.rf_},
  hgone(){const h=this.hel;if(!h)return;this.hel=null;h.v.dispose();for(const m of[h.b,h.p,h.r]){m.geometry.dispose();m.material.dispose();m.removeFromParent()}}
};

