// npm test: rules, server, then the real game in a browser (if Python, Playwright and Chrome are installed). "npm test -- fast" skips the browser.
import{spawnSync}from'child_process';import{existsSync}from'fs';
const R=new URL('..',import.meta.url).pathname,fast=process.argv.includes('fast'),res=[];
const run=(n,c,a,env={})=>{console.log(`\n=== ${n}`);const t=Date.now(),r=spawnSync(c,a,{cwd:R,stdio:'inherit',env:{...process.env,...env}});res.push([n,r.status===0,Math.round((Date.now()-t)/1000)])};
run('Сборка',process.execPath,['tools/build.mjs']);
run('Правила игры: деньги, покупки, рюкзак, работа',process.execPath,['test/t_rules.mjs']);
run('Завод и ремонт телефонов',process.execPath,['test/t_fac.mjs']);
run('Редактор кода',process.execPath,['test/t_code.mjs']);
run('Физика машин',process.execPath,['test/t_drive.mjs']);
run('Сервер: регистрация, вход, деньги, права, блокировки, копии',process.execPath,['test/t_server.mjs']);
if(process.env.TEST_PG)run('Сервер с базой PostgreSQL',process.execPath,['test/t_pg.mjs']);
const py=spawnSync('python3',['-c','import playwright']).status===0;
if(fast||!py)console.log('\nПроверки в браузере пропущены'+(py?'':': установи Python, "pip install playwright" и Chrome'));
else{run('Игра в браузере','python3',['test/browser.py']);run('Установка на устройство, работа без интернета, обновление','python3',['test/t_pwa.py']);const gi=['/usr/bin/python3.12','/usr/bin/python3'].find(p=>existsSync(p)&&spawnSync(p,['-c',"import gi;gi.require_version('WebKit2','4.1')"]).status===0);if(gi&&existsSync('/usr/bin/xvfb-run'))run('Движок браузеров iPhone и iPad','xvfb-run',['-a','-s','-screen 0 1280x720x24',gi,'test/t_webkit.py']);if(existsSync('/usr/share/java/com.android.json.jar')&&existsSync(R+'apps/android/build-local/assets'))run('Приложение Android: файлы и обновление','python3',['test/t_android.py']);if(existsSync(R+'apps/desktop/dist/GTA-DIYOR-Linux')&&process.platform==='linux')run('Программа для компьютера',R+'apps/desktop/dist/GTA-DIYOR-Linux',['--selftest'])}
console.log('\n=== Итог');for(const[n,o,s]of res)console.log(`${o?'ok   ':'FAIL '} ${n} (${s} с)`);process.exit(res.every(r=>r[1])?0:1);
