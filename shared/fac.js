// DIOR BUSINESS: a clothing factory from design to sale. One deterministic simulation; the server owns the result, the browser only shows it.
const L3=(a,b,c)=>[a,b,c];
export const FPRICE=3500,FBAL=700,FLV=[0,0,6000,15000],FCAP=3*3600;
/* товар: имя, справедливая цена, ткань, нитки */
export const FKIND={tee:[L3('Футболка','Futbolka','T-shirt'),40,1,1,'tshirt'],hood:[L3('Худи','Xudi','Hoodie'),85,2,2,'long'],jack:[L3('Куртка','Kurtka','Jacket'),130,3,3,'jacket']};
export const FMAT={cloth:[L3('Ткань','Mato','Cloth'),8,'🧵'],thread:[L3('Нитки','Ip','Thread'),2,'🪡'],paint:[L3('Краска','Bo‘yoq','Paint'),3,'🎨'],label:[L3('Этикетки','Yorliq','Labels'),1,'🏷️'],box:[L3('Коробки','Quti','Boxes'),2,'📦']};
/* станок: имя, модель, секунд на вещь, кВт, профессия */
export const FST=[[L3('Раскрой','Bichish','Cutting'),'CUT-200',9,3,'cut'],[L3('Шитьё','Tikish','Sewing'),'SEW-X4',15,2,'sew'],[L3('Печать','Bosma','Printing'),'PRINT-7',10,4,'prn'],[L3('Контроль качества','Sifat nazorati','Quality check'),'QC-EYE',7,1,'qc'],[L3('Упаковка','Qadoqlash','Packing'),'PACK-3',8,2,'pck']];
export const FROLE={cut:[L3('Закройщик','Bichuvchi','Cutter'),38],sew:[L3('Швея','Tikuvchi','Seamstress'),44],prn:[L3('Печатник','Bosmachi','Printer'),40],qc:[L3('Контролёр качества','Sifat nazoratchisi','Quality inspector'),42],pck:[L3('Упаковщик','Qadoqlovchi','Packer'),34],slr:[L3('Продавец','Sotuvchi','Shop assistant'),40]};
export const FART=['','logo','block','stripe','adras','brand'];
export const FRES={spd:[L3('Быстрые станки: +12% скорости','Tez dastgohlar: +12% tezlik','Faster machines: +12% speed'),900],qual:[L3('Точный крой: +5 к качеству','Aniq bichim: sifat +5','Precise cut: +5 quality'),800],eco:[L3('Бережная техника: износ −25%','Tejamkor texnika: yeyilish −25%','Gentle machines: −25% wear'),700]};
/* ---------- другие заводы: та же честная линия из пяти станков, свой товар ---------- */
const O_=(n,k,L)=>({n,k,L});
const role=(a,b,c,w)=>[L3(a,b,c),w];
export const FTY={
 wear:{n:L3('Завод одежды','Kiyim zavodi','Clothing factory'),i:'👕',K:FKIND,M:FMAT,S:FST,R:FROLE,qc:3,at:{cloth:0,thread:1,paint:2,label:4,box:4},price:FPRICE,bal:FBAL,dm:1,sc:1,pl:'fab',take:L3('Надеть','Kiyish','Wear')},
 phone:{n:L3('Завод телефонов','Telefon zavodi','Phone factory'),i:'📱',price:9000,bal:2500,dm:.36,sc:2.5,qc:3,pl:'fphone',take:L3('Взять себе','O‘zimga olish','Keep one'),
  K:{std:[L3('Смартфон','Smartfon','Smartphone'),260,{chip:1,scr:1,bat:1,case:1,box:1},0],pro:[L3('Большой смартфон','Katta smartfon','Large smartphone'),420,{chip:2,scr:1,bat:1,case:1,box:1},15],ult:[L3('Флагман','Flagman','Flagship'),720,{chip:3,scr:2,bat:1,case:2,box:1},50]},
  M:{chip:[L3('Чипы','Chiplar','Chips'),38,'🧠'],scr:[L3('Экраны','Ekranlar','Screens'),45,'🖼️'],bat:[L3('Батареи','Batareyalar','Batteries'),16,'🔋'],case:[L3('Корпуса','Korpuslar','Cases'),18,'🔲'],box:[L3('Коробки','Qutilar','Boxes'),4,'📦']},at:{chip:0,scr:1,bat:1,case:2,box:4},
  O:{cam:O_(L3('Камеры','Kameralar','Cameras'),'chip',[['12 MP',0],['48 + 12 MP',55],['200 + 48 + 12 MP',120]]),mem:O_(L3('Память','Xotira','Storage'),'chip',[['128 GB',0],['256 GB',55],['1 TB',120]]),bat:O_(L3('Батарея','Batareya','Battery'),'bat',[['4000 mAh',0],['5000 mAh',25],['6500 mAh',52]])},
  S:[[L3('Монтаж платы','Plata yig‘ish','Board mounting'),'SMT-900',18,5,'smt'],[L3('Сборка','Yig‘ish','Assembly'),'ASM-6',22,3,'asm'],[L3('Корпус и прошивка','Korpus va dastur','Case and firmware'),'FLASH-3',14,2,'fw'],[L3('Проверка','Tekshiruv','Testing'),'TEST-360',12,2,'qc'],[L3('Упаковка','Qadoqlash','Packing'),'PACK-5',10,2,'pck']],
  R:{smt:role('Оператор плат','Plata operatori','Board operator',62),asm:role('Сборщик','Yig‘uvchi','Assembler',56),fw:role('Программист прошивки','Dasturchi','Firmware engineer',80),qc:role('Тестировщик','Sinovchi','Tester',60),pck:role('Упаковщик','Qadoqlovchi','Packer',38),slr:role('Продавец','Sotuvchi','Shop assistant',46)}},
 pc:{n:L3('Завод компьютеров','Kompyuter zavodi','Computer factory'),i:'💻',price:26000,bal:6000,dm:.24,sc:5,qc:3,pl:'fpc',take:L3('Взять себе','O‘zimga olish','Keep one'),
  K:{lap:[L3('Ноутбук','Noutbuk','Laptop'),760,{cpu:1,ram:1,scr:1,case:1,box:1},0],pc:[L3('Домашний ПК','Uy kompyuteri','Home PC'),920,{cpu:1,ram:2,scr:1,case:1,box:1},10],gam:[L3('Игровой ПК','O‘yin kompyuteri','Gaming PC'),1600,{cpu:2,ram:2,scr:1,case:2,box:2},35]},
  M:{cpu:[L3('Процессоры','Protsessorlar','Processors'),170,'🧠'],ram:[L3('Память','Xotira','Memory'),48,'📏'],scr:[L3('Экраны','Ekranlar','Screens'),85,'🖥️'],case:[L3('Корпуса','Korpuslar','Cases'),42,'🗄️'],box:[L3('Коробки','Qutilar','Boxes'),8,'📦']},at:{cpu:0,ram:1,scr:2,case:2,box:4},
  O:{ram:O_(L3('Память','Xotira','Memory'),'ram',[['16 GB',0],['32 GB',80],['64 GB',165]]),gpu:O_(L3('Видеокарта','Videokarta','Graphics card'),'cpu',[['DIOR X5',0],['DIOR X7',280],['DIOR X9 ULTRA',580]]),ssd:O_(L3('Диск','Disk','Drive'),'ram',[['512 GB',0],['1 TB',80],['4 TB',165]])},
  S:[[L3('Плата и процессор','Plata va protsessor','Board and CPU'),'SMT-1200',22,6,'smt'],[L3('Память и диски','Xotira va disk','Memory and drives'),'RAM-4',18,3,'asm'],[L3('Сборка корпуса','Korpusni yig‘ish','Case assembly'),'ASM-10',26,3,'fw'],[L3('Стресс-тест','Stress-test','Stress test'),'BURN-24',18,8,'qc'],[L3('Упаковка','Qadoqlash','Packing'),'PACK-7',12,2,'pck']],
  R:{smt:role('Инженер плат','Plata muhandisi','Board engineer',85),asm:role('Сборщик','Yig‘uvchi','Assembler',62),fw:role('Мастер корпуса','Korpus ustasi','Case builder',64),qc:role('Инженер тестов','Test muhandisi','Test engineer',78),pck:role('Упаковщик','Qadoqlovchi','Packer',42),slr:role('Продавец','Sotuvchi','Shop assistant',50)}},
 car:{n:L3('Автозавод','Avtozavod','Car factory'),i:'🚗',price:120000,bal:45000,dm:.075,sc:20,qc:4,wc:.1,pl:'fcar',big:1,take:L3('В мой гараж','Garajimga','To my garage'),
  K:{hatch:[L3('Хэтчбек','Xetchbek','Hatchback'),15500,{steel:2,motor:1,wheel:4,paint:1,elec:1},0,'chayqa'],sedan:[L3('Седан','Sedan','Saloon'),16500,{steel:2,motor:1,wheel:4,paint:1,elec:2},4,'navroz'],suv:[L3('Кроссовер','Krossover','Crossover'),26000,{steel:3,motor:2,wheel:4,paint:1,elec:2},10,'sayyoh'],sport:[L3('Спорткар','Sportkar','Sports car'),76000,{steel:4,motor:7,wheel:4,paint:2,elec:8},25,'barsm']},
  M:{steel:[L3('Сталь','Po‘lat','Steel'),1300,'🔩'],motor:[L3('Моторы','Motorlar','Motors'),3200,'⚙️'],wheel:[L3('Колёса','G‘ildiraklar','Wheels'),230,'🛞'],paint:[L3('Краска','Bo‘yoq','Paint'),420,'🎨'],elec:[L3('Электроника','Elektronika','Electronics'),900,'🔌']},at:{steel:0,paint:2,motor:3,wheel:3,elec:3},
  O:{eng:O_(L3('Мотор','Motor','Motor'),'motor',[['Обычный',0],['Сильный',4800],['Гоночный',9900]]),rim:O_(L3('Колёса','G‘ildiraklar','Wheels'),'wheel',[['Обычные',0],['Спорт',400],['Премиум',800]]),sal:O_(L3('Салон','Salon','Cabin'),'elec',[['Ткань',0],['Кожа',1500],['Люкс',3100]])},
  S:[[L3('Пресс','Press','Press'),'PRESS-5000',55,60,'prs'],[L3('Сварка роботами','Robot payvandi','Robot welding'),'WELD-R8',70,45,'wld'],[L3('Покраска','Bo‘yash','Painting'),'PAINT-LUX',60,30,'pnt'],[L3('Сборка','Yig‘ish','Assembly'),'LINE-4',80,20,'asm'],[L3('Проверка','Tekshiruv','Final check'),'CHECK-1',50,10,'qc']],
  R:{prs:role('Оператор пресса','Press operatori','Press operator',88),wld:role('Инженер роботов','Robot muhandisi','Robot engineer',120),pnt:role('Маляр','Bo‘yoqchi','Painter',92),asm:role('Сборщик машин','Mashina yig‘uvchi','Car assembler',98),qc:role('Испытатель','Sinovchi','Test driver',105),slr:role('Менеджер автосалона','Avtosalon menejeri','Dealership manager',95)}}};
