// DIOR TRADE: the in-game exchange. Invented companies, in-game money only. The price depends on a secret seed that only the server knows.
const n3=(a,b,c)=>[a,b,c];
export const SYM={dior:['💻',n3('Dior Tech','Dior Tech','Dior Tech'),240,1],cola:['🥤',n3('Dior Cola','Dior Cola','Dior Cola'),58,.7],lochin:['🚗',n3('Lochin Auto','Lochin Auto','Lochin Auto'),135,1.1],karvon:['🚚',n3('Karvon Logistika','Karvon Logistika','Karvon Logistics'),82,.8],neon:['🎮',n3('Neon Games','Neon Games','Neon Games'),96,1.5],oltin:['🥇',n3('Золото','Oltin','Gold'),1900,.5],neft:['🛢️',n3('Нефть','Neft','Oil'),74,1.2],dcoin:['🪙',n3('D-Coin','D-Coin','D-Coin'),31000,2.6]};
export const TFEE=.002,TMAX=8,TSUM=2e5,TF={m1:6e4,m5:3e5,h1:36e5,d1:864e5};
const OCT=[[9e3,.0012],[37e3,.0026],[151e3,.0052],[613e3,.0095],[2.4e6,.017],[9.7e6,.03],[39e6,.05],[17e7,.09]],K=Object.keys(SYM);
const h=(a,b,c,d)=>{let x=Math.imul(a|0,374761393)^Math.imul(b+7,668265263)^Math.imul(c+13,1274126177)^Math.imul(d|0,2246822519)^Math.imul(Math.floor(d/4294967296)|0,3266489917);x=Math.imul(x^x>>>15,2246822519);x=Math.imul(x^x>>>13,3266489917);return((x^x>>>16)>>>0)/2147483648-1};
export function quote(seed,s,t){const i=K.indexOf(s);if(i<0)return 0;let v=0;for(let k=0;k<OCT.length;k++){const[T,a]=OCT[k],q=t/T,n=Math.floor(q),f=q-n,w=f*f*(3-2*f);v+=a*(h(seed,i,k,n)*(1-w)+h(seed,i,k,n+1)*w)}return SYM[s][2]*Math.exp(v*SYM[s][3])}
export function candles(seed,s,tf,now,n=36){const T=TF[tf]||6e4,o=[],e=Math.floor(now/T);for(let k=e-n+1;k<=e;k++){let a=0,b=0,lo=1e18,hi=0;for(let j=0;j<=8;j++){const t=Math.min(now,(k+j/8)*T),p=quote(seed,s,t);if(!j)a=p;b=p;lo=Math.min(lo,p);hi=Math.max(hi,p)}o.push([a,hi,lo,b].map(v=>+v.toPrecision(7)))}return o}
export const market=(seed,s,tf,now)=>({q:Object.fromEntries(K.map(k=>{const p=quote(seed,k,now);return[k,[+p.toPrecision(7),+((p/quote(seed,k,now-864e5)-1)*100).toFixed(2)]]})),c:SYM[s]?candles(seed,s,tf,now):[]});
export const tval=(o,p)=>Math.max(0,o.a*(1+o.d*(p/o.p-1)));
