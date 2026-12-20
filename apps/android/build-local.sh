#!/bin/bash
# Builds a signed APK without Android Studio and without Gradle, only with the tools from Ubuntu:
#   sudo apt install aapt dalvik-exchange apksigner zipalign libandroid-23-java openjdk-21-jdk-headless
#   SITE=https://address-of-the-game ./build-local.sh      (without SITE: solo version)
# The signing key is taken from KEYSTORE_FILE / KEYSTORE_PASSWORD / KEY_ALIAS. Keep the same key for all updates.
set -euo pipefail
cd "$(dirname "$0")"
SITE="${SITE-}"; SITE="${SITE%/}"   # empty SITE = solo version without a server
VER=$(python3 -c "import json;print(json.load(open('../../package.json'))['version'])")
CODE=$(python3 -c "a,b,c=map(int,'$VER'.split('.'));print(a*10000+b*100+c)")
JAR="${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}"
PUB=../../public; B=build-local; rm -rf $B; mkdir -p $B/gen $B/cls $B/stub $B/assets/game dist
for f in index.html style.css game.js human.bin human.json manifest.webmanifest privacy.html privacy.js version.json downloads.json; do cp $PUB/$f $B/assets/game/; done
cp $PUB/icon-*.png $B/assets/game/; cp -r $PUB/fonts $B/assets/game/
PKG=uz/diyor/gtadiyor
mkdir -p $B/gen/$PKG
cat > $B/gen/$PKG/BuildConfig.java <<J
package uz.diyor.gtadiyor;
final class BuildConfig { static final String SITE = "$SITE"; static final String VERSION_NAME = "$VER"; }
J
# the SDK from Ubuntu is older than the appCategory attribute, the official build keeps it
sed -e 's#<manifest #<manifest package="uz.diyor.gtadiyor" #' -e '/android:appCategory/d' app/src/main/AndroidManifest.xml > $B/AndroidManifest.xml
aapt2 compile --dir app/src/main/res -o $B/res.zip
aapt2 link -o $B/base.apk -I "$JAR" --manifest $B/AndroidManifest.xml --java $B/gen -A $B/assets \
  --min-sdk-version 24 --target-sdk-version 35 --version-code "$CODE" --version-name "$VER" -0 bin $B/res.zip
JC="javac -nowarn -Xlint:-options -encoding UTF-8 -source 8 -target 8 -bootclasspath $JAR"
$JC -d $B/stub $(find stubs -name '*.java')
$JC -cp $B/stub -d $B/cls $(find app/src/main/java $B/gen -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output=$B/classes.dex $B/cls
(cd $B && zip -q -j base.apk classes.dex)
zipalign -f 4 $B/base.apk $B/aligned.apk
OUT=dist/GTA-DIYOR-Android.apk
apksigner sign --ks "${KEYSTORE_FILE:?}" --ks-key-alias "${KEY_ALIAS:-gta}" --ks-pass env:KEYSTORE_PASSWORD --min-sdk-version 24 --out $OUT $B/aligned.apk
rm -f $OUT.idsig; ls -la $OUT
