#!/usr/bin/env bash
set -euo pipefail

# Builds and signs Sefirah.apk using Android SDK build-tools (no Gradle/Maven needed).
# Usage: ./build.sh
# Requires: ANDROID_HOME (defaults to /opt/android-sdk), javac, keytool, zip

PROJ="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SDK="${ANDROID_HOME:-/opt/android-sdk}"
BUILD_TOOLS_VER="${BUILD_TOOLS_VER:-35.0.0}"
PLATFORM_VER="${PLATFORM_VER:-android-35}"
BT="$SDK/build-tools/$BUILD_TOOLS_VER"
PLATFORM="$SDK/platforms/$PLATFORM_VER/android.jar"
BUILD="$PROJ/build"

KEYSTORE="${KEYSTORE:-$BUILD/sefirah-release.keystore}"
KS_PASS="${KS_PASS:-sefirah-local}"
KS_ALIAS="${KS_ALIAS:-sefirah}"

rm -rf "$BUILD/gen" "$BUILD/obj" "$BUILD/dex" "$BUILD/compiled_res"
rm -f "$BUILD/unsigned.apk" "$BUILD/withdex.apk" "$BUILD/aligned.apk" "$PROJ/Sefirah.apk"
mkdir -p "$BUILD/gen" "$BUILD/obj" "$BUILD/dex" "$BUILD/compiled_res"

"$BT/aapt2" compile --dir "$PROJ/res" -o "$BUILD/compiled_res/res.zip"

"$BT/aapt2" link \
  -o "$BUILD/unsigned.apk" \
  -I "$PLATFORM" \
  --manifest "$PROJ/AndroidManifest.xml" \
  -A "$PROJ/assets" \
  --java "$BUILD/gen" \
  "$BUILD/compiled_res/res.zip" \
  --auto-add-overlay

javac --release 11 \
  -classpath "$PLATFORM" \
  -d "$BUILD/obj" \
  $(find "$PROJ/src" "$BUILD/gen" -name '*.java')

"$BT/d8" \
  --lib "$PLATFORM" \
  --min-api 24 \
  --output "$BUILD/dex" \
  $(find "$BUILD/obj" -name '*.class')

cp "$BUILD/unsigned.apk" "$BUILD/withdex.apk"
(cd "$BUILD/dex" && zip -u "$BUILD/withdex.apk" classes.dex)
"$BT/zipalign" -f -p 4 "$BUILD/withdex.apk" "$BUILD/aligned.apk"

if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -v \
    -keystore "$KEYSTORE" \
    -storepass "$KS_PASS" \
    -keypass "$KS_PASS" \
    -alias "$KS_ALIAS" \
    -keyalg RSA \
    -keysize 2048 \
    -validity 10000 \
    -dname "CN=Sefirah, OU=Tarot Club, O=Sefirah Castle, L=Backlund, C=GB"
fi

"$BT/apksigner" sign \
  --ks "$KEYSTORE" \
  --ks-pass "pass:$KS_PASS" \
  --key-pass "pass:$KS_PASS" \
  --ks-key-alias "$KS_ALIAS" \
  --v1-signing-enabled true \
  --v2-signing-enabled true \
  --v3-signing-enabled true \
  --out "$PROJ/Sefirah.apk" \
  "$BUILD/aligned.apk"

"$BT/apksigner" verify "$PROJ/Sefirah.apk"
echo "Built: $PROJ/Sefirah.apk"
