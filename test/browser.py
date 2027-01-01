# Browser tests: python3 test/browser.py [suite ...]   (needs: pip install playwright, Google Chrome or Chromium)
# Every suite opens the real game and plays it; a suite passes only when every line passes.
import asyncio,functools,http.server,json,os,subprocess,sys,threading,time
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));ARGS=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--disable-background-networking','--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']
EXE=next((p for p in(os.environ.get('CHROME'),'/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser')if p and os.path.exists(p)),None)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
src=lambda f:open(R+'/test/'+f).read()+'\n;1'
START="T.start({cash:%d,p:%s})"
good=bad=0
def T(n,c,x=''):
    global good,bad
    if c: good+=1;print('  ok   ',n,flush=True)
    else: bad+=1;print('  FAIL ',n,str(x)[:400],flush=True)
async def game(b,base,q=0,w=640,h=360,mobile=False,start=900000,p='{}'):
    c=await b.new_context(viewport={'width':w,'height':h},has_touch=mobile,is_mobile=mobile);g=await c.new_page();g.errs=[]
    g.on('pageerror',lambda e:'is sandboxed' in str(e) or 'Access is denied for this document' in str(e) or g.errs.append(str(e)[:200]));g.on('console',lambda m:m.type=='error' and not any(k in m.text for k in('ERR_','WebSocket connection','is sandboxed')) and g.errs.append(m.text[:200]))
    await c.add_init_script("if(!localStorage.getItem('gta.cfg'))localStorage.setItem('gta.cfg',JSON.stringify({q:%d,gv:2,auto_t:0,res:.6}))"%q)
    await g.goto(base)
    for _ in range(900):
        if await g.evaluate('window.ready||0'): break
        await asyncio.sleep(.2)
    r=await g.evaluate('window.ready');T('игра запустилась',r==1,r);await g.evaluate(src('boot.js'))
    if start: await g.evaluate(START%(start,p));await g.evaluate('G.norender=1;1')
    return g
async def fin(g): T('ошибок в браузере нет',not g.errs,g.errs[:3]);await g.context.close()
async def jobs(b,u):
    g=await game(b,u);await g.evaluate(src('t_jobs.js'))
    for L in(['taxi','courier','bus','truck','mech'],['ypx','dbi','pres','medic','fire','builder'],['office','cook','seller','news','instructor','valet','doctor','cardeal','it']):
        for r in await g.evaluate('l=>jobTest(l)',L): T(f"профессия {r['id']}: сделано, оплата {r['pay']}",r['ok'] and r['pay']>0,r)
    await fin(g)
async def parking(b,u):
    g=await game(b,u,p="{park:Object.fromEntries(Array.from({length:30},(_,i)=>[i+1,1]))}");await g.evaluate(src('t_park.js'));n=await g.evaluate('G.lib.PARK.length');ok=0
    for a in range(1,n+1,9):
        for r in await g.evaluate('([a,b])=>parkTest(a,b)',[a,min(n,a+8)]):
            if len(r)>3 and r[3]>0 and r[4]: ok+=1
            else: T(f'парковка {r[0]}',False,r)
    T(f'парковка: {ok} из {n} испытаний засчитаны',ok==n)
    for r in await g.evaluate('raceTest()'): T(f'гонка {r[0]}',len(r)>2 and r[2] is not None,r)
    await fin(g)
async def homes(b,u):
    g=await game(b,u);await g.evaluate(src('t_home.js'))
    for r in await g.evaluate('homeTest()'): T('дом '+str(r.get('id')),not r.get('bad'),r)
    await fin(g)
async def walls(b,u):
    g=await game(b,u);await g.evaluate(src('t_walls.js'));await g.evaluate(src('t_move.js'));await g.evaluate('window.SEEDS=Object.values(G.lib.PLACES).map(p=>[p.p[0],p.p[1]]);1')
    n=h=0;bad=[]
    for j in range(0,8):
        r=await g.evaluate('j=>wallScan(0,7,j,j,{seeds:SEEDS,n:3})',j);n+=r['cells'];h+=r['holes'];bad+=r['bad']
        if r['holes']: print('       ',r['top'][:3])
    for i in(9,10,11):
        r=await g.evaluate('i=>wallScan(i,i,7,9,{seeds:SEEDS,n:3,pad:30})',i);n+=r['cells'];h+=r['holes'];bad+=r['bad']
        if r['holes']: print('       ',i,r['top'][:4])
    T(f'город: {n} кварталов, предметов, сквозь которые можно пройти: {h}',h==0)
    T('до каждого магазина, двери и кнопки можно дойти пешком',not bad,bad[:12])
    r=await g.evaluate('rndWalk(30,12)');T(f"пешком {r['km']} км наугад: сквозь стены {r['cross']}, внутри стен {r['inside']}, провалов {r['fall']}",r['cross']+r['inside']+r['fall']==0,r)
    r=await g.evaluate('crashTest(160)');T(f"удары на машине до {r['макс км/ч']} км/ч: сквозь {r['сквозь']}, внутри {r['внутри']}",r['сквозь']==0 and r['внутри']==0,r)
    r=await g.evaluate('gateTest()');t=' | '.join(map(str,r)) if isinstance(r,list) else str(r);T('шлагбаумы держат и открываются',all(not str(x).startswith('FAIL') for x in (r if isinstance(r,list) else [])),t);print('       ',t[:600])
    await fin(g)
