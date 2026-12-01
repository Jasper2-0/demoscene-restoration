// loading.js — the loading screen: FUN_00506ae0, called by main (0x507a03) after the window
// and device exist and before the first effect is constructed. One frame, presented once;
// it stays on screen through the whole load (the warm-ups draw without a Present).
// PROVEN(asm) for the calls below (effects-a.md §6); the recording `loading` (work/oracle
// record of device creation .. first Present, WB_D3D_LOADING=1) is the oracle.
import { Material } from '../engine/material.js';
import { Overlay } from '../engine/scene.js';

// EVIDENCE: push-the-tempo.effects [PROVEN]
export async function loadingScreen(demo) {
  const R = demo.renderer;
  const m = new Material('LoadingScreen');                       // 0x542230 "LoadingScreen"
  m.setMap(0, 'loading.jpg');                                    // TextureManager.Load("loading.jpg"), SetMap(0, …)
  m.setShader('Overlay');                                        // 0x506f20 "Overlay"
  m.setParameter('lightAmbient', [1, 1, 1, 1]);                  // 0x5239c0 "lightAmbient", Color4(1,1,1,1)
  const overlay = new Overlay(1, m);                             // Overlay.Create(1.0, 1.0, true) 0x562fc0
  await R.loadMaterial(m);
  R.clear();                                                     // Renderer vtbl +0x10
  R.drawOverlay(overlay);                                        // +0x14 BeginScene, +0x48 DrawOverlay, +0x18 EndScene
  demo.device.present();                                         // +0x1c Present
}
