# Graphics that never break: default Auto, old settings, lost GPU, crashed start, no WebGL.
import asyncio,functools,http.server,json,os,sys,threading
from playwright.async_api import async_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from one import ARGS,H,R
async def ready(g):
    for _ in range(600):
        try:
            if await g.evaluate('window.ready||0'): return await g.evaluate('window.ready')
        except Exception: pass
        await asyncio.sleep(.2)
    return 'timeout'
async def main():
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R+'/public'));threading.Thread(target=srv.serve_forever,daemon=True).start();U=f"http://127.0.0.1:{srv.server_port}/index.html";bad=[];n=0
    def ok(name,c,x=''):
        nonlocal n;n+=1;print('ok  ' if c else 'FAIL',name,x)
        if not c: bad.append(name)
    async with async_playwright() as p:
        b=await p.chromium.launch(args=ARGS)
        async def pg(ls={},w=640,h=360,mob=False,js=''):
            c=await b.new_context(viewport={'width':w,'height':h},has_touch=mob,is_mobile=mob);await c.add_init_script("if(!sessionStorage.getItem('i')){sessionStorage.setItem('i',1);const L=%s;for(const k in L)localStorage.setItem(k,JSON.stringify(L[k]))}%s"%(json.dumps(ls),js));g=await c.new_page();g.errs=[];g.on('pageerror',lambda e:g.errs.append(str(e)[:200]));await g.goto(U);return c,g,await ready(g)
        S="({q:G.cfg.q,Q:G.Q,l:G.lvl,pr:G.ren.getPixelRatio(),mode:G.mode})"
        c,g,r=await pg();s=await g.evaluate(S);ok('new player starts on Auto',r==1 and s['q']==-1,s)
        # играть, потом видеокарта сбрасывается
        await g.evaluate(open(R+'/test/boot.js').read()+'\n;1');await g.evaluate("T.start({p:{}})");await g.evaluate("G.tp(60,-250);G.save();1");a=await g.evaluate("[G.P.x,G.P.z]")
        await g.evaluate("G.ren.getContext().getExtension('WEBGL_lose_context').loseContext();1");await asyncio.sleep(5);r=await ready(g)
        for _ in range(150):
            try:
                if await g.evaluate("G.mode==='play'"):break
            except Exception: pass
            await asyncio.sleep(.2)
        z=await g.evaluate("[G.mode,G.P?.x,G.P?.z]");ok('lost GPU: back in the game at the same place',z[0]=='play' and abs(z[1]-a[0])+abs(z[2]-a[1])<25,[a,z]);ok('no page errors',not g.errs,g.errs)
        for i in range(5):
            await g.evaluate("sessionStorage.setItem('gta.lost',4);G.ren.getContext().getExtension('WEBGL_lose_context').loseContext();1");await asyncio.sleep(1.5);break
        ok('many losses: a clear card, no reload loop',await g.evaluate("!!document.querySelector('#gerr button')"));await g.click('#gerr button');r=await ready(g);ok('button brings the game back',r==1,r);await c.close()
        c,g,r=await pg({'gta.cfg':{'q':2,'res':1.5,'sh':2,'lang':0}});s=await g.evaluate(S);ok('old saved ULTRA becomes Auto once',s['q']==-1,s)
        await g.evaluate("G.gfx.set(1);1");await asyncio.sleep(1.5);r=await ready(g);s=await g.evaluate(S);ok('chosen mode is kept',s['q']==1 and s['Q']==1,s);await c.close()
        c,g,r=await pg({'gta.cfg':{'q':2,'gv':2},'gta.run':{'t':9e15,'q':2}});s=await g.evaluate(S);ok('after a crash on Strong: Auto again',r==1 and s['q']==-1 and s['Q']<2,s);await c.close()
        for w,h,m,t in((3840,2160,False,'4K'),(360,740,True,'phone'),(1366,768,False,'laptop')):
            c,g,r=await pg({},w,h,m);s=await g.evaluate(S);px=w*h*s['pr']**2;ok(t+' starts, pixels under control',r==1 and px<3.3e6,(int(px),s));await c.close()
        c,g,r=await pg(js=";const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return/webgl/.test(t)?null:o.call(this,t,...a)}");t=await g.evaluate("document.querySelector('#bt')?.textContent||''");ok('no WebGL: a clear hint','Chrome' in t,t);await c.close()
        await b.close()
    print(f'GFX: {n-len(bad)} ok, {len(bad)} failed');sys.exit(len(bad)>0)
if __name__=='__main__': asyncio.run(main())