async def life(b,u):
    g=await game(b,u,w=960,h=540);await g.evaluate(src('t_life.js'))
    for s in('bank','exam','test','share','cinema','sport','plot','creative','door'):
        for l in await g.evaluate('s=>lifeTest([s])',s):
            if l.startswith('—'): print('       ',l)
            else: T(l[5:],l.startswith('ok'),l)
    await fin(g)
async def story(b,u):
    g=await game(b,u);await g.evaluate(src('t_story.js'));r=await g.evaluate('fightTest()')
    T('рукопашная: бандит бьёт, игрок побеждает',r['fist'],r);T('пистолет: патроны тратятся, цель падает',r['gun'],r);T('розыск: приходят полицейские и машины',r['cops']>0 and r['cars']>0,r);T('арест и тюрьма, выход по сроку',r['jail'] and r['free'],r);T('скрылся: звёзды гаснут',r['lost'],r)
    r=await g.evaluate('storyTest()');T(f"сюжет: все 8 глав пройдены за {r['sec']} с",r['i']==8 and not r['jail'],r);T('второй герой',r['hero']==1,r);await fin(g)
async def enter(b,u):
    g=await game(b,u);await g.evaluate(src('t_enter.js'));r=await g.evaluate('enterTest()');T(f"вход в игру: из {r['n']} мест внутри зданий человек выходит на улицу",not r['bad'],r);T('старое сохранение работает',r['old'],r);T('на слабых настройках город не сужается',r['cells'][0]==r['cells'][1] and r['hole']==0,r);await fin(g)
async def buttons(b,u):
    g=await game(b,u);await g.evaluate(src('t_ui.js'))
    await g.evaluate("(async()=>{G.p.gar=6;for(const m of['mahalla','lochin','chaqmoq'])await G.act('cbuy',{m});G.p.cash=900000;await G.act('bopen',{});await G.act('dep',{s:400000});G.p.lap='l1';G.p.homes=['a1','h1'];G.p.furn={a1:[],h1:[]};G.p.bag=['water','book','kit','can','apple',null,null];G.p.store=['cola','f:bed'];G.p.biz={shop:{l:1,w:1,t:Date.now()-5e6},constr:{l:1,w:1,t:Date.now()-5e6}};G.p.park={1:3,2:2};G.p.lic=1;G.callCar(G.p.cars[1].id);G.p.fav=[{x:0,z:0,n:'Дом'}];return 1})()")
    A=[['shop:'+k for k in('market','electro','furn','cafe','books','sport')],['shop:'+k for k in('gift','tools','pharm','online','clothes','access')],['dealer'],['tuning','plates','bank','atm','liftT','liftA','liftM','estate','plot','store','vote'],['parking','races','bag','map','trip','pause','emote','person','download','job','jobP'],['set:'+k for k in('gfx','ctl','keys','snd','game','net')],*[['ph:'+k for k in l.split()] for l in('map missions jobs garage friends','news social shops market clothes bag','home biz taxi weather gallery control','contacts profile settings radio sos nav bank msg')],*[['lap:'+k for k in l.split()] for l in('files web bank work biz market','msg cal jobs missions home radio settings')]]
    n=k=0
    for L in A:
        for r in await g.evaluate('l=>uiTest(l)',L):
            q=[x.strip() for x in r.split('|')];k+=1
            if q[1].endswith('кнопок'): n+=int(q[1].split()[0])
            if len(q)>2 and q[2] and 'кнопок' in q[1] or 'НЕ ОТКРЫЛСЯ' in q[1] or 'ошибка' in q[1]: T('экран '+q[0],False,r)
    T(f'нажато {n} кнопок на {k} экранах, мёртвых нет',bad==0);await fin(g)
