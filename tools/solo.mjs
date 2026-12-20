// Copies the built game into a folder as a solo version without a server: node tools/solo.mjs OUT
// Used for a page that cannot have its own server. Accounts and online are honestly switched off there.
import{cpSync,mkdirSync,readFileSync,rmSync,writeFileSync}from'fs';import{createHash}from'crypto';
const R=new URL('../public/',import.meta.url).pathname,O=process.argv[2];if(!O)throw Error('node tools/solo.mjs OUT');
rmSync(O,{recursive:true,force:true});mkdirSync(O+'/fonts',{recursive:true});
const V=JSON.parse(readFileSync(R+'version.json'));V.files=V.files.filter(f=>!/manifest|icon-512|icon-mask|privacy|downloads/.test(f[0]));const put=(n,b)=>{writeFileSync(O+'/'+n,b);const f=V.files.find(f=>f[0]===n);f[1]=b.length;f[2]=createHash('sha256').update(b).digest('hex')};for(const[f]of V.files)if(f!=='index.html'&&!f.startsWith('human'))cpSync(R+f,O+'/'+f);V.files=V.files.filter(f=>f[0]!=='human.bin');put('human.json',Buffer.from(JSON.stringify({...JSON.parse(readFileSync(R+'human.json')),b64:readFileSync(R+'human.bin').toString('base64')})));
let h=readFileSync(R+'index.html','utf8');
h=h.replace('<meta name="description"','<meta name="gta-server" content="none"><meta name="claude:search" content="GTA DIYOR PRO 2026, solo version: an original 3D open-world city game in Russian, Uzbek and English. Drive cars with working dashboards and mirrors, park, race, work 20 jobs, ride the metro and buses, shop, buy homes and build. Keyboard, mouse, touch and gamepad. Not affiliated with Rockstar Games."><meta name="description"').replace('<link rel="manifest" href="manifest.webmanifest">','');
put('index.html',Buffer.from(h));writeFileSync(O+'/version.json',JSON.stringify(V));
const s=(n,ru,uz,en)=>({n,d:[ru,uz,en]});
writeFileSync(O+'/downloads.json',JSON.stringify({files:[],status:[s('Windows, Android, Mac, Linux','Файлы появятся на сайте игры, когда заработает её сервер.','Fayllar o‘yin serveri ishga tushgach saytda paydo bo‘ladi.','The files will be on the game’s site once its server is running.')],log:JSON.parse(readFileSync(R+'downloads.json')).log}));
console.log('solo',V.ver,V.build,O);
