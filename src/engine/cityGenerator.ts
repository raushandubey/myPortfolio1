import * as THREE from "three";
import {
  createSkyscraperFacadePBR,
  createStorefrontStripTex,
  createWetAsphaltPBR,
  type TowerStyle,
} from "./pbrMaterials";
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

  ctx.fillStyle = "#04070e";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);

  ctx.fillStyle = accent;
  ctx.font = "900 48px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(title, c.width / 2, 92);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "700 22px monospace";
  ctx.fillText(subtitle, c.width / 2, 140);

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

const CAR_PALETTE = [
  0x94a3b8, // Metallic Silver
  0x0f172a, // Obsidian Black
  0x1e3a8a, // Midnight Sapphire
  0x7f1d1d, // Deep Burgundy
  0x334155, // Gunmetal
  0xd97706, // Bengaluru Cab Amber
  0xe2e8f0, // Pearl White
];

/**
 * Builds a photorealistic open-world Bengaluru metropolis featuring 3 distinct Sobel-normal-mapped
 * skyscraper facade styles, lit avenue retail storefronts, rain-puddled asphalt roads,
 * cable-stayed concrete-pier bridges, intersection traffic signals, multi-color fleet cars with beam pools, and rain.
 */
export function buildExpandedBengaluruCity(scene: THREE.Scene): CityWorldAssets {
  const disposables: { dispose: () => void }[] = [];
  const anchors: WebAnchor[] = [];
  const buildings: BuildingBox[] = [];

  // 1. Photorealistic Wet Asphalt with Rain Puddles & Normal Map
  const roadPBR = createWetAsphaltPBR();
  disposables.push(roadPBR);

  const roadMat = new THREE.MeshPhysicalMaterial({
    map: roadPBR.map,
    roughnessMap: roadPBR.roughnessMap,
    normalMap: roadPBR.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.9,
    metalness: 0.14,
    clearcoat: 0.32,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.75,
  });
  const sidewalkMat = new THREE.MeshStandardMaterial({
    color: 0x0d121c,
    roughness: 0.65,
    metalness: 0.2,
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

  // 2. Cable-Stayed Steel & Concrete Pier Suspension Bridges
  const bridgeSteelMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a2232,
    metalness: 0.85,
    roughness: 0.35,
    clearcoat: 0.45,
  });
  const cableSteelMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.92,
    roughness: 0.2,
  });
  const bridgeDeckGeo = new THREE.BoxGeometry(46, 1.5, 14.5);
  const barrierGeo = new THREE.BoxGeometry(46, 1.1, 0.6);
  const pylonGeo = new THREE.BoxGeometry(1.8, 36, 1.8);
  const pierGeo = new THREE.BoxGeometry(2.8, 12, 5.2);
  const crossBeamGeo = new THREE.BoxGeometry(1.6, 1.6, 14);
  const stayCableGeo = new THREE.CylinderGeometry(0.075, 0.075, 1, 6);
  disposables.push(
    bridgeSteelMat,
    cableSteelMat,
    bridgeDeckGeo,
    barrierGeo,
    pylonGeo,
    pierGeo,
    crossBeamGeo,
    stayCableGeo
  );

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
      // Submerged concrete pier columns
      const pier = new THREE.Mesh(pierGeo, bridgeSteelMat);
      pier.position.set(px, 2, bz);
      scene.add(pier);

      [-6.8, 6.8].forEach((pzOffset) => {
        const pylon = new THREE.Mesh(pylonGeo, bridgeSteelMat);
        pylon.position.set(px, 18, bz + pzOffset);
        pylon.castShadow = true;
        scene.add(pylon);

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

  // 3. Elevated Metro Viaduct + Sky-Train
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

  // 4. Three Architectural Skyscraper Material Styles (Cobalt Curtain-Wall, Bronze Corporate, Obsidian Granite)
  const styles: TowerStyle[] = ["cobalt-glass", "bronze-steel", "obsidian-granite"];
  const styleSets = styles.map((st) => {
    const pbr = createSkyscraperFacadePBR(st);
    disposables.push(pbr);
    const mat = new THREE.MeshPhysicalMaterial({
      color: st === "bronze-steel" ? 0xe7dfd5 : 0xcbd5e1,
      map: pbr.map,
      roughnessMap: pbr.roughnessMap,
      normalMap: pbr.normalMap,
      normalScale: new THREE.Vector2(1.1, 1.1),
      emissiveMap: pbr.emissiveMap,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.72,
      roughness: 0.55,
      metalness: st === "obsidian-granite" ? 0.55 : 0.75,
      clearcoat: st === "obsidian-granite" ? 0.65 : 1.0,
      clearcoatRoughness: 0.08,
      envMapIntensity: 2.25,
    });
    disposables.push(mat);
    return mat;
  });

  const storefrontTex = createStorefrontStripTex();
  const storefrontMat = new THREE.MeshStandardMaterial({
    map: storefrontTex.map,
    emissiveMap: storefrontTex.emissiveMap,
    emissive: new THREE.Color(0xfff1db),
    emissiveIntensity: 0.85,
    roughness: 0.35,
    metalness: 0.3,
  });
  disposables.push(storefrontTex.map, storefrontTex.emissiveMap, storefrontMat);

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const spireGeo = new THREE.CylinderGeometry(0.1, 0.25, 1, 6);
  const spireMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });
  const hvacMat = new THREE.MeshStandardMaterial({ color: 0x262d3a, roughness: 0.72 });
  const helipadGeo = new THREE.CylinderGeometry(3.4, 3.4, 0.3, 20);
  const helipadMat = new THREE.MeshBasicMaterial({ color: 0xd97706 });
  const beaconGeo = new THREE.SphereGeometry(0.32, 8, 8);
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  disposables.push(boxGeo, spireGeo, spireMat, hvacMat, helipadGeo, helipadMat, beaconGeo, beaconMat);

  interface TowerPlacement {
    x: number;
    z: number;
    w: number;
    d: number;
    h: number;
    crownH: number;
    spireH: number;
    hasPad: boolean;
    styleIdx: number;
  }

  const buckets: TowerPlacement[][] = [[], [], []];
  const allTowers: TowerPlacement[] = [];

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
      const styleIdx = (xi + zi) % 3;

      const tp = { x: xPos, z: zPos, w, d, h, crownH, spireH, hasPad, styleIdx };
      buckets[styleIdx].push(tp);
      allTowers.push(tp);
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

  const dummy = new THREE.Object3D();
  buckets.forEach((list, sIdx) => {
    if (!list.length) return;
    const bases = new THREE.InstancedMesh(boxGeo, styleSets[sIdx], list.length);
    const crowns = new THREE.InstancedMesh(boxGeo, styleSets[sIdx], list.length);
    bases.castShadow = true;
    bases.receiveShadow = true;
    crowns.castShadow = true;
    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      dummy.position.set(t.x, t.h / 2, t.z);
      dummy.scale.set(t.w, t.h, t.d);
      dummy.updateMatrix();
      bases.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, t.h + t.crownH / 2 - 0.4, t.z);
      dummy.scale.set(t.w * 0.66, t.crownH, t.d * 0.66);
      dummy.updateMatrix();
      crowns.setMatrixAt(i, dummy.matrix);
    }
    bases.instanceMatrix.needsUpdate = true;
    crowns.instanceMatrix.needsUpdate = true;
    scene.add(bases, crowns);
  });

  // Lit Street-Level Storefront Podiums, Mechanical HVACs, Spires & Beacons
  const totalCount = allTowers.length;
  const podiums = new THREE.InstancedMesh(boxGeo, storefrontMat, totalCount);
  const hvacs = new THREE.InstancedMesh(boxGeo, hvacMat, totalCount);
  const spires = new THREE.InstancedMesh(spireGeo, spireMat, totalCount);
  const beacons = new THREE.InstancedMesh(beaconGeo, beaconMat, totalCount);
  const helipads = new THREE.InstancedMesh(helipadGeo, helipadMat, Math.max(1, Math.ceil(totalCount / 6)));

  let padIdx = 0;
  for (let i = 0; i < totalCount; i++) {
    const t = allTowers[i];
    dummy.position.set(t.x, 3.0, t.z);
    dummy.scale.set(t.w * 1.05, 5.8, t.d * 1.05);
    dummy.updateMatrix();
    podiums.setMatrixAt(i, dummy.matrix);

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
  hvacs.instanceMatrix.needsUpdate = true;
  spires.instanceMatrix.needsUpdate = true;
  beacons.instanceMatrix.needsUpdate = true;
  helipads.instanceMatrix.needsUpdate = true;
  scene.add(podiums, hvacs, spires, beacons, helipads);

  // 5. Realistic Steel Streetlight Poles + Traffic Signal Gantries (No Low-Poly Trees!)
  const lampCount = 120;
  const poleGeo = new THREE.CylinderGeometry(0.1, 0.14, 5.6, 6);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.3 });
  const bulbGeo = new THREE.BoxGeometry(0.85, 0.14, 0.35);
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

    dummy.position.set(poleX + side * 0.7, 6.6, z);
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
      dummy.position.set(x, 6.0, az + 5.1);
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

  // Intersection Overhead Traffic Signal Bars
  const gantryGeo = new THREE.BoxGeometry(13.5, 0.3, 0.3);
  const gantryMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.35 });
  const sigGreenMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  const sigRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const sigLightGeo = new THREE.SphereGeometry(0.22, 8, 8);
  AVENUES_Z.forEach((az, idx) => {
    [-16.5, 16.5].forEach((rx) => {
      const g = new THREE.Mesh(gantryGeo, gantryMat);
      g.position.set(rx, 6.8, az + 6);
      const s = new THREE.Mesh(sigLightGeo, idx % 2 === 0 ? sigGreenMat : sigRedMat);
      s.position.set(rx + (rx > 0 ? 1.5 : -1.5), 6.5, az + 6);
      scene.add(g, s);
    });
  });
  disposables.push(gantryGeo, gantryMat, sigGreenMat, sigRedMat, sigLightGeo);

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

  // 7. Multi-Color Fleet Cars with Window Cabs, Headlights, Taillights & Ground Beam Cones!
  const carCount = 150;
  const carBodyGeo = new THREE.BoxGeometry(1.3, 0.45, 3.1);
  const carCabGeo = new THREE.BoxGeometry(1.08, 0.36, 1.55);
  const carBodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.84,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const carCabMat = new THREE.MeshPhysicalMaterial({ color: 0x05080f, roughness: 0.05, metalness: 0.92 });
  const lightBulbGeo = new THREE.BoxGeometry(0.95, 0.16, 0.16);
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const beamGroundGeo = new THREE.PlaneGeometry(1.5, 4.2);
  beamGroundGeo.rotateX(-Math.PI / 2);
  const beamGroundMat = new THREE.MeshBasicMaterial({
    color: 0xfef3c7,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
  });

  const cars = new THREE.InstancedMesh(carBodyGeo, carBodyMat, carCount);
  const cabs = new THREE.InstancedMesh(carCabGeo, carCabMat, carCount);
  const headlights = new THREE.InstancedMesh(lightBulbGeo, headMat, carCount);
  const taillights = new THREE.InstancedMesh(lightBulbGeo, tailMat, carCount);
  const beamPools = new THREE.InstancedMesh(beamGroundGeo, beamGroundMat, carCount);

  const col = new THREE.Color();
  for (let i = 0; i < carCount; i++) {
    col.setHex(CAR_PALETTE[i % CAR_PALETTE.length]);
    cars.setColorAt(i, col);
  }
  if (cars.instanceColor) cars.instanceColor.needsUpdate = true;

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
  scene.add(cars, cabs, headlights, taillights, beamPools);
  disposables.push(
    carBodyGeo,
    carCabGeo,
    carBodyMat,
    carCabMat,
    lightBulbGeo,
    headMat,
    tailMat,
    beamGroundGeo,
    beamGroundMat
  );

  // 8. Aerial Police Helicopter Searchlights
  const chopperCount = 6;
  const chopperGeo = new THREE.BoxGeometry(2.4, 0.9, 4.2);
  const chopperMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.3 });
  const choppers = new THREE.InstancedMesh(chopperGeo, chopperMat, chopperCount);
  const beamConeGeo = new THREE.ConeGeometry(8.5, 44, 16, 1, true);
  const beamConeMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.04,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const searchBeams = new THREE.InstancedMesh(beamConeGeo, beamConeMat, chopperCount);
  scene.add(choppers, searchBeams);
  disposables.push(chopperGeo, chopperMat, beamConeGeo, beamConeMat);

  // 9. Atmospheric Rain Streaks
  const rainCount = 650;
  const rainArr = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainArr[i * 3] = (Math.random() - 0.5) * 140;
    rainArr[i * 3 + 1] = Math.random() * 75;
    rainArr[i * 3 + 2] = (Math.random() - 0.5) * 140;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute("position", new THREE.BufferAttribute(rainArr, 3));
  const rainMat = new THREE.PointsMaterial({ color: 0xcbd5e1, size: 0.2, transparent: true, opacity: 0.32 });
  const rainPoints = new THREE.Points(rainGeo, rainMat);
  rainPoints.frustumCulled = false;
  scene.add(rainPoints);
  disposables.push(rainGeo, rainMat);

  let trainZ = 80;

  const updateDynamicTraffic = (dt: number, elapsed: number, camPos: THREE.Vector3) => {
    trainZ -= 26 * dt;
    if (trainZ < -360) trainZ = 95;
    metroGroup.position.z = trainZ;

    beaconMat.color.setHex(Math.sin(elapsed * 4.5) > 0 ? 0xf43f5e : 0x450a0a);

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

        dummy.position.set(v.laneCoord, v.y - 0.04, v.pos + v.dir * 1.56);
        dummy.updateMatrix();
        headlights.setMatrixAt(i, dummy.matrix);

        dummy.position.set(v.laneCoord, v.y - 0.04, v.pos - v.dir * 1.56);
        dummy.updateMatrix();
        taillights.setMatrixAt(i, dummy.matrix);

        dummy.position.set(v.laneCoord, 1.5, v.pos + v.dir * 3.6);
        dummy.updateMatrix();
        beamPools.setMatrixAt(i, dummy.matrix);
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

        dummy.position.set(v.pos + v.dir * 1.56, v.y - 0.04, v.laneCoord);
        dummy.updateMatrix();
        headlights.setMatrixAt(i, dummy.matrix);

        dummy.position.set(v.pos - v.dir * 1.56, v.y - 0.04, v.laneCoord);
        dummy.updateMatrix();
        taillights.setMatrixAt(i, dummy.matrix);

        dummy.position.set(v.pos + v.dir * 3.6, 0.88, v.laneCoord);
        dummy.updateMatrix();
        beamPools.setMatrixAt(i, dummy.matrix);
      }
    }
    cars.instanceMatrix.needsUpdate = true;
    cabs.instanceMatrix.needsUpdate = true;
    headlights.instanceMatrix.needsUpdate = true;
    taillights.instanceMatrix.needsUpdate = true;
    beamPools.instanceMatrix.needsUpdate = true;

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
