import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import type { CityGlbPack } from "./glbAssets";
import {
  createSkyscraperFacadePBR,
  createStorefrontStripTex,
  createWetAsphaltOverlay,
  loadPhotographedPBR,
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
  upgradeCityWithRealGlbs: (pack: CityGlbPack) => void;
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

/**
 * Builds an aerodynamic extruded fastback sports-coupe body oriented along +Z forward.
 */
function createSculptedCoupeGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  // Side profile (x = length Z, y = height Y)
  shape.moveTo(-1.82, 0.14);
  shape.lineTo(1.86, 0.12);
  shape.lineTo(1.9, 0.44); // front splitter & nose
  shape.lineTo(1.05, 0.62); // sloping sculpted hood
  shape.lineTo(0.28, 1.04); // raked supercar windshield
  shape.lineTo(-0.78, 1.04); // fastback roofline
  shape.lineTo(-1.66, 0.68); // rear deck
  shape.lineTo(-1.84, 0.78); // ducktail spoiler lip
  shape.lineTo(-1.86, 0.46);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.56,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.07,
    bevelSegments: 2,
  });
  geo.center();
  // Rotate so length aligns along Z (+Z forward) and width along X
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds an arched curved Royal Palm frond blade.
 */
function createPalmFrondGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.45, 0.18, 2.5, -0.45);
  shape.quadraticCurveTo(0.55, -0.04, 0, -0.08);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.35,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -0.175);
  geo.computeVertexNormals();
  return geo;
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
  0xdbeafe, // Pearl Metallic White
  0x0f172a, // Obsidian Midnight
  0x1d4ed8, // Sapphire GT Blue
  0x991b1b, // Crimson Rosso
  0x64748b, // Titanium Silver
  0xd97706, // Vice Amber Gold
  0x047857, // British Racing Emerald
];

/**
 * Builds a GTA-6 caliber open-world waterfront metropolis featuring real planar wet-asphalt Reflector puddles,
 * photographed CC0 Poly Haven asphalt/concrete/granite maps, multi-tier stepped glass skyscrapers with canopies
 * and corner pilasters, sculpted extruded fastback cars with wheels & headlight beams, and Royal Palm boulevards.
 */