export const TECH=['phone','pc','car'],CF=f=>FTY[f?.ty||'wear'];
/* состав одной вещи и её честная цена */
export const bom=(C,d)=>{const k=C.K[d.k];if(C===FTY.wear)return{cloth:k[2],thread:k[3],paint:d.art?1:0,label:1,box:1};const n={...k[2]};for(const o in C.O){const l=d.o?.[o]||0;if(l)n[C.O[o].k]+=C.O[o].k==='wheel'?l:l}return n};
export const fair=(C,d)=>{let s=C.K[d.k][1];for(const o in C.O||{})s+=C.O[o].L[d.o?.[o]||0][1];return s},ucost=(C,d)=>{const n=bom(C,d);let s=0;for(const k in n)s+=n[k]*C.M[k][1];return s};
const NM=['Aziza','Bobur','Dilnoza','Sardor','Malika','Jasur','Nilufar','Otabek','Zarina','Sherzod','Gulnora','Anvar'];
export const cap=f=>120*f.lv,whCap=f=>Math.round(150*f.lv*(CF(f).wc||1)),unit=(k,art)=>{const q=FKIND[k];return q[2]*FMAT.cloth[1]+q[3]*FMAT.thread[1]+(art?FMAT.paint[1]:0)+FMAT.label[1]+FMAT.box[1]};
const rnd=f=>{f.rs=(f.rs*48271)%2147483647;return f.rs/2147483647};
export const wage=(w,C=FTY.wear)=>Math.round(C.R[w.r][1]*(.8+w.sk/125)),who=(f,r)=>f.wk.find(w=>w.r===r);
export const quality=f=>{const S=CF(f).S;return Math.min(99,Math.round(62+(who(f,S[0][4])?.sk||0)*.08+(who(f,S[1][4])?.sk||0)*.14+(who(f,'qc')?.sk||0)*.08+(f.res.qual||0)*5))};
export const stock=f=>f.wh.reduce((s,q)=>s+q.n,0);
/* сколько покупателей в час придёт за вещью по такой цене */
export const demand=(f,q)=>{const d=f.des.find(x=>x.id===q.d);if(!d)return 0;const C=CF(f),k=d.pr/fair(C,d);return Math.max(0,Math.min(1.7,(1.62-k)/.62))*(75+15*f.lv)*C.dm*(q.q/85)};
export const op=(f,k,s,t,x)=>{f.oid++;f.his.unshift({id:f.oid,k,s:Math.round(s),t,x:x??''});if(f.his.length>40)f.his.length=40;f.bal=Math.round((f.bal+s)*100)/100;const g=f.sum;if(s>0)g.in+=s;else g.out-=s;return f.oid};
export const newFac=(n,br,c,now,rs,ty)=>({...(ty&&ty!=='wear'?{ty}:{}),n,br,c,born:now,t:now,bal:FTY[ty||'wear'].bal,lv:1,on:0,mch:FST.map(()=>({w:0,n:0})),wk:[],mat:Object.fromEntries(Object.keys(FTY[ty||'wear'].M).map(k=>[k,0])),des:[],did:0,wid:0,oid:0,ln:null,last:null,wh:[],ord:[],his:[],res:{},rs:rs||7,made:0,bad:0,sold:0,ca:0,idle:0,sum:{in:0,out:0},my:[]});
/* состояние станка словами, которые видны на экране */
export function state(f,i){const m=f.mch[i],w=who(f,CF(f).S[i][4]),l=f.ln;if(m.w>=100)return'NEED REPAIR';if(!w)return'NO WORKER';if(!f.on)return'PAUSED';if(w.rest)return'REST';if(!l)return f.last?'COMPLETED':'READY';if(l.p)return'PAUSED';if(l.pr[i]>0)return'WORKING';if(lack(f,i))return'NO MATERIALS';if((l.b[i+1]||0)>=6)return'PAUSED';return(i?l.b[i]:l.left)?'WORKING':left(l,i)?'READY':'COMPLETED'}
const left=(l,i)=>{let s=l.left;for(let q=0;q<i;q++)s+=l.b[q]+(l.pr[q]>0?1:0);return s};
const need=(f,i)=>{const C=CF(f),d=f.des.find(x=>x.id===f.ln.d),n=bom(C,d),o={};for(const k in n)if(C.at[k]===i&&n[k])o[k]=n[k];return o};
const lack=(f,i)=>{if(!f.ln||!(i?f.ln.b[i]:f.ln.left))return null;const n=need(f,i);return Object.keys(n).find(k=>f.mat[k]<n[k])||null};
export const lacking=f=>{if(!f.ln)return[];const o=new Set();for(let i=0;i<5;i++){const k=lack(f,i);if(k)o.add(k)}return[...o]};
/* шаг времени. Всё считается от прошлого раза, поэтому перезагрузка страницы ничего не повторяет */
export function tick(f,now){const C=CF(f),FST=C.S,FMAT=C.M;let T=Math.min(FCAP,Math.max(0,(now-f.t)/1000));if(T<.5)return f;const t0=now-T*1000;f.t=now;const s0=T>900?2:.5;let t=0;
  if(f.rs_&&now>=f.rs_.t){f.res[f.rs_.k]=(f.res[f.rs_.k]||0)+1;f.rs_=null}
  while(t<T-1e-6){const s=Math.min(s0,T-t);t+=s;const at=t0+t*1000;
    for(const o of f.ord)if(o.st==='r'&&at>=o.t+15e3){o.st='d';f.sold++;op(f,'sale',o.s,at,o.d);if(o.q<72&&rnd(f)<.05)op(f,'ret',-o.s,at,o.d)}if(f.ord.length&&f.ord[0].st==='d'&&f.ord.length>12)f.ord.shift();
    if(!f.on){if(!f.ord.some(o=>o.st==='r'))break;continue}
    let w=0;for(const x of f.wk)w+=wage(x,C);if(w){f.bal-=w*s/3600;f.sum.out+=w*s/3600;f.pay=(f.pay||0)+w*s/3600}if(f.bal<=0&&w){f.bal=0;f.on=0;f.why='pay';continue}
    let busy=0;const l=f.ln;
    for(let i=0;i<5;i++){const m=f.mch[i],x=who(f,FST[i][4]);if(!x)continue;if(x.rest){x.ti-=s/2.4;if(x.ti<=5)x.rest=0;continue}if(!l||l.p||m.w>=100)continue;
      if(!(l.pr[i]>0)){if((l.b[i+1]||0)>=6)continue;if(!(i?l.b[i]:l.left)||lack(f,i)){continue}const n=need(f,i);for(const k in n){f.mat[k]-=n[k];l.c+=n[k]*FMAT[k][1]}if(i)l.b[i]--;else l.left--;l.pr[i]=1e-6}
      busy=1;l.pr[i]+=s/FST[i][2]*(.75+x.sk/200)*(1+(f.res.spd||0)*.12)*(1+(f.lv-1)*.35);x.ti+=s/18;if(x.ti>=100){x.ti=100;x.rest=1}
      if(l.pr[i]>=1){l.pr[i]=0;m.n++;m.w=Math.min(100,m.w+.5*(1-.25*Math.min(3,f.res.eco||0)));x.sk=Math.min(100,x.sk+.03);
        if(i===C.qc){const q=quality(f);if(rnd(f)<Math.max(.02,(100-q)/300)){l.bad++;f.bad++;continue}}
        if(i<4)l.b[i+1]++;else{l.ok++;f.made++;const q=quality(f);let r=f.wh.find(y=>y.d===l.d);if(!r)f.wh.push(r={d:l.d,n:0,q,c:0,t:at});r.q=Math.round((r.q*r.n+q)/(r.n+1));r.n++;r.t=Math.round(at);r.c=Math.round((l.c/Math.max(1,l.ok))*10)/10;}}}
    if(l&&l.ok+l.bad>=l.n&&!left(l,5)){f.last={d:l.d,n:l.n,ok:l.ok,bad:l.bad,t:Math.round(at)};f.ln=null}
    const sl=who(f,'slr');if(sl&&!sl.rest){for(const q of f.wh){if(q.n<1)continue;busy=1;q.a=(q.a||0)+s*demand(f,q)/3600;if(q.a>=1){q.a-=1;const d=f.des.find(y=>y.id===q.d);q.n--;f.oid++;f.ord.push({id:f.oid,d:q.d,s:d.pr,q:q.q,t:Math.round(at),st:'r'})}}if(busy){sl.ti+=s/36;if(sl.ti>=100)sl.rest=1}}else if(sl){sl.ti-=s/2.4;if(sl.ti<=5)sl.rest=0}
    f.wh=f.wh.filter(q=>q.n>0||f.ln?.d===q.d);
    f.idle=busy?0:f.idle+s;if(f.idle>600){f.on=0;f.idle=0;f.why='idle'}}
  f.bal=Math.round(f.bal*100)/100;return f}
