#!/bin/sh
# ./build.sh https://your-site  ->  dist/  (needs Go 1.21+, Node and Python 3). Run "npm run build" first.
# The Windows icon is in rsrc_windows_amd64.syso (made from res/app.rc with x86_64-w64-mingw32-windres).
set -e
cd "$(dirname "$0")"; SITE="${1:-}"; rm -rf game dist; mkdir -p game dist
node -e "const f=require('fs'),p='../../public/',m=JSON.parse(f.readFileSync(p+'version.json'));for(const[n]of[...m.files,['version.json'],['downloads.json']]){f.mkdirSync('game/'+n.split('/').slice(0,-1).join('/'),{recursive:true});f.copyFileSync(p+n,'game/'+n)}"
b(){ CGO_ENABLED=0 GOOS=$1 GOARCH=$2 go build -trimpath -ldflags "-s -w -X main.site=$SITE $4" -o "dist/$3" . ; }
b windows amd64 GTA-DIYOR-Windows.exe "-H=windowsgui"
b linux amd64 GTA-DIYOR-Linux ""
b darwin arm64 mac-arm64 ""
b darwin amd64 mac-amd64 ""
python3 - <<'P'
import json,tarfile,zipfile,io,os
ver=json.load(open('../../package.json'))['version']
plist=f'''<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>CFBundleName</key><string>GTA DIYOR</string><key>CFBundleDisplayName</key><string>GTA DIYOR PRO 2026</string><key>CFBundleIdentifier</key><string>uz.diyor.gtadiyor</string><key>CFBundleExecutable</key><string>gta-diyor</string><key>CFBundleIconFile</key><string>icon</string><key>CFBundlePackageType</key><string>APPL</string><key>CFBundleShortVersionString</key><string>{ver}</string><key>CFBundleVersion</key><string>{ver}</string><key>LSMinimumSystemVersion</key><string>11.0</string><key>LSApplicationCategoryType</key><string>public.app-category.games</string><key>NSHighResolutionCapable</key><true/></dict></plist>'''
for a,n in(('arm64','GTA-DIYOR-Mac-M1.zip'),('amd64','GTA-DIYOR-Mac-Intel.zip')):
    with zipfile.ZipFile('dist/'+n,'w',zipfile.ZIP_DEFLATED) as z:
        def put(p,b,x=0o644):
            i=zipfile.ZipInfo('GTA DIYOR.app/Contents/'+p,(2026,1,1,0,0,0));i.create_system=3;i.external_attr=(0o100000|x)<<16;i.compress_type=zipfile.ZIP_DEFLATED;z.writestr(i,b)
        put('Info.plist',plist);put('PkgInfo','APPL????');put('MacOS/gta-diyor',open(f'dist/mac-{a}','rb').read(),0o755);put('Resources/icon.icns',open('res/icon.icns','rb').read())
    os.remove(f'dist/mac-{a}')
desk='[Desktop Entry]\nType=Application\nName=GTA DIYOR PRO 2026\nExec=sh -c "\\"$(dirname %k)/GTA-DIYOR\\""\nIcon=applications-games\nCategories=Game;\nTerminal=false\n'
with tarfile.open('dist/GTA-DIYOR-Linux.tar.gz','w:gz') as t:
    def put(n,b,x):
        i=tarfile.TarInfo('GTA-DIYOR/'+n);i.size=len(b);i.mode=x;i.mtime=1767225600;t.addfile(i,io.BytesIO(b))
    put('GTA-DIYOR',open('dist/GTA-DIYOR-Linux','rb').read(),0o755);put('icon.png',open('res/icon.png','rb').read(),0o644);put('GTA-DIYOR.desktop',desk.encode(),0o755)
P
ls -la dist
