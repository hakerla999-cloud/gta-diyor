// Pets, detailing and the city radio: rules shared by the game and the server.
const n3=(a,b,c)=>[a,b,c];
/* питомец: имя вида, цена, вид тела, цвет, высота */
export const PETS={
 alabai:[n3('Алабай','Alabay','Alabai'),1800,'dog','#efe7d8',1.25],ovch:[n3('Овчарка','Ovcharka','Shepherd'),1500,'dog','#8a5f35',1.08],korgi:[n3('Корги','Korgi','Corgi'),1300,'dog','#d98a3d',.72],
 ryzhik:[n3('Рыжий кот','Malla mushuk','Ginger cat'),600,'cat','#d9843a',1],belka:[n3('Белая кошка','Oq mushuk','White cat'),650,'cat','#f2efe8',1],
 krolik:[n3('Кролик','Quyon','Rabbit'),380,'rabbit','#b9aa98',1],popug:[n3('Попугай','To‘tiqush','Parrot'),750,'bird','#1fa35a',1],
 najda:[n3('Собака из приюта','Boshpana iti','Shelter dog'),0,'dog','#6b5a48',.95],barsik:[n3('Кот из приюта','Boshpana mushugi','Shelter cat'),0,'cat','#77736c',1]};
export const PFOOD={dry:[n3('Сухой корм','Quruq yem','Dry food'),12,35],meat:[n3('Вкусный обед','Mazali tushlik','Tasty lunch'),28,70],treat:[n3('Лакомство','Shirinlik','Treat'),8,12]};
export const PMAX=3;
/* мойка: имя, цена, что моется, секунд */
export const WASHP={fast:[n3('Экспресс: кузов','Ekspress: kuzov','Express: body'),25,1,12],full:[n3('Кузов и диски','Kuzov va disklar','Body and wheels'),60,2,16],lux:[n3('Кузов, диски и салон','Kuzov, disklar va salon','Body, wheels and cabin'),140,3,21],det:[n3('Детейлинг: полировка и керамика на 7 дней','Deteyling: polirovka va 7 kunlik keramika','Detailing: polish and 7-day ceramic coat'),420,4,28]};
export const SCENTS=['',n3('Лимон','Limon','Lemon'),n3('Кофе','Qahva','Coffee'),n3('Море','Dengiz','Sea'),n3('Дыня','Qovun','Melon')];
const cl=(v,a,b)=>v<a?a:v>b?b:v;
/* сытость и радость падают со временем, но питомец никогда не погибает */
export const petNow=(q,now)=>{const h=Math.max(0,(now-q.t)/36e5);return{food:cl(q.food-h*5,0,100),joy:cl(q.joy-h*4,0,100),hp:cl(q.hp-(q.food-h*5<5?h*2:h*.3),20,100)}};
const sync=(q,now)=>{Object.assign(q,petNow(q,now));q.t=now};
export const cityActs=({pay,earn,num,clean})=>{const P=fn=>(p,d,c)=>{const q=(p.pets||[]).find(x=>x.id===+d.i);if(!q)return'own';sync(q,c.now);return fn(p,q,d,c)};return{
 pnew(p,d,c){const k=Object.hasOwn(PETS,d.k||'')&&PETS[d.k];if(!k)return'bad';const L=p.pets||(p.pets=[]);if(L.length>=PMAX)return'full';if(!k[1]&&L.some(q=>q.k===d.k))return'have';const n=clean(d.n,14);if(!n)return'name';if(k[1]){const e=pay(p,k[1],k[0],c);if(e)return e}const id=p.nid++;L.push({id,k:d.k,n,food:70,joy:70,hp:100,t:c.now,b:c.now,xp:0});p.petOn=id;return{id}},
 pname:P((p,q,d)=>{const n=clean(d.n,14);if(!n)return'name';q.n=n;return{}}),
 psel(p,d){if(!d.i){p.petOn=0;return{}}if(!(p.pets||[]).some(q=>q.id===+d.i))return'own';p.petOn=+d.i;return{}},
 pfeed:P((p,q,d,c)=>{const f=Object.hasOwn(PFOOD,d.f||'')&&PFOOD[d.f];if(!f)return'bad';if(q.food>=97)return'fed';const e=pay(p,f[1],f[0],c);if(e)return e;q.food=cl(q.food+f[2],0,100);q.joy=cl(q.joy+4,0,100);return{}}),
 pplay:P((p,q,d,c)=>{if(c.now-(q.pt||0)<8e3)return'no';q.pt=c.now;q.joy=cl(q.joy+12,0,100);q.food=cl(q.food-1.5,0,100);q.xp=(q.xp||0)+1;return{}}),
 pvet:P((p,q,d,c)=>{if(q.hp>=99)return'have';const e=pay(p,45,n3('Ветеринар','Veterinar','Vet'),c);if(e)return e;q.hp=100;return{}}),
 pfree(p,d){const L=p.pets||[],i=L.findIndex(q=>q.id===+d.i);if(i<0)return'own';L.splice(i,1);if(p.petOn===+d.i)p.petOn=L[0]?.id||0;return{}},
 dwash(p,d,c){const w=Object.hasOwn(WASHP,d.k||'')&&WASHP[d.k],q=p.cars.find(x=>x.id===d.id);if(!w)return'bad';if(!q)return'own';const e=pay(p,w[1],n3('Автомойка','Avtoyuv','Car wash'),c);if(e)return e;q.dirt=0;if(w[2]>=2)q.rd=0;if(w[2]>=3){q.cd=0;q.scn=num(d.s,0,4)|0}if(w[2]>=4)q.cer=c.now+7*864e5;return{}},
 fmsong(p,d,c){const i=num(d.i,0,5)|0,s=clean(d.s,80);const e=pay(p,15,n3('Песня на радио','Radioda qo‘shiq','Song on the radio'),c);if(e)return e;return{i,s}}}};
/* грязь копится с километрами; керамика защищает */
export const dirtUp=(q,km,now)=>{const k=km*.035*(q.cer>now?.3:1);q.dirt=cl((q.dirt||0)+k,0,1);q.rd=cl((q.rd||0)+k*1.4,0,1);q.cd=cl((q.cd||0)+km*.012,0,1)};
