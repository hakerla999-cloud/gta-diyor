import asyncio,sys,json,os,subprocess,shutil,time
from playwright.async_api import async_playwright
# run_net.py outprefix listfile : one real server and several browsers. Lines: page|name|js  (page a,b,c = game, adm = /admin; name '-' = no screenshot; js '@file' = from file; '!cmd' lines run python-side helpers)
PORT=int(os.environ.get('PORT','8300'));DIR=os.environ.get('DIR','/tmp/gta-net');KEEP=os.environ.get('KEEP')
async def ready(g):
    for i in range(1200):
        r=await g.evaluate('window.ready||0')
        if r: return r
        await asyncio.sleep(.2)
    raise Exception('not ready')
async def main(o,f):
    if not KEEP: shutil.rmtree(DIR,ignore_errors=True)
    env={**os.environ,'PORT':str(PORT),'DATA_DIR':DIR,'TEST':'1','SECRET':'test-secret','OWNER_KEY':'owner-key-123'}
    R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    log=open('/tmp/gta-net.log','w')
    def srv(): return subprocess.Popen(['node','server/server.js'],cwd=R,env=env,stdout=log,stderr=log)
    S=srv();time.sleep(1.2);BASE=f'http://127.0.0.1:{PORT}/'
    boot=open(R+'/test/boot.js').read();P={}
    W,H=[int(x) for x in os.environ.get('SIZE','960x540').split('x')]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--disable-background-networking','--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows'])
        async def page(k):
            if k in P: return P[k]
            m=k.startswith('m')
            c=await b.new_context(viewport={'width':W,'height':H},has_touch=m,is_mobile=m,user_agent='Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36' if m else None)
            g=await c.new_page();g.on('pageerror',lambda e:print(k,'ERR',str(e)[:400],'|',(e.stack or '')[:400]))
            g.on('console',lambda m:m.type in('error','warning') and not any(q in m.text for q in('GPU stall','willReadFreq','favicon','404','Automatic fallback')) and print(k,m.type.upper(),m.text[:400]))
            if k!='adm': await c.add_init_script("if(!localStorage.getItem('gta.cfg'))localStorage.setItem('gta.cfg',JSON.stringify({q:%s,gv:2,auto_t:0,res:%s}))"%(os.environ.get('Q','0'),os.environ.get('RES','1')))
            await g.goto(BASE+('admin' if k=='adm' else ''));P[k]=g
            if k!='adm':
                r=await ready(g)
                if r!=1: print(k,'READY',str(r)[:800])
                await g.evaluate(boot)
            return g
        for l in open(f):
            l=l.rstrip('\n')
            if not l.strip() or l.startswith('#'): continue
            if l=='!stop': S.terminate();S.wait();print('server stopped');continue
            if l=='!start': S=srv();time.sleep(1);print('server started');continue
            if l.startswith('!sleep'): await asyncio.sleep(float(l.split()[1]));continue
            if l.startswith('!reload'):
                k=l.split()[1];g=P[k];await g.reload();await ready(g);await g.evaluate(boot);continue
            k,n,js=l.split('|',2);t0=time.time();g=await page(k)
            if js.startswith('@'): js=open(js[1:]).read()
            try: r=await g.evaluate(js)
            except Exception as e: print(k,n,'EXC',str(e)[:700]);continue
            if n!='-': await g.screenshot(path=f'{o}{n}.png',timeout=120000)
            print(k,n,f'{time.time()-t0:.1f}s',json.dumps(r,ensure_ascii=False)[:1500] if r is not None else '',flush=True)
        await b.close()
    S.terminate();S.wait();log.close();L=[q for q in open('/tmp/gta-net.log') if 'error' in q.lower()];print('server errors:',len(L),''.join(L[:5]))
a=sys.argv[1:];asyncio.run(main(a[0],a[1]))