/* действия игрока. Каждое сначала досчитывает время */
export const facActs=({pay,earn,num,clean,hex,take})=>{const F=fn=>(p,d,c)=>{const ty=d.ty||'wear';if(!Object.hasOwn(FTY,ty))return'bad';const f=ty==='wear'?p.fac:p.facs?.[ty];if(!f)return'own';tick(f,c.now);const C=CF(f);return fn(p,f,d,c,C)},int=(v,a,b)=>Math.floor(num(v,a,b,a)),spend=(f,s,k,c,x)=>{if(f.bal<s)return'fbal';op(f,k,-s,c.now,x)};return{
 fnew(p,d,c){const ty=d.ty||'wear';if(!Object.hasOwn(FTY,ty))return'bad';const C=FTY[ty];if(ty==='wear'?p.fac:p.facs?.[ty])return'have';const n=clean(d.n,24),br=clean(d.br,12);if(!n||!br)return'name';const e=pay(p,C.price,L3('Участок и завод','Yer va zavod','Plot and factory'),c);if(e)return e;const f=newFac(n,br,hex(d.c)?d.c:'#0e7f86',c.now,1+Math.floor((c.rnd||Math.random)()*2e9),ty);if(ty==='wear')p.fac=f;else p.facs={...(p.facs||{}),[ty]:f};return{}},
 fsync:F(()=>({})),
 fren:F((p,f,d)=>{const n=clean(d.n,24),br=clean(d.br,12);if(!n||!br)return'name';f.n=n;f.br=br;if(hex(d.c))f.c=d.c;return{}}),
 fdep:F((p,f,d,c)=>{const s=int(d.s,0,1e8);if(s<1)return'bad';const e=pay(p,s,L3('На счёт компании','Kompaniya hisobiga','To the company account'),c);if(e)return e;op(f,'dep',s,c.now);f.sum.in-=s;return{}}),
 fwd:F((p,f,d,c)=>{const s=int(d.s,0,1e8);if(s<1)return'bad';if(f.bal<s)return'fbal';op(f,'wd',-s,c.now);f.sum.out-=s;return{sum:earn(p,s,L3('Прибыль завода','Zavod foydasi','Factory profit'),c,1)}}),
 fmat:F((p,f,d,c,C)=>{const m=Object.hasOwn(C.M,d.m)&&C.M[d.m];if(!m)return'bad';const n=Math.min(int(d.n,0,500),cap(f)-f.mat[d.m]);if(n<1)return'full';const e=spend(f,n*m[1],'mat',c,d.m+':'+n);if(e)return e;f.mat[d.m]+=n;return{n}}),
 fkit:F((p,f,d,c,C)=>{/* набор на N вещей */const q=f.des.find(x=>x.id===+d.d);if(!q)return'bad';const n=int(d.n,1,100),N=bom(C,q);let s=0;for(const m in N){N[m]=Math.max(0,Math.min(cap(f),N[m]*n)-f.mat[m]);s+=N[m]*C.M[m][1]}if(s<=0)return'have';const e=spend(f,s,'mat',c,'kit:'+n);if(e)return e;for(const m in N)f.mat[m]+=N[m];return{}}),
 fhire:F((p,f,d,c,C)=>{if(!Object.hasOwn(C.R,d.r))return'bad';if(who(f,d.r))return'have';const e=spend(f,Math.round(50*C.sc),'hire',c,d.r);if(e)return e;const r=c.rnd||Math.random;f.wid++;f.wk.push({id:f.wid,nm:(L=>L[Math.floor(r()*L.length)%L.length])(NM.filter(x=>!f.wk.some(w=>w.nm===x))),r:d.r,sk:30+Math.floor(r()*25),ti:0,rest:0,t:c.now,sd:Math.floor(r()*9e4)});return{}}),
 ffire:F((p,f,d)=>{const i=f.wk.findIndex(w=>w.id===+d.i);if(i<0)return'bad';f.wk.splice(i,1);return{}}),
 ftrain:F((p,f,d,c,C)=>{const w=f.wk.find(w=>w.id===+d.i);if(!w)return'bad';if(w.sk>=100)return'have';const e=spend(f,Math.round(120*C.sc),'train',c,w.nm);if(e)return e;w.sk=Math.min(100,w.sk+12);return{}}),
 fbon:F((p,f,d,c,C)=>{const w=f.wk.find(w=>w.id===+d.i);if(!w)return'bad';const e=spend(f,Math.round(40*C.sc),'bonus',c,w.nm);if(e)return e;w.ti=0;w.rest=0;return{}}),
 fdes:F((p,f,d,c,C)=>{if(f.des.length>=8)return'full';if(f.ty){if(!Object.hasOwn(C.K,d.k))return'bad';if(f.made<C.K[d.k][3])return'flock';const n=clean(d.n,20);if(!n)return'name';const o={};for(const k in C.O)o[k]=int(d.o?.[k],0,2);f.did++;const q={id:f.did,k:d.k,n,c1:hex(d.c1)?d.c1:'#f2f2ef',c2:hex(d.c2)?d.c2:'#16181c',o,pr:0};q.pr=fair(C,q);f.des.push(q);return{id:f.did}}if(!Object.hasOwn(FKIND,d.k)||!FART.includes(d.art))return'bad';if(d.k!=='tee'&&f.made<(d.k==='hood'?15:60))return'flock';const n=clean(d.n,20);if(!n)return'name';f.did++;f.des.push({id:f.did,k:d.k,n,c1:hex(d.c1)?d.c1:'#f2f2ef',c2:hex(d.c2)?d.c2:'#16181c',art:d.art,pr:FKIND[d.k][1]});return{id:f.did}}),
 fdel:F((p,f,d)=>{const i=+d.d;if(f.ln?.d===i||f.wh.some(q=>q.d===i&&q.n)||f.ord.some(o=>o.d===i&&o.st==='r'))return'fbusy';const k=f.des.findIndex(x=>x.id===i);if(k<0)return'bad';f.des.splice(k,1);return{}}),
 fpr:F((p,f,d)=>{const q=f.des.find(x=>x.id===+d.d);if(!q)return'bad';q.pr=int(d.v,1,f.ty==='car'?999999:9999);return{}}),
 frun:F((p,f,d)=>{if(f.ln)return'fbusy';if(!f.des.some(x=>x.id===+d.d))return'bad';const n=int(d.n,1,200);if(stock(f)+n>whCap(f))return'full';f.last=null;f.ln={d:+d.d,n,left:n,b:[0,0,0,0,0,0],pr:[0,0,0,0,0],ok:0,bad:0,c:0,p:0};f.on=1;f.why='';f.idle=0;return{}}),
 fpau:F((p,f)=>{if(!f.ln)return'bad';f.ln.p=f.ln.p?0:1;return{}}),
 fcan:F((p,f)=>{if(!f.ln)return'bad';f.ln=null;return{}}),
 fon:F((p,f,d)=>{f.on=d.v?1:0;f.why='';f.idle=0;return{}}),
 frep:F((p,f,d,c,C)=>{const m=f.mch[+d.i];if(!m)return'bad';if(m.w<1)return'have';const e=spend(f,Math.ceil(m.w*.8*C.sc),'rep',c,C.S[+d.i][1]);if(e)return e;m.w=0;return{}}),
 fwho:F((p,f,d,c,C)=>{const q=f.wh.find(x=>x.d===+d.d),k=f.des.find(x=>x.id===+d.d);if(!q||!k)return'stock';const n=int(d.n,1,1e4);if(q.n<n)return'stock';q.n-=n;const s=Math.round(fair(C,k)*(f.ty?.68:.55)*n*q.q/100);op(f,'whole',s,c.now,k.id+':'+n);f.sold+=n;return{sum:s}}),
 ftake:F((p,f,d,c,C)=>{const q=f.wh.find(x=>x.d===+d.d),k=f.des.find(x=>x.id===+d.d);if(!q||q.n<1||!k)return'stock';if(f.ty){const e=take?.(p,f,k,c,C,q.q);if(typeof e==='string')return e;q.n--;op(f,'own',0,c.now,k.id);return e||{}}q.n--;const g={n:k.n,k:k.k,c1:k.c1,c2:k.c2,art:k.art,br:f.br};f.my.unshift(g);if(f.my.length>10)f.my.length=10;p.fit={...p.fit,...garb(g)};return{}}),
 fwear:F((p,f,d)=>{if(f.ty)return'bad';const g=f.my[+d.i];if(!g)return'own';p.fit={...p.fit,...garb(g)};return{}}),
 fres:F((p,f,d,c,C)=>{const r=Object.hasOwn(FRES,d.k)&&FRES[d.k];if(!r)return'bad';if(f.rs_)return'fbusy';const l=f.res[d.k]||0;if(l>=3)return'have';const e=spend(f,Math.round(r[1]*(l+1)*C.sc),'res',c,d.k);if(e)return e;f.rs_={k:d.k,t:c.now+300e3*(l+1)};return{}}),
 flv:F((p,f,d,c,C)=>{if(f.lv>=3)return'have';const e=spend(f,FLV[f.lv+1]*C.sc,'lv',c,String(f.lv+1));if(e)return e;f.lv++;return{}})}};
export const garb=g=>({top:FKIND[g.k][4],topCol:g.c1,art:g.art,artCol:g.c2,txt:g.br});
/* первые шаги: что уже сделано */
export const steps=f=>[!!f,!!f?.des.length,!!f&&CF(f).S.every(q=>who(f,q[4])),!!f&&(f.made>0||f.ln||Object.values(f.mat).some(n=>n)),!!f&&(!!f.ln||f.made>0),!!f&&f.made>0,!!f&&!!who(f,'slr'),!!f&&f.sold>0];
