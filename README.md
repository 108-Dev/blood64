# BLOOD 64

A C64-style demo written in [Blood](https://github.com/anomalyco/blood), a new and very early programming language.

**[Watch it](https://108-dev.github.io/blood64/)** (sound on; contains fast flashing colours)

![The dripping BLOOD logo over raster bars](docs/card.png)

Two minutes, nine parts: tape loader, raster bars and scroller, 64 shaded balls, twister, plasma, tunnel, solid 3D, fire, finale. It keeps to the look of the original machine: 384x272 pixels including the borders, 16 colours, 50 frames a second and three sound voices. There are no images or samples. Blood computes every pixel and every note, in a WebAssembly program under 64 KB.

It is a tribute, not a C64 program: it runs in a browser, not on the real machine.

| File | What it does |
|---|---|
| `src/gfx.blood` | The picture: palette, dithering, font, raster bars |
| `src/scenes.blood` | The parts and the running order |
| `src/sound.blood` | The sound chip and the tune |
| `shell.html` | The television: shows the pixels, plays the samples |

## Build

Put a Blood toolchain (0.0.23) in `../toolchain` and [wasi-sdk](https://github.com/WebAssembly/wasi-sdk) 35 in `../wasi-sdk`, or set `LAB` to the folder that holds both. Then run `./build.sh`. `node render.mjs OUT stills 700 2050` draws frames without a browser (needs ffmpeg).

Idea by Sam. Code, graphics and music by Claude.
