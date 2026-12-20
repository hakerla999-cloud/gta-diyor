# The Android app without a phone: its own Java file code + a real browser at the same address the app uses
import asyncio,json,os,shutil,subprocess,sys,time,hashlib,urllib.request as U
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));ok=bad=0
def T(n,c,x=''):
    global ok,bad
    if c: ok+=1;print('  ok',n)
    else: bad+=1;print('  FAIL',n,x)
def get(p,h={}):
    try:
        r=U.urlopen(U.Request('http://127.0.0.1:8311/'+p,headers=h),timeout=60);return r.status,r.read()
    except U.HTTPError as e: return e.code,e.read()
def cmd(p): return json.loads(get('__'+p,{'X-GTA':'1'})[1])
def java(site,data):
    p=subprocess.Popen(['bash',R+'/test/android/run.sh','8311',site],env={**os.environ,'DATA':data},stdout=subprocess.PIPE,stderr=subprocess.STDOUT,start_new_session=True)
    for _ in range(80):
        try: get('version.json');return p
        except Exception: time.sleep(.25)
    raise SystemExit('java did not start')
def stop(p):
    import signal
    os.killpg(p.pid,signal.SIGTERM);p.wait()
shutil.rmtree('/tmp/at',ignore_errors=True);os.makedirs('/tmp/at/dir');shutil.copytree(R+'/public','/tmp/at/site')
srv=subprocess.Popen(['node',R+'/server/server.js'],env={**os.environ,'PORT':'8321','DATA_DIR':'/tmp/at/db','TEST':'1'},stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
st=subprocess.Popen([sys.executable,'-I','-m','http.server','8322','-d','/tmp/at/site'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
async def page():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-features=LocalNetworkAccessChecks,LocalNetworkAccessChecksWebSockets']) # a test server on this machine
        c=await b.new_context(viewport={'width':740,'height':360},has_touch=True,is_mobile=True,device_scale_factor=1,user_agent='Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/UQ1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0.0.0 Mobile Safari/537.36 GtaDiyor/1.0.0')
        async def pas(r):
            q=r.request;path=q.url.split('androidplatform.net/',1)[1]
            s,d=await asyncio.to_thread(get,path,{k:v for k,v in q.headers.items() if k=='x-gta'})
            e=path.split('?')[0].split('.')[-1];m={'':'text/html','js':'text/javascript','css':'text/css','json':'application/json','html':'text/html','png':'image/png','woff2':'font/woff2'}.get(e,'application/octet-stream')
            await r.fulfill(status=s,body=d,content_type=m)
        await c.route('https://appassets.androidplatform.net/**',pas)
        g=await c.new_page();errs=[];g.on('pageerror',lambda e:errs.append(str(e)));g.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        await g.goto('https://appassets.androidplatform.net/')
        for i in range(400):
            if await g.evaluate('window.ready||0'): break
            await asyncio.sleep(.3)
        T('игра открылась по адресу приложения',await g.evaluate('window.ready===1'))
        T('приложение узнаётся',await g.evaluate("G.app")=='android',await g.evaluate('G.app'))
        for i in range(40):
            if await g.evaluate('G.net.ok'): break
            await asyncio.sleep(.2)
        T('сервер отвечает приложению',await g.evaluate('G.net.ok'),await g.evaluate('G.net.url()'))
        r=await g.evaluate("(async()=>{const r=await G.net.auth_('reg',{n:'Phone',p:'Parol1234'});return r.ok||r.err})()");T('аккаунт из приложения',r==1,r)
        await g.evaluate('G.repair()');await asyncio.sleep(1.5);t=await g.evaluate("[...document.querySelectorAll('#toasts div')].map(e=>e.textContent).join(' | ')");T('проверка файлов в меню','18 из 18' in t,t)
        T('ошибок на странице нет',not errs,errs[:4]);await g.screenshot(path='/tmp/at/app.jpg',type='jpeg',quality=80);await b.close()
try:
    j=java('http://127.0.0.1:8321','/tmp/at/dir');asyncio.run(page());stop(j)
    print('обновление');j=java('http://127.0.0.1:8322','/tmp/at/d2');T('обновлений нет',cmd('update').get('changed')==0)
    v=json.load(open('/tmp/at/site/version.json'));new=b'/* new */ 1;';open('/tmp/at/site/privacy.js','wb').write(new)
    for f in v['files']:
        if f[0]=='privacy.js': f[1]=len(new);f[2]='0'*64
    v['ver']='1.0.1';v['build']='aaaaaaaaaaaa';json.dump(v,open('/tmp/at/site/version.json','w'))
    r=cmd('update');T('испорченная загрузка не принята','err' in r and r['ver']=='1.0.0',r);T('старые файлы целы',get('privacy.js')[1]!=new)
    for f in v['files']:
        if f[0]=='privacy.js': f[2]=hashlib.sha256(new).hexdigest()
    json.dump(v,open('/tmp/at/site/version.json','w'));r=cmd('update');T('новая версия скачана',r.get('changed')==1 and r['ver']=='1.0.1',r);T('новый файл работает',get('privacy.js')[1]==new)
    open('/tmp/at/d2/game/privacy.js','w').write('broken');r=cmd('repair');T('повреждённый файл починен',r['bad']==1 and r['fixed']==1 and get('privacy.js')[1]==new,r);stop(j)
    st.kill();st.wait();j=java('http://127.0.0.1:8322','/tmp/at/d2');T('после перезапуска без интернета новая версия на месте',get('privacy.js')[1]==new and json.loads(get('version.json')[1])['ver']=='1.0.1');T('без интернета честный ответ','err' in cmd('update'))
    open('/tmp/at/d2/game/privacy.js','w').write('broken');stop(j);j=java('http://127.0.0.1:8322','/tmp/at/d2');T('сломанная копия не мешает запуску',get('privacy.js')[1]!=b'broken' and json.loads(get('version.json')[1])['ver']=='1.0.0');T('чужой путь закрыт',get('..%2f..%2fsecret')[0]==404 and get('../d2/x')[0]==404);stop(j)
finally:
    srv.kill();st.kill()
print(f'\nAndroid: {ok} прошло, {bad} не прошло');sys.exit(1 if bad else 0)