async def online(b,u):
    import shutil
    D='/tmp/gta-test-online';shutil.rmtree(D,ignore_errors=True);P='8397';S=subprocess.Popen(['node','server/server.js'],cwd=R,env={**os.environ,'PORT':P,'DATA_DIR':D,'TEST':'1','SECRET':'t','OWNER_KEY':'owner-key-123'},stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1.2);U=f'http://127.0.0.1:{P}/'
    try:
        a=await game(b,U,start=0);c=await game(b,U,start=0)
        for g in(a,c): await g.evaluate(src('n1.js'))
        r=await a.evaluate("N.reg('Aziz')");T('регистрация: аккаунт и код восстановления',r['me']=='Aziz' and len(r['code'])>15,r);await c.evaluate("N.reg('Bek')")
        T('игроки видят друг друга',await a.evaluate("N.until(()=>[...G.net.pl.values()].some(q=>q.n==='Bek'))"))
        ow=await game(b,U,start=0);await ow.evaluate(src('n1.js'));r=await ow.evaluate("(async()=>{await N.until(()=>G.net.ok);const r=await G.net.auth_('own',{n:'Diyor',p:'Egasi2026x',key:'owner-key-123'});G.ui.enter(r.p);await N.until(()=>/персонаж/i.test(N.q('.win h2')?.textContent||''));await N.w(300);N.click('ok');await N.until(()=>/смартфон/i.test(N.q('.win h2')?.textContent||''));N.click('ok');await N.until(()=>N.q('.win [data-a=\"go:ca\"]'));N.click('go:ca');await N.until(()=>G.mode==='play',60000);for(let i=0;i<150&&!G.p.pk;i++){N.q('.win [data-a=ok]')?.click();await N.w(200)}await N.until(()=>N.q('.win [data-a=gg]'));N.click('gg');G.norender=1;return G.net.role})()");T('владелец создан по ключу',r==5,r)
        r=await ow.evaluate("G.net.call('adm',{a:'give',id:'Aziz',k:'cash',v:200000})");T('админ выдал деньги',r.get('ok')==1,r);r=await c.evaluate("G.net.call('adm',{a:'give',id:'Bek',k:'cash',v:200000})");T('обычному игроку панель закрыта','err' in r,r)
        r=await ow.evaluate("(async()=>[(await G.net.call('adm',{a:'promo',k:'GIFT27',r:{xp:5,chk:'gold'},max:5,h:1})).ok,(await G.net.call('adm',{a:'chk',id:'Bek',k:'red'})).ok])()");T('админ: промокод создан, галочка выдана',r==[1,1],r)
        r=await a.evaluate("(async()=>{G.ui.closeAll();G.ui.promo();await N.w(200);const i=N.q('.win input');i.value='gift27';N.click('ok');await N.until(()=>!N.q('.win'));await N.w(300);const bek=await N.until(()=>[...G.net.pl.values()].find(q=>q.n==='Bek'&&q.chk==='red'));return[G.p.chk,!!bek]})()");T('игрок ввёл промокод и видит цветную галочку друга',r==['gold',True],r)
        r=await a.evaluate("(async()=>{await N.w(300);const r=await G.act('cbuy',{m:'lochin',col:'#b3261e'});await G.act('bopen',{});await G.act('dep',{s:5000});await N.w(900);G.ui.closeAll();G.callCar(G.p.cars.find(c=>c.model==='lochin').id);const e=[...G.autos.values()].find(x=>x.kind==='own'&&x.car.model==='lochin');const s=G.roadSpot(0,560,5);G.tp(e.V.x+3,e.V.z);G.enterCar(e,1);G.tp(s[1],s[2],s[3]);await N.w(900);return[r.ok,!!G.V]})()");T('машина куплена, за рулём',r==[1,True],r)
        r=await c.evaluate("(async()=>{const e=await N.until(()=>[...G.autos.values()].find(e=>e.net&&e.car.model==='lochin'&&Math.hypot(e.x,e.z-560)<60));if(!e)return'нет машины';G.tp(e.x+2.4,e.z+2.4);await N.w(1200);G.ui.closeAll();await T.key('KeyF');await N.w(900);return[!!G.pass,e.car.plate?.t??null]})()");T('друг сел пассажиром',r[0] is True,r)
        z0=await a.evaluate('(G.ui.closeAll(),T.pos()[2])');await a.evaluate('T.go(7,.8)');await c.evaluate('N.w(900)');r=[await a.evaluate('T.pos()'),await c.evaluate('T.pos()')];T('пассажир едет вместе с водителем',abs(r[0][2]-z0)>30 and abs(r[0][0]-r[1][0])+abs(r[0][2]-r[1][2])<4,r)
        r=await a.evaluate("(async()=>{await T.go(5,0,0,1);G.exitCar(1);const r=await G.net.call('quest',{a:'new',n:'Гонка к банку',x:0,z:0,s:500});return r.l?.length??r.err})()");T('игрок создал задание с наградой',r==1,r)
        r=await c.evaluate("(async()=>{if(G.pass)await T.key('KeyF');await N.w(300);const l=(await G.net.call('quest',{a:'list'})).l,m=G.p.cash+G.p.bank;const j=await G.net.call('quest',{a:'join',k:l[0].k});G.tp(2,2);await N.w(400);G.net.pos?.(1);await N.w(300);const d=await G.net.call('quest',{a:'done',k:l[0].k});await N.w(300);return[j.err||1,d.err||1,G.p.cash+G.p.bank-m]})()");T('другой игрок выполнил задание и получил награду',r==[1,1,500],r)
        await ow.evaluate('(G.ui.closeAll(),G.V&&G.exitCar(1),G.tp(420,-420),G.net.pos(1),1)')
        await a.evaluate("(async()=>{if(G.V)G.exitCar(1);G.ui.closeAll();G.tp(-230,70);T.live?.();await N.w(200)})()");await c.evaluate("(async()=>{if(G.V||G.pass)G.exitCar(1);G.ui.closeAll();G.tp(-222,70);T.live?.();await N.w(200)})()")
        L=[await g.evaluate("N.until(()=>G.share.host&&G.share.fo?.size||G.share.f&&G.share.cars.size>2,25000).then(()=>[G.share.host,!!G.share.f,G.share.w])") for g in(a,c)];T('улицу считает один, второй получает её',(L[0][0]!=L[1][0]) and (L[0][1]!=L[1][1]),L)
        ho,fo=(a,c) if L[0][0] else (c,a)
        for g in(a,c): await g.evaluate("(()=>{G.share.power=()=>1;G.lost=1;let l=performance.now();window.RT=setInterval(()=>{const n=performance.now();let d=Math.min(.4,(n-l)/1000);l=n;G.norender=1;while(d>0){G.step(Math.min(.05,d));d-=.05}G.norender=0},60)})()")
        await asyncio.sleep(10);await fo.evaluate('N.until(()=>G.now-G.share.t0>10.5&&!G.traffic.a.some(q=>!q.gh&&!q.pl&&!q.hold),90000)')
        TR="(()=>({t:G.serverNow(),c:G.traffic.a.filter(q=>!q.pl).map(q=>[q.gh?+q.gh:q.id,q.x,q.z,q.model,q.v,!!q.gh]),m:G.crowd.w.map(w=>[w.gh||w.sid||0,w.x,w.z,w.sd,!!w.gh]),l:G.share.lag}))()"
        bad=[];nn=mm=0;mx=0
        for i in range(4):
            h,q=await asyncio.gather(ho.evaluate(TR),fo.evaluate(TR));H={x[0]:x for x in h['c']};nn=len(q['c']);own=[x for x in q['c'] if not x[5]];M={x[0]:x for x in h['m']}
            for x in q['c']:
                y=H.get(x[0])
                if not x[5]: continue
                if y:
                    d=((x[1]-y[1])**2+(x[2]-y[2])**2)**.5;mx=max(mx,d-max(x[4],y[4])*1.6)
                    if x[3]!=y[3]: bad.append(('модель',x,y))
            mm=len(q['m']);bad+=[('человек',x) for x in q['m'] if x[4] and x[0] in M and x[3]!=M[x[0]][3]]
            await asyncio.sleep(1)
        T(f'у двоих одни и те же машины ({nn}) и люди ({mm}), расхождение {mx:.1f} м',nn>=2 and mm>=3 and not own and not bad and mx<6,[len(own),bad[:3],mx,q['l']])
        S.terminate();S.wait();await asyncio.sleep(2);T('сервер выключен: игра честно это показывает',await a.evaluate("!G.net.ok&&!!N.q('#netb')"));S=subprocess.Popen(['node','server/server.js'],cwd=R,env={**os.environ,'PORT':P,'DATA_DIR':D,'TEST':'1','SECRET':'t','OWNER_KEY':'owner-key-123'},stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        T('сервер включён: игрок вернулся сам, машина на месте',await a.evaluate("N.until(()=>G.net.ok&&G.net.inn&&G.p.cars.length===2,30000)"))
        for n,g in(('a',a),('b',c),('o',ow)): T('ошибок в браузере нет: '+n,not g.errs,g.errs[:3]);await g.context.close()
    finally: S.terminate();S.wait()
async def phone(b,u):
    g=await game(b,u,w=844,h=390,mobile=True)
    r=await g.evaluate("(async()=>{const o=[],B=s=>document.querySelector(s)?.getBoundingClientRect(),hit=(a,b)=>a&&b&&a.left<b.right-2&&b.left<a.right-2&&a.top<b.bottom-2&&b.top<a.bottom-2;const chk=n=>{const L=[...document.querySelectorAll('#tc>*,#qb,#mon,#mm,#obj:not(.hid),#spd')].filter(e=>e.offsetParent!==null||e.getClientRects().length);for(const e of L){const r=e.getBoundingClientRect();if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)o.push(n+': за краем '+(e.id||e.className));for(const f of L)if(e!==f&&(e.id||'')<(f.id||'')&&hit(r,f.getBoundingClientRect()))o.push(n+': '+(e.id||e.className)+' на '+(f.id||f.className))}};G.ui.mode();await T.wait(100);chk('пешком');await T.car('lochin');G.enterCar(T.e,1);await T.wait(700);G.ui.closeAll();G.ui.mode();await T.wait(100);chk('в машине');return o})()");T('кнопки на телефоне не перекрываются и не уходят за край',not r,r)
    # real fingers: the same touch events a phone sends
    await g.evaluate("(async()=>{G.exitCar(1);G.tp(0,420);G.camYaw=Math.PI;await T.sim(.3);G.ui.closeAll();G.ui.mode();T.live();return 1})()")
    cd=await g.context.new_cdp_session(g);mid=lambda q:g.evaluate("q=>{const r=document.querySelector(q).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}",q)
    async def touch(t,*P): await cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(P)]})
    async def run(sec):
        t=time.time()
        while time.time()-t<sec: await asyncio.sleep(.1)
    x,y=await mid('#joy');a=await g.evaluate('T.pos()');await touch('touchStart',(x,y));await touch('touchMove',(x,y-55));await run(4);c=await g.evaluate('T.pos()');yw=await g.evaluate('G.camYaw');await touch('touchStart',(x,y-55),(560,140));await touch('touchMove',(x,y-55),(640,150));await run(.6);await touch('touchEnd');y2=await g.evaluate('G.camYaw')
    d=((a[0]-c[0])**2+(a[2]-c[2])**2)**.5;T(f'джойстик пальцем: прошёл {d:.1f} м',d>1,[a,c]);T('второй палец в это же время поворачивает камеру',abs(y2-yw)>.05,[yw,y2])
    await g.evaluate("(async()=>{const s=G.roadSpot(0,560,5);T.e.V.x=s[1];T.e.V.z=s[2];T.e.V.ry=s[3];G.P.x=s[1]+2;G.P.z=s[2];G.enterCar(T.e,1);await T.wait(900);G.ui.closeAll();G.ui.mode();T.live();return 1})()")
    a=await g.evaluate('T.pos()');x,y=await mid('#t_gas');wx,wy=await mid('#whl');await touch('touchStart',(x,y));await run(5);c=await g.evaluate('T.pos()');await touch('touchStart',(x,y),(wx,wy-50));await touch('touchMove',(x,y),(wx+50,wy));await run(1);st=await g.evaluate('G.V.st||G.V.in.s');await touch('touchEnd')
    d=((a[0]-c[0])**2+(a[2]-c[2])**2)**.5;T(f'педаль газа пальцем: проехал {d:.1f} м',d>3,[a,c]);T('руль крутится вторым пальцем',abs(st or 0)>.05,st)
    x,y=await mid('#qb [data-a="q:phone"]');await touch('touchStart',(x,y));await touch('touchEnd');await run(.5);T('телефон открывается касанием',await g.evaluate("!!document.querySelector('.phone')"))
    r=await g.evaluate("(async()=>{const w=T.wait;G.ui.phone(null,1);G.ui.closeAll();G.exitCar(1);await G.act('hbuy',{id:'h3'},1);G.build.house('h3');await w(700);G.build.toggle();await w(400);document.querySelector('#bld [data-a=\"i:sofa\"]').click();await w(300);G.build.aim(innerWidth/2,innerHeight*.35);await w(300);const on=e=>{const r=e.getBoundingClientRect(),q=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);return r.top>=0&&r.right<=innerWidth&&(q===e||e.contains(q))};const B=[...document.querySelectorAll('#bld .br .btn'),...['#joy','#t_jump','#t_dn'].map(q=>document.querySelector(q))],bad=B.filter(e=>!on(e)).map(e=>e.id||e.dataset.a);document.querySelector('#bld [data-a=\"bg\"]').click();const m=G.build.gh.m;G.build.toggle();G.build.leave(1);return{n:B.length,bad,m}})()");T('стройка на телефоне: все кнопки под пальцем, размер меняется',r['n']>=12 and not r['bad'] and r['m']==1.1,r)
    await fin(g)
