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
  updateDynamicTraffic: (dt: number, elapsed: number) => void;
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

  bctx.fillStyle = "#0f172a";
  bctx.fillRect(0, 0, w, h);
  ectx.fillStyle = "#000000";
  ectx.fillRect(0, 0, w, h);

  const cols = 8;
  const rows = 28;
  const cw = w / cols;
  const ch = h / rows;

  for (let r = 0; r < rows; r++) {
    const floorBias = Math.random() > 0.22 ? 0.5 : 0.14;
    bctx.fillStyle = "#090f1d";
    bctx.fillRect(0, r * ch, w, 2);
    for (let c = 0; c < cols; c++) {
      const x = c * cw + 3;
      const y = r * ch + 4;
      const pw = cw - 6;
      const ph = ch - 6;
      bctx.fillStyle = Math.random() > 0.5 ? "#1e293b" : "#172554";
      bctx.fillRect(x, y, pw, ph);
      if (Math.random() < floorBias) {
        const tone = Math.random();
        ectx.fillStyle =
          tone < 0.5 ? "#fde68a" : tone < 0.8 ? "#38bdf8" : tone < 0.92 ? "#f8fafc" : "#fb7185";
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
  ctx.font = "700 28px monospace";
  ctx.fillText(subtitle, c.width / 2, 146);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const AVENUES_Z = [50, -15, -80, -145, -210, -275];
const AVENUES_X = [-128, -68, 68, 128];

const BILLBOARD_SPECS: NeonBillboardSpec[] = [
  { title: "ZNOW · <10M", subtitle: "AUTONOMOUS COFFEE PODS · BENGALURU", accent: "#f59e0b", pos: [-26, 38, -76], rotY: 0.45 },
  { title: "LOCALKART", subtitle: "0% COMMISSION KIRANA MESH", accent: "#10b981", pos: [26, 42, -138], rotY: -0.45 },
  { title: "TRAPIGO OPS", subtitle: "-30% API LATENCY · REDIS/LARAVEL", accent: "#38bdf8", pos: [-26, 36, -18], rotY: 0.42 },
  { title: "VIZVA · 50+", subtitle: "SYSTEM DESIGN ARCHITECTURE", accent: "#a855f7", pos: [26, 39, -198], rotY: -0.42 },
];

/**
 * Generates an expanded multi-avenue cyberpunk Bengaluru skyline with suspension bridge,
 * wet asphalt streets, 320+ skyscrapers, neon billboards, moving traffic & web anchor points.
 */
export function buildExpandedBengaluruCity(scene: THREE.Scene): CityWorldAssets {
  const disposables: { dispose: () => void }[] = [];
  const anchors: WebAnchor[] = [];
  const buildings: BuildingBox[] = [];

  // 1. Wet Reflective Dark Asphalt Ground Deck & Sidewalk Blocks
  const asphaltGeo = new THREE.PlaneGeometry(520, 520);
  asphaltGeo.rotateX(-Math.PI / 2);
  const asphaltMat = new THREE.MeshStandardMaterial({
    color: 0x0b101b,
    roughness: 0.22,
    metalness: 0.65,
    envMapIntensity: 1.4,
  });
  const asphaltDeck = new THREE.Mesh(asphaltGeo, asphaltMat);
  asphaltDeck.position.set(0, 0.12, -110);
  // Carve center bayfront canal visually via two large city flanking decks around river [-11..11]
  asphaltDeck.visible = false; // We'll use explicit left/right decks so Water at y=0 remains visible in the canal!
  const sideDeckGeo = new THREE.BoxGeometry(225, 0.8, 520);
  const leftDeck = new THREE.Mesh(sideDeckGeo, asphaltMat);
  leftDeck.position.set(-124.5, 0.3, -110);
  const rightDeck = new THREE.Mesh(sideDeckGeo, asphaltMat);
  rightDeck.position.set(124.5, 0.3, -110);
  scene.add(leftDeck, rightDeck);
  disposables.push(asphaltGeo, sideDeckGeo, asphaltMat);

  // Expressways hugging the Bayfront river
  const promGeo = new THREE.BoxGeometry(11, 1.4, 520);
  const promMat = new THREE.MeshStandardMaterial({ color: 0x162032, roughness: 0.35, metalness: 0.72 });
  const promLeft = new THREE.Mesh(promGeo, promMat);
  promLeft.position.set(-16.5, 0.7, -110);
  const promRight = new THREE.Mesh(promGeo, promMat);
  promRight.position.set(16.5, 0.7, -110);
  scene.add(promLeft, promRight);
  disposables.push(promGeo, promMat);

  // 2. Suspension Arch Bridges crossing the Bayfront Canal (at Z=-52 and Z=-175)
  const bridgeMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    metalness: 0.85,
    roughness: 0.25,
    clearcoat: 0.9,
  });
  const cableGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const spanGeo = new THREE.BoxGeometry(44, 1.5, 12);
  const archGeo = new THREE.TorusGeometry(20, 0.75, 10, 32, Math.PI);
  disposables.push(bridgeMat, cableGlowMat, spanGeo, archGeo);

  [-52, -175].forEach((bz) => {
    const span = new THREE.Mesh(spanGeo, bridgeMat);
    span.position.set(0, 6.2, bz);
    const arch1 = new THREE.Mesh(archGeo, cableGlowMat);
    arch1.position.set(0, 6.2, bz - 5.5);
    const arch2 = new THREE.Mesh(archGeo, cableGlowMat);
    arch2.position.set(0, 6.2, bz + 5.5);
    scene.add(span, arch1, arch2);
    anchors.push({ x: -12, y: 24, z: bz }, { x: 12, y: 24, z: bz }, { x: 0, y: 27, z: bz });
  });

  // 3. Elevated Metro Sky-Rail spanning west district
  const railGeo = new THREE.BoxGeometry(4.2, 1.4, 500);
  const railMesh = new THREE.Mesh(railGeo, bridgeMat);
  railMesh.position.set(-46, 15, -110);
  scene.add(railMesh);
  disposables.push(railGeo);

  // 4. Stepped PBR Glass Skyscrapers across 6x8 Open-World City Blocks (330 Towers)
  const { map: facadeMap, emissiveMap: facadeGlow } = createCurtainWallTextures();
  const towerMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    map: facadeMap,
    emissiveMap: facadeGlow,
    emissive: new THREE.Color(0xfffbeb),
    emissiveIntensity: 0.9,
    roughness: 0.14,
    metalness: 0.68,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.55,
  });
  const spireGeo = new THREE.CylinderGeometry(0.14, 0.3, 1, 6);
  const spireMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const helipadGeo = new THREE.CylinderGeometry(3.2, 3.2, 0.35, 16);
  const helipadMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);

  const towerPlacements: { x: number; z: number; w: number; d: number; h: number; crownH: number; spireH: number; hasPad: boolean }[] = [];

  // Populate multi-block city grid skipping avenues & waterfront canal
  const xBlocks = [-165, -148, -106, -88, -48, -32, 32, 48, 88, 106, 148, 165];
  const zStep = 14.5;
  for (let zi = 0; zi < 30; zi++) {
    const zPos = 86 - zi * zStep;
    const nearCrossAvenue = AVENUES_Z.some((az) => Math.abs(zPos - az) < 8.5);
    if (nearCrossAvenue) continue;

    for (let xi = 0; xi < xBlocks.length; xi++) {
      const baseX = xBlocks[xi];
      const nearRail = Math.abs(baseX - -46) < 6;
      const xPos = baseX + (nearRail ? -4 : (Math.random() - 0.5) * 3.2);
      const w = 8 + Math.random() * 6.5;
      const d = 8 + Math.random() * 5.2;
      const distCenter = Math.abs(xPos);
      // Taller iconic towers closer to main avenue & Koramangala Plaza
      const h = 20 + Math.pow(Math.random(), 1.15) * (distCenter < 60 ? 64 : 48);
      const crownH = h * 0.24;
      const spireH = 3.5 + Math.random() * 7;
      const hasPad = xi % 4 === 0 && zi % 3 === 0;

      towerPlacements.push({ x: xPos, z: zPos, w, d, h, crownH, spireH, hasPad });
      buildings.push({
        minX: xPos - w * 0.5,
        maxX: xPos + w * 0.5,
        minZ: zPos - d * 0.5,
        maxZ: zPos + d * 0.5,
        height: h + crownH,
      });

      // Add high rooftop corner anchor points for realistic pendulum web swinging!
      if (h > 24 && Math.abs(xPos) < 155) {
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
  const spires = new THREE.InstancedMesh(spireGeo, spireMat, count);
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

    dummy.position.set(t.x, t.h + t.crownH + t.spireH / 2 - 0.4, t.z);
    dummy.scale.set(1, t.spireH, 1);
    dummy.updateMatrix();
    spires.setMatrixAt(i, dummy.matrix);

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
  spires.instanceMatrix.needsUpdate = true;
  helipads.instanceMatrix.needsUpdate = true;
  scene.add(towerBases, towerCrowns, spires, helipads);
  disposables.push(facadeMap, facadeGlow, towerMat, boxGeo, spireGeo, spireMat, helipadGeo, helipadMat);

  // 5. Giant Neon Holographic Skyscraper Billboards (Real Companies & Systems)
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

  // 6. Streetlamps along Expressways & Cross Avenues (InstancedMesh)
  const lampCount = 120;
  const lampGeo = new THREE.SphereGeometry(0.32, 8, 8);
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const lamps = new THREE.InstancedMesh(lampGeo, lampMat, lampCount);
  let li = 0;
  for (let i = 0; i < 40 && li < lampCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = 80 - Math.floor(i / 2) * 18;
    dummy.position.set(side * 12.2, 4.4, z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    lamps.setMatrixAt(li++, dummy.matrix);
  }
  for (const az of AVENUES_Z) {
    for (let x = -140; x <= 140 && li < lampCount; x += 28) {
      if (Math.abs(x) < 22) continue;
      dummy.position.set(x, 4.4, az + 4.5);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      lamps.setMatrixAt(li++, dummy.matrix);
    }
  }
  lamps.count = li;
  lamps.instanceMatrix.needsUpdate = true;
  scene.add(lamps);
  disposables.push(lampGeo, lampMat);

  // 7. Moving Open-World Traffic Grid (Z expressways + orthogonal X cross-avenues + Metro Train)
  const carCount = 140;
  const carGeo = new THREE.BoxGeometry(0.8, 0.42, 2.2);
  const carMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  const cars = new THREE.InstancedMesh(carGeo, carMat, carCount);
  const vehicles: MovingVehicle[] = [];

  for (let i = 0; i < carCount; i++) {
    if (i < 80) {
      // North-South Avenue Traffic
      const laneIdx = i % 4;
      const laneX = laneIdx === 0 ? -18.5 : laneIdx === 1 ? -14.5 : laneIdx === 2 ? 14.5 : 18.5;
      const dir = laneX < 0 ? 1 : -1;
      vehicles.push({
        axis: "z",
        laneCoord: laneX,
        pos: 90 - Math.random() * 410,
        dir,
        speed: 18 + Math.random() * 14,
        y: 1.75,
      });
    } else {
      // East-West Cross-Avenue Traffic
      const az = AVENUES_Z[i % AVENUES_Z.length];
      const dir = i % 2 === 0 ? 1 : -1;
      vehicles.push({
        axis: "x",
        laneCoord: az + (dir > 0 ? 2.4 : -2.4),
        pos: -180 + Math.random() * 360,
        dir,
        speed: 16 + Math.random() * 12,
        y: 1.0,
      });
    }
  }
  scene.add(cars);
  disposables.push(carGeo, carMat);

  // 8. Aerial Police / Security Patrol Chopper Searchlights
  const chopperCount = 6;
  const chopperGeo = new THREE.BoxGeometry(2.4, 0.9, 4.2);
  const chopperMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const choppers = new THREE.InstancedMesh(chopperGeo, chopperMat, chopperCount);
  const beamConeGeo = new THREE.ConeGeometry(8.5, 42, 16, 1, true);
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

  const updateDynamicTraffic = (dt: number, elapsed: number) => {
    for (let i = 0; i < vehicles.length; i++) {
      const v = vehicles[i];
      v.pos += v.dir * v.speed * dt;
      if (v.axis === "z") {
        if (v.pos > 110) v.pos = -320;
        if (v.pos < -320) v.pos = 110;
        dummy.position.set(v.laneCoord, v.y, v.pos);
        dummy.rotation.set(0, 0, 0);
      } else {
        if (v.pos > 190) v.pos = -190;
        if (v.pos < -190) v.pos = 190;
        dummy.position.set(v.pos, v.y, v.laneCoord);
        dummy.rotation.set(0, Math.PI / 2, 0);
      }
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      cars.setMatrixAt(i, dummy.matrix);
    }
    cars.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < chopperCount; i++) {
      const a = elapsed * (0.22 + i * 0.04) + i * 1.1;
      const cx = Math.cos(a) * (45 + (i % 3) * 28);
      const cz = -40 - i * 44 + Math.sin(a * 0.8) * 35;
      const cy = 58 + (i % 2) * 14;
      dummy.position.set(cx, cy, cz);
      dummy.rotation.set(0, -a, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      choppers.setMatrixAt(i, dummy.matrix);

      dummy.position.set(cx, cy - 21, cz);
      dummy.rotation.set(Math.sin(elapsed + i) * 0.12, -a, Math.cos(elapsed + i) * 0.12);
      dummy.updateMatrix();
      searchBeams.setMatrixAt(i, dummy.matrix);
    }
    choppers.instanceMatrix.needsUpdate = true;
    searchBeams.instanceMatrix.needsUpdate = true;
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
