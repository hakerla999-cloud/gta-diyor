import asyncio
from playwright.async_api import async_playwright
from PIL import Image
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']);g=await b.new_page(viewport={'width':560,'height':1100})
        await g.goto('file:///root/work/gta/art/icon.html');await g.wait_for_timeout(700)
        await g.locator('#a').screenshot(path='i512.png');await g.locator('#b').screenshot(path='m512.png');await b.close()
asyncio.run(m())
P='/root/work/gta/public/'
a=Image.open('i512.png').convert('RGB');a.save(P+'icon-512.png');a.resize((192,192),Image.LANCZOS).save(P+'icon-192.png');a.resize((180,180),Image.LANCZOS).save(P+'icon-180.png')
Image.open('m512.png').convert('RGB').save(P+'icon-mask.png')
s=Image.new('RGB',(1060,512),'#333');s.paste(a,(0,0));s.paste(Image.open('m512.png').convert('RGB'),(530,0));s.save('/root/work/out/icons.png')