async def city(b,u):
    g=await game(b,u);await g.evaluate(src('t_city.js'));E=lambda k:g.evaluate(f'cityTest.{k}')
    r=await E('traffic()');T(f"машины города не въезжают друг в друга ({r['cars']:.0f} машин у трёх перекрёстков)",r['share']<.004 and r['ghost']<.002,r)
    r=await E('bus()');T(f"автобус пришёл за {r.get('came')} с и довёз до остановки за {r.get('sec')} с",r.get('on') and not r.get('bad') and r.get('far',99)<4 and r.get('paid')==6 and r.get('st')=='foot' and not r.get('left') and r.get('ov',9)<4,r)
    r=await E('metro()');T('метро: 8 станций, поезд, выход в город',r['st']==8 and r['way']==8 and r['train'].startswith('train@') and r['to']=='metro@hosp' and r['paid']==12 and r['ppl']==0,r);T('с платформы нельзя упасть на рельсы',all(abs(x)<4.5 for x in r['edge']),r['edge'])
    r=await E('cars()');T('машина с пробегом куплена, второй раз нельзя',r['n']==5 and r['used'] and r['paid']>1000 and r['again']=='have',r);T(f"выставка в гараже: {r.get('win')}",r['few']=='cars3' and r['stand'] and r['guests']>=5 and r['sum']>300 and r['twice']=='today' and r['after']<=1,r)
    r=await E('size()');T('большой шкаф твёрдый во весь свой размер',r['on'] and r['in'] and r['out'] and r['small'],r)
    r=await E('bag()');T('рюкзак раскладывается по порядку',r['ok'] and r['n']==r['after'] and r['len']==7 and r['head'],r)
    r=await E('way()');T(f"навигатор: путь {r['a']} м, другой {r['b']} м",r['alt'] and r['b']>r['a'] and r['back']==r['a'],r)
    await fin(g)
