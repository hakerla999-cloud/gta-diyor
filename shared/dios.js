// The home computer, website orders and phone mini-games: every rule that the server checks.
const T3=(a,b,c)=>[a,b,c];
export const OSMAX=6,OSF=20,OSCH=16000,OSALL=80000;
export const fname=s=>/^(?!.*\.\.)[a-z0-9_-]{1,24}(\/[a-z0-9_-]{1,24})?\.(html|css|js|txt)$/i.test(s||'')?s:null;
/* заказы на сайты: [вид, имя заказчика, оплата, что должно быть] */
const CL=['Oq Oltin','Registon','Lola','Chorsu','Humo','Navro‘z','Anor','Tulpor','Zamin','Ipak'];
export const WEBK={site:[T3('Личный сайт','Shaxsiy sayt','Personal site'),180],blog:[T3('Блог','Blog','Blog'),240],food:[T3('Сайт ресторана','Restoran sayti','Restaurant site'),320],port:[T3('Портфолио','Portfolio','Portfolio'),380],shop:[T3('Интернет-магазин','Internet-do‘kon','Online shop'),520],car:[T3('Сайт автосалона','Avtosalon sayti','Car dealer site'),640],game:[T3('Игровой сайт','O‘yin sayti','Game site'),760]};
const KS=Object.keys(WEBK);
export const WRANK=[[0,T3('Стажёр','Stajyor','Trainee')],[2,T3('Младший разработчик','Kichik dasturchi','Junior developer')],[6,T3('Веб-разработчик','Veb-dasturchi','Web developer')],[14,T3('Старший разработчик','Katta dasturchi','Senior developer')],[28,T3('Руководитель студии','Studiya rahbari','Studio lead')]];
export const wrank=n=>{let i=0;while(WRANK[i+1]&&n>=WRANK[i+1][0])i++;return i};
export const webOrder=(day,i)=>{const h=(day*7919+i*104729)>>>0,k=KS[(day+i*3)%KS.length],n=CL[(h>>3)%CL.length];return{i,k,n,tel:'+998 '+(90+h%9)+' '+(100+(h>>4)%900)+' '+String(10+(h>>7)%90)+' '+String(10+(h>>9)%90),col:['#0e7f86','#b3261e','#1d4f91','#2f6b3f','#8b5cf6','#c2410c'][(h>>5)%6]}};
const strip=s=>String(s||'').replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style)[\s\S]*?<\/\1>/gi,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
/* проверка готового сайта: список [что нужно, выполнено] */
export const webCheck=(o,f={})=>{const h=String(f['index.html']||''),css=Object.entries(f).filter(([k])=>/\.css$/.test(k)).map(q=>q[1]).join('\n')+(h.match(/<style[\s\S]*?<\/style>/gi)||[]).join('\n'),js=Object.entries(f).filter(([k])=>/\.js$/.test(k)).map(q=>q[1]).join('\n')+(h.match(/<script[\s\S]*?<\/script>/gi)||[]).join('\n'),tx=strip(h),nq=s=>s.replace(/[‘’'`]/g,'').toLowerCase(),h1=nq(strip((h.match(/<h1[\s\S]*?<\/h1>/i)||[''])[0])),tt=nq(strip((h.match(/<title[\s\S]*?<\/title>/i)||[''])[0])),dig=s=>s.replace(/\D/g,''),n=nq(o.n),
 R=[[T3(`Заголовок <h1> с названием «${o.n}»`,`«${o.n}» nomli <h1> sarlavha`,`An <h1> heading with the name “${o.n}”`),h1.includes(n)],[T3(`Название вкладки <title> с «${o.n}»`,`<title> ichida «${o.n}»`,`A <title> with “${o.n}”`),tt.includes(n)],[T3(`Телефон ${o.tel}`,`Telefon ${o.tel}`,`Phone ${o.tel}`),dig(tx).includes(dig(o.tel))],[T3(`Цвет ${o.col} в стилях`,`Uslubda ${o.col} rangi`,`Colour ${o.col} in the styles`),css.toLowerCase().includes(o.col)]];
 const num=(re)=>(h.match(re)||[]).length;
 if(o.k==='shop'||o.k==='car')R.push([T3('Не меньше трёх товаров с ценой','Kamida uchta narxli mahsulot','At least three items with a price'),(tx.match(/\d[\d\s.,]*\s*(DIOR\$|\$|сум|so)/gi)||[]).length>=3]);
 if(o.k==='food')R.push([T3('Меню из пяти пунктов в списке <li>','<li> ro‘yxatida beshta taom','A menu of five <li> items'),num(/<li[\s>]/gi)>=5]);
 if(o.k==='port')R.push([T3('Не меньше трёх работ в <section> или <article>','<section> yoki <article> ichida kamida uchta ish','At least three works in <section> or <article>'),num(/<(section|article)[\s>]/gi)>=3]);
 if(o.k==='blog')R.push([T3('Две записи <article>','Ikkita <article> yozuv','Two <article> posts'),num(/<article[\s>]/gi)>=2]);
 if(o.k==='site')R.push([T3('Рассказ о себе: два абзаца <p>','O‘zi haqida: ikkita <p> xatboshi','About me: two <p> paragraphs'),num(/<p[\s>]/gi)>=2]);
 if(['shop','car','game'].includes(o.k))R.push([T3('Кнопка, которая работает (addEventListener или onclick)','Ishlaydigan tugma (addEventListener yoki onclick)','A button that works (addEventListener or onclick)'),num(/<button[\s>]/gi)>=1&&/addEventListener|onclick/.test(js+h)]);
 return R};
/* мини-игры телефона */
export const MINI={race:T3('Мини-гонки','Mini-poyga','Mini racing'),p2048:T3('Плитки 2048','2048 plitkalari','Tiles 2048'),chess:T3('Шахматы','Shaxmat','Chess'),jump:T3('Прыгун','Sakrovchi','Jumper'),react:T3('Реакция','Reaksiya','Reaction'),beat:T3('Ритм','Ritm','Rhythm'),park:T3('Парковка','Parkovka','Parking'),store:T3('Мой магазин','Mening do‘konim','My shop'),space:T3('Космос','Koinot','Space'),cards:T3('Карты: пары','Kartalar: juftlik','Card pairs'),math:T3('Быстрый счёт','Tez hisob','Quick maths'),ball:T3('Мини-футбол','Mini-futbol','Mini football'),pong:T3('Настольный теннис','Stol tennisi','Table tennis'),city:T3('Мой городок','Mening shaharcham','My town'),laser:T3('Лазертаг','Lazertag','Laser tag')};
export const MLV=8;
export const LAPAPPS=['mini'];
/* бизнес-стартовый дом: всё уже расставлено */
export const START={home:'a1',car:'qadrdon',furn:[['bed',-2.4,1.6,Math.PI/2],['nstand',-3.35,2.75,0],['wardrobe',-2.75,-.33,0],['mirror',-.62,3.02,Math.PI,.6],['desk',.55,2.7,Math.PI],['pc',.3,2.72,Math.PI,.755],['laptop',.98,2.66,Math.PI,.755],['ochair',.5,2.02,0],['sofa',2.75,2.35,Math.PI],['ctable',2.7,1.35,0],['tv',2.75,-.75,0],['rtable',.45,.15,0],['chair',.45,-.55,0],['chair',.45,.85,Math.PI],['fridge',.6,-2.72,0]]};
