#!/bin/sh
# Builds dist/demo.wasm and the single-file dist/blood64.html.
set -eu
cd "$(dirname "$0")"
. ./env.sh
mkdir -p dist
blood check
BLOOD_CC=/usr/bin/clang blood test
# Without vector instructions the program stays under 64 KB and is still 20 times faster than needed.
BLOOD_CPU=-mno-simd128 blood build demo64 --cdylib --target wasm32-unknown-unknown -o dist/demo.wasm
wasi=../wasi-sdk/bin/llvm-strip; $wasi --strip-all dist/demo.wasm
[ "$(wc -c < dist/demo.wasm)" -le 65536 ] || { echo 'over 64 KB: the finale would be lying'; exit 1; }
if [ -f shell.html ]; then
  node -e 'const fs=require("fs");const w=fs.readFileSync("dist/demo.wasm");fs.writeFileSync("dist/blood64.html",fs.readFileSync("shell.html","utf8").replace("@@WASM@@",w.toString("base64")).replaceAll("@@KB@@",Math.round(w.length/1024)))'
fi
mkdir -p docs && cp dist/blood64.html docs/index.html
ls -l dist docs
