import asyncio,sys,json
from playwright.async_api import async_playwright
# usage: shot.py url out w h [wait_expr] [js...]
async def main(u,o,w,h,wait='window.done',js=None,t=120000):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
        g=await b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:print('ERR',str(e)[:600]));g.on('console',lambda m:m.type in('error','warning') and 'GPU stall' not in m.text and print(m.type.upper(),m.text[:500]))
        await g.goto(u);await g.wait_for_function(wait,timeout=t)
        if js: print(json.dumps(await g.evaluate(js))[:1500])
        await g.screenshot(path=o);await b.close()
a=sys.argv[1:];asyncio.run(main(a[0],a[1],int(a[2]),int(a[3]),*(a[4:6])))
