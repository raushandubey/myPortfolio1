"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Sky } from "three/examples/jsm/objects/Sky.js";
import { Water } from "three/examples/jsm/objects/Water.js";
import type { VoiceTrackKey, WorldId } from "@/data/portfolioData";

export interface ProjectedWaypoint {
  id: string;
  sectionId: string;
  title: string;
  subtitle: string;
  trackKey: VoiceTrackKey;
  xp: string;
  xPct: number;
  yPct: number;
  distMeters: number;
  visible: boolean;
  color: "cyan" | "indigo" | "amber" | "emerald";
  isMissionTarget?: boolean;
}

export interface CityTelemetry {
  speedKmh: number;
  altitudeM: number;
  yawDeg: number;
  waypoints: ProjectedWaypoint[];
}

export interface MissionProgressEvent {
  missionIndex: number;
  clearedInStage: number;
  stageTotal: number;
  stageCompleted: boolean;
  bossHpPct: number;
  comboCount: number;
}

interface SpatialLiquidSceneProps {
  theme: "light" | "dark";
  activeWorld: WorldId;
  freeRoam: boolean;
  campaignActive: boolean;
  campaignNonce?: number;
  activeMissionIdx: number;
  flyRequestId: string | null;
  triggerAttackNonce?: number;
  onClearFlyRequest?: () => void;
  onTelemetry?: (data: CityTelemetry) => void;
  onMissionEvent?: (ev: MissionProgressEvent) => void;
}

interface TargetEntity {
  stage: number; // 0..4 matches SCIFI_MISSIONS index
  id: number;
  active: boolean;
  hitCount: number;
  maxHits: number;
  radius: number;
  basePos: THREE.Vector3;
  mesh: THREE.Object3D;
}

const CITY_LANDMARKS: {
  id: string;
  sectionId: string;
  title: string;
  subtitle: string;
  trackKey: VoiceTrackKey;
  xp: string;
  pos: [number, number, number];
  color: "cyan" | "indigo" | "amber" | "emerald";
}[] = [
  {
    id: "wp-spawn",
    sectionId: "spawn",
    title: "HSR LAUNCHPAD",
    subtitle: "Origin Studio & Intro",
    trackKey: "01-spawn-intro",
    xp: "ORIGIN",
    pos: [-16, 26, 26],
    color: "cyan",
  },
  {
    id: "wp-w1",
    sectionId: "world-1",
    title: "2024 TRAINING DOCKS",
    subtitle: "IBM Cloud · Sockets · AI",
    trackKey: "02-world1-2024",
    xp: "+750 XP",
    pos: [18, 30, -8],
    color: "cyan",
  },
  {
    id: "wp-w2",
    sectionId: "world-2",
    title: "GUILD CORRIDOR",
    subtitle: "3 Startups · 5 Systems",
    trackKey: "03-world2-internships",
    xp: "+1900 XP",
    pos: [-20, 36, -42],
    color: "indigo",
  },
  {
    id: "wp-znow",
    sectionId: "znow",
    title: "ZNOW TOWER",
    subtitle: "Boss 01 · <10m Q-Commerce",
    trackKey: "05-world3-znow",
    xp: "+1250 XP",
    pos: [0, 30, -100],
    color: "amber",
  },
  {
    id: "wp-lk",
    sectionId: "localkart",
    title: "LOCALKART SPIRE",
    subtitle: "Finale · 15M Kirana Grid",
    trackKey: "06-world3-localkart-gate",
    xp: "+1500 XP",
    pos: [0, 34, -134],
    color: "emerald",
  },
];

