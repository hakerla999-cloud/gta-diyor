import asyncio,subprocess,os,time,shutil,json
from playwright.async_api import async_playwright
# installs the service worker, plays without the internet, repairs a broken file, gets a new version
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));D='/tmp/gta-pwa'
async def main():
    shutil.rmtree(D,ignore_errors=True);shutil.copytree(R+'/public',D+'/public');shutil.copytree(R+'/server',D+'/server');shutil.copytree(R+'/shared',D+'/shared');shutil.copy(R+'/package.json',D);os.symlink(R+'/node_modules',D+'/node_modules')
    S=subprocess.Popen(['node','server/server.js'],cwd=D,env={**os.environ,'PORT':'8310','DATA_DIR':D+'/data','TEST':'1'},stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
    ok=lambda n,c,x='':print(('  ok   ' if c else '  FAIL ')+n,'' if c else x)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        c=await b.new_context(viewport={'width':640,'height':360});await c.add_init_script("if(!localStorage.getItem('gta.cfg'))localStorage.setItem('gta.cfg',JSON.stringify({q:0,gv:2,auto_t:0,res:.5}))")
        g=await c.new_page();U='http://127.0.0.1:8310/'
        async def rdy():
            for i in range(600):
                r=await g.evaluate('window.ready||0')
                if r: return r
                await asyncio.sleep(.2)
        g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await g.goto(U);ok('игра открылась',await rdy()==1)
        st=await g.evaluate("(async()=>{const r=await navigator.serviceWorker.ready;for(let i=0;i<50&&r.active?.state!=='activated';i++)await new Promise(q=>setTimeout(q,200));const k=(await caches.keys()).filter(k=>k.startsWith('gta-')),c=await caches.open(k[0]);return{k,n:(await c.keys()).length}})()")
        ok('все файлы сохранены на устройстве',st['n']>=19,st)
        await g.reload();await rdy();ok('страницей управляет служба игры',await g.evaluate('!!navigator.serviceWorker.controller'))
        await c.set_offline(True);await g.reload();ok('без интернета игра запускается',await rdy()==1)
        await g.evaluate("G.ui.solo()")
        for i in range(60):
            m=await g.evaluate("(()=>{document.querySelector('.win [data-a=ok]')?.click();return G.mode})()")
            if m=='play': break
            await asyncio.sleep(.5)
        ok('без интернета можно играть одному',m=='play');ok('и честно сказано, что сервера нет',await g.evaluate('G.net.ok')==False)
        await c.set_offline(False)
        await g.evaluate("(async()=>{const k=(await caches.keys()).find(k=>k.startsWith('gta-')),c=await caches.open(k);await c.put('style.css',new Response('body{}',{headers:{'Content-Type':'text/css'}}));await c.delete('human.json')})()")
        await g.evaluate("G.repair()");await asyncio.sleep(1.5);t=await g.evaluate("[...document.querySelectorAll('#toasts div')].map(e=>e.textContent).join(' | ')");ok('повреждённые файлы найдены и починены','повреждено 2, починено 2' in t,t)
        await g.evaluate("G.repair()");await asyncio.sleep(1.5);t=await g.evaluate("[...document.querySelectorAll('#toasts div')].map(e=>e.textContent).join(' | ')");ok('теперь все файлы в порядке','Все файлы в порядке' in t,t)
        await g.evaluate("(document.querySelector('#toasts').innerHTML='',G.checkUpdate())");await asyncio.sleep(1.5);t=await g.evaluate("[...document.querySelectorAll('#toasts div')].map(e=>e.textContent).join(' | ')");ok('проверка обновления: последняя версия','последняя версия' in t,t)
        # новая версия на сервере
        cash=await g.evaluate("(G.p.cash=4321,G.save(),G.p.cash)")
        s=open(D+'/public/style.css').read()+'\n/* 1.0.1 */';open(D+'/public/style.css','w').write(s)
        import hashlib
        v=json.load(open(D+'/public/version.json'));v['ver']='1.0.1'
        for f in v['files']:
            if f[0]=='style.css': f[1]=len(s.encode());f[2]=hashlib.sha256(s.encode()).hexdigest()
        old=v['build'];v['build']='aaaabbbbcccc';json.dump(v,open(D+'/public/version.json','w'));w=open(D+'/public/sw.js').read().replace(old,v['build']);open(D+'/public/sw.js','w').write(w)
        await g.evaluate("G.checkUpdate()")
        q=None
        for i in range(40):
            q=await g.evaluate("[...document.querySelectorAll('.win h2')].map(e=>e.textContent).join()")
            if 'Новая версия' in q: break
            await asyncio.sleep(.3)
        ok('игра предлагает обновиться','Новая версия' in (q or ''),q)
        await g.evaluate("[...document.querySelectorAll('.win')].pop().querySelector('[data-a=ok]').click()");await asyncio.sleep(2.5);await rdy()
        k=await g.evaluate("(async()=>(await caches.keys()).filter(k=>k.startsWith('gta-')))()");ok('новая версия установлена, старая удалена',k==['gta-aaaabbbbcccc'],k)
        ok('прогресс после обновления цел',await g.evaluate("JSON.parse(localStorage.getItem('gta.solo')).cash")==cash)
        await b.close()
    S.terminate()
asyncio.run(main())
