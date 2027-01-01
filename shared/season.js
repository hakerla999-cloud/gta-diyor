// The season of the city. It follows the calendar of Tashkent by itself; the staff can fix any part of it in the panel.
import{edges,WID}from'./layout.js';
export const SEAS=['win','spr','sum','aut'],DECOS=['no','ny','nav','ind','sea'];
/* число ММДД по Ташкенту */
export const mdOf=now=>{const d=new Date(now+5*36e5);return(d.getUTCMonth()+1)*100+d.getUTCDate()};
/* по календарю: ёлки стоят с 1 декабря и уходят 10 января, все новогодние украшения уходят 12 января */
export const autoSeason=md=>({s:md>=1201||md<301?'win':md<601?'spr':md<901?'sum':'aut',tree:md>=1201||md<110?1:0,deco:md>=1201||md<112?'ny':md<301?'no':md>=310&&md<=326?'nav':md>=825&&md<=905?'ind':'sea'});
export function season(cfg,now){const md=mdOf(now),a=autoSeason(md),c=cfg?.sea||{},s=SEAS.includes(c.s)?c.s:a.s,d=new Date(now+5*36e5),own=s!==a.s;
  /* сезон выбран вручную и не совпал с календарём: украшения берутся по выбранному сезону */
  const tree=c.tree==null?own?0:a.tree:Math.max(0,Math.min(2,c.tree|0)),deco=DECOS.includes(c.deco)?c.deco:own?s==='win'?'no':'sea':a.deco;
  return{s,tree,deco,yr:d.getUTCMonth()>=6?d.getUTCFullYear()+1:d.getUTCFullYear(),auto:!c.s&&c.tree==null&&!c.deco}}
/* сезонные находки: каждый день десять новых мест на тротуарах города */
export const FN=10,FSUM=40,FALL=400;let FK=-1,FL=null;
export function finds(day){if(FK===day)return FL;const E=edges.filter(e=>(e.t==='st'||e.t==='av')&&e.len>80&&Math.abs(e.pts[0][0])<485&&Math.abs(e.pts[0][1])<485&&Math.abs(e.pts.at(-1)[0])<485&&Math.abs(e.pts.at(-1)[1])<485),L=[];let r=(day*16807+77)%2147483647;const R=()=>(r=r*16807%2147483647)/2147483647;for(let i=0;i<5;i++)R();for(let n=0;n<400&&L.length<FN;n++){const e=E[R()*E.length|0],a=e.pts[0],b=e.pts[1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=.3+R()*.4,s=R()<.5?-1:1,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,w=WID[e.t]+1.5,x=a[0]+(b[0]-a[0])*u+dz*w*s,z=a[1]+(b[1]-a[1])*u-dx*w*s;if(L.every(q=>Math.hypot(q[0]-x,q[1]-z)>95))L.push([x,z])}FK=day;return FL=L}