function createSeamlessWaterNormals(): THREE.CanvasTexture {
  const size = 256;
  const height = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const v = (y / size) * Math.PI * 2;
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      height[y * size + x] =
        Math.sin(u * 3 + Math.cos(v * 2) * 0.8) * 0.45 +
        Math.cos(v * 4 - Math.sin(u * 3) * 0.7) * 0.35 +
        Math.sin((u + v) * 6) * 0.2;
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const sample = (x: number, y: number) =>
    height[((y % size) + size) % size * size + (((x % size) + size) % size)];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) * 2.4;
      const dy = (sample(x, y + 1) - sample(x, y - 1)) * 2.4;
      const len = Math.hypot(-dx, -dy, 1);
      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      img.data[idx + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      img.data[idx + 2] = Math.round(((1 / len) * 0.5 + 0.5) * 255);
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createCurtainWallTextures() {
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

  bctx.fillStyle = "#182438";
  bctx.fillRect(0, 0, w, h);
  ectx.fillStyle = "#000000";
  ectx.fillRect(0, 0, w, h);

  const cols = 8;
  const rows = 26;
  const cw = w / cols;
  const ch = h / rows;

  for (let r = 0; r < rows; r++) {
    const floorBias = Math.random() > 0.25 ? 0.45 : 0.12;
    bctx.fillStyle = "#0e1726";
    bctx.fillRect(0, r * ch, w, 3);
    for (let c = 0; c < cols; c++) {
      const x = c * cw + 3;
      const y = r * ch + 4;
      const pw = cw - 6;
      const ph = ch - 6;
      bctx.fillStyle = Math.random() > 0.5 ? "#293d5c" : "#1f304a";
      bctx.fillRect(x, y, pw, ph);
      if (Math.random() < floorBias) {
        const tone = Math.random();
        ectx.fillStyle = tone < 0.62 ? "#fde68a" : tone < 0.88 ? "#e0f2fe" : "#7dd3fc";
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

export function SpatialLiquidScene({
  theme,
  activeWorld,
  freeRoam,
  campaignActive,
  campaignNonce = 0,
  activeMissionIdx,
  flyRequestId,
  triggerAttackNonce = 0,
  onClearFlyRequest,
  onTelemetry,
  onMissionEvent,
}: SpatialLiquidSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState(true);

  const stateRef = useRef({
    theme,
    activeWorld,
    freeRoam,
    campaignActive,
    prevCampaignNonce: 0,
    pendingResetStage: null as number | null,
    activeMissionIdx,
    scrollTarget: 0,
    scrollSmooth: 0,
    mouseTarget: new THREE.Vector2(0, 0),
    mouseSmooth: new THREE.Vector2(0, 0),
    keys: new Set<string>(),
    draggingLook: false,
    dragDistance: 0,
    freePos: new THREE.Vector3(0, 18, 42),
    freeYaw: 0,
    freePitch: -0.06,
    freeRoll: 0,
    freeSpeed: 0,
    comboCount: 0,
    targetFly: null as THREE.Vector3 | null,
    onTelemetry,
    onClearFlyRequest,
    onMissionEvent,
    attackQueued: 0,
  });

  useEffect(() => {
    const s = stateRef.current;
    const enteringCampaign = campaignActive && (!s.campaignActive || campaignNonce !== s.prevCampaignNonce);
    s.theme = theme;
    s.activeWorld = activeWorld;
    s.freeRoam = freeRoam;
    s.campaignActive = campaignActive;
    s.prevCampaignNonce = campaignNonce;
    s.activeMissionIdx = activeMissionIdx;
    s.onTelemetry = onTelemetry;
    s.onClearFlyRequest = onClearFlyRequest;
    s.onMissionEvent = onMissionEvent;

    if (enteringCampaign) {
      s.pendingResetStage = activeMissionIdx;
      s.freePos.set(0, 17, 36 - activeMissionIdx * 28);
      s.freeYaw = 0;
      s.freePitch = -0.04;
      s.freeSpeed = 10;
      s.comboCount = 0;
      s.targetFly = null;
      s.attackQueued = 0;
    }

    if (flyRequestId) {
      const lm = CITY_LANDMARKS.find((l) => l.sectionId === flyRequestId);
      if (lm) {
        s.targetFly = new THREE.Vector3(
          lm.pos[0] * 0.45,
          Math.max(lm.pos[1] - 6, 14),
          lm.pos[2] + 24
        );
      }
    }
  }, [theme, activeWorld, freeRoam, campaignActive, campaignNonce, activeMissionIdx, flyRequestId, onTelemetry, onClearFlyRequest, onMissionEvent]);

  useEffect(() => {
    if (triggerAttackNonce > 0) {
      stateRef.current.attackQueued += 1;
    }
  }, [triggerAttackNonce]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      setWebglReady(false);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.65);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.72;
    renderer.domElement.className = "h-full w-full block";
    renderer.domElement.setAttribute("data-webgl-canvas", "true");
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(0x1f2a44, 0.0048);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(
      58,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.5,
      1200
    );

    // 1. Preetham Atmospheric Sky + Clouds
    const sky = new Sky();
    sky.scale.setScalar(4500);
    scene.add(sky);
    const sunVec = new THREE.Vector3();
    const skyUniforms = sky.material.uniforms;
    skyUniforms["turbidity"].value = 8.5;
    skyUniforms["rayleigh"].value = 2.6;
    skyUniforms["mieCoefficient"].value = 0.005;
    skyUniforms["mieDirectionalG"].value = 0.82;
    if (skyUniforms["cloudScale"]) skyUniforms["cloudScale"].value = 0.0003;
    if (skyUniforms["cloudSpeed"]) skyUniforms["cloudSpeed"].value = 0.00025;
    if (skyUniforms["cloudCoverage"]) skyUniforms["cloudCoverage"].value = 0.44;
    if (skyUniforms["cloudDensity"]) skyUniforms["cloudDensity"].value = 0.5;
    if (skyUniforms["cloudElevation"]) skyUniforms["cloudElevation"].value = 0.45;
    if (skyUniforms["showSunDisc"]) skyUniforms["showSunDisc"].value = 1.0;

    // 2. Reflective Ocean Waterfront Bay
    const waterNormals = createSeamlessWaterNormals();
    const waterGeo = new THREE.PlaneGeometry(1600, 1600);
    const water = new Water(waterGeo, {
      textureWidth: 512,
      textureHeight: 512,
      waterNormals,
      sunDirection: new THREE.Vector3(0, 0.2, -1),
      sunColor: 0xffedd5,
      waterColor: 0x0a2540,
      distortionScale: 3.2,
      fog: true,
    });
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0, -40);
    scene.add(water);

    const hemiLight = new THREE.HemisphereLight(0xfde68a, 0x0f172a, 1.3);
    const sunLight = new THREE.DirectionalLight(0xfff1d6, 2.4);
    scene.add(hemiLight, sunLight);

    const pmrem = new THREE.PMREMGenerator(renderer);
    let envRT: THREE.WebGLRenderTarget | null = null;
    let lastAppliedTheme: string | null = null;

    const applyLightingPreset = (currentTheme: "light" | "dark") => {
      const elevationDeg = currentTheme === "light" ? 28 : 4.5;
      const phi = THREE.MathUtils.degToRad(90 - elevationDeg);
      const theta = THREE.MathUtils.degToRad(178);
      sunVec.setFromSphericalCoords(1, phi, theta);
      skyUniforms["sunPosition"].value.copy(sunVec);
      sunLight.position.copy(sunVec).multiplyScalar(120);
      water.material.uniforms["sunDirection"].value.copy(sunVec).normalize();

      if (currentTheme === "light") {
        renderer.toneMappingExposure = 0.85;
        skyUniforms["rayleigh"].value = 1.7;
        skyUniforms["turbidity"].value = 4.2;
        fog.color.setHex(0xcbe0f5);
        fog.density = 0.0038;
        water.material.uniforms["waterColor"].value.setHex(0x0c4a6e);
        water.material.uniforms["sunColor"].value.setHex(0xffffff);
        hemiLight.intensity = 1.65;
        sunLight.intensity = 2.8;
      } else {
        renderer.toneMappingExposure = 0.68;
        skyUniforms["rayleigh"].value = 3.2;
        skyUniforms["turbidity"].value = 9.5;
        fog.color.setHex(0x282538);
        fog.density = 0.0046;
        water.material.uniforms["waterColor"].value.setHex(0x071a30);
        water.material.uniforms["sunColor"].value.setHex(0xfdba74);
        hemiLight.intensity = 1.1;
        sunLight.intensity = 2.1;
      }

      if (skyUniforms["showSunDisc"]) skyUniforms["showSunDisc"].value = 0.0;
      const oldRT = envRT;
      envRT = pmrem.fromScene(sky as unknown as THREE.Scene, 0.04);
      scene.environment = envRT.texture;
      oldRT?.dispose();
      if (skyUniforms["showSunDisc"]) skyUniforms["showSunDisc"].value = 1.0;
      lastAppliedTheme = currentTheme;
    };
    applyLightingPreset(stateRef.current.theme);

    // 3. Elevated Boulevards, Lamps, Traffic
    const promGeo = new THREE.BoxGeometry(11, 1.4, 360);
    const promMat = new THREE.MeshStandardMaterial({ color: 0x162032, roughness: 0.42, metalness: 0.62 });
    const promLeft = new THREE.Mesh(promGeo, promMat);
    promLeft.position.set(-16, 0.7, -50);
    const promRight = new THREE.Mesh(promGeo, promMat);
    promRight.position.set(16, 0.7, -50);
    scene.add(promLeft, promRight);

    const lampCount = 52;
    const lampGeo = new THREE.SphereGeometry(0.28, 8, 8);
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const lamps = new THREE.InstancedMesh(lampGeo, lampMat, lampCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < lampCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = 50 - Math.floor(i / 2) * 10;
      dummy.position.set(side * 12.2, 4.2, z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      lamps.setMatrixAt(i, dummy.matrix);
    }
    lamps.instanceMatrix.needsUpdate = true;
    scene.add(lamps);

    const carCount = 60;
    const carGeo = new THREE.BoxGeometry(0.6, 0.3, 1.8);
    const carMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    const cars = new THREE.InstancedMesh(carGeo, carMat, carCount);
    const carData: { x: number; z: number; speed: number }[] = [];
    for (let i = 0; i < carCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      carData.push({
        x: side * (14.5 + (i % 3) * 1.4),
        z: 60 - Math.random() * 240,
        speed: (0.28 + Math.random() * 0.35) * side,
      });
    }
    scene.add(cars);

    // 4. Stepped PBR Glass Skyscrapers
    const { map: facadeMap, emissiveMap: facadeGlow } = createCurtainWallTextures();
    const towerMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      map: facadeMap,
      emissiveMap: facadeGlow,
      emissive: new THREE.Color(0xfffbeb),
      emissiveIntensity: 0.75,
      roughness: 0.14,
      metalness: 0.65,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.5,
    });

    const towerCount = 150;
    const baseGeo = new THREE.BoxGeometry(1, 1, 1);
    const towerBases = new THREE.InstancedMesh(baseGeo, towerMat, towerCount);
    const towerCrowns = new THREE.InstancedMesh(baseGeo, towerMat, towerCount);
    const spireGeo = new THREE.CylinderGeometry(0.12, 0.25, 1, 6);
    const spireMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const spires = new THREE.InstancedMesh(spireGeo, spireMat, towerCount);

    for (let i = 0; i < towerCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const zPos = 65 - (i / towerCount) * 265 + (Math.random() - 0.5) * 4;
      const xPos = side * (24 + Math.random() * 68);
      const w = 6 + Math.random() * 8;
      const d = 6 + Math.random() * 8;
      const h = 14 + Math.pow(Math.random(), 1.25) * 58;

      dummy.position.set(xPos, h / 2, zPos);
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      towerBases.setMatrixAt(i, dummy.matrix);

      const crownH = h * 0.28;
      dummy.position.set(xPos, h + crownH / 2 - 0.5, zPos);
      dummy.scale.set(w * 0.66, crownH, d * 0.66);
      dummy.updateMatrix();
      towerCrowns.setMatrixAt(i, dummy.matrix);

      const spireH = 3 + Math.random() * 6;
      dummy.position.set(xPos, h + crownH + spireH / 2 - 0.5, zPos);
      dummy.scale.set(1, spireH, 1);
      dummy.updateMatrix();
      spires.setMatrixAt(i, dummy.matrix);
    }
    towerBases.instanceMatrix.needsUpdate = true;
    towerCrowns.instanceMatrix.needsUpdate = true;
    spires.instanceMatrix.needsUpdate = true;
    scene.add(towerBases, towerCrowns, spires);

    // 5. Overhead Blown Liquid-Glass Halo Ring
    const haloGeo = new THREE.TorusGeometry(6.5, 0.55, 24, 96);
    const haloMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.9,
      transparent: true,
      roughness: 0.04,
      ior: 1.46,
      thickness: 2.2,
      iridescence: 1.0,
      clearcoat: 1.0,
      envMapIntensity: 1.8,
    });
    const cityHalo = new THREE.Mesh(haloGeo, haloMat);
    cityHalo.position.set(0, 34, -85);
    scene.add(cityHalo);

    // 6. 3rd-Person Trailing Cyber-Glider Hero Silhouette + Aerodynamic Wingtip Trails
    const gliderGroup = new THREE.Group();
    const hullMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      metalness: 0.8,
      roughness: 0.2,
      clearcoat: 1.0,
    });
    const wingMat = new THREE.MeshPhysicalMaterial({
      color: 0xe11d48,
      emissive: 0x9f1239,
      emissiveIntensity: 0.4,
      metalness: 0.4,
      roughness: 0.2,
      transparent: true,
      opacity: 0.9,
    });
    const reactorMat = new THREE.MeshBasicMaterial({ color: 0x00d8ff });

    const fuselage = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.4, 6), hullMat);
    fuselage.rotation.x = -Math.PI / 2;
    const leftWing = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 0.85), wingMat);
    leftWing.position.set(-1.35, 0, 0.35);
    leftWing.rotation.y = 0.28;
    const rightWing = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 0.85), wingMat);
    rightWing.position.set(1.35, 0, 0.35);
    rightWing.rotation.y = -0.28;
    const reactor = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), reactorMat);
    reactor.position.set(0, 0, 1.1);
    gliderGroup.add(fuselage, leftWing, rightWing, reactor);
    gliderGroup.visible = false;
    scene.add(gliderGroup);

    // Wingtip Trails (Fixed BufferGeometry)
    const trailSegs = 22;
    const leftTrailArr = new Float32Array(trailSegs * 3);
    const rightTrailArr = new Float32Array(trailSegs * 3);
    const leftTrailGeo = new THREE.BufferGeometry();
    leftTrailGeo.setAttribute("position", new THREE.BufferAttribute(leftTrailArr, 3));
    const rightTrailGeo = new THREE.BufferGeometry();
    rightTrailGeo.setAttribute("position", new THREE.BufferAttribute(rightTrailArr, 3));
    const wingTrailMat = new THREE.LineBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.65 });
    const leftTrailLine = new THREE.Line(leftTrailGeo, wingTrailMat);
    const rightTrailLine = new THREE.Line(rightTrailGeo, wingTrailMat);
    leftTrailLine.frustumCulled = false;
    rightTrailLine.frustumCulled = false;
    scene.add(leftTrailLine, rightTrailLine);

    // 7. Zero-GC VFX Pools (Web-Pulse Beam + 160-Particle Burst)
    const beamPositions = new Float32Array(6);
    const beamGeo = new THREE.BufferGeometry();
    beamGeo.setAttribute("position", new THREE.BufferAttribute(beamPositions, 3));
    const beamMat = new THREE.LineBasicMaterial({ color: 0x00d8ff, transparent: true, opacity: 0 });
    const beamLine = new THREE.Line(beamGeo, beamMat);
    beamLine.frustumCulled = false;
    scene.add(beamLine);
    let beamTimer = 0;

    const particleCount = 160;
    const pPos = new Float32Array(particleCount * 3);
    const pVel = new Float32Array(particleCount * 3);
    const pLife = new Float32Array(particleCount);
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.7,
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const burstPoints = new THREE.Points(pGeo, pMat);
    burstPoints.frustumCulled = false;
    scene.add(burstPoints);

    const spawnBurst = (origin: THREE.Vector3, colorHex: number) => {
      pMat.color.setHex(colorHex);
      let spawned = 0;
      for (let i = 0; i < particleCount && spawned < 48; i++) {
        if (pLife[i] <= 0) {
          pPos[i * 3] = origin.x;
          pPos[i * 3 + 1] = origin.y;
          pPos[i * 3 + 2] = origin.z;
          const a = Math.random() * Math.PI * 2;
          const elev = (Math.random() - 0.35) * Math.PI;
          const spd = 8 + Math.random() * 18;
          pVel[i * 3] = Math.cos(a) * Math.cos(elev) * spd;
          pVel[i * 3 + 1] = Math.sin(elev) * spd + 3;
          pVel[i * 3 + 2] = Math.sin(a) * Math.cos(elev) * spd;
          pLife[i] = 0.75 + Math.random() * 0.45;
          spawned++;
        }
      }
      pGeo.attributes.position.needsUpdate = true;
    };

    // 8. All 5 Playable Mission Stage Targets in 3D Canyon
    const targetEntities: TargetEntity[] = [];
    const clickableMeshes: THREE.Object3D[] = [];

    // Stage 0: 3 Cyan Flight Sky-Rings
    const ringGeo = new THREE.TorusGeometry(4.2, 0.26, 14, 48);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x00d8ff, transparent: true, opacity: 0.92 });
    [
      [0, 17, 16],
      [-5, 19, -2],
      [5, 21, -20],
    ].forEach((coords, idx) => {
      const m = new THREE.Mesh(ringGeo, ringMat.clone());
      m.position.set(coords[0], coords[1], coords[2]);
      scene.add(m);
      clickableMeshes.push(m);
      targetEntities.push({
        stage: 0,
        id: idx,
        active: true,
        hitCount: 0,
        maxHits: 1,
        radius: 6.5,
        basePos: new THREE.Vector3(coords[0], coords[1], coords[2]),
        mesh: m,
      });
    });

    // Stage 1: 4 Red Latency Anomaly Drones
    const droneGeo = new THREE.OctahedronGeometry(2.1, 0);
    const droneCageGeo = new THREE.TorusGeometry(2.9, 0.1, 8, 28);
    [
      [-6, 18, -32],
      [6, 20, -40],
      [-4, 17, -48],
      [5, 21, -56],
    ].forEach((coords, idx) => {
      const g = new THREE.Group();
      const core = new THREE.Mesh(droneGeo, new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
      const cage = new THREE.Mesh(droneCageGeo, new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
      core.userData.targetIdx = targetEntities.length;
      cage.userData.targetIdx = targetEntities.length;
      g.add(core, cage);
      g.position.set(coords[0], coords[1], coords[2]);
      scene.add(g);
      clickableMeshes.push(core, cage);
      targetEntities.push({
        stage: 1,
        id: idx,
        active: true,
        hitCount: 0,
        maxHits: 1,
        radius: 5.5,
        basePos: new THREE.Vector3(coords[0], coords[1], coords[2]),
        mesh: g,
      });
    });

    // Stage 2: 4 AI Forge Diamond Cores
    const coreGeo = new THREE.OctahedronGeometry(2.0, 0);
    [
      [-5, 22, -64],
      [5, 24, -72],
      [-4, 21, -80],
      [4, 25, -88],
    ].forEach((coords, idx) => {
      const m = new THREE.Mesh(
        coreGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0x818cf8,
          emissive: 0x38bdf8,
          emissiveIntensity: 0.9,
          roughness: 0.1,
        })
      );
      m.position.set(coords[0], coords[1], coords[2]);
      m.userData.targetIdx = targetEntities.length;
      scene.add(m);
      clickableMeshes.push(m);
      targetEntities.push({
        stage: 2,
        id: idx,
        active: true,
        hitCount: 0,
        maxHits: 1,
        radius: 5.8,
        basePos: new THREE.Vector3(coords[0], coords[1], coords[2]),
        mesh: m,
      });
    });

    // Stage 3: Giant Znow Cold-Lag Boss Core (4 Hits)
    const bossGroup = new THREE.Group();
    const bossKnot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(4.2, 0.72, 96, 18),
      new THREE.MeshPhysicalMaterial({
        color: 0xf59e0b,
        emissive: 0xe11d48,
        emissiveIntensity: 0.85,
        roughness: 0.15,
      })
    );
    const bossIdx = targetEntities.length;
    bossKnot.userData.targetIdx = bossIdx;
    bossGroup.add(bossKnot);
    bossGroup.position.set(0, 26, -104);
    scene.add(bossGroup);
    clickableMeshes.push(bossKnot);
    targetEntities.push({
      stage: 3,
      id: 0,
      active: true,
      hitCount: 0,
      maxHits: 4,
      radius: 8.5,
      basePos: new THREE.Vector3(0, 26, -104),
      mesh: bossGroup,
    });

    // Stage 4: Finale Emerald Geohash Satellite Beacon
    const finaleBeacon = new THREE.Mesh(
      new THREE.TorusGeometry(4.8, 0.35, 16, 48),
      new THREE.MeshBasicMaterial({ color: 0x10b981 })
    );
    finaleBeacon.position.set(0, 28, -134);
    finaleBeacon.userData.targetIdx = targetEntities.length;
    scene.add(finaleBeacon);
    clickableMeshes.push(finaleBeacon);
    targetEntities.push({
      stage: 4,
      id: 0,
      active: true,
      hitCount: 0,
      maxHits: 1,
      radius: 7.5,
      basePos: new THREE.Vector3(0, 28, -134),
      mesh: finaleBeacon,
    });

    // Assign clickable targetIdx cleanly on Sky-Rings too
    targetEntities.forEach((te, i) => {
      te.mesh.userData.targetIdx = i;
    });

    // Spline Camera Path
    const camCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 22, 46),
      new THREE.Vector3(6, 17, 12),
      new THREE.Vector3(-6, 16, -24),
      new THREE.Vector3(7, 21, -58),
      new THREE.Vector3(-4, 24, -88),
      new THREE.Vector3(0, 29, -118),
    ]);

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const tmpV1 = new THREE.Vector3();
    const tmpV2 = new THREE.Vector3();
    const lookTarget = new THREE.Vector3();
    const camPos = new THREE.Vector3();
    const forward = new THREE.Vector3();
    const projVec = new THREE.Vector3();

    const triggerHit = (t: TargetEntity, fireFromNose: boolean) => {
      if (!t.active) return;
      const s = stateRef.current;

      if (fireFromNose) {
        beamPositions[0] = gliderGroup.position.x;
        beamPositions[1] = gliderGroup.position.y;
        beamPositions[2] = gliderGroup.position.z - 0.8;
        beamPositions[3] = t.mesh.position.x;
        beamPositions[4] = t.mesh.position.y;
        beamPositions[5] = t.mesh.position.z;
        beamGeo.attributes.position.needsUpdate = true;
        beamMat.color.setHex(t.stage === 3 ? 0xf59e0b : t.stage === 4 ? 0x10b981 : 0x00d8ff);
        beamMat.opacity = 1;
        beamTimer = 0.26;
      }

      t.hitCount += 1;
      s.comboCount += 1;
      const stageTargets = targetEntities.filter((x) => x.stage === t.stage);

      if (t.hitCount >= t.maxHits) {
        t.active = false;
        t.mesh.visible = false;
        spawnBurst(
          t.mesh.position,
          t.stage === 1 ? 0xf43f5e : t.stage === 3 ? 0xf59e0b : t.stage === 4 ? 0x10b981 : 0x00d8ff
        );
      } else {
        // Boss phase hit visual feedback
        spawnBurst(t.mesh.position, 0xfbbf24);
        t.mesh.scale.setScalar(0.88);
        setTimeout(() => {
          if (t.active) t.mesh.scale.setScalar(1);
        }, 120);
      }

      const clearedCount = stageTargets.filter((x) => !x.active).length;
      const stageTotal = t.stage === 3 ? t.maxHits : stageTargets.length;
      const completed = stageTargets.every((x) => !x.active);
      const progressNum = t.stage === 3 ? t.hitCount : clearedCount;
      const bossEntity = targetEntities.find((x) => x.stage === 3);
      const bossHpPct = bossEntity
        ? Math.max(0, Math.round(((bossEntity.maxHits - bossEntity.hitCount) / bossEntity.maxHits) * 100))
        : 0;

      s.onMissionEvent?.({
        missionIndex: t.stage,
        clearedInStage: progressNum,
        stageTotal,
        stageCompleted: completed,
        bossHpPct,
        comboCount: s.comboCount,
      });
    };

    const fireNearestMissionTarget = () => {
      const s = stateRef.current;
      const candidates = targetEntities.filter((t) => t.active && t.stage === s.activeMissionIdx);
      if (!candidates.length) return;
      let nearest = candidates[0];
      let minDist = gliderGroup.position.distanceTo(nearest.mesh.position);
      for (let i = 1; i < candidates.length; i++) {
        const d = gliderGroup.position.distanceTo(candidates[i].mesh.position);
        if (d < minDist) {
          minDist = d;
          nearest = candidates[i];
        }
      }
      if (minDist > 34) {
        s.targetFly = new THREE.Vector3(
          nearest.mesh.position.x * 0.4,
          Math.max(nearest.mesh.position.y - 1, 14),
          nearest.mesh.position.z + 24
        );
      }
      triggerHit(nearest, true);
    };

    const onScroll = () => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      stateRef.current.scrollTarget = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    };

    const onPointerMove = (e: PointerEvent) => {
      const s = stateRef.current;
      s.mouseTarget.set(
        (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2,
        -(e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2
      );
      if (s.freeRoam && s.draggingLook) {
        s.dragDistance += Math.abs(e.movementX) + Math.abs(e.movementY);
        s.freeYaw -= e.movementX * 0.0032;
        s.freePitch = Math.max(-0.95, Math.min(0.75, s.freePitch - e.movementY * 0.0028));
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const s = stateRef.current;
      if (!s.freeRoam) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest("button, a, input, textarea, [data-hud-interactive]")) return;
      s.draggingLook = true;
      s.dragDistance = 0;
    };

    const onPointerUp = (e: PointerEvent) => {
      const s = stateRef.current;
      const wasClick = s.draggingLook && s.dragDistance < 8;
      s.draggingLook = false;
      if (!wasClick || !s.freeRoam || !s.campaignActive) return;

      pointerNdc.set(
        (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1,
        -(e.clientY / Math.max(window.innerHeight, 1)) * 2 + 1
      );
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const hitIdx = hits[0].object.userData.targetIdx;
        const target = targetEntities[hitIdx];
        if (target && target.active && target.stage === s.activeMissionIdx) {
          triggerHit(target, true);
          return;
        }
      }
      fireNearestMissionTarget();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const low = e.key.toLowerCase();
      stateRef.current.keys.add(low);
      if (low === "f" && stateRef.current.freeRoam && stateRef.current.campaignActive) {
        fireNearestMissionTarget();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      stateRef.current.keys.delete(e.key.toLowerCase());
    };
    const onResize = () => {
      camera.aspect = window.innerWidth / Math.max(window.innerHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("resize", onResize);

    const startTime = performance.now();
    let prevTime = startTime;
    let rafId = 0;
    let lastTelemetryPush = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min((now - prevTime) * 0.001, 0.05);
      prevTime = now;
      const elapsed = (now - startTime) * 0.001;
      const s = stateRef.current;

      if (s.theme !== lastAppliedTheme) {
        applyLightingPreset(s.theme);
      }
      if (skyUniforms["time"] && !reducedMotion) skyUniforms["time"].value = elapsed;
      if (!reducedMotion) water.material.uniforms["time"].value += dt * 0.55;
      s.mouseSmooth.lerp(s.mouseTarget, 0.08);

      if (s.pendingResetStage !== null) {
        const fromStage = s.pendingResetStage;
        s.pendingResetStage = null;
        for (const te of targetEntities) {
          if (te.stage >= fromStage) {
            te.active = true;
            te.hitCount = 0;
            te.mesh.scale.setScalar(1);
          }
        }
      }

      if (s.attackQueued > 0) {
        s.attackQueued = Math.max(0, s.attackQueued - 1);
        if (s.campaignActive) fireNearestMissionTarget();
      }

      // Reset / sync target visibility cleanly with campaign state
      targetEntities.forEach((te) => {
        if (!s.campaignActive) {
          te.mesh.visible = false;
        } else {
          te.mesh.visible = te.active && (te.stage === s.activeMissionIdx || te.stage === s.activeMissionIdx + 1);
          if (te.mesh.visible && !reducedMotion) {
            if (te.stage === 0 || te.stage === 4) {
              te.mesh.rotation.z = elapsed * 1.1;
            } else if (te.stage === 1 || te.stage === 2) {
              te.mesh.rotation.y = elapsed * 1.8 + te.id;
              te.mesh.position.y = te.basePos.y + Math.sin(elapsed * 2.5 + te.id) * 0.85;
            } else if (te.stage === 3) {
              te.mesh.rotation.x = elapsed * 0.65;
              te.mesh.rotation.y = elapsed * 0.9;
            }
          }
        }
      });

      let activeSpeedKmh = 76;
      let yawDeg = 0;

      if (s.freeRoam) {
        const keys = s.keys;
        const turnInput =
          (keys.has("a") || keys.has("arrowleft") ? 1 : 0) -
          (keys.has("d") || keys.has("arrowright") ? 1 : 0);
        const thrust =
          (keys.has("w") || keys.has("arrowup") ? 1 : 0) -
          (keys.has("s") || keys.has("arrowdown") ? 1 : 0);
        if (Math.abs(thrust) > 0 || Math.abs(turnInput) > 0) {
          s.targetFly = null;
        }
        if (s.targetFly) {
          s.freePos.lerp(s.targetFly, 0.09);
          if (s.freePos.distanceTo(s.targetFly) < 3.2) {
            s.targetFly = null;
            s.onClearFlyRequest?.();
          }
        }

        s.freeYaw += turnInput * 1.5 * dt;
        s.freeRoll += (-turnInput * 0.44 - s.freeRoll) * 0.1;

        forward.set(
          -Math.sin(s.freeYaw) * Math.cos(s.freePitch),
          Math.sin(s.freePitch),
          -Math.cos(s.freeYaw) * Math.cos(s.freePitch)
        );

        const boost = keys.has("shift") ? 2.15 : 1.0;
        const climb = (keys.has(" ") ? 1 : 0) - (keys.has("c") ? 1 : 0);

        const targetSpd = Math.abs(thrust) > 0 ? thrust * 30 * boost : 0;
        s.freeSpeed += (targetSpd - s.freeSpeed) * 0.09;

        s.freePos.addScaledVector(forward, s.freeSpeed * dt);
        s.freePos.y += climb * 18 * boost * dt;
        s.freePos.x = THREE.MathUtils.clamp(s.freePos.x, -42, 42);
        s.freePos.y = THREE.MathUtils.clamp(s.freePos.y, 4.5, 95);
        s.freePos.z = THREE.MathUtils.clamp(s.freePos.z, -165, 85);

        camera.position.copy(s.freePos);
        lookTarget.copy(s.freePos).add(tmpV1.copy(forward).multiplyScalar(18));
        camera.lookAt(lookTarget);

        // Position 3rd-Person Hero Cyber-Glider smoothly in front & slightly below camera
        gliderGroup.visible = true;
        gliderGroup.position
          .copy(camera.position)
          .addScaledVector(forward, 7.2)
          .add(tmpV2.set(0, -1.9, 0));
        gliderGroup.rotation.set(s.freePitch * 0.8, s.freeYaw, s.freeRoll, "YXZ");

        // Update Wingtip Trail Buffers
        for (let i = trailSegs - 1; i > 0; i--) {
          leftTrailArr[i * 3] = leftTrailArr[(i - 1) * 3];
          leftTrailArr[i * 3 + 1] = leftTrailArr[(i - 1) * 3 + 1];
          leftTrailArr[i * 3 + 2] = leftTrailArr[(i - 1) * 3 + 2];
          rightTrailArr[i * 3] = rightTrailArr[(i - 1) * 3];
          rightTrailArr[i * 3 + 1] = rightTrailArr[(i - 1) * 3 + 1];
          rightTrailArr[i * 3 + 2] = rightTrailArr[(i - 1) * 3 + 2];
        }
        tmpV1.set(-2.5, 0, 0.6).applyEuler(gliderGroup.rotation).add(gliderGroup.position);
        tmpV2.set(2.5, 0, 0.6).applyEuler(gliderGroup.rotation).add(gliderGroup.position);
        leftTrailArr[0] = tmpV1.x;
        leftTrailArr[1] = tmpV1.y;
        leftTrailArr[2] = tmpV1.z;
        rightTrailArr[0] = tmpV2.x;
        rightTrailArr[1] = tmpV2.y;
        rightTrailArr[2] = tmpV2.z;
        leftTrailGeo.attributes.position.needsUpdate = true;
        rightTrailGeo.attributes.position.needsUpdate = true;
        leftTrailLine.visible = true;
        rightTrailLine.visible = true;

        // Proximity fly-through check for Rings (stage 0), Cores (stage 2), and Beacon (stage 4)
        if (s.campaignActive) {
          for (const te of targetEntities) {
            if (
              te.active &&
              te.stage === s.activeMissionIdx &&
              (te.stage === 0 || te.stage === 2 || te.stage === 4)
            ) {
              if (gliderGroup.position.distanceTo(te.mesh.position) <= te.radius) {
                triggerHit(te, false);
              }
            }
          }
        }

        activeSpeedKmh = Math.round(Math.abs(s.freeSpeed) * 4.2 + (boost > 1 && Math.abs(thrust) > 0 ? 40 : 0));
        yawDeg = THREE.MathUtils.radToDeg(s.freeYaw);
      } else {
        gliderGroup.visible = false;
        leftTrailLine.visible = false;
        rightTrailLine.visible = false;
        const prevScroll = s.scrollSmooth;
        s.scrollSmooth += (s.scrollTarget - s.scrollSmooth) * 0.08;
        s.freePos.copy(camera.position);

        const splineT = Math.min(Math.max(s.scrollSmooth * 0.9, 0), 0.93);
        camCurve.getPointAt(splineT, camPos);
        camCurve.getPointAt(Math.min(splineT + 0.06, 0.99), lookTarget);

        camera.position.set(camPos.x + s.mouseSmooth.x * 2.2, camPos.y + s.mouseSmooth.y * 1.1, camPos.z);
        lookTarget.x += s.mouseSmooth.x * 1.6;
        lookTarget.y -= 2.2 - s.mouseSmooth.y * 0.9;
        camera.lookAt(lookTarget);

        const deltaScroll = Math.abs(s.scrollTarget - prevScroll);
        activeSpeedKmh = Math.round(75 + Math.min(deltaScroll * 1800, 165));
        yawDeg = THREE.MathUtils.radToDeg(
          Math.atan2(lookTarget.x - camera.position.x, camera.position.z - lookTarget.z)
        );
      }

      // VFX Decays (Beam & Particle Pool)
      if (beamTimer > 0) {
        beamTimer = Math.max(0, beamTimer - dt);
        beamMat.opacity = beamTimer / 0.26;
      } else {
        beamMat.opacity = 0;
      }

      let anyBurst = false;
      for (let i = 0; i < particleCount; i++) {
        if (pLife[i] > 0) {
          anyBurst = true;
          pLife[i] -= dt;
          pPos[i * 3] += pVel[i * 3] * dt;
          pPos[i * 3 + 1] += pVel[i * 3 + 1] * dt;
          pPos[i * 3 + 2] += pVel[i * 3 + 2] * dt;
          pVel[i * 3 + 1] -= 9.5 * dt;
          if (pLife[i] <= 0) {
            pPos[i * 3 + 1] = -999;
          }
        }
      }
      if (anyBurst) pGeo.attributes.position.needsUpdate = true;

      if (!reducedMotion) {
        cityHalo.rotation.y = elapsed * 0.14;
        cityHalo.rotation.x = Math.sin(elapsed * 0.2) * 0.16;
        for (let i = 0; i < carCount; i++) {
          const item = carData[i];
          item.z += item.speed;
          if (item.z > 70) item.z = -180;
          if (item.z < -180) item.z = 70;
          dummy.position.set(item.x, 1.55, item.z);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          cars.setMatrixAt(i, dummy.matrix);
        }
        cars.instanceMatrix.needsUpdate = true;
      }

      // Throttled 12Hz HUD Telemetry & 3D Target Waypoint Projection
      if (elapsed - lastTelemetryPush > 0.08) {
        lastTelemetryPush = elapsed;

        const missionTargets = s.campaignActive
          ? targetEntities.filter((t) => t.active && t.stage === s.activeMissionIdx)
          : [];

        const waypoints: ProjectedWaypoint[] = s.campaignActive
          ? missionTargets.map((mt) => {
              projVec.copy(mt.mesh.position);
              const distMeters = Math.round(camera.position.distanceTo(projVec) * 3.2);
              projVec.project(camera);
              const inFront = projVec.z < 1 && projVec.z > -1;
              const xPct = (projVec.x * 0.5 + 0.5) * 100;
              const yPct = (-projVec.y * 0.5 + 0.5) * 100;
              return {
                id: `m-${mt.stage}-${mt.id}`,
                sectionId: CITY_LANDMARKS[mt.stage]?.sectionId || "spawn",
                title:
                  mt.stage === 0
                    ? `SKY-GATE ${mt.id + 1}`
                    : mt.stage === 1
                      ? `DRONE 0${mt.id + 1}`
                      : mt.stage === 2
                        ? `FORGE CORE 0${mt.id + 1}`
                        : mt.stage === 3
                          ? "ZNOW BOSS CORE"
                          : "EMERALD SATELLITE",
                subtitle: "Click / [F] to Lock",
                trackKey: CITY_LANDMARKS[mt.stage]?.trackKey || "01-spawn-intro",
                xp: "TARGET",
                xPct,
                yPct,
                distMeters,
                visible: inFront && xPct >= 6 && xPct <= 94 && yPct >= 14 && yPct <= 84,
                color: mt.stage === 1 ? "amber" : mt.stage === 3 ? "amber" : mt.stage === 4 ? "emerald" : "cyan",
                isMissionTarget: true,
              };
            })
          : CITY_LANDMARKS.map((lm) => {
              projVec.set(lm.pos[0], lm.pos[1] + 2.5, lm.pos[2]);
              const distMeters = Math.round(camera.position.distanceTo(projVec) * 3.2);
              projVec.project(camera);
              const inFront = projVec.z < 1 && projVec.z > -1;
              const xPct = (projVec.x * 0.5 + 0.5) * 100;
              const yPct = (-projVec.y * 0.5 + 0.5) * 100;
              return {
                id: lm.id,
                sectionId: lm.sectionId,
                title: lm.title,
                subtitle: lm.subtitle,
                trackKey: lm.trackKey,
                xp: lm.xp,
                xPct,
                yPct,
                distMeters,
                visible: inFront && xPct >= 8 && xPct <= 92 && yPct >= 14 && yPct <= 82,
                color: lm.color,
              };
            });

        s.onTelemetry?.({
          speedKmh: activeSpeedKmh,
          altitudeM: Math.round(camera.position.y * 3.5),
          yawDeg,
          waypoints,
        });
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("resize", onResize);
      envRT?.dispose();
      pmrem.dispose();
      waterNormals.dispose();
      waterGeo.dispose();
      facadeMap.dispose();
      facadeGlow.dispose();
      promGeo.dispose();
      promMat.dispose();
      lampGeo.dispose();
      lampMat.dispose();
      carGeo.dispose();
      carMat.dispose();
      baseGeo.dispose();
      spireGeo.dispose();
      towerMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      leftTrailGeo.dispose();
      rightTrailGeo.dispose();
      beamGeo.dispose();
      pGeo.dispose();
      ringGeo.dispose();
      droneGeo.dispose();
      droneCageGeo.dispose();
      coreGeo.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <>
      <svg className="pointer-events-none fixed h-0 w-0 opacity-0" aria-hidden="true">
        <defs>
          <filter
            id="apple-liquid-refract"
            x="-10%"
            y="-10%"
            width="120%"
            height="120%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.014 0.018"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feGaussianBlur in="noise" stdDeviation="2.5" result="smoothNoise" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="smoothNoise"
              scale="10"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <div
        ref={containerRef}
        aria-hidden="true"
        className={`fixed inset-0 ${freeRoam ? "z-10 cursor-crosshair" : "-z-10 pointer-events-none"} overflow-hidden`}
        style={{
          background:
            theme === "light"
              ? "linear-gradient(160deg, #93c5fd 0%, #dbeafe 52%, #ddd6fe 100%)"
              : "linear-gradient(160deg, #060b1c 0%, #101b39 55%, #040916 100%)",
        }}
      >
        {!webglReady && <div className="h-full w-full opacity-80" />}
      </div>
    </>
  );
}
