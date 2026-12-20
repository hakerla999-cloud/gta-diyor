import asyncio,sys,json
from playwright.async_api import async_playwright
# usage: shots.py url outprefix w h file_with_lines(name|js) ; first line may start with "wait:"
async def main(u,o,w,h,f,mobile=None):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--disable-background-networking'])
        c=await b.new_context(viewport={'width':w,'height':h},has_touch=bool(mobile),is_mobile=bool(mobile));g=await c.new_page();seen={};g.on('pageerror',lambda e:(seen.update({str(e)[:300]:seen.get(str(e)[:300],0)+1}),seen[str(e)[:300]]==1 and print('ERR',str(e)[:500],'|',(e.stack or '')[:420])));g.on('console',lambda m:m.type in('error','warning') and not any(k in m.text for k in('GPU stall','willReadFreq','favicon','404')) and print(m.type.upper(),m.text[:400]))
        await g.goto(u);wait='window.done'
        L=[l.rstrip('\n') for l in open(f) if l.strip() and not l.startswith('#')]
        if L and L[0].startswith('wait:'): wait=L.pop(0)[5:]
        await g.wait_for_function(wait,timeout=180000)
        for l in L:
            n,js=l.split('|',1)
            try: r=await g.evaluate(js)
            except Exception as e: print(n,'EXC',str(e)[:500]);continue
            if n!='-':
                await g.screenshot(path=f'{o}{n}.png' if mobile!='jpg' else f'{o}{n}.jpg')
            print(n,json.dumps(r,ensure_ascii=False)[:900] if r is not None else '')
        for k,v in seen.items(): print('ERRS',v,k[:120])
        await b.close()
a=sys.argv[1:];asyncio.run(main(a[0],a[1],int(a[2]),int(a[3]),*a[4:]))
