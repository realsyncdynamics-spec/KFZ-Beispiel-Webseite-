import * as THREE from 'three';
import type { RimStyle, StageFinish } from '../data/wickleinData';
import type { ProceduralTextureSet } from './proceduralTextures';

export interface AssemblyHandles {
  root: THREE.Group;
  studioArchitectureGroup: THREE.Group;
  turntableGroup: THREE.Group;
  rimGroup: THREE.Group;
  rotorGroup: THREE.Group;
  caliperGroup: THREE.Group;
  suspensionGroup: THREE.Group;
  suspensionSpringMesh: THREE.Mesh;
  gearboxGroup: THREE.Group;
  sunGear: THREE.Mesh;
  planetGears: THREE.Mesh[];
  ringGear: THREE.Mesh;
  laserRigGroup: THREE.Group;
  laserScanRing: THREE.Mesh;
  laserBeams: THREE.Mesh[];
  caliperMaterial: THREE.MeshPhysicalMaterial;
  springMaterial: THREE.MeshPhysicalMaterial;
  rimMaterial: THREE.MeshPhysicalMaterial;
  applyFinish: (finish: StageFinish) => void;
  applyRimStyle: (style: RimStyle) => void;
  dispose: () => void;
}

/**
 * Extruded mechanical involute-style gear profile with crisp chamfers.
 */
function createGearGeometry(
  teeth: number,
  outerRadius: number,
  toothDepth: number,
  boreRadius: number,
  thickness: number,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const rootRadius = outerRadius - toothDepth;
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.21;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.63;
    const a4 = a0 + step * 0.76;

    const p0x = Math.cos(a0) * rootRadius;
    const p0y = Math.sin(a0) * rootRadius;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * rootRadius, Math.sin(a1) * rootRadius);
    shape.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
    shape.lineTo(Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius);
    shape.lineTo(Math.cos(a4) * rootRadius, Math.sin(a4) * rootRadius);
  }
  shape.closePath();

  if (boreRadius > 0.02) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, boreRadius, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: 14,
  });
  geo.center();
  return geo;
}

/**
 * Sculpted 6-piston monoblock brake caliper profile.
 */
function createCaliperBodyGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const innerR = 0.98;
  const outerR = 1.56;
  const startA = -0.68;
  const endA = 0.68;
  const steps = 24;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = THREE.MathUtils.lerp(startA, endA, t);
    const bulge = 1 + Math.sin(t * Math.PI) * 0.055;
    const x = Math.cos(a) * outerR * bulge;
    const y = Math.sin(a) * outerR * bulge;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const a = THREE.MathUtils.lerp(startA, endA, t);
    const x = Math.cos(a) * innerR;
    const y = Math.sin(a) * innerR;
    shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.56,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.045,
    bevelSegments: 4,
  });
  geo.center();
  return geo;
}

/**
 * Creates a beefy, CNC-milled Forged Y-Spoke branch profile (ExtrudeGeometry)
 * with authentic automotive forged flat faces and sharp chamfers.
 */
function createForgedYSpokeGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // Start at hub root (y = 0.36) -> split cleanly into twin V-arms up to rim lip (y = 1.66)
  s.moveTo(-0.11, 0.36);
  s.lineTo(0.11, 0.36);
  s.lineTo(0.13, 0.72);
  // Right outer arm
  s.lineTo(0.56, 1.64);
  s.lineTo(0.41, 1.67);
  // Inner V-valley cutout
  s.lineTo(0.05, 0.88);
  s.lineTo(-0.05, 0.88);
  // Left outer arm
  s.lineTo(-0.41, 1.67);
  s.lineTo(-0.56, 1.64);
  s.lineTo(-0.13, 0.72);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.026,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  geo.translate(0, 0, -0.07);
  return geo;
}

/**
 * Thin bright diamond-cut machined front face matching the forged Y-spoke silhouette.
 */
function createForgedYFaceAccentGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.07, 0.42);
  s.lineTo(0.07, 0.42);
  s.lineTo(0.09, 0.73);
  s.lineTo(0.51, 1.62);
  s.lineTo(0.45, 1.64);
  s.lineTo(0.03, 0.83);
  s.lineTo(-0.03, 0.83);
  s.lineTo(-0.45, 1.64);
  s.lineTo(-0.51, 1.62);
  s.lineTo(-0.09, 0.73);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  geo.translate(0, 0, 0.072);
  return geo;
}

/**
 * Helical curve for the progressive coilover suspension spring.
 */
class HelixCurve extends THREE.Curve<THREE.Vector3> {
  private radius: number;
  private height: number;
  private turns: number;

  constructor(radius: number, height: number, turns: number) {
    super();
    this.radius = radius;
    this.height = height;
    this.turns = turns;
  }

  getPoint(t: number, optionalTarget = new THREE.Vector3()): THREE.Vector3 {
    const angle = t * Math.PI * 2 * this.turns;
    const x = Math.cos(angle) * this.radius;
    const y = (t - 0.5) * this.height;
    const z = Math.sin(angle) * this.radius;
    return optionalTarget.set(x, y, z);
  }
}

/**
 * Builds the photorealistic 3D Automotive Precision Assembly + Deep Architectural Studio Bay.
 */