async def pc(b,u):
    import shutil
    for w,h,m in((1280,720,False),(800,360,True)):
        g=await game(b,u,w=w,h=h,mobile=m);await g.evaluate(src('t_os.js'));r=await g.evaluate('osTest()');T(f'DIOR OS, код, заказ, браузер, часы, 15 игр: {w}x{h}',not r['bad'],r);await g.evaluate(src('t_web.js'));r=await g.evaluate('webTest()');T(f'Браузер, DIOR Поиск, Tube, Gram, папки: {w}x{h}',not r['bad'],r);await fin(g)
    g=await game(b,u);await g.evaluate(src('t_salon.js'));r=await g.evaluate('salonTest()');T('два автосалона',not r['bad'],r);await fin(g)
    D='/tmp/gta-test-pc';shutil.rmtree(D,ignore_errors=True);P='8398';S=subprocess.Popen(['node','server/server.js'],cwd=R,env={**os.environ,'PORT':P,'DATA_DIR':D,'TEST':'1','SECRET':'t'},stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1.2)
    try:
        g=await game(b,f'http://127.0.0.1:{P}/',start=0,w=1280,h=720);await g.evaluate(src('n1.js'));await g.evaluate("N.reg('Kompik')");await g.evaluate('T.wait(800)')
        r=await g.evaluate('({h:G.p.homes,c:G.p.cars.length,m:G.p.cash})');T('на сервере: дом, машина и 2500 DIOR$',r=={'h':['a1'],'c':1,'m':2500},r)
        r=await g.evaluate("""(async()=>{const q=x=>document.querySelector(x),U=async f=>{for(let i=0;i<120;i++){if(f())return 1;await T.wait(100)}return 0};G.phone.laptop('code',1);await U(()=>q('.ideh'));q('[data-a="t:game"]').click();await U(()=>q('.ide textarea'));const t=q('.ide textarea');t.value=t.value.replace('</body>','<script>fetch("/api/status").then(()=>console.log("УТЕЧКА"),()=>console.log("закрыто"));try{parent.G.p.cash=1e9}catch(e){console.log("нет доступа")}<'+'/script></body>');t.dispatchEvent(new Event('input'));await U(()=>/закрыто/.test(q('.con').textContent));const c=q('.con').textContent;q('[data-a="sa"]').click();await U(()=>G.p.os.pr[0]?.f['index.html'].includes('УТЕЧКА'));G.phone.close();return{c,n:G.p.os.pr.length,m:G.p.cash}})()""");T('на сервере: код сайта работает, но не достаёт игру и сеть','закрыто' in r['c'] and 'нет доступа' in r['c'] and '› УТЕЧКА' not in r['c'] and r['m']==2500 and r['n']==1,r)
        await g.reload()
        for _ in range(600):
            if await g.evaluate('window.ready||0'): break
            await asyncio.sleep(.2)
        await g.evaluate(src('boot.js'));await g.evaluate(src('n1.js'));r=await g.evaluate("(async()=>{N.click('cont');await N.until(()=>N.q('.win [data-a^=\"go:\"]')||G.mode==='play');const b=N.q('.win [data-a^=\"go:\"]');b?.click();await N.until(()=>G.mode==='play',60000);await N.w(900);return{n:G.p.os.pr.length,g:!!N.q('.win [data-a=\"gg\"]'),m:G.p.cash,c:G.p.cars.length}})()");T('после перезагрузки: сайт и машина на месте, подарок не повторяется',r=={'n':1,'g':False,'m':2500,'c':1},r)
        e=[x for x in g.errs if 'Content Security Policy' not in x];T('ошибок в браузере нет',not e,e[:3]);await g.context.close()
    finally: S.terminate();S.wait()
