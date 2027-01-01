// The season changes while people play: decorations are swapped cell by cell, and every day there are ten seasonal things to find in the streets.
import*as THREE from'three';
import{SE,setSea}from'./ny.js';import{SN}from'./seaui.js';
import{finds,FN}from'../shared/season.js';import{today}from'../shared/rules.js';
import*as AU from'./audio.js';
const PI=Math.PI,IC={win:'❄️',spr:'🌷',sum:'🍉',aut:'🎃'},NM={win:['снежинку','qor parchasini','a snowflake'],spr:['тюльпан','lolani','a tulip'],sum:['арбуз','tarvuzni','a watermelon'],aut:['тыкву','qovoqni','a pumpkin']};
export class Season{
  constructor(G){this.G=G;this.T=0;this.g=new THREE.Group();G.scene.add(this.g);this.L=[];this.key='';this.was=SE.s;this.busy=0}
  /* одна находка: настоящая модель, светится и вращается */
  model(s){const g=new THREE.Group(),m=(geo,c,x=0,y=0,z=0,e=.25)=>{const q=new THREE.Mesh(geo,this['m'+c]||(this['m'+c]=new THREE.MeshStandardMaterial({color:c,roughness:.35,emissive:c,emissiveIntensity:e})));q.position.set(x,y,z);g.add(q);return q};
    if(s==='win'){for(let i=0;i<6;i++){const a=i*PI/3,b=m(new THREE.BoxGeometry(.05,.5,.05),'#cfeeff',Math.sin(a)*.25,Math.cos(a)*.25,0,.8);b.rotation.z=-a;for(const t of[-1,1]){const k=m(new THREE.BoxGeometry(.04,.17,.04),'#ffffff',Math.sin(a)*.34+Math.sin(a+t*.9)*.08,Math.cos(a)*.34+Math.cos(a+t*.9)*.08,0,.8);k.rotation.z=-(a+t*.9)}}}
    else if(s==='spr'){m(new THREE.CylinderGeometry(.018,.022,.6,8),'#3f8a34',0,-.12);for(let i=0;i<5;i++){const a=i*PI*.4,p=m(new THREE.SphereGeometry(.13,12,10),'#e2344a',Math.cos(a)*.07,.28,Math.sin(a)*.07);p.scale.set(.75,1.45,.75)}for(const t of[-1,1]){const l=m(new THREE.SphereGeometry(.2,10,8),'#4a9a3a',t*.1,-.14);l.scale.set(.18,1,.4);l.rotation.z=-t*.45}}
    else if(s==='sum'){const b=m(new THREE.SphereGeometry(.34,24,16,0,PI),'#2f8a3a');const r=m(new THREE.CircleGeometry(.315,28),'#f0384a',0,0,-.004);r.rotation.y=PI;b.rotation.y=0;const r2=m(new THREE.RingGeometry(.285,.34,28),'#e9f5d2',0,0,-.006);r2.rotation.y=PI;for(let i=0;i<11;i++){const a=i*2.4,q=.07+Math.sqrt(i/11)*.17;const k=m(new THREE.SphereGeometry(.018,6,5),'#1a1210',Math.cos(a)*q,Math.sin(a)*q,-.012,0);k.scale.z=.5}}
    else{for(let i=0;i<9;i++){const a=i*PI*2/9,p=m(new THREE.SphereGeometry(.2,12,10),'#e07a1f',Math.cos(a)*.15,0,Math.sin(a)*.15);p.scale.set(.85,1.15,.85)}m(new THREE.CylinderGeometry(.025,.045,.16,8),'#5f7a2c',0,.28)}
    g.traverse(q=>{if(q.isMesh)q.castShadow=true});return g}
  fill(){const G=this.G,d=today(G.serverNow()),k=d+SE.s;if(k===this.key)return;this.key=k;for(const q of this.L){q.g.traverse(m=>m.geometry?.dispose());q.g.removeFromParent()}this.L=finds(d).map(([x,z],i)=>{const g=this.model(SE.s);g.visible=false;this.g.add(g);return{i,x,z,g,d}})}
  got(q){const f=this.G.p?.fnd;return!!f&&f.d===q.d&&f.l.includes(q.i)}
  near(){const P=this.G.P;if(!P||P.layer||this.G.V)return null;return this.L.find(q=>!this.got(q)&&Math.hypot(q.x-P.x,q.z-P.z)<2.3)}
  can(){const q=this.near();if(!q||this.w)return null;return{t:'job',n:[`Взять ${NM[SE.s][0]}`,`${NM[SE.s][1]} olish`,`Take ${NM[SE.s][2]}`],f:()=>this.take(q)}}
  async take(q){if(this.w)return;this.w=1;const G=this.G;G.net?.pos?.(1);G.anim?.('reach');const r=await G.act('find',{i:q.i});this.w=0;if(r.err)return;AU.sfx(r.all?'win':'cash');q.g.visible=false;G.toast(r.all?[`${IC[SE.s]} Все ${r.n} находок за сегодня! +${r.sum} DIOR$`,`${IC[SE.s]} Bugungi ${r.n} ta topilma to‘plandi! +${r.sum} DIOR$`,`${IC[SE.s]} All ${r.n} finds of the day! +${r.sum} DIOR$`]:[`${IC[SE.s]} Находка ${r.n} из ${FN}. +${r.sum} DIOR$`,`${IC[SE.s]} Topilma ${r.n}/${FN}. +${r.sum} DIOR$`,`${IC[SE.s]} Find ${r.n} of ${FN}. +${r.sum} DIOR$`],'ok')}
  icons(){return this.G.focus.x>4e3?[]:this.L.filter(q=>!this.got(q)).map(q=>({x:q.x,z:q.z,i:IC[SE.s],c:'#ffffff'}))}
  update(dt){const G=this.G;this.T-=dt;if(this.T<=0){this.T=1;if(setSea(G.world(),G.serverNow()))this.busy=1;this.fill();if(SE.s!==this.was){this.was=SE.s;const n=SN[SE.s];G.toast([`${IC[SE.s]} Город переоделся: ${n[0].toLowerCase()}`,`${IC[SE.s]} Shahar kiyimini almashtirdi: ${n[1].toLowerCase()}`,`${IC[SE.s]} The city has changed: ${n[2].toLowerCase()}`])}}
    if(this.busy&&!G.W.redeco(G.focus.x,G.focus.z))this.busy=0;
    const t=G.now;for(const q of this.L){const on=!this.got(q)&&!G.P?.layer&&Math.hypot(q.x-G.focus.x,q.z-G.focus.z)<90;q.g.visible=on;if(on){q.g.position.set(q.x,G.W.base(q.x,q.z)+1.15+Math.sin(t*2+q.i)*.08,q.z);q.g.rotation.y=t*1.3+q.i}}}
}
