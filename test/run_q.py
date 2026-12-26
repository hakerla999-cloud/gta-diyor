import asyncio,sys,json,os
from playwright.async_api import async_playwright
# run_q.py quality w h outprefix listfile [mobile] : opens the game with a fixed quality level
async def main(q,w,h,o,f,mobile=None):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--disable-background-networking'])
        c=await b.new_context(viewport={'width':w,'height':h},has_touch=bool(mobile),is_mobile=bool(mobile));g=await c.new_page();seen={}
        def er(e):
            k=str(e)[:300];seen[k]=seen.get(k,0)+1
            if seen[k]==1: print('ERR',str(e)[:500],'|',(e.stack or '')[:500])
        g.on('pageerror',er);g.on('console',lambda m:m.type in('error','warning') and not any(k in m.text for k in('GPU stall','willReadFreq','favicon','404','Automatic fallback')) and print(m.type.upper(),m.text[:400]))
        base=os.environ.get('BASE','http://localhost:8200/')
        await c.add_init_script("if(!localStorage.getItem('gta.cfg'))localStorage.setItem('gta.cfg',JSON.stringify({q:%d,gv:2,auto_t:0,res:%s}))"%(q,os.environ.get('RES','1')))
        await g.goto(base+'index.html');await g.wait_for_function('window.ready',timeout=240000)
        r=await g.evaluate('window.ready')
        if r!=1: print('READY',str(r)[:1500])
        R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));await g.evaluate(open(R+'/test/boot.js').read())
        for l in open(f):
            l=l.rstrip('\n')
            if not l.strip() or l.startswith('#'): continue
            n,js=l.split('|',1)
            if js.startswith('@'): js=open(js[1:]).read()
            try: r=await g.evaluate(js)
            except Exception as e: print(n,'EXC',str(e)[:600]);continue
            if n!='-': await g.screenshot(path=f'{o}{n}.png',timeout=120000)
            print(n,json.dumps(r,ensure_ascii=False)[:int(os.environ.get('CUT','1200'))] if r is not None else '')
        for k,v in seen.items(): print('ERRS',v,k[:160])
        await b.close()
a=sys.argv[1:];asyncio.run(main(int(a[0]),int(a[1]),int(a[2]),a[3],a[4],*a[5:]))