export function buildPrecisionAssembly(textures: ProceduralTextureSet): AssemblyHandles {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  root.name = 'WickleinPrecisionRoot';

  // =========================================================================
  // CALIBRATED MULTI-MAP PBR MATERIALS (Zero blown-out highlights)
  // =========================================================================
  const darkCastIronMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1b2027,
      normalMap: textures.powderCoatNormalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      metalness: 0.5,
      roughness: 0.68,
    }),
  );

  const architecturalConcreteMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x14181e,
      normalMap: textures.floorNormalMap,
      normalScale: new THREE.Vector2(0.28, 0.28),
      metalness: 0.1,
      roughness: 0.88,
    }),
  );

  const trussSteelMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x222831,
      metalness: 0.8,
      roughness: 0.42,
    }),
  );

  const studioLedBarMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff5e8,
      emissive: 0xffecd2,
      emissiveIntensity: 1.85,
      roughness: 0.2,
      metalness: 0.0,
      toneMapped: false,
    }),
  );

  const plinthDialMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.plinthDialMap,
      metalness: 0.5,
      roughness: 0.46,
    }),
  );

  const rotorSteelMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x9aa2ac,
      map: textures.rotorColorMap,
      normalMap: textures.rotorNormalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: textures.rotorRoughnessMap,
      metalness: 0.86,
      roughness: 0.52,
    }),
  );

  const rotorEdgeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x454c56,
      metalness: 0.82,
      roughness: 0.45,
    }),
  );

  const caliperMaterial = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xd4581c,
      normalMap: textures.powderCoatNormalMap,
      normalScale: new THREE.Vector2(0.2, 0.2),
      metalness: 0.58,
      roughness: 0.26,
      clearcoat: 0.92,
      clearcoatRoughness: 0.1,
    }),
  );

  const springMaterial = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xd95f20,
      normalMap: textures.powderCoatNormalMap,
      normalScale: new THREE.Vector2(0.18, 0.18),
      metalness: 0.52,
      roughness: 0.28,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    }),
  );

  const rimMaterial = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x76808d,
      map: textures.brushedMetalMap,
      normalMap: textures.brushedNormalMap,
      normalScale: new THREE.Vector2(0.28, 0.28),
      metalness: 0.88,
      roughness: 0.29,
      clearcoat: 0.24,
      clearcoatRoughness: 0.22,
      anisotropy: 0.72,
    }),
  );

  // Crisp diamond-cut CNC front face / outer lip material with controlled studio reflection
  const diamondCutMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xc8d1dc,
      map: textures.brushedMetalMap,
      normalMap: textures.brushedNormalMap,
      normalScale: new THREE.Vector2(0.18, 0.18),
      metalness: 0.9,
      roughness: 0.24,
      clearcoat: 0.26,
      clearcoatRoughness: 0.22,
      anisotropy: 0.85,
    }),
  );

  const chromeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xbec7d2,
      metalness: 0.92,
      roughness: 0.22,
    }),
  );

  const anodizedDarkMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x222730,
      normalMap: textures.brushedNormalMap,
      normalScale: new THREE.Vector2(0.16, 0.16),
      metalness: 0.82,
      roughness: 0.34,
    }),
  );

  const threadedDamperMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x4b535e,
      normalMap: textures.threadNormalMap,
      normalScale: new THREE.Vector2(1.0, 1.0),
      metalness: 0.88,
      roughness: 0.28,
    }),
  );

  const gearMachinedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x9aa4b0,
      normalMap: textures.brushedNormalMap,
      normalScale: new THREE.Vector2(0.2, 0.2),
      metalness: 0.9,
      roughness: 0.26,
    }),
  );

  const padFrictionMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x2d2a28,
      normalMap: textures.powderCoatNormalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      metalness: 0.15,
      roughness: 0.92,
    }),
  );

  const hubCapMat = track(
    new THREE.MeshPhysicalMaterial({
      map: textures.hubCapMap,
      metalness: 0.58,
      roughness: 0.34,
      clearcoat: 0.32,
      clearcoatRoughness: 0.24,
    }),
  );

  const copperAccentMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xd96424,
      metalness: 0.85,
      roughness: 0.22,
      clearcoat: 0.45,
      clearcoatRoughness: 0.16,
    }),
  );

  const tireRubberMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x565c64,
      map: textures.tireColorMap,
      normalMap: textures.tireNormalMap,
      normalScale: new THREE.Vector2(1.45, 1.45),
      roughnessMap: textures.tireRoughnessMap,
      metalness: 0.02,
      roughness: 0.92,
    }),
  );

  const bootRubberMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x15181d,
      metalness: 0.05,
      roughness: 0.84,
    }),
  );

  const laserEmitterGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffa060,
      emissive: 0xe06d2b,
      emissiveIntensity: 1.85,
      roughness: 0.15,
      metalness: 0.2,
      toneMapped: false,
    }),
  );

  // =========================================================================
  // 0. CLEAN ARCHITECTURAL WORKSHOP STUDIO BAY (Zero outer-space sky dots!)
  // =========================================================================
  const studioArchitectureGroup = new THREE.Group();
  root.add(studioArchitectureGroup);

  // Architectural bay concrete pilasters receding in depth
  const pillarGeo = track(new THREE.BoxGeometry(0.72, 9.5, 0.95));
  const pillarTrimGeo = track(new THREE.BoxGeometry(0.06, 9.2, 0.98));
  const pillarPositions = [
    [-8.2, 4.75, -6.4],
    [-4.1, 4.75, -8.0],
    [0.0, 4.75, -8.8],
    [4.1, 4.75, -8.0],
    [8.2, 4.75, -6.4],
  ] as const;

  pillarPositions.forEach(([px, py, pz]) => {
    const pillar = new THREE.Mesh(pillarGeo, architecturalConcreteMat);
    pillar.position.set(px, py, pz);
    studioArchitectureGroup.add(pillar);

    const trim = new THREE.Mesh(pillarTrimGeo, trussSteelMat);
    trim.position.set(px + (px >= 0 ? -0.37 : 0.37), py, pz + 0.04);
    studioArchitectureGroup.add(trim);
  });

  // Overhead ceiling gantry & studio LED light bars
  const gantryBeamGeo = track(new THREE.BoxGeometry(16, 0.22, 0.24));
  [-2.6, 2.2].forEach((gz) => {
    const beam = new THREE.Mesh(gantryBeamGeo, trussSteelMat);
    beam.position.set(0, 6.8, gz);
    studioArchitectureGroup.add(beam);
  });

  const lightHousingGeo = track(new THREE.BoxGeometry(4.4, 0.1, 0.34));
  const lightDiffuserGeo = track(new THREE.BoxGeometry(4.2, 0.035, 0.22));
  [
    { x: -2.4, z: 1.2, rotY: 0.16 },
    { x: 2.4, z: 1.2, rotY: -0.16 },
    { x: 0.0, z: -2.2, rotY: 0 },
  ].forEach(({ x, z, rotY }) => {
    const fixture = new THREE.Group();
    fixture.position.set(x, 6.52, z);
    fixture.rotation.y = rotY;
    fixture.add(new THREE.Mesh(lightHousingGeo, darkCastIronMat));
    const diffuser = new THREE.Mesh(lightDiffuserGeo, studioLedBarMat);
    diffuser.position.y = -0.06;
    fixture.add(diffuser);
    studioArchitectureGroup.add(fixture);
  });

  // Physical 3D-Achsvermessung Laser Sensor Pylons mounted on the workshop floor
  const pylonBaseGeo = track(new THREE.CylinderGeometry(0.3, 0.36, 0.14, 24));
  const pylonShaftGeo = track(new THREE.CylinderGeometry(0.08, 0.1, 2.35, 20));
  const sensorHeadGeo = track(new THREE.BoxGeometry(0.26, 0.22, 0.32));
  const lensRingGeo = track(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 20));

  [-4.1, 4.1].forEach((px) => {
    const pylon = new THREE.Group();
    pylon.position.set(px, 0, 0.65);

    const base = new THREE.Mesh(pylonBaseGeo, darkCastIronMat);
    base.position.y = 0.07;
    base.receiveShadow = true;
    pylon.add(base);

    const shaft = new THREE.Mesh(pylonShaftGeo, anodizedDarkMat);
    shaft.position.y = 1.28;
    shaft.castShadow = true;
    pylon.add(shaft);

    const head = new THREE.Mesh(sensorHeadGeo, darkCastIronMat);
    head.position.set(0, 2.18, 0);
    head.rotation.y = px < 0 ? 0.22 : -0.22;
    pylon.add(head);

    const lens = new THREE.Mesh(lensRingGeo, laserEmitterGlowMat);
    lens.rotation.z = Math.PI / 2;
    lens.position.set(px < 0 ? 0.14 : -0.14, 2.18, 0);
    pylon.add(lens);

    studioArchitectureGroup.add(pylon);
  });

  // =========================================================================
  // 1. GROUNDED CONTACT SHADOW, ROTARY PLINTH & HEAVY AXLE CRADLE (y = 0)
  // =========================================================================
  const contactShadowGeo = track(new THREE.PlaneGeometry(10.8, 10.8));
  const contactShadowMat = track(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadowMap,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    }),
  );
  const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.012;
  root.add(contactShadow);

  const plinthBaseGroup = new THREE.Group();
  root.add(plinthBaseGroup);

  const plinthLowerGeo = track(new THREE.CylinderGeometry(3.48, 3.74, 0.24, 72));
  const plinthLower = new THREE.Mesh(plinthLowerGeo, darkCastIronMat);
  plinthLower.position.y = 0.12;
  plinthLower.receiveShadow = true;
  plinthBaseGroup.add(plinthLower);

  const plinthTopGeo = track(new THREE.CylinderGeometry(3.28, 3.38, 0.08, 72));
  const plinthTop = new THREE.Mesh(plinthTopGeo, [
    anodizedDarkMat,
    plinthDialMat,
    darkCastIronMat,
  ]);
  plinthTop.position.y = 0.28;
  plinthTop.receiveShadow = true;
  plinthBaseGroup.add(plinthTop);

  const trimRingGeo = track(new THREE.TorusGeometry(3.31, 0.028, 16, 96));
  const trimRing = new THREE.Mesh(trimRingGeo, copperAccentMat);
  trimRing.rotation.x = Math.PI / 2;
  trimRing.position.y = 0.322;
  plinthBaseGroup.add(trimRing);

  // 16 instanced plinth anchor bolts
  const plinthBoltGeo = track(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 6));
  const plinthBolts = new THREE.InstancedMesh(plinthBoltGeo, chromeMat, 16);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 3.44, 0.255, Math.sin(a) * 3.44);
    dummy.rotation.set(0, a, 0);
    dummy.updateMatrix();
    plinthBolts.setMatrixAt(i, dummy.matrix);
  }
  plinthBolts.instanceMatrix.needsUpdate = true;
  plinthBolts.computeBoundingSphere();
  plinthBaseGroup.add(plinthBolts);

  // =========================================================================
  // 2. TURNTABLE ASSEMBLY GROUP (grounded pedestal rotates WITH assembly!)
  // =========================================================================
  const turntableGroup = new THREE.Group();
  turntableGroup.position.set(0, 0, 0);
  root.add(turntableGroup);

  const AXLE_Y = 2.18;

  // Heavy structural steel display cradle bolted directly onto the plinth (no floating wheel!)
  const pedestalFootGeo = track(new THREE.CylinderGeometry(0.85, 0.98, 0.14, 32));
  const pedestalFoot = new THREE.Mesh(pedestalFootGeo, darkCastIronMat);
  pedestalFoot.position.set(0, 0.39, -0.58);
  pedestalFoot.receiveShadow = true;
  turntableGroup.add(pedestalFoot);

  const standPillarGeo = track(new THREE.CylinderGeometry(0.26, 0.38, 1.88, 28));
  const standPillar = new THREE.Mesh(standPillarGeo, darkCastIronMat);
  standPillar.position.set(0, 1.32, -0.58);
  standPillar.castShadow = true;
  standPillar.receiveShadow = true;
  turntableGroup.add(standPillar);

  const standBridgeGeo = track(new THREE.BoxGeometry(0.46, 0.36, 0.92));
  const standBridge = new THREE.Mesh(standBridgeGeo, anodizedDarkMat);
  standBridge.position.set(0, AXLE_Y, -0.38);
  standBridge.castShadow = true;
  turntableGroup.add(standBridge);

  // Lower tubular A-arm wishbone connecting pedestal to steering knuckle
  const wishboneCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 1.38, -0.62),
    new THREE.Vector3(-0.42, 1.44, -0.28),
    new THREE.Vector3(-0.18, 1.54, -0.08),
  ]);
  const wishboneCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.34, 1.38, -0.62),
    new THREE.Vector3(0.42, 1.44, -0.28),
    new THREE.Vector3(0.18, 1.54, -0.08),
  ]);
  [wishboneCurveL, wishboneCurveR].forEach((curve) => {
    const armGeo = track(new THREE.TubeGeometry(curve, 24, 0.052, 12, false));
    const arm = new THREE.Mesh(armGeo, trussSteelMat);
    arm.castShadow = true;
    turntableGroup.add(arm);
  });

  // Forged Aluminum Steering Knuckle behind rotor hub
  const knuckleGeo = track(new THREE.CylinderGeometry(0.42, 0.48, 0.24, 8));
  const knuckle = new THREE.Mesh(knuckleGeo, anodizedDarkMat);
  knuckle.rotation.x = Math.PI / 2;
  knuckle.position.set(0, AXLE_Y, -0.22);
  knuckle.castShadow = true;
  turntableGroup.add(knuckle);

  // =========================================================================
  // 2A. PROPORTIONED PLANETARY DRIVETRAIN GEARBOX & CV BOOT (rear z ≈ -0.64)
  // =========================================================================
  const gearboxGroup = new THREE.Group();
  gearboxGroup.position.set(0, AXLE_Y, -0.66);
  gearboxGroup.scale.setScalar(0.76);
  turntableGroup.add(gearboxGroup);

  const sunGeo = track(createGearGeometry(16, 0.44, 0.08, 0.16, 0.22));
  const sunGear = new THREE.Mesh(sunGeo, copperAccentMat);
  sunGear.castShadow = true;
  gearboxGroup.add(sunGear);

  const planetGeo = track(createGearGeometry(12, 0.34, 0.075, 0.11, 0.2));
  const planetGears: THREE.Mesh[] = [];
  const planetOrbitR = 0.74;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const planet = new THREE.Mesh(planetGeo, gearMachinedMat);
    planet.position.set(Math.cos(a) * planetOrbitR, Math.sin(a) * planetOrbitR, 0);
    planet.castShadow = true;
    gearboxGroup.add(planet);
    planetGears.push(planet);

    const pinGeo = track(new THREE.CylinderGeometry(0.075, 0.075, 0.22, 16));
    const pin = new THREE.Mesh(pinGeo, chromeMat);
    pin.rotation.x = Math.PI / 2;
    pin.position.set(Math.cos(a) * planetOrbitR, Math.sin(a) * planetOrbitR, 0);
    gearboxGroup.add(pin);
  }

  const ringGearGeo = track(createGearGeometry(36, 1.2, 0.072, 1.03, 0.24));
  const ringGear = new THREE.Mesh(ringGearGeo, anodizedDarkMat);
  ringGear.castShadow = true;
  gearboxGroup.add(ringGear);

  // Machined rear transmission bellhousing collar framing the planetary set
  const bellGeo = track(new THREE.TorusGeometry(1.16, 0.075, 16, 64));
  const bellHousing = new THREE.Mesh(bellGeo, darkCastIronMat);
  bellHousing.position.z = 0.06;
  gearboxGroup.add(bellHousing);

  const ringBoltGeo = track(new THREE.CylinderGeometry(0.036, 0.036, 0.09, 6));
  const ringBolts = new THREE.InstancedMesh(ringBoltGeo, chromeMat, 12);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 1.12, Math.sin(a) * 1.12, -0.14);
    dummy.rotation.set(Math.PI / 2, 0, a);
    dummy.updateMatrix();
    ringBolts.setMatrixAt(i, dummy.matrix);
  }
  ringBolts.instanceMatrix.needsUpdate = true;
  ringBolts.computeBoundingSphere();
  gearboxGroup.add(ringBolts);

  // Ribbed Rubber CV Axle Bellows Boot via LatheGeometry
  const cvPoints: THREE.Vector2[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const y = (t - 0.5) * 0.44;
    const baseR = THREE.MathUtils.lerp(0.28, 0.16, t);
    const rib = Math.sin(t * Math.PI * 9) * 0.04;
    cvPoints.push(new THREE.Vector2(baseR + rib, y));
  }
  const cvBootGeo = track(new THREE.LatheGeometry(cvPoints, 32));
  cvBootGeo.rotateX(Math.PI / 2);
  const cvBoot = new THREE.Mesh(cvBootGeo, bootRubberMat);
  cvBoot.position.z = 0.34;
  gearboxGroup.add(cvBoot);

  const axleShaftGeo = track(new THREE.CylinderGeometry(0.14, 0.14, 1.4, 24));
  const axleShaft = new THREE.Mesh(axleShaftGeo, chromeMat);
  axleShaft.rotation.x = Math.PI / 2;
  axleShaft.position.z = 0.25;
  gearboxGroup.add(axleShaft);

  // =========================================================================
  // 2B. ADJUSTABLE COILOVER SUSPENSION STRUT & HELICAL SPRING
  // =========================================================================
  const suspensionGroup = new THREE.Group();
  suspensionGroup.position.set(-0.56, AXLE_Y + 0.92, -0.28);
  suspensionGroup.rotation.z = 0.24;
  turntableGroup.add(suspensionGroup);

  const damperBodyGeo = track(new THREE.CylinderGeometry(0.16, 0.17, 1.15, 28));
  const damperBody = new THREE.Mesh(damperBodyGeo, threadedDamperMat);
  damperBody.position.y = -0.36;
  damperBody.castShadow = true;
  suspensionGroup.add(damperBody);

  const pistonRodGeo = track(new THREE.CylinderGeometry(0.072, 0.072, 1.24, 22));
  const pistonRod = new THREE.Mesh(pistonRodGeo, chromeMat);
  pistonRod.position.y = 0.42;
  suspensionGroup.add(pistonRod);

  const collarGeo = track(new THREE.CylinderGeometry(0.245, 0.245, 0.065, 24));
  const lowerCollar = new THREE.Mesh(collarGeo, copperAccentMat);
  lowerCollar.position.y = -0.14;
  suspensionGroup.add(lowerCollar);

  const lockRing = new THREE.Mesh(collarGeo, anodizedDarkMat);
  lockRing.position.y = -0.22;
  suspensionGroup.add(lockRing);

  const upperPerch = new THREE.Mesh(collarGeo, anodizedDarkMat);
  upperPerch.position.y = 0.88;
  suspensionGroup.add(upperPerch);

  const helixPath = new HelixCurve(0.245, 0.96, 7.0);
  const springGeo = track(new THREE.TubeGeometry(helixPath, 160, 0.037, 14, false));
  const suspensionSpringMesh = new THREE.Mesh(springGeo, springMaterial);
  suspensionSpringMesh.position.y = 0.38;
  suspensionSpringMesh.castShadow = true;
  suspensionGroup.add(suspensionSpringMesh);

  const strutMountGeo = track(new THREE.CylinderGeometry(0.33, 0.29, 0.09, 6));
  const strutMount = new THREE.Mesh(strutMountGeo, darkCastIronMat);
  strutMount.position.y = 1.02;
  strutMount.castShadow = true;
  suspensionGroup.add(strutMount);

  const topNutGeo = track(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 6));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const stud = new THREE.Mesh(topNutGeo, chromeMat);
    stud.position.set(Math.cos(a) * 0.2, 1.08, Math.sin(a) * 0.2);
    suspensionGroup.add(stud);
  }

  // =========================================================================
  // 2C. TWO-PIECE FLOATING CROSS-DRILLED BRAKE ROTOR (z = 0)
  // =========================================================================
  const rotorGroup = new THREE.Group();
  rotorGroup.position.set(0, AXLE_Y, 0);
  turntableGroup.add(rotorGroup);

  const frictionDiscGeo = track(new THREE.CylinderGeometry(1.38, 1.38, 0.072, 72));
  const frontDisc = new THREE.Mesh(frictionDiscGeo, [
    rotorEdgeMat,
    rotorSteelMat,
    rotorSteelMat,
  ]);
  frontDisc.rotation.x = Math.PI / 2;
  frontDisc.position.z = 0.096;
  frontDisc.castShadow = true;
  frontDisc.receiveShadow = true;
  rotorGroup.add(frontDisc);

  const rearDisc = new THREE.Mesh(frictionDiscGeo, [
    rotorEdgeMat,
    rotorSteelMat,
    rotorSteelMat,
  ]);
  rearDisc.rotation.x = Math.PI / 2;
  rearDisc.position.z = -0.096;
  rearDisc.castShadow = true;
  rotorGroup.add(rearDisc);

  const vaneCount = 36;
  const vaneGeo = track(new THREE.BoxGeometry(0.46, 0.036, 0.13));
  const vaneInstanced = new THREE.InstancedMesh(vaneGeo, rotorEdgeMat, vaneCount);
  for (let i = 0; i < vaneCount; i++) {
    const a = (i / vaneCount) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 1.05, Math.sin(a) * 1.05, 0);
    dummy.rotation.set(0, 0, a + 0.38);
    dummy.updateMatrix();
    vaneInstanced.setMatrixAt(i, dummy.matrix);
  }
  vaneInstanced.instanceMatrix.needsUpdate = true;
  vaneInstanced.computeBoundingSphere();
  rotorGroup.add(vaneInstanced);

  const rotorHatGeo = track(new THREE.CylinderGeometry(0.66, 0.74, 0.34, 48));
  const rotorHat = new THREE.Mesh(rotorHatGeo, anodizedDarkMat);
  rotorHat.rotation.x = Math.PI / 2;
  rotorHat.position.z = 0.12;
  rotorHat.castShadow = true;
  rotorGroup.add(rotorHat);

  const bobbinCount = 10;
  const bobbinGeo = track(new THREE.CylinderGeometry(0.044, 0.044, 0.065, 16));
  const bobbins = new THREE.InstancedMesh(bobbinGeo, copperAccentMat, bobbinCount);
  const bobbinBoltGeo = track(new THREE.CylinderGeometry(0.024, 0.024, 0.085, 6));
  const bobbinBolts = new THREE.InstancedMesh(bobbinBoltGeo, chromeMat, bobbinCount);
  for (let i = 0; i < bobbinCount; i++) {
    const a = (i / bobbinCount) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0.14);
    dummy.rotation.set(Math.PI / 2, 0, a);
    dummy.updateMatrix();
    bobbins.setMatrixAt(i, dummy.matrix);
    bobbinBolts.setMatrixAt(i, dummy.matrix);
  }
  bobbins.instanceMatrix.needsUpdate = true;
  bobbins.computeBoundingSphere();
  bobbinBolts.instanceMatrix.needsUpdate = true;
  bobbinBolts.computeBoundingSphere();
  rotorGroup.add(bobbins);
  rotorGroup.add(bobbinBolts);

  const wheelStudGeo = track(new THREE.CylinderGeometry(0.032, 0.032, 0.24, 12));
  const wheelStuds = new THREE.InstancedMesh(wheelStudGeo, chromeMat, 5);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 5;
    dummy.position.set(Math.cos(a) * 0.35, Math.sin(a) * 0.35, 0.34);
    dummy.rotation.set(Math.PI / 2, 0, 0);
    dummy.updateMatrix();
    wheelStuds.setMatrixAt(i, dummy.matrix);
  }
  wheelStuds.instanceMatrix.needsUpdate = true;
  wheelStuds.computeBoundingSphere();
  rotorGroup.add(wheelStuds);

  // =========================================================================
  // 2D. 6-PISTON MONOBLOCK BRAKE CALIPER + SINTERED PADS + HYDRAULICS
  // =========================================================================
  const caliperGroup = new THREE.Group();
  caliperGroup.position.set(0.08, AXLE_Y + 0.06, 0.03);
  caliperGroup.rotation.z = 0.22;
  turntableGroup.add(caliperGroup);

  const caliperGeo = track(createCaliperBodyGeometry());
  const caliperBody = new THREE.Mesh(caliperGeo, caliperMaterial);
  caliperBody.castShadow = true;
  caliperBody.receiveShadow = true;
  caliperGroup.add(caliperBody);

  const padGeo = track(new THREE.BoxGeometry(0.32, 0.84, 0.075));
  [-0.19, 0.19].forEach((zOff) => {
    const pad = new THREE.Mesh(padGeo, padFrictionMat);
    pad.position.set(1.18, 0, zOff);
    caliperGroup.add(pad);
  });

  const pistonCapGeo = track(new THREE.CylinderGeometry(0.105, 0.11, 0.055, 24));
  [-0.36, 0, 0.36].forEach((a) => {
    const cap = new THREE.Mesh(pistonCapGeo, chromeMat);
    cap.rotation.x = Math.PI / 2;
    cap.position.set(Math.cos(a) * 1.28, Math.sin(a) * 1.28, 0.325);
    caliperGroup.add(cap);
  });

  const pinGeo = track(new THREE.CylinderGeometry(0.023, 0.023, 0.66, 12));
  [-0.36, 0.36].forEach((yPos) => {
    const retPin = new THREE.Mesh(pinGeo, chromeMat);
    retPin.rotation.x = Math.PI / 2;
    retPin.position.set(1.46, yPos, 0);
    caliperGroup.add(retPin);
  });

  const bleederGeo = track(new THREE.CylinderGeometry(0.026, 0.032, 0.14, 12));
  const bleeder = new THREE.Mesh(bleederGeo, chromeMat);
  bleeder.position.set(1.32, 0.84, 0.18);
  bleeder.rotation.z = -0.35;
  caliperGroup.add(bleeder);

  const crossoverCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.14, -0.74, 0.24),
    new THREE.Vector3(1.22, -0.92, 0.08),
    new THREE.Vector3(1.22, -0.92, -0.08),
    new THREE.Vector3(1.14, -0.74, -0.24),
  ]);
  const crossoverGeo = track(new THREE.TubeGeometry(crossoverCurve, 24, 0.019, 10, false));
  caliperGroup.add(new THREE.Mesh(crossoverGeo, chromeMat));

  const brakeLineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.18, -0.6, -0.25),
    new THREE.Vector3(1.02, -0.92, -0.52),
    new THREE.Vector3(0.54, -1.04, -0.76),
    new THREE.Vector3(0.18, -0.82, -0.92),
  ]);
  const brakeLineGeo = track(new THREE.TubeGeometry(brakeLineCurve, 32, 0.026, 12, false));
  caliperGroup.add(new THREE.Mesh(brakeLineGeo, chromeMat));

  const fittingGeo = track(new THREE.CylinderGeometry(0.05, 0.05, 0.11, 6));
  const fitting = new THREE.Mesh(fittingGeo, copperAccentMat);
  fitting.position.set(1.16, -0.62, -0.27);
  fitting.rotation.x = 0.6;
  caliperGroup.add(fitting);

  // =========================================================================
  // 2E. THREE SCULPTED CNC-MILLED FORGED ALLOY WHEEL DESIGNS (z = +0.58)
  // =========================================================================
  const rimGroup = new THREE.Group();
  rimGroup.position.set(0, AXLE_Y, 0.34);
  turntableGroup.add(rimGroup);

  // Stepped inner forged alloy barrel
  const rimBarrelPoints = [
    new THREE.Vector2(1.68, -0.6),
    new THREE.Vector2(1.78, -0.6),
    new THREE.Vector2(1.78, -0.44),
    new THREE.Vector2(1.64, -0.32),
    new THREE.Vector2(1.64, 0.24),
    new THREE.Vector2(1.78, 0.38),
    new THREE.Vector2(1.78, 0.54),
    new THREE.Vector2(1.67, 0.54),
    new THREE.Vector2(1.59, 0.42),
    new THREE.Vector2(1.59, -0.46),
    new THREE.Vector2(1.68, -0.6),
  ];
  const barrelGeo = track(new THREE.LatheGeometry(rimBarrelPoints, 84));
  barrelGeo.rotateX(Math.PI / 2);
  const rimBarrel = new THREE.Mesh(barrelGeo, rimMaterial);
  rimBarrel.castShadow = true;
  rimBarrel.receiveShadow = true;
  rimGroup.add(rimBarrel);

  // Crisp machined outer diamond-cut rim flange ring
  const diamondLipGeo = track(new THREE.TorusGeometry(1.72, 0.046, 18, 92));
  const diamondLip = new THREE.Mesh(diamondLipGeo, diamondCutMat);
  diamondLip.position.z = 0.51;
  rimGroup.add(diamondLip);

  // Sculpted low-profile UHP performance tire with multi-map tread & sidewall contours
  const tireProfilePoints = [
    new THREE.Vector2(1.76, -0.56),
    new THREE.Vector2(1.94, -0.54),
    new THREE.Vector2(2.01, -0.42),
    new THREE.Vector2(2.03, -0.18),
    new THREE.Vector2(2.03, 0.18),
    new THREE.Vector2(2.01, 0.41),
    new THREE.Vector2(1.94, 0.52),
    new THREE.Vector2(1.76, 0.52),
  ];
  const tireGeo = track(new THREE.LatheGeometry(tireProfilePoints, 84));
  tireGeo.rotateX(Math.PI / 2);
  const tireMesh = new THREE.Mesh(tireGeo, tireRubberMat);
  tireMesh.castShadow = true;
  tireMesh.receiveShadow = true;
  rimGroup.add(tireMesh);

  const sidewallRibGeo = track(new THREE.TorusGeometry(1.85, 0.022, 12, 88));
  const sidewallRib = new THREE.Mesh(sidewallRibGeo, bootRubberMat);
  sidewallRib.position.z = 0.525;
  rimGroup.add(sidewallRib);

  const outerSidewallRibGeo = track(new THREE.TorusGeometry(1.94, 0.016, 10, 88));
  const outerSidewallRib = new THREE.Mesh(outerSidewallRibGeo, bootRubberMat);
  outerSidewallRib.position.z = 0.49;
  rimGroup.add(outerSidewallRib);

  // Adhesive wheel balance weights inside barrel
  const weightGeo = track(new THREE.BoxGeometry(0.1, 0.032, 0.14));
  const balanceWeights = new THREE.InstancedMesh(weightGeo, chromeMat, 5);
  for (let i = 0; i < 5; i++) {
    const a = -0.8 + i * 0.072;
    dummy.position.set(Math.cos(a) * 1.62, Math.sin(a) * 1.62, -0.06);
    dummy.rotation.set(0, 0, a + Math.PI / 2);
    dummy.updateMatrix();
    balanceWeights.setMatrixAt(i, dummy.matrix);
  }
  balanceWeights.instanceMatrix.needsUpdate = true;
  balanceWeights.computeBoundingSphere();
  rimGroup.add(balanceWeights);

  // Metal valve stem & copper cap
  const valveStemGeo = track(new THREE.CylinderGeometry(0.02, 0.026, 0.18, 12));
  const valveStem = new THREE.Mesh(valveStemGeo, chromeMat);
  valveStem.position.set(0, -1.52, 0.35);
  valveStem.rotation.x = 0.25;
  rimGroup.add(valveStem);

  const valveCapGeo = track(new THREE.CylinderGeometry(0.028, 0.028, 0.055, 12));
  const valveCap = new THREE.Mesh(valveCapGeo, copperAccentMat);
  valveCap.position.set(0, -1.43, 0.37);
  valveCap.rotation.x = 0.25;
  rimGroup.add(valveCap);

  const hubCapGeo = track(new THREE.CylinderGeometry(0.245, 0.245, 0.055, 40));

  // -------------------------------------------------------------------------
  // RIM STYLE 1: CNC-MILLED CONCAVE Y-SPEICHE (Chunky Forged Two-Tone GT3)
  // -------------------------------------------------------------------------
  const yspokeGroup = new THREE.Group();
  rimGroup.add(yspokeGroup);

  const concaveHubPts = [
    new THREE.Vector2(0.24, 0.11),
    new THREE.Vector2(0.48, 0.14),
    new THREE.Vector2(0.58, 0.26),
    new THREE.Vector2(0.54, -0.02),
    new THREE.Vector2(0.24, -0.02),
  ];
  const concaveHubGeo = track(new THREE.LatheGeometry(concaveHubPts, 48));
  concaveHubGeo.rotateX(Math.PI / 2);
  const concaveHub = new THREE.Mesh(concaveHubGeo, rimMaterial);
  concaveHub.castShadow = true;
  yspokeGroup.add(concaveHub);

  const yHubCap = new THREE.Mesh(hubCapGeo, [anodizedDarkMat, hubCapMat, anodizedDarkMat]);
  yHubCap.rotation.x = Math.PI / 2;
  yHubCap.position.z = 0.17;
  yspokeGroup.add(yHubCap);

  const lugPocketGeo = track(new THREE.CylinderGeometry(0.082, 0.082, 0.06, 20));
  const lugGeo = track(new THREE.CylinderGeometry(0.052, 0.052, 0.14, 6));
  const yLugPockets = new THREE.InstancedMesh(lugPocketGeo, anodizedDarkMat, 5);
  const yLugBolts = new THREE.InstancedMesh(lugGeo, chromeMat, 5);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 5;
    dummy.position.set(Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0.14);
    dummy.rotation.set(Math.PI / 2, 0, a);
    dummy.updateMatrix();
    yLugPockets.setMatrixAt(i, dummy.matrix);
    dummy.position.set(Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0.17);
    dummy.updateMatrix();
    yLugBolts.setMatrixAt(i, dummy.matrix);
  }
  yLugPockets.instanceMatrix.needsUpdate = true;
  yLugPockets.computeBoundingSphere();
  yLugBolts.instanceMatrix.needsUpdate = true;
  yLugBolts.computeBoundingSphere();
  yspokeGroup.add(yLugPockets);
  yspokeGroup.add(yLugBolts);

  // Machined inner spoke-landing collar connecting every Y-spoke cleanly into the barrel
  const spokeLandingGeo = track(new THREE.TorusGeometry(1.62, 0.042, 16, 84));
  const spokeLanding = new THREE.Mesh(spokeLandingGeo, rimMaterial);
  spokeLanding.position.z = 0.43;
  yspokeGroup.add(spokeLanding);

  // 5 Sculpted CNC-Milled Forged Y-Spokes angled into deep 3D concavity (rotation.x = -0.17)
  const forgedYGeo = track(createForgedYSpokeGeometry());
  const forgedYFaceGeo = track(createForgedYFaceAccentGeometry());
  for (let i = 0; i < 5; i++) {
    const holder = new THREE.Group();
    holder.rotation.z = (i / 5) * Math.PI * 2;

    const spokePivot = new THREE.Group();
    spokePivot.position.set(0, 0, 0.16);
    spokePivot.rotation.x = -0.17; // Deep motorsport concavity toward center hub!

    const bodyMesh = new THREE.Mesh(forgedYGeo, rimMaterial);
    bodyMesh.castShadow = true;
    spokePivot.add(bodyMesh);

    const faceMesh = new THREE.Mesh(forgedYFaceGeo, diamondCutMat);
    spokePivot.add(faceMesh);

    holder.add(spokePivot);
    yspokeGroup.add(holder);
  }

  // -------------------------------------------------------------------------
  // RIM STYLE 2: DIRECTIONAL AERO TURBINE (10 Twisted Sculpted Blades)
  // -------------------------------------------------------------------------
  const turbineGroup = new THREE.Group();
  turbineGroup.visible = false;
  rimGroup.add(turbineGroup);

  const turbineHubGeo = track(new THREE.CylinderGeometry(0.5, 0.6, 0.22, 48));
  const turbineHub = new THREE.Mesh(turbineHubGeo, anodizedDarkMat);
  turbineHub.rotation.x = Math.PI / 2;
  turbineHub.position.z = 0.22;
  turbineGroup.add(turbineHub);

  const aeroHaloGeo = track(new THREE.TorusGeometry(0.32, 0.026, 14, 48));
  const aeroHalo = new THREE.Mesh(aeroHaloGeo, copperAccentMat);
  aeroHalo.position.z = 0.34;
  turbineGroup.add(aeroHalo);

  const tHubCap = new THREE.Mesh(hubCapGeo, [anodizedDarkMat, hubCapMat, anodizedDarkMat]);
  tHubCap.rotation.x = Math.PI / 2;
  tHubCap.position.z = 0.34;
  turbineGroup.add(tHubCap);

  const aeroShroudGeo = track(new THREE.RingGeometry(1.48, 1.66, 72));
  const aeroShroudMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1c2128,
      metalness: 0.78,
      roughness: 0.34,
      side: THREE.DoubleSide,
    }),
  );
  const aeroShroud = new THREE.Mesh(aeroShroudGeo, aeroShroudMat);
  aeroShroud.position.z = 0.42;
  turbineGroup.add(aeroShroud);

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.06, 0.44);
  bladeShape.quadraticCurveTo(0.16, 0.94, 0.28, 1.56);
  bladeShape.lineTo(0.12, 1.63);
  bladeShape.quadraticCurveTo(-0.04, 1.04, -0.14, 0.46);
  bladeShape.closePath();

  const bladeGeo = track(
    new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.024,
      bevelSize: 0.018,
      bevelSegments: 2,
    }),
  );
  bladeGeo.translate(0, 0, -0.05);

  const bladeEdgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.05, 0.48, 0.26),
    new THREE.Vector3(0.09, 0.96, 0.36),
    new THREE.Vector3(0.24, 1.54, 0.46),
  ]);
  const bladeEdgeGeo = track(new THREE.TubeGeometry(bladeEdgeCurve, 18, 0.02, 6, false));

  for (let i = 0; i < 10; i++) {
    const bladeHolder = new THREE.Group();
    bladeHolder.rotation.z = (i / 10) * Math.PI * 2;

    const blade = new THREE.Mesh(bladeGeo, i % 2 === 0 ? rimMaterial : anodizedDarkMat);
    blade.position.z = 0.32;
    blade.rotation.x = -0.14;
    blade.rotation.y = 0.2;
    blade.castShadow = true;
    bladeHolder.add(blade);

    if (i % 2 === 0) {
      bladeHolder.add(new THREE.Mesh(bladeEdgeGeo, diamondCutMat));
    }

    turbineGroup.add(bladeHolder);
  }

  const aeroRivetGeo = track(new THREE.CylinderGeometry(0.025, 0.025, 0.05, 8));
  const aeroRivets = new THREE.InstancedMesh(aeroRivetGeo, copperAccentMat, 10);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 10;
    dummy.position.set(Math.cos(a) * 1.56, Math.sin(a) * 1.56, 0.44);
    dummy.rotation.set(Math.PI / 2, 0, 0);
    dummy.updateMatrix();
    aeroRivets.setMatrixAt(i, dummy.matrix);
  }
  aeroRivets.instanceMatrix.needsUpdate = true;
  aeroRivets.computeBoundingSphere();
  turbineGroup.add(aeroRivets);

  // -------------------------------------------------------------------------
  // RIM STYLE 3: KLASSIK TIEFBETT (2-Piece Forged Deep-Dish Mesh + 24 Bolts)
  // -------------------------------------------------------------------------
  const tiefbettGroup = new THREE.Group();
  tiefbettGroup.visible = false;
  rimGroup.add(tiefbettGroup);

  const deepDishPts = [
    new THREE.Vector2(1.42, 0.12),
    new THREE.Vector2(1.5, 0.18),
    new THREE.Vector2(1.53, 0.34),
    new THREE.Vector2(1.65, 0.44),
    new THREE.Vector2(1.74, 0.53),
    new THREE.Vector2(1.64, 0.53),
    new THREE.Vector2(1.52, 0.41),
    new THREE.Vector2(1.42, 0.24),
  ];
  const deepDishGeo = track(new THREE.LatheGeometry(deepDishPts, 84));
  deepDishGeo.rotateX(Math.PI / 2);
  const deepDishLip = new THREE.Mesh(deepDishGeo, diamondCutMat);
  deepDishLip.castShadow = true;
  tiefbettGroup.add(deepDishLip);

  const rimBoltGeo = track(new THREE.CylinderGeometry(0.028, 0.028, 0.065, 12));
  const rimBolts = new THREE.InstancedMesh(rimBoltGeo, chromeMat, 24);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 1.47, Math.sin(a) * 1.47, 0.22);
    dummy.rotation.set(Math.PI / 2, 0, a);
    dummy.updateMatrix();
    rimBolts.setMatrixAt(i, dummy.matrix);
  }
  rimBolts.instanceMatrix.needsUpdate = true;
  rimBolts.computeBoundingSphere();
  tiefbettGroup.add(rimBolts);

  const meshStrutGeo = track(new THREE.BoxGeometry(0.072, 1.08, 0.095));
  for (let i = 0; i < 8; i++) {
    const baseAngle = (i / 8) * Math.PI * 2;
    [-0.19, 0.19].forEach((splay) => {
      const strut = new THREE.Mesh(meshStrutGeo, rimMaterial);
      const a = baseAngle + splay;
      strut.position.set(Math.cos(a) * 0.91, Math.sin(a) * 0.91, 0.15);
      strut.rotation.z = baseAngle + (splay > 0 ? 0.32 : -0.32) - Math.PI / 2;
      strut.castShadow = true;
      tiefbettGroup.add(strut);
    });
  }

  const meshHubBaseGeo = track(new THREE.CylinderGeometry(0.46, 0.52, 0.18, 36));
  const meshHubBase = new THREE.Mesh(meshHubBaseGeo, rimMaterial);
  meshHubBase.rotation.x = Math.PI / 2;
  meshHubBase.position.z = 0.16;
  tiefbettGroup.add(meshHubBase);

  const centerLockHexGeo = track(new THREE.CylinderGeometry(0.32, 0.35, 0.14, 6));
  const centerLockHex = new THREE.Mesh(centerLockHexGeo, copperAccentMat);
  centerLockHex.rotation.x = Math.PI / 2;
  centerLockHex.position.z = 0.24;
  tiefbettGroup.add(centerLockHex);

  const mHubCap = new THREE.Mesh(hubCapGeo, [anodizedDarkMat, hubCapMat, anodizedDarkMat]);
  mHubCap.rotation.x = Math.PI / 2;
  mHubCap.position.z = 0.32;
  tiefbettGroup.add(mHubCap);

  const applyRimStyle = (style: RimStyle) => {
    yspokeGroup.visible = style === 'yspoke';
    turbineGroup.visible = style === 'turbine';
    tiefbettGroup.visible = style === 'tiefbett';
  };

  // =========================================================================
  // 3. 3D LASER ACHSVERMESSUNG RIG (Camber / Toe Optical Laser Vectors)
  // =========================================================================
  const laserRigGroup = new THREE.Group();
  laserRigGroup.position.set(0, AXLE_Y, 0);
  root.add(laserRigGroup);

  const laserMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xff8a3d,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    }),
  );

  const laserBeams: THREE.Mesh[] = [];

  const laserScanRingGeo = track(new THREE.RingGeometry(2.22, 2.255, 96));
  const laserScanRing = new THREE.Mesh(laserScanRingGeo, laserMat);
  laserScanRing.position.z = 0.74;
  laserRigGroup.add(laserScanRing);
  laserBeams.push(laserScanRing);

  const outerRingGeo = track(new THREE.RingGeometry(2.42, 2.435, 96));
  const outerRing = new THREE.Mesh(outerRingGeo, laserMat);
  outerRing.position.z = 0.58;
  laserRigGroup.add(outerRing);
  laserBeams.push(outerRing);

  const beamHGeo = track(new THREE.PlaneGeometry(7.8, 0.018));
  const beamH = new THREE.Mesh(beamHGeo, laserMat);
  beamH.position.z = 0.72;
  laserRigGroup.add(beamH);
  laserBeams.push(beamH);

  const beamVGeo = track(new THREE.PlaneGeometry(0.018, 4.6));
  const beamV = new THREE.Mesh(beamVGeo, laserMat);
  beamV.position.z = 0.96;
  laserRigGroup.add(beamV);
  laserBeams.push(beamV);

  const sidePlaneGeo = track(new THREE.PlaneGeometry(3.2, 0.014));
  [-2.04, 2.04].forEach((xPos) => {
    const beam = new THREE.Mesh(sidePlaneGeo, laserMat);
    beam.position.set(xPos, 0, 0.25);
    beam.rotation.y = Math.PI / 2;
    laserRigGroup.add(beam);
    laserBeams.push(beam);
  });

  const applyFinish = (finish: StageFinish) => {
    if (finish === 'kupfer') {
      caliperMaterial.color.setHex(0xd4581c);
      springMaterial.color.setHex(0xd95f20);
      rimMaterial.color.setHex(0x6f7884);
      rimMaterial.roughness = 0.26;
    } else if (finish === 'titan') {
      caliperMaterial.color.setHex(0x6d7c8c);
      springMaterial.color.setHex(0x8496a8);
      rimMaterial.color.setHex(0x9ea8b4);
      rimMaterial.roughness = 0.2;
    } else {
      caliperMaterial.color.setHex(0x232830);
      springMaterial.color.setHex(0xc4561e);
      rimMaterial.color.setHex(0x3c434d);
      rimMaterial.roughness = 0.3;
    }
  };

  return {
    root,
    studioArchitectureGroup,
    turntableGroup,
    rimGroup,
    rotorGroup,
    caliperGroup,
    suspensionGroup,
    suspensionSpringMesh,
    gearboxGroup,
    sunGear,
    planetGears,
    ringGear,
    laserRigGroup,
    laserScanRing,
    laserBeams,
    caliperMaterial,
    springMaterial,
    rimMaterial,
    applyFinish,
    applyRimStyle,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