async def gov(b,u):
    g=await game(b,u);await g.evaluate(src('t_gov.js'));r=await g.evaluate('govTest()');T('дворец, IT-парк, кортеж, вертолёт, флаги, автобусы',not r['bad'],r);await fin(g)
    g=await game(b,u);await g.evaluate(src('t_sos.js'));r=await g.evaluate('sosTest()');T('служба 112: все выезды',not r['bad'],r);await fin(g)
async def serg(b,u):
    for f in('t_serg.js','t_ypx.js','t_coddy.js'):
        g=await game(b,u);r=await g.evaluate(open(R+'/test/'+f).read())
        for n,c,x in r: T(n,c,x)
        await fin(g)
async def nova(b,u):
    N={'fab':'заводы телефонов, компьютеров и машин','moto':'мотоциклы','heli':'вертолёты','plane':'самолёты','life':'питомцы, мойка, радио, CITY CONTROL'}
    for k in N:
        g=await game(b,u,w=960,h=540);await g.evaluate(src('t_nova.js'));r=await g.evaluate('k=>novaTest(k)',k);T(N[k]+' '+str(r['i'] or ''),not r['bad'],r['bad']);await fin(g)
    g=await game(b,u,w=844,h=390,mobile=True);await g.evaluate(src('t_nova.js'));r=await g.evaluate('''async()=>{const w=T.wait;G.p.cash=3e6;G.p.gar=4;const q=await G.act('cbuy',{m:'ninachi'});G.tp(930,300,1.57);await T.sim(1);G.air.give(q.id);G.setNav(null,1);const e=G.autos.get('me:'+q.id);G.enterCar(e,1);G.ui.closeAll();await T.sim(1);G.engine(1);e.V.rpm=1;const E=[...document.querySelectorAll('#tc button,#tc #whl')].map(x=>[x.id,x.getBoundingClientRect()]).filter(x=>x[1].width),B=[];for(const[i,a]of E){if(a.left<-1||a.top<-1||a.right>innerWidth+1||a.bottom>innerHeight+1)B.push(i+' за краем');for(const[j,c]of E)if(i<j&&Math.min(a.right,c.right)-Math.max(a.left,c.left)>6&&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>6)B.push(i+' на '+j)}const u=document.querySelector('#t_up'),d=document.querySelector('#t_dn'),f=(x,t)=>x.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:7}));u.setPointerCapture=()=>{};d.setPointerCapture=()=>{};f(u,'pointerdown');await T.sim(4);f(u,'pointerup');const h=e.V.alt;f(d,'pointerdown');await T.sim(14);f(d,'pointerup');return[B,h,e.V.alt]}''');T(f'вертолёт пальцами: вверх {r[1]:.0f} м, вниз {r[2]:.1f} м',not r[0] and r[1]>8 and r[2]<1,r);await fin(g)
