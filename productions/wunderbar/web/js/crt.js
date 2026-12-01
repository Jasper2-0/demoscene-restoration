// crt.js — the MSVC C runtime's rand()/srand(), the one random source of the original.
//
// particles.md §4.1: rand at VA 0x6bffd0 is the standard MSVC linear congruential
// generator, state = state * 214013 + 2531011, result (state >> 16) & 0x7fff. One state for
// the whole program (the render thread), seeded ONCE in the image: srand(255362) in the
// ParticleMorpher constructor (0x530b8a). Before that the state is the CRT's initial 1.
// Every consumer (particle emission, the Morpher) draws from this one stream, so the
// ORDER of all draws across the program is part of the specification.
let state = 1;
export const srand = (seed) => { state = seed >>> 0; };
// EVIDENCE: wunderbar.engine [PROVEN]
export const rand = () => { state = (Math.imul(state, 214013) + 2531011) >>> 0; return (state >>> 16) & 0x7fff; };
export const randState = () => state;
export const setRandState = (s) => { state = s >>> 0; };
// the engine helper "(b - a) * (rand() / 32767.0) + a" lives with its callers (particles.md §4.1)
