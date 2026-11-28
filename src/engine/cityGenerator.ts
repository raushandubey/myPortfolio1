import * as THREE from "three";
import { createRealisticSkyscraperPBR, createWetAsphaltPBR } from "./pbrMaterials";
import type { BuildingBox, WebAnchor } from "./swingPhysics";

export interface MovingVehicle {
  axis: "x" | "z";
  laneCoord: number;
  pos: number;
  dir: number;
  speed: number;
  y: number;
}

export interface NeonBillboardSpec {
  title: string;
  subtitle: string;
  accent: string;
  pos: [number, number, number];
  rotY: number;
}

export interface CityWorldAssets {
  anchors: WebAnchor[];
  buildings: BuildingBox[];
  updateDynamicTraffic: (dt: number, elapsed: number, camPos: THREE.Vector3) => void;
  dispose: () => void;
}

function createBillboardTexture(title: string, subtitle: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#030712";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);

  ctx.fillStyle = accent;
  ctx.font = "900 54px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(title, c.width / 2, 92);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "700 24px monospace";
  ctx.fillText(subtitle, c.width / 2, 142);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const AVENUES_Z = [50, -15, -80, -145, -210, -275, -340];

const BILLBOARD_SPECS: NeonBillboardSpec[] = [
  { title: "ZNOW · <10M", subtitle: "AUTONOMOUS COFFEE PODS · BENGALURU", accent: "#f59e0b", pos: [-26, 38, -76], rotY: 0.45 },
  { title: "LOCALKART", subtitle: "0% COMMISSION KIRANA MESH", accent: "#10b981", pos: [26, 42, -138], rotY: -0.45 },
  { title: "TRAPIGO OPS", subtitle: "-30% API LATENCY · REDIS/LARAVEL", accent: "#38bdf8", pos: [-26, 36, -18], rotY: 0.42 },
  { title: "VIZVA · 50+", subtitle: "ENTERPRISE ARCHITECTURE AUDIT", accent: "#a855f7", pos: [26, 39, -198], rotY: -0.42 },
  { title: "SYMBIOTE LABS", subtitle: "OSCORP · COLD-LAG BIO SECTOR", accent: "#f43f5e", pos: [-26, 44, -272], rotY: 0.44 },
];

/**
 * Generates a photorealistic multi-avenue Bengaluru metropolis with PBR rain-puddle asphalt,
 * cable-stayed steel suspension bridges, curved streetlamps, glass curtain-wall skyscrapers,
 * dual-body cars with headlights/taillights, metro train, and rain.
 */
export function buildExpandedBengaluruCity(scene: THREE.Scene): CityWorldAssets {
  const disposables: { dispose: () => void }[] = [];
  const anchors: WebAnchor[] = [];
  const buildings: BuildingBox[] = [];

  // 1. Rain-Slicked PBR Asphalt Roads & Sidewalk Curbs
  const roadPBR = createWetAsphaltPBR();
  disposables.push(roadPBR);

  const roadMat = new THREE.MeshPhysicalMaterial({
    map: roadPBR.map,
    roughnessMap: roadPBR.roughnessMap,
    bumpMap: roadPBR.bumpMap,
    bumpScale: 0.08,
    roughness: 0.85,
    metalness: 0.15,
    clearcoat: 0.35,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.5,
  });
  const sidewalkMat = new THREE.MeshStandardMaterial({
    color: 0x0e131d,
    roughness: 0.55,
    metalness: 0.25,
  });

  const sideDeckGeo = new THREE.BoxGeometry(235, 0.8, 620);
  const leftDeck = new THREE.Mesh(sideDeckGeo, sidewalkMat);
  leftDeck.position.set(-130, 0.3, -155);
  leftDeck.receiveShadow = true;
  const rightDeck = new THREE.Mesh(sideDeckGeo, sidewalkMat);
  rightDeck.position.set(130, 0.3, -155);
  rightDeck.receiveShadow = true;
  scene.add(leftDeck, rightDeck);

  const roadGeo = new THREE.BoxGeometry(12.8, 1.48, 620);
  const roadLeft = new THREE.Mesh(roadGeo, roadMat);
  roadLeft.position.set(-16.5, 0.74, -155);
  roadLeft.receiveShadow = true;
  const roadRight = new THREE.Mesh(roadGeo, roadMat);
  roadRight.position.set(16.5, 0.74, -155);
  roadRight.receiveShadow = true;
  scene.add(roadLeft, roadRight);

  const crossGeo = new THREE.BoxGeometry(440, 0.92, 13.2);
  AVENUES_Z.forEach((az) => {
    const cr = new THREE.Mesh(crossGeo, roadMat);
    cr.position.set(0, 0.38, az);
    cr.receiveShadow = true;
    scene.add(cr);
  });
  disposables.push(roadMat, sidewalkMat, sideDeckGeo, roadGeo, crossGeo);

  // 2. Real Steel Cable-Stayed Suspension Bridges (Twin A-Frame Pylons + Diagonal Stay Cables!)
  const bridgeSteelMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    metalness: 0.85,
    roughness: 0.32,
    clearcoat: 0.6,
  });
  const cableSteelMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.35,
    metalness: 0.9,
    roughness: 0.2,
  });
  const bridgeDeckGeo = new THREE.BoxGeometry(46, 1.5, 14.5);
  const barrierGeo = new THREE.BoxGeometry(46, 1.1, 0.6);
  const pylonGeo = new THREE.BoxGeometry(1.8, 36, 1.8);
  const crossBeamGeo = new THREE.BoxGeometry(1.6, 1.6, 14);
  const stayCableGeo = new THREE.CylinderGeometry(0.08, 0.08, 1, 6);
  disposables.push(bridgeSteelMat, cableSteelMat, bridgeDeckGeo, barrierGeo, pylonGeo, crossBeamGeo, stayCableGeo);

  const _up = new THREE.Vector3(0, 1, 0);
  const _cStart = new THREE.Vector3();
  const _cEnd = new THREE.Vector3();
  const _cDir = new THREE.Vector3();

  [-52, -175, -295].forEach((bz) => {
    const deck = new THREE.Mesh(bridgeDeckGeo, roadMat);
    deck.position.set(0, 6.2, bz);
    deck.receiveShadow = true;
    deck.castShadow = true;
    const barF = new THREE.Mesh(barrierGeo, bridgeSteelMat);
    barF.position.set(0, 7.2, bz + 7);
    const barB = new THREE.Mesh(barrierGeo, bridgeSteelMat);
    barB.position.set(0, 7.2, bz - 7);
    scene.add(deck, barF, barB);

    [-11.5, 11.5].forEach((px) => {
      [-6.8, 6.8].forEach((pzOffset) => {
        const pylon = new THREE.Mesh(pylonGeo, bridgeSteelMat);
        pylon.position.set(px, 18, bz + pzOffset);
        pylon.castShadow = true;
        scene.add(pylon);

        // Diagonal stay cables anchored from top of pylon (y=34) down to bridge deck
        [-9, -5.5, 5.5, 9].forEach((spanOffset) => {
          _cStart.set(px, 34, bz + pzOffset);
          _cEnd.set(px + spanOffset, 7.1, bz + pzOffset);
          _cDir.subVectors(_cEnd, _cStart);
          const len = _cDir.length();
          const cable = new THREE.Mesh(stayCableGeo, cableSteelMat);
          cable.position.copy(_cStart).addScaledVector(_cDir, 0.5);
          cable.scale.set(1, len, 1);
          cable.quaternion.setFromUnitVectors(_up, _cDir.normalize());
          scene.add(cable);
        });
      });

      const beam = new THREE.Mesh(crossBeamGeo, bridgeSteelMat);
      beam.position.set(px, 28, bz);
      scene.add(beam);
      anchors.push({ x: px, y: 34, z: bz });
    });
  });

  // 3. Elevated Concrete Metro Viaduct + Smooth Nose Sky-Train
  const viaductGeo = new THREE.BoxGeometry(4.8, 1.8, 600);
  const viaduct = new THREE.Mesh(viaductGeo, bridgeSteelMat);
  viaduct.position.set(-46, 15.2, -155);
  scene.add(viaduct);
  disposables.push(viaductGeo);

  const metroGroup = new THREE.Group();
  const trainCarGeo = new THREE.BoxGeometry(3.3, 2.7, 11.5);
  const trainMat = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, metalness: 0.72, roughness: 0.18 });
  const trainWinMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
  const trainWinGeo = new THREE.BoxGeometry(3.4, 0.85, 8.8);
  for (let c = 0; c < 4; c++) {
    const car = new THREE.Mesh(trainCarGeo, trainMat);
    car.position.set(0, 0, c * 12.6);
    const win = new THREE.Mesh(trainWinGeo, trainWinMat);
    win.position.set(0, 0.35, c * 12.6);
    metroGroup.add(car, win);
  }
  metroGroup.position.set(-46, 17.5, 60);
  scene.add(metroGroup);
  disposables.push(trainCarGeo, trainMat, trainWinGeo, trainWinMat);

  // 4. Photorealistic PBR Curtain-Wall Skyscrapers (360+ Setback Glass Towers)
  const towerPBR = createRealisticSkyscraperPBR();
  disposables.push(towerPBR);

  const towerMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    map: towerPBR.map,
    roughnessMap: towerPBR.roughnessMap,
    bumpMap: towerPBR.bumpMap,
    bumpScale: 0.08,
    emissiveMap: towerPBR.emissiveMap,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.78,
    roughness: 0.42,
    metalness: 0.72,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 2.1,
  });

  const podiumMat = new THREE.MeshStandardMaterial({ color: 0x1e2533, roughness: 0.55, metalness: 0.4 });
  const spireGeo = new THREE.CylinderGeometry(0.1, 0.25, 1, 6);
  const spireMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });
  const hvacMat = new THREE.MeshStandardMaterial({ color: 0x2c3442, roughness: 0.7 });
  const helipadGeo = new THREE.CylinderGeometry(3.4, 3.4, 0.3, 20);
  const helipadMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const beaconGeo = new THREE.SphereGeometry(0.36, 8, 8);
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);

  const towerPlacements: {
    x: number;
    z: number;
    w: number;
    d: number;
    h: number;
    crownH: number;
    spireH: number;
    hasPad: boolean;
  }[] = [];

  const xBlocks = [-172, -150, -108, -88, -50, -32, 32, 50, 88, 108, 150, 172];
  for (let zi = 0; zi < 36; zi++) {
    const zPos = 96 - zi * 14.5;
    if (AVENUES_Z.some((az) => Math.abs(zPos - az) < 9.0)) continue;

    for (let xi = 0; xi < xBlocks.length; xi++) {
      const baseX = xBlocks[xi];
      const nearRail = Math.abs(baseX - -46) < 6;
      const xPos = baseX + (nearRail ? -5 : (Math.random() - 0.5) * 3.0);
      const w = 8.4 + Math.random() * 6.5;
      const d = 8.4 + Math.random() * 5.2;
      const distCenter = Math.abs(xPos);
      const h = 24 + Math.pow(Math.random(), 1.1) * (distCenter < 60 ? 70 : 52);
      const crownH = h * 0.22;
      const spireH = 4 + Math.random() * 8;
      const hasPad = xi % 4 === 0 && zi % 3 === 0;

      towerPlacements.push({ x: xPos, z: zPos, w, d, h, crownH, spireH, hasPad });
      buildings.push({
        minX: xPos - w * 0.5,
        maxX: xPos + w * 0.5,
        minZ: zPos - d * 0.5,
        maxZ: zPos + d * 0.5,
        height: h + crownH,
      });

      if (h > 25 && Math.abs(xPos) < 165) {
        anchors.push({
          x: xPos + (xPos > 0 ? -w * 0.45 : w * 0.45),
          y: h + crownH * 0.65,
          z: zPos,
        });
      }
    }
  }

  const count = towerPlacements.length;
  const podiums = new THREE.InstancedMesh(boxGeo, podiumMat, count);
  const towerBases = new THREE.InstancedMesh(boxGeo, towerMat, count);
  const towerCrowns = new THREE.InstancedMesh(boxGeo, towerMat, count);
  const hvacs = new THREE.InstancedMesh(boxGeo, hvacMat, count);
  const spires = new THREE.InstancedMesh(spireGeo, spireMat, count);
  const beacons = new THREE.InstancedMesh(beaconGeo, beaconMat, count);
  const helipads = new THREE.InstancedMesh(helipadGeo, helipadMat, Math.max(1, Math.ceil(count / 6)));
  towerBases.castShadow = true;
  towerBases.receiveShadow = true;
  towerCrowns.castShadow = true;

  const dummy = new THREE.Object3D();
  let padIdx = 0;
  for (let i = 0; i < count; i++) {
    const t = towerPlacements[i];
    // Architectural street-level granite podium base
    dummy.position.set(t.x, 3.0, t.z);
    dummy.scale.set(t.w * 1.06, 6.0, t.d * 1.06);
    dummy.updateMatrix();
    podiums.setMatrixAt(i, dummy.matrix);

    dummy.position.set(t.x, t.h / 2, t.z);
    dummy.scale.set(t.w, t.h, t.d);
    dummy.updateMatrix();
    towerBases.setMatrixAt(i, dummy.matrix);

    dummy.position.set(t.x, t.h + t.crownH / 2 - 0.4, t.z);
    dummy.scale.set(t.w * 0.66, t.crownH, t.d * 0.66);
    dummy.updateMatrix();
    towerCrowns.setMatrixAt(i, dummy.matrix);

    dummy.position.set(t.x + t.w * 0.14, t.h + t.crownH + 0.7, t.z - t.d * 0.1);
    dummy.scale.set(2.4, 1.4, 2.4);
    dummy.updateMatrix();
    hvacs.setMatrixAt(i, dummy.matrix);

    dummy.position.set(t.x, t.h + t.crownH + t.spireH / 2 - 0.4, t.z);
    dummy.scale.set(1, t.spireH, 1);
    dummy.updateMatrix();
    spires.setMatrixAt(i, dummy.matrix);

    dummy.position.set(t.x, t.h + t.crownH + t.spireH - 0.2, t.z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    beacons.setMatrixAt(i, dummy.matrix);

    if (t.hasPad && padIdx < helipads.count) {
      dummy.position.set(t.x, t.h + t.crownH - 0.1, t.z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      helipads.setMatrixAt(padIdx++, dummy.matrix);
    }
  }
  helipads.count = padIdx;
  podiums.instanceMatrix.needsUpdate = true;
  towerBases.instanceMatrix.needsUpdate = true;
  towerCrowns.instanceMatrix.needsUpdate = true;
  hvacs.instanceMatrix.needsUpdate = true;
  spires.instanceMatrix.needsUpdate = true;
  beacons.instanceMatrix.needsUpdate = true;
  helipads.instanceMatrix.needsUpdate = true;
  scene.add(podiums, towerBases, towerCrowns, hvacs, spires, beacons, helipads);
  disposables.push(towerMat, podiumMat, boxGeo, spireGeo, spireMat, hvacMat, helipadGeo, helipadMat, beaconGeo, beaconMat);

  // 5. Realistic Steel Streetlight Poles + Glowing Sodium Bulbs + Trees
  const treeCount = 72;
  const trunkGeo = new THREE.CylinderGeometry(0.2, 0.34, 3.2, 6);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3b2c1e, roughness: 0.9 });
  const leafGeo = new THREE.DodecahedronGeometry(1.7, 1);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x064030, roughness: 0.78 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const leaves = new THREE.InstancedMesh(leafGeo, leafMat, treeCount);
  let ti = 0;
  for (let i = 0; i < 36 && ti < treeCount; i++) {
    const z = 82 - i * 11.5;
    if (AVENUES_Z.some((az) => Math.abs(z - az) < 8.5)) continue;
    for (const side of [-1, 1]) {
      if (ti >= treeCount) break;
      const x = side * 23.4;
      dummy.position.set(x, 2.2, z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      trunks.setMatrixAt(ti, dummy.matrix);
      dummy.position.set(x, 4.4, z);
      dummy.updateMatrix();
      leaves.setMatrixAt(ti, dummy.matrix);
      ti++;
    }
  }
  trunks.count = ti;
  leaves.count = ti;
  trunks.instanceMatrix.needsUpdate = true;
  leaves.instanceMatrix.needsUpdate = true;
  scene.add(trunks, leaves);
  disposables.push(trunkGeo, trunkMat, leafGeo, leafMat);

  // Physical Streetlight Poles & Warm Overhang Lamps
  const lampCount = 120;
  const poleGeo = new THREE.CylinderGeometry(0.1, 0.14, 5.2, 6);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.3 });
  const bulbGeo = new THREE.BoxGeometry(0.85, 0.16, 0.38);
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffedd5 });
  const poles = new THREE.InstancedMesh(poleGeo, poleMat, lampCount);
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, lampCount);
  let li = 0;
  for (let i = 0; i < 48 && li < lampCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = 85 - Math.floor(i / 2) * 18;
    const poleX = side * 11.4;
    dummy.position.set(poleX, 3.8, z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poles.setMatrixAt(li, dummy.matrix);

    dummy.position.set(poleX + side * 0.7, 6.4, z);
    dummy.updateMatrix();
    bulbs.setMatrixAt(li, dummy.matrix);
    li++;
  }
  for (const az of AVENUES_Z) {
    for (let x = -140; x <= 140 && li < lampCount; x += 28) {
      if (Math.abs(x) < 22) continue;
      dummy.position.set(x, 3.2, az + 5.8);
      dummy.updateMatrix();
      poles.setMatrixAt(li, dummy.matrix);
      dummy.position.set(x, 5.8, az + 5.1);
      dummy.updateMatrix();
      bulbs.setMatrixAt(li, dummy.matrix);
      li++;
    }
  }
  poles.count = li;
  bulbs.count = li;
  poles.instanceMatrix.needsUpdate = true;
  bulbs.instanceMatrix.needsUpdate = true;
  scene.add(poles, bulbs);
  disposables.push(poleGeo, poleMat, bulbGeo, bulbMat);

  // 6. Corporate Neon Skyscraper Billboards
  const billGeo = new THREE.PlaneGeometry(16, 6);
  disposables.push(billGeo);
  BILLBOARD_SPECS.forEach((b) => {
    const tex = createBillboardTexture(b.title, b.subtitle, b.accent);
    const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(billGeo, mat);
    mesh.position.set(b.pos[0], b.pos[1], b.pos[2]);
    mesh.rotation.y = b.rotY;
    scene.add(mesh);
    disposables.push(tex, mat);
  });

  // 7. Realistic Dual-Tier Sedan Vehicles (Chassis + Window Cab + Glowing Headlights & Taillights)
  const carCount = 150;
  const carBodyGeo = new THREE.BoxGeometry(1.25, 0.44, 3.0);
  const carCabGeo = new THREE.BoxGeometry(1.05, 0.36, 1.5);
  const carBodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    metalness: 0.82,
    roughness: 0.18,
    clearcoat: 1.0,
  });
  const carCabMat = new THREE.MeshPhysicalMaterial({ color: 0x090d16, roughness: 0.08, metalness: 0.9 });
  const lightBulbGeo = new THREE.BoxGeometry(0.95, 0.16, 0.16);
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const cars = new THREE.InstancedMesh(carBodyGeo, carBodyMat, carCount);
  const cabs = new THREE.InstancedMesh(carCabGeo, carCabMat, carCount);
  const headlights = new THREE.InstancedMesh(lightBulbGeo, headMat, carCount);
  const taillights = new THREE.InstancedMesh(lightBulbGeo, tailMat, carCount);
  const vehicles: MovingVehicle[] = [];

  for (let i = 0; i < carCount; i++) {
    if (i < 88) {
      const laneIdx = i % 4;
      const laneX = laneIdx === 0 ? -19.2 : laneIdx === 1 ? -14.0 : laneIdx === 2 ? 14.0 : 19.2;
      const dir = laneX < 0 ? 1 : -1;
      vehicles.push({
        axis: "z",
        laneCoord: laneX,
        pos: 96 - Math.random() * 440,
        dir,
        speed: 17 + Math.random() * 14,
        y: 1.75,
      });
    } else {
      const az = AVENUES_Z[i % AVENUES_Z.length];
      const dir = i % 2 === 0 ? 1 : -1;
      vehicles.push({
        axis: "x",
        laneCoord: az + (dir > 0 ? 2.6 : -2.6),
        pos: -195 + Math.random() * 390,
        dir,
        speed: 15 + Math.random() * 12,
        y: 1.15,
      });
    }
  }
  scene.add(cars, cabs, headlights, taillights);
  disposables.push(carBodyGeo, carCabGeo, carBodyMat, carCabMat, lightBulbGeo, headMat, tailMat);

  // 8. Aerial Police Helicopter Searchlights
  const chopperCount = 6;
  const chopperGeo = new THREE.BoxGeometry(2.4, 0.9, 4.2);
  const chopperMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.3 });
  const choppers = new THREE.InstancedMesh(chopperGeo, chopperMat, chopperCount);
  const beamConeGeo = new THREE.ConeGeometry(8.5, 44, 16, 1, true);
  const beamConeMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.06,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const searchBeams = new THREE.InstancedMesh(beamConeGeo, beamConeMat, chopperCount);
  scene.add(choppers, searchBeams);
  disposables.push(chopperGeo, chopperMat, beamConeGeo, beamConeMat);

  // 9. Atmospheric Night Rain Streaks (Zero-GC Points)
  const rainCount = 650;
  const rainArr = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainArr[i * 3] = (Math.random() - 0.5) * 140;
    rainArr[i * 3 + 1] = Math.random() * 75;
    rainArr[i * 3 + 2] = (Math.random() - 0.5) * 140;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute("position", new THREE.BufferAttribute(rainArr, 3));
  const rainMat = new THREE.PointsMaterial({ color: 0xcbd5e1, size: 0.22, transparent: true, opacity: 0.35 });
  const rainPoints = new THREE.Points(rainGeo, rainMat);
  rainPoints.frustumCulled = false;
  scene.add(rainPoints);
  disposables.push(rainGeo, rainMat);

  let trainZ = 80;

  const updateDynamicTraffic = (dt: number, elapsed: number, camPos: THREE.Vector3) => {
    trainZ -= 26 * dt;
    if (trainZ < -360) trainZ = 95;
    metroGroup.position.z = trainZ;

    beaconMat.color.setHex(Math.sin(elapsed * 4.5) > 0 ? 0xf43f5e : 0x52121a);

    for (let i = 0; i < vehicles.length; i++) {
      const v = vehicles[i];
      v.pos += v.dir * v.speed * dt;
      if (v.axis === "z") {
        if (v.pos > 110) v.pos = -350;
        if (v.pos < -350) v.pos = 110;
        const rotY = v.dir > 0 ? 0 : Math.PI;
        dummy.position.set(v.laneCoord, v.y, v.pos);
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        cars.setMatrixAt(i, dummy.matrix);

        dummy.position.set(v.laneCoord, v.y + 0.36, v.pos - v.dir * 0.15);
        dummy.updateMatrix();
        cabs.setMatrixAt(i, dummy.matrix);

        dummy.position.set(v.laneCoord, v.y - 0.04, v.pos + v.dir * 1.52);
        dummy.updateMatrix();
        headlights.setMatrixAt(i, dummy.matrix);

        dummy.position.set(v.laneCoord, v.y - 0.04, v.pos - v.dir * 1.52);
        dummy.updateMatrix();
        taillights.setMatrixAt(i, dummy.matrix);
      } else {
        if (v.pos > 205) v.pos = -205;
        if (v.pos < -205) v.pos = 205;
        const rotY = Math.PI / 2;
        dummy.position.set(v.pos, v.y, v.laneCoord);
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        cars.setMatrixAt(i, dummy.matrix);

        dummy.position.set(v.pos - v.dir * 0.15, v.y + 0.36, v.laneCoord);
        dummy.updateMatrix();
        cabs.setMatrixAt(i, dummy.matrix);

        dummy.position.set(v.pos + v.dir * 1.52, v.y - 0.04, v.laneCoord);
        dummy.updateMatrix();
        headlights.setMatrixAt(i, dummy.matrix);

        dummy.position.set(v.pos - v.dir * 1.52, v.y - 0.04, v.laneCoord);
        dummy.updateMatrix();
        taillights.setMatrixAt(i, dummy.matrix);
      }
    }
    cars.instanceMatrix.needsUpdate = true;
    cabs.instanceMatrix.needsUpdate = true;
    headlights.instanceMatrix.needsUpdate = true;
    taillights.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < chopperCount; i++) {
      const a = elapsed * (0.2 + i * 0.04) + i * 1.1;
      const cx = Math.cos(a) * (48 + (i % 3) * 28);
      const cz = -40 - i * 48 + Math.sin(a * 0.8) * 35;
      const cy = 62 + (i % 2) * 14;
      dummy.position.set(cx, cy, cz);
      dummy.rotation.set(0, -a, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      choppers.setMatrixAt(i, dummy.matrix);

      dummy.position.set(cx, cy - 22, cz);
      dummy.rotation.set(Math.sin(elapsed + i) * 0.12, -a, Math.cos(elapsed + i) * 0.12);
      dummy.updateMatrix();
      searchBeams.setMatrixAt(i, dummy.matrix);
    }
    choppers.instanceMatrix.needsUpdate = true;
    searchBeams.instanceMatrix.needsUpdate = true;

    rainPoints.position.set(camPos.x, 0, camPos.z);
    for (let i = 0; i < rainCount; i++) {
      rainArr[i * 3 + 1] -= 44 * dt;
      if (rainArr[i * 3 + 1] < 0) rainArr[i * 3 + 1] = 68;
    }
    rainGeo.attributes.position.needsUpdate = true;
  };

  return {
    anchors,
    buildings,
    updateDynamicTraffic,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