async def look(b,u):
    g=await game(b,u,w=960,h=540);await g.evaluate(src('t_look.js'));r=await g.evaluate('lookTest()');T('бульвар, магазины, погода, эффекты, настройки '+str(r['i']),not r['bad'],r['bad']);await fin(g)
async def live(b,u):
    for k,n in(('car','посадка, руль, ремень, капот, багажник'),('0','житель на Сахро бульваре едет на работу'),('res2','жители города едут на работу')):
        g=await game(b,u,w=960,h=540);await g.evaluate(src('t_live.js'));r=await g.evaluate('k=>liveTest(k)',k);T(n+' '+str(r['i'] or ''),not r['bad'],r['bad']);await fin(g)
async def crash(b,u):
    g=await game(b,u,w=960,h=540);await g.evaluate(src('t_crash.js'));r=await g.evaluate('crashSuite()');T('повреждения машины и ремонт '+str(r['i']),not r['bad'],r['bad']);await fin(g)
    g=await game(b,u,w=960,h=540);await g.evaluate(src('t_crash.js'));r=await g.evaluate('sportSuite()');T('новые спорткары '+str(r['i']),not r['bad'],r['bad']);await fin(g)
    g=await game(b,u,w=960,h=540);await g.evaluate(src('t_crash.js'));r=await g.evaluate('kitSuite()');T('тюнинг: сирена, нитро, гидравлика, винил '+str(r['i']),not r['bad'],r['bad']);await fin(g)
    g=await game(b,u,w=960,h=540);await g.evaluate(src('t_crash.js'));r=await g.evaluate('impSuite()');T('штрафстоянка и посты у светофоров '+str(r['i']),not r['bad'],r['bad']);await fin(g)
    g=await game(b,u,w=960,h=540);await g.evaluate(src('t_crash.js'));r=await g.evaluate('raceSuite()');T('ночная гонка от старта до приза '+str(r['i']),not r['bad'],r['bad']);await fin(g)
    g=await game(b,u,w=960,h=540);await g.evaluate(src('t_audit.js'));r=await g.evaluate('auditModels().then(L=>{const s=k=>L.reduce((a,q)=>a+(q[k]||0),0);return{n:L.length,tri:s("tri"),nan:s("nan"),flip:s("flip"),idx:s("idx"),uv:s("uv"),err:L.filter(q=>q.err).map(q=>q.n)}})');T('геометрия всех моделей '+str(r),not(r['nan'] or r['flip'] or r['idx'] or r['uv'] or r['err']),r);await fin(g)