export function buildExpandedBengaluruCity(scene: THREE.Scene): CityWorldAssets {
  const disposables: { dispose: () => void }[] = [];
  const anchors: WebAnchor[] = [];
  const buildings: BuildingBox[] = [];

  // 1. Real-Time Planar Reflector + CC0 Photographed Asphalt Puddles + Tiled Granite Sidewalks
  const asphaltReal = loadPhotographedPBR("asphalt", 2, 26);
  const concreteReal = loadPhotographedPBR("concrete", 2, 6);
  const paveReal = loadPhotographedPBR("pave", 14, 140);
  const puddleOverlay = createWetAsphaltOverlay();
  disposables.push(asphaltReal, concreteReal, paveReal, puddleOverlay);

  const mirrorW = Math.min(typeof window !== "undefined" ? window.innerWidth : 800, 768);
  const mirrorH = Math.min(typeof window !== "undefined" ? window.innerHeight : 600, 768);
  const roadReflectorGeo = new THREE.PlaneGeometry(49, 620);
  const roadReflector = new Reflector(roadReflectorGeo, {
    clipBias: 0.003,
    textureWidth: mirrorW,
    textureHeight: mirrorH,
    color: 0x202938,
  });
  roadReflector.rotation.x = -Math.PI / 2;
  roadReflector.position.set(0, 1.44, -155);
  scene.add(roadReflector);

  // Crisp photographed dark wet asphalt revealing planar mirror reflections ONLY inside puddles
  const wetAsphaltMat = new THREE.MeshPhysicalMaterial({
    color: 0x525a66,
    map: asphaltReal.map,
    normalMap: asphaltReal.normalMap,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughnessMap: puddleOverlay.roughnessMap,
    alphaMap: puddleOverlay.alphaMap,
    transparent: true,
    roughness: 0.54,
    metalness: 0.1,
    clearcoat: 0.35,
    clearcoatRoughness: 0.18,
    envMapIntensity: 0.85,
  });

  const roadStripMat = new THREE.MeshStandardMaterial({
    map: puddleOverlay.markingMap,
    alphaMap: puddleOverlay.alphaMap,
    transparent: true,
    opacity: 0.52,
    roughness: 0.55,
    metalness: 0.05,
  });

  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: paveReal.map,
    normalMap: paveReal.normalMap,
    normalScale: new THREE.Vector2(1.1, 1.1),
    roughnessMap: paveReal.roughnessMap,
    roughness: 0.78,
    metalness: 0.08,
    color: 0x9ca3af,
  });

  const concreteMat = new THREE.MeshStandardMaterial({
    map: concreteReal.map,
    normalMap: concreteReal.normalMap,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughnessMap: concreteReal.roughnessMap,
    roughness: 0.72,
    metalness: 0.18,
    color: 0x64748b,
  });

  const sideDeckGeo = new THREE.BoxGeometry(224, 1.54, 620);
  const leftDeck = new THREE.Mesh(sideDeckGeo, sidewalkMat);
  leftDeck.position.set(-135.8, 0.77, -155);
  leftDeck.receiveShadow = true;
  const rightDeck = new THREE.Mesh(sideDeckGeo, sidewalkMat);
  rightDeck.position.set(135.8, 0.77, -155);
  rightDeck.receiveShadow = true;
  scene.add(leftDeck, rightDeck);

  // Raised beveled curbstones separating driving avenue [-23.8 .. +23.8] from pedestrian promenades
  const curbGeo = new THREE.BoxGeometry(0.45, 0.28, 620);
  const curbL = new THREE.Mesh(curbGeo, concreteMat);
  curbL.position.set(-23.8, 1.56, -155);
  const curbR = new THREE.Mesh(curbGeo, concreteMat);
  curbR.position.set(23.8, 1.56, -155);
  scene.add(curbL, curbR);

  const roadSurfaceGeo = new THREE.PlaneGeometry(23.8, 620);
  const roadLeft = new THREE.Mesh(roadSurfaceGeo, wetAsphaltMat);
  roadLeft.rotation.x = -Math.PI / 2;
  roadLeft.position.set(-11.9, 1.47, -155);
  roadLeft.receiveShadow = true;
  const roadRight = new THREE.Mesh(roadSurfaceGeo, wetAsphaltMat);
  roadRight.rotation.x = -Math.PI / 2;
  roadRight.position.set(11.9, 1.47, -155);
  roadRight.receiveShadow = true;

  const stripLeft = new THREE.Mesh(roadSurfaceGeo, roadStripMat);
  stripLeft.rotation.x = -Math.PI / 2;
  stripLeft.position.set(-11.9, 1.478, -155);
  const stripRight = new THREE.Mesh(roadSurfaceGeo, roadStripMat);
  stripRight.rotation.x = -Math.PI / 2;
  stripRight.position.set(11.9, 1.478, -155);

  const medianGeo = new THREE.BoxGeometry(2.2, 0.44, 620);
  const centerMedian = new THREE.Mesh(medianGeo, sidewalkMat);
  centerMedian.position.set(0, 1.55, -155);
  centerMedian.receiveShadow = true;
  scene.add(roadLeft, roadRight, stripLeft, stripRight, centerMedian);

  const crossRoadMat = new THREE.MeshPhysicalMaterial({
    map: asphaltReal.map,
    normalMap: asphaltReal.normalMap,
    normalScale: new THREE.Vector2(1.1, 1.1),
    roughnessMap: asphaltReal.roughnessMap,
    roughness: 0.45,
    metalness: 0.1,
    clearcoat: 0.55,
  });
  const crossGeo = new THREE.BoxGeometry(440, 0.92, 13.6);
  AVENUES_Z.forEach((az) => {
    const cr = new THREE.Mesh(crossGeo, crossRoadMat);
    cr.position.set(0, 1.0, az);
    cr.receiveShadow = true;
    scene.add(cr);
  });

  disposables.push(
    roadReflectorGeo,
    roadReflector,
    wetAsphaltMat,
    roadStripMat,
    sidewalkMat,
    concreteMat,
    crossRoadMat,
    sideDeckGeo,
    curbGeo,
    roadSurfaceGeo,
    medianGeo,
    crossGeo
  );

  // 2. Cable-Stayed Concrete & Architectural Steel Suspension Bridges
  const bridgeSteelMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    metalness: 0.85,
    roughness: 0.32,
    clearcoat: 0.5,
  });
  const cableSteelMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.94,
    roughness: 0.16,
  });
  const bridgeDeckMat = new THREE.MeshPhysicalMaterial({
    map: asphaltReal.map,
    normalMap: asphaltReal.normalMap,
    normalScale: new THREE.Vector2(1.1, 1.1),
    roughnessMap: asphaltReal.roughnessMap,
    roughness: 0.65,
    metalness: 0.08,
    clearcoat: 0.18,
    clearcoatRoughness: 0.25,
    envMapIntensity: 0.65,
    color: 0x475569,
  });
  const bridgeDeckGeo = new THREE.BoxGeometry(47, 1.5, 14.5);
  const barrierGeo = new THREE.BoxGeometry(47, 1.0, 0.55);
  const pylonGeo = new THREE.BoxGeometry(1.9, 36, 1.9);
  const pierGeo = new THREE.BoxGeometry(2.8, 12, 5.2);
  const crossBeamGeo = new THREE.BoxGeometry(1.6, 1.6, 14);
  const stayCableGeo = new THREE.CylinderGeometry(0.075, 0.075, 1, 6);
  disposables.push(
    bridgeSteelMat,
    cableSteelMat,
    bridgeDeckMat,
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
    const deck = new THREE.Mesh(bridgeDeckGeo, bridgeDeckMat);
    deck.position.set(0, 6.2, bz);
    deck.receiveShadow = true;
    deck.castShadow = true;
    const barF = new THREE.Mesh(barrierGeo, concreteMat);
    barF.position.set(0, 7.2, bz + 7);
    const barB = new THREE.Mesh(barrierGeo, concreteMat);
    barB.position.set(0, 7.2, bz - 7);
    scene.add(deck, barF, barB);
    buildings.push({ minX: -23.5, maxX: 23.5, minZ: bz - 7.25, maxZ: bz + 7.25, height: 7.0 });

    [-15.5, 15.5].forEach((px) => {
      const pier = new THREE.Mesh(pierGeo, concreteMat);
      pier.position.set(px, 2, bz);
      scene.add(pier);

      [-6.8, 6.8].forEach((pzOffset) => {
        const pylon = new THREE.Mesh(pylonGeo, concreteMat);
        pylon.position.set(px, 18, bz + pzOffset);
        pylon.castShadow = true;
        scene.add(pylon);

        [-7.5, -4, 4, 7.5].forEach((spanOffset) => {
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

      const beam = new THREE.Mesh(crossBeamGeo, concreteMat);
      beam.position.set(px, 28, bz);
      scene.add(beam);
      anchors.push({ x: px, y: 34, z: bz });
    });
  });

  // 3. Elevated Metro Viaduct + Sky-Train
  const viaductGeo = new THREE.BoxGeometry(4.8, 1.8, 600);
  const viaduct = new THREE.Mesh(viaductGeo, concreteMat);
  viaduct.position.set(-46, 15.2, -155);
  scene.add(viaduct);
  disposables.push(viaductGeo);

  const metroGroup = new THREE.Group();
  const trainCarGeo = new THREE.BoxGeometry(3.3, 2.7, 11.5);
  const trainMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.78,
    roughness: 0.16,
    clearcoat: 0.9,
  });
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

  // 4. Multi-Tier Architectural Skyscrapers (Curtain-Wall Glass, Corner Stone Pilasters, Lobby Canopies & Crowns)
  const styles: TowerStyle[] = ["cobalt-glass", "bronze-steel", "obsidian-granite"];
  const styleSets = styles.map((st) => {
    const pbr = createSkyscraperFacadePBR(st);
    disposables.push(pbr);
    const mat = new THREE.MeshPhysicalMaterial({
      color: st === "bronze-steel" ? 0xd6cdc4 : 0x94a3b8,
      map: pbr.map,
      roughnessMap: pbr.roughnessMap,
      normalMap: pbr.normalMap,
      normalScale: new THREE.Vector2(1.3, 1.3),
      emissiveMap: pbr.emissiveMap,
      emissive: new THREE.Color(0xfff4e0),
      emissiveIntensity: 0.56,
      roughness: 0.45,
      metalness: st === "obsidian-granite" ? 0.58 : 0.72,
      clearcoat: st === "obsidian-granite" ? 0.45 : 0.85,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.05,
    });
    disposables.push(mat);
    return mat;
  });

  const storefrontTex = createStorefrontStripTex();
  const storefrontMat = new THREE.MeshStandardMaterial({
    map: storefrontTex.map,
    emissiveMap: storefrontTex.emissiveMap,
    emissive: new THREE.Color(0xfff1db),
    emissiveIntensity: 0.92,
    roughness: 0.3,
    metalness: 0.3,
  });
  disposables.push(storefrontTex.map, storefrontTex.emissiveMap, storefrontMat);

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const spireGeo = new THREE.CylinderGeometry(0.1, 0.25, 1, 6);
  const spireMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.25 });
  const hvacMat = new THREE.MeshStandardMaterial({ color: 0x262d3a, roughness: 0.72 });
  const helipadGeo = new THREE.CylinderGeometry(3.4, 3.4, 0.3, 20);
  const helipadMat = new THREE.MeshBasicMaterial({ color: 0xd97706 });
  const beaconGeo = new THREE.SphereGeometry(0.32, 8, 8);
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  disposables.push(boxGeo, spireGeo, spireMat, canopyMat, hvacMat, helipadGeo, helipadMat, beaconGeo, beaconMat);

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

  const xBlocks = [-172, -148, -108, -86, -50, -33, 33, 50, 86, 108, 148, 172];
  for (let zi = 0; zi < 36; zi++) {
    const zPos = 96 - zi * 14.5;
    if (AVENUES_Z.some((az) => Math.abs(zPos - az) < 9.2)) continue;

    for (let xi = 0; xi < xBlocks.length; xi++) {
      const baseX = xBlocks[xi];
      const nearRail = Math.abs(baseX - -46) < 6;
      const xPos = baseX + (nearRail ? -5 : (Math.random() - 0.5) * 2.8);
      const w = 9.0 + Math.random() * 6.5;
      const d = 9.0 + Math.random() * 5.0;
      const distCenter = Math.abs(xPos);
      const h = 26 + Math.pow(Math.random(), 1.1) * (distCenter < 62 ? 72 : 52);
      const crownH = h * 0.24;
      const spireH = 4 + Math.random() * 9;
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
      dummy.position.set(t.x, t.h / 2 + 1.5, t.z);
      dummy.scale.set(t.w, t.h, t.d);
      dummy.updateMatrix();
      bases.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, t.h + 1.5 + t.crownH / 2 - 0.4, t.z);
      dummy.scale.set(t.w * 0.66, t.crownH, t.d * 0.66);
      dummy.updateMatrix();
      crowns.setMatrixAt(i, dummy.matrix);
    }
    bases.instanceMatrix.needsUpdate = true;
    crowns.instanceMatrix.needsUpdate = true;
    scene.add(bases, crowns);
  });

  // Lit Street-Level Storefront Lobbies, Canopies, Structural Corner Fin Columns, HVACs, Spires & Beacons
  const totalCount = allTowers.length;
  const podiums = new THREE.InstancedMesh(boxGeo, storefrontMat, totalCount);
  const canopies = new THREE.InstancedMesh(boxGeo, canopyMat, totalCount);
  const mullions = new THREE.InstancedMesh(boxGeo, concreteMat, totalCount * 2);
  const hvacs = new THREE.InstancedMesh(boxGeo, hvacMat, totalCount);
  const spires = new THREE.InstancedMesh(spireGeo, spireMat, totalCount);
  const beacons = new THREE.InstancedMesh(beaconGeo, beaconMat, totalCount);
  const helipads = new THREE.InstancedMesh(helipadGeo, helipadMat, Math.max(1, Math.ceil(totalCount / 6)));

  let padIdx = 0;
  for (let i = 0; i < totalCount; i++) {
    const t = allTowers[i];
    dummy.position.set(t.x, 4.3, t.z);
    dummy.scale.set(t.w * 1.04, 5.6, t.d * 1.04);
    dummy.updateMatrix();
    podiums.setMatrixAt(i, dummy.matrix);

    // Street canopy awning projecting slightly toward avenue
    dummy.position.set(t.x + (t.x > 0 ? -0.9 : 0.9), 7.2, t.z);
    dummy.scale.set(t.w * 1.12, 0.32, t.d * 1.08);
    dummy.updateMatrix();
    canopies.setMatrixAt(i, dummy.matrix);

    // Flanking architectural vertical pilasters creating crisp recessed 3D shadow relief
    [-1, 1].forEach((side, k) => {
      dummy.position.set(t.x + side * t.w * 0.49, t.h / 2 + 1.5, t.z + (k === 0 ? -t.d * 0.49 : t.d * 0.49));
      dummy.scale.set(0.65, t.h, 0.65);
      dummy.updateMatrix();
      mullions.setMatrixAt(i * 2 + k, dummy.matrix);
    });

    dummy.position.set(t.x + t.w * 0.14, t.h + 1.5 + t.crownH + 0.7, t.z - t.d * 0.1);
    dummy.scale.set(2.4, 1.4, 2.4);
    dummy.updateMatrix();
    hvacs.setMatrixAt(i, dummy.matrix);

    dummy.position.set(t.x, t.h + 1.5 + t.crownH + t.spireH / 2 - 0.4, t.z);
    dummy.scale.set(1, t.spireH, 1);
    dummy.updateMatrix();
    spires.setMatrixAt(i, dummy.matrix);

    dummy.position.set(t.x, t.h + 1.5 + t.crownH + t.spireH - 0.2, t.z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    beacons.setMatrixAt(i, dummy.matrix);

    if (t.hasPad && padIdx < helipads.count) {
      dummy.position.set(t.x, t.h + 1.5 + t.crownH - 0.1, t.z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      helipads.setMatrixAt(padIdx++, dummy.matrix);
    }
  }
  helipads.count = padIdx;
  podiums.instanceMatrix.needsUpdate = true;
  canopies.instanceMatrix.needsUpdate = true;
  mullions.instanceMatrix.needsUpdate = true;
  hvacs.instanceMatrix.needsUpdate = true;
  spires.instanceMatrix.needsUpdate = true;
  beacons.instanceMatrix.needsUpdate = true;
  helipads.instanceMatrix.needsUpdate = true;
  scene.add(podiums, canopies, mullions, hvacs, spires, beacons, helipads);

  // 5. Dual-Arm Curb Streetlights + GTA 6 Royal Palm Trees Along Median & Curb Promenades!
  const lampCount = 130;
  const poleGeo = new THREE.CylinderGeometry(0.11, 0.16, 6.2, 8);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.3 });
  const bulbGeo = new THREE.BoxGeometry(1.1, 0.16, 0.4);
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffedd5 });
  const poles = new THREE.InstancedMesh(poleGeo, poleMat, lampCount);
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, lampCount);
  let li = 0;
  for (let i = 0; i < 52 && li < lampCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = 88 - Math.floor(i / 2) * 16;
    const poleX = side * 24.4;
    dummy.position.set(poleX, 4.6, z);
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    poles.setMatrixAt(li, dummy.matrix);

    dummy.position.set(poleX - side * 0.9, 7.6, z);
    dummy.updateMatrix();
    bulbs.setMatrixAt(li, dummy.matrix);
    li++;
  }
  for (const az of AVENUES_Z) {
    for (let x = -140; x <= 140 && li < lampCount; x += 28) {
      if (Math.abs(x) < 24) continue;
      dummy.position.set(x, 4.6, az + 7.2);
      dummy.updateMatrix();
      poles.setMatrixAt(li, dummy.matrix);
      dummy.position.set(x, 7.6, az + 6.4);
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

  // Sculpted Royal Palm Trees lining Broadway center median & sidewalks
  const palmCount = 54;
  const palmTrunkGeo = new THREE.CylinderGeometry(0.14, 0.28, 7.6, 8);
  const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4738, roughness: 0.9 });
  const palmFrondGeo = createPalmFrondGeometry();
  const palmFrondMat = new THREE.MeshStandardMaterial({
    color: 0x166534,
    roughness: 0.58,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });
  const trunks = new THREE.InstancedMesh(palmTrunkGeo, palmTrunkMat, palmCount);
  const fronds = new THREE.InstancedMesh(palmFrondGeo, palmFrondMat, palmCount * 7);
  trunks.castShadow = true;
  fronds.castShadow = true;

  let pi = 0;
  for (let zi = 0; zi < 18 && pi < palmCount; zi++) {
    const pz = 84 - zi * 22;
    if (AVENUES_Z.some((az) => Math.abs(pz - az) < 8.5) || [-52, -175, -295].some((bz) => Math.abs(pz - bz) < 10)) {
      continue;
    }
    const candidates: [number, number][] = [
      [-25.4, pz - 4],
      [25.4, pz + 4],
    ];
    for (const [px, zPos] of candidates) {
      if (pi >= palmCount) break;
      const tilt = (Math.random() - 0.5) * 0.08;
      dummy.position.set(px, 5.2, zPos);
      dummy.rotation.set(tilt, 0, -tilt);
      dummy.scale.set(1, 0.92 + Math.random() * 0.26, 1);
      dummy.updateMatrix();
      trunks.setMatrixAt(pi, dummy.matrix);

      for (let f = 0; f < 7; f++) {
        dummy.position.set(px, 8.85, zPos);
        dummy.rotation.set(0.12, (f / 7) * Math.PI * 2 + tilt * 3, 0.14);
        dummy.scale.set(1.05, 1, 1);
        dummy.updateMatrix();
        fronds.setMatrixAt(pi * 7 + f, dummy.matrix);
      }
      pi++;
    }
  }
  trunks.count = pi;
  fronds.count = pi * 7;
  trunks.instanceMatrix.needsUpdate = true;
  fronds.instanceMatrix.needsUpdate = true;
  scene.add(trunks, fronds);
  disposables.push(palmTrunkGeo, palmTrunkMat, palmFrondGeo, palmFrondMat);

  // Intersection Overhead Traffic Signal Bars
  const gantryGeo = new THREE.BoxGeometry(14, 0.3, 0.3);
  const gantryMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.35 });
  const sigGreenMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  const sigRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const sigLightGeo = new THREE.SphereGeometry(0.24, 8, 8);
  AVENUES_Z.forEach((az, idx) => {
    [-12.5, 12.5].forEach((rx) => {
      const g = new THREE.Mesh(gantryGeo, gantryMat);
      g.position.set(rx, 7.2, az + 6.5);
      const s = new THREE.Mesh(sigLightGeo, idx % 2 === 0 ? sigGreenMat : sigRedMat);
      s.position.set(rx + (rx > 0 ? 1.5 : -1.5), 6.9, az + 6.5);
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

  // 7. Sculpted Extruded Fastback Supercars with Physical Rubber Wheels, Alloys & Additive Headlight Cones!
  const carCount = 136;
  const carBodyGeo = createSculptedCoupeGeometry();
  const carCabinGeo = new THREE.BoxGeometry(1.36, 0.42, 1.55);
  const carWheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 14);
  carWheelGeo.rotateZ(Math.PI / 2);

  const carBodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.88,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 2.2,
  });
  const carCabMat = new THREE.MeshPhysicalMaterial({ color: 0x05080f, roughness: 0.04, metalness: 0.95 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.85, metalness: 0.15 });
  const lightBulbGeo = new THREE.BoxGeometry(1.18, 0.12, 0.12);
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const beamGroundGeo = new THREE.PlaneGeometry(2.2, 6.2);
  beamGroundGeo.rotateX(-Math.PI / 2);
  const beamGroundMat = new THREE.MeshBasicMaterial({
    color: 0xfde68a,
    transparent: true,
    opacity: 0.055,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const cars = new THREE.InstancedMesh(carBodyGeo, carBodyMat, carCount);
  const cabs = new THREE.InstancedMesh(carCabinGeo, carCabMat, carCount);
  const wheels = new THREE.InstancedMesh(carWheelGeo, tireMat, carCount * 4);
  const headlights = new THREE.InstancedMesh(lightBulbGeo, headMat, carCount);
  const taillights = new THREE.InstancedMesh(lightBulbGeo, tailMat, carCount);
  const beamPools = new THREE.InstancedMesh(beamGroundGeo, beamGroundMat, carCount);

  cars.castShadow = true;

  const col = new THREE.Color();
  for (let i = 0; i < carCount; i++) {
    col.setHex(CAR_PALETTE[i % CAR_PALETTE.length]);
    cars.setColorAt(i, col);
  }
  if (cars.instanceColor) cars.instanceColor.needsUpdate = true;

  const vehicles: MovingVehicle[] = [];
  for (let i = 0; i < carCount; i++) {
    if (i < 84) {
      const laneIdx = i % 6;
      const laneChoices = [-19.4, -12.2, -5.2, 5.2, 12.2, 19.4];
      const laneX = laneChoices[laneIdx];
      const dir = laneX < 0 ? 1 : -1;
      vehicles.push({
        axis: "z",
        laneCoord: laneX,
        pos: 96 - Math.random() * 440,
        dir,
        speed: 19 + Math.random() * 15,
        y: 1.94,
      });
    } else {
      const az = AVENUES_Z[i % AVENUES_Z.length];
      const dir = i % 2 === 0 ? 1 : -1;
      vehicles.push({
        axis: "x",
        laneCoord: az + (dir > 0 ? 3.2 : -3.2),
        pos: -195 + Math.random() * 390,
        dir,
        speed: 16 + Math.random() * 12,
        y: 1.94,
      });
    }
  }
  scene.add(cars, cabs, wheels, headlights, taillights, beamPools);
  disposables.push(
    carBodyGeo,
    carCabinGeo,
    carWheelGeo,
    carBodyMat,
    carCabMat,
    tireMat,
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
    opacity: 0.016,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const searchBeams = new THREE.InstancedMesh(beamConeGeo, beamConeMat, chopperCount);
  scene.add(choppers, searchBeams);
  disposables.push(chopperGeo, chopperMat, beamConeGeo, beamConeMat);

  // 9. Atmospheric Twilight Rain Streaks
  const rainCount = 650;
  const rainArr = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainArr[i * 3] = (Math.random() - 0.5) * 140;
    rainArr[i * 3 + 1] = Math.random() * 75;
    rainArr[i * 3 + 2] = (Math.random() - 0.5) * 140;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute("position", new THREE.BufferAttribute(rainArr, 3));
  const rainMat = new THREE.PointsMaterial({ color: 0xcbd5e1, size: 0.18, transparent: true, opacity: 0.28 });
  const rainPoints = new THREE.Points(rainGeo, rainMat);
  rainPoints.frustumCulled = false;
  scene.add(rainPoints);
  disposables.push(rainGeo, rainMat);

  let trainZ = 80;
  const wheelOffsets: [number, number][] = [
    [-0.78, 1.15],
    [0.78, 1.15],
    [-0.78, -1.15],
    [0.78, -1.15],
  ];

  // Real Hero Supercars (ferrari.glb) & Real Walking Humans (readyplayer.me.glb)
  interface GlbFerrariUnit {
    mesh: THREE.Object3D;
    wheels: THREE.Object3D[];
    laneX: number;
    z: number;
    dir: number;
    speed: number;
  }
  interface GlbPedestrianUnit {
    mesh: THREE.Object3D;
    mixer: THREE.AnimationMixer;
    x: number;
    z: number;
    dir: number;
    speed: number;
  }
  const heroCars: GlbFerrariUnit[] = [];
  const pedestrians: GlbPedestrianUnit[] = [];

  const upgradeCityWithRealGlbs = (pack: CityGlbPack) => {
    if (heroCars.length > 0) return;

    const ferrariPaints = [0xdc2626, 0x0f172a, 0xe2e8f0, 0xf59e0b, 0x1d4ed8, 0x059669];
    const heroLanes = [-19.4, -12.2, -5.2, 5.2, 12.2, 19.4];
    const initialZs = [26, 8, -10, -34, -68, -112];

    const detailMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.16 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.25,
      roughness: 0.05,
      transmission: 0.88,
      transparent: true,
    });
    disposables.push(detailMat, glassMat);

    for (let i = 0; i < 6; i++) {
      const car = SkeletonUtils.clone(pack.ferrari.scene);
      car.scale.setScalar(1.16);
      const paintMat = new THREE.MeshPhysicalMaterial({
        color: ferrariPaints[i % ferrariPaints.length],
        metalness: 0.88,
        roughness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
      });
      disposables.push(paintMat);

      car.traverse((child) => {
        const m = child as THREE.Mesh;
        if (!m.isMesh) return;
        m.castShadow = true;
        if (m.name === "body") m.material = paintMat;
        else if (m.name === "glass") m.material = glassMat;
        else if (m.name === "trim" || m.name.startsWith("rim_")) m.material = detailMat;
      });

      const wheelsList: THREE.Object3D[] = [];
      ["wheel_fl", "wheel_fr", "wheel_rl", "wheel_rr"].forEach((wn) => {
        const wObj = car.getObjectByName(wn);
        if (wObj) wheelsList.push(wObj);
      });

      const laneX = heroLanes[i % heroLanes.length];
      const dir = laneX < 0 ? 1 : -1;
      const z = initialZs[i];
      car.position.set(laneX, 1.48, z);
      // Ferrari natively faces -Z: rotate Math.PI when driving +Z (southbound)
      car.rotation.y = dir > 0 ? Math.PI : 0;
      scene.add(car);
      heroCars.push({ mesh: car, wheels: wheelsList, laneX, z, dir, speed: 21 + (i % 3) * 4 });
    }

    // 10 Real Skinned Humans (ReadyPlayerMe.glb) walking Broadway granite sidewalks
    const pedXSides = [-26.2, 26.2, -27.4, 27.4, -26.5, 26.5, -27.2, 27.2, -26.4, 26.4];
    const pedZs = [34, 24, 10, -4, -22, -40, -64, -88, -118, -155];
    for (let i = 0; i < pedXSides.length; i++) {
      const hum = SkeletonUtils.clone(pack.human.scene);
      hum.scale.setScalar(1.28);
      hum.traverse((c) => {
        const m = c as THREE.Mesh;
        if (m.isMesh) {
          m.castShadow = true;
          m.frustumCulled = false;
        }
      });
      const dir = i % 2 === 0 ? -1 : 1;
      const x = pedXSides[i];
      const z = pedZs[i];
      hum.position.set(x, 1.54, z);
      hum.rotation.y = dir > 0 ? 0 : Math.PI;
      scene.add(hum);

      const mixer = new THREE.AnimationMixer(hum);
      const clip = pack.humanWalkClip || pack.humanIdleClip;
      if (clip) {
        const action = mixer.clipAction(clip);
        action.setEffectiveTimeScale(0.95 + (i % 3) * 0.14).play();
      }
      pedestrians.push({ mesh: hum, mixer, x, z, dir, speed: 1.7 + (i % 3) * 0.35 });
    }
  };

  const updateDynamicTraffic = (dt: number, elapsed: number, camPos: THREE.Vector3) => {
    trainZ -= 26 * dt;
    if (trainZ < -360) trainZ = 95;
    metroGroup.position.z = trainZ;

    beaconMat.color.setHex(Math.sin(elapsed * 4.5) > 0 ? 0xf43f5e : 0x450a0a);

    for (let i = 0; i < heroCars.length; i++) {
      const hc = heroCars[i];
      hc.z += hc.dir * hc.speed * dt;
      if (hc.z > 110) hc.z = -350;
      if (hc.z < -350) hc.z = 110;
      hc.mesh.position.z = hc.z;
      for (let w = 0; w < hc.wheels.length; w++) {
        hc.wheels[w].rotation.x -= (hc.speed * dt) / 0.358;
      }
    }

    for (let i = 0; i < pedestrians.length; i++) {
      const p = pedestrians[i];
      p.mixer.update(dt);
      p.z += p.dir * p.speed * dt;
      if (p.z > 88) p.z = -310;
      if (p.z < -310) p.z = 88;
      p.mesh.position.z = p.z;
    }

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

        dummy.position.set(v.laneCoord, v.y + 0.34, v.pos - v.dir * 0.18);
        dummy.updateMatrix();
        cabs.setMatrixAt(i, dummy.matrix);

        for (let w = 0; w < 4; w++) {
          const [wx, wz] = wheelOffsets[w];
          dummy.position.set(v.laneCoord + wx, v.y - 0.16, v.pos + wz * v.dir);
          dummy.updateMatrix();
          wheels.setMatrixAt(i * 4 + w, dummy.matrix);
        }

        dummy.position.set(v.laneCoord, v.y - 0.05, v.pos + v.dir * 1.88);
        dummy.updateMatrix();
        headlights.setMatrixAt(i, dummy.matrix);

        dummy.position.set(v.laneCoord, v.y + 0.06, v.pos - v.dir * 1.86);
        dummy.updateMatrix();
        taillights.setMatrixAt(i, dummy.matrix);

        dummy.position.set(v.laneCoord, 1.49, v.pos + v.dir * 4.4);
        dummy.updateMatrix();
        beamPools.setMatrixAt(i, dummy.matrix);
      } else {
        if (v.pos > 205) v.pos = -205;
        if (v.pos < -205) v.pos = 205;
        const rotY = v.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        dummy.position.set(v.pos, v.y, v.laneCoord);
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        cars.setMatrixAt(i, dummy.matrix);

        dummy.position.set(v.pos - v.dir * 0.18, v.y + 0.34, v.laneCoord);
        dummy.updateMatrix();
        cabs.setMatrixAt(i, dummy.matrix);

        for (let w = 0; w < 4; w++) {
          const [wx, wz] = wheelOffsets[w];
          dummy.position.set(v.pos + wz * v.dir, v.y - 0.16, v.laneCoord + wx);
          dummy.updateMatrix();
          wheels.setMatrixAt(i * 4 + w, dummy.matrix);
        }

        dummy.position.set(v.pos + v.dir * 1.88, v.y - 0.05, v.laneCoord);
        dummy.updateMatrix();
        headlights.setMatrixAt(i, dummy.matrix);

        dummy.position.set(v.pos - v.dir * 1.86, v.y + 0.06, v.laneCoord);
        dummy.updateMatrix();
        taillights.setMatrixAt(i, dummy.matrix);

        dummy.position.set(v.pos + v.dir * 4.4, 1.49, v.laneCoord);
        dummy.updateMatrix();
        beamPools.setMatrixAt(i, dummy.matrix);
      }
    }
    cars.instanceMatrix.needsUpdate = true;
    cabs.instanceMatrix.needsUpdate = true;
    wheels.instanceMatrix.needsUpdate = true;
    headlights.instanceMatrix.needsUpdate = true;
    taillights.instanceMatrix.needsUpdate = true;
    beamPools.instanceMatrix.needsUpdate = true;

    for (let h = 0; h < chopperCount; h++) {
      const ang = elapsed * (0.2 + h * 0.04) + h * 1.1;
      const hx = Math.sin(ang) * (48 + h * 11);
      const hy = 62 + h * 5 + Math.sin(elapsed + h) * 2.5;
      const hz = -30 - h * 50 + Math.cos(ang * 0.8) * 32;
      dummy.position.set(hx, hy, hz);
      dummy.rotation.set(0.08, ang + Math.PI / 2, 0.1);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      choppers.setMatrixAt(h, dummy.matrix);

      dummy.position.set(hx, hy - 22, hz);
      dummy.rotation.set(Math.sin(elapsed + h) * 0.15, ang, Math.cos(elapsed + h) * 0.12);
      dummy.updateMatrix();
      searchBeams.setMatrixAt(h, dummy.matrix);
    }
    choppers.instanceMatrix.needsUpdate = true;
    searchBeams.instanceMatrix.needsUpdate = true;

    const rArr = rainGeo.attributes.position.array as Float32Array;
    for (let i = 0; i < rainCount; i++) {
      rArr[i * 3 + 1] -= 36 * dt;
      if (rArr[i * 3 + 1] < 2) {
        rArr[i * 3] = camPos.x + (Math.random() - 0.5) * 140;
        rArr[i * 3 + 1] = 74;
        rArr[i * 3 + 2] = camPos.z - 28 + (Math.random() - 0.5) * 140;
      }
    }
    rainGeo.attributes.position.needsUpdate = true;
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return { anchors, buildings, upgradeCityWithRealGlbs, updateDynamicTraffic, dispose };
}
