#!/bin/sh
# Build TinyASR (Telegram's on-device speech recognition) for Android and put the
# library and the models where the native module expects them. Run once.
# Needs Rust with the Android target, and the Android NDK:
#   rustup target add aarch64-linux-android
set -eu
COMMIT=8bdecc4d2bdd3eb53f3c7961372f8b102ea86dd0  # the version speech_jni.c was written for; also in src/languages.ts
PACKS="vi en-es-it-pt"                           # models in the app: those of DEFAULT_SOURCES in src/languages.ts
NDK_VERSION=27.1.12297006

MODULE="$(cd "$(dirname "$0")/.." && pwd)/modules/speech-translator/android/src/main"
SDK="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
AR="$(ls -d "$SDK/ndk/$NDK_VERSION"/toolchains/llvm/prebuilt/*/bin/llvm-ar)"
command -v cargo >/dev/null || { echo "Rust not found: https://rustup.rs" >&2; exit 1; }

SRC="$(mktemp -d)"
trap 'rm -rf "$SRC"' EXIT
cd "$SRC"
git init -q
git fetch -q --depth 1 https://github.com/dkaraush/tinyasr.git "$COMMIT"
git checkout -q FETCH_HEAD
# 64-bit ARM only: TinyASR does not compile for 32-bit ARM.
AR="$AR" cargo rustc --release --features c-api --crate-type staticlib --target aarch64-linux-android

LIB="$MODULE/cpp/tinyasr"
ASSETS="$MODULE/assets/tinyasr"
mkdir -p "$LIB/arm64-v8a" "$ASSETS"
cp include/tinyasr.h LICENSE "$LIB/"
cp target/aarch64-linux-android/release/libtinyasr.a "$LIB/arm64-v8a/"
for pack in $PACKS; do gunzip -c "models/$pack.tzf.gz" > "$ASSETS/$pack.tzf"; done
gunzip -c models/silero_vad.onnx.gz > "$ASSETS/silero_vad.onnx"
echo "TinyASR is ready."