async def year(b,u):
    only=os.environ.get('Y','')
    for f,n in(('seaSuite()','сезоны и украшения меняются на ходу'),('copSuite()','полиция не исчезает и её много'),('wreckSuite()','каждая авария другая'),('funSuite()','приключения от предложения до награды')):
        if only and only not in f: continue
        g=await game(b,u,w=960,h=540);await g.evaluate(src('t_year.js'));r=await g.evaluate(f);T(n+' '+str(r['i']),not r['bad'],r['bad']);await fin(g)
    if only and only!='phone': return
    for W,H in((844,390),(740,360),(667,375)):
        g=await game(b,u,w=W,h=H,mobile=True)
        r=await g.evaluate("(async()=>{const F=G.fun,o=[];G.ypx.next=1e9;G.tp(60,92,0);await T.sim(1);const chk=n=>{F.hide();F.make('sprint');const r=document.querySelector('#fun').getBoundingClientRect();o.push(...[...document.querySelectorAll('#tc>*,#mm,#qb button,#mon,#spd,#belt,#fx .wst')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&q.left<r.right&&q.right>r.left&&q.top<r.bottom&&q.bottom>r.top}).map(e=>n+' '+(e.id||e.className)));if(r.height>70||r.right>innerWidth)o.push(n+' размер '+r.height)};chk('пешком');const c=G.p.cars[0];G.callCar(c.id);G.enterCar([...G.autos.values()].find(e=>e.mine),1);await T.sim(.5);chk('в машине');await T.wait(1500);return o})()");T(f'карточка приключения не закрывает кнопки {W}×{H}',not r,r);await fin(g)
async def plant(b,u):
    for f,n,t in(('t_plant.js','plantTest()','завод одежды и ремонт телефонов'),('t_post.js','postTest()','пост ЮПХ, жезл, документы, подвеска, осмотр')):
        g=await game(b,u,w=960,h=540);await g.evaluate(src(f));r=await g.evaluate(n);T(t,not r['bad'],r['bad']);await fin(g)
    g=await game(b,u,q=2,start=0);T('эффекты света включаются без ошибок',await g.evaluate('(()=>{G.cfg.fx=1;G.fx.render();return G.fx.on&&!G.fx.bad})()'));await fin(g)
SU={'year':('Сезоны, полиция, случайные аварии',year),'crash':('Аварии, ремонт, спорткары, ночная гонка, проверка моделей',crash),'live':('Живой водитель, капот, жители города',live),'look':('Реалистичный вид: Сахро бульвари, погода, эффекты, настройки',look),'nova':('Новый район, авиация, мото, питомцы, мойка',nova),'plant':('Завод, сервис телефонов, посты ЮПХ, эффекты',plant),'serg':('Сергели, метро, ГАИ, салон и заказы',serg),'gov':('Президент, кортеж и служба 112',gov),'pc':('Компьютер, часы, мини-игры, автосалоны',pc),'enter':('Вход в игру и слабый ноутбук',enter),'story':('Сюжет, драка, оружие, полиция, тюрьма',story),'city':('Живой город: дороги, автобус, метро, выставка',city),'jobs':('Профессии',jobs),'life':('Банк, права, кино, стройка, творческий режим',life),'walls':('Стены и шлагбаумы',walls),'parking':('Парковка и гонки',parking),'homes':('Дома',homes),'buttons':('Все экраны и кнопки',buttons),'online':('Онлайн с тремя игроками',online),'phone':('Экран телефона',phone)}
async def main(w):
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R+'/public'));threading.Thread(target=srv.serve_forever,daemon=True).start();u=f'http://127.0.0.1:{srv.server_port}/index.html'
    async with async_playwright() as p:
        for k in w or SU:
            print('\n'+SU[k][0],flush=True);t=time.time();b=await p.chromium.launch(executable_path=EXE,args=ARGS) if EXE else await p.chromium.launch(args=ARGS)
            try: await SU[k][1](b,u)
            except Exception as e: T(k,False,e)
            await b.close();print(f'        {time.time()-t:.0f} с',flush=True)
    print(f'\nбраузер: {good} прошло, {bad} не прошло');sys.exit(1 if bad else 0)
asyncio.run(main(sys.argv[1:]))
