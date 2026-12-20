#!/bin/bash
# checks the Android file code without a phone: ./run.sh PORT SITE   (needs libandroid-json-java)
set -e; cd "$(dirname "$0")"; O=$(mktemp -d); J=/usr/share/java/com.android.json.jar; mkdir -p $O/gen $O/cls
echo "package uz.diyor.gtadiyor; final class BuildConfig { static final String SITE = \"$2\"; static final String VERSION_NAME = \"0\"; }" > $O/gen/BuildConfig.java
javac -nowarn -cp $J -d $O/cls $(find stub uz -name '*.java') ../../apps/android/app/src/main/java/uz/diyor/gtadiyor/Files.java $O/gen/BuildConfig.java 2>&1 | grep -v "Picked up" || true
exec java -cp $J:$O/cls -Ddata=${DATA:-$O/data} -Dassets=${ASSETS:-../../apps/android/build-local/assets} uz.diyor.gtadiyor.Run $1
