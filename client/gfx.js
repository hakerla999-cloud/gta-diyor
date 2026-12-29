// Graphics that take care of themselves: picks a mode for the device, remembers what ran smoothly and steps down after a crash.
const J=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},W=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}};
export const LOCAL=['q','res','auto_t','sh','tx','aa','dq','rf','wq','fps','gv','quiet','fx'];
export const MODES=[[-1,['Авто','Avto','Auto'],['Игра сама подбирает графику под это устройство','O‘yin grafikani qurilmaga o‘zi moslaydi','The game picks the best look for this device']],[0,['Норм','Norm','Light'],['Для слабых ноутбуков и телефонов: быстро и плавно','Kuchsiz noutbuk va telefonlar uchun: tez va silliq','For weak laptops and phones: fast and smooth']],[1,['Обычный','Oddiy','Normal'],['Тени и дальний город, для большинства компьютеров','Soyalar va uzoq shahar, ko‘pchilik kompyuterlar uchun','Shadows and a far city, for most computers']],[2,['Сильный','Kuchli','Strong'],['Самая красивая картинка, для мощной видеокарты','Eng chiroyli tasvir, kuchli videokarta uchun','The best picture, for a powerful graphics card']]];
export class Gfx{
  constructor(G){this.G=G;const C=G.cfg;/* один раз возвращаем всем режим «Авто» */if(C.gv!==2){Object.assign(C,{q:-1,res:1,auto_t:1,sh:-1,tx:-1,aa:-1,dq:-1,rf:-1,wq:-1,gv:2});W('gta.cfg',C)}
    const m=J('gta.gq',null);this.m=m&&m.g===G.gpu?m:{g:G.gpu,q:9,l:0,c:0};
    /* прошлый запуск оборвался: игра не успела сказать, что всё хорошо */
    const b=J('gta.run',null);this.crash=!!b&&Date.now()-b.t<18e5;if(this.crash){this.m.c=Math.min(3,(this.m.c||0)+1);if(b.q>0)this.m.q=Math.min(this.m.q,b.q-1);else this.m.l=Math.max(this.m.l||0,5);if(C.q>0){C.q=-1;this.back=1;W('gta.cfg',C)}this.keep()}
    G.rec=Math.max(0,Math.min(G.rec,this.m.q));this.lvl=C.q<0&&C.auto_t?Math.min(6,this.m.l||0):0;this.safe=this.m.c>=2;W('gta.run',{t:Date.now(),q:C.q>=0?C.q:G.rec});
    addEventListener('pagehide',()=>this.fine());document.addEventListener('visibilitychange',()=>{if(document.hidden)this.fine()});setTimeout(()=>{this.fine();if(this.m.c){this.m.c--;this.keep()}},45e3)}
  fine(){if(!this.lost)W('gta.run',null)}
  keep(){W('gta.gq',this.m)}
  /* игра сама убавила или прибавила: запоминаем, чтобы в следующий раз сразу начать плавно */
  note(l,max,fps){const G=this.G;if(G.cfg.q>=0)return;const v=Math.max(0,l-1);if(this.m.l!==v){this.m.l=v;this.keep()}if(l>=max&&fps<22&&G.Q>0&&!this.dn){this.dn=1;this.m.q=G.Q-1;this.m.l=0;this.keep();G.toast?.(['Этому устройству тяжело. В следующий раз игра сама включит графику полегче','Bu qurilmaga og‘ir. Keyingi safar o‘yin yengilroq grafikani o‘zi yoqadi','This is heavy for the device. Next time the game will choose lighter graphics by itself'])}}
  renderer(THREE,canvas,aa){const L=[{antialias:aa&&!this.safe,powerPreference:(this.G.cfg.quiet??-1)===1?'low-power':(this.G.cfg.quiet??-1)<0&&this.G.cfg.q<=0?'default':'high-performance'},{antialias:false,powerPreference:'default'},{antialias:false,powerPreference:'low-power',precision:'mediump'}];let er;for(const o of L)try{return new THREE.WebGLRenderer({canvas,stencil:false,...o})}catch(e){er=e}er.gl=1;throw er}
  /* точек на экране не больше, чем тянет режим: 4K и большие телевизоры не тормозят */
  budget(w,h,q,mob){const p=(mob?[1.1e6,1.8e6,3e6]:[1.7e6,2.9e6,6.5e6])[q];return Math.sqrt(p/(w*h))}
  /* видеокарта сбросилась: сохраняем игру и возвращаемся на то же место */
  onLost(){const G=this.G;if(this.lost)return;this.lost=1;try{G.save()}catch{}const n=+(sessionStorage.getItem('gta.lost')||0)+1;sessionStorage.setItem('gta.lost',n);W('gta.run',{t:Date.now(),q:G.Q});if(n>4){this.wall();return}this.tm=setTimeout(()=>this.again(),3500)}
  wall(){const G=this.G,e=document.createElement('div');e.id='gerr';e.innerHTML=`<div><b>${G.t(['Видеокарта устала','Videokarta charchadi','The graphics card needs a break'])}</b><p>${G.t(['Закрой другие вкладки и программы, потом нажми кнопку. Игра сохранена.','Boshqa varaq va dasturlarni yop, keyin tugmani bos. O‘yin saqlangan.','Close other tabs and programs, then press the button. Your game is saved.'])}</p><button>${G.t(['Продолжить','Davom etish','Continue'])}</button></div>`;e.querySelector('button').onclick=()=>{sessionStorage.removeItem('gta.lost');this.again()};document.body.append(e)}
  again(){const G=this.G;if(G.mode==='play')sessionStorage.setItem('gta.re',G.net?.auth?'cont':'solo');location.reload()}
  /* после перезапуска сразу обратно в игру */
  resume(){let r=null;try{r=sessionStorage.getItem('gta.re');sessionStorage.removeItem('gta.re')}catch{}if(this.back)setTimeout(()=>this.G.toast?.(['Сильная графика не подошла этому устройству, вернул «Авто»','Kuchli grafika bu qurilmaga mos kelmadi, «Avto» qaytarildi','Strong graphics did not suit this device, back to Auto']),1500);if(r)setTimeout(()=>document.querySelector(`#menu [data-a="${r}"]`)?.click(),400)}
  set(q){const G=this.G;G.cfg.q=q;if(q<0)Object.assign(G.cfg,{auto_t:1,res:1,sh:-1,tx:-1,aa:-1,dq:-1,rf:-1,wq:-1,fx:-1});G.saveCfg();G.save?.();this.fine();setTimeout(()=>this.again(),250)}
}
