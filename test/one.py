# One quick check on the real game: python3 test/one.py [--shot out.png WxH quality] file.js   (the file's last expression is printed)
import asyncio,functools,http.server,json,os,sys,threading
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARGS=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--disable-background-networking','--disable-gpu-watchdog']
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
async def main(a):
    q=0;w,h=640,360;mob='--mob' in a;a=[x for x in a if x!='--mob']
    if a[0]=='-q': q=int(a[1]);w,h=map(int,a[2].split('x'));a=a[3:]
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R+'/public'));threading.Thread(target=srv.serve_forever,daemon=True).start()
    exe=next((p for p in(os.environ.get('CHROME'),'/usr/bin/google-chrome','/usr/bin/chromium')if p and os.path.exists(p)),None)
    async with async_playwright() as p:
        b=await (p.chromium.launch(executable_path=exe,args=ARGS) if exe else p.chromium.launch(args=ARGS));c=await b.new_context(viewport={'width':w,'height':h},has_touch=mob,is_mobile=mob);g=await c.new_page();errs=[]
        g.on('pageerror',lambda e:errs.append(str(e)[:300]));g.on('console',lambda m:m.type=='error' and not any(k in m.text for k in('ERR_','WebSocket connection')) and errs.append(m.text[:300]))
        await c.add_init_script("if(!localStorage.getItem('gta.cfg'))localStorage.setItem('gta.cfg',JSON.stringify({q:%d,gv:2,auto_t:0,res:%s}))"%(q,'.6' if q==0 else '1'))
        await g.goto(f"http://127.0.0.1:{srv.server_port}/index.html")
        for _ in range(900):
            if await g.evaluate('window.ready||0'): break
            await asyncio.sleep(.2)
        async def shot(n): await g.screenshot(path=n)
        await g.expose_function('SHOT',shot)
        async def save(n,d):
            import base64;open(n,'wb').write(base64.b64decode(d.split(',')[1]))
        await g.expose_function('SAVE',save)
        await g.evaluate("window.PIC=async(n,k=.9)=>{G.lost=1;G.step(1/60);const d=G.ren.domElement.toDataURL('image/jpeg',k);await SAVE(n,d)};1")
        await g.evaluate(open(R+'/test/boot.js').read()+'\n;1');await g.evaluate("T.start({cash:900000,p:{}})")
        for f in a:
            r=await g.evaluate(open(f).read());print(json.dumps(r,ensure_ascii=False,indent=1)[:6000])
        print('errors',errs[:5]);await b.close()
if __name__=='__main__': asyncio.run(main(sys.argv[1:]))
