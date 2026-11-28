import * as THREE from "three";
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

function createCurtainWallTextures(): { map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture } {
  const w = 256;
  const h = 512;
  const baseCanvas = document.createElement("canvas");
  baseCanvas.width = w;
  baseCanvas.height = h;
  const bctx = baseCanvas.getContext("2d")!;

  const emCanvas = document.createElement("canvas");
  emCanvas.width = w;
  emCanvas.height = h;
  const ectx = emCanvas.getContext("2d")!;

  bctx.fillStyle = "#0e1526";
  bctx.fillRect(0, 0, w, h);
  ectx.fillStyle = "#000000";
  ectx.fillRect(0, 0, w, h);

  const cols = 8;
  const rows = 28;
  const cw = w / cols;
  const ch = h / rows;

  for (let r = 0; r < rows; r++) {
    const floorBias = Math.random() > 0.2 ? 0.54 : 0.16;
    bctx.fillStyle = "#060b16";
    bctx.fillRect(0, r * ch, w, 3);
    for (let c = 0; c < cols; c++) {
      const x = c * cw + 3;
      const y = r * ch + 4;
      const pw = cw - 6;
      const ph = ch - 6;
      bctx.fillStyle = Math.random() > 0.5 ? "#1e293b" : "#15233d";
      bctx.fillRect(x, y, pw, ph);
      if (Math.random() < floorBias) {
        const tone = Math.random();
        ectx.fillStyle =
          tone < 0.48 ? "#fde68a" : tone < 0.8 ? "#38bdf8" : tone < 0.92 ? "#f8fafc" : "#f43f5e";
        ectx.fillRect(x + 1, y + 1, pw - 2, ph - 2);
      }
    }
  }

  const map = new THREE.CanvasTexture(baseCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  return { map, emissiveMap };
}

function createRoadAsphaltTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#111827";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle wet asphalt speckle grain
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.18)";
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // Sidewalk curb borders
  ctx.fillStyle = "#1f2937";
  ctx.fillRect(0, 0, 48, 512);
  ctx.fillRect(464, 0, 48, 512);

  // Crisp double yellow center median
  ctx.fillStyle = "#eab308";
  ctx.fillRect(250, 0, 4, 512);
  ctx.fillRect(258, 0, 4, 512);

  // White dashed lane dividers
  ctx.fillStyle = "rgba(248, 250, 252, 0.78)";
  for (let y = 16; y < 512; y += 64) {
    ctx.fillRect(150, y, 5, 32);
    ctx.fillRect(357, y, 5, 32);
  }

  // Zebra pedestrian crosswalk stripes near block tile ends
  for (let x = 62; x < 450; x += 30) {
    ctx.fillRect(x, 8, 16, 26);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 24);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBillboardTexture(title: string, subtitle: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#030712";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);

  ctx.fillStyle = accent;
  ctx.font = "900 58px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(title, c.width / 2, 92);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 26px monospace";
  ctx.fillText(subtitle, c.width / 2, 144);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const AVENUES_Z = [50, -15, -80, -145, -210, -275, -340];

const BILLBOARD_SPECS: NeonBillboardSpec[] = [
  { title: "ZNOW · <10M", subtitle: "AUTONOMOUS COFFEE PODS · BENGALURU", accent: "#f59e0b", pos: [-26, 38, -76], rotY: 0.45 },
  { title: "LOCALKART", subtitle: "0% COMMISSION KIRANA MESH", accent: "#10b981", pos: [26, 42, -138], rotY: -0.45 },
  { title: "TRAPIGO OPS", subtitle: "-30% API LATENCY · REDIS/LARAVEL", accent: "#38bdf8", pos: [-26, 36, -18], rotY: 0.42 },
  { title: "VIZVA · 50+", subtitle: "ENTERPRISE ARCHITECTURE AUDIT", accent: "#a855f7", pos: [26, 39, -198], rotY: -0.42 },
  { title: "SYMBIOTE LABS", subtitle: "OSCORP / COLD-LAG BIO SECTOR", accent: "#f43f5e", pos: [-26, 44, -272], rotY: 0.44 },
];

/**
 * Generates an expanded real-world Bengaluru metropolis with textured asphalt lane roads,
 * zebra crosswalks, traffic signals, rooftop HVAC/beacons, metro sky-train, vehicles with lights, and rain.
 */
export function buildExpandedBengaluruCity(scene: THREE.Scene): CityWorldAssets {
  const disposables: { dispose: () => void }[] = [];
  const anchors: WebAnchor[] = [];
  const buildings: BuildingBox[] = [];

  // 1. Real Wet Asphalt City Ground & Painted Expressway Decks
  const roadTex = createRoadAsphaltTexture();
  const roadMat = new THREE.MeshStandardMaterial({
    map: roadTex,
    roughness: 0.24,
    metalness: 0.45,
    envMapIntensity: 1.3,
  });
  const blockGroundMat = new THREE.MeshStandardMaterial({
    color: 0x0b111e,
    roughness: 0.3,
    metalness: 0.45,
  });
  const sideDeckGeo = new THREE.BoxGeometry(235, 0.8, 600);
  const leftDeck = new THREE.Mesh(sideDeckGeo, blockGroundMat);
  leftDeck.position.set(-130, 0.3, -155);
  const rightDeck = new THREE.Mesh(sideDeckGeo, blockGroundMat);
  rightDeck.position.set(130, 0.3, -155);
  scene.add(leftDeck, rightDeck);

  // Flanking Expressways with Zebra Crosswalks & Lane Markings
  const roadGeo = new THREE.BoxGeometry(12.5, 1.45, 600);
  const roadLeft = new THREE.Mesh(roadGeo, roadMat);
  roadLeft.position.set(-16.5, 0.72, -155);
  const roadRight = new THREE.Mesh(roadGeo, roadMat);
  roadRight.position.set(16.5, 0.72, -155);
  scene.add(roadLeft, roadRight);

  // Cross-Avenues cutting horizontally across the skyline
  const crossGeo = new THREE.BoxGeometry(440, 0.9, 13);
  const crossRoadMat = roadMat.clone();
  AVENUES_Z.forEach((az) => {
    const cr = new THREE.Mesh(crossGeo, crossRoadMat);
    cr.position.set(0, 0.38, az);
    cr.scale.x = 1;
    scene.add(cr);
  });
  disposables.push(roadTex, roadMat, crossRoadMat, blockGroundMat, sideDeckGeo, roadGeo, crossGeo);

  // 2. Suspension Arch Bridges spanning the Bayfront Canal (at Z=-52, -175, -295)
  const bridgeMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    metalness: 0.85,
    roughness: 0.25,
    clearcoat: 0.9,
  });
  const cableGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const spanGeo = new THREE.BoxGeometry(44, 1.5, 14);
  const archGeo = new THREE.TorusGeometry(20, 0.78, 10, 32, Math.PI);
  disposables.push(bridgeMat, cableGlowMat, spanGeo, archGeo);

  [-52, -175, -295].forEach((bz) => {
    const span = new THREE.Mesh(spanGeo, bridgeMat);
    span.position.set(0, 6.2, bz);
    const arch1 = new THREE.Mesh(archGeo, cableGlowMat);
    arch1.position.set(0, 6.2, bz - 6);
    const arch2 = new THREE.Mesh(archGeo, cableGlowMat);
    arch2.position.set(0, 6.2, bz + 6);
    scene.add(span, arch1, arch2);
    anchors.push({ x: -12, y: 25, z: bz }, { x: 12, y: 25, z: bz }, { x: 0, y: 28, z: bz });
  });

  // 3. Elevated Metro Viaduct & Animated Sky-Train
  const railGeo = new THREE.BoxGeometry(4.5, 1.6, 580);
  const railMesh = new THREE.Mesh(railGeo, bridgeMat);
  railMesh.position.set(-46, 15.2, -155);
  scene.add(railMesh);
  disposables.push(railGeo);

  const metroGroup = new THREE.Group();
  const trainCarGeo = new THREE.BoxGeometry(3.2, 2.8, 11);
  const trainMat = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, metalness: 0.65, roughness: 0.2 });
  const trainWinMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const trainWinGeo = new THREE.BoxGeometry(3.32, 0.95, 8.6);
  for (let c = 0; c < 4; c++) {
    const car = new THREE.Mesh(trainCarGeo, trainMat);
    car.position.set(0, 0, c * 12.2);
    const win = new THREE.Mesh(trainWinGeo, trainWinMat);
    win.position.set(0, 0.35, c * 12.2);
    metroGroup.add(car, win);
  }
  metroGroup.position.set(-46, 17.5, 60);
  scene.add(metroGroup);
  disposables.push(trainCarGeo, trainMat, trainWinGeo, trainWinMat);

  // 4. Stepped PBR Glass Skyscrapers + Rooftop HVAC Units + Aviation Beacons (360+ Towers)
  const { map: facadeMap, emissiveMap: facadeGlow } = createCurtainWallTextures();
  const towerMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    map: facadeMap,
    emissiveMap: facadeGlow,
    emissive: new THREE.Color(0xfffbeb),
    emissiveIntensity: 0.92,
    roughness: 0.14,
    metalness: 0.68,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.55,
  });
  const spireGeo = new THREE.CylinderGeometry(0.14, 0.3, 1, 6);
  const spireMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const hvacMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
  const helipadGeo = new THREE.CylinderGeometry(3.2, 3.2, 0.35, 16);
  const helipadMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const beaconGeo = new THREE.SphereGeometry(0.42, 8, 8);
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
      const w = 8.2 + Math.random() * 6.5;
      const d = 8.2 + Math.random() * 5.2;
      const distCenter = Math.abs(xPos);
      const h = 22 + Math.pow(Math.random(), 1.1) * (distCenter < 60 ? 68 : 52);
      const crownH = h * 0.23;
      const spireH = 3.5 + Math.random() * 7.5;
      const hasPad = xi % 4 === 0 && zi % 3 === 0;

      towerPlacements.push({ x: xPos, z: zPos, w, d, h, crownH, spireH, hasPad });
      buildings.push({
        minX: xPos - w * 0.5,
        maxX: xPos + w * 0.5,
        minZ: zPos - d * 0.5,
        maxZ: zPos + d * 0.5,
        height: h + crownH,
      });

      if (h > 24 && Math.abs(xPos) < 165) {
        anchors.push({
          x: xPos + (xPos > 0 ? -w * 0.45 : w * 0.45),
          y: h + crownH * 0.65,
          z: zPos,
        });
      }
    }
  }

  const count = towerPlacements.length;
  const towerBases = new THREE.InstancedMesh(boxGeo, towerMat, count);
  const towerCrowns = new THREE.InstancedMesh(boxGeo, towerMat, count);
  const hvacs = new THREE.InstancedMesh(boxGeo, hvacMat, count);
  const spires = new THREE.InstancedMesh(spireGeo, spireMat, count);
  const beacons = new THREE.InstancedMesh(beaconGeo, beaconMat, count);
  const helipads = new THREE.InstancedMesh(helipadGeo, helipadMat, Math.max(1, Math.ceil(count / 6)));

  const dummy = new THREE.Object3D();
  let padIdx = 0;
  for (let i = 0; i < count; i++) {
    const t = towerPlacements[i];
    dummy.position.set(t.x, t.h / 2, t.z);
    dummy.scale.set(t.w, t.h, t.d);
    dummy.updateMatrix();
    towerBases.setMatrixAt(i, dummy.matrix);

    dummy.position.set(t.x, t.h + t.crownH / 2 - 0.4, t.z);
    dummy.scale.set(t.w * 0.64, t.crownH, t.d * 0.64);
    dummy.updateMatrix();
    towerCrowns.setMatrixAt(i, dummy.matrix);

    dummy.position.set(t.x + t.w * 0.14, t.h + t.crownH + 0.6, t.z - t.d * 0.1);
    dummy.scale.set(2.2, 1.4, 2.2);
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
  towerBases.instanceMatrix.needsUpdate = true;
  towerCrowns.instanceMatrix.needsUpdate = true;
  hvacs.instanceMatrix.needsUpdate = true;
  spires.instanceMatrix.needsUpdate = true;
  beacons.instanceMatrix.needsUpdate = true;
  helipads.instanceMatrix.needsUpdate = true;
  scene.add(towerBases, towerCrowns, hvacs, spires, beacons, helipads);
  disposables.push(facadeMap, facadeGlow, towerMat, boxGeo, spireGeo, spireMat, hvacMat, helipadGeo, helipadMat, beaconGeo, beaconMat);

  // 5. Boulevard Trees & Intersection Traffic Lights
  const treeCount = 72;
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.35, 3.2, 6);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.9 });
  const leafGeo = new THREE.IcosahedronGeometry(1.75, 1);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.75 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const leaves = new THREE.InstancedMesh(leafGeo, leafMat, treeCount);
  let ti = 0;
  for (let i = 0; i < 36 && ti < treeCount; i++) {
    const z = 82 - i * 11.5;
    if (AVENUES_Z.some((az) => Math.abs(z - az) < 8.5)) continue;
    for (const side of [-1, 1]) {
      if (ti >= treeCount) break;
      const x = side * 23.2;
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

  // Streetlamps & Traffic Signals
  const lampCount = 130;
  const lampGeo = new THREE.SphereGeometry(0.35, 8, 8);
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const lamps = new THREE.InstancedMesh(lampGeo, lampMat, lampCount);
  let li = 0;
  for (let i = 0; i < 48 && li < lampCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = 85 - Math.floor(i / 2) * 18;
    dummy.position.set(side * 12.2, 4.6, z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    lamps.setMatrixAt(li++, dummy.matrix);
  }
  for (const az of AVENUES_Z) {
    for (let x = -140; x <= 140 && li < lampCount; x += 28) {
      if (Math.abs(x) < 22) continue;
      dummy.position.set(x, 4.6, az + 5.2);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      lamps.setMatrixAt(li++, dummy.matrix);
    }
  }
  lamps.count = li;
  lamps.instanceMatrix.needsUpdate = true;
  scene.add(lamps);
  disposables.push(lampGeo, lampMat);

  // 6. Neon Skyscraper Billboards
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

  // 7. Street Vehicles with Chassis + Glowing White Headlights + Red Taillights
  const carCount = 150;
  const carBodyGeo = new THREE.BoxGeometry(1.1, 0.56, 2.7);
  const carBodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.25 });
  const lightBulbGeo = new THREE.BoxGeometry(0.92, 0.2, 0.22);
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const cars = new THREE.InstancedMesh(carBodyGeo, carBodyMat, carCount);
  const headlights = new THREE.InstancedMesh(lightBulbGeo, headMat, carCount);
  const taillights = new THREE.InstancedMesh(lightBulbGeo, tailMat, carCount);
  const vehicles: MovingVehicle[] = [];

  for (let i = 0; i < carCount; i++) {
    if (i < 88) {
      const laneIdx = i % 4;
      const laneX = laneIdx === 0 ? -19.0 : laneIdx === 1 ? -14.2 : laneIdx === 2 ? 14.2 : 19.0;
      const dir = laneX < 0 ? 1 : -1;
      vehicles.push({
        axis: "z",
        laneCoord: laneX,
        pos: 96 - Math.random() * 440,
        dir,
        speed: 17 + Math.random() * 14,
        y: 1.8,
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
  scene.add(cars, headlights, taillights);
  disposables.push(carBodyGeo, carBodyMat, lightBulbGeo, headMat, tailMat);

  // 8. Aerial Police Helicopter Searchlights
  const chopperCount = 6;
  const chopperGeo = new THREE.BoxGeometry(2.6, 0.95, 4.4);
  const chopperMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const choppers = new THREE.InstancedMesh(chopperGeo, chopperMat, chopperCount);
  const beamConeGeo = new THREE.ConeGeometry(8.5, 44, 16, 1, true);
  const beamConeMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.08,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const searchBeams = new THREE.InstancedMesh(beamConeGeo, beamConeMat, chopperCount);
  scene.add(choppers, searchBeams);
  disposables.push(chopperGeo, chopperMat, beamConeGeo, beamConeMat);

  // 9. Atmospheric Cyber-Noir City Rain Streaks (Zero-GC Points)
  const rainCount = 600;
  const rainArr = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainArr[i * 3] = (Math.random() - 0.5) * 140;
    rainArr[i * 3 + 1] = Math.random() * 75;
    rainArr[i * 3 + 2] = (Math.random() - 0.5) * 140;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute("position", new THREE.BufferAttribute(rainArr, 3));
  const rainMat = new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.28, transparent: true, opacity: 0.42 });
  const rainPoints = new THREE.Points(rainGeo, rainMat);
  rainPoints.frustumCulled = false;
  scene.add(rainPoints);
  disposables.push(rainGeo, rainMat);

  let trainZ = 80;

  const updateDynamicTraffic = (dt: number, elapsed: number, camPos: THREE.Vector3) => {
    // Metro Sky-Train
    trainZ -= 26 * dt;
    if (trainZ < -360) trainZ = 95;
    metroGroup.position.z = trainZ;

    // Beacon pulse
    beaconMat.color.setHex(Math.sin(elapsed * 4.5) > 0 ? 0xf43f5e : 0x7f1d1d);

    // Street Cars + Headlights + Taillights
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

        dummy.position.set(v.laneCoord, v.y - 0.05, v.pos + v.dir * 1.38);
        dummy.updateMatrix();
        headlights.setMatrixAt(i, dummy.matrix);

        dummy.position.set(v.laneCoord, v.y - 0.05, v.pos - v.dir * 1.38);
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

        dummy.position.set(v.pos + v.dir * 1.38, v.y - 0.05, v.laneCoord);
        dummy.updateMatrix();
        headlights.setMatrixAt(i, dummy.matrix);

        dummy.position.set(v.pos - v.dir * 1.38, v.y - 0.05, v.laneCoord);
        dummy.updateMatrix();
        taillights.setMatrixAt(i, dummy.matrix);
      }
    }
    cars.instanceMatrix.needsUpdate = true;
    headlights.instanceMatrix.needsUpdate = true;
    taillights.instanceMatrix.needsUpdate = true;

    // Patrol Choppers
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

    // Rain falling relative to camera
    rainPoints.position.set(camPos.x, 0, camPos.z);
    for (let i = 0; i < rainCount; i++) {
      rainArr[i * 3 + 1] -= 42 * dt;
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
