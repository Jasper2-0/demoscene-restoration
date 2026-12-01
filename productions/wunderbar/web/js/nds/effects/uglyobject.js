// uglyobject.js — S404::UglyObject (effects-a.md §6): the Hedra01 sculpture in smoke.
// ctor FUN_00532420, frame FUN_00532bd0.
import { Effect } from '../effect.js';
import { Camera, PointLight } from '../../engine/scene.js';
import { ParticleSystem } from '../../engine/particles.js';
import { f, PI, sinf, cosf } from '../../engine/math.js';

// EVIDENCE: wunderbar.effects [PROVEN]
export class UglyObject extends Effect {
  static async create(demo) {
    const e = new UglyObject('UglyObject');
    e.addFloat('Target', -200, 200, 10);
    e.addFloat('Pos', -200, 200, 30);
    const scene = e.scene = await demo.loadScene('.\\scenes\\squidy1.xml');
    const smoke = e.smoke = scene.root.add(new ParticleSystem('Smoke'));
    scene.particleSystems.push(smoke);
    smoke.setSizeVariance(0.9);
    smoke.setEnergy(20);
    smoke.setEnergyVariance(0.5);
    smoke.setAngularSpeed(2);
    smoke.setAngularSpeedVariance(4);
    smoke.setEmissionRate(f(0.2));
    smoke.setSpeed(10);
    smoke.setSize(4);
    smoke.setGravity(-10);
    smoke.setColor([0.1, 0.2, 0.1, 0.1]);
    smoke.setFadeColor([0, 0, 0, 1]);
    smoke.setEmitterPosition([0, 0, 0]);
    smoke.setTexture('particle04.jpg');
    await demo.textures.load('particle04.jpg');
    const cam = e.cam = scene.root.add(new Camera('Cam'));
    cam.setTarget(0, 0, 0);
    cam.setRoll(0);
    const l1 = e.light1 = scene.root.add(new PointLight('Light1'));
    l1.setDiffuse(1, 1, 0.8, 0);
    l1.setRange(5000);
    const l2 = e.light2 = scene.root.add(new PointLight('Light2'));
    l2.setRange(5000);
    e.hedra = scene.find('Hedra01');
    e.hedra.surface.material = await demo.loadMaterial('.\\materials\\ugly.xml');
    scene.setCamera(cam);
    e.demo = demo;
    return e;
  }

  frame(t) {
    this.hedra.setRotation(0, 0, f(0.5 * PI));
    this.hedra.setScale(f(0.1));
    this.light1.setPosition(0, 1000, 0);
    const z2 = f(cosf(f(t * f(2.2))) * 1000);
    const y2 = f(sinf(f(f(2 * t) * f(1.2))) * 1000);
    const x2 = f(sinf(f(t * f(2.2))) * 700);
    this.light2.setPosition(x2, y2, z2);
    const a = f(t * f(0.6));
    this.cam.setTarget(0, this.param('Target'), 0);
    const pos = this.param('Pos');
    const cz = f(cosf(a) * 80);
    const cx = f(sinf(a) * 80);
    this.cam.setPosition(cx, pos, cz);
    this.scene.setCamera(this.cam);
    this.scene.update(this.demo.engineTime);
    this.scene.render(this.demo.renderer);
  }
}
