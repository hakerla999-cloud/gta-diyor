# The engine of iPhone and iPad browsers (WebKit): does the game start, walk, drive and open its screens there?
# Ubuntu: apt install gir1.2-webkit2-4.1 python3-gi xvfb ; run: xvfb-run -a /usr/bin/python3.12 test/t_webkit.py
import sys,json,os,threading,functools,http.server,time
os.environ.setdefault('LIBGL_ALWAYS_SOFTWARE','1');os.environ.setdefault('WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS','1')
import gi;gi.require_version('Gtk','3.0');gi.require_version('WebKit2','4.1')
from gi.repository import Gtk,WebKit2,GLib
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R+'/public'));threading.Thread(target=srv.serve_forever,daemon=True).start()
w=Gtk.Window();w.set_default_size(844,390);v=WebKit2.WebView();s=v.get_settings();s.set_enable_webgl(True);s.set_enable_write_console_messages_to_stdout(True);s.set_hardware_acceleration_policy(WebKit2.HardwareAccelerationPolicy.ALWAYS)
s.set_user_agent('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1');w.add(v);w.show_all()
boot=open(R+'/test/boot.js').read()+'\n;1'
STEPS=[('движок',"navigator.userAgent.slice(0,60)+' webgl2 '+!!document.createElement('canvas').getContext('webgl2')"),('игра открылась',"for(let i=0;i<600&&!window.ready;i++)await new Promise(r=>setTimeout(r,200));return String(window.ready).slice(0,900)+' Q'+G?.Q"),('помощник',"(0,eval)(BOOT);return 1"),
 ('начало игры',"await T.start({cash:900000});return G.mode"),('прогулка',"G.input.joy=[0,-1];G.camYaw=0;await T.sim(3);G.input.joy=[0,0];return T.pos()"),('машина',"await T.car('lochin');G.enterCar(T.e,1);const s=G.roadSpot(0,560,5);G.tp(s[1],s[2],s[3]);await T.wait(600);const a=T.pos();await T.go(5,.8);return[a,T.pos()]"),
 ('камеры',"const o=[];for(const c of['first','third','front','side','rear','top']){G.camMode=c;G.norender=0;G.step(1/60);o.push(c)}return o"),('картинка',"G.camMode='third';G.ui.closeAll();G.hourF=13;G.norender=0;for(let i=0;i<4;i++)G.step(1/60);return document.querySelector('#c').toDataURL('image/jpeg',.8)"),('экраны',"const U=G.ui,o=[];for(const[n,f]of[['магазин',()=>U.shop('market')],['автосалон',()=>U.dealer()],['карта',()=>U.map()],['рюкзак',()=>U.bag(0)],['настройки',()=>U.settings('gfx')],['телефон',()=>U.phone('missions')]]){U.closeAll();G.phone.close(1);U.studioOff();await f();await T.wait(200);o.push(n+':'+!!document.querySelector('.win,.phone'))}return o"),
 ('звук',"G.lib.AU.initAudio();await T.wait(200);G.lib.AU.sfx('ok');return G.lib.AU.ctx?.state||'ok'"),('сохранение',"G.saveSolo?.();return !!localStorage.getItem('gta.solo')"),('ошибки',"return(G.errs||[]).slice(0,5)")]
st={'i':0,'bad':0}
def step():
    if st['i']>=len(STEPS): print('\nWebKit: ошибок',st['bad']);Gtk.main_quit();return False
    n,js=STEPS[st['i']];body='return '+js if 'return' not in js else js
    js='try{'+body.replace('BOOT',json.dumps(boot))+'}catch(e){return"ERR "+e.message+" "+(e.stack||"").slice(0,400)}';t=time.time()
    def done(o,res):
        try:
            q=o.call_async_javascript_function_finish(res);r=q.to_json(0)
        except Exception as e: r='EXC '+str(e)
        if n=='картинка' and 'base64,' in str(r):
            import base64;d=base64.b64decode(json.loads(r).split(',')[1]);open(os.environ.get('OUT','/tmp')+'/webkit.jpg','wb').write(d);r=f'{len(d)} байт'
        b='ERR' in str(r) or 'EXC' in str(r);st['bad']+=b;print('  FAIL' if b else '  ok  ',n,str(r)[:700],f'{time.time()-t:.1f} с',flush=True);st['i']+=1;step()
    v.call_async_javascript_function(js,-1,None,None,None,None,done);return False
def loaded(a,e):
    if e==WebKit2.LoadEvent.FINISHED and st['i']==0: GLib.timeout_add(500,step)
v.connect('load-changed',loaded);v.connect('web-process-terminated',lambda a,r:(print('процесс упал',r),Gtk.main_quit()));GLib.timeout_add_seconds(230,lambda:(print('время вышло на',STEPS[min(st['i'],len(STEPS)-1)][0]),Gtk.main_quit()))
v.load_uri(f'http://127.0.0.1:{srv.server_port}/index.html');Gtk.main();os._exit(1 if st['bad'] or st['i']<len(STEPS) else 0)
