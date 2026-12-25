# Expects the Blood toolchain and wasi-sdk next to this folder; override LAB to move them.
LAB="${LAB:-$(cd .. && pwd)}"
export BLOOD_HOME="$LAB/toolchain" PATH="$LAB/toolchain/bin:$PATH"
export BLOOD_CC="$LAB/wasi-sdk/bin/clang" BLOOD_WASM_LD="$LAB/wasi-sdk/bin/wasm-ld"
